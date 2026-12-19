import { recording } from './store';

// Recording mode stays silent and logs when each sound would start, so the soundtrack can be laid in afterwards.
export function mark(kind: string, id = '') {
  if (recording) console.log(`lumen:${kind} ${id} ${Math.round(performance.now())} ${Date.now()}`);
}
