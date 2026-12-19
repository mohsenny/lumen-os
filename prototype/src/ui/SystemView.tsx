import { useEffect, useState } from 'react';
import { Pause, Play, Square, X } from 'lucide-react';
import type { Act, Scene } from '../scenario';
import { ui, useUi } from '../store';
import type { Brand } from '../brands';
import { BrandPath } from './icons';
import { ActMark } from './ActivityBar';

// What each activity runs on, how heavy it is, and what its AI calls cost today. Invented numbers.
type Load = { engines: (Brand | string)[]; cpu: number; mem: number; gpu: number; req: number; cost: number; ram: string };
const LOAD: Record<string, Load> = {
  mail: { engines: ['gmail', 'Lumen model'], cpu: 4, mem: 18, gpu: 0, req: 64, cost: 0.21, ram: '310 MB' },
  calendar: { engines: ['gcal'], cpu: 2, mem: 9, gpu: 0, req: 6, cost: 0.03, ram: '120 MB' },
  ledgerly: { engines: ['vscode', 'Node 22', 'Lumen model'], cpu: 38, mem: 46, gpu: 4, req: 212, cost: 1.84, ram: '2.1 GB' },
  tests: { engines: ['Vitest'], cpu: 52, mem: 22, gpu: 0, req: 9, cost: 0.06, ram: '640 MB' },
  ci: { engines: ['gitlab'], cpu: 3, mem: 6, gpu: 0, req: 4, cost: 0.02, ram: '80 MB' },
  render: { engines: ['blender', 'Cycles'], cpu: 24, mem: 38, gpu: 88, req: 3, cost: 0.02, ram: '3.4 GB' },
  photos: { engines: ['Photos'], cpu: 1, mem: 5, gpu: 0, req: 2, cost: 0.01, ram: '90 MB' },
  chars: { engines: ['blender'], cpu: 2, mem: 30, gpu: 3, req: 41, cost: 0.38, ram: '1.8 GB' },
  blender: { engines: ['blender', 'Cycles', 'Lumen model'], cpu: 31, mem: 44, gpu: 92, req: 27, cost: 0.29, ram: '4.2 GB' },
  citizen: { engines: ['chrome', 'Vault'], cpu: 12, mem: 20, gpu: 2, req: 58, cost: 0.47, ram: '820 MB' },
  city: { engines: ['chrome', 'Vault'], cpu: 6, mem: 12, gpu: 1, req: 14, cost: 0.11, ram: '410 MB' },
};
const NAME: Record<string, string> = {
  mail: 'Mail', calendar: 'Calendar', ledgerly: 'Ledgerly', tests: 'Tests', ci: 'Pipeline !48', render: 'Packaging render', photos: 'Photos for Sara',
  chars: 'Character models', blender: 'Nomad restyle', citizen: 'Citizenship', city: 'Registration certificate',
};
const FALLBACK: Load = { engines: ['Lumen model'], cpu: 5, mem: 10, gpu: 0, req: 10, cost: 0.05, ram: '200 MB' };
const BRANDS = new Set(['gmail', 'gcal', 'vscode', 'gitlab', 'blender', 'chrome', 'spotify', 'godot', 'teams', 'jitsi', 'firefox']);

function useSeries(base: number, on: boolean, n = 40) {
  const [s, setS] = useState(() => Array.from({ length: n }, (_, i) => base * (0.75 + 0.25 * Math.sin(i * 0.7 + base))));
  useEffect(() => {
    const t = setInterval(() => setS((x) => {
      const last = x[x.length - 1];
      const target = on ? base : 0.5;
      const v = Math.max(0, Math.min(100, last + (target - last) * 0.25 + (on ? (Math.random() - 0.5) * base * 0.35 : 0)));
      return [...x.slice(1), v];
    }), 450);
    return () => clearInterval(t);
  }, [base, on]);
  return s;
}

function Spark({ base, on, label }: { base: number; on: boolean; label: string }) {
  const s = useSeries(base, on);
  const w = 132; const h = 34;
  const pts = s.map((v, i) => [(i / (s.length - 1)) * w, h - 2 - (v / 100) * (h - 4)]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const now = s[s.length - 1];
  return (
    <div className="sy-spark">
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        <polygon points={`0,${h} ${line} ${w},${h}`} className="area" />
        <polyline points={line} className="ln" />
        <circle cx={w} cy={pts[pts.length - 1][1]} r="2.2" className="dot" />
      </svg>
      <span className="sy-k">{label}</span><span className="sy-v">{Math.round(now)}%</span>
    </div>
  );
}

function Row({ a }: { a: Act }) {
  const held = useUi((s) => s.held.includes(a.id));
  const L = LOAD[a.id] ?? FALLBACK;
  const on = !held && a.state !== 'done';
  const toggle = () => { const s = ui.get(); ui.set({ held: held ? s.held.filter((x) => x !== a.id) : [...s.held, a.id] }); };
  const stop = () => { const s = ui.get(); ui.set({ stopped: [...s.stopped, a.id] }); };
  return (
    <div className={`sy-row ${on ? '' : 'idle'}`}>
      <div className="sy-who">
        <ActMark a={a} />
        <div className="sy-name"><b>{NAME[a.id] ?? a.id}</b>
          <span className="sy-eng">{L.engines.map((e) => BRANDS.has(e) ? <span key={e} className="sy-b"><BrandPath brand={e as Brand} fill="currentColor" size={11} /></span> : <span key={e} className="sy-e">{e}</span>)}</span>
        </div>
      </div>
      <Spark base={L.cpu} on={on} label="CPU" />
      <Spark base={L.mem} on={on || a.state === 'done'} label={L.ram} />
      <Spark base={L.gpu} on={on} label="GPU" />
      <div className="sy-ai"><b>{L.req}</b><span>requests</span><b>{L.cost.toFixed(2)}</b><span>EUR</span></div>
      <div className="sy-act">
        <button onClick={toggle} aria-label={held ? 'Resume' : 'Pause'} disabled={a.state === 'done'}>{held ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}</button>
        <button onClick={stop} aria-label="Stop" className="stop"><Square size={12} fill="currentColor" /></button>
      </div>
    </div>
  );
}

export function SystemView({ scene }: { scene: Scene }) {
  const stopped = useUi((s) => s.stopped);
  const acts = scene.acts.filter((a) => !stopped.includes(a.id));
  const total = acts.reduce((n, a) => n + (LOAD[a.id] ?? FALLBACK).cost, 0) + 1.12;
  const req = acts.reduce((n, a) => n + (LOAD[a.id] ?? FALLBACK).req, 0) + 140;
  const budget = 10;
  return (
    <div className="sheet-wrap" onClick={(e) => { e.stopPropagation(); ui.set({ panel: null }); }}>
      <div className="lq sheet system" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-x" onClick={() => ui.set({ panel: null })} aria-label="Close"><X size={16} /></button>
        <div className="sy-head">
          <div className="sy-ring">
            <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" className="bg" /><circle cx="40" cy="40" r="34" className="fg" pathLength={100} style={{ strokeDasharray: `${(total / budget) * 100} 100` }} /></svg>
            <span><b>{total.toFixed(2)}</b><em>of {budget} EUR</em></span>
          </div>
          <div className="sy-sum">
            <div className="sy-h">AI today</div>
            <div className="sy-big">{req} requests</div>
            <div className="sy-sub">{acts.length} activities running on this machine</div>
          </div>
        </div>
        <div className="sy-rows">{acts.map((a) => <Row key={a.id} a={a} />)}</div>
      </div>
    </div>
  );
}
