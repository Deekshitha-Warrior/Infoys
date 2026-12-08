# CareerCast

A career exploration workspace with a navy sidebar, lavender surfaces, purple
actions, profile-driven dashboards, and transparent model evaluation.

## Features

- Registration, JWT login, protected pages, and validated profile editing.
- PDF/DOCX resume upload, spaCy NER plus rules, aliases, extraction review,
  profile import, and eight transparent resume completeness checks.
- Logistic Regression, Random Forest, and XGBoost classifiers with stratified
  cross-validated hyperparameter tuning and a separate held-out split.
- TF-IDF, multi-hot skills, and averaged fine-tuned Sentence-BERT skill vectors.
- Top-K ranking, individual model probabilities, core-skill alignment, skill
  gaps, prediction history, personalized PDF report export, and a learning roadmap.
- Evaluation page showing actual metrics, acceptance gates, and data limits.

The UI follows the supplied visual references. Placement feeds, mock interviews,
live market statistics, and ATS/grammar vendor scores are not fabricated.

## Authentication

CareerCast uses email/password authentication built with **FastAPI**, **JWT**,
and **bcrypt**.

| Component | Technology and behavior |
|---|---|
| Registration and login | FastAPI JSON endpoints: `POST /api/auth/register` and `POST /api/auth/login` |
| Password storage | Passlib with bcrypt hashes; plaintext passwords are not stored |
| Access tokens | `python-jose` signs JWTs with HS256; tokens expire after 8 hours and identify the user through the `sub` claim |
| Protected API requests | FastAPI `OAuth2PasswordBearer` extracts `Authorization: Bearer <token>`; the backend verifies the token and loads its user from the database |
| Account data | SQLAlchemy with SQLite by default; profiles, resumes, and prediction history are scoped to the authenticated account |
| Frontend session | React AuthContext stores the token as `cc_token` and user details as `cc_user` in browser localStorage; an Axios interceptor attaches the token |
| Protected pages and logout | React protected routes require a signed-in user; logout clears the local session; API 401 responses clear it and redirect to login |

Registration rejects duplicate email addresses. Login checks the supplied
password against the stored bcrypt hash before issuing a token. Both successful
registration and login return an access token and basic user details.

The current implementation uses bearer tokens in localStorage, rather than
HttpOnly cookies. Ordinary logout removes the browser token. Settings now supports authenticated password changes and server-side revocation of all account sessions. There is no refresh-token flow, email
verification, password-reset flow, social login, or multi-factor authentication.
Set a strong private `SECRET_KEY` in the backend process environment before a
shared deployment; the source includes a development fallback key.

Implementation: `backend/app/auth.py`, `backend/app/routers/auth.py`,
`frontend/src/context/AuthContext.jsx`, and `frontend/src/api.js`.

## Dashboard score explanations

The dashboard now shows career match indices, individual model probabilities,
skill match/gap ratios, learning-task completion, roadmap coverage, profile and
resume completeness, and model validation results, with formulas.
See [score definitions and PDF traceability](SCORING.md).

## Progress through Milestones 1, 2, 3 and 4

The implementation below is delivered. **Feature completion and benchmark
acceptance are different:** several model/data targets are still unmet.

### Milestone 1 - Profile ingestion, resume parsing and baseline prediction

- Built validated profile forms for education, technical/soft skills,
  certifications, and work experience.
- Added account registration/login, protected pages, and account-scoped data.
- Implemented PDF/DOCX resume upload and spaCy NER with skill/role/education
  rules, alias normalization, extraction review, and confirmed profile import.
- Added eight structural resume completeness checks and improvement suggestions.
- Trained Logistic Regression with cross-validated parameter tuning; saved the
  trained model and connected it to career prediction.
- Added prediction reports, vocabulary coverage, and persisted prediction history.

**Results:** 359 anonymized public survey profiles, 269 training profiles and
90 held-out profiles across 10 career categories. Logistic Regression accuracy
is **55.56%**, below the required 65%. An additional 48-configuration tuning
experiment scored 52.22% on the same holdout, so it did not replace the better
baseline. Parser precision on 200 independently annotated resumes is unverified.

