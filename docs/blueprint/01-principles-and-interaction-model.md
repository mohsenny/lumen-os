# 01. Principles and interaction model

Status: **Draft**

## The idea

Eight principles shape every design decision in Lumen. When two designs compete, the one that keeps more of these wins.

1. **Talking is the default, hands are the override.** Voice or typing starts and steers everything. Mouse, keyboard and touch always work, and touching them means "I take over".
2. **You see effects, not tools.** No menus, ribbons or toolbars unless you ask for them.
3. **Every activity has a preview.** If something is happening, you can see it happening.
4. **One AI, everywhere, with one memory.** The same voice in the browser, in Blender and in the kitchen.
5. **Look and speak.** Where you look is what "this" and "here" mean (when gaze is on; see [chapter 03](03-gaze.md)).
6. **Nothing irreversible without a clear moment of yes.** Sending, paying, deleting and publishing always stop for you.
7. **Everything else can be undone**, at the system level, for every app.
8. **The person is never locked out.** Every hidden app can be shown in full, every activity can be stopped, every decision can be reversed.

### The interaction loop

Most interactions follow one loop:

```
 say or type ──> Lumen acts ──> you see the effect ──> you steer ("less", "the other one")
       ▲                                                          │
       └───────────── or you take over with your hands ◄──────────┘
```

The loop must be fast for small steps. "Less" after "warmer" has to land in under a second, or talking feels slower than dragging a slider (see [chapter 10](10-ai-runtime.md) for latency budgets).

### Effects, not tools

A traditional app shows its tools so that a person can find them. In Lumen the AI finds the tools. The person sees:

- **the effect**: the canvas, the viewport, the page;
- **the state**: working, waiting for you, done (in the activity bar);
- **controls on demand**, only when asked: "show me the layers", "give me a slider for the warmth". They are generated from the engine's capabilities in one consistent design and fade when unused;
- **the full app**, only as an escape hatch: "show me Blender itself".

### Talk is the default, hands are the override

Voice is good for intent ("make the sky warmer", "book the cheapest direct flight"). Hands are good for precision (drag this crop handle exactly here). Lumen does not force either. Typing is a first-class equal of voice, for offices, trains and meetings. The Presence accepts typing the moment you start typing anywhere that is not a text field.

### Takeover

Takeover is the safety model borrowed from driver assistance: grabbing the wheel means the person drives.

- **Triggers**: moving the mouse inside a preview, touching the trackpad over it, typing into it, or saying "let me" or "stop".
- **Effect**: the AI stops acting in that preview within one frame of input. Queued actions for that activity are paused, not dropped. The Presence shows "You are driving".
- **Scope**: takeover is per activity. Other activities keep working in the background.
- **Hand-back**: "carry on" or "take it from here". Before acting again, the AI says what it sees you changed ("You moved the crop to the left and tightened it"), so it builds on your work instead of undoing it.
- **Mouse moves outside previews**, for example on the activity bar, are not takeover. They are navigation.

### Requests and the moment of yes

When an activity needs something only the person can give, it raises a request. Requests have one look everywhere and say exactly what will happen ("Pay 412 EUR to TAP Air Portugal for 2 seats on 14 March"). Serious steps need a physical yes ([chapter 09](09-vault-identity-physical-yes.md)).

What counts as serious, as a starting list:

| Always a request with a physical yes | A request, voice answer is enough | No request |
|---|---|---|
| paying, booking, submitting to an authority, signing, deleting outside Rewind, sharing private data, sending as you to a new recipient, opening the Vault yourself | choosing between options, missing information, sending to a recipient you already approved for this activity | edits inside an activity that Rewind can undo, reading, searching, previews |

### Initiative

Lumen may start activities on its own when it notices something ("your registration certificate is older than three months; want me to request a new one?"). Rules:

- Initiative proposes. It never performs a serious step.
- A self-started activity is marked as such in the activity bar and in the audit log.
- The person can turn initiative down or off per area (mail, calendar, documents).

### Quiet by default

- At rest the Canvas shows the desktop picture and the Presence. Nothing else.
- Replies are short. Detail goes on screen. Long text is never read aloud unless asked.
- During full-screen video and games, Lumen stays silent unless spoken to. Only things the person asked to be told about may interrupt, as a small mark.

## How it differs from today's operating systems

- **Windows, macOS and Linux desktops** are pointer-first. Voice control exists as an accessibility feature ([Voice Control](https://support.apple.com/en-us/102225) on macOS, [Voice Access](https://support.microsoft.com/en-us/topic/get-started-with-voice-access-bd2aa2dc-46c2-486c-93ae-3d75f7d053a4) on Windows) that maps speech to pointer actions. It does not change what the screen shows.
- **AI assistants** add a conversation next to the old interface. They reach apps through structured interfaces such as MCP where those exist, and through computer use where they do not. The interface stays the same. Undo, permissions and confirmation are each app's or each product's business: some products pause before sending or deleting, some let the person take over by moving the mouse (for example [OpenAI's Skydive](https://openai.com/index/meet-skydive/)), but no system-wide undo or confirmation model exists.
- **Lumen** makes the effect the interface, gives one consistent model for requests and confirmations, one system-wide undo, and a defined takeover protocol between person and AI.

## Implementation on Linux

- **Takeover detection** lives in the compositor, because only the compositor sees all input before any client. With libinput events in hand, the compositor knows which preview is under the pointer and can emit a `takeover(activity_id)` event to the orchestrator before forwarding the input. See [chapter 06](06-shell-and-compositor.md).
- **Pausing an activity** means the orchestrator stops issuing capability calls for it and, for engines that are mid-operation, asks the engine to finish the current atomic step. For engines on rungs 3 and 4 of the capability ladder (driven through the accessibility tree or synthetic input), input to that hidden display stops immediately.
- **Diff on hand-back** needs the engine's state before and after. For engines on rungs 1 and 2, the capability bridge can expose a `describe_changes(since)` call, or the orchestrator can compare snapshots. For rungs 3 and 4, a screenshot diff with a vision model is the fallback.
- **Controls on demand** are generated from capability schemas. A capability with a numeric parameter, a range and a unit can be rendered as a slider by the shell without engine-specific UI code. This is one reason to insist on typed capability schemas ([chapter 05](05-engines-and-sandboxes.md)).
- **Serious-step classification** is a policy table owned by the orchestrator and enforced again at the capability bridge. A capability declares its effect class (`read`, `reversible_write`, `outward`, `irreversible`). Policy maps effect class plus context to "no request", "request" or "request with physical yes".

## Open questions

- How fast must takeover be? Proposal: the AI's next synthetic input to that preview never arrives after the person's first real input event. Is that enforceable for rung 4 engines that run in another VM?
- Should a quick glance plus a word ("no") count as an override, or only hands?
- How should initiative be tuned so that it helps without nagging? This needs testing with people.
- How does the person learn what they can ask? Proposal: timely hints at the right moment ("you can say: do the same to the others"). Needs design.
- Is "carry on" after takeover always safe, or should some activities require a fresh confirmation?

## How to contribute to this chapter

- **Designers**: prototype the takeover and hand-back moments in `prototype/` and propose how "You are driving" looks and sounds.
- **Engineers**: propose the effect-class taxonomy for capabilities as an RFC, with ten real capabilities classified.
- **Researchers**: collect evidence on how fast voice-driven editing must respond to feel better than direct manipulation, and add references here.
