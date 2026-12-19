import type { CSSProperties, ReactNode } from 'react';

// First pages of invented documents, laid out like real scans and PDFs. Drawn at A4 (210 x 297) and scaled.
export type DocKind = 'passport' | 'permit' | 'birth' | 'payslip' | 'test' | 'language' | 'registration' | 'csv';

const Crest = ({ s = 16, c = '#2b3550' }: { s?: number; c?: string }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 26 30" fill="none"><path d="M13 1.5l10.5 3.6v9.2c0 7-4.6 11.6-10.5 14.2C7.1 25.9 2.5 21.3 2.5 14.3V5.1z" stroke={c} strokeWidth="1.6" /><path d="M8 18l5-8 5 8M10 14.8h6" stroke={c} strokeWidth="1.6" strokeLinecap="round" /></svg>
);
const Stamp = ({ text, c = '#3b54b8', r = -12, x, y }: { text: string; c?: string; r?: number; x: number; y: number }) => (
  <svg className="d-stamp" style={{ left: x, top: y, transform: `rotate(${r}deg)` }} width="46" height="46" viewBox="0 0 46 46">
    <defs><path id={`arc-${text.length}-${x}`} d="M23 23m-16 0a16 16 0 1 1 32 0a16 16 0 1 1 -32 0" /></defs>
    <circle cx="23" cy="23" r="21" fill="none" stroke={c} strokeWidth="1.3" opacity=".75" />
    <circle cx="23" cy="23" r="12" fill="none" stroke={c} strokeWidth=".8" opacity=".7" />
    <text fontSize="4.6" fill={c} opacity=".8" letterSpacing=".6"><textPath href={`#arc-${text.length}-${x}`}>{text}</textPath></text>
    <path d="M18 26l5-8 5 8M20 23h6" stroke={c} strokeWidth="1.1" fill="none" opacity=".8" />
  </svg>
);
const Sign = ({ x, y, w = 44 }: { x: number; y: number; w?: number }) => (
  <svg className="d-sign" style={{ left: x, top: y }} width={w} height="14" viewBox="0 0 44 14"><path d="M1 10c4-7 6-8 7-3s2 5 5-1 4-4 4 1 3 3 6-2 3-4 5 0 4 3 7-1 4-2 4 0" fill="none" stroke="#1f2a60" strokeWidth=".9" strokeLinecap="round" /></svg>
);
const Lines = ({ n, w = [100, 92, 97, 88, 60] }: { n: number; w?: number[] }) => (
  <div className="d-lines">{Array.from({ length: n }, (_, i) => <i key={i} style={{ width: `${w[i % w.length]}%` }} />)}</div>
);
const Field = ({ k, v }: { k: string; v: string }) => <div className="d-f"><span>{k}</span><b>{v}</b></div>;

