import {paintContext,paintedTexture,mobileGraphics} from './surface-texture.js';
// Compass Court. The survey, radial paving, six landings and towpath all
// share the same bearings as the pedestrian graph.
import {court,spokes,ground,bankHeight} from './world.js';

const {sin,cos,PI,abs,atan2,hypot}=Math, turn=2*PI;
const direct=(a,r,d=0)=>[r*sin(a)+d*cos(a),court.z-r*cos(a)+d*sin(a)];
function surface(T,high) {
  const canvas=document.createElement('canvas');
  const n=canvas.width=canvas.height=mobileGraphics?1024:high?4096:2560;
  const c=paintContext(canvas), w=2*court.island;
  c.translate(n/2,n/2);c.scale(n/w,n/w);
  const jade='#1d4348', deep='#0c2e35', gold='#dcaa59', bone='#fff1c9', brass='#ad743c';
  let seed=42529;
  const next=()=> (seed=seed*16807%2147483647)/2147483647;
  function ring(r,fill,l){
    c.beginPath();c.arc(0,0,r,0,turn);
    if(l){c.lineWidth=l;c.strokeStyle=fill;c.stroke()}
    else {c.fillStyle=fill;c.fill()}
  }
  function polygon(points,fill,outline){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=fill;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=.018;c.stroke()}
  }
  ring(17,'#78634d');
  // Every course has a different bond and naturally broken stone edges.
  for(let row=0;row<25;row++){
    const inner=.04+row*.478, outer=inner+.461;
    const tiles=Math.max(8,Math.round(outer*turn/.84));
    for(let j=0;j<tiles;j++){
      const a=(j+(row%2)*.5)*turn/tiles,b=a+turn/tiles-.015/outer;
      c.beginPath();c.arc(0,0,inner,a,b);c.arc(0,0,outer,b,a,true);c.closePath();
      c.fillStyle='hsl('+(24+next()*13)+','+(18+next()*21)+'%,'+(63+next()*15)+'%)';c.fill();
      c.save();c.clip();
      c.lineWidth=.026;c.strokeStyle='#fff4de93';c.stroke();
      c.translate(-.018,-.019);c.lineWidth=.019;c.strokeStyle='#4333286e';c.stroke();
      const x=cos(a)*(inner+.25),y=sin(a)*(inner+.25);
      c.translate(x,y);c.rotate(a);
      for(let i=0;i<28;i++){
        c.fillStyle=i%2?'#6a391812':'#fff4ca2a';
        c.beginPath();c.ellipse(next()-.5,next(),.005+next()*.032,.015+next()*.078,next()*PI,0,turn);c.fill();
      }
      c.restore();
    }
  }
  for(const [r,l] of [[10.53,.24],[10.14,.067],[9.69,.054],[7.14,.13],[6.86,.056],[5.27,.22]]){
    ring(r,deep,l);ring(r+.5*l,gold,.046);ring(r-.5*l,brass,.055);
  }
  for(let i=0;i<96;i++){
    c.save();c.rotate(i*turn/96);
    polygon([[0,-10.225],[.15,-10.53],[0,-10.826],[-.15,-10.53]],i%4?brass:jade,bone);
    c.restore();
  }
  // Gilded cardinal rose. Half facets alternate pearl, verdigris and bronze.
  ring(4.98,jade);ring(4.90,gold,.078);ring(4.22,brass,.048);ring(4.05,bone,.025);
  for(let i=0;i<180;i++){
    c.save();c.rotate(turn*i/180);c.fillStyle=i%5?gold:bone;
    c.fillRect(-.017,-4.81,.034,i%5?.125:.265);c.restore();
  }
  ring(3.94,'#d7bd8d');ring(3.82,deep,.10);
  for(let i=0;i<16;i++){
    c.save();c.rotate(i*turn/16);
    polygon([[0,-3.79],[.62,-2.99],[0,0],[-.62,-2.99]],i%2?'#af7550':'#c99765',jade);
    c.restore();
  }
  for(const [count,rot,r,base] of [[8,PI/8,3.7,.39],[4,PI/4,4.46,.67],[4,0,5.99,.86]]){
    for(let i=0;i<count;i++){
      c.save();c.rotate(i*turn/count+rot);
      const l=[-base,-base*1.4],h=[base,-base*1.4],tip=[0,-r],tail=[0,-.16];
      polygon([tip,h,tail,l],deep,gold);
      polygon([tip,h,tail],count===8?brass:'#23606a',deep);
      polygon([tip,tail,l],count===8?bone:gold,deep);
      polygon([[0,-r+.19],[-.05,-1.23],[0,-.89],[.05,-1.23]],bone);
      c.restore();
    }
  }
  for(let i=0;i<4;i++){
    c.save();c.rotate(PI*i/2);c.fillStyle=deep;
    c.textAlign='center';c.font='bold .60px Georgia,serif';c.fillText('NESW'[i],0,-6.18);c.restore();
  }
  for(const s of spokes){
    c.save();c.rotate(s.angle);
    for(let i=0;i<2;i++){
      const x=i?1.03:-1.03;
      c.fillStyle=brass;c.fillRect(x-.028,-12,.056,4.72);
    }
    c.translate(0,-8.83);
    polygon([[0,-.61],[.28,0],[0,.61],[-.28,0]],jade,brass);
    polygon([[0,-.45],[.20,0],[0,.45],[-.20,0]],gold);
    c.restore();
  }
  ring(1.15,deep);ring(1.09,gold,.048);ring(.94,brass,.062);
  // Stipple in linear groups to preserve the legibility of thin metal lines.
  const pixels=c.getImageData(0,0,n,n),p=pixels.data;
  for(let i=0;i<p.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const q=(seed>>>26)*.49-15;
    p[i]+=q;p[i+1]+=q;p[i+2]+=q;
  }
  c.putImageData(pixels,0,0);
  const map=paintedTexture(canvas,8);map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Light the paving, walkers and walls from one plan of the lanterns. The