### Milestone 2 - Advanced ML, semantic features and recommendations

- Added Random Forest and XGBoost with cross-validated hyperparameter tuning.
- Combined TF-IDF, canonical multi-hot skills, and fine-tuned Sentence-BERT skill
  embeddings. Fine-tuning used 480 pairs from 240 O*NET occupation descriptions.
- Implemented Top-K ranking using 80% mean classifier probability and 20% curated
  skill alignment, with individual model scores, matching and missing skills.
- Added Career Intelligence, Skill Analysis, a learning roadmap with device-local
  progress, and 10 Google courses plus 10 certificate/certification pathways.
- Added separate personalized Career Intelligence and Skill Analysis PDF reports,
  model evaluation, and stale-profile/model detection for saved reports.
- Standardized dashboard, authentication pages, and workspace UI in navy/violet.

| Model or ranking | Accuracy | Macro F1 | Top-5 recall |
|---|---:|---:|---:|
| Logistic Regression | 55.56% | 43.25% | 88.89% |
| Random Forest | 37.78% | 28.44% | 86.67% |
| XGBoost | 48.89% | 30.20% | 88.89% |
| Mean ensemble | 53.33% | 36.97% | 90.00% |
| Final career ranking | 53.33% | 37.53% | 90.00% |

**Acceptance:** Top-5 recall reaches 90% on this survey split. Ensemble macro F1
remains below the 80% Milestone 2 target. Mean synonym cosine similarity is
71.68%, below 85%. No SemEval or curated LinkedIn transition validation was
performed; the collected survey is not presented as either benchmark.

### Milestone 3 - Skill gaps, APIs, registry, CI and review UI

- Added authenticated read-only recommendations, supported-career queries,
  detailed skill-gap reports, and CSV downloads alongside the prediction API.
- Added actionable practice activities, portfolio evidence suggestions, and
  resource links to Skill Analysis and Learning Path.
- Added optional per-skill relevance feedback with account isolation and
  stale-profile checks, plus an aggregate pilot-report command.
- Configured MLflow experiment tracking and versioned registration of all three
  classifiers. Registered models were reloaded and their probability outputs
  matched the original models. No failing model was promoted.
- Added GitHub Actions for API tests, frontend scoring tests/build, and an
  independently recomputed macro F1 gate of at least 78%, with regression checks.
- Built a Streamlit review prototype using authenticated FastAPI requests,
  Plotly career probability charts, and JSON/CSV/PDF downloads.
- Added a Docker deployment recipe and configurable backend CORS origins.
- Added dashboard match indices, confidence, skill match/gap, learning progress,
  roadmap coverage, profile/resume completeness, vocabulary coverage, and model
  validation metrics, with visible formulas and honest unavailable states.

**Verification:** 11 backend tests and 3 JavaScript scoring tests passed; the
production frontend build passed. Streamlit login, charts, plans and exports
were checked against an isolated test API. A local HTTP test of 120 requests
at concurrency 5 had zero errors, with p95 latencies of **222.11 ms prediction,
185.66 ms recommendation, and 102.40 ms gap report**. These pass 300 ms locally
with a warm model, not a public-host performance guarantee.

**Remaining acceptance:** the 78% CI macro F1 gate correctly fails at the current
36.97%. GitHub administrators must require the status check to enforce merge
blocking. Real pilot skill-gap relevance of at least 78% is unverified. No
public backend was provisioned; the Docker recipe was not built here because
Docker CLI was unavailable. Frontend deployment alone does not host the API.

### Milestone 4 - Packaging, testing and finalization

- Added a pip-installable Python library with bundled model assets and a public
  API, plus CLI commands for validation, resume parsing, predictions, gaps,
  PDF/CSV exports, batches, cohort summaries and the API/Streamlit servers.
- Expanded integration/regression coverage to 20 backend tests, including
  batch/single prediction parity, CLI output, cohort privacy and feedback.
