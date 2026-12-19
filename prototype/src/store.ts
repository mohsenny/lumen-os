import { useSyncExternalStore } from 'react';

// Tiny global store. Select primitives or stable references to avoid re-render loops.
export function createStore<T extends object>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<T> | ((s: T) => Partial<T>)) {
      state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

const q = new URLSearchParams(location.search);
export const muted = q.has('mute');
// Recording: the Demo icon and panel are gone from the page. Keys, ?chapter= and autoplay still work.
export const recording = q.has('record');

export type Mode = 'guided' | 'free';
export type ChapterId = 'morning' | 'work' | 'game' | 'citizen' | 'all';
export type Panel = 'quick' | 'system' | 'apps' | 'media' | null;
type Ui = {
  chapter: ChapterId;
  voice: { text: string; pace: number } | null; // what Lumen is saying right now, and how fast
  step: number;
  mode: Mode;
  paused: boolean;
  hidden: boolean;
  focus: string | null | undefined; // undefined: follow the script
  seen: string[];
  hold: boolean; // the person took over a step that would otherwise run by itself
  controls: boolean; // the Demo panel is open
  signedIn: boolean; // the person has passed the sign-in once
  panel: Panel; // a system surface opened from the status corner
  app: string | null; // an app opened in full
  musicOff: boolean; // the person paused the music themselves
  stopped: string[]; // activities stopped from the System view
  held: string[]; // activities paused from the System view
  priv: boolean; // Private: Lumen does not remember, does not listen, and hides private content
  look: string | null; // a shelf file open in quick look
  planOpen: boolean; // the Plan drawer is pinned open
};

// With sound on, the browser only allows speech after a gesture, so playback waits for the first key or click.
const asked = new URLSearchParams(location.search).get('chapter');
const firstChapter: ChapterId = asked === 'morning' || asked === 'work' || asked === 'game' || asked === 'citizen' ? asked : 'all';
export const ui = createStore<Ui>({ chapter: firstChapter, voice: null, step: 0, mode: 'guided', paused: !muted && !recording, hidden: false, focus: undefined, seen: [], hold: false, controls: false, signedIn: false, panel: null, app: null, musicOff: false, stopped: [], held: [], priv: false, planOpen: false, look: null });

export function useUi<U>(pick: (s: Ui) => U): U {
  return useSyncExternalStore(ui.subscribe, () => pick(ui.get()));
}
