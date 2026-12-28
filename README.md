# NexusAI · Engineering Interview Studio 5.2 (Adaptive English Coaching)

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
  <img src="https://img.shields.io/badge/Version-5.2-blue?style=for-the-badge" />
</p>


An explainable mock-interview and career-preparation application for engineering students, evolved from the final-year project **AI-Powered Interview Evaluation and Career Recommendation System Using Multimodal Analysis**.

---

## 🎯 Problem Statement

Engineering students often lack access to structured interview practice, personalized performance feedback and career guidance aligned with their technical skills.

NexusAI addresses this problem through an interactive mock-interview platform that combines resume analysis, adaptive questioning, speech interaction and explainable performance evaluation.

## 🚀 Project Highlights

| Feature | Capability |
|---|---|
| Career Preparation | 46 curated practice-role templates |
| Engineering Viva | 35 subjects across 21 branch categories |
| Question Diversity | 4,096 question-set combinations per managerial and HR round |
| Adaptive Interviews | Answer-dependent follow-up questions |
| Resume Analysis | Text-based PDF and TXT resume parsing |
| Virtual Interviewer | Animated professional interviewer with voice interaction |
| Performance Evaluation | Explainable rubric-based scoring and feedback |
| Interview History | Account-specific reports and revisions |
| Report Export | Interview reports and questions saved as PDF |

## 💡 Project Objectives

- Provide structured and interactive interview practice.
- Identify skill gaps through resume-based analysis.
- Improve technical and professional communication skills.
- Provide personalized career preparation guidance.
- Track interview performance and learning progress.

## 🔄 Application Workflow


```text
    Register / Sign In
            |
            v
       Upload Resume
            |
            v
      Skill Extraction
            |
            v
   Role / Subject Selection
            |
            v
      Interview Setup
            |
            v
  Interactive Mock Interview
            |
            v
   Performance Evaluation
            |
            v
 Feedback & Recommendations
            |
            v
 Save History & Export Reports
```


> **Project Scope:** An educational interview preparation application using rule-based adaptive questioning and explainable evaluation. It is not a production recruitment or automated hiring system.

---





## Update an existing 4.x or 5.x installation

Stop the old server. Extract the new ZIP to a different location. Copy the entire contents of the new `nexusai-final` folder into your existing `NexusAI_Engineering_Final/nexusai-final` folder and choose **Replace files in the destination**. The ZIP contains no database, so the existing `data/` folder remains untouched. Back up `data/nexus.sqlite3` before upgrading. Then double-click START_WINDOWS.bat and visit port 8004.

## Run locally on Windows

1. Extract the ZIP; keep the previous version separately.
2. Stop any old NexusAI server using Ctrl+C in its terminal.
3. **Optional: preserve previous interviews before starting the new version.** Double-click `IMPORT_PREVIOUS_HISTORY.bat` and select the old project's `data/nexus.sqlite3`. This copies compatible accounts and reports, clears only the copied login-session tokens and does not overwrite an existing destination. Sign in using the old account. Do not import if the new database already contains data.
4. Double-click `START_WINDOWS.bat`, or open Command Prompt inside `nexusai-final` and run `set "PORT=8004" && python server.py` (use `py server.py` if Python is invoked as `py`).
5. Open http://127.0.0.1:8004 in Chrome. Leave the server window open.
6. Register a test account or try the demo. Stop the server with Ctrl+C.

Python 3.10+ is sufficient and no pip dependencies are required. Data is saved in `data/nexus.sqlite3` automatically. No API key is required. Do not open the HTML directly: this app needs the Python backend.

## What can you demonstrate?

