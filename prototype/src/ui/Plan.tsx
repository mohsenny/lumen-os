import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Hourglass, ListTree, Mic, UserRound } from 'lucide-react';
import { changes, progress, PROPOSALS, type NState, type PItem, type Prop, type Proposal, type Touch } from '../plan';
import { CITIZEN_HUES, sceneAt, stepAt, steps } from '../scenario';
import { go } from '../nav';
import { ui, useUi } from '../store';
import { BRANDS, type Brand } from '../brands';
import { AppIcon, AppMark, Check, LumenOrb, WebMark } from './icons';

const CITY_HUES: [string, string, string] = ['#ff9f6b', '#ff6fa0', '#6ec7ff'];

export function TouchIcon({ t, size = 18 }: { t: Touch; size?: number }) {
  if (t === 'citizen') return <WebMark hues={CITIZEN_HUES} size={size} />;
  if (t === 'city') return <WebMark hues={CITY_HUES} size={size} />;
  if (t === 'tests' || t === 'cube' || t === 'photos') return <AppIcon icon={t} size={size} />;
  return <AppMark brand={t as Brand} size={size} />;
}

// Where each plan item lives: the activity that shows the work, and the shelf file once it is done.
const HOME: Record<string, { act: string; file?: string }> = {
  j45: { act: 'ledgerly' }, jfix: { act: 'ledgerly' }, csv: { act: 'ledgerly', file: 'csv' }, ines: { act: 'mail' }, jreply: { act: 'mail' },
  prep: { act: 'calendar' }, nomad: { act: 'blender', file: 'render' }, photos: { act: 'photos' }, render: { act: 'render', file: 'render' },
  cz: { act: 'citizen' }, city: { act: 'city' },
};

function openItem(it: PItem) {
  const h = HOME[it.id];
  if (!h) return;
  const st = ui.get();
  const here = sceneAt(st.step);
  if (it.s === 'done' && h.file && here.shelf.includes(h.file)) { ui.set({ look: h.file, planOpen: false }); return; }
  if (!here.acts.some((a) => a.id === h.act)) {
    const n = steps().length;
    let at = -1;
    if (st.mode === 'guided') for (let d = 1; d < n && at < 0; d++) for (const i of [st.step + d, st.step - d]) if (at < 0 && i >= 0 && i < n && sceneAt(i).acts.some((a) => a.id === h.act)) at = i;
    // The work is not part of this chapter: open the app it lives in instead.
    if (at < 0) { const app = it.touch.find((t) => t in BRANDS); if (app) ui.set({ app, planOpen: false }); return; }
    go(at);
  }
  ui.set({ focus: h.act, planOpen: false, ...(st.mode === 'guided' ? { paused: true } : {}) });
}

/* ---------- The tree: each item a node on a spine, sub-steps as branches ---------- */
const IH = 30; // item row
const SH = 22; // sub-step row
const GAP = 10;
const LATER = 30;