- Added Streamlit career comparisons, uploaded-cohort distribution/skill-gap
  analytics, aggregate exports and optional recommendation-satisfaction ratings.
- Published CLI documentation, generated OpenAPI/REST reference, release guide,
  and enriched model/dataset cards with Hugging Face-style metadata.
- Built and checked wheel/source distributions, verified installed-wheel inference
  outside the source checkout, and added packaging/batch checks to GitHub Actions.

**Measured result:** the 1,000-profile structured-input CLI batch completed in
**20.741 seconds**, under four minutes on this Windows machine. The test covers
validation, feature extraction, all models, ranking, gap analysis and JSON output;
it does not benchmark parsing 1,000 resumes or deployed-host performance.
**82% user satisfaction remains unverified** without real participants. Packages
and cards are available in the source release; no PyPI/Hugging Face upload or
public-backend deployment is claimed. See the Milestone 4 guide for setup.

### Score interpretation and data limits

Career match indices are ranking heuristics; model probabilities are
uncalibrated and do not measure hiring success. Checklist matches and
self-reported learning progress are not assessed proficiency. Confidence
intervals, live market-demand scores, and trained experience-recency weighting
are not available and are not replaced with invented percentages. The test
split has been evaluated previously; it is not fresh external validation.

Detailed evidence: [Milestones 1-2](MILESTONES.md),
[Milestone 3 setup](MILESTONE3.md), [dashboard formulas](SCORING.md), and
[measured model evaluation](artifacts/evaluation.json).

## Run on Windows

Tested with Python 3.14 and Node.js 26. Use the exact ML versions in
`backend/requirements.txt` when loading the included model bundle.

From the project directory:

```powershell
.\Start-CareerCast.ps1
```

The script creates a local virtual environment, installs dependencies, downloads
the spaCy English model, and starts both services. Use the local URL Vite prints.
The backend listens on `http://127.0.0.1:8000`. Ports 5173 and 5174 are allowed
for local frontend development. Stop the script with Ctrl+C.

