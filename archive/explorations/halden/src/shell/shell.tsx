import { useEffect, useRef, useState } from 'react';
import { os, openApp, closeApp, patchWin, focusApp, hear, putOnHeadphones, seeing, toast, type AppId, type Win } from '../lib/os';
import { useSelect, clock, mmss, wait } from '../lib/store';
import { Spotify, Chrome, MemoryIcon, Gear, Headphones, Mic, HaldenMark } from './icons';
import { APPS } from '../apps/apps';

const USERS = [
  { id: 'Mohsen', sub: 'Administrator', bg: 'linear-gradient(135deg,#8c8dff,#5658e0)' },
  { id: 'Sara', sub: 'Family', bg: 'linear-gradient(135deg,#f0b04f,#c2563d)' },
  { id: 'Guest', sub: 'Nothing is kept', bg: 'linear-gradient(135deg,#4a4a55,#2a2a33)' },
];

export function Login() {
  const [sel, setSel] = useState('');
  const [out, setOut] = useState(false);
  const go = () => { if (!sel) return; setOut(true); setTimeout(() => { os.set({ user: sel, thread: [{ who: 'halden', at: clock(), text: `Good to see you, ${sel}. Nothing needs you right now. Put on your headphones if you want to talk, or just type here.` }] }); }, 450); };
  return (
    <div className={`login ${out ? 'out' : ''}`}>
      <div className="lclock"><div className="t">{clock()}</div><div className="d">{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
      <div className="users">{USERS.map((u) => (
        <button key={u.id} className={`user ${sel === u.id ? 'sel' : ''}`} onClick={() => setSel(u.id)}>
          <div className="avatar" style={{ background: u.bg }}>{u.id[0]}</div><div className="uname">{u.id}</div><div className="usub">{u.sub}</div>
        </button>))}</div>
      <div className={`pw ${sel ? '' : 'hide'}`}><input autoFocus={!!sel} type="password" placeholder="Password" onKeyDown={(e) => e.key === 'Enter' && go()} /><button onClick={go}>→</button></div>
      <div className="lhint">{sel ? 'Any password works in this mock. After you sign in, Halden knows your voice from others in the room.' : 'Choose who you are'}</div>
    </div>
  );
}

const DOCK: { id: AppId | 'mail' | 'cal'; label: string; icon: React.ReactNode; bg: string }[] = [
  { id: 'memory', label: 'Memory · everything you saved, watched and made', icon: <MemoryIcon />, bg: 'linear-gradient(140deg,#8c8dff,#4b4dc8 60%,#2d2f8f)' },
  { id: 'chrome', label: 'Chrome', icon: <Chrome s={34} />, bg: '#f4f4f6' },
  { id: 'spotify', label: 'Spotify', icon: <Spotify s={34} />, bg: '#121212' },
  { id: 'mail', label: 'Mail', icon: <span style={{ fontSize: 22 }}>✉</span>, bg: 'linear-gradient(140deg,#5aa7ff,#2f6fdf)' },
  { id: 'cal', label: 'Calendar', icon: <span className="calicon"><b>DEC</b>14</span>, bg: '#fff' },
  { id: 'settings', label: 'Settings', icon: <Gear />, bg: 'linear-gradient(140deg,#8a8a96,#4a4a55)' },
];

export function Desktop() {
  const wins = useSelect(os, (s) => s.wins);
  const toasts = useSelect(os, (s) => s.toasts);
  const sheet = useSelect(os, (s) => s.sheet);
  useEffect(() => { const t = setTimeout(() => openApp('chrome'), 700); return () => clearTimeout(t); }, []);
  return (
    <div className={`desk ${sheet ? 'sheet-open' : ''}`}>
      <TopBar />
      {wins.map((w) => <Window key={w.id} w={w} />)}
      <Presence />
      <div className="dock">{DOCK.map((d, i) => (
        <button key={d.id} className={`di ${wins.some((w) => w.id === d.id) ? 'open' : ''}`} style={{ background: d.bg }}
          onClick={() => (d.id === 'mail' || d.id === 'cal' ? toast({ title: `${d.label} is a placeholder in this mock` }) : openApp(d.id as AppId))}>
          {d.icon}<span className="lab">{d.label}</span>{i === 0 && <span className="sep" />}
        </button>))}</div>
      <div className="toasts">{toasts.map((t) => <div key={t.id} className="toast"><div className="h">{t.tone && <span className={`dot ${t.tone}`} />}{t.title}</div>{t.body && <div className="b">{t.body}</div>}</div>)}</div>
    </div>
  );
}

function TopBar() {
  const s = useSelect(os, (x) => x);
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick((n) => n + 1), 250); return () => clearInterval(i); }, []);
  const top = [...s.wins].filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
  const left = s.timer ? Math.max(0, (s.timer.ends - Date.now()) / 1000) : 0;
  return (
    <div className="top">
      <span className="tb"><HaldenMark s={14} /><b>Halden</b></span>
      <span className="tb strong">{top ? APPS[top.id].name : 'Desktop'}</span>
      <span className="sp" />
      {s.timer && <span className="tb timer"><span className="ring" style={{ ['--p' as string]: `${(1 - left / s.timer.total) * 100}%` }} />{s.timer.label} · {mmss(left * 30)}</span>}
      <button className="tb" onClick={() => openApp('spotify')}><Spotify s={15} />{s.music.track} · {s.music.artist}{s.music.playing && <span className="eq"><b /><b /><b /></span>}</button>
      <span className="sp" />
      <button className={`tb ${s.headphones ? 'live' : ''}`} onClick={() => putOnHeadphones(!s.headphones)} title="Simulate putting headphones on or off"><Headphones on={s.headphones} />{s.headphones ? 'AirPods · listening' : 'No headphones'}</button>
      <span className="tb faint">Wi-Fi · 82%</span>
      <span className="tb">{clock()}</span>
    </div>
  );
}

