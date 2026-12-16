import {paintContext,paintedTexture} from './surface-texture.js';
import {railZ,boreDepth,railEdge,cutStart,bankHeight,bridgeHeight,court,radius,spokes,ground,crossings,ramp,spots} from './world.js';
import {atLanding} from './river-steps.js';

const {sin,cos,hypot,abs,PI}=Math;
let seed=3957;
const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
function paint(n,draw){
  const c=document.createElement('canvas');c.width=c.height=n;
  draw(paintContext(c),n);
  const t=paintedTexture(c,4);t.colorSpace=THREE.SRGBColorSpace;return t;
}

function pavement() {
  // 4 metre, offset-bond tile with a raised sunny edge, pits, moss and repairs.
  const t=paint(1024,(c,n)=>{
    c.fillStyle='#857465';c.fillRect(0,0,n,n);
    c.lineJoin='round';
    for(let row=0;row<16;row++){
      const y=row*64,shift=row%2*64;
      for(let col=-1;col<8;col++){
        const x=col*128+shift;
        c.beginPath();c.roundRect(x+1,y+1,125,61,4+rnd()*7);
        c.strokeStyle='#9f8976';c.lineWidth=4;c.stroke();
        c.fillStyle='hsl('+(23+rnd()*14)+','+(17+rnd()*20)+'%,'+(62+rnd()*19)+'%)';c.fill();
        c.strokeStyle='#fff2d8ad';c.lineWidth=2;
        c.beginPath();c.moveTo(x+4,y+46);c.lineTo(x+5,y+9);c.lineTo(x+10,y+4);c.lineTo(x+119,y+4);c.stroke();
        for(let l=0;l<33;l++){
          c.fillStyle=rnd()<.5?'#61442411':'#fffff51a';
          c.beginPath();c.ellipse(x+6+rnd()*116,y+7+rnd()*50,1+rnd()*7,1+rnd()*4,rnd()*2,0,PI*2);c.fill();
        }
      }
    }
    const data=c.getImageData(0,0,n,n);
    for(let i=0;i<data.data.length;i+=4){
      const h=(rnd()-.5)*31;
      for(let j=0;j<3;j++)data.data[i+j]+=h;
    }
    c.putImageData(data,0,0);
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}
function turf() {
  const t=paint(512,(c,n)=>{
    c.fillStyle='#7e993b';c.fillRect(0,0,n,n);
    for(let i=0;i<44000;i++){
      const x=rnd()*n,y=rnd()*n;
      c.fillStyle=['#cfdf564a','#23381349','#4f5d1837','#fff59c4d'][i%4];
      c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y);c.lineTo(x-5+10*rnd(),y-rnd()*11);c.fill();
    }
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export function gardens(k) {
  const {scene,box,rod,ball,cyl,mesh,block}=k,T=THREE;
  const cream=0xf1d5ad,stone=0xcaa17d,bronze=0x5a4325,brass=0xc68d39,iron=0x243f36;
  const pavers=pavement(), grass=turf();
  const n=2048,c=document.createElement('canvas');c.width=c.height=n;
  const g=paintContext(c);
  // Texture coordinates are in world metres, so winding paths meet the quays
  // and exhibit plinths at the same points as the collision surfaces.
  g.translate(1024,1024);g.scale(10,10);
  g.fillStyle='#000';g.fillRect(-103,-103,206,206);
  g.lineCap=g.lineJoin='round';
  function path(w,...points){
    g.strokeStyle='#fff';g.lineWidth=w;g.beginPath();
    points.forEach(([x,z])=>g.lineTo(x,z));g.stroke();
  }
  for(const s of [-1,1]){
    path(6,[s*12,-66],[s*12,-24]);
    path(6,[s*12,9],[s*12,56]);
    for(const z of crossings)path(5,[s*8,z],[s*20,z]);
  }
  g.fillStyle='#fff';
  for(const rect of [[-49,-6,31,14],[-23,21,14,18],[12,19,31,24],[17,-35,14,11],[50,-5,24,12],[-54,-51,37,10],[36,-42,37,8]])g.fillRect(...rect);
  path(6,[-13,19],[-21,15],[-29,6]);path(5,[-13,8],[-24,4]);
  path(5,[-13,-31],[-19,-38],[-29,-45]);path(4,[-50,-44],[-57,-26],[-57,4],[-46,4]);
  path(4,[-49,3],[-51,9],[-37,20],[-20,31]);
  path(4,[-16,-1],[-18,-25],[-34,-32],[-49,-37]);
  path(6,[13,-29],[34,-29],[48,-38]);path(5,[34,-32],[34,26]);
  path(5,[13,0],[71,0]);path(5,[13,18],[53,18],[56,2]);
  path(4,[22,36],[16,46],[43,48],[53,35],[55,10]);
  path(4,[54,-1],[54,-22],[66,-35]);path(3,[72,-1],[75,-28],[66,-36]);
  path(4,[43,30],[61,30],[70,15],[70,2]);
  // A second ring continues along the banks. The spoke axes are shared
  // with the bridge treads, navigation and compass medallion.
  for(const sign of [-1,1]){
    path(4.9,...Array.from({length:51},(_,i)=>{
      const a=.54+2.06*i/50;
      return [sign*19.6*sin(a),court.z-19.6*cos(a)];
    }));
    path(5.6,[sign*9,-19],[sign*18,-30],[sign*26,-42]);
    path(5.3,[sign*10,6],[sign*16,13],[sign*25,24]);
  }
  for(const s of spokes)path(5,[s.x*13,court.z+s.z*13],[s.x*22,court.z+s.z*22]);
  // Paved workshop aisles, public approaches and the delivery yard.
  g.fillStyle='#fff';
  for(const rect of [[-51,-43,32,11],[-49,-25.8,26,10],[-39,-31.5,18,6],[25,-35.8,13,3.6],[-51,7.1,29,14],[-45,27,19,9],
    [20,-29.5,28,11],[52,8,22,11],[50,23,24,16]])g.fillRect(...rect);
  path(4,[-12,43],[-27,34],[-33,19],[-36,9],[-36,3]);
  path(5,[-25,-37],[-25,-26],[-21,-12],[-21,4],[-25,12]);
  path(4,[50,28],[63,24],[63,4]);
  path(4,[23,-35],[23,-26],[34,-23]);
  path(4,[36,28],[52,28]);
  path(4,[-14,7],[-28,14],[-35,14]);
  path(6,[-12,60],[-12,39]);
  const walks=g.getImageData(0,0,n,n).data;
  const isPath=(x,z)=>walks[4*(Math.round(x*10+1024)+n*Math.round(z*10+1024))]>150;
  // R masks stone, G encodes dappled contact shading. Ground is divided at
  // the water edge rather than overlapped with a flat water plane.
  g.globalCompositeOperation='multiply';g.fillStyle='#ffeb00';g.fillRect(-103,-103,206,206);
  g.globalCompositeOperation='screen';g.fillStyle='#00eb00';g.fillRect(-103,-103,206,206);
  g.globalCompositeOperation='multiply';
  function shade(x,z,w,d,a=.42){
    g.save();g.translate(x,z);g.scale(w,d);
    const grad=g.createRadialGradient(0,0,.05,0,0,1);
    grad.addColorStop(0,'rgba(255,0,255,'+a+')');grad.addColorStop(1,'rgba(255,0,255,0)');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
  }
  for(const b of k.boxes)shade(b.x,b.z,b.w*1.3+.7,b.d*1.3+.7);
  for(const s of spots)shade(s.x,s.z,1.6,1.2,.55);

  const green=new T.MeshLambertMaterial();
  // Planting adds the final patches of shade before the mask is uploaded.
  function finishMask(){
    green.map=paintedTexture(c);
    green.map.flipY=false;
  }
  green.onBeforeCompile=shader=>{
    shader.uniforms.cobbles={value:pavers};
    shader.uniforms.turf={value:grass};
    shader.vertexShader='attribute vec3 cutting; varying vec3 clearance;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clearance=cutting;');
    shader.fragmentShader='varying vec3 clearance; uniform sampler2D cobbles,turf;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      if(min(clearance.x,clearance.y)>0.) discard;
      vec2 p=(vMapUv-.5)*204.8;
      float ring=length(p-vec2(0.,${court.z}));
      if (ring<${court.basin}-.035) discard;
      vec2 lane=texture2D(map,vMapUv).rg;
      // A missing mask must not turn both banks black. The mesh also
      // carries the path layout at metre resolution for that case.
      if(lane.g<.001)lane=vec2(clearance.z,.9);
      vec3 grass=texture2D(turf,p*.28).rgb;
      if(dot(grass,grass)<.000001)grass=vec3(.19,.29,.047);
      grass*=(.95+.15*sin(p.x*.76+sin(p.y))+.14*cos(p.y*.57));
      vec3 paving=texture2D(cobbles,p/4.).rgb;
      if(dot(paving,paving)<.000001)paving=vec3(.52,.375,.25);
      paving*=(.96+.05*sin(p.x*1.8-p.y)+.04*cos(p.y*2.13));
      float edge=1.-smoothstep(.035,.067,abs(abs(ring-19.5)-1.62));
      paving=mix(paving,vec3(.57,.32,.099),edge);
      diffuseColor.rgb*=mix(grass,paving,smoothstep(.12,.83,lane.r))*lane.g;
    `);
  };
  for(const s of [-1,1]){
    const geo=new T.PlaneGeometry(73,180,73,180);
    geo.name='Riverbank';
    geo.rotateX(-PI/2);geo.translate(s*45.5,0,10);
    // Interpolate the two signed clearances separately so the terrain
    // opening follows the track and ends square underneath the masonry.
    const p=geo.attributes.position,cut=new T.BufferAttribute(new Float32Array(p.count*3),3);
    geo.setAttribute('cutting',cut);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),bank=z<0?-35:23;
      cut.setXYZ(i,2.145-abs(z-railZ(x,bank)),Math.min(abs(x)-cutStart(x,bank),railEdge(x,bank)+boreDepth-abs(x)),isPath(x,z)?1:0);
      const y=bankHeight(x,z);
      p.setY(i,y-.01);geo.attributes.uv.setXY(i,.5+x/204.8,.5+z/204.8);
    }
    geo.computeVertexNormals();
    const m=new T.Mesh(geo,green);m.receiveShadow=true;scene.add(m);
  }
  const warm=new T.MeshBasicMaterial({color:0xffdc83});
  function lamp(x,y,z,h=2.82){
    k.beacon?.(x,y+h+.15,z,1.09);
    const t=y+h;
    cyl(x,y+.1,z,.16,.23,.2,iron,8);
    cyl(x,y+.37,z,.09,.136,.47,iron,8);
    cyl(x,y+h*.5,z,.045,.076,h,iron,8);
    for(const a of [.6,h-.31,h-.05,h+.41])cyl(x,y+a,z,.096,.102,.05,brass,8);
    cyl(x,t+.18,z,.19,.132,.41,warm,6);
    cyl(x,t+.44,z,.045,.252,.19,iron,6);
    cyl(x,t-.07,z,.213,.1,.13,iron,6);
    ball(x,t+.56,z,.047,.072,.047,brass);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      rod([x+.131*sin(a),t-.02,z+.131*cos(a)],[x+.194*sin(a),t+.39,z+.194*cos(a)],.014,iron,4);
    }
  }
  // Each arch spans the open water. Cut stones follow the vault above it.
  // Project the limestone in true metres across adjacent voussoirs, rather
  // than stretching the same brick on the small and large faces.
  const masonry=new T.MeshLambertMaterial({color:0xe8c197});
  const masonryTile=paint(512,(ctx,n)=>{
    ctx.fillStyle='#958274';ctx.fillRect(0,0,n,n);
    for(let row=0;row<8;row++)for(let j=-1;j<4;j++){
      const x=j*128+(row%2)*64,y=row*64;
      ctx.fillStyle='hsl(35,14%,'+(76+14*rnd())+'%)';
      ctx.fillRect(x+1,y+1,126,62);
      ctx.strokeStyle='#ffffff83';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x+2,y+60);ctx.lineTo(x+2,y+2);ctx.lineTo(x+125,y+2);ctx.stroke();
    }
    for(let i=0;i<65000;i++){
      ctx.fillStyle=i%2?'#5b37271c':'#ffffff25';
      ctx.fillRect(rnd()*512,rnd()*512,1+3*rnd(),1+2*rnd());
    }
  });
  masonryTile.wrapS=masonryTile.wrapT=T.RepeatWrapping;
  masonry.onBeforeCompile=s=>{
    s.uniforms.rock={value:masonryTile};
    s.vertexShader='varying vec3 facade;\n'+s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n facade=(instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform sampler2D rock;varying vec3 facade;\n'+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb*=texture2D(rock,vec2(facade.x+facade.z,-facade.y)*.45).rgb;');
  };
  const bridgeTile=new T.MeshLambertMaterial({map:pavers});
  // Match the vault to the same cross sections as the paved walk. Flat
  // individual blocks used to break through the sloping top at every joint.
  const vault=new T.BoxGeometry(22,1,4.66,48,1,1);
  vault.name='Footbridge vault';
  const vertices=vault.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i);
    vertices.setY(i,vertices.getY(i)>0?bridgeHeight(x):.68-3.1*(x/8)**2);
  }
  vault.computeVertexNormals();
  for(const z of crossings){
    mesh(vault,masonry,0,0,z);
    const deck=new T.PlaneGeometry(22,4.8,48,1).rotateX(-PI/2);
    deck.name='Footbridge paving';
    for(let i=0;i<deck.attributes.position.count;i++){
      const p=deck.attributes.position,x=p.getX(i);
      p.setY(i,bridgeHeight(x)+.009);
      deck.attributes.uv.setXY(i,x/4,p.getZ(i)/4);
    }
    deck.computeVertexNormals();
    const walk=new T.Mesh(deck,bridgeTile);walk.position.z=z;walk.receiveShadow=true;scene.add(walk);
    // Include the short stretches of parapet over land as well as water.
    for(const s of [-1,1])block(0,z+s*2.18,22,.46);
    for(let i=-24;i<24;i++){
      const x=(i+.5)*11/24,y=bridgeHeight(x),under=.68-3.1*(x/8)**2,ang=Math.atan(-3.1*x/121);
      for(const s of [-1,1]){
        const side=z+2.18*s;
        box(x,under+.19,side,.46,.45,.45,cream,0,0,Math.atan(-6.2*x/64));
        box(x,y+.29,side,.48,.61,.35,masonry,0,0,ang);
        box(x,y+.63,side,.482,.14,.48,cream,0,0,ang);
        if(z===16&&s===-1&&x>.4&&x<4.2)continue;
        if(i%10===0){
          box(x,y+.55,side,.62,1.1,.59,stone);box(x,y+1.1,side,.68,.14,.66,cream);
          if(i)lamp(x,y+1.14,side,1.35);
        }else{
          const cy=y+.75+.14*cos(i*.54);
          ball(x,cy,side,.41,.21,.34,i%2?0x547728:0x416337,6);

          if(i%2===0){
            rod([x,cy,side],[x+.18,cy-.57,side+s*.44],.09,0x598331,5);

          }
        }
      }
    }
  }
  for(const s of [-1,1])for(let i=-65;i<59;i++){
    if(atLanding(s,i)||crossings.some(z=>abs(i-z)<=2)||radius(9,i)<court.basin+.32)continue;
    const x=s*9.22;
    box(x,.17,i,.42,.38,.994,masonry);
    box(x,.396,i,.52,.09,.996,cream);
    if(i%6===0){
      box(x,.42,i,.56,.94,.58,stone);box(x,.91,i,.69,.1,.72,cream);
      if(i%12===0)lamp(x,1,i,1.9);
    }else if(i%3===1||i%3===-1) {
      box(x,.63,i,.37,.36,.85,0xb36439);
      ball(x,.856,i,.31,.24,.51,0x4b7828,7);

    }
  }
  for(const [x,z] of [[-16.92,19.64],[-15,12],[-18,-4],[-13,-38.45],[17,-7],[15.45,19.56],[16,-24],[26,19.7],[37,19.7],[50,8],[66,4],[-42,7],[-27,7],[-18,-41]]){
    if(radius(x,z)<court.basin+2.5)continue;
    lamp(x,ground(x,z),z);block(x,z,.32,.32);
  }
  return {isPath,shade,finishMask};
}
