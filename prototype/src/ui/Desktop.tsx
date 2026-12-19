import type { Scene } from '../scenario';
import { next } from '../nav';
import { stepAt } from '../scenario';
import { ui, useUi } from '../store';
import { ActivityBar } from './ActivityBar';
import { Presence } from './Presence';
import { Captions } from './Captions';
import { Previews } from './Previews';
import { StatusCorner } from './Status';
import { SystemView } from './SystemView';
import { AppsSheet, FullApp } from './Apps';
import { OpenStrip, Shelf, TimelyCard } from './Edges';

export function Desktop({ scene }: { scene: Scene }) {
  const step = useUi((s) => s.step);
  const mode = useUi((s) => s.mode);
  const override = useUi((s) => s.focus);
  const focus = override !== undefined ? override : scene.focus;
  const panel = useUi((s) => s.panel);
  const app = useUi((s) => s.app);
  const stopped = useUi((s) => s.stopped);
  const live = stopped.length ? { ...scene, acts: scene.acts.filter((a) => !stopped.includes(a.id)) } : scene;
  const onBackground = () => {
    if (panel) { ui.set({ panel: null }); return; }
    if (mode === 'free' && !stepAt(step).finger) next();
  };
  return (
    <div className="desk" onClick={onBackground}>
      <ActivityBar acts={live.acts} focus={focus} />
      <StatusCorner scene={scene} />
      <TimelyCard id={scene.card} />
      {scene.shelf.length > 0 && <Shelf items={scene.shelf} />}
      <OpenStrip using={scene.using} />
      <Previews scene={live} focus={focus} />
      <Captions hear={scene.hear} say={scene.say} step={step} />
      <Presence state={scene.presence} attention={scene.attention} phrase={scene.phrase} />
      {panel === 'system' && <SystemView scene={live} />}
      {panel === 'apps' && <AppsSheet />}
      {app && <div className="full-wrap" onClick={(e) => { e.stopPropagation(); ui.set({ app: null }); }}><FullApp id={app} scene={scene} /></div>}
    </div>
  );
}
