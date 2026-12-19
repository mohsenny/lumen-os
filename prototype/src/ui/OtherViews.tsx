import { Check, Crest } from './icons';
import { pub } from '../base';

export function RenderView() {
  return (
    <div className="rv">
      <div className="rv-stage">
        <div className="box3d"><i className="f1" /><i className="f2" /><i className="f3" /><i className="f4" /><i className="f5" /><i className="f6" /></div>
        <div className="rv-shadow" />
      </div>
      <div className="rv-todo"><span className="bucket" /></div>
      <div className="rv-foot"><span>Packaging box, white background</span><span className="rv-bar"><i /></span><span>62%</span></div>
    </div>
  );
}

export function PhotosView() {
  return (
    <div className="ph">
      <div className="ph-grid">
        {[1, 2, 3, 4, 5, 6].map((i) => <img key={i} className="ph-img" src={pub(`assets/beach-${i}.jpg`)} alt="" />)}
      </div>
      <div className="ph-foot"><span className="ok"><Check s={12} /></span>Sent to Sara, 6 photos</div>
    </div>
  );
}

export function CityPage() {
  return (
    <div className="portal city">
      <div className="pt-top"><Crest s={24} /><div className="pt-brand"><b>City of Neuberg</b><span>Residents' Office</span></div></div>
      <div className="city-body">
        <h2>Certificate of registration</h2>
        <p>For Alex Weber, Lindenallee 14, Neuberg</p>
        <div className="steps">
          <div className="sp done"><span className="dot"><Check s={11} /></span><b>Request sent</b><em>Filled from your Vault</em></div>
          <div className="sp now"><span className="dot" /><b>Office review</b><em>Usually 2 to 3 working days</em></div>
          <div className="sp"><span className="dot" /><b>Delivered to your Vault</b><em>Then added to the application</em></div>
        </div>
      </div>
    </div>
  );
}
