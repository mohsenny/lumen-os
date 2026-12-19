# Product proposal: AI-native OS (product designer lens)

## 1. Who and what for

One person: a knowledge worker who spends the day moving information between a spreadsheet, a doc, a tracker, mail and a browser. A product manager, an analyst, a founder, a small-agency lead. Not developers first, not consumers.

The job: "Get a piece of work done that spans three tools, without me being the glue." The OS is where you hand a goal over, leave, and come back to something finished and checkable.

## 2. The seven moments that define it

1. **Sit down, pick up.** The screen shows the last thing you were working on, open and editable, plus a one-line strip: "Since 17:40: 2 jobs finished, 1 needs a decision." 
2. **Hand over a goal in 10 seconds.** Type "Board update for Q4 from the sales sheet and last quarter's deck. Same structure. Flag anything that moved more than 10%." You see a 4-line plan, press Enter, keep working.
3. **Come back to a finished draft.** Open the result as a review: what changed, where each number came from, what the check found. Approve, edit or reject.
4. **Fix one number yourself.** Click the figure, type. No app launched. The edit is marked as yours.
5. **Get interrupted by a question.** A job needs a decision ("Two customers named Acme. Which?"). It appears as a card on the job, and as one quiet badge. You answer in one click, the job continues.
6. **Find that thing.** "The pricing proposal Anna sent in October." You get the object, with its source, versions and who touched it.
7. **Undo a bad hour.** Something went wrong. You drag back a timeline to 14:00 and see exactly what returns. One button.

## 3. Why live here and not in Linux plus a chat assistant

Not for chat. An assistant gives answers. The OS owns three things it cannot:
- **Jobs outlive the window.** They run while you are away, with permissions that were set per job.
- **One memory.** Every object has source, versions and who made it. "Where did this number come from" is a click, not an investigation.
- **Rollback that is real.** Every job runs on a snapshot. The assistant on top of an ordinary OS cannot promise that.

If delegation is not reliable enough that people leave, the product is a chat sidebar. The whole bet is moment 3.

## 4. At rest

Screen 1920x1080. Four regions, nothing floating.

- **Stage (centre, ~1300px).** The current object, fully editable. Never an empty home.
- **Jobs rail (left, 280px, collapsible).** One row per job: title, state (running, needs you, ready, done), age. Click a job to put it on the stage.
- **Command bar (bottom, 56px, always).** One input. Focus with Space on an empty stage or Ctrl+K anywhere. Shows the current object as a chip so context is visible.
- **Thread strip (top, 36px).** The path you are in: Job > object > version. Persistent: rail, command bar, strip. Everything else comes and goes.

The centre is work, not a list of work.

## 5. Input

- **Typing** is the main way to express a goal. Long, specific, edited like a message.
- **Pointing** is how you scope it. Select a table, a paragraph, a layer, then the command bar says "this selection". Intent plus a target is the strongest input.
- **Direct manipulation** for small edits, always. Faster than describing them.

## 6. Work in progress

Open a running job (Screen 3). You see what the AI is doing as a live artifact, not a log.

- **Left, 320px: step list.** Each step has a state and a one-line result. Click a step to see its inputs.
- **Right: live preview** of the object being built, updating in place, changed parts tinted.
- **Bottom: steer box.** Type "use the EU figures instead" and the job replans from that step. Past steps stay, affected ones redo.
- **Controls:** Pause, Stop (keeps partial work as a draft, discards nothing). Stop is always one click, top right.

## 7. Hands-on work and where apps go

Apps do not disappear in the demo. They become **editors that open on an object**. Doc, sheet, code, design, 3D model: each has a Workbench, the same frame around a normal editor.

- The frame: the strip on top, the command bar below, a right-side panel (320px) with "Changes by AI" and the object's history.
- Inside the frame, a real editor. For the VM demo: LibreOffice, a code editor, Blender, running as ordinary Linux windows, docked into the Stage. We do not rebuild an editor.
- Where the AI works in the same object, it appears as a second cursor and as suggested changes, not silent edits. You accept or ignore per change.
- Honest limit: for heavy 3D, design and code the editor stays the main experience. The OS adds memory, jobs and rollback around it.

