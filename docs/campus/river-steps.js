import {paintContext,paintedTexture} from './surface-texture.js';
// Ordered downstream. A landing opens a three-metre gap in the quay so
// the stair, its rails and the approach on the bank stay clear.
export const landings=[
  {side: 1,z:-54,name:'Mill Reach'},
  {side:-1,z:-41,name:'Orchard'},
  {side:-1,z: 29,name:'Riverside Stall'},
  {side: 1,z: 38,name:'Terrace'},
  {side:-1,z: 55,name:'South Gate'}
];
export const atLanding=(side,z)=>landings.some(l=>l.side===side&&Math.abs(l.z-z)<1.5);

const {PI,cos,sin}=Math;
const brass=0xe4ad52,iron=0x143c40,stone=0xc9996a,cream=0xf9dca0,oak=0x754327;
const enamels=['#155178','#476129','#913f35','#186759','#632e51'];

// Enamel markers face both the centre of the river and incoming swimmers.
function marker(T,name,index){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=640;
  const c=paintContext(canvas);
  c.fillStyle=enamels[index];c.fillRect(0,0,512,640);
  c.strokeStyle='#ffcf78';c.lineWidth=7;
  c.beginPath();c.roundRect(13,13,486,614,38);c.stroke();
  c.fillStyle='#ffe3a1';
  for(const x of [34,478])for(const y of [34,606]){
    c.beginPath();c.arc(x,y,6,0,2*PI);c.fill();
  }
  c.textAlign='center';c.font='bold 43px Georgia, serif';
  c.fillText('◆   0'+(index+1)+'   ◆',256,67);
  c.fillStyle='#fffbdb';
  for(let i=0;i<4;i++)c.fillRect(113+i*72,272-i*46,73,24+i*46);
  c.lineWidth=23;c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(129,211);c.lineTo(267,115);c.lineTo(198,105);
  c.moveTo(267,115);c.lineTo(252,177);c.stroke();
  c.font='900 138px sans-serif';c.fillText('EXIT',256,446,441);
  c.fillStyle='#ffcf78';c.fillRect(51,484,410,4);
  c.font='bold 56px Georgia, serif';c.fillStyle='#fff2cc';
  c.fillText(name,256,574,437);
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map});
}

export function riverSteps(k){
  const {THREE:T,box,rod,cyl,ball,mesh}=k;
  const light=new T.MeshBasicMaterial({color:0xffe8a6});
  const panel=new T.PlaneGeometry(1.28,1.6);
  const steps=11,depth=3.9/steps;
  for(const [i,{side:s,z,name}] of landings.entries()){
    // The first tread breaks the surface. The final one covers the quay
    // coping at |x|=8.90. Nothing projects into the towpath beyond it.
    const paint=Number('0x'+enamels[i].slice(1));
    const height=t=>-1.55+1.57*t;
    for(let j=0;j<steps;j++){
      const x=s*(5.35+(j+.5)*depth),y=height(j/(steps-1));
      box(x,y-.105,z,depth+.004,.18,2.19,oak);
      box(x,y-.039,z,depth-.008,.078,2.2,j%2?0xbb7740:0xcf8e52);
      box(x-s*(depth/2-.025),y-.01,z,.046,.032,2.2,brass);
      for(const d of [-1,1])cyl(x,y+.004,z+d*.85,.023,.023,.009,iron,6);
    }
    for(const d of [-1,1]){
      const v=z+d*1.074;
      const at=(t,h)=>[s*(5.35+t*3.9),height(t)+h,v];
      rod(at(0,-.23),at(1,-.23),.166,oak,8);
      for(const t of [0,.25,.5,.75,1]){
        const [x,y]=at(t,0);
        cyl(x,y+.353,v,.058,.073,1.25,iron,8);
        for(const h of [.083,.861])cyl(x,y+h,v,.089,.089,.065,brass,8);
        ball(x,y+1.025,v,.084,.093,.084,t===0?light:brass,8);
        if(t===0||t===.5)cyl(x,(y-2.16)/2,v,.12,.14,y+2.16,oak,8);
      }
      for(const h of [.44,.951])rod(at(0,h),at(1,h),h>.5?.052:.031,h>.5?brass:iron,8);
      const u=s*9.13,w=z+d*1.319;
      box(u,-.543,w,.56,2.28,.35,stone);
      box(u,.619,w,.611,.147,.441,cream);
      box(u,.723,w,.54,.087,.37,paint);
      cyl(u,.942,w,.099,.08,.36,light,8);
      for(const h of [.783,1.105])cyl(u,h,w,.146,.13,.06,iron,8);
      cyl(u,1.203,w,.018,.173,.162,brass,8);
      k.beacon?.(u,.94,w,.62);
    }

    // Off-centre marker leaves the climb open even during a jump.
    const x=s*6.89,v=z+1.69,a=-s*2.34,y=.84;
    cyl(x,-1.16,v,.296,.355,2.36,stone,8);
    for(const h of [-1.34,-.18,-.042])cyl(x,h,v,.346,.351,.104,cream,8);
    box(x,y,v,1.402,1.76,.151,brass,a);
    box(x,y,v,1.359,1.704,.18,paint,a);
    const sign=marker(T,name,i);
    for(const angle of [a,a+PI])
      mesh(panel,sign,x+.096*sin(angle),y,v+.096*cos(angle),angle);
    cyl(x,y+.938,v,.145,.232,.143,iron,8);
    cyl(x,y+1.152,v,.101,.111,.32,light,8);
    cyl(x,y+1.362,v,.033,.194,.151,brass,8);
    k.beacon?.(x,y+1.152,v,.88);
  }
}
