# Demonstration and viva guide

## Demonstrate on your laptop

1. Run START_WINDOWS.bat and open http://127.0.0.1:8004.
2. Sign in and upload examples/sample-ece-resume.txt. Show extracted skills and correct any missed skill.
3. Explain why the role match percentage is list coverage: 3 matched skills out of 5 listed requirements is 60%, not a 60% chance of employment.
4. Test the interviewer voice first (native Windows fallback is available if browser voices fail). Choose a role, e.g. VLSI/RTL, and Nova the professional virtual interviewer (English is the only language). Explain a project using relevant terms; show a response-based follow-up. Demonstrate a skipped/short response moving to the next main question. For a longer demo, clear the main questions in each round and ask the interviewer a training question in closing Q&A. Show personalized feedback: strengths, questions to revise, missing concepts, answer structure, and the three-day plan. Show question-level evidence and separate follow-up scoring.
5. Revise a weak answer and save a note; log out and back in to verify history. Confirm the original answer is preserved.
6. From History, save a full report and a questions-only PDF using Chrome's Save as PDF destination. Check that questions-only has no answers.
7. Open Engineering subject viva. Select EEE/Electrical Machines, then select a different coach. Show the three-round English subject path and question-by-question evaluation. Try the optional quick viva. Test a custom subject.
8. Test webcam permissions and speech recognition on your actual device. Verify English voice playback and typed-answer fallback.

## Explain how the software actually works

- Problem: preparation tools often lack reviewable evidence, a structured technical viva, and an accessible practice choice across engineering branches.
- Resume: extract document text, recognize skills via token/alias matching, allow correction, then compare the candidate's profile with curated role requirements or a supplied posting.
- Interview: build a question plan, reserve a set index using a SQLite transaction, select role/subject/resume questions, collect typed or transcribed responses. 48 base questions in each Managerial and HR bank yield 4,096 three-question combinations for each round. Individual questions may recur, but full sets differ over 4,096 consecutive allocations within one shared database. After a substantive answer, the controller can ask up to two chained follow-ups about terms in the answer and applies a round-level cap. The HR closing conversation gives simulated guidance and is not scored. New practice sessions are in English; earlier regional reports are retained for compatibility.
- Evaluation: score English practice with a deterministic rubric and expected terms; show evidence. It is not a general-purpose verifier of factual accuracy. Optional pretrained embeddings compare two English texts semantically, but cannot establish truth.
- Multimodal inputs: text, optional speech transcript, and optional local camera brightness/environment checks. Do not claim facial expression, emotion, confidence, identity or gaze detection.
- Database: the local server owns authenticated records in SQLite. The revision remains separate from the original answer. The report is saved when the interview is finished or explicitly ended.
- Exports: a print-only document is built from the saved data. Full report and questions-only are separate formats.
- Main contribution: a unified and explainable practice workflow with role and subject modes, English speech interaction, saved evidence, revisions and question library, rather than simply a landing page.
- Future work: validated semantic answer grading, broader subject banks, verified job listing integration, secure hosted deployment, and improved offline speech/phoneme-linked avatar animation.

## Interview-ready evidence

Explain the files and trace one request from frontend to backend. Demonstrate actual behavior and your own testing instead of claiming you implemented or trained a model independently. Use the repository and tests to learn and explain the modifications. Update the project report/PPT to match the features you actually validate.

## Quick technical viva: adaptive features

- Why do users get different HR and Managerial sets? The SQLite transaction assigns a unique sequential number; a modular bijection maps it to one of 4,096 indexes. Three base-16 digits select one question from each competency group.
- How do follow-ups work? The answer is evaluated against expected terms. A sufficiently substantive answer containing a recognized skill or expected term can receive a context-based follow-up; subsequent response determines whether another is appropriate. A weak response moves to the next main prompt. This is explainable rule-based adaptation, not a trained conversational LLM.
- How does the HR closing work? A topic classifier chooses a role-aware general reply; the candidate can ask three questions and then manually finish. Employer-specific facts are not invented. The transcript is stored separately.
- How does the avatar move? Browser voice and local audio playback start/stop events toggle a local generated speaking GIF and a matching still portrait. This is approximate speech-state animation, not exact lip sync.
- What was tested? Automated JavaScript workflow, all set combinations and a 100-account concurrent HTTP server allocation batch; actual browser media and layout still need testing on the presentation laptop.

## Version 5.1 updates

The camera is no longer a floating overlay: it stays in a dedicated panel below the fixed navigation. It is optional, local-only and not part of the score. The professional virtual interviewer uses original generated artwork with a local speech-state gesture animation; no branded character art. The feedback module builds evidence-linked strengths, improvement targets, priority question advice and an adjustable three-day practice routine from saved report data. This is rule-based coaching, not an LLM or factual correctness checker.

## Version 5.2 avatar update

The cartoon coach has been replaced by Nova, an original fictional realistic professional interviewer. A ten-frame GIF plays while the speech engine is speaking. Its first frame appears during listening/idle states. The visual is not a real video call or phoneme-level lip sync, and reduced-motion users see the static portrait. Camera, scoring, question banks, feedback, history and reports use the same logic as 5.1.
