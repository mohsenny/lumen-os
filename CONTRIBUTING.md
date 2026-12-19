# Contributing to Lumen

Thank you for considering it. Lumen is at the start: a prototype and a blueprint, no operating system yet. That means almost every contribution shapes the project.

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first. It applies everywhere the project lives.

## How the repository works

- The repository is public. **Anyone can fork it and open a pull request.**
- **Only the maintainer can push to the repository or merge.** The `main` branch is protected; every change needs the maintainer's review.
- Work on a branch in your fork and open a pull request against `main`.
- See [GOVERNANCE](GOVERNANCE.md) for who the maintainer is and how that changes.

## Kinds of contribution

| Kind | Where | Process |
|---|---|---|
| **Blueprint changes** | `docs/blueprint/` | Small fixes and additions: a pull request. Changes to what Lumen does or how parts fit together: an RFC first. |
| **RFCs** | `docs/rfcs/` | See the RFC process below. |
| **Prototype UI** | `prototype/` | Open or pick an issue, then a pull request. Include a screenshot or short recording. |
| **Research spikes** | A pull request that adds a short write-up, usually to the relevant blueprint chapter, plus code if any (in `spikes/<name>/`) | Say in an issue what you will try and how you will measure it. |
| **Step 3 code** | The real system (compositor, shell, orchestrator, services) | Starts once the foundation RFCs land. See the [roadmap](docs/blueprint/13-roadmap.md). Until then, spikes are the way in. |
| **Corrections** | Anywhere | If a chapter states something wrong about a real product or project, a pull request with a source is always welcome. |

Good first contributions: an open question answered with evidence, a spike from a chapter's "How to contribute" section, an issue labelled `good first issue`.

## The RFC process

An RFC (request for comments) is a short document that proposes a design change and records the decision. It is lightweight on purpose.

**When you need one**: when a change affects what Lumen does for the person, how its parts fit together, a decision in [chapter 14](docs/blueprint/14-open-questions-and-decisions.md), or one of the invariants in [chapter 00](docs/blueprint/00-overview-and-architecture.md). If unsure, ask in Discussions.

**Steps**:

1. Optional but useful: start a thread in GitHub Discussions to test the idea.
2. Copy [`docs/rfcs/0000-template.md`](docs/rfcs/0000-template.md) to `docs/rfcs/0000-short-name.md` and fill it in. Keep it as short as the idea allows.
3. Open a pull request. The maintainer assigns the next free number and you rename the file.
4. Discussion happens on the pull request. Update the RFC as it changes.
5. The maintainer accepts, rejects or postpones it, with a written reason. An accepted RFC is merged with status "Accepted", and the blueprint and the decision log are updated (in the same pull request or a follow-up).
6. A rejected or postponed RFC can also be merged with that status, so the reasoning stays on record.

## How blueprint changes are reviewed

The maintainer reviews every blueprint pull request for:

- **Accuracy**: claims about real products and projects are correct, or clearly marked as assumptions. Add a source where you can.
- **Consistency**: terms match the glossary in [chapter 00](docs/blueprint/00-overview-and-architecture.md); decisions match [chapter 14](docs/blueprint/14-open-questions-and-decisions.md).
- **Shape**: each chapter keeps its sections (the idea, how it differs, implementation on Linux, open questions, how to contribute).
- **Style**: plain English, short sentences, no hype. No em or en dashes. No emoji.

Significant design changes need an accepted RFC before the blueprint pull request is merged.

## Issues

- Search first; comment on an existing issue rather than opening a duplicate.
- The [roadmap](ROADMAP.md) lists the phases. Issues labelled `good first issue` are a good place to start.
- Use the templates: **Idea**, **RFC proposal**, or **Bug in the prototype**.
- One issue per problem. Give steps to reproduce for bugs.
- Open-ended questions and early ideas fit better in GitHub Discussions.

## Pull requests

- Keep each pull request to one change. Small is easier to review and faster to merge.
- Link the issue or RFC it addresses.
- Fill in the pull request template.
- For prototype changes, include a screenshot or a short recording.
- Run the prototype build (`cd prototype && npm run build`) before opening a pull request that touches it.
- Expect review comments. They are about the work, not about you. If you disagree, say so and explain why.
- Sign off every commit (see below).

## Where discussion happens

- **GitHub Discussions**: ideas, questions, research findings, early design talk.
- **Issues**: concrete, actionable work.
- **Pull requests**: review of specific changes, including RFCs.

There is no chat server yet. If the community grows, that may change.

## Rules for content

- Never commit real personal data, credentials or real documents. The prototype uses invented data only.
- Never commit model weights or large binaries. The `.gitignore` covers common cases.
- Third-party assets need a compatible licence, listed in `prototype/ASSETS.md`.

## Licence and sign-off

<!-- LICENCE SENTENCE: this section is the only place in this file that states the licence and the contribution terms. If they change, change them here. -->
Code contributions are licensed under the [Apache License 2.0](LICENSE). Documentation contributions, including the blueprint, RFCs and the proposal, are licensed under [CC BY 4.0](LICENSE-docs). The name Lumen is not licensed; see [NOTICE](NOTICE).

Contributions use the [Developer Certificate of Origin](https://developercertificate.org/) (DCO). There is no contributor licence agreement. Sign off every commit with `git commit -s`, which adds a `Signed-off-by` line with your name and email. By signing off, you certify that you wrote the contribution or otherwise have the right to submit it under the licence above.
<!-- END LICENCE SENTENCE -->
