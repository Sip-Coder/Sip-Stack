// Close-range membranes. Wing markings are attached to UVs so they follow
// camber and never float away from the cut edge at the top of a stroke.
import * as T from 'three';
import {Shapes,ease} from './garden-shapes.js';

const {sin,cos,PI,exp}=Math;
const tau=2*PI;

function pigment(dragon,night,lemon,front) {
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=384;
  const g=canvas.getContext('2d');
  const black=lemon?'#261e13':'#261d1b';
  function spot(x,y,w,h,c) {
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill();
  }
  g.fillStyle=dragon?'#9ddad1':night?'#eee3c5':black;
  g.fillRect(0,0,768,384);
  if(!dragon&&!night) {
    const color=lemon?'#ffe673':front?'#ed943d':'#dd6626';
    spot(196,199,461,176,color);
    for(let i=0;i<5;i++){
      const w=170-i*22;
      spot(170+86*i,21,w*.173,lemon?w:51,black);
    }
    for(let i=0;i<12;i++){
      const y=20+i*30;
      spot(689+13*sin(i*.51),y,16,9,lemon?'#ffe48c':'#f5e3ba');
    }
    if(!front&&lemon) {
      for(let i=0;i<6;i++) {
        spot(588,78+i*51,46,26,black);
        spot(602,78+i*51,31,17,'#61adc7');
      }
      spot(253,327,71,45,black);spot(253,327,57,37,'#db4c26');
    }
  }
  g.lineCap='round';
  g.strokeStyle=dragon?'#235b60':night?'#816f4d':black;
  const trace=(x,y,a,b,c,d,e,f,width)=>{
    g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(a,b,c,d,e,f);g.stroke();
  };
  trace(0,173,163,148,394,80,769,63,dragon?9:14);
  for(let i=0;i<11;i++) {
    const x=31+i*59;
    trace(x,157-x*.131,x+61,179,x+109,287,x+143,390,dragon?3:9);
    trace(x,160-x*.154,x+12,128,x+53,33,x+74,0,dragon?3:7);
    if(dragon||night)for(let j=0;j<9;j++){
      const y=32+j*41;
      trace(x-31,y,x+5,y+2,x+46,y-5,x+58,y+4,1.7);
    }
  }
  if(dragon)spot(629,25,47,12,'#5a3625');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function membrane(dragon,night,lemon,front) {
  const g=new T.PlaneGeometry(1,1,72,18);
  const {position:p,uv}=g.attributes;
  const length=dragon?.296:night?.116:front?.199:.162;
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),f=uv.getY(i);
    const width=dragon?.053:night?.043:front?.115:.125;
    const edge=.308+.692*sin(PI*u)**.47;
    const sweep=(front?1:-1)*(dragon||night?.026*u+.011*sin(PI*u):-.002*u);
    const tail=lemon&&!front?.083*exp(-(((u-.781)/.038)**2))*(1-f)**2:0;
    const scallop=!dragon&&!front?.005*sin(51*u)*(1-f):0;
    const chord=(f-(front?0:1))*width*edge;
    const z=sweep+chord-tail+scallop;
    const x=length*u-.009*(f-.5)**2*sin(PI*u);
    const y=.009*sin(PI*u)*sin(PI*f)-.006*(1-f)*u;
    p.setXYZ(i,x,y,z);
  }
  g.computeVertexNormals();
  const paint=new T.MeshPhysicalMaterial({
    map:pigment(dragon,night,lemon,front),side:T.DoubleSide,roughness:.44,
    iridescence:dragon?.69:.11,transparent:dragon||night,
    opacity:dragon?.63:night?.59:1,depthWrite:!dragon&&!night
  });
  return {g,paint};
}

