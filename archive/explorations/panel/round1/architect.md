# Architect proposal, round 1

## 1. Primitives (the interface exists to expose these)

1. **Object.** Typed, versioned: document, table, repo, design, contact. A normal file plus a metadata row (type, embedding, links, provenance). Folders are only saved queries.
2. **Task.** The unit of work and the "process": goal, constraints, acceptance checks, owner, state, capability grant, workspace. It replaces the window as the thing you start, stop and switch between.
3. **Workspace.** Copy-on-write overlay of the object store plus a sandbox (bubblewrap, no network by default). Agents write only here. Nothing touches your real Objects until merge. One mechanism behind dry-run, diff, approval, undo and parallel agents.
4. **Capability.** Scoped, expiring, revocable token for an MCP server or service ("read Q3 objects", "browser, domain allowlist"). Apps become capabilities plus an optional surface.
5. **Surface.** A disposable view onto Objects or a Task. Closing one loses nothing.
6. **Journal.** Append-only log of tool calls with snapshot ids before and after. Feeds activity, undo, audit.
7. **Memory.** Object graph, Task history, and Rules (user-editable standing preferences). No hidden memory.

Merge is the only way work becomes real: diff, approve, merge, snapshot. Rollback restores the pre-merge snapshot.

## 2. What the interface must expose

Every Task shows state, workspace diff, grants and journal. Every Object shows provenance. Every change is a diff rejectable per hunk. Every capability in use is visible.

## 3. Screen model: one shell, three zones

Kiosk shell, 1920x1080.

- **Left rail, 72 px, persistent: Tasks.** One tile per open Task: title, state dot (running, blocked on you, ready for review, idle), progress line. Click switches focus. Pinned bottom: Find, Rules, Time.
- **Center stage, flexible: the Focus.** Shows exactly one thing: the current Task's surface, or an Object being edited. Tabs at top are Surfaces of the same Task (Diff, Preview, Editor, Journal).
- **Bottom bar, 56 px, persistent: Command line.** Always one keystroke away (Super or just start typing on an empty stage). Left of it, the current context chip ("Task: Q3 report" or "Object: budget.xlsx"). Intent goes to that context unless you press Tab to widen to "anywhere".
- **Right drawer, 360 px, summoned: Agent panel.** Plan steps, live tool calls, questions to you, Stop and Pause. Collapsed to a 24 px strip showing step count.

At rest the stage shows your last focused Task with its state. Not a dashboard: it is where you left off.

## 4. Input

- **Typing** for intent. The Command line parses to: new Task, steer existing Task, find Object, or run a direct command. It shows its interpretation before sending ("New task: summarize 14 PDFs in Q3 > Report") with Enter to accept.
- **Pointing** is selection as context. Select a paragraph, cell range or a 3D face, press Super, type "tighten this". The selection becomes an attached Object reference in the command chip. This is the main hands-plus-AI loop.
- **Direct manipulation** for any edit. Always available, never routed through the model.
- **Voice** only to start or steer Tasks, echoed as text. Not for editing.

## 5. Work in progress

Starting a Task adds a rail tile and a one-line plan in the Agent panel. The stage stays put.

- *Running*: step list, current tool call ("reading 3 of 14 PDFs"), elapsed time, spend.
- *Blocked*: question card with 2 to 3 answer buttons plus free text. Tile turns amber. Never steals focus.
- *Ready for review*: tile turns indigo, stage offers Review.
- *Failed*: failed check, journal link, "Retry from step N".

Steering: type while the Task is focused; the note is read at the next step boundary. Pause stops at the next step. Stop kills the sandbox but keeps the workspace so partial results can be merged. Plan steps are editable text.

## 6. Hands-on work and "where apps go"

Apps become **Surfaces by object type**. Opening an Object picks a surface from a registry. Three tiers, in the order we build them:

1. **Native surfaces** (web components in the shell): text/markdown editor, table, code editor (Monaco), image viewer. Built by us, tiny, each with the same top strip: Object title, version dropdown, "Ask" button, provenance badge.
2. **Wrapped web apps**: a web editor for richer types (Excalidraw-style canvas, three.js viewer) inside the stage.
3. **Legacy Wayland windows**: LibreOffice, Blender, Firefox, running as clients of the compositor. The shell places one window in the stage region with a 32 px header we draw (title, Task chip, Close). Saves go to the Object's file, and a file watcher creates a new version. The AI cannot see inside them except through their file or an MCP server (LibreOffice has UNO, Blender has a Python API, browsers have CDP).

