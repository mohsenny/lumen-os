# 04. Activities, previews and the activity bar

Status: **Draft**

## The idea

An **activity** is a goal with everything it needs: "edit the beach photos for Sara", "book the Lisbon trip", "finish the packaging model". It replaces both the app window and the task list.

- An activity can use several engines at once (a photo editor, the file system, a messaging engine).
- An activity has a **preview**, a short **history** ("what happened so far") and a **state**.
- Activities run in the background. You see them in the activity bar and hear about them only when they need you or finish.

### States

```
           ┌────────────── takeover ──────────────┐
           ▼                                      │
 proposed ─> working ─> needs you ─> working ─> done ─> seen ─> archived
           │   ▲   │        (request)                     
           │   │   └──> paused (by person or by resources)  
           │   └──────────────┘                            
           └──> declined                     failed ─> (retry | archived)
```

| State | Meaning | Mark in the activity bar |
|---|---|---|
| proposed | Lumen suggests it (initiative). Nothing has happened. | Faint outline |
| working | Lumen is acting | Motion: a thin turning ring for apps; drifting colour inside for web activities |
| needs you | A request is open | Soft amber pulse |
| you are driving | Takeover | Steady highlight, hand cue |
| paused | Stopped by the person or by the resource manager | Still, dimmed |
| done | Finished, not yet seen | Still green tick |
| failed | Could not finish | Still red mark; one line says why when looked at or pointed at |

No text unless asked. Looking at a mark or pointing at it shows one line: what it is doing.

### Previews and the Canvas

- One preview is **in focus** and takes most of the screen. Others sit as live thumbnails along an edge.
- Previews arrange themselves. The person can move and resize them by hand or by voice ("put the photo on the left and the map on the right").
- When nothing is happening, the Canvas is calm: desktop picture and Presence only.

### Three different things on screen

Not everything is an AI activity. Lumen separates three kinds of things, because they behave differently:

| | AI activities | Apps you use yourself | Media and calls |
|---|---|---|---|
| Example | "Book the Lisbon trip" | Writing a document by hand in the editor, playing a game | A film, music, a video call |
| Who drives | Lumen, with takeover | The person, with Lumen as helper | The person; Lumen stays quiet |
| Where it lives | Activity bar, previews | Full screen or a large preview, opened from the Apps sheet or by name | Its own surface with its own small controls (play, pause, mute, hang up) |
| Interrupts | Requests | None unless asked | Never, except things the person asked to be told about |
| Rewind | Yes | Yes, at file level | Not applicable |

Reasons for the separation:

- People still want to do some things themselves. An app you opened yourself must not look like an AI task, and Lumen must not act in it uninvited.
- Media and calls have strict rules: no interruptions, clear mute and camera state, and controls that are always in the same place. Mixing them into the activity bar would make a call look like a task.

An app you use yourself can become an activity at any time ("finish this for me"), and an activity can be handed to you permanently ("I'll do the rest myself").

## How it differs from today's operating systems

- **Windows** are owned by apps. The operating system does not know what goal a window serves, so it cannot group a browser tab, a spreadsheet and a mail draft as one job.
- **Task lists and notifications** are separate from the work. A notification says something happened; it does not show the work.
- **Agent products** show progress as a chat transcript or log, and some show the app being driven: [Android's UI automation](https://android-developers.googleblog.com/2026/02/the-intelligent-os-making-ai-agents.html) has a live view, and [Windows' agent workspace](https://support.microsoft.com/en-us/windows/ai/ai-features/experimental-agentic-features) is a separate desktop you can look at. Each product does it its own way, and only for its own agent.
- **Lumen**: the operating system's unit is the goal. Each goal shows its live effect, its state is visible without reading, and its history is a first-class object.

## Implementation on Linux

### The activity model

Owned by `lumen-orchestrator`, persisted in Memory ([chapter 08](08-memory-and-rewind.md)). A first schema:

```
Activity {
  id
  title                 // short, generated, editable
  goal                  // the person's words, verbatim
  origin                // person | initiative
  state                 // see state machine above
  engines[]             // engine instance ids with their sandbox ids
  grants[]              // capabilities and resources this activity may use
  objects[]             // Memory objects it reads or writes
  history[]             // steps: capability call, result, snapshot id, timestamp
  open_requests[]
  preview               // which surface is its preview, and how to crop it
  resources             // cgroup path, usage counters, AI usage
  created_at, updated_at
}
```

Every state transition is an audit event.

### Mapping activities to Linux

- **One systemd scope or slice per activity.** Engine processes for that activity run inside it. This gives per-activity resource accounting and control for free through cgroups v2 ([chapter 11](11-resources-and-scheduling.md)).
- **Pause** uses the cgroup freezer (`cgroup.freeze`), which stops all processes in the activity without killing them.
- **Engines shared between activities** (one browser engine with several tabs) are a design choice: one instance per activity gives isolation and clean accounting at a memory cost; one shared instance saves memory but mixes accounting and widens access. Proposal: one instance per activity by default, with an explicit sharing mode for heavy engines.

### Previews

A preview is a compositor surface that shows part of an engine's output:

- For engines written for Lumen (rung 1 of the capability ladder), the engine draws its preview directly as a Wayland surface.
- For other engines, the engine runs on a hidden display ([chapter 05](05-engines-and-sandboxes.md)). The compositor imports the hidden display's buffers (DMA-BUF, zero copy where the GPU allows) and shows a cropped region.
- Thumbnails are the same buffers scaled down. To save power, thumbnails can update at a lower frame rate (for example 2 to 5 frames per second) and the focused preview at full rate.

### The activity bar

- Drawn by the shell, fed by activity state events from the orchestrator.
- Each mark is an engine or web icon plus a state animation. Animations are defined in one place so that "needs you" looks the same for every activity.
- Accessibility: every mark has a text label for screen readers and a non-motion indicator for people who turn off animation.

### Media and calls

- A media surface is a normal Wayland client in a reserved layer, with its own small control set drawn by the shell (MPRIS over D-Bus gives standard media controls on Linux).
- Calls use the same camera and microphone indicators as the Presence. While a call is active, the Presence does not listen unless the person explicitly addresses it (for example by holding a key).

## Open questions

- How many activities can a person follow at once? The bar must work for one and for twenty. Proposal: group finished and paused ones.
- When does an activity end? On "done", on "seen", or when the person says so?
- How do activities relate to each other (the city certificate request started from the citizenship activity)? Parent and child links? Shown how?
- Is "apps you use yourself" a separate surface, or a preview in a different mode?
- What is the history format that is readable by a person and replayable by the system?

## How to contribute to this chapter

- **Design**: the activity bar with one, five and twenty activities, and the transitions between states. The prototype in `prototype/` has a first version.
- **Engineering**: an RFC for the activity schema and its persistence.
- **Spike**: run two engines in separate systemd scopes, freeze and thaw one, and show the effect on CPU usage.
