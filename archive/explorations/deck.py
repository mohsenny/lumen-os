import html
pages = [
 ("01-home", "Today", "No desktop, no app icons. You open the machine and see what needs your judgment, what is running on its own, and what was made. The bar at the bottom takes outcomes, not commands."),
 ("02-run", "A goal, running", "You say what should be true, the limits, and how to check it. The system plans the steps, shows which capabilities each one uses, and builds the result live with every figure linked to its source."),
 ("03-checkpoint", "A checkpoint", "The interface appears where judgment matters. A dry run, the exact change, the checks that passed, and a plain warning when an action cannot be undone."),
 ("04-memory", "Memory instead of folders", "Data is stored as things and how they relate: people, contracts, decisions, invoices. Folders still exist, as one generated view of the same data."),
 ("05-surface", "A view made for the question", "Ask, and the system builds the view the question needs. The same records can become a slide, a dataset, a weekly watch or a draft ticket, without exporting or copying anything."),
 ("06-timeline", "History and the way back", "A snapshot before every change. Each step says what it touched and why. Rolling back shows what will be undone, what will be redone, and what cannot come back."),
 ("07-permissions", "Least privilege, per goal", "Each run gets only the access it needs, for a limited time. Requests for more come to you. Refusals are logged with the reason."),
 ("08-architecture", "How it would be built", "Linux at the bottom, our layers on top. The new parts are the shell, the orchestrator and the system services. Capabilities plug in as MCP servers in sandboxes."),
]
css = """
@page { size: 297mm 210mm; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0a0a0c; color: #ededf0; font-family: -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 297mm; height: 210mm; page-break-after: always; position: relative; overflow: hidden; padding: 12mm 14mm 10mm; display: flex; flex-direction: column; }
.page:last-child { page-break-after: auto; }
.cap { display: flex; align-items: baseline; gap: 8mm; margin-bottom: 5mm; }
.num { font-size: 9pt; color: #6e6e78; letter-spacing: 1px; font-variant-numeric: tabular-nums; }
.ttl { font-size: 15pt; font-weight: 600; white-space: nowrap; }
.txt { font-size: 9.5pt; color: #a4a4ae; line-height: 1.45; }
.shot { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; }
.shot img { max-width: 100%; max-height: 100%; border-radius: 3mm; border: 0.3mm solid #26262d; box-shadow: 0 4mm 14mm rgba(0,0,0,0.6); }
.cover { justify-content: center; padding: 0 24mm; background: radial-gradient(160mm 120mm at 80% 0%, #1d1d3a 0, transparent 70%), #0a0a0c; }
.cover .mark { width: 12mm; height: 12mm; border-radius: 3mm; background: conic-gradient(from 200deg, #8f90ff, #5b5ce0, #8f90ff); margin-bottom: 10mm; }
.cover h1 { font-size: 40pt; font-weight: 600; letter-spacing: -0.5pt; }
.cover p { font-size: 13pt; color: #a4a4ae; margin-top: 5mm; max-width: 200mm; line-height: 1.45; }
.cover .foot { position: absolute; left: 24mm; bottom: 14mm; font-size: 9pt; color: #6e6e78; }
"""
out = [f"<!doctype html><html><head><meta charset='utf-8'><style>{css}</style></head><body>"]
out.append("""<section class="page cover"><div class="mark"></div><h1>Halden</h1>
<p>A concept for an operating system built around goals instead of apps. You say what should be true. It plans, acts, checks its own work, and only asks you where your judgment matters.</p>
<div class="foot">Concept screens, December 2026. Based on the essay "Rethinking the Operating System in the Age of AI". All names and figures are invented.</div></section>""")
for i,(f,t,c) in enumerate(pages,1):
    out.append(f"""<section class="page"><div class="cap"><span class="num">{i:02d}</span><span class="ttl">{html.escape(t)}</span><span class="txt">{html.escape(c)}</span></div>
<div class="shot"><img src="shots/{f}.png"></div></section>""")
out.append("</body></html>")
open("deck.html","w").write("\n".join(out))
