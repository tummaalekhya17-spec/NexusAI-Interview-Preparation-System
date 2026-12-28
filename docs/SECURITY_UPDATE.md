# Security update — portfolio demo

Added in-memory request limits (8 login attempts per email/IP, 120 login requests, 30 registrations and 150 demo requests per peer IP per 10 minutes), socket timeout, anti-framing and referrer/permissions headers, HTTPS HSTS when secure-cookie mode is enabled, secure logout cookie, report size and history caps (30 demo / 200 registered). Existing user isolation and raw resume exclusion are covered by integration tests.

PDF.js 3.11.174 remains in use: existing getDocument explicitly disables isEvalSupported. This is a mitigation, not a library upgrade. Upgrade and browser compatibility testing remain necessary. Rate limits reset on restart and proxy IP sharing may affect multiple visitors; configure trusted proxy handling and persistent/distributed limits before production. Render free disk is ephemeral. Live browser camera, microphone, PDF parsing and deployment were not tested. Do not use real resumes or reused passwords in the public demo. This is not a production security certification.

Local verification: 12 Python tests passed; all three JavaScript test scripts passed. No UI files changed.
