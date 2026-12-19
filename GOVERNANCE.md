# Governance

Lumen is a young project. Its governance is simple now and is meant to grow with the community.

## Today

- The founder, Mohsen Nasiri, is the **maintainer**.
- The repository is public. Anyone can fork it and open pull requests.
- Only the maintainer can push or merge. The `main` branch is protected and every change needs the maintainer's review.
- The maintainer decides on RFCs after open discussion, and records each decision with its reasons in [chapter 14 of the blueprint](docs/blueprint/14-open-questions-and-decisions.md).
- The maintainer enforces the [Code of Conduct](CODE_OF_CONDUCT.md).

## How this grows

As regular contributors join, responsibility is shared step by step:

1. **Reviewers.** Contributors with a record of good pull requests in an area (for example the compositor, the prototype or security) are invited to review in that area. Their approval is needed alongside the maintainer's for changes there, and they are listed in `.github/CODEOWNERS`.
2. **Area maintainers.** Reviewers who carry an area over time get merge rights for it. The founder remains maintainer for the blueprint's decisions and invariants.
3. **A maintainer group.** When there are several area maintainers, decisions on RFCs move from the founder alone to the group, by rough consensus, with the founder breaking ties. This document will be updated by RFC when that happens.

Invitations are based on sustained, high-quality contribution and good conduct, and are announced in GitHub Discussions.

## Changing this document

Changes to governance go through the RFC process in [CONTRIBUTING](CONTRIBUTING.md).
