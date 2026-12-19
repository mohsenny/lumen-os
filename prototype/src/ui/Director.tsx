import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { CHAPTERS, steps } from '../scenario';
import { recording, ui, useUi } from '../store';
import { chapter, go } from '../nav';

// The Demo app panel. It opens from the Open strip; playing closes it at once.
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
  if (!open || hidden || recording) return null;
  return (
    <div className="lq dpanel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Demo">
      <div className="dhead">Demo</div>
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
        <button className="dbtn" onClick={() => go(step - 1)} aria-label="Previous step"><SkipBack size={15} /></button>
        <button className="dbtn big" onClick={() => (playing ? ui.set({ paused: true }) : play())} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button className="dbtn" onClick={() => go(step + 1)} aria-label="Next step"><SkipForward size={15} /></button>
      </div>
      <div className="dscrub" role="group" aria-label="Checkpoints">
        {list.map((s, i) => (
          <button key={s.id + i} className={`${i < step ? 'past' : i === step ? 'now' : ''} ${s.mark ? 'mk' : ''}`} title={s.mark} onClick={() => go(i)} aria-label={`Step ${i + 1}`}><i /></button>
        ))}
      </div>
      <div className="dmarks" role="group" aria-label="Beats">
        {list.map((s, i) => s.mark && (
          <button key={s.id + i} className={i === step ? 'on' : ''} onClick={() => go(i)}>{chap === 'all' ? s.mark : s.mark.replace(/^[^:]+: /, '')}</button>
        ))}
      </div>
    </div>
  );
}
