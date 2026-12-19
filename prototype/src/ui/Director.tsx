import { CHAPTERS, MARKS, steps } from '../scenario';
import { ui, useUi } from '../store';
import { chapter, go } from '../nav';

// One small dot in the corner. It opens the controls; playing closes them again at once.
export function Director() {
  const step = useUi((s) => s.step);
  const mode = useUi((s) => s.mode);
  const paused = useUi((s) => s.paused);
  const hidden = useUi((s) => s.hidden);
  const chap = useUi((s) => s.chapter);
  const open = useUi((s) => s.controls);
  const list = steps();
  const play = () => ui.set({ paused: false, mode: 'guided', controls: false });
  const playing = mode === 'guided' && !paused;
  return (
    <div className={`dir2 ${hidden ? 'hide' : ''} ${open ? 'on' : ''}`} onClick={(e) => e.stopPropagation()} title="H hides, Space pauses, arrows step, 1 to 5 pick a chapter">
      {open && (
        <div className="lq dpanel">
          <div className="dchaps">
            {CHAPTERS.map((c) => (
              <button key={c.id} className={c.id === chap ? 'on' : ''} onClick={() => { chapter(c.id); if (ui.get().mode === 'guided') ui.set({ controls: false }); }}>
                <span>{c.label}</span><kbd>{c.key}</kbd>
              </button>
            ))}
          </div>
          <div className="drow">
            <div className="seg">
              <button className={mode === 'guided' ? 'on' : ''} onClick={() => ui.set({ mode: 'guided' })}>Guided</button>
              <button className={mode === 'free' ? 'on' : ''} onClick={() => ui.set({ mode: 'free' })}>Free</button>
            </div>
            <button className="dbtn" onClick={() => go(step - 1)} aria-label="Back"><svg viewBox="0 0 16 16"><path d="M10 3.5L5.5 8l4.5 4.5" /></svg></button>
            <button className="dbtn big" onClick={() => (playing ? ui.set({ paused: true }) : play())} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <svg viewBox="0 0 16 16"><path d="M5.5 3.5v9M10.5 3.5v9" /></svg> : <svg viewBox="0 0 16 16"><path d="M5.5 3.5v9l7-4.5z" className="fill" /></svg>}
            </button>
            <button className="dbtn" onClick={() => go(step + 1)} aria-label="Next"><svg viewBox="0 0 16 16"><path d="M6 3.5L10.5 8 6 12.5" /></svg></button>
            <button className="dbtn" onClick={() => go(0)} aria-label="Restart"><svg viewBox="0 0 16 16"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 3v2.5H6" /></svg></button>
          </div>
          <div className="dtrack" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); go(Math.round(((e.clientX - r.left) / r.width) * (list.length - 1))); }}>
            <i className="fill" style={{ width: `${(step / (list.length - 1)) * 100}%` }} />
            {chap === 'all' && MARKS.map((m) => <b key={m} style={{ left: `${(m / (list.length - 1)) * 100}%` }} />)}
          </div>
        </div>
      )}
      <button className="dknob" onClick={() => ui.set({ controls: !open })} aria-label="Controls"><i /></button>
    </div>
  );
}
