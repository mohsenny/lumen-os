import type { CSSProperties } from 'react';
import type { PState } from '../scenario';

const LABEL: Record<PState, string> = { resting: 'Resting', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking', working: 'Working', driving: 'You are driving' };
const BARS = Array.from({ length: 17 }, (_, i) => i);

export function Presence({ state, attention, phrase }: { state: PState; attention: string; phrase: string }) {
  return (
    <>
      <div className={`edge ps-${state}`} />
      <div className={`presence ps-${state}`}>
        <div className="pv-bars">{BARS.map((i) => <i key={i} style={{ animationDelay: `${(i * 0.083) % 0.9}s`, '--i': i } as CSSProperties} />)}</div>
        <div className="pr-text">
          {phrase ? <span className="pr-att" key={phrase}>{phrase}</span> : <>
            <span className="pr-state">{LABEL[state]}</span>
            {attention && <><i className="pr-sep" /><span className="pr-att" key={attention}>{attention}</span></>}
          </>}
        </div>
      </div>
    </>
  );
}
