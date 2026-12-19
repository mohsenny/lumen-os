# Product designer, round 2

## 1. What I adopt

- **Architect:** Task plus Workspace plus Merge as the one mechanism behind approval, undo and parallel work. Scope shown at start. The three surface tiers (native, wrapped web, legacy window), built in that order. The 4-agent demo cap and the stack.
- **UX designer:** the held range (60s, agents only suggest there). The Since you left band. The context chip. Needs you as a one-at-a-time queue. The exact-payload approval card. Steering adopted at a safe point, Esc to interrupt. Three trust tiers. No home dashboard.
- I drop my thread strip and my 280px rail.

## 2. Where I still disagree

1. **Mandatory plan sheet before every start (UX S2).** Great as the pitch proof, a tax as a daily rule. Make it mandatory only for a new Job or when the plan needs a Scope beyond read plus workspace-write. A follow-up on an existing Job starts on Enter, with the plan in the Run panel.
2. **Run panel open at rest.** At rest it is a second dashboard. Collapse to a 40px strip until a run is live or something needs you.
3. **Untitled 80px tiles.** You cannot tell "Q3 board report" from "Q3 board pack". Keep 80px, add a two-word label under each tile, expand to titles on Ctrl+J.
4. **"Apply safe changes".** Good, but "safe" must mean every check passed and every figure has a source, and the button says so ("Apply 10 checked changes"). Otherwise it is Approve all by another name and rubber-stamping defeats the reliability bet.
5. **Voice.** Cut from the demo. It adds a failure mode and proves nothing about the model. One line in the spec is enough.
6. **Rules panel, and Time folded into Find (architect).** Cut rules learning. Rewind (undo) and Find (retrieve) are different intents and get separate screens.
7. **Rich-format merge.** Demo only text and table objects. A failed docx or blend merge on stage loses the room.

**Pitch moment (3-minute script):** Resume (band says "2 changes need approval"), then Review (click a figure, see its source cell and a failed check in red), then Rewind (drag back, see what returns, restore). New goal is the setup line, Hands-on follows once to answer "can I still just type?". Only Review answers the owner's real question: would I leave and trust this.

**Why someone lives in it:** it remembers where you were, finishes work while you are away, and every number is traceable. Not the command bar; a chat window already has one.

## 3. Vocabulary

| Concept | Use | Retired |
|---|---|---|
| Unit of work | **Job** | Task (internal engine term only) |
| Typed thing in memory | **Object** | file |
| Hands-on editor | **Lens** | Surface, Workbench |
| Held proposal | **Change set** | diff |
| Agent's isolated copy | **Workspace** (internal) | |
| Permissions | **Scope** (chips) | grants, capabilities (internal token) |
| Left column | **Job rail** | Tasks rail |
| Centre | **Stage** | Focus |
| Input | **Command bar** | Intent bar, Command line |
| Right side | **Run panel** | Agent panel |
| Pending decisions | **Needs you** | review queue |
| Retrieval | **Find** | Recall (clashes with Microsoft Recall) |
| Restore | **Rewind** | Time, History screen |
| Step record | **Journal** | History tab |

## 4. Screens I would sign

1. **Resume:** last Job on the Stage, Since you left band, one amber ring in the rail, Command bar with chip.
2. **New goal:** plan sheet above the bar: goal, editable steps, Scope chips, checks. Action: Start.
3. **Running:** live preview on the Stage, Run panel with steps and steer box, Stop always on top.
4. **Review:** before and after left, why and checks right, "Apply N checked changes", per-hunk reject.
5. **Hands-on:** table Lens, selection chip, ghost values, one held cell.
6. **Find:** answer first, then reasoned object cards and facet chips.
7. **Rewind:** bottom timeline, read-only preview against now, Restore this point.


## 5. Verdict

I can sign one model: the architect's Job, Workspace and Merge underneath, the UX designer's rail, Stage, Command bar and Run panel on top, and a pitch of Resume, Review, Rewind. It is coherent and buildable as a demo. It is not yet a reason to switch, because everything rests on one claim: a person leaves, comes back, and trusts the result after under a minute of review. Everything we show must serve that claim, so we cut voice, rules, rich-format merge and any extra panel at rest. With those cuts the owner gets a demo that answers his real question rather than a nicer app.