export function gardenInsect(root,name) {
  const dragon=name==='Dragonfly',night=name==='Firefly',lemon=name==='Old World swallowtail';
  const figure=new T.Group();root.add(figure);
  figure.scale.setScalar(dragon?.17:night?.072:lemon?.174:.125);
  const coat=dragon?0x1c8d97:night?0x463526:lemon?0x2e2519:0x47352b;
  const stripe=dragon?0x254250:lemon?0xf3ca59:0x977a4b;
  const body=new Shapes(),eyes=new Shapes(),light=new Shapes();
  const scale=dragon?.58:night?.89:.85;
  body.oval(0,0,.025,.043*scale,.039*scale,.05,coat,24,18);
  body.oval(0,.003,.074,.029*scale,.031*scale,.026,coat,24);
  for(let j=0;j<9;j++){
    const d=dragon?.034:.015;
    const r=(dragon?.014:night?.029:.022)*(1-.42*(j/9)**3);
    const z=-d*j-.009;
    const segment=night&&j>=6?light:body;
    segment.oval(0,0,z,r,r*.93,d*.84,segment===light?0xf4dfa3:coat,18);
    segment.oval(0,0,z-d*.38,r*.957,r*.884,d*.38,segment===light?0xf0be57:stripe,18);
  }
  const arms=[],feelers=[];
  const front=membrane(dragon,night,lemon,true);
  const back=!night&&membrane(dragon,night,lemon,false);
  for(const side of [-1,1]){
    const eye=dragon?.022:.017;
    eyes.oval(side*eye,.006,.081,eye,eye*1.097,.019,dragon?0x284f4b:0x201b1a,24,18);
    for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){
      const x=(i+.5*(j&1))*.257,y=j*.228;
      if(x*x+y*y>.78)continue;
      eyes.oval(side*eye+eye*x,.006+eye*1.097*y,.081+.019*Math.sqrt(1-x*x-y*y),
        .0023,.0024,.001,(i+j)%3?dragon?0x446863:0x3b3533:0x65574b,6,4);
    }
    const antenna=new Shapes(),d=dragon?.024:night?.068:.104;
    let old=[0,0,0];
    for(let i=1;i<=12;i++){
      const f=i/12;
      const point=[side*d*(.63*f-.17*sin(PI*f)),d*(.59*f+.33*sin(PI*f)),d*f];
      antenna.rod(old,point,.00174,i===12&&!dragon&&!night?.0043:.00174,coat,7);
      old=point;
    }
    const tip=antenna.draw(figure,'Antenna '+side);
    tip.position.set(.009*side,.017,.083);feelers.push({side,tip});
    for(let k=-1;k<=1;k++){
      const limb=new Shapes(),s=dragon?.82:1;
      const knee=[side*.028*s,-.021,.018*k],ankle=[side*.021*s,-.049,.045*k-.013];
      limb.rod([0,0,0],knee,.0047,.0034,coat);
      limb.rod(knee,ankle,.0032,.0023,coat);
      limb.rod(ankle,[side*.022*s,-.056,.056*k+.001],.0024,.00066,coat);
      const leg=limb.draw(figure,'Tarsus '+side+' '+k);
      leg.position.set(side*.016*scale,-.016*scale,.025+.019*k);
      arms.push({leg,side,k});
    }
    for(const [i,m] of [front,back].entries()){
      if(!m)continue;
      const wing=new T.Mesh(m.g,m.paint);wing.scale.x=side;
      wing.name=(i?'Hindwing ':'Forewing ')+side;
      wing.position.set(side*.012,i?.012:.016,i?(dragon?.006:.018):(dragon?.03:.025));
      figure.add(wing);arms.push({wing,side,k:i});
    }
    if(night){
      const shell=new Shapes();
      shell.oval(0,0,-.067,.024,.009,.099,0x61402a,16,28);
      for(let j=-1;j<=1;j++)shell.rod([.01*j,.008,-.01],[.01*j,.007,-.123],.0017,.001,0xad773c,7);
      const shield=shell.draw(figure,'Elytron '+side);
      shield.position.set(side*.016,.026,.023);arms.push({shield,side});
    }
  }
  body.draw(figure,'Thorax and abdomen');
  eyes.draw(figure,'Compound eyes',{roughness:.23});
  const lantern=night&&light.draw(figure,'Lantern',{emissive:0xffc241});
  const rate=dragon?39:night?53.1:lemon?47.2:25.6;
  return t=>{
    const phase=t*rate+.69*sin(5.1*t);
    const drift=sin((dragon?2.1:1.31)*t);
    const bank=.24*sin(2.22*t-.42);
    figure.rotation.set(-.145+.049*cos(phase-.23),.72*drift+.31,bank,'YXZ');
    figure.position.y=.053*figure.scale.y*(.17*sin(phase-.5)+drift);
    for(const {leg,side,k,shield,wing} of arms) {
      if(leg)leg.rotation.x=.139*sin(t*2.68+side*.1+.71*k)+(dragon?-.196:.269);
      else if(shield)shield.rotation.set(.33,-side*.61,-side*.11);
      else {
        const stroke=phase-(k?(dragon?1.47:.265):0);
        const lift=dragon?.13+.456*sin(stroke):night?.024+.52*sin(stroke):.409+.837*sin(stroke);
        wing.rotation.set(.061*cos(stroke-.27),side*(dragon?.023:.008)*drift,side*lift,'ZXY');
      }
    }
    for(const {side,tip} of feelers)tip.rotation.y=side*.068*cos(2.21*t+side*.72)-bank*.16;
    if(lantern) {
      // Keep the pulse on the actual abdominal segments, not a detached halo.
      lantern.material.emissiveIntensity=.035+1.038*ease(cos(t*2.92-.56),-.21,.94);
    }
  };
}
