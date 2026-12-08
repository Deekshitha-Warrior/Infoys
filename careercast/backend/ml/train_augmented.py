"""Tune supplementary training on survey CV; evaluate once on the fixed holdout.

Always saves a candidate. Never replaces live weights or changes acceptance rules.
"""
import json
from collections import Counter
from datetime import datetime, timezone

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import ParameterGrid, StratifiedKFold
from xgboost import XGBClassifier
from threadpoolctl import threadpool_limits

from app.intelligence import ROOT, ARTIFACTS
from ml.features import SkillFeatures
from ml.quality_gate import content_hash, required_f1
from ml.train import metrics
from ml.supplemental_data import validate_supplemental


def weighted_balance(labels, source_weights, count):
    totals = np.bincount(labels, weights=source_weights, minlength=count)
    if np.any(totals <= 0):
        raise ValueError("Every career needs training examples")
    return source_weights * source_weights.sum() / (count * totals[labels])


def make_model(name, params):
    if name == "logistic_regression":
        return LogisticRegression(max_iter=2000, random_state=42, **params)
    if name == "random_forest":
        return RandomForestClassifier(n_estimators=100, n_jobs=1, random_state=42, **params)
    return XGBClassifier(n_estimators=60, n_jobs=2, max_bin=64, tree_method="hist", random_state=42,
                         objective="multi:softprob", eval_metric="mlogloss", **params)


