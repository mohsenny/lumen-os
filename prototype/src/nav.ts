import { SIGNIN_STEPS, steps } from './scenario';
import { ui, type ChapterId } from './store';

export function go(i: number) {
  ui.set({ step: Math.max(0, Math.min(steps().length - 1, i)), focus: undefined, hold: false });
}
export const next = () => go(ui.get().step + 1);

export function chapter(c: ChapterId) {
  const s = ui.get();
  ui.set({ chapter: c, step: s.signedIn ? SIGNIN_STEPS : 0, focus: undefined, hold: false, seen: [], voice: null, paused: s.mode === 'guided' ? false : s.paused });
}