function Page({ kind }: { kind: DocKind }) {
  switch (kind) {
    case 'passport':
      return (
        <div className="d-scan">
          <div className="d-pass">
            <div className="d-pass-h"><span>PASSPORT</span><span>REPUBLIC OF ARDENIA</span></div>
            <div className="d-pass-b">
              <div className="d-photo"><svg viewBox="0 0 30 36"><circle cx="15" cy="13" r="6.5" fill="#9aa2b4" /><path d="M3 36c1-8 6-12 12-12s11 4 12 12z" fill="#9aa2b4" /></svg></div>
              <div className="d-pass-f">
                <Field k="Surname" v="WEBER" /><Field k="Given names" v="ALEX" />
                <Field k="Nationality" v="ARDENIAN" /><Field k="Date of birth" v="14 MAR 1991" />
                <Field k="Date of expiry" v="02 JUN 2031" /><Field k="Authority" v="ARD-PO 118" />
              </div>
            </div>
            <div className="d-mrz">P&lt;ARDWEBER&lt;&lt;ALEX&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br />X4R7720518ARD9103145M3106028&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;04</div>
          </div>
          <div className="d-pass d-pass-back"><Lines n={6} /><Stamp text="ENTRY  NEUBERG  2019" x={96} y={18} c="#7a3a8c" r={8} /></div>
        </div>
      );
    case 'permit':
      return (
        <div className="d-scan">
          <div className="d-card">
            <div className="d-card-h"><Crest s={9} c="#2f4f6f" /><span>RESIDENCE PERMIT</span><em>NEUBERG</em></div>
            <div className="d-pass-b">
              <div className="d-photo sm"><svg viewBox="0 0 30 36"><circle cx="15" cy="13" r="6.5" fill="#8ea0ae" /><path d="M3 36c1-8 6-12 12-12s11 4 12 12z" fill="#8ea0ae" /></svg></div>
              <div className="d-pass-f"><Field k="Name" v="WEBER, ALEX" /><Field k="Type" v="SETTLEMENT" /><Field k="Valid until" v="30.04.2028" /></div>
            </div>
          </div>
          <div className="d-card d-card-back"><Field k="Remarks" v="Employment permitted" /><Lines n={3} /><div className="d-mrz sm">IRNBG4471093&lt;&lt;&lt;&lt;</div></div>
        </div>
      );
    case 'birth':
      return (
        <div className="d-paper d-frame">
          <div className="d-center"><Crest /><div className="d-h1">Certificate of Birth</div><div className="d-sub">Certified translation from the civil register of Lorvan</div></div>
          <div className="d-grid2"><Field k="Name" v="Alex Weber" /><Field k="Date of birth" v="14 March 1991" /><Field k="Place of birth" v="Lorvan" /><Field k="Register no." v="B 1991 / 0412" /><Field k="Mother" v="Irena Weber" /><Field k="Father" v="Tomas Weber" /></div>
          <Lines n={7} />
          <div className="d-foot"><div><Sign x={0} y={0} /><span>Sworn translator</span></div><div><span>Lorvan, 3 May 2024</span></div></div>
          <Stamp text="CIVIL REGISTER  LORVAN" x={128} y={214} />
        </div>
      );
    case 'payslip':
      return (
        <div className="d-paper">
          <div className="d-row"><div><div className="d-logo">Ledgerly GmbH</div><div className="d-tiny">Hafenstrasse 9, 40210 Neuberg</div></div><div className="d-right"><div className="d-h2">Payslip</div><div className="d-tiny">September 2026</div></div></div>
          <div className="d-grid2 tight"><Field k="Employee" v="Alex Weber" /><Field k="Staff no." v="0418" /><Field k="Tax class" v="I" /><Field k="Pay date" v="30.09.2026" /></div>
          <table className="d-table">
            <thead><tr><th>Item</th><th>Hours</th><th>Amount</th></tr></thead>
            <tbody>
              <tr><td>Base salary</td><td>160</td><td>5,250.00</td></tr><tr><td>Meal allowance</td><td></td><td>120.00</td></tr>
              <tr><td>Income tax</td><td></td><td>-1,012.40</td></tr><tr><td>Health insurance</td><td></td><td>-428.06</td></tr>
              <tr><td>Pension</td><td></td><td>-488.25</td></tr><tr><td>Unemployment</td><td></td><td>-68.25</td></tr>
            </tbody>
            <tfoot><tr><td>Net pay</td><td></td><td>3,373.04</td></tr></tfoot>
          </table>
          <Lines n={3} w={[70, 64, 40]} />
          <div className="d-tiny">Pages 1 of 3. July and August follow.</div>
        </div>
      );
    case 'test':
      return (
        <div className="d-paper">
          <div className="d-center"><Crest /><div className="d-h1">Naturalisation Test</div><div className="d-sub">Federal Office for Migration, result notice</div></div>
          <div className="d-grid2 tight"><Field k="Candidate" v="Alex Weber" /><Field k="Test date" v="11 June 2025" /><Field k="Centre" v="Neuberg 04" /><Field k="Ref." v="NT 25 88310" /></div>
          <div className="d-score"><b>31</b><span>of 33 correct</span><em>Passed</em></div>
          <Lines n={6} />
          <Stamp text="MIGRATION OFFICE" x={142} y={226} c="#2f6b4f" r={-6} />
          <Sign x={24} y={244} />
        </div>
      );
    case 'language':
      return (
        <div className="d-paper d-frame">
          <div className="d-center"><div className="d-logo">Neuberg Language Institute</div><div className="d-h1">Certificate B1</div><div className="d-sub">Common European Framework of Reference</div></div>
          <table className="d-table"><thead><tr><th>Part</th><th>Points</th><th>Result</th></tr></thead>
            <tbody><tr><td>Reading</td><td>22 / 25</td><td>B1</td></tr><tr><td>Listening</td><td>21 / 25</td><td>B1</td></tr><tr><td>Writing</td><td>19 / 25</td><td>B1</td></tr><tr><td>Speaking</td><td>23 / 25</td><td>B1</td></tr></tbody>
          </table>
          <Lines n={4} />
          <Sign x={140} y={250} />
        </div>
      );
    case 'registration':
      return (
        <div className="d-paper">
          <div className="d-row"><div className="d-row"><Crest s={13} /><div><div className="d-logo">City of Neuberg</div><div className="d-tiny">Residents' Office</div></div></div><div className="d-tiny">Issued 2 June 2026</div></div>
          <div className="d-h2">Certificate of registration</div>
          <div className="d-grid2 tight"><Field k="Name" v="Alex Weber" /><Field k="Address" v="Lindenallee 14" /><Field k="Moved in" v="1 April 2019" /><Field k="Status" v="Main residence" /></div>
          <Lines n={9} />
          <Stamp text="CITY OF NEUBERG" x={30} y={220} />
        </div>
      );
    case 'csv':
      return (
        <div className="d-paper d-sheet">
          <table className="d-xl">
            <thead><tr><th /><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead>
            <tbody>
              <tr className="hd"><td>1</td><td>Number</td><td>Client</td><td>Issued</td><td>Amount</td><td>Status</td></tr>
              {[['INV-2291', 'Halvorsen', '2026-12-01', '4,200.00', 'Paid'], ['INV-2292', 'Orbital Ltd', '2026-12-02', '980.00', 'Open'], ['INV-2293', 'Mira Studio', '2026-12-04', '2,150.00', 'Paid'],
                ['INV-2294', 'Kestrel AG', '2026-12-07', '7,600.00', 'Open'], ['INV-2295', 'Northwind', '2026-12-09', '1,320.00', 'Late'], ['INV-2296', 'Tallis & Co', '2026-12-10', '560.00', 'Paid'],
                ['INV-2297', 'Halvorsen', '2026-12-12', '3,050.00', 'Open'], ['INV-2298', 'Brightline', '2026-12-14', '890.00', 'Paid']].map((r, i) => (
                <tr key={i}><td>{i + 2}</td>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
              ))}
              {Array.from({ length: 14 }, (_, i) => <tr key={'e' + i}><td>{i + 10}</td><td /><td /><td /><td /><td /></tr>)}
            </tbody>
          </table>
        </div>
      );
  }
}

export function Doc({ kind, w, style, children }: { kind: DocKind; w: number; style?: CSSProperties; children?: ReactNode }) {
  const k = w / 210;
  return (
    <span className={`doc doc-${kind}`} style={{ width: w, height: 297 * k, ...style }}>
      <span className="doc-in" style={{ transform: `scale(${k})` }}><Page kind={kind} /></span>
      {children}
    </span>
  );
}
