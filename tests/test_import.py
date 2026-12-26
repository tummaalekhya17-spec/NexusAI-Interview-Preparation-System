import sqlite3,tempfile,unittest
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from import_history import import_database
from server import initialize,db
import server
class HistoryImportTest(unittest.TestCase):
    def test_copy_keeps_original_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            old=Path(tmp)/"old.sqlite3"; dest=Path(tmp)/"new"/"nexus.sqlite3";prev=server.DB_PATH
            try:
                server.DB_PATH=old;initialize()
                with db() as c:
                    uid=c.execute("INSERT INTO users(email,first_name,last_name,target_role) VALUES(?,?,?,?)",("a@example.invalid","A","B","")).lastrowid
                    c.execute("INSERT INTO interviews(user_id,report_json,created_at) VALUES(?,?,?)",(uid,'{"jobTitle":"ECE","score":65,"evidence":[]}',"2026-01-01"))
                self.assertEqual(import_database(old,dest),1)
                with sqlite3.connect(dest) as c:self.assertEqual(c.execute("SELECT COUNT(*) FROM interviews").fetchone()[0],1)
                with self.assertRaises(ValueError):import_database(old,dest)
                with sqlite3.connect(old) as c:self.assertEqual(c.execute("SELECT COUNT(*) FROM interviews").fetchone()[0],1)
            finally:server.DB_PATH=prev