@threadpool_limits.wrap(limits=2)
def main():
    contract = json.loads((ARTIFACTS / "quality_contract.json").read_text())
    for path, key in [(ROOT / "data/career_profiles.json", "dataset_sha256"),
                      (ARTIFACTS / "split.json", "split_sha256")]:
        if content_hash(path) != contract[key]:
            raise ValueError("Frozen benchmark changed")
    records = json.loads((ROOT / "data/career_profiles.json").read_text())
    extra = json.loads((ROOT / "data/supplemental_profiles.json").read_text())
    validate_supplemental(extra, records)
    extra_hash = content_hash(ROOT / "data/supplemental_profiles.json")
    manifest = json.loads((ROOT / "data/supplemental_manifest.json").read_text())
    if manifest["benchmark_sha256"] != contract["dataset_sha256"]:
        raise ValueError("Supplementary data filtered against a different survey")
    split = json.loads((ARTIFACTS / "split.json").read_text())
    train, test = split["train"], split["test"]
    if set(train) & set(test) or sorted(train + test) != list(range(len(records))):
        raise ValueError("Invalid evaluation split")
    labels = sorted({row["career"] for row in records})
    y = np.array([labels.index(row["career"]) for row in records])
    extra_y = np.array([labels.index(row["career"]) for row in extra])
    original_texts = np.array([row["text"] for row in records])
    extra_texts = [row["text"] for row in extra]
    cv = StratifiedKFold(3, shuffle=True, random_state=42)
    folds = []
    for fit, validation in cv.split(original_texts[train], y[train]):
        actual_fit = np.array(train)[fit]
        actual_validation = np.array(train)[validation]
        # External data is used for fitting only, never as the CV validation set.
        transformer = SkillFeatures(semantic=True).fit([*original_texts[actual_fit], *extra_texts])
        folds.append((transformer.transform([*original_texts[actual_fit], *extra_texts]),
                      transformer.transform(original_texts[actual_validation]),
                      np.r_[y[actual_fit], extra_y], y[actual_validation], len(fit)))
    grids = {
        "logistic_regression": {"C": [.5, 2, 8, 32]},
        "random_forest": {"max_depth": [8, None], "min_samples_leaf": [1, 2]},
        "xgboost": {"max_depth": [2, 4], "learning_rate": [.05, .15]},
    }
    selected, comparisons = {}, []
    for name, grid in grids.items():
        best = None
        for params in ParameterGrid(grid):
            for extra_weight in [0, .15, .5, 1]:
                scores = []
                for x_fit, x_valid, y_fit, y_valid, n_original in folds:
                    weights = np.r_[np.ones(n_original), np.full(len(extra), extra_weight)]
                    model = make_model(name, params)
                    model.fit(x_fit, y_fit, sample_weight=weighted_balance(y_fit, weights, len(labels)))
                    scores.append(f1_score(y_valid, model.predict_proba(x_valid).argmax(1),
                                           labels=list(range(len(labels))), average="macro", zero_division=0))
                row = {"model": name, "parameters": params, "supplemental_weight": extra_weight,
                       "mean_cv_f1_macro": round(float(np.mean(scores)), 6)}
                comparisons.append(row)
                print("CV trial:", json.dumps(row), flush=True)
                if best is None or row["mean_cv_f1_macro"] > best["mean_cv_f1_macro"]:
                    best = row
        selected[name] = best
        print("CV selection:", json.dumps(best), flush=True)
    # All decisions are fixed before generating any holdout predictions.
    if content_hash(ROOT / "data/supplemental_profiles.json") != extra_hash:
        raise ValueError("Supplementary data changed during training")
    transformer = SkillFeatures(semantic=True).fit([*original_texts[train], *extra_texts])
    x_fit = transformer.transform([*original_texts[train], *extra_texts])
    x_test = transformer.transform(original_texts[test])
    y_fit = np.r_[y[train], extra_y]
    models, model_metrics, probabilities = {}, {}, []
    for name, choice in selected.items():
        weights = np.r_[np.ones(len(train)), np.full(len(extra), choice["supplemental_weight"])]
        model = make_model(name, choice["parameters"])
        model.fit(x_fit, y_fit, sample_weight=weighted_balance(y_fit, weights, len(labels)))
        p = model.predict_proba(x_test)
        models[name] = model
        model_metrics[name] = metrics(y[test], p)
        probabilities.append(p)
    ensemble = metrics(y[test], np.mean(probabilities, axis=0))
    version = "career-augmented-" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    folder = ARTIFACTS / "candidates" / version
    folder.mkdir(parents=True, exist_ok=False)
    joblib.dump({"models":models, "vectorizer":transformer, "labels":labels,
                 "version":version, "data_scope":"Survey with public example-resume proxy training; frozen survey evaluation."},
                folder / "career_models.joblib")
    result = {"version":version, "trained_at":datetime.now(timezone.utc).isoformat(),
              "survey_train_rows":len(train), "supplemental_rows":len(extra), "test_rows":len(test),
              "supplemental_class_counts":dict(Counter(r["career"] for r in extra)),
              "configurations":len(comparisons), "selection":"Three-fold survey training-only macro F1. Supplemental examples are fitting-only in every fold; source weights and class balance are computed in the fitting fold.",
              "best_cv":selected, "cv_comparisons":comparisons, "models":model_metrics, "ensemble":ensemble,
              "minimum_macro_f1":required_f1(contract), "threshold_pass":ensemble["f1_macro"] >= required_f1(contract),
              "current_macro_f1":contract["baseline_macro_f1"], "deployed":False,
              "candidate_directory":folder.relative_to(ROOT).as_posix(),
              "data_sha256":extra_hash,
              "limitations":manifest["limitations"] + ["Survey holdout was evaluated in previous development; not fresh external validation.",
                  "No test labels used to fit or select parameters; no benchmark rows, labels or thresholds changed.",
                  "No automatic promotion, even if a candidate improves. All required promotion criteria need verification."]}
    (folder / "evaluation.json").write_text(json.dumps(result,indent=2),encoding="utf-8")
    (ARTIFACTS / "augmentation_experiment.json").write_text(json.dumps(result,indent=2),encoding="utf-8")
    print(json.dumps({k:v for k,v in result.items() if k!="cv_comparisons"},indent=2),flush=True)


if __name__ == "__main__":
    main()
