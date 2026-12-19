import { useEffect, useState } from 'react';
import { Fingerprint, ScanFace } from 'lucide-react';
import type { Scene } from '../scenario';
import { stepIndex } from '../scenario';
import { go, next } from '../nav';
import { ui, useUi } from '../store';
import { FingerPad } from './Fingerprint';

const TICKS = Array.from({ length: 72 }, (_, i) => i);

export function Lock({ scene }: { scene: Scene }) {
  const mode = useUi((s) => s.mode);
  const [alt, setAlt] = useState(false);
  const gone = scene.screen !== 'lock';
  useEffect(() => { if (scene.lock === 'pick') setAlt(false); }, [scene.lock]);

  const toWelcome = () => go(stepIndex('welcome'));
  return (
    <div className={`lock ${gone ? 'gone' : ''} st-${scene.lock}`}>
      <div className="lk-time">
        <div className="lk-clock">{scene.time}</div>
        <div className="lk-date">{scene.date}</div>
      </div>

      <div className="lk-users">
        {scene.lock === 'pick' && (
          <div className="lk-pick">
            <button className="lk-user" onClick={() => next()}>
              <img className="av" src="assets/avatars/alex.svg" alt="" /><span className="lk-name">Alex Weber</span>
            </button>
            <button className="lk-user dim" onClick={() => mode === 'free' && next()}>
              <img className="av" src="assets/avatars/sam.svg" alt="" /><span className="lk-name">Sam Lind</span>
            </button>
          </div>
        )}

        {scene.lock !== 'pick' && !alt && (
          <div className={`lk-face ${scene.lock === 'ok' ? 'ok' : ''}`}>
            <div className="face">
              <svg className="ticks" viewBox="0 0 200 200">
                {TICKS.map((i) => {
                  const a = (i / TICKS.length) * Math.PI * 2;
                  return <line key={i} x1={100 + Math.sin(a) * 88} y1={100 - Math.cos(a) * 88} x2={100 + Math.sin(a) * 96} y2={100 - Math.cos(a) * 96} style={{ animationDelay: `${0.4 + (i % 36) * 0.055 + (i >= 36 ? 0.02 : 0)}s` }} />;
                })}
              </svg>
              <img className="av big" src="assets/avatars/alex.svg" alt="" />
              <span className="sweep" />
              <svg className="face-ok" viewBox="0 0 48 48" fill="none"><path d="M15 24.5l6.2 6.2L33.5 18" pathLength={1} /></svg>
            </div>
            <div className="lk-msg">{scene.lock === 'ok' ? 'Welcome back, Alex' : 'Alex Weber'}</div>
            {scene.lock === 'scan' && <button className="lk-alt" onClick={() => { setAlt(true); ui.set({ hold: true }); }} aria-label="Use fingerprint" title="Use fingerprint"><Fingerprint size={20} strokeWidth={1.6} /></button>}
          </div>
        )}

        {scene.lock === 'scan' && alt && (
          <div className="lk-face">
            <FingerPad size={132} onDone={toWelcome} />
            <div className="lk-msg">Alex Weber</div>
            <button className="lk-alt" onClick={() => setAlt(false)} aria-label="Use face" title="Use face"><ScanFace size={20} strokeWidth={1.6} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