function Node({ s, sub }: { s: NState; sub?: boolean }) {
  return (
    <span className={`pn ${sub ? 'sub' : ''} n-${s}`}>
      {s === 'done' && <span className="pn-tick" key="t"><Check s={sub ? 7 : 9} /></span>}
      {s === 'doing' && <svg className="pn-arc" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" pathLength={100} /></svg>}
      {s === 'wait' && !sub && <Hourglass size={8} strokeWidth={2.4} />}
    </span>
  );
}

// Done and deferred items fold their branches, unless they just changed.
const folded = (it: PItem, hl: string[]) => (it.s === 'done' || it.s === 'later') && !hl.includes(it.id);

function layout(items: PItem[], hl: string[]) {
  const pos: Record<string, number> = {};
  let y = 0;
  let last = 0;
  const today = items.filter((i) => i.s !== 'later');
  const later = items.filter((i) => i.s === 'later');
  today.forEach((it) => { pos[it.id] = y; last = y; y += IH + (folded(it, hl) ? 0 : it.subs.length * SH) + GAP; });
  const laterY = later.length ? y + 2 : -1;
  if (later.length) y += LATER;
  later.forEach((it) => { pos[it.id] = y; y += IH + (folded(it, hl) ? 0 : it.subs.length * SH) + GAP; });
  return { pos, height: y, spine: last, laterY };
}

export function PlanTree({ items, hl = [], big = false }: { items: PItem[]; hl?: string[]; big?: boolean }) {
  const { pos, height, spine, laterY } = layout(items, hl);
  return (
    <div className={`ptree ${big ? 'big' : ''}`} style={{ height }}>
      <span className="pt-spine" style={{ height: Math.max(spine, 0) }} />
      {laterY >= 0 && <span className="pt-later" style={{ transform: `translateY(${laterY}px)` }}>Later</span>}
      {items.map((it) => {
        const fold = folded(it, hl);
        const h = IH + it.subs.length * SH;
        const done = it.subs.filter((x) => x.s === 'done').length;
        return (
          <div key={it.id} className={`pt-item i-${it.s} ${hl.includes(it.id) ? 'hl' : ''} ${fold ? 'fold' : ''}`} style={{ transform: `translateY(${pos[it.id]}px)` }}>
            <div className="pt-row go" onClick={() => openItem(it)}>
              <Node s={it.s} />
              <span className="pt-t">{it.t}</span>
              {fold && <span className="pt-dots">{it.subs.map((x) => <i key={x.id} className={x.s === 'done' ? 'd' : ''} />)}</span>}
              <span className="pt-touch">{it.touch.map((t) => <TouchIcon key={t} t={t} size={big ? 18 : 15} />)}</span>
              {!fold && it.subs.length > 0 && <span className="pt-count">{done}/{it.subs.length}</span>}
            </div>
            <svg className="pt-branches" width="40" height={h} viewBox={`0 0 40 ${h}`}>
              {it.subs.map((x, i) => {
                const ys = IH + i * SH + SH / 2;
                const from = i === 0 ? IH / 2 + 8 : IH + (i - 1) * SH + SH / 2;
                return <path key={x.id} className={`br b-${x.s} ${hl.includes(x.id) ? 'hl' : ''}`} d={`M11 ${from} V ${ys - 7} Q 11 ${ys} 18 ${ys} H 29`} />;
              })}
            </svg>
            {it.subs.map((x, i) => (
              <div key={x.id} className={`pt-sub go s-${x.s} ${hl.includes(x.id) ? 'hl' : ''}`} style={{ top: IH + i * SH }} onClick={() => openItem(it)}>
                <Node s={x.s} sub />
                <span>{x.t}</span>
                <span className="pt-go"><TouchIcon t={it.touch[0]} size={big ? 16 : 14} /></span>
                {x.s === 'you' && <span className="pt-you"><UserRound size={10} strokeWidth={2.4} /></span>}
                {x.s === 'wait' && <span className="pt-wait"><Hourglass size={10} strokeWidth={2.2} /></span>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Ring({ plan, s = 20 }: { plan: PItem[]; s?: number }) {
  const p = progress(plan);
  const k = p.total ? p.done / p.total : 0;
  return (
    <span className="p-ring" style={{ width: s, height: s }}>
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" className="bg" /><circle cx="12" cy="12" r="10" className="fg" pathLength={1} style={{ strokeDashoffset: 1 - k }} /></svg>
      {p.you && <i className="p-you" />}
    </span>
  );
}

/* ---------- The edge tab and its drawer. It peeks on its own when the plan changes. ---------- */
const PEEK_IN = 480;
const PEEK_HOLD = 2100;
const PEEK_REST = 700;

export function PlanEdge({ plan, date }: { plan: PItem[]; date: string }) {
  const step = useUi((s) => s.step);
  const chap = useUi((s) => s.chapter);
  const pinned = useUi((s) => s.planOpen);
  const app = useUi((s) => s.app);
  const finger = !!stepAt(step).finger;
  const [hover, setHover] = useState(false);
  const [shown, setShown] = useState(plan);
  const [peek, setPeek] = useState(false);
  const [hl, setHl] = useState<string[]>([]);
  const st = useRef({ plan, step, chap, shown: plan, pending: null as PItem[] | null, busy: false, timers: [] as number[], finger, app });
  st.current.finger = finger;
  st.current.app = app;

  const clear = () => { st.current.timers.forEach(clearTimeout); st.current.timers = []; };
  const later = (fn: () => void, ms: number) => { st.current.timers.push(window.setTimeout(fn, ms)); };

  const run = () => {
    const r = st.current;
    if (r.busy || !r.pending || r.finger) return;
    if (r.app) { r.shown = r.pending; r.pending = null; setShown(r.shown); return; }
    r.busy = true;
    setPeek(true);
    later(() => {
      const next = r.pending!;
      setHl(changes(r.shown, next));
      r.shown = next;
      r.pending = null;
      setShown(next);
      later(() => {
        setPeek(false);
        later(() => { setHl([]); r.busy = false; run(); }, PEEK_REST);
      }, PEEK_HOLD);
    }, PEEK_IN);
  };

  useEffect(() => {
    const r = st.current;
    if (plan === r.plan) { r.step = step; r.chap = chap; return; }
    const sequential = chap === r.chap && step === r.step + 1;
    r.plan = plan; r.step = step; r.chap = chap;
    if (!sequential) {
      clear(); r.busy = false; r.pending = null; r.shown = plan;
      setShown(plan); setPeek(false); setHl([]);
      return;
    }
    r.pending = plan;
    run();
  }, [plan, step, chap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!finger) run(); }, [finger]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => clear, []);

  const open = pinned || hover || peek;
  const p = progress(shown);
  return (
    <div className={`plan-edge ${open ? 'open' : ''} ${peek && !pinned && !hover ? 'peek' : ''}`} onClick={(e) => e.stopPropagation()} onMouseLeave={() => setHover(false)}>
      <button className="lq plan-tab" onMouseEnter={() => setHover(true)} onClick={() => ui.set({ planOpen: !pinned })} aria-label="Plan" aria-expanded={open}>
        <Ring plan={shown} />
        <ListTree size={13} strokeWidth={1.9} />
      </button>
      <div className="lq plan-drawer" role="region" aria-label="Plan">
        <div className="pd-head">
          <Ring plan={shown} s={30} />
          <span className="pd-t"><b>Plan</b><span>{date}</span></span>
          <span className="pd-n">{p.done}<em>/{p.total}</em></span>
        </div>
        <div className="pd-body">
          {shown.length === 0 ? <div className="pd-empty"><LumenOrb s={10} />Lumen fills this as the day takes shape</div> : <PlanTree items={shown} hl={hl} />}
        </div>
        <div className="pd-foot"><Mic size={12} strokeWidth={2} />Tell Lumen, the plan follows</div>
      </div>
    </div>
  );
}

/* ---------- Plan as a full app ---------- */
export function PlanApp({ plan, date }: { plan: PItem[]; date: string }) {
  const p = progress(plan);
  const count = (s: NState) => plan.flatMap((i) => i.subs).filter((x) => x.s === s).length;
  return (
    <div className="plan-app">
      <div className="pa-side">
        <div className="cz-eyebrow">{date}</div>
        <div className="pa-title">Plan</div>
        <div className="pa-ring"><Ring plan={plan} s={132} /><span><b>{p.done}</b><em>of {p.total}</em></span></div>
        <div className="pa-legend">
          {([['done', 'Done'], ['doing', 'Lumen is on it'], ['you', 'Needs you'], ['wait', 'Waiting'], ['todo', 'Next']] as [NState, string][]).map(([s, l]) => (
            <span key={s}><Node s={s} sub /><b>{count(s)}</b>{l}</span>
          ))}
        </div>
        <div className="pa-foot"><Mic size={15} strokeWidth={2} />Nobody types here. Tell Lumen, the plan follows.</div>
      </div>
      <div className="pa-main">{plan.length ? <PlanTree items={plan} big /> : <div className="pd-empty"><LumenOrb s={12} />Lumen fills this as the day takes shape</div>}</div>
    </div>
  );
}

export const PlanTile = ({ size = 40 }: { size?: number }) => (
  <span className="btile plan-tile" style={{ width: size, height: size, '--b': '#5d6cf0' } as CSSProperties}><ListTree size={size * 0.52} strokeWidth={1.9} color="#fff" /></span>
);

/* ---------- The proposal card: an ordered plan Lumen suggests ---------- */
const ROW = 52;

export function ProposalCard({ prop }: { prop: Prop | null }) {
  const [last, setLast] = useState(prop);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (prop) { setLast(prop); setOut(false); return; }
    setOut(true);
    const t = setTimeout(() => setLast(null), 900);
    return () => clearTimeout(t);
  }, [prop]);
  if (!last) return null;
  const P: Proposal = PROPOSALS[last.id];
  const order = P.order[last.v];
  const deferred = P.later[last.v];
  const first = P.order[0];
  const laterTop = order.length * ROW + 30;
  const height = order.length * ROW + (deferred.length ? 30 + deferred.length * ROW : 0);
  return (
    <div className={`lq pcard ${out ? 'out' : ''} ${last.go ? 'go' : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className="pc-head">
        <LumenOrb s={12} />
        <span className="pc-h">{P.head}</span>
        {last.v === 1 && <span className="pc-chg" key="c">Changed</span>}
      </div>
      <div className="pc-rows" style={{ height }}>
        {deferred.length > 0 && <span className="pc-later" style={{ top: order.length * ROW + 6 }}>Later</span>}
        {P.steps.map((s) => {
          const i = order.indexOf(s.id);
          const j = deferred.indexOf(s.id);
          if (i < 0 && j < 0) return null;
          const top = i >= 0 ? i * ROW : laterTop + j * ROW;
          const moved = last.v === 1 && (i !== first.indexOf(s.id));
          return (
            <div key={s.id} className={`pc-row ${j >= 0 ? 'later' : ''} ${moved ? 'moved' : ''} ${last.go && i === 0 ? 'now' : ''}`} style={{ transform: `translateY(${top}px)` }}>
              <span className="pc-n"><span key={i}>{i >= 0 ? i + 1 : ''}</span></span>
              <span className="pc-t">{s.t}</span>
              <span className="pc-touch">{s.touch.map((t) => <TouchIcon key={t} t={t} size={18} />)}</span>
              <span className="pc-need">
                {s.you && <span className="pc-you"><UserRound size={11} strokeWidth={2.4} /></span>}
                {s.wait && <span className="pc-wait"><Hourglass size={11} strokeWidth={2.2} /></span>}
              </span>
            </div>
          );
        })}
      </div>
      <div className="pc-foot">
        <span className="pc-leg"><span className="pc-you"><UserRound size={10} strokeWidth={2.4} /></span>Needs you</span>
        {P.steps.some((s) => s.wait) && <span className="pc-leg"><span className="pc-wait"><Hourglass size={10} strokeWidth={2.2} /></span>Waits</span>}
        <span className="pc-say"><Mic size={12} strokeWidth={2} />{last.go ? 'Starting' : 'Say yes, or change it'}</span>
      </div>
    </div>
  );
}
