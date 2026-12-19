import { useLayoutEffect, useRef, useState } from 'react';
import { os, hear, openApp, toast } from '../lib/os';
import { useSelect, mmss } from '../lib/store';
import { KIND_LABEL, type Item } from '../data/memory';

const CW = 210, CH = 168, G = 18;

/* Memory: the place on top of everything saved. You do not browse it, you ask it. */
export function MemoryApp() {
  const s = useSelect(os, (x) => x);
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(1100);
  const [H, setH] = useState(600);
  const [folders, setFolders] = useState(false);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => { setW(e.contentRect.width); setH(e.contentRect.height); });
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const cols = Math.max(3, Math.floor((W - 40 + G) / (CW + G)));
  const showing = s.phase === 'show' && s.shown;

  const place = (it: Item, i: number): React.CSSProperties => {
    const rest = { x: 20 + (i % cols) * (CW + G), y: 20 + Math.floor(i / cols) * (CH + G) };
    const k = s.matches.indexOf(it.id);
    const sl = s.shortlist.indexOf(it.id);
    let x = rest.x, y = rest.y, sc = 1, op = 1, blur = 0;
    if (s.phase === 'group' || s.phase === 'ask') {
      if (k < 0) { op = 0.08; sc = 0.9; blur = 3; y += 30; }
      else { const c = 4; x = W / 2 - (c * CW + (c - 1) * G) / 2 + (k % c) * (CW + G); y = 70 + Math.floor(k / c) * (CH + G); }
    }
    if (s.phase === 'ask' && k >= 0) {
      if (sl >= 0) { sc = 1.3; x = W / 2 - CW * 1.3 - 30 + sl * (CW * 1.3 + 60) + CW * 0.15; y = H / 2 - CH * 0.75; }
      else { op = 0.28; sc = 0.62; x = 30 + k * (CW * 0.62 + 6) - CW * 0.19; y = H - CH * 0.62 - 40; }
    }
    if (showing) {
      if (k >= 0 || it.id === s.shown) { const j = Math.max(0, k); sc = 0.56; op = it.id === s.shown ? 1 : 0.4; x = 12 - CW * 0.22; y = 40 + j * (CH * 0.56 + 8) - CH * 0.22; }
      else { op = 0; sc = 0.8; }
    }
    return { transform: `translate(${x}px, ${y}px) scale(${sc})`, opacity: op, filter: blur ? `blur(${blur}px)` : 'none', zIndex: sl >= 0 ? 3 : 1 };
  };

  return (
    <div className="mem">
      <div className="memh">
        <div><div className="memt">Memory</div><div className="faint">Everything you saved, watched and made. {s.memory.length} things. You ask, it finds.</div></div>
        <span className="sp" />
        <span className="seg"><span className={folders ? '' : 'on'} onClick={() => setFolders(false)}>Everything</span><span className={folders ? 'on' : ''} onClick={() => setFolders(true)}>As folders</span></span>
        {s.phase !== 'rest' && <button className="btn" onClick={() => os.set({ phase: 'rest', shown: null, matches: [], shortlist: [], cooking: null })}>Show everything</button>}
      </div>
      {folders ? <Folders items={s.memory} /> : (
        <div className={`canvas phase-${s.phase}`} ref={box}>
          {s.phase === 'scan' && <div className="sweep" />}
          {(s.phase === 'group' || s.phase === 'ask') && <div className="glabel" style={{ left: W / 2 }}>{s.phase === 'group' ? `Cooking · ${s.matches.length} things` : 'Which one did you mean?'}</div>}
          {s.memory.map((it, i) => (
            <button key={it.id} className={`card ${s.phase === 'scan' ? 'scan' : ''} ${s.shortlist.includes(it.id) && s.phase === 'ask' ? 'pick' : ''}`} style={{ ...place(it, i), transitionDelay: s.phase === 'group' ? `${(s.matches.indexOf(it.id) + 1) * 60}ms` : '0ms', animationDelay: `${(i % cols) * 90 + Math.floor(i / cols) * 40}ms` }}
              onClick={() => (s.phase === 'ask' && s.shortlist.includes(it.id) ? hear(it.title) : os.set({ phase: 'show', shown: it.id, cooking: null, matches: s.matches.includes(it.id) ? s.matches : [it.id] }))}>
              <div className="cth" style={{ background: it.thumb }}>{it.kind === 'video' && <span className="playdot">▶</span>}</div>
              <div className="cbody"><span className="kind">{KIND_LABEL[it.kind]}</span><div className="ctitle">{it.title}</div><div className="csub">{it.sub}</div></div>
              {s.phase === 'ask' && s.shortlist.includes(it.id) && <span className="abadge">{s.shortlist.indexOf(it.id) === 0 ? 'A' : 'B'}</span>}
            </button>))}
          {s.phase === 'rest' && s.memory.length > 0 && <div className="memhint">Nothing to scroll through. Say what you need, for example <b onClick={() => hear('I want to cook something')}>"I want to cook something"</b>.</div>}
          {showing && <Stage item={s.memory.find((m) => m.id === s.shown)!} />}
        </div>)}
    </div>
  );
}

function Folders({ items }: { items: Item[] }) {
  const by: Record<string, Item[]> = {};
  items.forEach((i) => (by[KIND_LABEL[i.kind] + 's'] ??= []).push(i));
  return <div className="folders"><div className="faint" style={{ marginBottom: 12 }}>Folders are generated for you when you want them. Nothing is stored twice.</div>
    {Object.entries(by).map(([k, v]) => <div key={k}><div className="fd">▾ {k}/</div>{v.map((i) => <div key={i.id} className="ff">{i.title}</div>)}</div>)}</div>;
}

