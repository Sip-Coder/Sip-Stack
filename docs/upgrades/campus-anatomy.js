// Rest-space campus face warp toward anatomical thirds, still stylized.
// Identity scales keep Fern square, Jo oval, Leo broad, and Pia tapered.
// Eye openings, lids, lashes, brows and frames move with the eye line.
// Sockets stay on the face plane so the eyes remain open and bright.
import * as T from 'three';

const {abs,exp,min,max,hypot}=Math;
const bell=x=>exp(-x*x);
const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const clamp=(x,a,b)=>min(b,max(a,x));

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

function bounds(V,patch) {
  let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,sx=0,sy=0,n=0;
  for(let i=patch.from;i<patch.to;i+=3) {
    const x=V[i], y=V[i+1];
    minX=min(minX,x); maxX=max(maxX,x);
    minY=min(minY,y); maxY=max(maxY,y);
    sx+=x; sy+=y; n++;
  }
  return {minX,maxX,minY,maxY,cx:sx/n,cy:sy/n,w:maxX-minX,h:maxY-minY};
}

export function anatomy(m,parts) {
  const {V,N,head,spec,man}=m;
  const {width,length,drop,bridge,nose,bulb,flare,chin,lips,mouth,smile,outline}=spec.identity;
  const end=parts.at(-1).to;
  const square=outline==='square'||outline==='broad'||outline==='angular'?1:.55;
  const oval=outline==='oval'||outline==='heart'||outline==='tapered'?1:.6;

  // Landmarks in the rest head frame, before the proportion move.
  let crown=-1e9, chinY=1e9, face=0, eyeY=0, eyesN=0;
  const apertures=(m.eyes||[]).map(([from])=>parts.find(p=>p.from===from)).filter(Boolean);
  for(const patch of apertures) {
    const box=bounds(V,patch);
    eyeY+=box.cy; eyesN++;
  }
  if(eyesN) eyeY/=eyesN;
  for(let i=parts[0].from;i<parts[0].to;i+=3) {
    const x=V[i], y=V[i+1], z=V[i+2];
    if(z<-1.2) continue;
    if(abs(x)<3.2 && z>-1) crown=max(crown,y);
    const fy=(y-head)/(y<head?length:1);
    if(z>3.2 && abs(x)<1.5 && fy<-6) chinY=min(chinY,y);
    if(eyesN && abs(y-eyeY)<1.1 && z>2) face=max(face,abs(x));
  }
  const faceW=face*2;
  const mid=eyesN && crown>chinY ? .5*(crown+chinY) : eyeY;

  // Face breadth moves halfway toward five eye-widths, then the eyes
  // themselves are measured again so spacing can follow the new width.
  let eyeW=0;
  for(const patch of apertures) eyeW+=bounds(V,patch).w;
  if(apertures.length) eyeW/=apertures.length;
  const widthScale=eyeW>1 && faceW>4
    ? clamp(1+.42*((5*eyeW)/faceW-1),.94,1.07)
    : 1;

  for(let i=parts[0].from;i<end;i+=3) {
    const z=V[i+2];
    if(z<-1.2) continue;
    const x=V[i]/width, a=abs(x);
    const y=(V[i+1]-head)/(V[i+1]<head?length:1);
    const front=fade(z,.2,4.6);
    const vault=fade(y,3.6,6.4);
    if(vault>.98) continue;
    const live=front*(1-vault);
    const side=fade(a,1.2,4.8)*(1-vault);

    // Breadth: square and broad faces stay wider than oval and tapered ones.
    V[i]*=1+(widthScale-1)*side*fade(z,-1.4,2.2);

    // A long, gradual change from the nose base to the jaw. Keep the
    // upper lip close to its own rest line. Dropping the whole mouth as
    // far as the chin left a large gap under the nose, especially on Pia.
    const lower=fade(-y,3.1,7.9)*(1-fade(-y,9.4,12.2));
    V[i+1]-=live*.30*lower*length;

    // Brow plane above the openings. The openings themselves move later.
    const brow=bell((y-1.55)/.72)*bell((a-2.4)/2.3)*fade(y,.6,1.2);
    V[i+2]+=live*.18*brow;

    // Lips: fuller lower roll, quieter upper, cupid bow, wider mouth.
    const lipBand=bell((y+6.18)/1.18)*bell(x/(2.15*mouth));
    const upperLip=bell((y+5.42)/.62)*bell(x/(1.85*mouth));
    const lowerLip=bell((y+6.72)/.7)*bell(x/(1.95*mouth));
    const bow=bell((a-.48)/.26)*bell((y+5.08)/.58);
    const corner=bell((a-2.35*mouth)/.72)*bell((y+6.08-smile*.35)/.7);
    const philtrum=bell(x/.42)*bell((y+4.85)/.7);
    V[i+2]+=live*(.22*lips*lowerLip+.13*lips*upperLip+.08*bow-.05*lipBand-.05*philtrum);
    V[i+1]+=live*(.08*bow-.10*smile*corner-.05*lowerLip);
    V[i]*=1+live*(.078*mouth*lipBand-.018*corner);

    // Cheeks and nasolabial structure.
    const malar=bell((a-3.9)/1.7)*bell((y+2.7)/1.35);
    const buccal=bell((a-3.55)/1.45)*bell((y+5.15)/1.25);
    const fold=bell((a-2.05*flare+.28*(y+4.4))/.48)*bell((y+5.45)/1.35);
    V[i+2]+=live*(.115*malar-.048*buccal-.076*fold);
    V[i]+=Math.sign(V[i]||1)*live*(.05*malar-.018*buccal);

    // Jaw and chin. Square outlines keep the angle; oval outlines taper.
    const jaw=bell((y+8.55)/1.45)*fade(a,1.6,5.4);
    const chinPad=bell(x/2.4)*bell((y+9.35)/1.05);
    const sulcus=bell(x/2.1)*bell((y+7.85)/.55);
    const angle=bell((a-4.4)/1.15)*bell((y+8.2)/1.2);
    V[i]*=1+live*(.062*square*angle-.040*oval*jaw);
    V[i+2]+=live*((.17+.13*chin)*chinPad-.10*jaw-.09*sulcus);
    V[i+1]-=live*.14*chinPad;

    // Nose: longer bridge, wider or narrower by the identity flare, readable tip.
    const ridge=bell(x/1.35)*bell((y+1.35)/2.1);
    const tip=bell(x/(1.16*bulb))*bell((y+3.12+drop)/.82);
    const wing=bell((a-1.42*flare)/.52)*bell((y+3.48+drop)/.7);
    const septum=bell(x/.5)*bell((y+3.95+drop)/.55);
    V[i+2]+=live*(.15*bridge*ridge+.10*nose*tip+.11*wing+.08*septum);
    V[i+1]-=live*(.15*tip+.08*septum);
    V[i]+=Math.sign(V[i]||1)*live*.10*(flare-1)*wing;
  }

  // Eye size, spacing and height. Openings stay on the face plane.
  if(apertures.length===2 && faceW>4) {
    const boxes=apertures.map(patch=>bounds(V,patch)).sort((a,b)=>a.cx-b.cx);
    const nowW=.5*(boxes[0].w+boxes[1].w);
    const gap=boxes[1].minX-boxes[0].maxX;
    const targetW=clamp(nowW+.58*(faceW/5-nowW), nowW*.9, nowW*1.16);
    const scale=targetW/nowW;
    const targetGap=targetW;
    const shift=.5*(targetGap-gap)*.72;
    const eyeMid=.5*(boxes[0].cy+boxes[1].cy);
    const rise=clamp((mid-eyeMid)*.4,-.55,.55);
    const placed=boxes.map((box,k)=>({
      cx:box.cx, cy:box.cy,
      ncx:box.cx+(k?shift:-shift),
      ncy:box.cy+rise,
      sx:scale,
      sy:clamp(Math.max(scale,1)*1.1,1.04,1.2),
      rx:max(1.7,box.w*.72),
      ry:max(1.15,box.h*1.35)
    }));
    for(let i=parts[0].from;i<end;i+=3) {
      const x=V[i], y=V[i+1], z=V[i+2];
      if(z<2.2) continue;
      let best=null, bestR=1e9;
      for(const eye of placed) {
        const r=hypot((x-eye.cx)/eye.rx,(y-eye.cy)/eye.ry);
        if(r<bestR){ bestR=r; best=eye; }
      }
      if(!best || bestR>2.35) continue;
      const t=1-fade(bestR,1.02,2.35);
      const nx=best.ncx+(x-best.cx)*best.sx;
      const ny=best.ncy+(y-best.cy)*best.sy;
      V[i]=x+(nx-x)*t;
      V[i+1]=y+(ny-y)*t;
    }
  }

  rebuild(V,N,parts[0]);
}
