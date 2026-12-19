# UX round 2: converging on one model

## 1. What I adopt

- **Architect: Workspace as the one mechanism.** Copy-on-write overlay explains dry-run, diff, approval, undo and parallel work. My "change set" becomes the user-facing name for a Workspace's diff.
- **Architect: Capability grants shown at Task start**, and the "Surface" tiering (native, wrapped web, legacy Wayland window under our 32px header). It answers "where apps go" honestly.
- **Architect: interpretation echo.** The bar shows how it parsed intent (new, steer, find, command) before sending.
- **Architect: three-way merge** of agent copy and live human edits, conflicts as hunks. This replaces my 60-second "held range" rule as the base mechanism. I keep "held" only as a visual hint.
- **Product: the jobs rail with text rows** (title, state, age) over my icon-only tiles. Tiles are unreadable at 5 jobs.
- **Product: live artifact in flight**, steps left and preview right, and the steer box that replans from that step.
- **Product: "Needs you" is one count, answerable in place.**
- **Product: Stop keeps partial work as a draft.** 

## 2. Where I still disagree

1. **Rail width and form.** Product wants 280px text rows, Architect 72px tiles. Mine is a compromise: 200px, text rows, collapsible to 56px. At 1920 wide, 280 plus a 360 drawer leaves too little for a side-by-side spreadsheet and doc.
2. **Steering is not "replan".** Product's steer box replans from a step, which can redo work the person liked. Steering must be adopted at the next safe point as a quoted line, with an explicit "Apply to this step or restart it?" only on interrupt (Esc). Silent replanning breaks the feel of control hour to hour.
3. **The agent panel should not be summoned only.** Architect collapses it to 24px by default. Then a running Job is invisible and the person re-opens it constantly. Keep it open while the Job is focused and running, auto-collapse when idle.
4. **Intent bar context.** Architect defaults intent to the current context and widens with Tab. A hidden mode is a mistake generator. The chip states the target in plain words ("To: Q3 board report"), and Ctrl+Enter always means new Job. No Tab-widening.
5. **Legacy windows and selection context.** The AI cannot see inside LibreOffice or Blender, so the "pointing becomes a chip" loop does not work there. The header must say so: "Ask works on the saved file". Do not promise the main loop on legacy windows.
6. **Product's single "Approve all" as the one action** invites rubber-stamping. Primary should be "Apply safe changes", with items needing a decision listed first. Approve-all stays secondary.

## 3. Vocabulary

| Concept | Name | Dropped |
|---|---|---|
| Unit of delegated work | **Job** (user word) = Architect's Task. One thing, one name. | Task |
| Isolated overlay | **Workspace** (internal; user sees "Draft") | |
| What a Job proposes | **Changes** (list of hunks) | change set |
| Typed thing | **Object** | |
| Editor for an object | **Surface** (Architect), not "Lens" or "Workbench" | Lens, Workbench |
| Persistent input | **Command bar** | Intent bar, Command line |
| Right-hand run view | **Run panel** | Agent panel |
| Pending decisions | **Needs you** | |
| Retrieval | **Find** | Recall |
| Timeline restore | **Rewind** | History, Time |
| Left list | **Jobs rail** | |
| Access | **Grants** | scope chips |
| Left-of-bar selection token | **Context chip** | |

## 4. Key screens I would sign

1. **Resume.** Stage: last Job's Surface, 96px "Since you left" band, Jobs rail 200px, Command bar focused.
2. **Plan.** Command bar grows into a 560px card: goal, 3 to 6 editable steps, Grants line, checks, estimate. Action: Start.
3. **Job in flight.** Step list left, live preview right, steer box, Pause and Stop top right.
4. **Review.** 60/40 diff and "why" with check results, failures in red. Action: Apply safe changes.
5. **Hands-on.** Native Surface, selection as Context chip, ghost suggestion, Tab accepts, your edit stays yours.
6. **Legacy Surface.** LibreOffice under our 32px header, version dropdown, honest "Ask uses saved file" note.
7. **Find.** Overlay: answer first, cards with reason, chips, preview, Rewind ribbon as a tab.
8. **Needs you.** One item at a time, A/R/S keys, exact payload for outward actions.

## 5. Verdict

I sign one model: Job, Object, Surface, Workspace, with Jobs rail, Stage, Command bar and Run panel, and Architect's merge mechanism underneath. What remains unproven is hour-to-hour feel: whether steering lands cleanly at safe points, whether approval stays meaningful across five Jobs, and whether legacy windows undermine the "no apps" story. I would build moments 1, 2, 3, 4 and 7 first, since they carry the bet, and treat steer reliability as the first spike.
