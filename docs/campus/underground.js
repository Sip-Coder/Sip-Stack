import {atlas,districts} from './underground-art.js';
import {gallery,alcove} from './underground-gallery.js';

const {PI,sin,cos,abs}=Math;
const iron=0x172e35,brass=0xd79647,gold=0xffda85,stone=0xbaa993,cream=0xffefc0;
const sides=[-1,1],bay=8.4,spring=3.45,rise=1.85,radius=3.25;

// Local X follows the rail, Z is to the right, and Y starts at rail level.
// Bake pools of light into the vertex colours. Each section of the line
// shares one material and needs no dynamic shadows or per-lamp lighting.
function masonry(k,line,material,uv,lights,chunks){
  const T=k.THREE,colors=new Map(),verts=[],rgb=[],coords=[],indices=[];
  const frames=new Map();
  let start;
  function point(x,y,z){
    let p=frames.get(x);
    if(!p){
      const q=line.at(start+x);
      p={...q,nx:-sin(q.yaw),nz:cos(q.yaw)};frames.set(x,p);
    }
    return [p.x+p.nx*z,p.y+y,p.z+p.nz*z];
  }
  function begin(at){start=at;frames.clear()}
  function quad(a,b,c,d,tint,texture='plain',power=1){
    const n=verts.length/3;
    if(!colors.has(tint))colors.set(tint,new T.Color(tint));
    const {r,g,b:blue}=colors.get(tint);
    for(const [j,vertex] of [a,b,c,d].entries()){
      const m=typeof power==='number'?power:power[j];
      verts.push(...point(...vertex));rgb.push(m*r,m*g,m*blue);
    }
    const [u,v,s,t]=uv[texture];
    coords.push(u,v,s,v,s,t,u,t);indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function finish(name){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
    geo.setIndex(indices.slice());geo.computeBoundingSphere();
    const part=new T.Mesh(geo,material);
    part.name=name;k.scene.add(part);chunks.push(part);
    verts.length=rgb.length=coords.length=indices.length=0;
  }
  function box(x,y,z,w,h,d,color){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,f=y-h/2,t=y+h/2;
    const A=[a,f,l],B=[a,f,r],C=[b,f,r],D=[b,f,l];
    const E=[a,t,l],F=[a,t,r],G=[b,t,r],H=[b,t,l];
    quad(A,B,F,E,color,'plain',[.72,.76,1,1]);quad(E,F,G,H,color,'plain',1.12);
    quad(A,D,H,E,color,'plain',[.4,.47,.81,.81]);quad(B,C,G,F,color,'plain',[.34,.4,.78,.78]);
    quad(A,B,C,D,color,'plain',.38);quad(D,C,G,H,color,'plain',.66);
  }
  function face(x,y,z,w,h,color,tex,power){
    quad([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],color,tex,power);
  }
  function panel(x,y,z,w,h,color,tex,power){
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],color,tex,power);
  }
  function glow(x,y,z,color){
    lights.positions.push(...point(x,y,z));
    const {r,g,b}=new T.Color(color);lights.colors.push(r,g,b);
  }
  function drop(x,y,z,speed){
    lights.drops.push(...point(x,y,z));lights.speeds.push(speed);
  }
  return {begin,finish,quad,box,face,panel,glow,drop};
}

