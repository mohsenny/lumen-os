# The Lumen blueprint

This is the living design of Lumen. It turns the vision in the [proposal](../proposal.md) into something an engineer or a designer can start building from. It changes through pull requests and RFCs (see [CONTRIBUTING](../../CONTRIBUTING.md)).

Every chapter has the same shape:

1. **The idea**: what the person experiences.
2. **How it differs**: what today's operating systems and AI assistants do instead.
3. **Implementation on Linux**: a concrete approach, with real components and their trade-offs.
4. **Open questions**: what we do not know yet.
5. **How to contribute**: the most useful things to do for this chapter.

Statements about third-party products and projects link to the vendor's or project's own source. Where a chapter states something we could not confirm from such a source, it marks it as an assumption. If you know better, a pull request that fixes it is one of the most useful contributions there is.

## Chapters

| # | Chapter | In one line |
|---|---|---|
| 00 | [Overview and architecture](00-overview-and-architecture.md) | The layers, the processes, the glossary |
| 01 | [Principles and interaction model](01-principles-and-interaction-model.md) | Talk is the default, hands are the override |
| 02 | [The Presence](02-presence.md) | Always-on AI, voice, listening policy, speakers |
| 03 | [Gaze](03-gaze.md) | Optional. Where you look is what "this" means |
| 04 | [Activities, previews and the activity bar](04-activities-and-previews.md) | Goals instead of windows |
| 05 | [Engines and sandboxes](05-engines-and-sandboxes.md) | Running apps without their interface |
| 06 | [Shell, compositor and desktop](06-shell-and-compositor.md) | What draws the screen |
| 07 | [The web agent](07-web-agent.md) | A visible browser that works for you |
| 08 | [Memory and Rewind](08-memory-and-rewind.md) | Things, not folders. Undo for everything |
| 09 | [Vault, identity and the physical yes](09-vault-identity-physical-yes.md) | Secrets the model never sees |
| 10 | [AI runtime and orchestration](10-ai-runtime.md) | Local small model, cloud large model, routing |
| 11 | [Resources and scheduling](11-resources-and-scheduling.md) | The system manages itself |
| 12 | [Security, privacy and threat model](12-security-and-threat-model.md) | Assume mistakes and misuse |
| 13 | [Roadmap](13-roadmap.md) | Prototype, real OS with scripted AI, then real AI |
| 14 | [Open questions and decisions](14-open-questions-and-decisions.md) | What is undecided and how we decide |

## Status

The blueprint describes a system that does not exist yet. Today there is a clickable prototype in `prototype/` and this document. Chapters marked **Draft** are first versions written to start discussion. Nothing here is fixed except the decisions listed in [chapter 14](14-open-questions-and-decisions.md).
