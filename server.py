"""Small, dependency-free Python REST API for local portfolio demonstrations."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse
from http.cookies import SimpleCookie
from contextlib import contextmanager
from datetime import datetime, timezone
import hashlib, hmac, json, mimetypes, os, re, secrets, sqlite3, time, threading
from collections import OrderedDict
from speech import synthesize, LANGS

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DB_PATH = Path(os.environ.get("NEXUS_DB", ROOT / "data" / "nexus.sqlite3"))
MAX_BODY = 2_000_000
SESSION_TTL = 604800
RATE_LOCK = threading.Lock()
RATE_BUCKETS = OrderedDict()

def rate_allowed(key, limit, window=600):
    current = time.monotonic()
    with RATE_LOCK:
        while RATE_BUCKETS and next(iter(RATE_BUCKETS.values()))[0] <= current - window:
            RATE_BUCKETS.popitem(last=False)
        start, count = RATE_BUCKETS.get(key, (current, 0))
        if current - start >= window: start, count = current, 0
        if count >= limit: return False
        if key not in RATE_BUCKETS and len(RATE_BUCKETS) >= 20000: return False
        RATE_BUCKETS[key] = (start, count + 1)
        return True


def now():
    return datetime.now(timezone.utc).isoformat()

@contextmanager
def db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        with conn:
            yield conn
    finally:
        conn.close()

def initialize():
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL,
          first_name TEXT NOT NULL, last_name TEXT NOT NULL,
          target_role TEXT NOT NULL, password_hash TEXT,
          resume_json TEXT, is_demo INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS interviews (
          id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          report_json TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS interviews_by_user ON interviews(user_id,id);
        CREATE TABLE IF NOT EXISTS question_sequence (
          id INTEGER PRIMARY KEY CHECK(id=1), next_value INTEGER NOT NULL);
        INSERT OR IGNORE INTO question_sequence VALUES(1,0);
        """)

def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 600_000).hex()
    return salt + ":" + digest

def valid_password(password, stored):
    if not stored: return False
    return hmac.compare_digest(hash_password(password, stored.split(":")[0]), stored)

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

def public_user(row):
    return {"id": row["id"], "firstName": row["first_name"], "lastName": row["last_name"],
            "email": row["email"], "targetRole": row["target_role"], "isDemo": bool(row["is_demo"]),
            "resumeCache": json.loads(row["resume_json"]) if row["resume_json"] else None}

def reports(c, uid):
    rows = c.execute("SELECT id, report_json, created_at FROM interviews WHERE user_id=? ORDER BY id DESC", (uid,))
    return [dict(json.loads(r["report_json"]), id=r["id"], ts=r["created_at"]) for r in rows]

def str_field(d, k, maxlen):
    v = d.get(k)
    if not isinstance(v,str) or not v.strip() or len(v)>maxlen: raise ValueError(f"Invalid {k}")
    return v.strip()