// Elliptical ribs in the underground galleries.
function arc(x,i,inset=0){
  const a=PI*(i/16-.5);
  return [x,spring+(rise-inset)*cos(a),(radius-inset)*sin(a)];
}
function rib({quad,box},x,ceramic,trim){
  for(let i=0;i<16;i++){
    const a=arc(x,i,.205),b=arc(x,i+1,.205);
    quad(a,b,arc(x,i+1,-.02),arc(x,i,-.02),i===7||i===8?gold:i%2?brass:trim);
    quad(a,b,arc(x+.24,i+1,.205),arc(x+.24,i,.205),ceramic,'plain',.6);
    quad(arc(x-.01,i,.065),arc(x-.01,i+1,.065),arc(x-.01,i+1,.034),arc(x-.01,i,.034),cream);
  }
  for(const s of sides){
    box(x+.12,1.52,s*3.15,.24,3.86,.24,ceramic);
    for(const y of [.32,3.39])box(x+.12,y,s*3.08,.37,.16,.39,brass);
  }
}
function lantern(g,x,y,z,tone){
  g.box(x,y,z,.22,.42,.22,cream);
  for(const h of [-.23,.23])g.box(x,y+h,z,.31,.078,.31,brass);
  g.box(x,y+.32,z,.15,.12,.15,iron);
  g.glow(x-.14,y,z,tone);
}
function passage(g,from,to,name){
  const [ceramic,light]=districts[name];
  const count=Math.max(1,Math.round((to-from)/4.8)),span=(to-from)/count;
  for(let n=0;n<count;n++){
    if(n%4===0)g.begin(from+n*span);
    const x=n%4*span,end=x+span;
    const windowSide=n%3===1?(n%2?1:-1):0;
    for(let j=0;j<2;j++){
      const a=x+j*span/2,b=a+span/2;
      g.quad([a,-.39,-3.25],[b,-.39,-3.25],[b,-.39,3.25],[a,-.39,3.25],0x24252b);
      for(let i=0;i<16;i++){
        const lo=.089+.24*abs(i-7.5)/7.5;
        g.quad(arc(a,i),arc(b,i),arc(b,i+1),arc(a,i+1),0x82706b,'brick',j?[lo,lo*.57,lo*.57,lo]:[lo*.57,lo,lo,lo*.57]);
      }
      for(const side of sides){
        if(side===windowSide)continue;
        const z=side*radius;
        g.panel((a+b)/2,1.525,z,b-a,3.85,0xb9ae9b,'brick',
          j?[.5,.042,.08,1.18]:[.042,.5,1.18,.08]);
        g.panel((a+b)/2,.525,z*.996,b-a,1.76,ceramic,'tile',j?[.33,.08,.19,1.16]:[.08,.33,1.16,.19]);
        for(const h of [.19,1.43])g.panel((a+b)/2,h,z*.994,b-a,.074,brass);
        g.panel((a+b)/2,.43,z*.993,b-a,.042,light);
        // The two recessed conduits lead the eye up the incline.
        for(const h of [2.97,3.13])g.panel((a+b)/2,h,z*.982,b-a,.066,iron);
      }
    }
    rib(g,x+.065,iron,stone);
    for(const side of sides){
      const mid=(x+end)/2;
      if(side===windowSide){alcove(g,mid,span,side,name,ceramic,light);continue}
      g.box(mid,2.5,side*3.187,.19,.72,.155,iron);
      lantern(g,mid,2.52,side*3.01,light);
    }
    if(n%4===3||n===count-1)g.finish('Vaulted passage');
  }
}

