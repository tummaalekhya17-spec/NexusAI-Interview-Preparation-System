"""Copy a previous NexusAI database into the new empty project using SQLite backup.
The original is opened read-only. Existing destination data is never overwritten.
"""
from pathlib import Path
import sqlite3
from contextlib import closing
import os

destination = Path(__file__).resolve().parent / "data" / "nexus.sqlite3"

def import_database(source, target=destination):
    source = Path(source).resolve()
    if target.exists():
        raise ValueError("This version already has a database. Import only before the first run; your current data was not changed.")
    if not source.is_file():
        raise ValueError("Select the old NexusAI nexus.sqlite3 file.")
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = target.with_name("nexus-import.tmp")
    if temporary.exists():
        raise ValueError("An earlier import file exists. Ask for help before retrying.")
    try:
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as old:
            required = {"users", "sessions", "interviews"}
            tables = {row[0] for row in old.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            if not required.issubset(tables):
                raise ValueError("This is not a compatible NexusAI database.")
            old.execute("SELECT id,email,first_name,last_name,target_role,password_hash,resume_json,is_demo FROM users LIMIT 1")
            old.execute("SELECT id,user_id,report_json,created_at FROM interviews LIMIT 1")
            count = old.execute("SELECT COUNT(*) FROM interviews").fetchone()[0]
            with closing(sqlite3.connect(temporary)) as new:
                old.backup(new)
                if new.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                    raise ValueError("Database backup check failed.")
                new.execute("DELETE FROM sessions");new.commit()
        # Create the destination without overwriting another file.
        if target.exists():
            raise ValueError("Destination appeared during copy. No data was overwritten.")
        os.link(temporary,target)
        return count
    finally:
        if temporary.exists():temporary.unlink()

def main():
    from tkinter import Tk, filedialog, messagebox
    root = Tk();root.withdraw()
    try:
        if destination.exists():raise ValueError("New version already has a database. No file was changed.")
        source=filedialog.askopenfilename(title="Select previous project's data/nexus.sqlite3",filetypes=[("NexusAI database","*.sqlite3"),("SQLite database","*.sqlite")])
        if not source:return
        count=import_database(source)
        messagebox.showinfo("Import complete",f"Copied previous accounts and {count} interview records. Run START_WINDOWS.bat and sign in with your previous account.")
    except Exception as e:messagebox.showerror("Import stopped",str(e))
    finally: root.destroy()

if __name__=="__main__":main()
