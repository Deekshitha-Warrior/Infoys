"""Fetch pinned public resume sources and retain allowlisted features only.

Raw names, contacts, employers, resume text and job headings are never saved.
Example-resume categories are a proxy training source, not career outcomes.
"""
import csv
import hashlib
import io
import json
import re
import urllib.request
from collections import Counter
from datetime import datetime, timezone

from app.intelligence import ROOT, CAREERS
from ml.features import normalized
from ml.quality_gate import content_hash

SOURCES = [
    {"dataset": "Unknown92/Resume_dataset", "revision": "0ea5a8d4de0b3460b889268929208b387f0b43d2",
     "file": "UpdatedResumeDataSet.csv", "license": "Apache-2.0 (publisher metadata)",
     "text_column": "Resume", "category_column": "Category"},
    {"dataset": "opensporks/resumes", "revision": "ed4cb5f3fd1ce7e0a0e74e1a09c1a3b702c2c2eb",
     "file": "Resume/Resume.csv", "license": "CC0-1.0 (publisher metadata)",
     "text_column": "Resume_str", "category_column": "Category"},
]
CATEGORY_MAP = {
    "data science": "Data Scientist", "web designing": "Web Developer",
    "mechanical engineer": "Mechanical Engineer", "civil engineer": "Civil Engineer",
    "java developer": "Software Developer", "python developer": "Software Developer",
    "dotnet developer": "Software Developer", "sap developer": "Software Developer",
    "business analyst": "Business Intelligence Analyst", "automation testing": "Software QA Engineer",
    "testing": "Software QA Engineer", "sales": "Marketing Specialist",
    "teacher": "Educator", "finance": "Finance Analyst", "accountant": "Finance Analyst",
}
EDUCATION = ["computer science", "information technology", "mechanical engineering",
             "civil engineering", "electrical engineering", "electronics", "mathematics",
             "statistics", "commerce", "business administration", "bachelor", "master",
             "b.tech", "b.sc", "b.e", "m.tech", "m.sc", "mba", "mca", "bca"]
VOCABULARY = sorted({skill for group in CAREERS.values() for skill in group} | set(EDUCATION))
PATTERNS = {term: re.compile(r"(?<!\w)" + re.escape(term) + r"(?!\w)", re.I)
            for term in VOCABULARY}


def controlled_features(text):
    cleaned = normalized(text)
    return sorted(term for term, pattern in PATTERNS.items() if pattern.search(cleaned))


def overlap(a, b):
    return len(a & b) / max(1, len(a | b))


def validate_supplemental(rows, benchmark):
    """Fail closed if a saved supplemental file violates ingestion guarantees."""
    frozen = [set(controlled_features(row["text"])) for row in benchmark]
    labels = {row["career"] for row in benchmark}
    sources = {(source["dataset"], source["revision"]) for source in SOURCES}
    seen = set()
    for row in rows:
        terms = row.get("feature_terms", [])
        if not terms or terms != sorted(set(terms)) or not set(terms) <= set(VOCABULARY):
            raise ValueError("Supplemental terms must be unique allowlisted features")
        if row.get("text") != " ".join(terms) or row.get("career") not in labels:
            raise ValueError("Invalid supplemental text or category")
        if (row.get("source"), row.get("source_revision")) not in sources:
            raise ValueError("Unknown supplemental source")
        key = tuple(terms)
        if key in seen or any(overlap(set(terms), other) >= .8 for other in frozen):
            raise ValueError("Supplemental duplicate or survey overlap detected")
        seen.add(key)
    if not rows:
        raise ValueError("No supplemental examples")
    return len(rows)


def prepare(rows, source, benchmark, seen):
    result, counts = [], Counter()
    # Exclude overlap with every survey row, without consulting its label.
    frozen = [set(controlled_features(row["text"])) for row in benchmark]
    for row in rows:
        label = CATEGORY_MAP.get(row[source["category_column"]].strip().lower())
        if not label:
            counts["unmapped_category"] += 1
            continue
        terms = controlled_features(row[source["text_column"]])
        if len(terms) < 3:
            counts["insufficient_features"] += 1
            continue
        key = " | ".join(terms)
        if key in seen:
            if seen[key] is not None and seen[key] != label:
                # A coarse feature representation with conflicting labels must
                # not arbitrarily inherit whichever category appeared first.
                seen[key] = None
                counts["conflicting_feature_labels"] += 1
            else:
                counts["duplicate_feature_set"] += 1
            continue
        if any(overlap(set(terms), other) >= .8 for other in frozen):
            counts["survey_feature_overlap"] += 1
            continue
        seen[key] = label
        result.append({"text": " ".join(terms), "technical_skills": [t for t in terms if t not in EDUCATION],
                       "career": label, "source": source["dataset"], "source_revision": source["revision"],
                       "feature_terms": terms})
    return result, dict(counts)


def main():
    benchmark_path = ROOT / "data/career_profiles.json"
    benchmark = json.loads(benchmark_path.read_text())
    result, manifests, seen = [], [], {}
    for source in SOURCES:
        url = f"https://huggingface.co/datasets/{source['dataset']}/resolve/{source['revision']}/{source['file']}"
        raw = urllib.request.urlopen(url, timeout=120).read()
        rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))
        retained, exclusions = prepare(rows, source, benchmark, seen)
        result.extend(retained)
        manifests.append({**source, "url": url, "sha256": hashlib.sha256(raw).hexdigest(),
                          "raw_rows": len(rows), "retained_rows": len(retained), "exclusions": exclusions})
        print(source["dataset"], "retained", len(retained), "profiles", flush=True)
    result = [row for row in result if seen[" | ".join(row["feature_terms"])] == row["career"]]
    for source in manifests:
        retained = sum(row["source"] == source["dataset"] for row in result)
        removed = source["retained_rows"] - retained
        if removed:
            source["exclusions"]["ambiguous_first_occurrences_removed"] = removed
        source["retained_rows"] = retained
    manifest = {"prepared_at": datetime.now(timezone.utc).isoformat(), "sources": manifests,
                "retained_rows": len(result), "class_counts": dict(Counter(r["career"] for r in result)),
                "benchmark_sha256": content_hash(benchmark_path), "feature_vocabulary": VOCABULARY,
                "label_mapping": CATEGORY_MAP,
                "limitations": ["Example-resume categories are proxy training labels, not observed first-job outcomes.",
                                "Curated broad mapping follows the existing survey taxonomy; sales is grouped under Marketing Specialist.",
                                "Only allowlisted skill/education terms are retained; raw personal resume text is not saved.",
                                "Exact feature duplicates and feature-set Jaccard >=0.8 overlap with any survey row are excluded.",
                                "Every feature set with conflicting mapped labels is excluded, including its first occurrence.",
                                "These rows are training-only, never replacements for the frozen evaluation profiles.",
                                "Licenses are publisher metadata, not an independent rights audit."]}
    (ROOT / "data/supplemental_profiles.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    (ROOT / "data/supplemental_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps({"retained_rows":len(result), "class_counts":manifest["class_counts"]},indent=2))


if __name__ == "__main__":
    main()