Alternatively use two terminals:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m spacy download en_core_web_sm
.\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```powershell
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

The included classifier contains the compact skill embedding table. Normal
inference does not download a transformer or require torch. The full fine-tuned
encoder is a training artifact excluded from Git and the source ZIP; it can be
recreated with the commands below.

## Use the workspace

1. Create an account and complete My Profile. Press Enter to add each skill tag.
2. Optionally upload a resume, review extracted fields, and save confirmed data.
3. Choose **Analyze my profile** on Dashboard or Career Intelligence.
4. Compare paths, open Skill Analysis, and choose a target career.
5. Use Learning Path to open resources and mark progress on this device.
6. After changing profile inputs, generate a fresh analysis. Stale reports stay
   in account-scoped history but are not displayed as current recommendations.
7. Open Model Evaluation before interpreting confidence or acceptance status.

## Reproduce data and training

Run from `backend` after installing training dependencies:

```powershell
python -m pip install -r requirements-training.txt
python -m ml.prepare_data
python -m ml.embeddings
python -m ml.train --semantic
```

`prepare_data` downloads a version-pinned public survey, removes names, gender,
URLs and email addresses, maps first-job labels to broad career categories,
deduplicates feature text, and records hashes. O*NET software skills and
occupational descriptions supply the embedding fine-tuning corpus. Read
`../data/DATA_CARD.md` and `../data/manifest.json` for provenance.

Fine-tuning uses 240 O*NET descriptions and 480 positive/negative pairs, separate
from the survey validation set. Compact 384-dimensional embeddings are exported
for the curated skill vocabulary; inference averages known skill vectors. New
unknown skills are reported through vocabulary coverage. This is not an
unrestricted semantic encoder for arbitrary unseen resume text.

The classifier split is stratified 75/25 with seed 42; TF-IDF is fitted inside
every CV fold. Hyperparameters use three-fold macro-F1 optimization. Reports
include accuracy, macro precision/recall/F1, and Top-5 recall. The ranking is
80% mean model probability and 20% curated skill alignment. Probabilities are
uncalibrated and are not probabilities of hiring success.

## Tests

```powershell
cd backend
python -m pip install -r requirements-dev.txt
python -m pytest -q
cd ../frontend
npm run build
```

Tests use a fresh in-memory database and synthetic documents. They cover auth,
profile validation, predictions, account isolation, stale history detection,
resume upload/review, corrupt and oversized files, and spaCy fallback behavior.

To evaluate a real independently annotated parser corpus:

```powershell
python -m ml.evaluate_parser path/to/gold_resumes.json --output parser_report.json
```

The expected annotation schema is documented in that module. At least 200
independent resumes and 90% measured precision are required for its gate.

## API

Interactive API docs: `http://127.0.0.1:8000/docs`.

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/register`, `/api/auth/login` | Account and JWT session |
| `GET/POST/PUT /api/profile/me` | Validated profile |
| `POST /api/resume/upload` | Parse PDF/DOCX, maximum 5 MB |
| `GET /api/resume/latest`, `/api/resume/all` | Account resume history |
| `POST /api/resume/{id}/apply` | Apply confirmed data |
| `POST /api/intelligence/predict?k=5` | Predict and save Top-K ranking |
| `GET /api/intelligence/history` | Last 20 account-scoped reports |
| `GET /api/intelligence/models` | Measured evaluation and acceptance gates |
| `GET /api/intelligence/resume-analysis` | Latest resume structural checks |

SQLite creates `users`, `profiles`, `resumes`, and `predictions`. Set
`DATABASE_URL` to configure another SQLAlchemy database (install its driver).
Set `SECRET_KEY` in the server environment before any shared deployment.
Set `VITE_API_URL` when the frontend uses a different API origin.
Local databases, uploaded resumes, environments, caches, and dependencies are
excluded from Git and the source archive.

## Data and model notices

- O*NET 31.0, USDOL/ETA, CC BY 4.0; transformed for skill intelligence.
  https://www.onetcenter.org/license_db.html
- dyno7 career_recommender, publisher MIT metadata, anonymized feature subset.
  https://huggingface.co/datasets/dyno7/career_recommender
- sentence-transformers/all-MiniLM-L6-v2, Apache 2.0; fine-tuned on O*NET.
  https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2

No source organization endorses CareerCast or its recommendations.

## Deploy the frontend on Vercel

Set Root Directory to `careercast/frontend`, Framework Preset to **Vite**,
Install Command to `npm ci`, Build Command to `npm run build`, and Output
Directory to `dist`. Redeploy after changing these settings. The included
frontend `vercel.json` handles React Router deep links such as `/login`.
The repository-root `vercel.json` also supports leaving Root Directory at the
repository root. Production HTML should reference `/assets/`, not `/src/main.jsx`.

Set `VITE_API_URL` to your deployed FastAPI backend's public HTTPS address before
building. The default `http://localhost:8000` only works on your computer.
Deploying this frontend does not start the Python backend. The current backend
CORS list allows local origins only; include `https://careercast.vercel.app`
when deploying the backend. Use a private `SECRET_KEY`, a persistent database,
and persistent storage for uploaded resumes on that backend.

[Milestone 4 installation, CLI and acceptance evidence](MILESTONE4.md).

## Latest verification - 26 November 2026

All four milestone implementation workflows were rechecked: 20 backend tests,
3 frontend scoring tests, the frontend build, isolated installed-wheel inference,
and Streamlit login/comparison/cohort/export checks passed. The latest cold-process
1,000-profile batch completed in 20.741 seconds. See [readiness evidence](artifacts/readiness.json).

Run the main app with `Start-CareerCast.ps1`; add `-Review` to start the Streamlit
review UI too. The launcher installs the pip package, waits for API readiness,
and uses fixed local ports 5173, 8000 and 8501. `-SkipSetup` is for an already
prepared environment; `-PythonExecutable` selects an explicit environment.