function station(g,{name,at}){
  g.begin(at);
  const [tile,light]=districts[name],{box,face,panel,quad}=g;
  // Wide platform halls have a clear opening at either end. The tunnel
  // itself stays open, even over the steepest part of the approach.
  quad([-bay,-.39,-8],[bay,-.39,-8],[bay,-.39,8],[-bay,-.39,8],0x14232a);
  for(let i=0;i<16;i++){
    const roof=(x,j,r=0)=>[x,4.8+(2.47-r)*cos(PI*(j/16-.5)),(8-r)*sin(PI*(j/16-.5))];
    for(let j=0;j<4;j++){
      const x=-bay+j*4.2;
      quad(roof(x,i),roof(x+4.2,i),roof(x+4.2,i+1),roof(x,i+1),0x524d50,'brick',.43);
      quad(roof(x,i,.12),roof(x,i+1,.12),roof(x+.16,i+1,.12),roof(x+.16,i,.12),brass);
      quad(roof(x,i),roof(x,i+1),roof(x,i+1,.12),roof(x,i,.12),iron);
    }
    for(const e of [-bay,bay]){
      const a=arc(e,i),b=arc(e,i+1);
      quad(a,b,[e,7.35,b[2]],[e,7.35,a[2]],tile,'plain',[.53,.53,.18,.18]);
    }
  }
  // Spandrels, keystones and gilded ties hold the roof above the train.
  for(let i=0;i<4;i++){
    const x=-bay+i*4.2+.25;
    box(x,5.11,0,.24,.19,4.18,iron);
    box(x-.15,5.08,0,.078,.069,6.87,brass);
    for(let j=-4;j<=4;j++){
      const z=j*.66;
      const p=(u,h)=>[x,5.2+h,z+u];
      quad(p(-.33,0),p(-.24,0),p(.015,.7),p(-.043,.7),brass);
      quad(p(.33,0),p(.24,0),p(-.015,.7),p(.043,.7),brass);
      box(x,5.9,z,.14,.15,.668,iron);
    }
  }
  for(const s of sides){
    const edge=s*8;
    for(const e of [-bay,bay]){
      face(e,3.52,s*5.625,4.75,7.84,0x8c827a,'brick',[.24,.3,.44,.31]);
      face(e-Math.sign(e)*.01,1.11,s*5.625,4.75,2.94,tile,'tile');
    }
    for(let i=0;i<4;i++){
      const x=-bay+4.2*i;
      panel(x+2.1,2.15,edge,4.2,5.36,tile,'tile',[.14,.14,.6,.64]);
      // Smaller stone flags with pools of warm lamplight and contact shade.
      const lum=(a,b)=>.078+.8*Math.exp(-(.54*a*a+.41*b*b));
      for(let u=0;u<3;u++)for(let v=0;v<5;v++){
        const a=x+u*1.4,b=s*(1.5+1.3*v),c=a+1.4,d=b+1.3*s;
        const t=1.4*u-2.1,h=1.3*v-1.88;
        quad([a,.72,b],[c,.72,b],[c,.72,d],[a,.72,d],0xffe3bb,'floor',
          [lum(t,h),lum(t+1.4,h),lum(t+1.4,h+1.3),lum(t,h+1.3)]);
      }
      for(const z of [4.65,6.65]){
        box(x+.25,2.84,s*z,.27,4.23,.27,iron);
        for(const h of [.92,4.55])box(x+.25,h,s*z,.48,.39,.48,tile);
        for(const h of [1.16,4.32,4.82])box(x+.25,h,s*z,.48,.096,.48,gold);
      }
      box(x+.25,5.03,s*4.91,.31,.31,6.36,iron);
      box(x+2.1,4.85,s*4.65,4.2,.17,.38,brass);
      // Pierced brass brackets with flared column capitals.
      for(const z of [4.65,6.65]){
        for(const a of sides){
          const p=(u,v)=>[x+.25+s*u,4.91-v,s*z];
          quad(p(.14*a,.15),p(.97*a,.15),p(.48*a,.34),p(.14*a,.76),brass);
        }
      }
      box(x+2.1,4.75,s*3.51,4.22,.15,.36,brass);
      box(x+2.1,4.3,s*3.51,.057,.93,.057,brass);
      lantern(g,x+2.1,3.65,s*3.51,light);
      panel(x+2.1,.165,s*1.48,4.2,1.12,tile,'tile',[.24,.21,.61,.78]);
    }
    for(const [y,z,w,c] of [[.731,1.66,.25,gold],[.733,1.954,.056,iron],[.73,2.22,.14,tile]]){
      box(0,y,s*z,bay*2,.019,w,c);
    }
    for(const x of [-bay,bay]){
      face(x,.16,s*2.36,1.77,1.12,tile,'tile',[.17,.13,.61,.67]);
      face(x+Math.sign(x)*.012,.67,s*2.36,1.77,.095,gold);
    }
  }
  for(const x of [-bay+.04,bay-.35])rib(g,x,tile,stone);
  gallery(g,name,light);

  // Overhead enamel signs are readable from the driver's seat. The
  // clock faces the arriving train, well outside the loading gauge.
  const x=7.34;
  box(x,4.45,.23,.17,.94,3.85,brass);
  for(const z of [-1.21,1.67])box(x,6,z,.066,2.3,.066,brass);
  face(x-.09,4.45,.23,3.72,.816,0xffffff,name);
  box(x,5.48,.23,.16,1.13,1.13,brass);
  face(x-.086,5.48,.23,1.04,1.04,0xffffff,'crest-'+name);
  for(const dir of sides){
    const ribbon=(a,h)=>[x-.045,5.03+h,.23+dir*a];
    quad(ribbon(.52,0),ribbon(1.45,0),ribbon(.65,.25),ribbon(.52,.42),gold);
  }
  box(6.46,3.38,2.42,.165,.96,.96,iron);
  for(const z of [1.94,2.9])box(6.466,3.38,z,.18,.97,.046,brass);
  for(const y of [2.9,3.86])box(6.466,y,2.42,.18,.046,.98,brass);
  box(6.46,4.84,3.02,.13,.13,1.27,brass);
  quad([6.455,4.84,2.43],[6.455,4.84,2.56],[6.455,4.41,3.51],[6.455,4.29,3.51],brass);
  box(6.46,4.35,2.42,.064,.99,.064,brass);
  face(6.37,3.38,2.42,.93,.93,0xffffff,'clock');
  g.finish(name+' platform');
}


