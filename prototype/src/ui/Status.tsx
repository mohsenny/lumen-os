import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Activity, BatteryMedium, Bluetooth, Briefcase, Focus, Headphones, House, Keyboard, LayoutGrid, Mic, Pause, Play, ShieldCheck, SkipBack, SkipForward, Speaker, Sun, Video, Volume2, Wifi } from 'lucide-react';
import type { Scene } from '../scenario';
import { ui, useUi, type Panel } from '../store';
import { BrandPath } from './icons';

const I = { size: 15, strokeWidth: 1.8 } as const;
const open = (p: Panel) => ui.set({ panel: ui.get().panel === p ? null : p });

/* ---------- Music: the pill near the status corner and the card it opens ---------- */
const TRACK = { title: 'Slow Tide', artist: 'Mareld', cover: 'assets/album-weave.jpg', len: 247 };

export function musicState(scene: Scene, off: boolean) {
  if (scene.music === 'off') return 'none' as const;
  if (scene.music === 'call') return 'held' as const; // paused for the call, resumes after
  if (off) return 'paused' as const;
  return scene.say ? ('ducked' as const) : ('playing' as const); // lower while Lumen speaks
}

function Eq({ state }: { state: string }) {
  return <span className={`eq eq-${state}`}>{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${-i * 0.27}s` }} />)}</span>;
}

function useClock(playing: boolean) {
  const [s, setS] = useState(84);
  useEffect(() => { if (!playing) return; const t = setInterval(() => setS((x) => (x + 1) % TRACK.len), 1000); return () => clearInterval(t); }, [playing]);
  return [s, setS] as const;
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function MediaCard({ state }: { state: string }) {
  const [pos, setPos] = useState(0);
  const [s, setS] = useClock(state === 'playing' || state === 'ducked');
  const [out, setOut] = useState<'phones' | 'speaker'>('phones');
  const [vol, setVol] = useState(62);
  useEffect(() => setPos(s), [s]);
  const playing = state === 'playing' || state === 'ducked';
  return (
    <div className="lq panel media" onClick={(e) => e.stopPropagation()}>
      <div className="md-top">
        <img src={TRACK.cover} alt="" />
        <div className="md-t"><b>{TRACK.title}</b><span>{TRACK.artist}</span>
          {state === 'ducked' && <em>Lower while Lumen speaks</em>}
          {state === 'held' && <em>Paused for your call</em>}
        </div>
        <span className="md-src"><BrandPath brand="spotify" size={16} /></span>
      </div>
      <div className="md-scrub" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setS(Math.round(((e.clientX - r.left) / r.width) * TRACK.len)); }}>
        <i style={{ width: `${(pos / TRACK.len) * 100}%` }} />
      </div>
      <div className="md-times"><span>{mmss(pos)}</span><span>-{mmss(TRACK.len - pos)}</span></div>
      <div className="md-ctl">
        <button aria-label="Previous"><SkipBack size={18} fill="currentColor" /></button>
        <button className="md-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => ui.set({ musicOff: playing })}>{playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
        <button aria-label="Next"><SkipForward size={18} fill="currentColor" /></button>
      </div>
      <div className="md-vol"><Volume2 size={14} /><input type="range" min={0} max={100} value={vol} onChange={(e) => setVol(+e.target.value)} style={{ '--v': `${vol}%` } as CSSProperties} /></div>
      <div className="md-out">
        <button className={out === 'phones' ? 'on' : ''} onClick={() => setOut('phones')}><Headphones size={14} />Aurel Buds</button>
        <button className={out === 'speaker' ? 'on' : ''} onClick={() => setOut('speaker')}><Speaker size={14} />Living room</button>
      </div>
      <button className="md-open" onClick={() => ui.set({ app: 'spotify', panel: null })}>Open Spotify</button>
    </div>
  );
}

function MediaPill({ state }: { state: string }) {
  return (
    <button className={`lq mpill mp-${state}`} onClick={(e) => { e.stopPropagation(); open('media'); }} aria-label="Music">
      <img src={TRACK.cover} alt="" />
      <Eq state={state} />
    </button>
  );
}

function CallPill() {
  const [s, setS] = useState(0);
  useEffect(() => { const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="lq mpill call" onClick={(e) => e.stopPropagation()}>
      <span className="call-faces">{['NO', 'JK', 'MI', 'IS'].map((f, i) => <span key={f} className={`cf cf${i}`}>{f}</span>)}</span>
      <BrandPath brand="jitsi" fill="#fff" size={13} />
      <span className="call-t">{mmss(s)}</span>
    </div>
  );
}

/* ---------- Quick controls ---------- */
const MODES = [
  { id: 'focus', label: 'Focus', icon: <Focus {...I} /> }, { id: 'work', label: 'Work', icon: <Briefcase {...I} /> },
  { id: 'home', label: 'Home', icon: <House {...I} /> }, { id: 'private', label: 'Private', icon: <ShieldCheck {...I} /> },
];

function Slider({ icon, init }: { icon: ReactNode; init: number }) {
  const [v, setV] = useState(init);
  return <label className="qc-slider">{icon}<input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} style={{ '--v': `${v}%` } as CSSProperties} /></label>;
}

function Quick({ defaultMode }: { defaultMode: string }) {
  const [mode, setMode] = useState(defaultMode);
  const [wifi, setWifi] = useState('Weber Home');
  const [bt, setBt] = useState(['buds']);
  const tog = (id: string) => setBt((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  return (
    <div className="lq panel quick" onClick={(e) => e.stopPropagation()}>
      <div className="qc-modes">
        {MODES.map((m) => <button key={m.id} className={mode === m.id ? 'on' : ''} onClick={() => setMode(m.id)}>{m.icon}<span>{m.label}</span></button>)}
      </div>
      <Slider icon={<Volume2 {...I} />} init={62} />
      <Slider icon={<Sun {...I} />} init={74} />
      <div className="qc-h"><Bluetooth size={13} />Bluetooth</div>
      <div className="qc-list">
        {[{ id: 'buds', n: 'Aurel Buds', s: 'Lumen listens through these', i: <Headphones {...I} /> }, { id: 'kb', n: 'Keyboard', s: '', i: <Keyboard {...I} /> }, { id: 'spk', n: 'Living room speaker', s: '', i: <Speaker {...I} /> }].map((d) => (
          <button key={d.id} className={bt.includes(d.id) ? 'on' : ''} onClick={() => tog(d.id)}>{d.i}<span><b>{d.n}</b>{bt.includes(d.id) && d.s && <em>{d.s}</em>}</span><i className="qc-dot" /></button>
        ))}
      </div>
      <div className="qc-h"><Wifi size={13} />Wi-Fi</div>
      <div className="qc-list">
        {['Weber Home', 'Weber Home 5G', 'Cafe Lindenhof'].map((n) => (
          <button key={n} className={wifi === n ? 'on' : ''} onClick={() => setWifi(n)}><Wifi {...I} /><span><b>{n}</b></span><i className="qc-dot" /></button>
        ))}
      </div>
      <button className="qc-sys" onClick={() => ui.set({ panel: 'system' })}><Activity {...I} />System<span className="qc-spark"><Spark seed={3} /></span></button>
    </div>
  );
}

export function Spark({ seed = 1 }: { seed?: number }) {
  const pts = Array.from({ length: 12 }, (_, i) => 10 - (Math.sin(i * 0.9 + seed) * 3 + Math.sin(i * 2.1 + seed * 2) * 2 + 5)).map((y, i) => `${i * 4},${y.toFixed(1)}`).join(' ');
  return <svg viewBox="0 0 44 12" width="44" height="12"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

/* ---------- The corner itself ---------- */
export function StatusCorner({ scene }: { scene: Scene }) {
  const panel = useUi((s) => s.panel);
  const off = useUi((s) => s.musicOff);
  const m = musicState(scene, off);
  const listening = scene.presence === 'listening';
  const mode = scene.time < '09:00' || scene.time >= '18:00' ? 'home' : 'work';
  return (
    <>
      <div className="corner" onClick={(e) => e.stopPropagation()}>
        {scene.music === 'call' && <CallPill />}
        {m !== 'none' && <MediaPill state={m} />}
        <button className="lq st-apps" onClick={() => open('apps')} aria-label="Apps"><LayoutGrid size={15} strokeWidth={1.8} /></button>
        <button className={`lq status ${panel === 'quick' ? 'on' : ''}`} onClick={() => open('quick')}>
          <span className={`priv mic ${listening || scene.music === 'call' ? 'live' : ''}`}><Mic size={12} strokeWidth={2} /></span>
          <span className={`priv cam ${scene.music === 'call' ? 'live' : ''}`}><Video size={12} strokeWidth={2} /></span>
          <span className="st-sep" />
          <span className="st-phones"><Headphones size={15} strokeWidth={1.8} /><i /></span>
          <Wifi size={15} strokeWidth={1.8} />
          <BatteryMedium size={17} strokeWidth={1.6} />
          <span className="st-time">{scene.time}</span>
        </button>
      </div>
      {panel === 'quick' && <Quick defaultMode={mode} />}
      {panel === 'media' && m !== 'none' && <MediaCard state={m} />}
    </>
  );
}