Agent and human on one Object: the agent edits its workspace copy, you edit the live one. At finish the diff is three-way merged; conflicts show as diff hunks.

## 7. Finding things

Find (Super+F) is a full-stage overlay with one input. Results are Objects, Tasks and Journal events, ranked by embedding, recency and link graph, each with a one-line reason ("mentioned in Q3 report, edited Tuesday"). Chips filter by type, time, Task, "made by agent". A Time control scrubs the snapshot timeline: view the whole store as of a date, read-only, and restore from it. A Browse toggle renders folders as saved queries.

## 8. Many things at once

Tasks are the multitasking unit. The rail shows about 8, the rest overflow. Switching changes only stage and Agent panel; background Tasks keep running. Interruptions are queued: blocked and review states raise a rail badge, never a modal. Only a destructive-capability approval blocks, and only its own Task. A "Needs you" filter lists blocked or review Tasks. Demo cap: 4 concurrent agents.

## 9. Trust

- **Grants at Task start**: a sheet lists needed capabilities ("read Q3 objects, browser: 3 domains"). Approve, edit or deny. Default is read-only plus workspace-write.
- **Approvals at the edge**: anything leaving the machine (send, post, pay, delete) pauses on a card with the exact payload. Allow once, for this Task, or never.
- **Undo by Task**: restores the pre-merge snapshot. Fine-grained undo stays native to editors.
- **Verification first**: acceptance checks (tests, "totals match source") run in the workspace and show pass or fail above the diff. Failing Tasks need an explicit override to merge.
- **Rules panel** lists standing rules and what they blocked.

## 10. Key screens

1. **Rest.** Rail with 3 Tasks, stage on the last Task's editor, Command line focused with its context chip.
2. **Intent confirmation.** Command line expands upward: typed intent, interpreted plan (3 to 6 steps), grant sheet. Action: Start.
3. **Task running.** Live Preview in stage, Agent panel open with steps, Pause/Stop, steering box.
4. **Review.** Two-pane diff per Object, checks bar above, hunk Accept/Reject. Action: Merge.
5. **Hands-on edit.** Native editor, paragraph selected, chip "selection, 1 paragraph", suggestion as inline diff, Tab accepts.
6. **Find / Time.** Overlay with reasoned results and timeline scrubber.
7. **Legacy surface.** LibreOffice in the stage under our 32 px header, version dropdown showing the watcher's new version.

## 11. Buildable stack for the VM demo

- Ubuntu, systemd, boot into **labwc** or **cage** (Wayland). The shell is one full-screen Tauri app plus a local backend. Legacy apps are Wayland clients pinned into the stage rectangle (layer-shell for rail and bar). Fiddly but known.
- btrfs subvolume per workspace (instant reflink snapshots); SQLite with FTS and a local embedding model.
- Hosted model, MCP servers for files, LibreOffice (UNO), browser (CDP). bubblewrap per Task.
- Cut for demo: voice, multi-user, rules learning, 3D.

## 12. Prior art

- **Xerox Star**: objects, no apps. Validates Surface-by-type. Died on cost and closedness.
- **OpenDoc**: component documents. Failed on integration burden. We use files plus MCP instead.
- **Archy**: command anywhere, no modes. Supports the Command line; pure modelessness was too abstract.
- **Google Now**: proactive cards annoy without trust. We surface only blocked and review states.
- **Humane Pin, Rabbit R1**: intent with no verifiable surface. Our review diff is the answer.
- **Recall**: memory without consent. Ours is visible, scoped, deletable.
- **Spatial OSes, canvases**: good orientation, poor work volume. We use rail plus one stage.
- **Agentic browsers**: automate a human GUI. We prefer typed capabilities.

## 13. Verdict

**Coherent and buildable as a demo**, because Task plus Workspace plus Merge is a single real mechanism that explains approval, undo, parallelism and trust. The weakest part is the claim that apps dissolve: in practice, Tier 1 surfaces cover text, tables and code, and everything else is legacy windows.

Three biggest unknowns:
1. **Merge quality**: can agent output merge cleanly with live human edits in binary or rich formats (docx, blend)? If not, review stays text-only.
2. **Verification**: acceptance checks are easy for code and numbers, hard for prose and design. Without them, review is just reading.
3. **Intent interpretation latency and cost**: a Command line that guesses wrong or takes 8 seconds feels worse than a menu. Unproven without a real model in the loop.