export function tunnels(k,line){
  const T=k.THREE,{map,uv}=atlas(T,line.stations),chunks=[],lights={positions:[],colors:[],drops:[],speeds:[]};
  const material=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
  const g=masonry(k,line,material,uv,lights,chunks);
  line.stations.forEach(stop=>station(g,stop));
  line.stations.forEach((stop,i)=>{
    const next=line.stations[(i+1)%line.stations.length];
    const start=stop.at+bay,end=next.at-bay+(i===line.stations.length-1?line.length:0);
    const bridge=line.crossings.find(span=>span.from>start&&span.to<end);
    if(!bridge)return passage(g,start,end,next.name);
    passage(g,start,bridge.trackFrom+.15,stop.name);
    passage(g,bridge.trackTo-.15,end,next.name);
    // Join the wider tiled galleries to the narrow planted bores. The
    // opening here matches the flat lintel under each bank.
    for(const at of [bridge.trackFrom,bridge.trackTo]){
      g.begin(at);
      for(const side of sides){
        g.box(0,1.86,side*2.58,.22,4.69,1.34,iron);
        g.box(0,1.86,side*1.965,.26,4.64,.094,brass);
      }
      g.box(0,4.75,0,.22,1.16,6.5,iron);
      g.box(0,4.23,0,.26,.096,3.94,brass);
      g.finish('Tunnel lining');
    }
  });
  const sprites=document.createElement('canvas');
  sprites.width=sprites.height=64;
  const c=sprites.getContext('2d'),halo=c.createRadialGradient(32,32,0,32,32,32);
  halo.addColorStop(0,'#ffebbaff');halo.addColorStop(.24,'#fffff980');halo.addColorStop(1,'#ffffff00');
  c.fillStyle=halo;c.fillRect(0,0,64,64);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(lights.positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(lights.colors,3));
  const bulbs=new T.Points(geo,new T.PointsMaterial({
    map:new T.CanvasTexture(sprites),size:2.55,vertexColors:true,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.55,fog:false
  }));
  bulbs.name='Station lamplight';k.scene.add(bulbs);
  // A single small point cloud follows the four Source cascades. Leave
  // motion still with reduced motion and skip all uploads outside the hall.
  const mist=new T.BufferGeometry(),data=new T.Float32BufferAttribute(lights.drops,3);
  mist.setAttribute('position',data);mist.computeBoundingSphere();
  const spray=new T.Points(mist,new T.PointsMaterial({
    map:bulbs.material.map,color:0xe4ffff,size:.14,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending
  }));
  spray.name='Spring spray';k.scene.add(spray);
  k.tick(time=>{
    spray.visible=k.camera.position.distanceToSquared(mist.boundingSphere.center)<28**2;
    if(spray.visible&&!k.state.reduced){
      for(let i=0;i<data.count;i++){
        const progress=(time*lights.speeds[i]+i*.618)%1;
        data.setY(i,lights.drops[i*3+1]-2.25*progress*progress);
      }
      data.needsUpdate=true;
    }
    for(const chunk of chunks){
      const {center,radius}=chunk.geometry.boundingSphere;
      chunk.visible=k.camera.position.distanceToSquared(center)<(49+radius)**2;
    }
  });
}
