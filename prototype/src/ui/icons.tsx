import type { CSSProperties, ReactNode } from 'react';
import type { AppKind } from '../scenario';
import { FlaskConical, Images } from 'lucide-react';
import { BRANDS, type Brand } from '../brands';
import { DEFAULT_APPS, type Role } from '../defaults';

export const Check = ({ s = 12 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.3l2.3 2.3 4.7-5" /></svg>
);

export const Lock = ({ s = 12 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><rect x="2.3" y="5.2" width="7.4" height="5.3" rx="1.4" /><path d="M3.9 5.2V3.9a2.1 2.1 0 0 1 4.2 0v1.3" /></svg>
);

export const Mail = ({ s = 12 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"><rect x="1.5" y="2.8" width="9" height="6.6" rx="1.3" /><path d="M1.9 3.4L6 6.4l4.1-3" /></svg>
);

export const Crest = ({ s = 26 }: { s?: number }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 26 30" fill="none"><path d="M13 1.5l10.5 3.6v9.2c0 7-4.6 11.6-10.5 14.2C7.1 25.9 2.5 21.3 2.5 14.3V5.1z" fill="#fff" fillOpacity=".12" stroke="#fff" strokeOpacity=".85" strokeWidth="1.4" /><path d="M8 18l5-8 5 8M10 14.8h6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// Clouds of colour drifting inside a round web mark.
export const WebMark = ({ hues, size = 28, still = false }: { hues: [string, string, string]; size?: number; still?: boolean }) => (
  <span className={`webmark ${still ? 'still' : ''}`} style={{ width: size, height: size, '--h1': hues[0], '--h2': hues[1], '--h3': hues[2] } as CSSProperties}>
    <i /><i /><i />
    <svg viewBox="0 0 28 28" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".8"><circle cx="14" cy="14" r="12.6" /><ellipse cx="14" cy="14" rx="5.6" ry="12.6" /><path d="M1.6 14h24.8M3.8 7.6h20.4M3.8 20.4h20.4" /></svg>
  </span>
);

export const BrandPath = ({ brand, fill, size = '100%' }: { brand: Brand; fill?: string; size?: string | number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill ?? BRANDS[brand].hex} role="img" aria-label={BRANDS[brand].title}><path d={BRANDS[brand].path} /></svg>
);

const LUCIDE = { size: '68%', strokeWidth: 1.8, color: '#fff', absoluteStrokeWidth: false } as const;
const GLYPH: Partial<Record<AppKind, ReactNode>> = {
  cube: <BrandPath brand="blender" fill="#fff" size="66%" />,
  ci: <BrandPath brand="gitlab" fill="#fff" size="62%" />,
  photos: <Images {...LUCIDE} />,
  tests: <FlaskConical {...LUCIDE} />,
};

// Kinds that are a job the person has chosen an app for: they show that app.
const ROLE: Partial<Record<AppKind, Role>> = { mail: 'mail', calendar: 'calendar', code: 'code' };

// The app's own mark in its own colour, on white.
export const AppMark = ({ brand, size = 22 }: { brand: Brand; size?: number }) => (
  <span className="appicon ai-brand" style={{ width: size, height: size }}><BrandPath brand={brand} /></span>
);

export const AppIcon = ({ icon, size = 26 }: { icon: AppKind; size?: number }) => {
  const role = ROLE[icon];
  if (role) return <AppMark brand={DEFAULT_APPS[role]} size={size} />;
  return <span className={`appicon ai-${icon}`} style={{ width: size, height: size }}>{GLYPH[icon]}</span>;
};

// An app tile: the brand mark in white on its own colour, lit from above.
export const BrandTile = ({ brand, size = 40 }: { brand: Brand; size?: number }) => (
  <span className="btile" style={{ width: size, height: size, '--b': BRANDS[brand].hex } as CSSProperties}>
    <BrandPath brand={brand} fill="#fff" size="58%" />
  </span>
);

export const LumenOrb = ({ s = 14 }: { s?: number }) => <span className="orb" style={{ width: s, height: s }} />;