/* Stage: one template that can show anything the OS remembers or makes. */
function Stage({ item }: { item: Item }) {
  const cooking = useSelect(os, (s) => s.cooking);
  const timer = useSelect(os, (s) => s.timer);
  const [, tick] = useState(0);
  useLayoutEffect(() => { const i = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(i); }, []);
  const src = item.source;
  return (
    <div className="stage">
      <div className="sth"><span className="kind">{KIND_LABEL[item.kind]}</span><b>{item.title}</b><span className="sp" />
        <button className="btn ghost" onClick={() => toast({ title: 'Exported', body: `${item.title} as a file you can share` })}>Export</button>
        <button className="btn ghost" onClick={() => toast({ title: 'Forgotten', body: 'Removed from Memory. Rewind can bring it back for 30 days.' })}>Forget</button></div>
      <div className="stb">
        {item.kind === 'recipe' && !cooking && <Recipe item={item} />}
        {item.kind === 'recipe' && cooking && <Cooking item={item} step={cooking.step} timer={timer} />}
        {item.kind === 'chart' && <Chart points={item.points!} />}
        {item.kind === 'model' && <div className="m3d"><div className="cube"><i /><i /><i /><i /><i /><i /></div><div className="faint">Drag to turn · 300 × 220 × 210 mm</div></div>}
        {item.kind === 'app' && <TripApp />}
        {(item.kind === 'image' || item.kind === 'video' || item.kind === 'song') && <div className="bigthumb" style={{ background: item.thumb }}>{item.kind !== 'image' && <span className="playdot big">▶</span>}</div>}
        {(item.kind === 'doc' || item.kind === 'list') && <div className="paper"><h2>{item.title}</h2><ul>{item.bullets!.map((b) => <li key={b}>{b}</li>)}</ul></div>}
      </div>
      <div className="stf"><span className="faint">Where it came from</span><span>{src ? <a onClick={() => { openApp('chrome'); }}>{src.label}{src.at ? `, ${src.at}` : ''}</a> : item.sub}</span></div>
    </div>
  );
}

function Recipe({ item }: { item: Item }) {
  return (
    <div className="recipe">
      <div className="rhero" style={{ background: item.thumb }} />
      <div className="rcols">
        <div><div className="eyebrow">Ingredients · serves {item.serves}</div>
          {item.ingredients!.map((i) => <div key={i.name} className={`ing ${i.have === false ? 'miss' : i.have ? 'have' : ''}`}><span className="tick">{i.have === false ? '✕' : i.have ? '✓' : ''}</span>{i.name}<span className="faint">{i.qty}</span></div>)}</div>
        <div><div className="eyebrow">Steps</div>{item.steps!.map((st, n) => <div key={n} className="rst"><span className="num">{n + 1}</span><div>{st.text}{st.minutes && <span className="faint"> · {st.minutes} min</span>}</div></div>)}
          <div className="row" style={{ marginTop: 16 }}><button className="btn primary" onClick={() => hear('Let\'s start, I\'m in the kitchen')}>Start cooking</button><span className="faint">or just say "let's start"</span></div></div>
      </div>
    </div>
  );
}

function Cooking({ item, step, timer }: { item: Item; step: number; timer: { label: string; ends: number; total: number } | null }) {
  const st = item.steps![step];
  const left = timer ? Math.max(0, (timer.ends - Date.now()) / 1000) : 0;
  const p = timer ? 1 - left / timer.total : 0;
  return (
    <div className="cook">
      <div className="cookstep"><div className="eyebrow">Step {step + 1} of {item.steps!.length} · hands-free</div><div className="cs">{st.text}</div>{st.cue && <div className="cue">{st.cue}</div>}
        <div className="cnext">{item.steps!.slice(step + 1, step + 3).map((x, i) => <div key={i}><span className="faint">Then</span> {x.text}</div>)}</div></div>
      <div className="cring" style={{ ['--p' as string]: `${p * 100}%` }}><div><div className="ct">{timer ? mmss(left * 30) : st.minutes ? `${st.minutes}:00` : '·'}</div><div className="faint">{timer ? timer.label : 'Tell me when you are done'}</div></div></div>
      <div className="faint cdemo">Demo clock runs 30 times faster.</div>
    </div>
  );
}

function Chart({ points }: { points: number[] }) {
  const mx = Math.max(...points);
  return <div className="chart"><div className="eyebrow">kWh per day, 1 to 14 November</div><div className="bars">{points.map((p, i) => <div key={i} className="bar" style={{ height: `${(p / mx) * 100}%` }}><span>{p}</span></div>)}</div></div>;
}

function TripApp() {
  const [rows, setRows] = useState([['Mohsen', 420], ['Sara', 180], ['Jonas', 90]] as [string, number][]);
  const total = rows.reduce((a, r) => a + r[1], 0), each = total / rows.length;
  return <div className="trip"><div className="faint">You described it, Halden built it. There is no code to look at, only the app.</div>
    {rows.map(([n, v], i) => <div key={n} className="trow"><span>{n} paid</span><input type="number" value={v} onChange={(e) => setRows(rows.map((r, j) => (j === i ? [r[0], +e.target.value] : r)))} /><span className={v - each >= 0 ? 'green' : 'red'}>{v - each >= 0 ? 'gets back' : 'owes'} {Math.abs(v - each).toFixed(2)} EUR</span></div>)}
    <div className="faint">Total {total} EUR · {each.toFixed(2)} each</div></div>;
}
