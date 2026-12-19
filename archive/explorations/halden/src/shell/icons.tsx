// Brand marks are simplified redraws so people recognise the apps in a mock.
export const Spotify = ({ s = 22 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1ED760" />
    <path d="M6.2 9.3c3.9-1.2 8.5-.8 11.7 1.1M7 12.6c3.2-.9 6.8-.6 9.5 1M7.8 15.6c2.6-.7 5.3-.5 7.4.8" stroke="#000" strokeWidth="1.7" strokeLinecap="round" fill="none" /></svg>
);
export const Chrome = ({ s = 22 }: { s?: number }) => (
  <span className="chrome" style={{ width: s, height: s }}><span /></span>
);
export const YouTube = ({ h = 20 }: { h?: number }) => (
  <svg height={h} viewBox="0 0 90 20"><rect x="0" y="1" width="28" height="18" rx="5" fill="#FF0033" /><path d="M11 6l7 4-7 4z" fill="#fff" />
    <text x="31" y="15.5" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="15" letterSpacing="-0.6">YouTube</text></svg>
);
export const YtMark = ({ s = 16 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 28 20"><rect y="1" width="28" height="18" rx="5" fill="#FF0033" /><path d="M11 6l7 4-7 4z" fill="#fff" /></svg>
);
export const HaldenMark = ({ s = 16 }: { s?: number }) => <i className="hmark" style={{ width: s, height: s }} />;
export const MemoryIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" opacity=".75" /><path d="M3 17.5l9 5 9-5" opacity=".45" /></svg>
);
export const Gear = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7"><circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" strokeLinecap="round" /></svg>
);
export const Headphones = ({ on }: { on: boolean }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={on ? '#a3a4ff' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round">
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="7" rx="1.5" fill={on ? '#a3a4ff' : 'none'} /><rect x="17" y="14" width="4" height="7" rx="1.5" fill={on ? '#a3a4ff' : 'none'} /></svg>
);
export const Mic = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
);