## 8. Finding things

No folders in the main path. Three ways, all in the command bar:
- **Describe it.** "Pricing proposal from Anna, October." Results as object cards with a type icon, source, date, a 2-line excerpt.
- **Filter by shape.** Chips: type, person, job, time, source. Refine, don't re-type.
- **Walk back through time.** A ribbon of what you opened, nothing else.
- "Show as folders" exists as a rendered view, and any object exports to a plain file.

## 9. Many things at once

- One object on the Stage, or a split of two. Switching is by the rail or Ctrl+K, no window manager. Each job remembers its state.
- **Needs you** is a single count on the rail header. Opening it lists decisions only, each answerable in place. Never more than one badge, never a sound by default.
- **Interruption rule:** a job may ask at most when it is blocked or when an action crosses its permission. Everything else waits in the review queue.

## 10. Trust

- **Permissions per job, shown before starting.** The plan card says: "Reads: Sales sheet, Q3 deck. Writes: new doc. Sends: nothing." Anything beyond needs a new approval.
- **Three levels:** reads and drafts run free. Changes to your objects need review. Sending or deleting always needs a click.
- **Review (Screen 4):** diff on the left, "why" on the right (source of each changed figure, checks passed or failed). One action: Approve all. Per-change reject beside it.
- **Undo:** every job is a snapshot. The History screen (Screen 7) shows time as a ribbon; drag to a point, see the list of what returns, restore.

## 11. Key screens

1. **Home.** As section 4. The one action: continue what is on the Stage, or type a goal.
2. **Plan.** Command bar grows upward into a card, 560px wide: goal as understood, 3 to 6 steps, permissions line, estimated time. One action: Start. Secondary: Edit plan.
3. **Job in flight.** As section 6. One action: steer or Stop.
4. **Review.** Full Stage. Left 60%: before and after of the object, changed parts marked. Right 40%: reasons and checks, a red row for any failed check. Top right: Approve all. One action: Approve.
5. **Workbench.** An editor of the object, with a right panel of AI changes. One action: your edit. The panel's "Ask about this selection" is secondary.
6. **Find.** Full-width results over the Stage, a filter chip row, left list of objects, right preview with source and versions. One action: Open.
7. **History and rewind.** Time ribbon along the bottom, left a list of jobs and edits in the range, right a preview of the state at the cursor. One action: Restore to here.

## 12. Cut

Glass objects and greetings. Proactive suggestions. Per-task generated UI. Voice, agent marketplace, multi-user. Replacing the kernel. A world with no files (keep export).

## 13. Prior art, short

- **Xerox Star:** objects and documents first. Right. Our Stage is that.
- **OpenDoc:** component editors died on weight. We embed existing editors.
- **Archy:** one command line, ignored habits. Keep direct manipulation.
- **Google Now:** proactive guesses broke trust. Cut proactivity.
- **Humane Pin, Rabbit R1:** no way to check or correct. Review and rollback answer that.
- **Recall:** memory without consent. Ours holds only what you opened, visible and deletable.
- **Spatial OSes:** novel, no work gain. Skipped.
- **Canvas tools, agentic browsers:** canvases prove Workbench works. Browsers show injection risk, so permissions are per job.

## 14. Verdict and unknowns

**Verdict:** coherent and buildable as a demo, because the Stage, the jobs and review are specific and the editors come from Linux. It is not yet proven as a product: the bet that people will leave and trust the result is untested.

**Three biggest unknowns**
1. Whether delegated results are reliable enough that people actually leave. Review time may cancel the savings.
2. Whether one shared memory across mail, chat and files can be built with real access rights.
3. Whether people prefer this to their current tools plus a chat assistant for the first 10 days, before the memory has value.
