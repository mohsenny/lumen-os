# Halden: the signed concept

Merged from the panel (architect, product designer, UX designer), two rounds. Where they still disagreed, the ruling is marked.

## The model in one paragraph
You do not sit in front of apps or a dashboard. You sit in front of your work. The centre of the screen is always one real thing you are working on (a report, a table, code), fully editable. Down the left are your Jobs: pieces of delegated work, each with its own plan, permissions and history, running whether you watch or not. At the bottom is one bar where you say what you want. On the right, when a Job is running, you see its plan and can steer it. Nothing an agent does touches your real data until you review it and press Apply; every Apply is preceded by a snapshot, so anything can be rewound.

## Vocabulary
| Concept | Name |
|---|---|
| Unit of delegated work | Job |
| Typed thing in memory (doc, table, code, contact) | Object |
| Hands-on editor for one Object type | Lens (ruling: 2 of 3) |
| What a Job proposes | Changes |
| Accepting them | Apply |
| Agent's isolated copy (internal) | Workspace, shown to users as "Draft" |
| Left strip | Jobs rail |
| Centre | Stage |
| Bottom input | Command bar (ruling: 2 of 3) |
| Right side while running | Run panel |
| Permissions | Scope chips |
| Pending decisions | Needs you |
| Retrieval | Find (Recall clashes with Microsoft Recall) |
| Restore | Rewind |
| Record of every call | Journal |
| Arrival summary | Since you left |

## Layout at 1920x1080
- System strip, 36px top: clock, Needs you count, mic off, network.
- Jobs rail, 200px left, text rows (title, state ring, age), collapsible to 56px. (Ruling: UX compromise between 72 and 280.)
- Stage, the rest: one Lens, or two side by side. Never an empty home.
- Run panel, 320px right: open while the focused Job runs or needs you, 40px strip otherwise. (Ruling: product and UX agree.)
- Command bar, 56 to 72px bottom of Stage: context chip in plain words ("To: Q3 board report"). Ctrl+Enter always starts a new Job. No hidden widening.

## Rules the panel agreed
- Plan sheet before a new Job, or when it needs more Scope than read plus draft. Follow-ups on an existing Job start on Enter. First draft of the plan within about 2 seconds.
- Steering: your message appears as a quoted line, adopted at the next safe point. Esc interrupts and asks "Apply to this step or restart it?".
- Stop keeps partial work as a Draft.
- Three trust tiers per step: read (free), reversible write (on a snapshot), outward or irreversible (always asks, with the exact payload).
- Primary review action is "Apply N checked changes": only changes whose checks passed and whose figures have a source. Never "Approve all" as the main button.
- Interruptions: a Job turns amber only when blocked, a check fails, or a deadline passes. No toasts, no sound, no focus stealing.
- Rewind is scoped: pick a point, see which Objects would change and why, restore a chosen subset. Whole-store view is read-only.
- Legacy apps (LibreOffice, Blender, browser) run as docked windows under a 32px header. The agent cannot see inside them; their changes appear as a diff at review. The header says so.
- Cut from the demo: voice, rules learning, rich-format merge (docx, blend), 3D, multi-user, per-task generated UI.

## The screens
1. Resume: last Job's Lens on the Stage, Since you left band (96px), one amber ring in the rail.
2. New goal: plan sheet rising from the Command bar. Goal, 3 to 7 editable steps, Scope chips, checks. Start.
3. Job running: live preview on the Stage, Run panel with step states and checks, steer line, Pause and Stop.
4. Review: 60/40 split. Left the Object before and after; right "why" per change (source, check result), failures in red. Apply N checked changes.
5. Hands-on: table Lens, selected column as context chip, ghost values from the agent, one cell edited by hand.
6. Outward approval: exact payload card (to whom, what text, what amount). Approve, Change, Decline.
7. Find: answer first, reasoned Object cards, facet chips, preview with source and versions.
8. Rewind: bottom timeline, read-only preview against now, list of Objects that would change, Restore selected.
9. Legacy Lens: LibreOffice docked under the header, version dropdown, "Ask works on the saved file".

Pitch in 3 minutes: Resume, Review, Rewind. New goal is the setup line; Hands-on answers "can I still just type?".

## Unproven (all three panelists)
1. Whether people leave a Job and trust the result after under a minute of review. The whole product rests on this.
2. Steering: whether an agent can take a mid-run message at a safe point without drifting.
3. Merge and checks outside text, tables and code. Prose and design have no cheap "totals match" check.

## Revision after owner feedback (13 Dec 2026)
- Not from zero: keep the familiar computer (windows, apps, a real browser, video, music, games, files), borrow proven AI-tool patterns (plan before run, change review, background agents, live preview, point and ask), and add only what needs the OS (snapshots, per-Job permissions, one memory, outward-action approval, one journal for every app).
- The rail has two groups: Jobs (delegated work) and Open (apps, pages, media, games you are using).
- Full screen video and games own the screen. Jobs keep running; anything that needs you waits.
- One example of a tool made for the task (packaging sizes) is kept in the concept, against the panel's cut.
- Screens: screens/*.html, rendered in screens/shots, deck in Halden-concept-v2.pdf.
