# UX and interaction proposal (round 1)

## 0. Four nouns

- **Job**: a goal with its own scope, plan, history, objects and runs. Replaces the app window and the folder. Open Jobs sit down the left edge.
- **Object**: a typed thing in memory (document, table, code, design, 3D model, person, message). No paths. Has versions and provenance.
- **Lens**: a hands-on editor for one object type (text, grid, code, canvas, 3D). This is where apps went. Several lenses can open the same object; no lens owns a file.
- **Change set**: everything an agent wants to alter, held as a proposal over a snapshot. Applied changes stay undoable.

There is no home dashboard. When you sit down you are inside your last Job.

## 1. At rest (1920x1080)

| Region | Size and position | Holds | Persistent |
|---|---|---|---|
| System strip | 1920x36, top | Clock, "Needs you" counter, scope indicator for the focused Job, mic state, network | Always |
| Job rail | 80px wide, left | One 56px tile per open Job with a state ring (grey idle, animated indigo running, amber needs you, green finished unseen). Pinned first, 9 visible, then "+n" | Always |
| Stage | 1552x972 (x80 to x1632) | The focused Job: one lens, or two side by side (776 each) | Content varies |
| Run panel | 288px wide, right | Live plan, scope chips, History tab. Collapses to 40px (Ctrl+\) | Per Job |
| Intent bar | 1552x72, bottom of stage | One-line input, context chips, mic, send. Grows to 3 lines | Always |

At sit-down the stage shows the last Job with a 96px **Since you left** band on top: 3 to 5 change lines ("Q3 draft finished, 2 changes need approval"). Each is a button to the exact view. Esc dismisses it.

## 2. Input and when each wins

- **Typing** (`/`, or just start typing with no caret in a lens): precise goals, constraints. Default.
- **Voice** (hold Right-Ctrl): starting a goal away from the keyboard, and interrupting a running Job. Transcript shows 1.5s, then sends unless Esc. Voice never approves irreversible actions.
- **Pointing** selects any object, range, cell, layer or step. The selection becomes a **context chip** in the bar ("Section 3, 2 paragraphs"), so "make this shorter" resolves. Pointing says what; language says what to do.
- **Direct manipulation** wins when doing is faster than saying (fix a typo, move a layer). Mixing is normal: drag a column, then type "sort the rest the same way".
- **`>` prefix** runs system verbs (rewind, permissions). Same bar, no second palette.

With a Job focused, bar text is a message to that Job. `Ctrl+Enter` starts a new Job instead.

## 3. Work in progress

The Run panel is a numbered plan of 6 to 12 steps (queued, running, done, checked, failed, waiting for you). Flag markers show verification results inline ("totals match source").

- **Steer**: type or speak while running. It appears as a quoted line ("You: use last year's template") and is adopted at the next safe point, normally within 10s. Press Esc once to interrupt now: the agent pauses and asks "Apply to this step or restart it?".
- **Edit the plan**: drag to reorder, x to strike a queued step, click a step for inputs and output.
- **Stop**: Stop button at the panel top; Esc twice also works. Partial work stays as an unapplied change set.
- **Peek**: the stage live-previews what the current step produces (document growing, table filling).

## 4. Hands-on work

Double-click an object, or Enter on a selection, opens its lens. Header 40px (name, version, lens switcher, history); content gets the rest. Lenses are ordinary good editors, embedded open source for the demo. Co-editing rules:
1. Your edits save continuously as versions tagged "You".
2. A range you touched in the last 60s is **held**: agents may propose there (ghost diff) but never write.
3. Agent edits arrive inline: insertions indigo underline, deletions struck grey, accept/reject beside each hunk, plus Apply all.
4. The Intent bar stays at the bottom of every lens.

Files exist at the edge: Export/Import (.docx, .csv, .glb), and a folder lens projects memory as a tree on request.

## 5. Finding things

`Ctrl+K` opens **Recall**, a 720x520 centered sheet. It takes natural language ("the contract Munich sent in March, with my comments") and gives the answer first, then cards: type icon, derived title, 2-line snippet, Job, date, producer, "why this matched". Facets: Type, Person, Job, Time (60px scrubber). Enter opens; `Ctrl+Enter` opens beside the current lens; Tab drops it into the bar as a chip. A Timeline tab lists everything seen and done per day.

## 6. Many things at once