class Handler(BaseHTTPRequestHandler):
    server_version = "NexusAI"
    def end_headers(self):
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()")
        self.send_header("Content-Security-Policy", "frame-ancestors 'none'; object-src 'none'; base-uri 'self'")
        if os.environ.get("NEXUS_SECURE_COOKIE")=="1":
            self.send_header("Strict-Transport-Security", "max-age=31536000")
        super().end_headers()

    def setup(self):
        super().setup()
        self.connection.settimeout(20)

    def respond(self, status, obj, cookie=None):
        body=json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        if status == 429: self.send_header("Retry-After", "600")
        if cookie: self.send_header("Set-Cookie",cookie)
        self.send_header("Content-Length",str(len(body))); self.end_headers()
        self.wfile.write(body)

    def token(self):
        cookies=SimpleCookie()
        try: cookies.load(self.headers.get("Cookie",""))
        except Exception: return ""
        return cookies["nexus_session"].value if "nexus_session" in cookies else ""

    def viewer(self,c):
        return c.execute("SELECT u.* FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=? AND s.expires>strftime('%s','now')",(digest(self.token()),)).fetchone()

    def bootstrap(self,c,u):
        return {"user":public_user(u) if u else None,"reports":reports(c,u["id"]) if u else []}

    def login(self,c,u):
        token=secrets.token_urlsafe(32)
        c.execute("DELETE FROM sessions WHERE token_hash=? OR expires<=strftime('%s','now')",(digest(self.token()),))
        c.execute("INSERT INTO sessions VALUES(?,?,strftime('%s','now')+?)",(digest(token),u["id"],SESSION_TTL))
        cookie=f"nexus_session={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={SESSION_TTL}"
        if os.environ.get("NEXUS_SECURE_COOKIE")=="1": cookie+="; Secure"
        self.respond(200,self.bootstrap(c,u),cookie)
        
    def read_json(self):
        if self.headers.get("Content-Type","").split(";")[0]!="application/json": raise ValueError("JSON required")
        # Same-origin browser requests only; custom header blocks form-based CSRF.
        if self.headers.get("X-Nexus-Request")!="1": raise PermissionError("Request header required")
        origin=self.headers.get("Origin")
        if origin and urlparse(origin).netloc!=self.headers.get("Host"): raise PermissionError("Invalid origin")
        n=int(self.headers.get("Content-Length","0"))
        if not 0<n<=MAX_BODY: raise ValueError("Invalid request size")
        d=json.loads(self.rfile.read(n))
        if not isinstance(d,dict): raise ValueError("Object required")
        return d

    def do_GET(self):
        p=urlparse(self.path).path
        if p=="/api/me":
            with db() as c: self.respond(200,self.bootstrap(c,self.viewer(c)))
            return
        if p.startswith("/api/"): self.respond(404,{"error":"Not found"}); return
        target=(STATIC / ("index.html" if p=="/" else p.lstrip("/"))).resolve()
        if not target.is_relative_to(STATIC) or not target.is_file(): self.send_error(404); return
        data=target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type",mimetypes.guess_type(target.name)[0] or "application/octet-stream")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Cache-Control","no-cache")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers(); self.wfile.write(data)

    def do_POST(self):
        p=urlparse(self.path).path
        try:
            d=self.read_json()
            ip=self.client_address[0]
            # Do not trust arbitrary client-supplied forwarding headers.
            limits={"/api/login":120,"/api/register":30,"/api/demo":150}
            if p in limits and not rate_allowed((p,ip),limits[p]):
                self.respond(429,{"error":"Too many requests. Try again in 10 minutes."}); return
            if p=="/api/login" and isinstance(d.get("email"),str):
                email=d["email"].strip().lower()[:254]
                if not rate_allowed((p,ip,email),8):
                    self.respond(429,{"error":"Too many login attempts. Try again in 10 minutes."}); return
            with db() as c:
                if p=="/api/register":
                    email=str_field(d,"email",254).lower()
                    first=str_field(d,"firstName",60); last=str_field(d,"lastName",60)
                    role=""; password=str_field(d,"password",128)
                    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",email): raise ValueError("Enter a valid email")
                    if not (len(password)>=8 and all(re.search(x,password) for x in (r"[A-Z]",r"[a-z]",r"[0-9]",r"[^A-Za-z0-9]"))):
                        raise ValueError("Password does not meet requirements")
                    if c.execute("SELECT 1 FROM users WHERE email=?",(email,)).fetchone(): self.respond(409,{"error":"Account already exists"}); return
                    uid=c.execute("INSERT INTO users(email,first_name,last_name,target_role,password_hash) VALUES(?,?,?,?,?)",(email,first,last,role,hash_password(password))).lastrowid
                    self.login(c,c.execute("SELECT * FROM users WHERE id=?",(uid,)).fetchone())
                elif p=="/api/login":
                    email=str_field(d,"email",254).lower(); password=str_field(d,"password",128)
                    u=c.execute("SELECT * FROM users WHERE email=? AND is_demo=0",(email,)).fetchone()
                    if not u or not valid_password(password,u["password_hash"]): self.respond(401,{"error":"Invalid email or password"}); return
                    self.login(c,u)
                elif p=="/api/demo":
                    # Each demo account has an independent history.
                    u=self.viewer(c)
                    if u and u["is_demo"]: self.respond(200,self.bootstrap(c,u)); return
                    uid=c.execute("INSERT INTO users(email,first_name,last_name,target_role,is_demo) VALUES(?,?,?,?,1)",(secrets.token_hex(12)+"@demo.invalid","Alex","Demo","Full Stack Developer")).lastrowid
                    self.login(c,c.execute("SELECT * FROM users WHERE id=?",(uid,)).fetchone())
                elif p=="/api/logout":
                    c.execute("DELETE FROM sessions WHERE token_hash=?",(digest(self.token()),))
                    cookie="nexus_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"
                    if os.environ.get("NEXUS_SECURE_COOKIE")=="1": cookie+="; Secure"
                    self.respond(200,{"ok":True},cookie)
                else:
                    u=self.viewer(c)
                    if not u: self.respond(401,{"error":"Sign in first"}); return
                    if p=="/api/question-set":
                        # SQLite serializes this read/modify/write across concurrent candidates.
                        c.execute("BEGIN IMMEDIATE")
                        c.execute("UPDATE question_sequence SET next_value=next_value+1 WHERE id=1")
                        sequence=c.execute("SELECT next_value FROM question_sequence WHERE id=1").fetchone()[0]
                        c.commit()
                        # A bijection over 4096 combinations; no complete HR/managerial
                        # set repeats within any 4096 consecutive allocations.
                        self.respond(200,{"allocation":sequence,"slot":(sequence*827+139)%4096})
                    elif p=="/api/speech":
                        text=str_field(d,"text",900); english=str_field(d,"english",900)
                        language=str_field(d,"language",10)
                        if language not in LANGS: raise ValueError("Unsupported speech language")
                        try: self.respond(200,synthesize(text,english,language))
                        except RuntimeError as err: self.respond(503,{"error":str(err)})
                    elif p=="/api/resume":
                        filename=str_field(d,"filename",250); skills=d.get("skills")
                        if not isinstance(skills,list) or len(skills)>1000 or not all(isinstance(s,str) and 0<len(s)<=120 for s in skills): raise ValueError("Invalid skill list")
                        # Never store the source PDF or raw resume text.
                        resume={"filename":filename,"skills":skills}
                        c.execute("UPDATE users SET resume_json=? WHERE id=?",(json.dumps(resume),u["id"]))
                        self.respond(200,{"resume":resume})
                    elif p=="/api/interviews":
                        r=d.get("report")
                        if not isinstance(r,dict): raise ValueError("Invalid report")
                        reflection=r.get("assessment")=="reflection" and r.get("language") in ("te-IN","hi-IN","ta-IN","kn-IN")
                        if reflection:
                            if r.get("score") is not None: raise ValueError("Regional review has no score")
                        elif type(r.get("score")) is not int or not 0<=r["score"]<=100: raise ValueError("Invalid report score")
                        if not isinstance(r.get("jobTitle"),str) or len(r["jobTitle"])>120: raise ValueError("Invalid role")
                        if not isinstance(r.get("evidence"),list) or len(r["evidence"])>64: raise ValueError("Invalid evidence")
                        qa=r.get("closingQA",[])
                        if not isinstance(qa,list) or len(qa)>3 or any(not isinstance(x,dict) or not isinstance(x.get("question"),str) or len(x["question"])>500 or not isinstance(x.get("reply"),str) or len(x["reply"])>900 for x in qa): raise ValueError("Invalid closing Q&A")
                        if len(json.dumps(r).encode()) > 250000: raise ValueError("Report too large")
                        if any(not isinstance(x,dict) for x in r["evidence"]): raise ValueError("Invalid evidence item")
                        if c.execute("SELECT COUNT(*) FROM interviews WHERE user_id=?",(u["id"],)).fetchone()[0] >= (30 if u["is_demo"] else 200):
                            self.respond(409,{"error":"History limit reached. Delete old history before saving more."}); return
                        # Practice scores are computed by the documented client rubric, not verified credentials.
                        r.pop("id",None); r.pop("uid",None); r.pop("ts",None); r.pop("revisions",None)
                        created=now()
                        rid=c.execute("INSERT INTO interviews(user_id,report_json,created_at) VALUES(?,?,?)",(u["id"],json.dumps(r),created)).lastrowid
                        self.respond(201,{"report":dict(r,id=rid,ts=created)})
                    elif p=="/api/interviews/revision":
                        rid=d.get("id"); index=d.get("index")
                        if type(rid) is not int or type(index) is not int: raise ValueError("Invalid session or question")
                        answer=str_field(d,"answer",3500); note=d.get("note","")
                        if not isinstance(note,str) or len(note)>1500: raise ValueError("Study note is too long")
                        saved=c.execute("SELECT report_json FROM interviews WHERE id=? AND user_id=?",(rid,u["id"])).fetchone()
                        if not saved: self.respond(404,{"error":"Interview not found"}); return
                        report=json.loads(saved["report_json"])
                        if not 0<=index<len(report["evidence"]): raise ValueError("Invalid question index")
                        revisions=report.setdefault("revisions",{})
                        revisions[str(index)]={"answer":answer,"note":note.strip(),"updatedAt":now()}
                        c.execute("UPDATE interviews SET report_json=? WHERE id=? AND user_id=?",(json.dumps(report,ensure_ascii=False),rid,u["id"]))
                        self.respond(200,{"revisions":revisions})
                    elif p=="/api/history/delete":
                        c.execute("DELETE FROM interviews WHERE user_id=?",(u["id"],)); self.respond(200,{"ok":True})
                    else: self.respond(404,{"error":"Not found"})
        except PermissionError as e: self.respond(403,{"error":str(e)})
        except (ValueError,TypeError,KeyError) as e: self.respond(400,{"error":str(e)})
        except sqlite3.IntegrityError: self.respond(409,{"error":"Record already exists"})
        
class LocalServer(ThreadingHTTPServer):
    request_queue_size=128

if __name__=="__main__":
    initialize()
    port=int(os.environ.get("PORT","8000"))
    host=os.environ.get("HOST","127.0.0.1")
    server=LocalServer((host,port),Handler)
    print(f"NexusAI Engineering Interview Studio 5.2: http://{host}:{port}",flush=True)
    server.serve_forever()
