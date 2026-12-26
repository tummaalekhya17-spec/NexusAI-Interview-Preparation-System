"""Integration tests against a temporary database and real HTTP server."""
import unittest, tempfile, subprocess, sys, os, time, json, urllib.request, urllib.error, http.cookiejar, socket
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class APITest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        s=socket.socket();s.bind(("127.0.0.1",0));cls.port=s.getsockname()[1];s.close()
        cls.proc=subprocess.Popen([sys.executable,str(ROOT/"server.py")],env={**os.environ,"PORT":str(cls.port),"NEXUS_DB":str(Path(cls.temp.name)/"test.sqlite")},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        cls.url=f"http://127.0.0.1:{cls.port}"
        for _ in range(50):
            try: urllib.request.urlopen(cls.url+"/api/me",timeout=.5).close();break
            except OSError:time.sleep(.1)
        else: raise RuntimeError("server did not start")
    @classmethod
    def tearDownClass(cls):
        cls.proc.terminate();cls.proc.wait(timeout=5);cls.temp.cleanup()
    def client(self):return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def req(self,c,path,body=None):
        r=urllib.request.Request(self.url+"/api/"+path,data=json.dumps(body).encode() if body is not None else None,headers={"Content-Type":"application/json","X-Nexus-Request":"1"})
        try:
            with c.open(r) as z:return z.status,json.load(z)
        except urllib.error.HTTPError as z:return z.code,json.load(z)
    def test_account_storage_and_isolation(self):
        a,b=self.client(),self.client()
        self.assertEqual(self.req(a,"interviews",{})[0],401)
        payload={"email":"test@example.invalid","firstName":"Test","lastName":"Candidate","password":"DemoTest!123"}
        self.assertEqual(self.req(a,"register",payload)[0],200)
        self.assertEqual(self.req(b,"register",payload)[0],409)
        self.assertEqual(self.req(a,"resume",{"filename":"resume.txt","skills":["JavaScript"],"rawText":"private source"})[0],200)
        me=self.req(a,"me")[1]
        self.assertNotIn("rawText",me["user"]["resumeCache"])
        self.assertNotIn("password_hash",me["user"])
        self.assertEqual(self.req(a,"interviews",{"report":{"score":70,"jobTitle":"Frontend Developer","evidence":[]}})[0],201)
        self.assertEqual(len(self.req(a,"me")[1]["reports"]),1)
        self.assertEqual(self.req(b,"demo",{})[0],200)
        self.assertEqual(len(self.req(b,"me")[1]["reports"]),0)
        self.assertEqual(self.req(a,"logout",{})[0],200)
        self.assertIsNone(self.req(a,"me")[1]["user"])
        self.assertEqual(self.req(a,"login",{"email":payload["email"],"password":"wrong"})[0],401)
        self.assertEqual(self.req(a,"login",{"email":payload["email"],"password":payload["password"]})[0],200)
        self.assertEqual(len(self.req(a,"me")[1]["reports"]),1)
        self.assertEqual(self.req(a,"history/delete",{})[0],200)
        self.assertEqual(len(self.req(a,"me")[1]["reports"]),0)
    def test_multilingual_revision_storage(self):
        a,b=self.client(),self.client()
        self.assertEqual(self.req(a,"demo",{})[0],200); self.assertEqual(self.req(b,"demo",{})[0],200)
        original={"score":None,"assessment":"reflection","language":"te-IN","jobTitle":"Digital Electronics","evidence":[{"question":"Explain FSM","displayQuestion":"FSM గురించి వివరించండి.","answer":"నా సమాధానం"}]}
        status,data=self.req(a,"interviews",{"report":original})
        self.assertEqual(status,201); rid=data["report"]["id"]
        revision={"id":rid,"index":0,"answer":"కొత్త సమాధానం","note":"రివిజన్ కోసం"}
        self.assertEqual(self.req(b,"interviews/revision",revision)[0],404)
        self.assertEqual(self.req(a,"interviews/revision",dict(revision,index=3))[0],400)
        self.assertEqual(self.req(a,"interviews/revision",revision)[0],200)
        saved=self.req(a,"me")[1]["reports"][0]
        self.assertEqual(saved["evidence"][0]["answer"],"నా సమాధానం")
        self.assertEqual(saved["revisions"]["0"]["answer"],"కొత్త సమాధానం")
        self.assertIsNone(saved["score"])
        self.assertEqual(self.req(a,"interviews",{"report":dict(original,score=80)})[0],400)
    def test_demo_isolation(self):
        a,b=self.client(),self.client()
        ua=self.req(a,"demo",{})[1]["user"]["id"];ub=self.req(b,"demo",{})[1]["user"]["id"]
        self.assertNotEqual(ua,ub)
    def test_100_candidate_allocations(self):
        from concurrent.futures import ThreadPoolExecutor
        self.assertEqual(self.req(self.client(),"question-set",{})[0],401)
        def candidate(_):
            c=self.client()
            status,_=self.req(c,"demo",{})
            if status!=200: raise AssertionError("demo did not initialize")
            status,data=self.req(c,"question-set",{})
            if status!=200: raise AssertionError(data)
            return data
        with ThreadPoolExecutor(max_workers=16) as pool:
            records=list(pool.map(candidate,range(100)))
        self.assertEqual(len({x["allocation"] for x in records}),100)
        self.assertEqual(len({x["slot"] for x in records}),100)
        self.assertTrue(all(0<=x["slot"]<4096 for x in records))
    def test_closing_conversation_and_feedback_storage(self):
        a,b=self.client(),self.client()
        self.assertEqual(self.req(a,"demo",{})[0],200)
        self.assertEqual(self.req(b,"demo",{})[0],200)
        report={"score":80,"jobTitle":"Engineer","evidence":[{"question":"Meaning?","answer":"Explanation"}],"closingQA":[{"question":"Training?","reply":"Simulated guidance"}],"feedback":{"version":1,"summary":"Practice specific concepts","plan":[{"label":"Day 1","detail":"Review concepts"}]}}
        self.assertEqual(self.req(a,"interviews",{"report":report})[0],201)
        self.assertEqual(self.req(a,"me")[1]["reports"][0]["closingQA"],report["closingQA"])
        self.assertEqual(self.req(a,"me")[1]["reports"][0]["feedback"],report["feedback"])
        self.assertEqual(self.req(b,"me")[1]["reports"],[])
        self.assertEqual(self.req(a,"interviews",{"report":dict(report,closingQA=report["closingQA"]*4)})[0],400)
    def test_speech_endpoint_security(self):
        c=self.client()
        self.assertEqual(self.req(c,"speech",{"text":"Hello","english":"Hello","language":"en-IN"})[0],401)
        self.assertEqual(self.req(c,"demo",{})[0],200)
        self.assertEqual(self.req(c,"speech",{"text":"Hello","english":"Hello","language":"invalid"})[0],400)
        self.assertEqual(self.req(c,"speech",{"text":"a"*901,"english":"Hello","language":"en-IN"})[0],400)
        if os.name!="nt":
            self.assertEqual(self.req(c,"speech",{"text":"Hello","english":"Hello","language":"en-IN"})[0],503)
    def test_request_header(self):
        request=urllib.request.Request(self.url+"/api/demo",data=b"{}",headers={"Content-Type":"application/json"})
        with self.assertRaises(urllib.error.HTTPError) as cm:urllib.request.urlopen(request)
        self.assertEqual(cm.exception.code,403)
if __name__=="__main__":unittest.main()