Implementation readiness is not full benchmark acceptance: baseline accuracy,
macro F1, independent parser validation and real-user feedback targets remain
unmet/unverified. The CI F1 gate is intentionally retained, not bypassed.

## Model quality follow-up - 26 November 2026

A training-only five-fold macro-F1 search compared 32 configurations of Logistic
Regression, Random Forest and XGBoost with word/character text features. The
CV-selected candidate achieved 36.67% held-out macro F1, below the current
ensemble's 36.97%; it was not deployed. The existing model and 78% CI requirement
remain unchanged. See the improvement experiment artifact for exact parameters.

Training now writes to a new candidate folder by default instead of overwriting
the running model. Explicit promotion requires all measurable model targets and
no F1 regression on the fixed split. Every candidate gets a distinct version.
The CI job now adds a clear summary/annotation showing actual F1, required F1 and
regression status, and never accepts a configured threshold below 78%.

### Model failure diagnostics

The CI quality summary now lists training/test support, predicted counts, precision, recall and F1 for every career. The downloadable `model-quality-evidence` artifact also contains a labeled confusion matrix and aggregate error counts, without profile text. The measured macro F1 remains 36.97%, below 78%; this reporting change does not claim a passing model. Software QA has only 6 training and 2 test profiles and no correct predictions in the frozen holdout. More representative, independently labeled data and renewed validation are needed before acceptance can be claimed.

### Full-profile semantic experiment

A further 24-configuration experiment used the local O*NET-trained MiniLM encoder on complete profile text, comparing Logistic Regression and SVM with five-fold training-only selection. The selected Logistic Regression candidate achieved 31.06% held-out macro F1 (40% accuracy), below the deployed ensemble at 36.97% macro F1. It was not deployed. See `careercast/artifacts/semantic_experiment.json` from the repository root and `python -m ml.semantic_experiment` from backend (training dependencies and the local sentence encoder required). Neither experiment fixes the 78% CI acceptance failure. A substantially improved, independently validated model is still required; rerunning CI or changing report formatting cannot meet that requirement.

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

## Additional public-data training experiment - 8 December 2026

Collected two pinned public example-resume sources and retained 478 feature-only
profiles after removing duplicate/ambiguous feature sets. Only allowlisted skills
and education terms are retained; raw resume text, names and contacts are not
saved. Provenance, licenses, source hashes and counts are in
`careercast/data/supplemental_manifest.json` from the repository root.

The experiment fits the original 269 training profiles with weighted supplemental
data, selects parameters using three-fold training-only macro F1, and evaluates
once on the unchanged 90-profile survey holdout. It compares 48 configurations
across Logistic Regression, Random Forest and XGBoost, using TF-IDF, multi-hot
skills and the existing compact Sentence-BERT vectors. The supplemental dataset
is proxy resume-category data, not a fresh career-transition benchmark.

| Candidate | Accuracy | Macro F1 | Top-5 recall |
|---|---:|---:|---:|
| logistic regression | 51.11% | 36.97% | 88.89% |
| random forest | 44.44% | 28.21% | 86.67% |
| xgboost | 54.44% | 44.96% | 87.78% |
| Candidate mean ensemble | 50.00% | 36.92% | 92.22% |

**Not promoted:** the candidate ensemble scored 36.92% macro F1, versus the live
model at 36.97% and the required CI target of 78%. XGBoost improved individually
to 44.96%, but that is not a passing ensemble result. The live weights, survey,
split, labels and quality threshold remain unchanged. The holdout has been used
in previous development and is not independent external validation.

Reproduce from `careercast/backend` with the normal backend environment:

```powershell
python -m ml.supplemental_data
python -m ml.train_augmented
```

Preparation downloads the pinned source CSV files into memory and writes only
controlled feature terms. Training validates saved inputs, excludes survey feature
overlap, computes weighted class balance inside each fold, caps numerical library
threads and saves a new candidate directory. It has no automatic promotion path.
Details: `careercast/artifacts/augmentation_experiment.json` and
`careercast/docs/MODEL_IMPROVEMENT.md` from the repository root.
