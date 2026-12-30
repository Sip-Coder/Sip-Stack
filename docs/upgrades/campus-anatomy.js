// Rest-space campus face warp toward anatomical thirds, still stylized.
// Identity scales keep Fern square, Jo oval, Leo broad, Pia tapered.
// Eyes, ears and the cranial vault stay on their authored landmarks.
import * as T from 'three';

const {abs,exp,min,max}=Math;
const bell=x=>exp(-x*x);
const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);

function rebuild(V,N,base) {
  const {from,to,width:w}=base;
  const d=3*w, dx=new T.Vector3(), dy=new T.Vector3(), q=new T.Vector3();
  for(let i=from+d;i<to-d;i+=3) {
    const u=(i-from)%d;
    dx.fromArray(V,i+(u===d-3?3-d:3)).sub(q.fromArray(V,i+(u?-3:d-3)));
    dy.fromArray(V,i+d).sub(q.fromArray(V,i-d));
    dx.cross(dy).normalize().toArray(N,i);
  }
}

export function anatomy(m,parts) {
  const {V,N,head,spec,man}=m;
  const {width,length,drop,bridge,nose,bulb,flare,chin,lips,mouth,smile,outline}=spec.identity;
  const end=parts.at(-1).to;
  const square=outline==='square'||outline==='broad'||outline==='angular'?1:.55;
  const oval=outline==='oval'||outline==='heart'||outline==='tapered'?1:.6;
  for(let i=parts[0].from;i<end;i+=3) {
    const z=V[i+2];
    if(z<-1.2) continue;
    const x=V[i]/width, a=abs(x);
    const y=(V[i+1]-head)/(V[i+1]<head?length:1);
    const front=fade(z,.2,4.6);
    const eyeKeep=1-fade(-y,-1.4,.9)*fade(a,1.4,4.6)*fade(y,-.2,2.4);
    const vault=fade(y,3.4,6.2);
    if(vault>.98) continue;
    const live=front*(1-vault)*eyeKeep;

    // Facial thirds: keep the eye line, give the lower third a chin and
    // a mouth that sits nearer one third of the way down from the nose.
    const lower=fade(-y,4.0,6.0)*fade(-y,11.4,8.2);
    V[i+1]-=live*.58*lower*length;

    // Brow ridge as a plane change above the sockets. Leave the lids alone.
    const brow=bell((y-1.55)/.72)*bell((a-2.4)/2.3)*fade(y,.6,1.2);
    V[i+2]+=live*.16*brow;

    // Lips: fuller lower roll, quieter upper, cupid bow, commissure nodes.
    const lipBand=bell((y+6.18)/1.18)*bell(x/(2.15*mouth));
    const upperLip=bell((y+5.42)/.62)*bell(x/(1.85*mouth));
    const lowerLip=bell((y+6.72)/.7)*bell(x/(1.95*mouth));
    const bow=bell((a-.48)/.26)*bell((y+5.08)/.58);
    const corner=bell((a-2.35*mouth)/.72)*bell((y+6.08-smile*.35)/.7);
    const philtrum=bell(x/.42)*bell((y+4.85)/.7);
    V[i+2]+=live*(.36*lips*lowerLip+.20*lips*upperLip+.12*bow-.06*lipBand-.06*philtrum);
    V[i+1]+=live*(.07*bow-.09*smile*corner-.04*lowerLip);
    V[i]*=1+live*(.032*lips*lipBand-.02*corner);

    // Cheeks and nasolabial structure, matching a readable mid-face plane.
    const malar=bell((a-3.9)/1.7)*bell((y+2.7)/1.35);
    const buccal=bell((a-3.55)/1.45)*bell((y+5.15)/1.25);
    const fold=bell((a-2.05*flare+.28*(y+4.4))/.48)*bell((y+5.45)/1.35);
    V[i+2]+=live*(.20*malar-.14*buccal-.18*fold);
    V[i]+=Math.sign(V[i]||1)*live*(.07*malar-.045*buccal);

    // Jaw and chin, keeping square vs oval identity. Mentolabial sulcus
    // sits between the lower lip and the chin pad.
    const jaw=bell((y+8.55)/1.45)*fade(a,1.6,5.4);
    const chinPad=bell(x/2.4)*bell((y+9.35)/1.05);
    const sulcus=bell(x/2.1)*bell((y+7.85)/.55);
    const angle=bell((a-4.4)/1.15)*bell((y+8.2)/1.2);
    V[i]*=1+live*(.048*square*angle-.034*oval*jaw);
    V[i+2]+=live*((.18+.16*chin)*chinPad-.09*jaw-.08*sulcus);
    V[i+1]-=live*.08*chinPad;

    // Nose: bridge plane, tip, alae. Keep each identity's nasal family.
    const ridge=bell(x/1.35)*bell((y+1.35)/2.1);
    const tip=bell(x/(1.16*bulb))*bell((y+3.12+drop)/.82);
    const wing=bell((a-1.42*flare)/.52)*bell((y+3.48+drop)/.7);
    const septum=bell(x/.5)*bell((y+3.95+drop)/.55);
    V[i+2]+=live*(.14*bridge*ridge+.18*nose*tip+.12*wing+.09*septum);
    V[i+1]+=live*(.05*tip-.04*septum);
  }
  rebuild(V,N,parts[0]);
}
