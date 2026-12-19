import { useEffect, useRef } from 'react';
import { CHAPTERS, sceneAt, stepAt } from './scenario';
import { ui, useUi } from './store';
import { chime, hush, speak } from './speech';
import { mark } from './record';
import { chapter, go, next } from './nav';
import { Wallpaper } from './ui/Wallpaper';
import { Lock } from './ui/Lock';
import { Desktop } from './ui/Desktop';
import { Director } from './ui/Director';
import { OpenStrip } from './ui/Edges';


function useRunner() {
  const step = useUi((s) => s.step);
  const mode = useUi((s) => s.mode);
  const paused = useUi((s) => s.paused);
  const hold = useUi((s) => s.hold);
  const chap = useUi((s) => s.chapter);
  const spoken = useRef(true);

  useEffect(() => {
    const st = stepAt(step);
    spoken.current = !st.say;
    if (st.dur < 0) mark('end', st.id);
    let live = true;
    if (st.chime) chime();
    if (st.say) {
      const text = st.say;
      const t = setTimeout(() => speak(
        text,
        (pace) => { if (live) ui.set({ voice: { text, pace } }); },
        () => { if (live) spoken.current = true; },
      ), st.chime ? 500 : 250);
      return () => { live = false; clearTimeout(t); hush(); };
    }
    return () => { live = false; };
  }, [step, chap]);

  useEffect(() => {
    const st = stepAt(step);
    const runs = st.auto || (mode === 'guided' && !paused);
    if (!runs || hold || st.dur < 0 || st.finger) return;
    let poll = 0;
    const started = Date.now();
    const t = setTimeout(function tick() {
      if (spoken.current || Date.now() - started > st.dur + 9000) next();
      else poll = window.setTimeout(tick, 150);
    }, st.dur);
    return () => { clearTimeout(t); clearTimeout(poll); };
  }, [step, mode, paused, hold, chap]);
}

function useKeys() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const s = ui.get();
      if (e.key === 'h' || e.key === 'H') ui.set({ hidden: !s.hidden });
      else if (e.key === ' ') { e.preventDefault(); ui.set({ paused: !s.paused, controls: s.paused ? false : s.controls }); }
      else if (e.key === 'p' || e.key === 'P') ui.set({ planOpen: !s.planOpen });
      else if (e.key === 'm' || e.key === 'M') ui.set({ panel: s.panel === 'media' ? null : 'media' });
      else if (e.key === 'ArrowRight') go(s.step + 1);
      else if (e.key === 'ArrowLeft') go(s.step - 1);
      else if (e.key === 'Escape') { if (s.look) ui.set({ look: null }); else if (s.app || s.panel || s.controls || s.planOpen) ui.set({ app: null, panel: null, controls: false, planOpen: false }); else ui.set({ focus: null }); }
      else {
        const c = CHAPTERS.find((x) => x.key === e.key);
        if (c) chapter(c.id);
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);
}

function useIdleCursor() {
  useEffect(() => {
    let t = 0;
    const move = () => {
      document.body.classList.remove('idle');
      clearTimeout(t);
      t = window.setTimeout(() => document.body.classList.add('idle'), 2200);
    };
    window.addEventListener('pointermove', move);
    move();
    return () => { window.removeEventListener('pointermove', move); clearTimeout(t); };
  }, []);
}

export function App() {
  const step = useUi((s) => s.step);
  const chap = useUi((s) => s.chapter);
  const scene = sceneAt(step, chap);
  useEffect(() => { if (scene.screen === 'desktop') ui.set({ signedIn: true }); }, [scene.screen]);
  useRunner();
  useKeys();
  useIdleCursor();
  return (
    <>
      <Wallpaper locked={scene.screen === 'lock'} />
      <Lock scene={scene} />
      {scene.screen === 'desktop' && <Desktop scene={scene} />}
      <OpenStrip using={scene.screen === 'desktop' ? scene.using : []} />
      <Director />
    </>
  );
}
