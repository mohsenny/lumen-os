# 14. Open questions and how decisions are made

Status: **Draft**. This chapter is the decision log. It is updated in the same pull request that makes or changes a decision.

## How decisions are made

1. **Small changes** (wording, a fix, a clearer example, a new open question) are ordinary pull requests to the blueprint.
2. **Design changes** (anything that changes what Lumen does, how its parts fit together, or one of the invariants in [chapter 00](00-overview-and-architecture.md)) start as an **RFC** in `docs/rfcs/`, using the [template](../rfcs/0000-template.md). The process is in [CONTRIBUTING](../../CONTRIBUTING.md).
3. Discussion happens on the RFC's pull request and in GitHub Discussions. The aim is rough consensus: objections are heard and answered, not outvoted.
4. **The maintainer decides** when discussion has settled, and records the decision below with a link to the RFC. See [GOVERNANCE](../../GOVERNANCE.md) for who the maintainer is and how that changes as the project grows.
5. **Decisions can be revisited.** Open a new RFC that names the decision and what has changed since it was made. New evidence (a benchmark, a user test, a security finding) is the best reason.

A good decision record says what was decided, why, what was rejected, and what would make us change our minds.

## Decisions made

D1 to D15 come from the proposal, December 2026. D16 was added on 19 December 2026. Each can be challenged through an RFC.

| # | Decision | Why | Revisit if |
|---|---|---|---|
| D1 | Linux kernel, our own compositor and shell. No new kernel. | Drivers, hardware, containers and apps exist. A new kernel changes nothing a person sees. | Never likely |
| D2 | Concepts and names: Presence, Canvas, activity, preview, engine, controls on demand, request, Memory, Rewind, takeover, Vault, physical yes | A shared vocabulary | User tests show a name confuses people |
| D3 | Headphones on means listening. A key or a spoken name otherwise. "Always" is a setting. | Privacy and addressee clarity | Testing shows a better signal |
| D4 | Gaze points, never clicks. The camera stays on the computer. Gaze is optional. | Gaze is imprecise and involuntary; clicking by gaze causes errors | Never for clicking; precision upgrades are fine |
| D5 | Voice identifies, never authorises | Voices can be recorded and cloned | Never |
| D6 | Serious steps need a physical yes | The model and content can be wrong or hostile | Never; the list of serious steps can change |
| D7 | Short spoken replies, detail on screen | Speech is slow for detail | |
| D8 | The browser keeps its familiar look; the AI works in a visible tab; clicking takes over | Trust through visibility | |
| D9 | Every app can be shown in full as an escape hatch | The person is never locked out | Never |
| D10 | Full-screen video and games: Lumen is silent unless spoken to | Respect attention | |
| D11 | Demo apps are open-source and scriptable (Blender, Krita or GIMP, darktable, LibreOffice, Chromium) | They run on Linux and can be driven | |
| D12 | The AI is scripted until the experience is right | Test the system without model cost and randomness | Step 3 milestones 1 to 5 are done |
| D13 | First target: a single person's computer, in an ARM Linux VM on a Mac | The hardware the project started on; fastest start | Contributors bring other hardware |
| D14 | Licence: Apache 2.0 for code, CC BY 4.0 for documentation and the blueprint. The name Lumen is not licensed. Contributions use the Developer Certificate of Origin. | Easy to contribute and reuse | |
| D15 | One calm voice for the Presence | Consistency | People want a choice |
| D16 | When a vendor refuses automation: Lumen never disguises the agent as a person, drops to rung 5 (the person drives the full app) on an explicit refusal, and logs which rung each action used. See [05](05-engines-and-sandboxes.md#when-the-vendor-says-no). | Respect vendors' terms, keep the person in control, and make every action auditable | The law or vendor terms change |

## Proposed, not yet decided

These are proposals in the blueprint that need an RFC before they are decisions.

| Proposal | Chapter |
|---|---|
| MCP as the base of the capability bridge, with Lumen conventions (effect class, rewind hooks, preview, hit test) | [05](05-engines-and-sandboxes.md) |
| The capability ladder: reach each app through its own interface, then a wrapped scripting API, then the accessibility tree, then pixels, else the person drives | [05](05-engines-and-sandboxes.md) |
| A nested headless compositor per engine for hidden displays | [05](05-engines-and-sandboxes.md) |
| cage plus a web shell for milestone 1; our own compositor from milestone 2 | [06](06-shell-and-compositor.md) |
| Trusted surfaces drawn by the compositor, never by the web shell | [06](06-shell-and-compositor.md), [09](09-vault-identity-physical-yes.md) |
| One systemd slice per activity | [04](04-activities-and-previews.md), [11](11-resources-and-scheduling.md) |
| Content-addressed blobs plus SQLite for Memory; crypto-shredding for forgetting | [08](08-memory-and-rewind.md) |
| D-Bus for system integration, JSON-RPC over Unix sockets between Lumen services | [00](00-overview-and-architecture.md) |
| `ModelProvider` interface with a scripted implementation | [10](10-ai-runtime.md) |
| Split planner and quarantined content model for prompt injection | [12](12-security-and-threat-model.md) |

## Biggest open questions

Collected from all chapters. The ones near the top block the most work.

1. **wlroots or Smithay** for `lumen-compositor`? ([06](06-shell-and-compositor.md))
2. **Is MCP fast enough** for high-rate capability calls, or do we need a faster channel for slider drags? ([05](05-engines-and-sandboxes.md))
3. **Can Blender's viewport** run on a hidden display in the step 3 VM at a usable frame rate? ([05](05-engines-and-sandboxes.md))
4. **Addressee detection**: how good can local detection be without gaze? ([02](02-presence.md))
5. **Selective undo**: how do we undo "just the theme" when later steps depend on it? ([08](08-memory-and-rewind.md))
6. **The trusted path**: can the physical yes be made unforgeable inside a VM, where the hardware itself is virtual? ([09](09-vault-identity-physical-yes.md))
7. **Prompt injection**: is source tracking on values practical with real models? ([12](12-security-and-threat-model.md))
8. **Activity bar at scale**: how does it work with twenty activities? ([04](04-activities-and-previews.md))
9. **Webcam gaze accuracy**: good enough for useful deixis? ([03](03-gaze.md))
10. **Windows on ARM** in a nested VM: possible and legal? ([05](05-engines-and-sandboxes.md))
11. **Initiative**: how to help without nagging? ([01](01-principles-and-interaction-model.md))
12. **Children**: how does a child profile work in practice? ([12](12-security-and-threat-model.md))
13. **Vendor cooperation**: the experience needs rung 1 or 2 interfaces. Which apps have them, and how do we get more vendors to ship them? (What Lumen does on an explicit refusal is decided in D16.) ([05](05-engines-and-sandboxes.md))

## How to contribute to this chapter

- Answer one of the open questions with evidence (a spike, a benchmark, a study) and open a pull request that moves it forward.
- If you disagree with a decision, open an RFC. Say what changed or what was missed.
- Keep this list honest: if a question is answered elsewhere, link it and remove it here.
