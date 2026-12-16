import {bankHeight,boreDepth as depth} from './world.js';

const {PI,cos,sin,max,min}=Math;
const iron=0x17383d,brass=0xeab559,cream=0xffe3af,stone=0xe6c190,sand=0xc69766;
const sides=[-1,1],spring=3.94,rise=1.14,bore=1.92;

// The driver and exterior share an open bore. The exterior view adds a
// fade under the bank where the driver's underground tunnel takes over.
export function cuttings(k,line,c){
  const {THREE:T,box,cyl,rod,ball}=k;
  const north=c.z<0,enamel=north?0x145565:0x633249;
  const glass=new T.MeshBasicMaterial({color:0xffebac});
  const blocks=[],colors=[],indices=[],tones=new Map();
  // Several translucent layers give the deep bore an optical fade. They
  // face the approaching train only and never write to the depth buffer.
  const shadePages=[];
  function quad(a,b,d,e,color,shade=1){
    const n=blocks.length/3;
    if(!tones.has(color))tones.set(color,new T.Color(color));
    const tint=tones.get(color);
    for(const [j,p] of [a,b,d,e].entries()){
      const v=typeof shade==='number'?shade:shade[j];
      blocks.push(...p);colors.push(tint.r*v,tint.g*v,tint.b*v);
    }
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  for(const hand of sides){
    const edge=hand<0?c.edgeWest:c.edgeEast;
    // t is the horizontal distance into the slope. Sample the new track
    // at the mouth, as the library approach shifts away from the river.
    const rail=t=>line.at(c.mid+(north?1:-1)*hand*(edge+t));
    const {x,y,z}=rail(0);
    const local=(t,h,v)=>[x+hand*t,y+h,z+v];
    const block=(t,h,v,w,b,d,m)=>box(...local(t,h,v),w,b,d,m);
    // The vaulted entrance flattens to a buried lintel in the last three
    // metres. Keep the full width clear even on the shallow south bank.
    const taper=t=>max(0,(t-depth+3)/3)**2;
    const arc=(t,a,r,h)=>{
      const u=taper(t);
      return local(t,h+(rise+r-bore)*cos(a)*(1-u)+.235*u,r*sin(a));
    };
    const angle=i=>PI*(i/17-.5);
    const samples=new Map();
    function floor(t){
      if(!samples.has(t))samples.set(t,rail(t).y-y);
      return samples.get(t);
    }
    const land=(t,v)=>bankHeight(x+hand*t,z+v)-y;

    for(const t of [3.12,4.72,6.13,7.36,8.37,8.97]){
      // Match the taper of the vault so light cannot leak over the top.
      const high=a=>arc(t,a,bore,floor(t)+spring);
      const low=a=>local(t,floor(t)-.52,bore*sin(a));
      for(let j=0;j<17;j++){
        const a=angle(j)*hand,b=angle(j+1)*hand;
        shadePages.push(...low(a),...low(b),...high(b),...high(b),...high(a),...low(a));
      }
    }

    // The barrel meets retaining walls at the spring line. As the track
    // drops, soil fills the space between the buried arch and the bank.
    const roof=(t,a)=>{
      const v=2.34*sin(a),ground=land(t,v);
      const u=taper(t);
      const arch=spring+.085+cos(a)*(1.41+.071*sin(t*4+5*a)+.061*cos(t*7-3*a));
      return local(t,max(ground+.018,floor(t)+arch*(1-u)+4.206*u),v);
    };
    for(let i=0;i<depth*2;i++){
      const a=i*.5,b=a+.5,ya=floor(a),yb=floor(b);
      const light=1/(1+.68*a*a);
      for(let j=0;j<17;j++){
        const l=angle(j),r=angle(j+1);
        quad(arc(a,l,bore,ya+spring),arc(b,l,bore,yb+spring),
          arc(b,r,bore,yb+spring),arc(a,r,bore,ya+spring),j%2?0x574845:0x534340,light);
        quad(roof(a,l),roof(a,r),roof(b,r),roof(b,l),
          j<2||j>14?0x66803f:0x819b51,.91+.16*sin(j*.7+i*.93));
      }
      for(const s of sides){
        const v=s*bore,w=s*2.34;
        quad(local(a,ya-.52,v),local(b,yb-.52,v),arc(b,s*PI/2,bore,yb+spring),
          arc(a,s*PI/2,bore,ya+spring),0x554440,[light*.38,light*.28,light*.78,light]);
        const bottom=t=>local(t,min(floor(t)-.64,land(t,w)-.22),w);
        quad(bottom(a),bottom(b),roof(b,s*PI/2),roof(a,s*PI/2),0x805f50);
      }
      quad(local(a,ya-.435,-bore),local(a,ya-.435,bore),local(b,yb-.435,bore),local(b,yb-.435,-bore),0x2b2928,light);
    }
    // Close the narrow soil seam where the cut meets unbroken turf.
    const welt=a=>{
      const v=2.34*sin(a);
      return local(depth,max(floor(depth)+4.17,land(depth,v)-.05),v);
    };
    for(let j=0;j<17;j++){
      const a=angle(j),b=angle(j+1);
      quad(roof(depth,a),roof(depth,b),welt(b),welt(a),0x658440);
    }
    // Small clumps of grass and heather break up the planted roofline.
    let seed=16+edge;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<98;j++){
      const [px,py,pz]=roof(.98+7.65*rand(),(rand()-.5)*2.36);
      const h=.1+rand()*.24;
      for(const s of sides){
        const color=j%9===0?(north?0xc39ccd:0xffdb93):j%2?0x58803b:0x96ab4c;
        quad([px-.08,py-.09,pz],[px+.08,py-.09,pz],
          [px+.07,py+h,pz+.13*s],[px+.03,py+h,pz+.13*s],color,[.53,.53,1.2,.91]);
      }
    }
    // Rusticated cheeks. Trim the lower courses to the height of each
    // bank, and tie the two ends of each coping stone to the same slope.
    for(const s of sides){
      for(let i=0;i<depth;i++){
        const a=i,b=i+1;
        const top=t=>roof(t,s*PI/2)[1]-y;
        const rim=(t,h,v)=>local(t,top(t)+h,v*s);
        const left=top(a)-land(a,2.34*s),right=top(b)-land(b,2.34*s);
        if(max(left,right)<.08)continue;
        for(let j=0;j*.41<max(left,right)+.12;j++){
          const l=j*.41+.108,r=l+.385;
          quad(rim(a+.016,-l,2.355),rim(b-.016,-l,2.355),
            rim(b-.016,-r,2.355),rim(a+.016,-r,2.355),[sand,stone,0xcba17b,0xd7b28d][(j*7+i)%4]);
        }
        quad(rim(a,0,2.48),rim(b,0,2.48),rim(b,-.14,2.48),rim(a,-.14,2.48),stone);
        quad(rim(a,.016,2.3),rim(b,.016,2.3),rim(b,0,2.48),rim(a,0,2.48),cream);
      }
    }

    // Receding cast iron hoops and warm utility lights follow the actual
    // grade. At 1.71 m from the centre the intrados clears 4.15 m.
    for(const t of [1.16,3.4,5.8,8.24]){
      const low=floor(t),high=floor(t+.12);
      for(let j=0;j<17;j++){
        const l=angle(j),r=angle(j+1);
        const p=arc(t,l,1.84,low+spring),q=arc(t,r,1.84,low+spring);
        quad(p,q,arc(t,r,1.93,low+spring),arc(t,l,1.93,low+spring),iron);
        quad(p,q,arc(t+.12,r,1.84,high+spring),arc(t+.12,l,1.84,high+spring),0x101b24);
      }
      for(const s of sides){
        block(t+.06,low+1.75,s*1.89,.126,4.39,.106,iron);
        block(t-.02,low+2.19,s*1.846,.165,.302,.118,glass);
        for(const h of [2,2.38])block(t-.02,low+h,s*1.846,.227,.085,.176,brass);
      }
    }

    // Stone arch and gilded iron hood mould. Cut individual voussoirs
    // instead of filling a square above the rail with an opaque panel.
    for(let j=0;j<17;j++){
      const a=angle(j),b=angle(j+1),key=j===8;
      const p=(t,u,r)=>arc(t,u,r,spring);
      const upper=(u,t)=>local(t,5.62,2.34*sin(u));
      quad(p(0,a,2.34),p(0,b,2.34),upper(b,0),upper(a,0),sand);
      quad(roof(.72,a),roof(.72,b),upper(b,.72),upper(a,.72),0xb78660);
      for(const [r,w,t,color] of [
        [1.835,.096,-.20,enamel],[1.931,.308,key?-.24:-.151,key?cream:j%2?stone:0xd5a77c],
        [2.239,.072,-.185,iron],[2.311,.033,-.19,brass]]){
        quad(p(t,a,r),p(t,b,r),p(t,b,r+w),p(t,a,r+w),color);
        quad(p(t,a,r),p(t,b,r),p(.03,b,r),p(.03,a,r),color,.52);
      }
    }
    block(.36,5.565,0,.755,.147,4.71,stone);
    for(const [h,d,m] of [[5.66,.135,iron],[5.75,.067,brass],[5.865,.17,cream]])
      block(.28,h,0,1.01,d,5,m);
    for(const s of sides){
      const v=s*2.135;
      quad(local(0,spring,2.34*s),roof(.72,s*PI/2),
        local(.72,5.62,2.34*s),local(0,5.62,2.34*s),sand);
      block(.304,1.74,v,.72,4.42,.57,sand);
      for(let j=0;j<10;j++)block(.137,j*.394+.191,v,.611,.38,.593,j%2?stone:0xd4a778);
      for(const h of [.14,3.79])block(.085,h,v,.75,.213,.698,cream);
      for(const h of [.315,3.65,3.955])block(.084,h,v,.782,.104,.667,enamel);
      block(-.202,1.978,v,.11,3.16,.159,enamel);
      for(const h of [.45,2.19,3.52])block(-.236,h,v,.125,.103,.243,brass);
      // Pendants are tangent to the tunnel, never inside the passing car.
      const lamp=h=>local(-.48,h,v);
      block(-.343,2.98,v,.36,.069,.096,iron);
      rod(lamp(2.94),lamp(2.72),.032,brass,6);
      cyl(...lamp(2.51),.153,.125,.37,glass,8);
      cyl(...lamp(2.78),.061,.216,.152,enamel,8);
      for(const h of [2.306,2.699])cyl(...lamp(h),.18,.18,.061,brass,8);
      ball(...lamp(2.24),.052,.072,.052,iron,8);
    }
    // A brass compass at the keystone echoes the mark in Compass Court.
    for(const [t,r,m] of [[-.25,.256,brass],[-.284,.212,enamel]])
      cyl(...local(t,5.353,0),r,r,.052,m,16,0,0,PI/2);
    for(let j=0;j<4;j++)box(...local(-.318,5.353,0),.032,.038,j%2?.253:.398,brass,0,j*PI/4);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(blocks,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const walls=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const veil=new T.BufferGeometry();
  veil.setAttribute('position',new T.Float32BufferAttribute(shadePages,3));
  const haze=new T.Mesh(veil,
    new T.MeshBasicMaterial({color:0x090e16,transparent:true,opacity:.53,depthWrite:false,fog:false}));
  walls.name=north?'Headwaters cuttings':'Quayside cuttings';
  walls.castShadow=walls.receiveShadow=true;
  haze.name=walls.name+' · shade';
  k.scene.add(walls,haze);
  return haze;
}
