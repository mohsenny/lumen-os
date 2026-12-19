# 13. Roadmap

Status: **Draft**. Dates are deliberately absent: this is a volunteer project and milestones ship when they are done.

## The idea

Lumen is built in steps, each one something you can try:

1. **The proposal.** Done. See [docs/proposal.md](../proposal.md).
2. **A prototype that looks like the finished product.** In progress. `prototype/`.
3. **The real system with the AI scripted.** Next. A Linux VM that boots into Lumen.
4. **Real AI** behind the Presence.

The order is intentional. The experience is designed first, then the operating system is built for it with a scripted AI so that every part can be tested without model cost or unpredictability, then real models replace the script behind a fixed interface ([chapter 10](10-ai-runtime.md)).

## Step 2: the prototype (now)

A web app that runs full screen and looks and behaves like the finished product. Scripted, no AI calls, invented data only.

What it shows today: the sign-in, the desktop at rest, the Presence, the activity bar with several activities, previews, request cards, the physical yes, the citizenship application scenario, and other views (System view, Apps sheet and more). It has a guided playthrough (press Space) and free click-through.

Still to do in step 2 (see the issues for the live list):

- the remaining scenes from the proposal: photo editing by look and speech, a Blender model with a live render, takeover and hand-back, Rewind, settings for listening, camera and memory;
- a recorded demo video for the README;
- accessibility pass (screen reader labels, reduced motion).

## Step 3: the real system, AI scripted

All milestones target an ARM Linux VM on a Mac, because that is the hardware the project started on. Contributions that make the same image run on x86 Linux are welcome from the start. Each milestone has a clear "done".

| # | Milestone | Done when | Blueprint |
|---|---|---|---|
| 1 | **Boots into Lumen** | A VM image starts straight into the shell: desktop picture, Presence, activity bar. No other desktop. | [06](06-shell-and-compositor.md) |
| 2 | **Previews and the activity bar** | Several activities run at once, each a living mark, one in focus, thumbnails live | [04](04-activities-and-previews.md), [06](06-shell-and-compositor.md) |
| 3 | **One engine without its interface** | Blender runs hidden; its viewport is a preview; scripted commands ("thicker", "matte") change it; controls on demand; takeover by mouse | [05](05-engines-and-sandboxes.md) |
| 4 | **The browser that works for you** | A visible tab driven through a fake citizenship site; Vault fills; requests; simulated physical yes; takeover by click | [07](07-web-agent.md), [09](09-vault-identity-physical-yes.md) |
| 5 | **Memory and Rewind** | Real snapshots for every change; "undo just the theme" works for one engine | [08](08-memory-and-rewind.md) |
| 6 | **Voice and gaze, real but local** | Listening policy, local STT and TTS, webcam gaze, matched against a fixed phrase set | [02](02-presence.md), [03](03-gaze.md) |
| 7 | **Second and third engines** | A photo editor and an office suite as engines | [05](05-engines-and-sandboxes.md) |
| 8 | **A Windows sandbox** | One Windows app driven through the bridge and shown as a preview. May not work on every Mac; tested when we get there. | [05](05-engines-and-sandboxes.md) |

Milestones 1 to 3 are mostly sequential. Milestones 4, 5 and 6 can run in parallel once 2 is done. Spikes for any milestone are welcome at any time.

### Foundations that cut across milestones

These are needed early and deserve RFCs before code:

- the capability bridge conventions on top of MCP ([chapter 05](05-engines-and-sandboxes.md));
- the activity model ([chapter 04](04-activities-and-previews.md));
- the IPC choice between Lumen services ([chapter 00](00-overview-and-architecture.md));
- the compositor base, wlroots or Smithay ([chapter 06](06-shell-and-compositor.md));
- the `ModelProvider` interface with the scripted provider ([chapter 10](10-ai-runtime.md)).

## Step 4: real AI

Once step 3 milestones 1 to 5 work with the script:

1. A local small model for quick commands and addressee detection.
2. A cloud model for planning, behind the provider-agnostic gateway, with budgets.
3. The scenario tests from the prototype run against the real models; success, errors, latency and cost are tracked.
4. Prompt injection defences ([chapter 12](12-security-and-threat-model.md)) are in place before any real model touches real web content.

## Later

- Running on real hardware, x86 first.
- More engines, community adapters.
- Android and further foreign OS sandboxes.
- A dedicated eye tracker as a precision upgrade.
- Multiple people on one computer, child profiles.

## How to contribute to this chapter

- Pick a milestone and open an issue proposing how you would do its first spike.
- If you think the order is wrong, open an RFC.
- Help turn each milestone into a set of small, labelled issues.
