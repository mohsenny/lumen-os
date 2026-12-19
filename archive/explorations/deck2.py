import html
S = [
 ("01-resume", "Sit down, pick up", "You land in the last thing you were working on, open and editable. A band says what happened while you were away. Jobs on the left, your open apps and pages under them."),
 ("02-everyday", "An ordinary evening", "A video, a notes app, music. Normal windows, a normal browser. The AI is there only if you ask: point at the video and say what you want."),
 ("03-new-goal", "Hand over a goal", "Type what should be true. It drafts a plan you can edit, says exactly what it may read, write and send, and starts only when you press Start."),
 ("04-running", "Watch it work, steer it", "The result builds live in the middle. The plan is on the right. Type a correction mid-run and it is taken in at the next step."),
 ("05-review", "Review before anything is real", "Every change shown in place, with its source and its check. Only checked changes go in with one click. Failures and judgment calls are listed separately."),
 ("06-hands-on", "Still just type", "Your table, your edits. Select a column, say what to do, and suggestions appear in place. A cell you typed yourself stays yours."),
 ("07-approval", "Anything that leaves asks first", "Sending, paying, publishing: you see exactly what goes out, to whom, before it goes. This is the only kind of action that always stops."),
 ("08-find", "Find without folders", "Describe what you remember. You get the answer first, then the matching things with the reason each one matched, and every version."),
 ("09-rewind", "Rewind", "A snapshot before every change. Pick a point, see what would come back and what cannot, restore only what you choose."),
 ("10-game", "Out of the way", "Full screen games and video own the screen. Jobs keep running, and anything that needs you waits until you are done."),
 ("11-made-for-this", "A tool made for the task", "Ask to compare packaging sizes and you get a small tool built for exactly that, using real prices and the pallet spec. Keep it if it was useful."),
]
css = """
@page { size: 297mm 210mm; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0a0a0c; color: #ececf0; font-family: -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 297mm; height: 210mm; page-break-after: always; position: relative; overflow: hidden; padding: 11mm 13mm 9mm; display: flex; flex-direction: column; }
.page:last-child { page-break-after: auto; }
.cap { display: flex; align-items: baseline; gap: 7mm; margin-bottom: 4.5mm; }
.num { font-size: 9pt; color: #6c6c77; letter-spacing: 1px; }
.ttl { font-size: 15pt; font-weight: 600; white-space: nowrap; }
.txt { font-size: 9.5pt; color: #a3a3ae; line-height: 1.45; }
.shot { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; }
.shot img { max-width: 100%; max-height: 100%; border-radius: 2.5mm; border: 0.3mm solid #26262d; box-shadow: 0 4mm 14mm rgba(0,0,0,0.6); }
.cover { justify-content: center; padding: 0 24mm; background: radial-gradient(160mm 120mm at 80% 0%, #1d1d3a 0, transparent 70%), #0a0a0c; }
.cover .mark { width: 12mm; height: 12mm; border-radius: 3mm; background: conic-gradient(from 200deg, #8c8dff, #5658e0, #b7a0ff, #8c8dff); margin-bottom: 10mm; }
.cover h1 { font-size: 40pt; font-weight: 600; letter-spacing: -0.5pt; }
.cover p { font-size: 13pt; color: #a3a3ae; margin-top: 5mm; max-width: 210mm; line-height: 1.45; }
.cover .foot { position: absolute; left: 24mm; bottom: 14mm; font-size: 9pt; color: #6c6c77; }
.text { padding: 16mm 20mm; }
.text h2 { font-size: 22pt; font-weight: 600; margin-bottom: 3mm; }
.text .lead { font-size: 11pt; color: #a3a3ae; max-width: 230mm; line-height: 1.5; margin-bottom: 8mm; }
.cols { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7mm; }
.col { border: 0.3mm solid #26262d; border-radius: 3mm; padding: 6mm; background: #111114; }
.col h3 { font-size: 11.5pt; margin-bottom: 1mm; }
.col .s { font-size: 9pt; color: #6c6c77; margin-bottom: 4mm; }
.col li { font-size: 9.5pt; line-height: 1.5; color: #c9c9d2; margin: 0 0 2.2mm 4mm; }
.col.new { border-color: #4b4cb0; background: #15152a; }
"""
o = [f"<!doctype html><html><head><meta charset='utf-8'><style>{css}</style></head><body>"]
o.append("""<section class="page cover"><div class="mark"></div><h1>Halden</h1>
<p>A familiar computer with AI built into its core. Your apps, browser, music and games work as they always did. Work you hand over runs as Jobs you can watch, steer, review and rewind.</p>
<div class="foot">Concept screens, December 2026. Drawn from a three-person panel (OS architect, product designer, UX designer). All names and figures are invented.</div></section>""")
o.append("""<section class="page text"><h2>Not from zero</h2><div class="lead">We keep what people already know from their computer, borrow what works in today's AI tools, and add the few things only an operating system can do.</div>
<div class="cols">
<div class="col"><h3>Kept from today's computers</h3><div class="s">Nothing to relearn</div><ul><li>Windows, apps, a real browser</li><li>Video, music, games, full screen</li><li>Files you can export and share</li><li>Keyboard shortcuts, notifications, settings</li><li>Linux underneath: drivers, hardware, apps</li></ul></div>
<div class="col"><h3>Borrowed from AI tools</h3><div class="s">Patterns people already trust</div><ul><li>Plan before running (coding agents)</li><li>Review changes, accept or reject each one (code review)</li><li>Agents working in the background</li><li>A live preview while it builds</li><li>Point at something and ask (AI editors)</li></ul></div>
<div class="col new"><h3>New, because it is the OS</h3><div class="s">What an app on top cannot do</div><ul><li>A snapshot before every change, for every app</li><li>Permissions per Job, for every app</li><li>One memory across mail, files and pages</li><li>Anything that leaves the machine asks first</li><li>One record of everything an agent did</li></ul></div>
</div></section>""")
for i,(f,t,c) in enumerate(S,1):
    o.append(f"""<section class="page"><div class="cap"><span class="num">{i:02d}</span><span class="ttl">{html.escape(t)}</span><span class="txt">{html.escape(c)}</span></div><div class="shot"><img src="screens/shots/{f}.png"></div></section>""")
o.append("</body></html>")
open("deck2.html","w").write("\n".join(o))
