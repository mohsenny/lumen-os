import { useEffect, useRef, useState } from 'react';
import type { Act } from '../scenario';
import { ui, useUi } from '../store';
import { AppIcon, Check, WebMark } from './icons';

export function focusAct(id: string, current: string | null) {
  const s = ui.get();
  ui.set({ focus: current === id ? null : id, seen: s.seen.includes(id) ? s.seen : [...s.seen, id] });
}

export function ActMark({ a }: { a: Act }) {
  if (a.kind === 'web') return <WebMark hues={a.hues!} size={26} still={a.state === 'done'} />;
  return (
    <span className="appwrap">
      <AppIcon icon={a.icon!} size={22} />
      {(a.state === 'working' || a.state === 'live' || a.state === 'warn') && <svg className={`turn t-${a.state}`} viewBox="0 0 36 36"><circle cx="18" cy="18" r="16.5" pathLength={100} /></svg>}
    </span>
  );
}

export function ActivityBar({ acts, focus }: { acts: Act[]; focus: string | null }) {
  const held = useUi((s) => s.held);
  const seen = useUi((s) => s.seen);
  const [hover, setHover] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const known = useRef<Set<string> | null>(null);

  // A new activity says once, briefly, what it is doing. After that the mark speaks for itself.
  useEffect(() => {
    if (!known.current) { known.current = new Set(acts.map((a) => a.id)); return; }
    const fresh = acts.find((a) => !known.current!.has(a.id));
    acts.forEach((a) => known.current!.add(a.id));
    if (!fresh) return;
    const t0 = setTimeout(() => setFlash(fresh.id), 500);
    const t1 = setTimeout(() => setFlash(null), 3400);
    return () => { clearTimeout(t0); clearTimeout(t1); };
  }, [acts]);

  return (
    <div className={`abar lq ${acts.length ? '' : 'empty'}`} onClick={(e) => e.stopPropagation()}>
      {acts.map((a) => {
        const unseen = a.state === 'done' && !seen.includes(a.id);
        return (
          <button
            key={a.id}
            className={`mark k-${a.kind} s-${a.state} ${held.includes(a.id) ? 'held' : ''} ${unseen ? 'unseen' : ''} ${focus === a.id ? 'on' : ''}`}
            onMouseEnter={() => setHover(a.id)} onMouseLeave={() => setHover(null)}
            onClick={() => focusAct(a.id, focus)}
          >
            <ActMark a={a} />
            {a.state === 'needs' && <span className="pulse" />}
            {unseen && <span className="tick"><Check s={8} /></span>}
            <span className={`tip ${hover === a.id || flash === a.id ? 'show' : ''}`}>{a.line}</span>
          </button>
        );
      })}
    </div>
  );
}
