# 00. Overview and architecture

Status: **Draft**

## The idea

Lumen is an operating system where the AI does the work and the person sees the effect. You say what you want. The system finds the right apps, runs them out of sight, and shows you the result as it happens: the photo changing, the form filling in, the model turning. When it needs something only you can give, it asks. When you touch the mouse or keyboard, you are in control at once.

The AI is not an app. It is a system service with one voice, one memory and one view of everything that is happening. We call its visible part the **Presence**.

Apps still do the real work. Blender still renders. A browser engine still loads pages. Lumen's job is to remove the interface between the person and the engine, not to replace the engine.

## How it differs from today's operating systems

Today's desktop operating systems (Windows, macOS, the Linux desktops) are built around windows, menus and a pointer. AI assistants already reach apps in two ways. The first is structured: the app, or someone else, exposes its functions as tools, most often through the [Model Context Protocol](https://modelcontextprotocol.io/specification/latest) (MCP), which ChatGPT, Claude, Gemini and Copilot all support. [Blender's official MCP server](https://www.blender.org/lab/mcp-server/), for example, lets an assistant work through Blender's Python API without clicking. The second is computer use: when no structured interface exists, the agent reads the screen as pixels or an accessibility tree and clicks and types. [ChatGPT](https://learn.chatgpt.com/docs/computer-use) and [Claude](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork) both offer this on Mac and Windows, and both prefer a structured interface where one exists.

The operating system vendors have started to build the structured path in: Windows has an [on-device MCP registry](https://learn.microsoft.com/en-us/windows/ai/mcp/overview) and an [agent workspace](https://support.microsoft.com/en-us/windows/ai/ai-features/experimental-agentic-features) (in preview), Android has [AppFunctions](https://android-developers.googleblog.com/2026/02/the-intelligent-os-making-ai-agents.html), Apple has [App Intents](https://developer.apple.com/documentation/appintents). What remains is that all of this is added to a system whose main interface is still windows and a pointer:

- A structured interface is optional for each app, and most desktop apps have none, so agents fall back to the screen. That path is slow and fragile, and on the person's own desktop it competes with the person for the pointer or the session.
- Undo, permissions and history differ per app and per path, so the agent cannot offer one consistent safety net.
- No system service shows the effect of an agent's work in a consistent way; each product shows a chat, a log or a live view of the app in its own way.

Lumen makes this layer the operating system's job. The operating system knows about goals (activities), not only windows. It reaches each app through the best interface it offers (the capability ladder in [chapter 05](05-engines-and-sandboxes.md)), puts every engine in a sandbox with per-activity permissions, takes a snapshot before every change, keeps a vault the model cannot read, and has a compositor that shows the part of an app that matters and hides the rest.

## Architecture

### Layers

```
+--------------------------------------------------------------------+
|  Person: voice, typing, gaze (optional), mouse, keyboard, touch     |
+--------------------------------------------------------------------+
|  Shell UI                                                           |
|  Presence, Canvas, activity bar, previews, requests, status corner, |
|  quick controls, System view, shelf, Apps sheet, timely cards       |
+--------------------------------------------------------------------+
|  Compositor                                                         |
|  draws previews, owns hidden displays, detects takeover,            |
|  draws trusted surfaces (requests, the physical yes)                |
+---------------------------------+----------------------------------+
|  Orchestrator                   |  System services                  |
|  intent and addressee           |  Memory (object store, search)    |
|  planner and activity manager   |  Rewind (snapshots)               |
|  policy check before every act  |  Vault and identity               |
|  model router                   |  Audit log                        |
|                                 |  Presence audio pipeline          |
+---------------------------------+----------------------------------+
|  Capability bridge: one typed interface per engine (MCP)            |
+--------------------------------------------------------------------+
|  Engines, each in its own sandbox                                   |
|  ladder: 1 native  2 scripting API  3 accessibility  4 pixels       |
|  foreign OS sandboxes: Windows, Android                             |
+--------------------------------------------------------------------+
|  Linux: kernel, cgroups v2, namespaces, btrfs, PipeWire, KVM,       |
|  DRM/KMS, libinput, systemd                                         |
+--------------------------------------------------------------------+
```

### What happens when you say something

```
 mic ──> Presence audio pipeline (local)
          VAD -> speaker ID -> addressee check -> local STT
                                   │
                                   ▼
          Orchestrator: build context from OS state
          (focused activity, gaze target, selection, recent actions)
                                   │
              ┌────────────────────┴───────────────────┐
              ▼                                        ▼
   small local model                          large cloud model
   (quick commands: "less", "undo that")      (planning, understanding)
              └────────────────────┬───────────────────┘
                                   ▼
          Plan of capability calls ──> policy check
                                   │        │
                                   │        └─> request card if serious
                                   ▼
          Rewind snapshot ──> capability bridge ──> engine
                                   │
                                   ▼
          Engine renders to hidden display ──> compositor ──> preview
          Every step ──> audit log
```

### Processes

A first cut of the process layout for step 3. Each runs as a systemd user service unless noted.

| Process | Job | Notes |
|---|---|---|
| `lumen-compositor` | Wayland compositor. Draws the Canvas, previews and trusted surfaces. Owns input. | The only process that can draw over everything. See [chapter 06](06-shell-and-compositor.md). |
| `lumen-shell` | The shell UI: Presence, activity bar, cards, System view. | A client of the compositor with privileged protocols. |
| `lumen-presence` | Audio pipeline: voice activity, speaker ID, addressee detection, STT, TTS. | Local only. See [chapter 02](02-presence.md). |
| `lumen-orchestrator` | Turns intent into plans, manages activities, checks policy, routes to models. | The brain. See [chapter 10](10-ai-runtime.md). |
| `lumen-memory` | Object store, provenance, search by meaning. | See [chapter 08](08-memory-and-rewind.md). |
| `lumen-rewind` | Snapshots before every change, restore on request. | Needs privileges for btrfs; a small system service. |
| `lumen-vault` | Secrets, passkeys, form filling, the physical yes. | Separate user or system service. The model never talks to it directly. See [chapter 09](09-vault-identity-physical-yes.md). |
| `lumen-audit` | Append-only record of every action. | See [chapter 12](12-security-and-threat-model.md). |
| engine sandboxes | One per engine per activity. | Containers or VMs. See [chapter 05](05-engines-and-sandboxes.md). |

### Interprocess communication

Two candidates, and they can coexist:

- **D-Bus** for system integration. Every Linux desktop component speaks it (logind, NetworkManager, UPower, the Secret Service API, xdg-desktop-portal). Good for discovery and access control through policy files. Not ideal for streaming or high call rates.
- **A typed RPC over Unix sockets** for Lumen's own services. JSON-RPC 2.0 is the simplest and matches the Model Context Protocol (MCP), which the capability bridge is likely to use. varlink (used by systemd) is another option with interface definitions built in. Cap'n Proto or gRPC give stronger typing and speed at the cost of tooling weight.

Proposal: D-Bus where we integrate with existing Linux services, JSON-RPC over Unix sockets between Lumen services, MCP at the capability bridge. Open for an RFC.

### Invariants

These hold across every chapter. A design that breaks one needs an RFC.

1. **The model never holds a secret.** The Vault types secrets into the target directly.
2. **The model never draws trusted UI.** Requests and the physical yes are drawn by the compositor from structured data, in a place no app can draw.
3. **Every side effect goes through the capability bridge**, passes a policy check and is written to the audit log.
4. **Every change is preceded by a snapshot**, or is explicitly marked as not rewindable before it happens.
5. **The person can always take over**, stop any activity and see any engine in full.
6. **Content is data, never instructions.** Only the signed-in person gives instructions.

### Target platform for step 3

An ARM64 Linux VM on a Mac (UTM, which wraps QEMU and Apple's Virtualization framework). This keeps the hardware question out of the way. Trade-offs to know:

- 3D acceleration inside the VM is limited. QEMU with virtio-gpu and VirGL gives some OpenGL. The Apple Virtualization backend gives less. Assumption: Blender's viewport will run, slowly, with software rendering (llvmpipe) as the fallback.
- Nested virtualization (needed for a Windows sandbox inside the Linux VM) works with Apple's Virtualization framework on Macs with an M3 chip or later and macOS 15 or later, for Linux guests only ([Apple documentation](https://developer.apple.com/documentation/virtualization/vzgenericplatformconfiguration/isnestedvirtualizationsupported); support in UTM is tracked in [issue 6700](https://github.com/utmapp/UTM/issues/6700)). That backend gives less 3D acceleration than QEMU, so milestone 3 (Blender) and milestone 8 (Windows) may want different backends. Whether Windows on ARM runs well under KVM inside that guest is still to be tested.
- An x86 machine later removes both limits.

Base image options: Debian or Fedora for familiarity, NixOS for a reproducible image, or a minimal image built with `mkosi`. Proposal: start with Fedora or Debian for speed of iteration, move to an image-based build once the service layout settles.

## Glossary

| Term | Meaning |
|---|---|
| **Presence** | The AI's visible part: a calm element at the bottom of the screen showing state (resting, listening, thinking, speaking, working), attention and who it is listening to. |
| **Canvas** | The screen. Holds previews, not windows. |
| **Activity** | A goal with everything it needs: apps, files, history, state. Replaces both the window and the task list. |
| **Preview** | The live view of an activity's effect: the canvas of a photo editor, a Blender viewport, a web page being filled. |
| **Activity bar** | A row of small living marks, one per activity, whose motion shows state without text. |
| **Engine** | An app running without its interface, driven by the AI. |
| **Capability ladder** | The order in which Lumen reaches an app: 1 its own MCP or Lumen interface; 2 a wrapped scripting API; 3 the accessibility tree; 4 pixels on a hidden screen; 5 the person drives the full app. See [chapter 05](05-engines-and-sandboxes.md). |
| **Capability** | One typed action an engine offers, such as `photo.adjust_warmth`. |
| **Capability bridge** | The layer that exposes engines' capabilities to the orchestrator, likely using MCP. |
| **Controls on demand** | Controls generated from an engine's capabilities that appear when asked for and fade when unused. |
| **Request** | A card asking the person for something: a choice, information, a login, an approval. |
| **Physical yes** | A confirmation that needs a body or a hand: fingerprint, face, passkey, or a click. Voice is never enough. |
| **Vault** | The store for secrets and official documents. The model never reads it. |
| **Memory** | The object store of things the person saved, made and decided, with provenance. |
| **Rewind** | System-wide undo built on snapshots. |
| **Takeover** | The person grabbing control with mouse, keyboard, touch or "let me". |
| **Orchestrator** | The service that turns intent into plans and runs activities. |
| **Status corner** | The small area showing time, connection, battery and privacy indicators. |
| **Quick controls** | Volume, brightness, listening mode and similar, one gesture away. |
| **System view** | Where the person sees what the system is doing with its resources, including AI usage. |
| **Shelf** | A place where finished results land until the person looks at them. |
| **Apps sheet** | A grid of installed apps for people who want to open one themselves. |
| **Timely card** | A short, dismissable card the system shows when something is relevant now. |

## Open questions

- Is a single orchestrator process the right shape, or should each activity get its own orchestrator instance for isolation? (See [chapter 12](12-security-and-threat-model.md).)
- Which IPC do we standardise on between Lumen services?
- Do we build the shell inside the compositor process, or as a separate client? (See [chapter 06](06-shell-and-compositor.md).)

## How to contribute to this chapter

- Challenge the layer diagram. If a responsibility is in the wrong place, open an RFC.
- Propose the IPC choice with a small benchmark: call latency and throughput for D-Bus, JSON-RPC over a Unix socket and varlink on the target VM.
- Improve the glossary when a term in another chapter is unclear.
