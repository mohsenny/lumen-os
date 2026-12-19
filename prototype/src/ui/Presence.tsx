import type { CSSProperties } from 'react';
import type { Act, PState } from '../scenario';
import { AppMark } from './icons';
import { DEFAULT_APPS, type Role } from '../defaults';

const LABEL: Record<PState, string> = { resting: 'Resting', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking', working: 'Working', driving: 'You are driving' };
const ROLE: Record<string, Role> = { mail: 'mail', calendar: 'calendar', code: 'code' };
const BARS = Array.from({ length: 17 }, (_, i) => i);

export function Presence({ state, attention, phrase, acts }: { state: PState; attention: string; phrase: string; acts: Act[] }) {
  const reading = state === 'resting' || state === 'listening' ? [] : [...new Set(acts.filter((a) => a.state === 'working' && a.icon && ROLE[a.icon]).map((a) => DEFAULT_APPS[ROLE[a.icon!]]))];
  return (
    <>
      <div className={`edge ps-${state}`} />
      <div className={`presence ps-${state}`}>
        <div className="pv-bars">{BARS.map((i) => <i key={i} style={{ animationDelay: `${(i * 0.083) % 0.9}s`, '--i': i } as CSSProperties} />)}</div>
        {reading.length > 0 && <span className="pr-apps">{reading.map((b) => <AppMark key={b} brand={b} size={20} />)}</span>}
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
