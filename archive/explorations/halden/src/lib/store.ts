import { useSyncExternalStore } from 'react';

// Minimal global store. Select primitives or stable references to avoid re-render loops.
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

export function useSelect<T extends object, U>(store: ReturnType<typeof createStore<T>>, pick: (s: T) => U): U {
  return useSyncExternalStore(store.subscribe, () => pick(store.get()));
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