// light map is painted once and sampled in world space, including instances.
export function lamplight(k){
  const T=k.THREE, warm=[],azure=[], patches=[];
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=paintContext(canvas);
  ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);
  ctx.translate(512,512);ctx.scale(6,6);ctx.globalCompositeOperation='lighter';
  function pool(x,z,w,d,level,blue=false){
    ctx.save();ctx.translate(x,z);ctx.scale(w,d);
    const g=ctx.createRadialGradient(0,0,0,0,0,1),color=blue?'0,255,0':'255,0,0';
    for(const [f,a] of [[0,1],[.24,.81],[.52,.34],[.78,.081],[1,0]])g.addColorStop(f,'rgba('+color+','+level*a+')');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  k.pool=pool;
  k.beacon=(x,y,z,size=1,cool=false)=>{
    (cool?azure:warm).push(x,y,z);
    pool(x,z,4.8*size,4.8*size,.62,cool);
  };
  k.flowerBoxes=[];
  // Pools under doorways carry the copper light out to the greens.
  for(const [x,z,w,d] of [[-35,1,16,6],[23,-35,10,7],[34,15,13,8],[52,-2,8,6],[65,-2,10,6],
      [29,31,17,11],[-15,29,7,7],[-31,-48,18,8],[45,-37,21,6],[44,24,6,8],
      [24,0,8,12],[34,0,16,16],[0,court.z,9,9],[-23,0,7,7],[16,0,6,6]])pool(x,z,w,d,.57);
  for(let i=0;i<9;i++)pool(-16-i*6,-28,3,5,.44);
  let map;
  const night={value:0};
  const inventory=new WeakSet();
  function register(){
    k.scene.traverse(obj=>{
      const m=obj.material;
      if(!m||inventory.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial))return;
      inventory.add(m);
      const old=m.onBeforeCompile,id=m.customProgramCacheKey();
      m.customProgramCacheKey=()=>id+'/court';
      m.onBeforeCompile=function(shader,renderer){
        old.call(this,shader,renderer);
        shader.uniforms.courtMap={value:map};shader.uniforms.courtNight=night;
        shader.vertexShader='varying vec3 torchPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 torchP=vec4(transformed,1.);
          #ifdef USE_INSTANCING
           torchP=instanceMatrix*torchP;
          #endif
          torchPosition=(modelMatrix*torchP).xyz;`);
        shader.fragmentShader='varying vec3 torchPosition;uniform sampler2D courtMap;uniform float courtNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          if(courtNight>.01){
            vec2 lamps=texture2D(courtMap,.5+torchPosition.xz*(6./1024.)).rg;
            float level=(1.-smoothstep(2.3,10.,torchPosition.y))*smoothstep(-1.78,-.2,torchPosition.y);
            vec3 wash=vec3(2.39,1.135,.43)*lamps.r+vec3(.12,.82,1.46)*lamps.g;
            outgoingLight+=diffuseColor.rgb*wash*level*courtNight;
          }
          #include <opaque_fragment>`);
      };
    });
  }
  function finish(){
    const c=document.createElement('canvas');
    c.width=c.height=128;
    const g=paintContext(c),bloom=g.createRadialGradient(64,64,0,64,64,64);
    for(const [f,a] of [[0,1],[.036,1],[.08,.75],[.18,.33],[.42,.115],[.72,.026],[1,0]])
      bloom.addColorStop(f,'rgba(255,255,255,'+a+')');
    g.fillStyle=bloom;g.fillRect(0,0,128,128);
    const flare=paintedTexture(c);
    for(const [array,tone,size] of [[warm,0xffaa42,5.65],[azure,0x45d9ff,3.6]]){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(array,3));
      const mat=new T.PointsMaterial({map:flare,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:tone,size});
      const glow=new T.Points(geometry,mat);glow.renderOrder=12;
      k.scene.add(glow);patches.push(glow);
    }
    map=paintedTexture(canvas);map.flipY=false;
    k.tick(()=>{
      night.value=k.twilight?1:0;
      for(const glow of patches)glow.visible=!!k.twilight;
    });
    register();
  }
  return {finish,register};
}