function Window({ w }: { w: Win }) {
  const A = APPS[w.id];
  const zTop = useSelect(os, (s) => Math.max(...s.wins.map((x) => x.z)));
  const drag = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button') || w.max) return;
    const sx = e.clientX - w.x, sy = e.clientY - w.y;
    const mv = (m: MouseEvent) => patchWin(w.id, { x: m.clientX - sx, y: Math.max(34, m.clientY - sy) });
    const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); };
    addEventListener('mousemove', mv); addEventListener('mouseup', up);
  };
  if (w.min) return null;
  const st = w.max ? { left: 0, top: 34, width: '100%', height: 'calc(100% - 34px)', zIndex: w.z } : { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z };
  return (
    <div className={`win ${w.z === zTop ? '' : 'blur'} ${w.max ? 'max' : ''} ${A.dark ? 'darkchrome' : ''}`} style={st} onMouseDown={() => focusApp(w.id)}>
      <div className="wt" onMouseDown={drag} onDoubleClick={() => patchWin(w.id, { max: !w.max })}>
        <span className="ti">{A.icon}<span>{A.name}</span></span><span className="sp" />
        <button onClick={() => patchWin(w.id, { min: true })}>−</button><button onClick={() => patchWin(w.id, { max: !w.max })}>□</button><button className="x" onClick={() => closeApp(w.id)}>✕</button>
      </div>
      <div className="wb">{A.render()}</div>
    </div>
  );
}

/* The always-present AI. Knows where you are, listens when your headphones are on, talks back. */
function Presence() {
  const s = useSelect(os, (x) => x);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [s.thread.length, s.sheet]);
  const say = async (line: string) => {
    if (s.headphones) { setTyping(true); for (let i = 1; i <= line.length; i++) { setText(line.slice(0, i)); await wait(22); } await wait(250); setTyping(false); }
    setText(''); hear(line);
  };
  const top = [...s.wins].filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
  const sugg = top?.id === 'chrome' && !s.memory.some((m) => m.id === 'fresh-pasta') ? ['Save this recipe for me', 'I want to cook something'] : s.cooking ? ['I\'m sautéing the onions', 'Next', 'Remind me in 5 minutes'] : s.shown ? ['I have everything except parmesan', 'Let\'s start, I\'m in the kitchen'] : s.phase === 'ask' ? ['The sciency spaghetti one', 'The fresh pasta'] : ['I want to cook something', 'What is playing?', 'Where am I?'];
  const last = s.thread[s.thread.length - 1];
  return (
    <>
      {s.sheet && (
        <div className="sheet">
          <div className="shh"><span className="eyebrow">Today with Halden</span><span className="sp" /><span className="chip">{s.headphones ? `Voice: ${s.user}` : 'Typing'}</span><button className="faint" onClick={() => os.set({ sheet: false })}>✕</button></div>
          <div className="thread" ref={ref}>{s.thread.map((m, i) => (
            <div key={i} className={`msg ${m.who}`}><div className="bubble">{m.text}</div>
              {m.choices && i === s.thread.length - 1 && <div className="choices">{m.choices.map((c) => <button key={c} className="chip acc" onClick={() => say(c)}>{c}</button>)}</div>}</div>))}</div>
          <div className="sugg">{sugg.map((x) => <button key={x} className="chip" onClick={() => say(x)}>{s.headphones && <Mic />}{x}</button>)}</div>
        </div>)}
      <div className="presence"><div className="pbar" onClick={() => !s.sheet && os.set({ sheet: true })}>
        <span className={`orb ${s.mode}`}><i /><i /><i /><i /><i /></span>
        <div className="pmid">
          {typing ? <div className="ptext live">{text}<span className="caret" /></div>
            : <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && say(text)} onFocus={() => os.set({ sheet: true })}
                placeholder={s.headphones ? 'Listening. Just talk, or type' : 'Talk or type to Halden'} />}
          <div className="seeing"><span className="faint">Seeing</span> {seeing()}{s.mode === 'thinking' && <span className="faint"> · thinking</span>}{!s.sheet && last?.who === 'halden' && <span className="lastline"> · {last.text}</span>}</div>
        </div>
        <button className={`pbtn ${s.headphones ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); putOnHeadphones(!s.headphones); }} title="Headphones"><Headphones on={s.headphones} /></button>
        <button className="pbtn" onClick={(e) => { e.stopPropagation(); if (!s.headphones) toast({ title: 'Put your headphones on to talk', body: 'Listening policy: with headphones. Change it in Settings.' }); }}><Mic /></button>
      </div></div>
    </>
  );
}
