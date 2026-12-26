# GitHub upload guide

First run the project on your laptop and verify the manual checklist. GitHub stores your source code; it does not automatically run the Python backend.

## Simple upload from GitHub website

1. Sign in at https://github.com.
2. Create a new repository, for example `nexusai-explainable-interview-coach`.
3. Choose Public if you want recruiters to inspect your code (or Private until you are ready).
4. Extract the ZIP. Upload the **contents** of the `nexusai-final` folder, preserving folders. Include README.md, server.py, import_history.py, START_WINDOWS.bat, IMPORT_PREVIOUS_HISTORY.bat, static, tests, docs, examples and .gitignore. Do not upload the ZIP as the only file.
5. Do not upload `data/`, any SQLite database, real resumes, credentials, or personal interview reports.
6. Commit the files with a meaningful message, e.g. "Add modular interview coach with Python API and SQLite".
7. Open the repository URL and verify the README and source files appear.

## Alternative: Git command line

If Git is installed, open Command Prompt in the extracted project folder. Create an empty repository on GitHub, then run:

```bash
git init
git add .
git status
git commit -m "Add NexusAI interview coach portfolio version"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nexusai-explainable-interview-coach.git
git push -u origin main
```

Replace YOUR_USERNAME with your GitHub username and use your actual new repository name. Review git status before committing; the .gitignore excludes generated database and cache files.

## Resume link and live demo

Use the repository URL in your resume. Demonstrate the running application on your laptop during interviews. For a public live full-stack website later, deploy Python and a persistent database on a suitable backend hosting service after hardening security. GitHub Pages alone cannot run the Python REST API or SQLite server. You can add your live URL once deployed and tested.
