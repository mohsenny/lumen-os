import { createStore } from './store';

export const WALLPAPERS = [
  { id: 'lake-day', name: 'Lake, day' },
  { id: 'lake-evening', name: 'Lake, evening' },
  { id: 'lake-night', name: 'Lake, night' },
  { id: 'dunes-dusk', name: 'Dunes at dusk' },
  { id: 'headland-mist', name: 'Headland in mist' },
  { id: 'forest-clearing', name: 'Forest clearing' },
  { id: 'brofjorden', name: 'Brofjorden' },
  { id: 'great-sand-dunes', name: 'Great Sand Dunes' },
  { id: 'aurora-church', name: 'Aurora' },
  { id: 'fuji-dusk', name: 'Fuji at dusk' },
] as const;

export const DEFAULT_WALLPAPER = 'aurora-church';
const valid = (id: string | null): id is string => !!id && WALLPAPERS.some((w) => w.id === id);
const KEY = 'lumen-wallpaper';
const read = () => {
  const asked = new URLSearchParams(location.search).get('wallpaper');
  if (valid(asked)) return asked;
  try { const s = sessionStorage.getItem(KEY); if (valid(s)) return s; } catch { /* storage blocked */ }
  return DEFAULT_WALLPAPER;
};

export const wallpaper = createStore<{ id: string }>({ id: read() });
export function setWallpaper(id: string) {
  if (!valid(id)) return;
  wallpaper.set({ id });
  try { sessionStorage.setItem(KEY, id); } catch { /* storage blocked */ }
}
