# Public-data model improvement attempt

Verification: 30 backend tests pass, including feature allowlisting, ambiguous
labels, overlap rejection and weighted class balance. Hash checks confirm that
the active model, original survey, split and acceptance contract are unchanged.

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
