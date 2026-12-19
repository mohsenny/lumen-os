import { useEffect, useRef, useState } from 'react';

const ARCS = [
  'M9 17.5C11.6 12.4 17.4 9 24 9s12.4 3.4 15 8.5',
  'M11 27c.8-7.8 6.4-13.6 13-13.6S36.2 19.2 37 27',
  'M15.5 36c.7-2.2 1-4.6 1-7.2 0-4.6 3.4-8.3 7.5-8.3s7.5 3.7 7.5 8.3c0 3.3-.4 6.6-1.3 9.6',
  'M24 28.6c0 5.2-1 9.9-3 13.8',
  'M20.2 40.4c1.2-3 1.8-6.4 1.8-10',
  'M34.6 34.6c0 2.6-.3 5-.9 7.2',
  'M7.6 24c.3-1.5.8-3 1.4-4.3',
  'M27.6 30.5c-.3 4.1-1.4 7.8-3.2 11',
];

// Click and hold to give a physical yes. `auto` simulates a finger for the guided playthrough.
export function FingerPad({ size = 68, auto = false, done = false, onDone }: { size?: number; auto?: boolean; done?: boolean; onDone: () => void }) {
  const [p, setP] = useState(0);
  const holding = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const fired = useRef(false);

  const loop = (t: number) => {
    const dt = last.current ? t - last.current : 16;
    last.current = t;
    setP((v) => {
      const nv = holding.current ? Math.min(1, v + dt / 1050) : Math.max(0, v - dt / 380);
      if (nv >= 1 && !fired.current) { fired.current = true; holding.current = false; setTimeout(onDone, 0); }
      if ((nv > 0 && nv < 1) || holding.current) raf.current = requestAnimationFrame(loop);
      return nv;
    });
  };
  const start = () => {
    if (done || fired.current) return;
    holding.current = true;
    last.current = 0;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(loop);
  };
  const stop = () => { holding.current = false; };

  useEffect(() => {
    if (!auto) return;
    const a = setTimeout(start, 1700);
    return () => clearTimeout(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const shown = done ? 1 : p;
  return (
    <button
      className={`fp ${done ? 'ok' : ''} ${p > 0 && !done ? 'hold' : ''}`}
      style={{ width: size, height: size }}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop}
      aria-label="Hold to confirm"
    >
      <span className="fp-glow" style={{ opacity: shown }} />
      <svg className="fp-ring" viewBox="0 0 68 68"><circle cx="34" cy="34" r="32" pathLength={1} style={{ strokeDashoffset: 1 - shown }} /></svg>
      <svg className="fp-print" viewBox="0 0 48 48" fill="none" strokeLinecap="round">
        {ARCS.map((d) => <path key={d} d={d} className="base" />)}
        {ARCS.map((d) => <path key={'f' + d} d={d} className="fill" pathLength={1} style={{ strokeDashoffset: 1 - shown }} />)}
      </svg>
      <svg className="fp-check" viewBox="0 0 48 48" fill="none"><path d="M15 24.5l6.2 6.2L33.5 18" pathLength={1} /></svg>
      <span className="fp-burst" />
    </button>
  );
}
