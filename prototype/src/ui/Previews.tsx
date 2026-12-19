import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import type { Act, Scene } from '../scenario';
import { stepAt } from '../scenario';
import { next } from '../nav';
import { ui, useUi } from '../store';
import { focusAct } from './ActivityBar';
import { Citizenship } from './Citizenship';
import { CityPage, PhotosView, RenderView } from './OtherViews';
import { RequestCard } from './RequestCard';
import { DayView, MailView } from './Morning';
import { CiView, LedgerlyView, TestsView } from './Work';

const Turntables = lazy(() => import('./Game').then((m) => ({ default: m.Turntables })));
const Viewport = lazy(() => import('./Game').then((m) => ({ default: m.Viewport })));

export const W = 1120;
export const H = 680;

function useViewport() {
  const [v, setV] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return v;
}

type Slot = { x: number; y: number; s: number; kind: 'focus' | 'thumb' | 'away' };

function arrange(vw: number, vh: number, acts: Act[], focus: string | null, pair: [string, string] | null) {
  const top = 86;
  const bottom = vh - 196;
  const paired = pair && focus && pair.includes(focus) ? pair : null;
  const thumbs = focus ? acts.filter((a) => a.id !== focus && !paired?.includes(a.id) && a.state !== 'done' && a.state !== 'live') : [];
  const tw = 196;
  const side = thumbs.length ? tw + 56 : 0;
  const availW = vw - 112 - side;
  const availH = bottom - top;
  const s = Math.min(availW / W, availH / H, 1.12);
  const away: Slot = { x: vw / 2 - (W * 0.03) / 2, y: 22, s: 0.03, kind: 'away' };
  const slots: Record<string, Slot> = { __away: away };
  acts.forEach((a) => { slots[a.id] = away; });
  if (paired) {
    const gap = 32;
    const ps = Math.min((availW - gap) / 2 / W, availH / H);
    const x0 = 56 + (availW - (W * ps * 2 + gap)) / 2;
    paired.forEach((id, i) => { slots[id] = { x: x0 + i * (W * ps + gap), y: top + (availH - H * ps) / 2, s: ps, kind: 'focus' }; });
  } else if (focus) slots[focus] = { x: 56 + (availW - W * s) / 2, y: top + (availH - H * s) / 2, s, kind: 'focus' };
  const ts = tw / W;
  const th = H * ts;
  const gap = 18;
  const total = thumbs.length * th + (thumbs.length - 1) * gap;
  thumbs.forEach((a, i) => { slots[a.id] = { x: vw - 40 - tw, y: top + (availH - total) / 2 + i * (th + gap), s: ts, kind: 'thumb' }; });
  return slots;
}

// A preview first appears at the activity bar and grows into its place.
function Preview({ slot, away, onThumb, state, children }: { slot: Slot; away: Slot; onThumb: () => void; state: string; children: ReactNode }) {
  const [born, setBorn] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => requestAnimationFrame(() => setBorn(true))); return () => cancelAnimationFrame(r); }, []);
  const sl = born ? slot : away;
  const r = Math.min(22 / sl.s, 70);
  return (
    <div
      className={`pv pv-${sl.kind}`}
      style={{ transform: `translate(${sl.x}px, ${sl.y}px) scale(${sl.s})`, borderRadius: r }}
      onClick={(e) => { e.stopPropagation(); if (sl.kind === 'thumb') onThumb(); }}
    >
      <div className="pv-in" style={{ width: W, height: H, borderRadius: r }}>{children}</div>
      {sl.kind === 'thumb' && <span className={`pv-dot s-${state}`} style={{ transform: `scale(${1 / sl.s})` }} />}
    </div>
  );
}

function Content({ id, scene, shown }: { id: string; scene: Scene; shown: boolean }) {
  if (id === 'chars') return <Suspense fallback={null}><Turntables shown={shown} /></Suspense>;
  if (id === 'blender') return <Suspense fallback={null}><Viewport shown={shown && scene.game === 'morph'} /></Suspense>;
  if (id === 'citizen') return <Citizenship stage={scene.stage} />;
  if (id === 'city') return <CityPage />;
  if (id === 'render') return <RenderView />;
  if (id === 'calendar') return <DayView />;
  if (id === 'mail') return <MailView stage={scene.mail} />;
  if (id === 'ledgerly') return <LedgerlyView scene={scene} />;
  if (id === 'tests') return <TestsView state={scene.tests} />;
  if (id === 'ci') return <CiView />;
  return <PhotosView />;
}

export function Previews({ scene, focus }: { scene: Scene; focus: string | null }) {
  const vp = useViewport();
  const mode = useUi((s) => s.mode);
  const paused = useUi((s) => s.paused);
  const slots = arrange(vp.w, vp.h, scene.acts, focus, scene.pair);
  const f = focus ? slots[focus] : null;
  const showRequest = focus === scene.ask.act && scene.request !== 'none' && f;
  return (
    <>
      {scene.acts.map((a) => (
        <Preview key={a.id} slot={slots[a.id]} away={slots.__away} onThumb={() => focusAct(a.id, focus)} state={a.state}>
          <Content id={a.id} scene={scene} shown={focus === a.id} />
        </Preview>
      ))}
      {showRequest && (
        <RequestCard
          x={f.x + W * f.s - 28} y={f.y + H * f.s + 34}
          ask={scene.ask}
          state={scene.request}
          auto={mode === 'guided' && !paused}
          onYes={() => { if (stepAt(ui.get().step).finger) next(); }}
        />
      )}
    </>
  );
}
