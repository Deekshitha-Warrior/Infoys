# Supplemental training data provenance and notices

`supplemental_profiles.json` is a modified feature-only derivative of:

- [Unknown92/Resume_dataset](https://huggingface.co/datasets/Unknown92/Resume_dataset),
  revision `0ea5a8d4de0b3460b889268929208b387f0b43d2`.
  The publisher declares Apache License 2.0. The full Apache 2.0 license text
  is distributed in [LICENSE-MiniLM.txt](../artifacts/LICENSE-MiniLM.txt).
- [opensporks/resumes](https://huggingface.co/datasets/opensporks/resumes),
  revision `ed4cb5f3fd1ce7e0a0e74e1a09c1a3b702c2c2eb`.
  The publisher declares [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
  Its dataset card credits snehaanbhawal's Kaggle resume dataset and examples
  scraped from LiveCareer.com. No affiliation or endorsement is claimed.

Licensing statements above reproduce publisher metadata; CareerCast has not
independently verified upstream collection rights. No raw source resumes,
names, contact details, employer records or full resume prose are redistributed.

Modifications by CareerCast, 8 December 2026: retained only a fixed allowlist
of skill/education terms, mapped selected existing categories to the survey's
ten broad labels, removed duplicate/ambiguous feature sets, and excluded
feature-set overlap of at least 0.8 with every survey example. Source URLs,
revisions, download SHA-256 values, counts and the exact allowlist/mapping are
in `supplemental_manifest.json`. Different source licenses remain distinct;
this notice does not relicense the survey or other project assets.

These are example-resume category labels, not longitudinal career outcomes.
They are fitting-only supplemental examples, never a replacement holdout or
an independent evaluation of the career-transition task.
