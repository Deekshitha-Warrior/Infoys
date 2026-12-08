import numpy as np
from ml.supplemental_data import controlled_features, prepare, validate_supplemental, SOURCES
from ml.train_augmented import weighted_balance
import pytest


SOURCE = {"dataset":"fixture","revision":"fixed","category_column":"Category","text_column":"Resume"}


def test_only_allowlisted_features_are_retained_and_titles_are_not_features():
    features = controlled_features("Jane Private, jane@example.com, +91 9999999999. Python SQL Git. Software Developer.")
    assert features == ["git", "python", "sql"]


def test_supplemental_deduplication_and_conflict_exclusion():
    seen = {}
    rows = [
        {"Category":"Python Developer","Resume":"Python SQL Git"},
        {"Category":"Java Developer","Resume":"Python SQL Git"},
        {"Category":"Testing","Resume":"Python SQL Git"},
        {"Category":"unmapped","Resume":"Python SQL Git"},
    ]
    retained, counts = prepare(rows, SOURCE, [], seen)
    assert len(retained) == 1  # Initial occurrence; final collection filters it.
    assert seen["git | python | sql"] is None
    assert counts["duplicate_feature_set"] == 1
    assert counts["conflicting_feature_labels"] == 1
    assert counts["unmapped_category"] == 1
    assert [r for r in retained if seen[" | ".join(r["feature_terms"])] == r["career"]] == []


def test_overlap_filter_uses_features_not_benchmark_labels():
    rows = [{"Category":"Testing","Resume":"Python SQL Git"}]
    benchmark = [{"text":"Python SQL Git", "career":"irrelevant-label"}]
    retained, counts = prepare(rows, SOURCE, benchmark, {})
    assert retained == []
    assert counts["survey_feature_overlap"] == 1


def test_weighted_class_balance_ignores_zero_weight_external_rows():
    labels = np.array([0, 0, 1, 1, 1])
    source_weights = np.array([1., 1., 1., 0., 0.])
    balanced = weighted_balance(labels, source_weights, 2)
    assert np.allclose(balanced,[.75,.75,1.5,0,0])
    assert balanced[labels==0].sum() == balanced[labels==1].sum()


def test_training_rejects_edited_raw_text_and_benchmark_overlap():
    terms = ["git", "python", "sql"]
    row = {"text":" ".join(terms),"feature_terms":terms,"career":"Software Developer",
           "source":SOURCES[0]["dataset"],"source_revision":SOURCES[0]["revision"]}
    benchmark = [{"text":"autocad manufacturing solidworks", "career":"Software Developer"}]
    assert validate_supplemental([row],benchmark) == 1
    for invalid in [{**row,"text":"Private Name python sql git"}, {**row,"career":"new-label"}]:
        with pytest.raises(ValueError):
            validate_supplemental([invalid],benchmark)
    with pytest.raises(ValueError, match="overlap"):
        validate_supplemental([row],[{"text":"python sql git","career":"Software Developer"}])
    with pytest.raises(ValueError, match="duplicate"):
        validate_supplemental([row,row],benchmark)
