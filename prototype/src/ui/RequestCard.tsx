import type { Ask } from '../scenario';
import { CITIZEN_HUES } from '../scenario';
import { FingerPad } from './Fingerprint';
import { AppIcon, WebMark } from './icons';

export function RequestCard({ x, y, ask, state, auto, onYes }: { x: number; y: number; ask: Ask; state: 'none' | 'ask' | 'confirmed'; auto: boolean; onYes: () => void }) {
  const ok = state === 'confirmed';
  return (
    <div className={`req ${ok ? 'ok' : ''}`} style={{ left: x, top: y }} onClick={(e) => e.stopPropagation()}>
      <div className="req-head">
        {ask.mark === 'web' ? <WebMark hues={CITIZEN_HUES} size={16} /> : <AppIcon icon="code" size={16} />}
        <span>{ask.head}</span>
      </div>
      <div className="req-q">{ask.q}</div>
      <div className="req-sub">{ask.sub}</div>
      <div className="req-row">
        <FingerPad size={60} auto={auto && !ok} done={ok} onDone={onYes} key={ask.q} />
        <div className="req-hint">
          <span className="a">{ok ? 'Confirmed' : ask.touch}</span>
          <span className="b">{ok ? ask.done : 'Hold your finger on the reader'}</span>
        </div>
        {!ok && <button className="req-no">Not now</button>}
      </div>
    </div>
  );
}
