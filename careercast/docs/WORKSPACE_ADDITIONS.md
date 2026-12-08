# Reference feature comparison and additions

## Workspace additions - 8 December 2026

Compared against `tcaishwarya63-bit/AI-career-intelligence-platform` at commit
`6c268287620f4517abf5a6c56cdde0285b28b5ea`. Missing workflows were independently
implemented for this project's React/FastAPI architecture. The reference had no
root license file at the inspected commit; no source files, weights, synthetic
training rows, private records or unverified benchmark claims were copied.

| Feature | Where to open | Behavior |
|---|---|---|
| Practice assessments | `/assessments` | Python, SQL and aptitude; 15 questions, explanations, actual answer scoring and recent history |
| Mock interview | `/interview` | Six prompts, 90-second practice timer, written drafts and explicit self-review rubric |
| Certificates | `/certificates` | Existing 10 Google pathways plus an earned-credential tracker with dates and optional verification links |
| Opportunities | `/opportunities` | Official Infosys/TCS portals and an application-status tracker; no invented live vacancies, salaries or deadlines |
| My Progress | `/progress` | Practice averages, interview self-review, learning checklist, credentials and applications |
| Notifications | `/notifications` | Profile/report actions and open support tickets; dismiss/restore on this device |
| Global search | `/search?q=python` | Search workspace pages, the existing 10 courses and 10 certification pathways |
| Settings | `/settings` | Light/dark/system appearance, name editing, password change, server activity and sign out all sessions |
| Help & support | `/help` | FAQs, private tickets with close action and optional product feedback |
| Career helper | Floating button | Built-in keyword guidance and page links; explicitly not a generative AI service |
| Browser extraction | My Profile / Resume Analyzer | PDF.js and Mammoth read actual PDF/DOCX text locally; review before applying to a profile |

### Storage, security and limits

Account security, activity, tickets and product feedback use authenticated,
account-scoped backend tables. Additive tables are created on API startup; old
profile/resume tables and private files are preserved. Password changes require
the current password, at least eight characters, uppercase, lowercase, a number,
and a symbol (bcrypt's 72-byte limit applies). Password changes and sign-out-all
increment an account token version and invalidate existing bearer tokens.
Previously issued tokens use version zero until that account revokes sessions.
Ordinary sidebar sign-out still clears only the current browser's session.

Quiz history, interview drafts, credentials, applications, dismissed updates and
learning checklists are account-keyed browser records, not cloud-synchronised.
Appearance is a device preference. Clearing browser storage removes local records.
Certificates are self-reported; checklist progress does not prove proficiency.
The interview rubric is self-assessed, not model scoring or an employer decision.

Browser extraction uses bundled PDF.js workers and Mammoth raw-text parsing,
not decoding PDF/DOCX binary bytes as plain text. It accepts files up to 5 MB
(and up to 20 PDF pages), does not upload the file, does not run spaCy or OCR,
and does not fabricate certifications from company names. Applying the reviewed
fields requires a running API; extraction alone creates no server resume record.
Scanned, encrypted or malformed documents may require manual profile entry.

Tickets are stored privately by this application; no email is sent and no staffed
support response is promised. Product feedback is separate from the recommendation
satisfaction benchmark. No Supabase migration, external chat provider, microphone,
Google Form, third-party support delivery or live job-feed integration was added.

### Verification

25 backend tests pass, including session invalidation, password checks, account
isolation and feedback validation. Eight frontend scoring/validation tests and
the production build pass. Browser checks covered quiz scoring, ticket creation,
credential dates, applications, search, notifications, interview drafts, theme
navigation and mobile overflow. Actual PDF and DOCX browser extraction and saving
reviewed DOCX fields were verified against an isolated synthetic account/API.

The deployed career model weights and frozen quality thresholds are unchanged.
The 78% macro F1 acceptance gate remains unmet at 36.97%; these UI additions do
not claim to solve the previously reported model-quality failure.