export function compassCourt(k) {
  const {THREE:T,box,cyl,ball,rod,mesh,scene}=k;
  const chalk=0xf5deba, granite=0xac896b,sand=0xd4b391,umber=0x775842;
  const gilt=0xd1a04a, copper=0xab6532,teal=0x19505a,iron=0x253339;
  const enamel=new T.MeshPhongMaterial({color:gilt,specular:0xfff3ce,shininess:25});
  const fire=new T.MeshBasicMaterial({color:0xffe0a0});
  const gem=new T.MeshBasicMaterial({color:0x59e6fd});
  const {island,basin,deck,z:cz}=court;
  const face=new T.CircleGeometry(island,144).rotateX(-PI/2);
  const floor=new T.Mesh(face,new T.MeshLambertMaterial({map:surface(T,k.state.quality==='high')}));
  floor.position.set(0,deck+.006,cz);floor.receiveShadow=true;scene.add(floor);
  // Layered limestone drum, bronze tide marks and the overhanging lip.
  for(const [y,r,h,c] of [[-.51,11.47,2.48,granite],[.69,11.61,.19,umber],[.93,11.54,.32,sand],
    [1.07,11.66,.09,chalk],[1.26,11.69,.29,granite],[1.43,11.77,.08,gilt],[1.53,11.80,.138,sand]]){
    cyl(0,y,cz,r,r,h,c,128);
  }
  // The small bronze armillary at the pole leaves the courtyards visible.
  for(const [y,top,base,h,c] of [[.05,.73,.74,.1,umber],[.15,.54,.68,.12,chalk],
    [.26,.36,.49,.12,gilt],[.52,.23,.32,.52,teal],[.78,.315,.25,.08,gilt],[.88,.23,.34,.12,copper]]){
    cyl(0,deck+y,cz,top,base,h,c,24);
  }
  const circle=new T.TorusGeometry(.53,.022,6,48);
  for(const [yaw,pitch,c] of [[0,1.21,gilt],[1.5,0,enamel],[.2,-.46,copper],[.89,1.66,gilt]])
    mesh(circle,c,0,deck+1.41,cz,yaw,pitch);
  rod([-.27,deck+.85,cz],[.29,deck+2.03,cz],.023,enamel);
  ball(0,deck+1.41,cz,.185,.185,.185,gem,16);
  k.beacon(0,deck+1.41,cz,.68,true);
  function pier(x,y,z,a,lit,cool=false){
    box(x,y+.51,z,.58,1.02,.58,sand,-a);
    for(const [h,b,d,c] of [[.12,.71,.17,granite],[.32,.63,.07,gilt],[.91,.65,.075,umber],[1,.73,.125,chalk]])
      box(x,y+h,z,b,d,b,c,-a);
    if(!lit){
      cyl(x,y+1.13,z,.075,.22,.16,gilt,8);return;
    }
    const base=y+1.07, len=cool?.42:1.23;
    cyl(x,base+len*.5,z,.066,.123,len,iron,10);
    for(const h of [.028,.146,len-.14,len])cyl(x,base+h,z,.142,.142,.076,gilt,10);
    const t=base+len;
    cyl(x,t+.071,z,.25,.118,.14,iron,8);
    cyl(x,t+.15,z,.225,.25,.048,gilt,8);
    if(cool){
      ball(x,t+.345,z,.183,.226,.183,gem,12);
      mesh(new T.TorusGeometry(.256,.022,5,16),enamel,x,t+.35,z,-a,0);
    }else{
      cyl(x,t+.432,z,.213,.159,.512,fire,6);
      for(let i=0;i<6;i++){
        const m=i*turn/6;
        rod([x+.16*sin(m),t+.17,z+.16*cos(m)],[x+.22*sin(m),t+.694,z+.22*cos(m)],.018,iron,4);
      }
      cyl(x,t+.7,z,.298,.29,.058,gilt,6);
      cyl(x,t+.812,z,.059,.298,.187,iron,6);
      ball(x,t+.953,z,.059,.088,.059,gilt,6);
    }
    k.beacon(x,t+.385,z,cool?.78:1.03,cool);
  }
  // Each stair springs off its own wedge of the drum. Both ends overlap the
  // curved kerbs. The individual heights also pick up the west bank slope.
  for(const {angle:a} of spokes){
    const length=basin-island+.57,n=15;
    for(let i=0;i<n;i++){
      const r=island-.21+length*(i+.5)/n,[x,z]=direct(a,r);
      const y=ground(x,z),sag=(i+.5)/n-.5;
      const arch=Math.min(y-.36,-.06-7.9*sag*sag);
      box(x,(y+arch)*.5,z,4.65,y-arch,length/n+.008,i%2?sand:granite,-a);
      box(x,y+.01,z,4.69,.072,length/n+.006,i%3===0?0xf3d9b9:0xe1c4a6,-a);
      for(const hand of [-1,1]){
        const [X,Z]=direct(a,r,hand*2.17);
        box(X,y+.279,Z,.34,.595,length/n+.008,sand,-a);
        box(X,y+.603,Z,.43,.106,length/n+.016,chalk,-a);
        box(X,y+.669,Z,.26,.036,length/n+.019,gilt,-a);
        box(X,arch+.08,Z,.51,.19,length/n+.028,chalk,-a);
      }
    }
    for(const hand of [-1,1]){
      for(const r of [11.56,17.69]){
        const [x,z]=direct(a,r,hand*2.25);
        pier(x,r<14?deck:ground(x,z),z,a,true,r>14);
      }
      for(const r of [13.2,15.9]){
        const [x,z]=direct(a,r,hand*2.30);
        k.flowerBoxes.push({x,y:ground(x,z)+.66,z,phase:a+hand*PI/2});
      }
    }
  }
  function barrier(r,start,stop,outer){
    const len=(stop-start)*r,parts=Math.max(1,Math.ceil(len/.56));
    for(let i=0;i<parts;i++){
      const a=start+(stop-start)*(i+.5)/parts;
      const [x,z]=direct(a,r),y=outer?bankHeight(x,z):deck;
      const w=len/parts+.024;
      box(x,y+.12,z,w,.27,.35,granite,-a);
      cyl(x,y+.42,z,.062,.092,.41,chalk,7);
      cyl(x,y+.27,z,.093,.13,.14,sand,7);
      box(x,y+.67,z,w,.142,.384,chalk,-a);
      box(x,y+.756,z,w,.047,.28,gilt,-a);
      if((i+2)%5===0){
        const [px,pz]=direct(a,r+(outer?-.15:.15));
        k.flowerBoxes.push({x:px,y:y+.73,z:pz,phase:a+(outer?PI:0)});
      }
    }
    if(len>4.7){
      const n=Math.max(1,Math.round(len/6));
      for(let j=0;j<n;j++){
        const a=start+(stop-start)*(j+.5)/n,[x,z]=direct(a,r);
        pier(x,outer?bankHeight(x,z):deck,z,a,true,!outer);
      }
    }
  }
  const bearings=spokes.map(s=>s.angle).sort((a,b)=>a-b);
  for(let i=0;i<bearings.length;i++){
    const a=bearings[i],b=bearings[i+1]??bearings[0]+turn;
    barrier(11.54,a+.19,b-.19,false);
  }
  const begin=Math.asin(9/basin);
  // Build the two curved stone banks from the exact river intersections.
  for(const side of [-1,1]){
    const n=80,da=(PI-2*begin)/n;
    for(let i=0;i<n;i++){
      const a=side*(begin+da*(i+.5)),[x,z]=direct(a,basin+.16);
      const h=bankHeight(x,z);
      box(x,(h-1.86)*.5,z,.51,1.86+h,.45,i%3?granite:0xbd9a7a,-a);
      box(x,h-.042,z,.518,.138,.52,chalk,-a);
    }
    const corners=[begin,...spokes.filter(s=>s.angle>0).map(s=>s.angle),PI-begin];
    for(let i=1;i<corners.length;i++){
      const a=corners[i-1]+(i===1?0:.13),b=corners[i]-(i===corners.length-1?0:.13);
      if(b-a>.035)barrier(basin+.17,side===1?a:-b,side===1?b:-a,true);
    }
  }
}