- Register/sign in, upload a text-based PDF or TXT resume, review extracted skills.
- Compare 46 curated practice-role templates by skill coverage, or paste an actual job description and review its requirements. These are role ideas, **not live vacancies**; percentage is a fraction of the listed skills, not a hiring probability.
- Before practice, meet Nova, an original generated human-style professional interviewer. A local animated speaking image is displayed while speech plays, and a still portrait while waiting for an answer. No live video service, exact lip sync, or extra installation is required. All new interviews, voice prompts and scoring are in English; no regional speech package, language selection, or paid speech service is required. Legacy saved regional reports remain readable.
- Choose a role for a multi-round mock interview, or select **Engineering subject viva** to practise three rounds (3 questions each: Fundamentals, Practical Applications, Troubleshooting & Verification) or choose the quick five-question format. The curated catalog has 35 subjects across 21 branch categories; a custom subject and 1–8 topics support additional branches and courses. The custom questions are topic-based templates rather than a complete syllabus knowledge base.
- Each fresh role interview reserves a unique question-set index from the backend. Managerial and HR have 48 distinct curated main questions each (three competency groups of 16), so each has 4,096 combinations of three questions. All 4,096 consecutive allocations on one database are distinct at the full-round-set level, although individual questions may overlap. Introduction and technical rounds mix resume-aware, role-specific and varied prompts.
- An eligible response can trigger up to two consecutive follow-ups grounded in skills or expected terms actually found in the candidate's preceding answer. Short, skipped, low-coverage or unrecognized responses move to the next main question; per-round limits prevent endless questioning. Follow-ups are assessed separately from the main-question pass mark. The adaptive logic is rule-based, not an LLM, and it cannot understand every answer or guarantee correctness.
- After the HR questions, the candidate can ask up to three questions and receive a topical spoken/text response before explicitly finishing. Reply categories include training, role expectations, career growth, teamwork and next steps. Specific employer policies and salary are not fabricated. This unscored conversation is saved in the full report, not the interviewer-questions PDF.
- Test interviewer audio in setup. Browser speech now has visible status and a Windows-local System.Speech WAV fallback (no extra package or API key). A matching installed English voice is used if available. If audio is unavailable, the candidate can read the question and type a response. Replay pauses microphone capture to avoid recording the coach. Speak or type an answer, replay the question, skip it, end a round, or end the interview. Webcam preview and brightness measurement are optional. Do not call this face recognition, emotion inference or eye tracking. No video is stored.
- New sessions receive an explainable keyword/content/clarity/completion practice rubric. Previously saved regional reports retain their original self-review assessment; retrying one starts a new English interview. A candidate can review concepts, revise responses, save their own notes and compare the English rubric, retaining the original report.
- After each completed or explicitly ended session, the coaching report identifies demonstrated term coverage, incomplete responses, priority questions and missed terms, suggests a question-specific answer structure (e.g. STAR for behavioral questions), and generates a three-day practice plan. Feedback is saved with the original report; it can be regenerated from older evidence. The full report PDF includes feedback; questions-only PDF excludes it. This is explainable rule-based coaching, not automated factual grading.
- The camera is in a dedicated left-panel card. Desktop question content scrolls independently, and camera controls remain accessible. At narrow screen sizes the layout stacks without floating camera overlap.
- Search saved history by role, branch or language; reopen original question-level results, revisions and notes. Completed and explicitly ended sessions are saved, not unfinished sessions after a crash or abrupt tab closure.
- Choose **Save full report as PDF**, **Save questions as PDF**, or **Save all asked questions as PDF** from History. In the browser print dialog, select **Save as PDF**, then choose a filename. The questions-only export excludes answers and scores.
- Optional English meaning comparison uses Transformers.js with a pretrained MiniLM sentence model downloaded on demand. Compare the answer with an editable reference; this is cosine similarity, not a correctness guarantee, and it does not alter the rubric.

## Technology and architecture

```text
HTML/CSS/JavaScript → local Python HTTP JSON API → SQLite
        │                         ├─ Accounts, authenticated sessions, set allocator
        ├─ PDF.js/TXT parsing     └─ Private interview records and revisions
        ├─ Skill matching → role or subject selection
        ├─ Question bank + allocated set → adaptive interview controller
        ├─ Web Speech API / optional camera preview
        └─ Evidence rubric → review dashboard → browser print/export
```

| Layer | Implementation |
|---|---|
| Frontend | HTML5, CSS responsive layout, original generated professional interviewer with speech-state animation, JavaScript |
| Backend | Python standard-library HTTP server, JSON REST endpoints |
| Database | SQLite; users, login sessions, interview JSON reports and revisions |
| Security | Account-owned records, salted PBKDF2 hashes, random HttpOnly session tokens; localhost development only |
| Resume matching | Token-aware aliases and reviewed required-skill coverage |
| Question selection | SQLite atomic question-set allocator, curated banks, role/resume prompts and bounded keyword-dependent follow-ups |
| Speech interaction | English question prompts, browser speech synthesis/recognition and optional Windows-native fallback |
| Evaluation | Deterministic practice rubric; optional English embedding comparison; legacy report compatibility |
| Reports | DOM rendering with isolated print layout; browser Save as PDF |

The fictional interviewer uses an original generated 10-frame animation and a still frame. Browser/Windows speech playback toggles which image is shown; it is an approximate, repeating gesture animation, not a live human video or exact phoneme-level lip sync. The UI has brighter text, stronger controls, responsive layouts and reduced-motion support.

## Database and privacy

The database is local to the project folder and user reports are account-scoped. Do not commit the database, credentials, actual resumes or reports to GitHub. Use the supplied synthetic resume for demonstrations. The original audio and video are not stored, but submitted text and transcripts are retained. PDF.js, online fonts, browser speech services, and the optional semantic model may depend on external services; browser speech recognition may process audio remotely. TXT and typed practice can work offline.

## Tests and limitations

```bash
python -m unittest discover -s tests -v
node --test tests/*.test.js
```

The backend tests include a concurrent batch of 100 independent demo accounts (16 workers) allocating 100 distinct set indices, closing conversation validation/storage, speech input validation, a mocked Windows speech process, authentication, account isolation, Unicode review data, saved revisions and prior database import. JS tests verify all 4,096 possible complete sets for each round, skill matching, scoring boundaries, round gates, skipped and weak answers, answer-grounded follow-up limits, resume-focused ECE questions, four-round completion, HR conversation, custom subjects, English-only question flow, history, and print content using a DOM stub.
 
The included launcher is for one local machine. Multiple separate laptop installations do not share the SQLite sequence. A real multi-user public deployment requires a shared hosted backend/database, HTTPS, session hardening, rate limits, backups, and load testing. The 100-client allocation test does not establish full-interview hosting capacity.

The camera lifecycle, permission-error handling and feedback calculation were tested with mock media/DOM objects. Actual browser camera rendering, Windows speech and audio output have not been tested in this environment; the mocked engine tests only validate the logic. Test the actual Chrome layout, microphone, camera, English voice playback, PDF print preview and optional model on the laptop. Recognition accuracy and voices depend on the browser/device. The catalog is an educational sample, not every possible job or subject; scores cannot establish correctness or readiness for hiring.

See [Demo and viva](docs/DEMO_AND_VIVA.md) and [GitHub guide](docs/GITHUB_GUIDE.md).
