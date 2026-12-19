import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { pub } from '../base';
import { wallpaper } from '../wallpapers';

type Layer = { key: number; id: string };

export function Wallpaper({ locked }: { locked: boolean }) {
  const id = useSyncExternalStore(wallpaper.subscribe, () => wallpaper.get().id);
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, id }]);
  const n = useRef(0);

  useEffect(() => {
    setLayers((l) => (l[l.length - 1].id === id ? l : [...l, { key: ++n.current, id }]));
  }, [id]);
  useEffect(() => {
    if (layers.length < 2) return;
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 1400);
    return () => clearTimeout(t);
  }, [layers]);

  return (
    <div className={`wall ${locked ? 'locked' : ''}`}>
      {layers.map((l, i) => (
        <div key={l.key} className={`wp-layer ${i > 0 ? 'wp-in' : ''}`}>
          <div className="wp-stage" style={{ backgroundImage: `url(${pub(`wallpapers/${l.id}.webp`)})` }}>
          </div>
        </div>
      ))}
      <div className="wp-scrim" />
      <div className="grain" />
      <div className="veil" />
    </div>
  );
}