- Click a rail tile or `Ctrl+1..9`. `Ctrl+J` opens a 1920x220 switcher strip of 280x160 live thumbnails, most recent first.
- Background Jobs run silently. Only three events turn a ring amber: a decision is needed, a check failed, a user-set deadline passed. No toasts, no sound, no focus stealing. Exception: a quiet 360x56 banner (top right, 4s) for an irreversible-action approval.
- **Needs you** (`Ctrl+.`): one item at a time, A approve, R reject, S skip. Eight items should take under a minute.
- Dragging an object to the stage's right half pins a second lens. Two maximum.

## 7. Trust

- **Three tiers**, badged per step: *Read* (free), *Reversible write* (on a snapshot), *Outward or irreversible* (send, pay, publish, hard delete). Only the third always blocks, with the **exact payload** ("Send this email to 3 people").
- **Approval card** (480px, top of Run panel, mirrored in the queue): what, to whom, exact text or amount, risk, buttons Approve (primary), Change, Decline. Repeats offer "Always for this Job" with a visible expiry.
- **Undo**: Ctrl+Z reverses your last edit. **Rewind** (`> rewind`) shows a snapshot timeline with read-only preview and "Restore this point". A snapshot precedes every applied change set, so restore is itself undoable.
- **Scope** chips per Job (Reads: Q3 data. Writes: this Job. Network: none. Spend: 0). Widening raises an approval, never happens silently. Chips are clickable to revoke.
- **History** tab: every read, write and call, per step.

## 8. Key screens

**S1 Resume.** Stage: Job "Q3 board report", document lens at last cursor, Since-you-left band with 4 lines. Rail: 5 Jobs, one amber. Run panel: finished plan plus one "needs you". Action: click "2 changes need approval", opens S4.

**S2 New goal.** User types "Prepare the board report for Thursday from the Q3 numbers and last quarter's deck, flag anything that moved over 10%". A 1552x420 sheet rises above the bar: editable goal sentence, 7 editable steps, scope chips, 2 to 3 checks it will run, time estimate. Action: Start (Enter). Others: Edit, Ask. Nothing starts without this preview in v1.

**S3 Running.** Stage: report building live. Panel: step 4 of 7 running, flags, one steer entry; Pause and Stop on top. Action: type a steer line. Result: quoted entry appears, step relabels "Adjusting: use last year's template".

**S4 Review change set.** Stage split 776/776: left the document with inline diff, right a "Why" column per hunk (source cell, message or page, plus check result). Footer: "12 changes, 2 need a decision", Apply safe changes (primary), Review one by one. Result: snapshot, new version, 6s "Applied. Undo" bar.

**S5 Hands-on.** Spreadsheet lens, full width. User selects a column (chip), types "convert to euros using the month's rate". Ghost values show in indigo; user edits one cell (now held). Action: Enter accepts ghosts. Proves one shared object, not two modes.

**S6 Find.** Recall sheet over a dimmed stage, 6 cards, top card expanded with source and preview, chips Open and Add to bar. Action: Enter.

**S7 Rewind.** Stage with a 120px bottom timeline of labelled snapshot ticks ("Applied draft v2", "You edited table"); read-only preview at the chosen tick with diff against now. Action: Restore this point (current state snapshotted first).

## 9. Prior art

- **Xerox Star**: document-first, same verbs everywhere. Source of objects and lenses.
- **OpenDoc**: component editors died for lack of shared model and vendors. We must own the object types.
- **Archy**: modeless, search-first. Bar and Recall echo it; pure modelessness confused people, so we keep explicit Jobs.
- **Google Now**: pushed cards pleased by relevance, annoyed by surprise. Hence section 6 rules.
- **Humane Pin / Rabbit R1**: voice-only, nothing to inspect. A screen to verify is mandatory.
- **Microsoft Recall**: capture without consent, weak storage. Memory must be local, per Job, visible, deletable.
- **Spatial OSes, canvases**: good for arranging, poor for sequence and retrieval. Canvas is one lens, not the shell.
- **Agentic browsers**: agents inside human tools are slow and fragile, yet watching them is useful. Hence Peek and the plan.

## 10. Verdict

**Coherent and buildable as a demo, unproven as a daily OS.** A kiosk shell on Linux with Jobs, an agent runtime, copy-on-write snapshots, three or four embedded lenses and a real approval flow is one team's milestone.

**Three biggest unknowns**
1. **Steering reliability**: can an agent adopt a mid-run message at a safe point without drifting or losing work? The "interrupt anytime" feel depends on it.
2. **Lens breadth**: text, grid and code lenses are feasible; design and 3D lenses with agent diffs are not obvious, and people leave over one missing tool.
3. **Approval fatigue**: can a person run five Jobs and clear the queue without rubber-stamping? The three tiers are a hypothesis needing a trial with real work.
