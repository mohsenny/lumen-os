# Architect, round 2

## 1. What I adopt

- **UX designer:** the Since you left band; the three trust tiers badged per step; the approval card with exact payload; revocable scope chips; the "Applied. Undo" bar; Needs you as a one-at-a-time queue; the plan sheet before any Job starts; two Lenses maximum; steering adopted at the next safe point; the `>` prefix for system verbs.
- **Product designer:** "Jobs outlive the window" and moment 3 (come back to a finished draft) as the bet the demo must prove; the Review layout (before and after left, reasons right); the interruption rule; "Show as folders" and export as edge features; the honest limit for heavy 3D and design.

## 2. Where I still disagree

1. **The "held range" rule (UX, section 4) and the "second cursor" (Product, section 7).** Both need the shell to see inside the editor. That works in our own lenses (text, grid, code). It cannot work in LibreOffice or Blender, which are opaque Wayland windows. Proposal: everywhere, the human edits the live Object, the agent edits its Workspace copy, and they meet in a three-way merge at Apply. Only native lenses add the held-range rule and ghost diff. Legacy windows get the diff at review, never inline.
2. **Rewind as whole-store time travel (Product, screen 7: "drag to 14:00").** Restoring the whole store would also undo other Jobs' accepted work and unrelated edits. Restore must be scoped: pick a point, see which Objects would change and what caused each, restore a chosen subset. Whole-store view stays read-only.
3. **Voice (UX, section 2).** Cut from the demo: a speech stack and accidental triggers, no proof of the model. Never for approvals.
4. **Plan sheet gate (UX S2).** Agreed for v1, but it must show a first draft within about 2 seconds, or the Intent bar feels slower than a menu.
5. **Rail width.** Product says 280px, UX says 80px. Choose 80px. A wide list of titles recreates the failed dashboard. Titles come from hover and Ctrl+J.
6. **Live thumbnails in Ctrl+J.** Need per-Job screencopy of Wayland clients. Demo uses the last static frame.

## 3. Vocabulary (one name each)

| Concept | Name | Dropped aliases |
|---|---|---|
| Unit of delegated work | **Job** | Task |
| Typed thing in memory | **Object** | file, document |
| Editor for one Object type | **Lens** | Surface, Workbench, app |
| Proposed changes, user-facing | **Change set** | diff, workspace (internal word only) |
| Copy-on-write sandbox | **Workspace** (engineering only) | overlay |
| Final act of accepting | **Apply** | Merge, Approve all |
| Left strip of open Jobs | **Job rail** | Tasks rail |
| Bottom input | **Intent bar** | Command line, command bar |
| Right panel of plan and steps | **Run panel** | Agent panel, step list |
| Search and retrieval | **Recall** | Find |
| Whole-history view and restore | **Rewind** | Time, History |
| Queue of decisions | **Needs you** | inbox |
| Granted permission | **Scope** (chips) | grants, capabilities |
| Record of every call | **Journal** (History tab) | log |
| Arrival summary | **Since you left** | strip |

## 4. Key screens I would sign

1. **Resume.** Last Job in its Lens, Since you left band, rail with state rings, Intent bar with context chip.
2. **New goal and plan.** Sheet above the Intent bar: goal sentence, 3 to 7 editable steps, scope chips, checks, Start.
3. **Job running.** Live preview in the Stage, Run panel with step states and flags, steer entry, Pause and Stop.
4. **Review.** Stage split: Change set before and after, Why column with source and check results, Apply safe changes, then per-hunk reject.
5. **Hands-on.** Grid Lens, selected column as chip, ghost values, one cell edited by hand, Enter accepts. One Object, no mode switch.
6. **Recall.** Sheet over the Stage, answer first, reasoned cards, facets, preview with source and versions.
7. **Rewind.** Bottom timeline, read-only preview, list of Objects that would change with cause, Restore selected.
8. **Approval (overlay on 3).** Outward action card, exact payload, Approve, Change, Decline.

## 5. Verdict

The three proposals are already one model: Jobs on a rail, an Object on a Stage, an Intent bar, a Run panel, review before Apply, snapshots and a Journal underneath. The disagreements are about honesty, not shape. Draw only what the mechanism delivers: inline agent presence in our own Lenses, diff at review for legacy windows, scoped restore instead of whole-store rewind. With those corrections I sign. It is buildable on Ubuntu with a Wayland shell, btrfs subvolumes, bubblewrap and three native Lenses. Unproven: whether people leave and trust the Change set, and whether merge holds on rich formats. Build 4 and 5 first.
