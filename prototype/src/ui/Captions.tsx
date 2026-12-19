import { useEffect, useState } from 'react';
import { USER, WORD_MS, stepAt } from '../scenario';
import { useUi } from '../store';
import { LumenOrb } from './icons';

// Lumen's caption follows the voice word by word once the voice starts.
export function Captions({ hear, say, step }: { hear: string | null; say: string | null; step: number }) {
  const voice = useUi((s) => s.voice);
  const [late, setLate] = useState(false);
  useEffect(() => {
    setLate(false);
    const t = setTimeout(() => setLate(true), 1800); // a voice that never starts must not hide the words
    return () => clearTimeout(t);
  }, [say, step]);
  const pending = !!say && stepAt(step).say === say && voice?.text !== say && !late;
  const pace = voice?.text === say ? voice.pace : 0;
  return (
    <div className="caps">
      {hear && (
        <div className="cap you" key={'h' + hear}>
          <span className="who">{USER}</span>
          <span className="txt">{hear.split(' ').map((w, i) => <span key={i} className="w" style={{ animationDelay: `${i * WORD_MS}ms` }}>{w} </span>)}</span>
        </div>
      )}
      {say && !pending && (
        <div className="cap lumen" key={'s' + say}>
          <LumenOrb s={10} />
          <span className="txt">{say.split(' ').map((w, i) => <span key={i} className="w" style={{ animationDelay: `${i * pace}ms` }}>{w} </span>)}</span>
        </div>
      )}
    </div>
  );
}
