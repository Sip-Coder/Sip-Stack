import * as T from 'three';

const {sin,cos,abs,min,max,PI}=Math;
const {smoothstep,lerp}=T.MathUtils;
const bell=x=>Math.exp(-x*x);

// The waistcoat is cut on the shirt's own pattern. u wraps around the
// ribs in panel widths (0 at the placket, 21 at the back seam), v counts
// the original section rings from the hip. At the armhole the two layers
// share a bone palette but each has a separate edge and normal.
export function waistcoat(worker,row) {
  const body=worker.tiers[0][0],base=body.geometry.attributes;
  const {position,normal,skinIndex,skinWeight}=base;
  const porter=row.image.endsWith('cast-porter.webp');
  const cooper=row.image.endsWith('cast-cooper.webp');
  const pier=row.image.endsWith('cast-pier-hand.webp');
  const guest=!porter&&!cooper&&!pier;
  const wool=new T.Color(porter?0x614532:cooper?0x564433:pier?0x354953:0x504337);
  const welt=wool.clone().multiplyScalar(1.38);
  const shadow=wool.clone().multiplyScalar(.41);
  const brass=new T.Color(pier?0xc5b092:0xdbae63);
  const shirt=new T.Color(porter?0xac644d:0xd8ddca);
  const neckline=guest?18.6:pier?20.1:19.55;
  // High-resolution bodice layout from life/appearance.js.
  const ring=42;
  if(base.uv.getX(ring)!==0 || Math.abs(base.uv.getY(ring)-1/30)>.0001)
    throw Error('Unknown Village bodice pattern');

  // Round the armhole's top fold over the shoulder bridge.
  for(let pass=0;pass<3;pass++) {
    const src=position.array.slice(0,30*ring*3);
    for(let row=28;row<=29;row++)for(const side of [-1,1])for(let j=5;j<=16;j++){
      const i=row*ring+(j*side+ring)%ring;
      for(let k=0;k<3;k++) {
        const m=i*3+k;
        position.array[m]=.50*src[m]+.25*(src[m-3]+src[m+3]);
      }
    }
  }
  // Ease the close-set underarms where the sleeve meets the side.
  for(let i=0;i<31*ring;i++) {
    const x=position.getX(i),y=position.getY(i);
    const pit=smoothstep(abs(x),.126,.213)*bell((y-1.222)/.122);
    position.setX(i,x*(1-.199*pit));
    const row=Math.floor(i/ring);
    // Keep the front panels on the ribs instead of pulling the
    // shoulder forward on every reach. Ease into the sleeve seam.
    if(y>1.166&&y<1.472) {
      const side=abs(i%21-10.5);
      const sleeve=smoothstep(y,1.255,1.387)*(1-smoothstep(side,3.3,5.37))*(1-smoothstep(row,26,28));
      const f=(1-.60*sleeve)*smoothstep(y,1.16,1.228);
      const root=worker.rig.chest;
      let k=0;
      for(let j=1;j<4;j++)if(skinIndex.getComponent(i,j)===root)k=j;
      if(f) {
        skinIndex.setComponent(i,k,root);
        for(let j=0;j<4;j++)skinWeight.setComponent(i,j,lerp(skinWeight.getComponent(i,j),k===j?1:0,f));
      }
    }
    // Flatten the shirt tuck under the waistband.
    if(row>=4&&row<=12) {
      const t=(row-3)/10;
      position.setY(i,lerp(.964,1.048,t));
      for(const k of [0,2]){
        const at=3*ring+i%ring;
        position.setComponent(i,k,lerp(position.getComponent(at,k),position.getComponent(at+10*ring,k),t));
      }
    }
  }
  body.geometry.computeVertexNormals();
  position.needsUpdate=skinIndex.needsUpdate=skinWeight.needsUpdate=true;
  // Restore the shirt behind the cut-outs, including the V opening.
  for(let i=0;i<31*ring;i++){
    const y=position.getY(i),x=position.getX(i);
    if(y<1.026){
      if(y>.986)base.color.setXYZ(i,.078,.042,.025);
      continue;
    }
    const press=position.getZ(i)>0?bell(x/.018):0;
    const f=.91-.21*press-.22*bell((y-1.302)/.083)*smoothstep(abs(x),.132,.202);
    base.color.setXYZ(i,f*shirt.r,f*shirt.g,f*shirt.b);
  }
  base.color.needsUpdate=true;

  const points=[],colors=[],uv=[],joints=[],weights=[],indices=[],kind=[];
  const p=new T.Vector3(),n=p.clone(),temp=p.clone();
  // Interpolate only across the actual triangle, including its diagonal.
  // Retain the four strongest influences, preserving normalized weights.
  function add(u,v,bias,ink,factor=1,edge=-1,metal=false) {
    const a=Math.floor(u),b=Math.floor(v),i=b*ring+(a+ring)%ring,j=b*ring+(a+1+ring)%ring;
    const x=u-a,y=v-b;
    const tri=x+y<=1?[i,j,i+ring]:[j+ring,i+ring,j];
    const mix=x+y<=1?[1-x-y,x,y]:[x+y-1,1-x,1-y];
    p.set(0,0,0);n.set(0,0,0);
    const w=new Map();
    for(let k=0;k<3;k++){
      const id=tri[k],f=mix[k];
      if(!f)continue;
      p.addScaledVector(temp.fromBufferAttribute(position,id),f);
      n.addScaledVector(temp.fromBufferAttribute(normal,id),f);
      for(let m=0;m<4;m++) {
        const joint=skinIndex.getComponent(id,m);
        const weight=f*skinWeight.getComponent(id,m);
        if(weight)w.set(joint,(w.get(joint)||0)+weight);
      }
    }
    const ranked=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);
    const sum=ranked.reduce((s,item)=>s+item[1],0);
    for(let k=0;k<4;k++){
      joints.push(ranked[k]?.[0]??0);
      weights.push((ranked[k]?.[1]??0)/sum);
    }
    u=u>21?u-42:u;
    const turn=smoothstep(abs(u),8,12);
    const dart=bell((abs(u)-3-.55*sin(v*.35))/.29)*bell((v-15)/4.8);
    const waist=sin(1.36*v+PI*u*4/21+sin(PI*u*7/21))*bell((v-14)/2.9);
    const press=bell((u+.4)/.24)*smoothstep(v,8,13);
    const relief=.0065+.00165*waist-.00145*dart+.0019*press-.0017*smoothstep(v,26,29);
    p.addScaledVector(n.normalize(),relief+bias);
    points.push(p.x,p.y,p.z);
    const f=factor*(metal?1:1+.135*waist-.27*dart-.119*turn);
    colors.push(ink.r*f,ink.g*f,ink.b*f);
    uv.push(u,edge);
    kind.push(metal?5:1);
    return kind.length-1;
  }

  // Leave the original armhole open. The narrow bridge above each
  // shoulder crosses on the last continuous rings below the collar.
  function corner(a,b,r) {
    return min(a,b)-.25*r*(max(0,1-abs(a-b)/r)**2);
  }
  function allowance(u,v) {
    const x=abs(u),side=abs(x-10.5);
    const lapel=neckline+2.81*x;
    const yoke=27.5+1.43*smoothstep(x,2.9,6)-1.61*smoothstep(x,15.4,19.45);
    const hem=7.78-4.61*bell((x-1.52)/1.59)-.29*bell(x/5);
    const hole=corner(corner(5.88-side,28.43-.011*side*side-v,1.93),v-18.56-.127*side*side,1.89);
    return min(v-hem,corner(lapel,yoke,1.32)-v,-hole);
  }
  // Clip and weld the sampled panel boundaries only once at construction.
  const cache=new Map();
  function sample(u,v,d=allowance(u,v)) {
    const key=Math.round(u*1e5)+':'+Math.round(v*1e5);
    if(!cache.has(key))cache.set(key,{u,v,d});
    return cache.get(key);
  }
  function face(tri) {
    const poly=[];
    for(let k=0;k<3;k++) {
      const a=tri[k],b=tri[(k+1)%3];
      if(a.d>=0)poly.push(a);
      if((a.d<0)===(b.d<0))continue;
      const f=a.d/(a.d-b.d);
      poly.push(sample(lerp(a.u,b.u,f),lerp(a.v,b.v,f),0));
    }
    if(poly.length<3)return;
    for(const a of poly)a.id??=add(a.u,a.v,a.d===0?-.00065:0,wool,1,a.d);
    for(let k=2;k<poly.length;k++)indices.push(poly[0].id,poly[k-1].id,poly[k].id);
    // Turn in the lining instead of leaving a paper-thin edge.
    for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length];
      if(a.d!==0||b.d!==0)continue;
      const inner=q=>q.inset??=add(q.u,q.v,-.0074,shadow);
      indices.push(b.id,a.id,inner(a),inner(a),inner(b),b.id);
    }
  }
  for(let v=2;v<29.5;v+=.5)for(let u=-21;u<21;u+=.5) {
    const a=sample(u,v),b=sample(u+.5,v),c=sample(u,v+.5),d=sample(u+.5,v+.5);
    face([a,b,c]);face([c,b,d]);
  }
  const panel=kind.length;
  // All trims use the same cut. A welt swells off the fabric, rolls over
  // and returns into the seam. The rear cinch curves around the spine.
  function grid(cols,rows,vertex) {
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const a=vertex(i/cols,j/rows,j);
      if(i&&j)indices.push(a-cols-2,a-cols-1,a-1,a-1,a-cols-1,a);
    }
  }
  const weltEdge=[-.001,.0027,.0041,.0042,.0027,-.001];
  function strip(u0,u1,v,h,tilt,ink=welt) {
    grid(16,5,(s,t,j)=>add(lerp(u0,u1,s),v+(t-.5)*h+(s-.5)*tilt,
      weltEdge[j]*min(1,18*s,18*(1-s)),ink,j===1?.72:j===4?1.14:1));
  }
  for(const side of [-1,1]){
    const mid=side*3.21;
    strip(mid-1.83,mid+1.83,15.2,.62,.49*side);
  }
  strip(16.4,25.6,14.62,1.05,0);
  // Lap the left front over the right. The bottom button is left above
  // the split hem to let the coat open over the belt when bending.
  grid(7,30,(s,t)=>add(lerp(-.51,.35,s),lerp(7.98,neckline-.05,t),
    .0019*sin(s*PI)+.001, s<.13?shadow:wool,1.04));
  if(!pier) {
    const mid=2.86;
    grid(12,12,(s,t)=>add(mid+2.7*(s-.5),18.95+3*t+.32*s,
      .0013+sin(s*PI)*(.0016+.0016*t)*min(1,6*t),welt,s<.09||s>.91||t<.08?.61:1));
    strip(mid-1.4,mid+1.4,22.12,.39,.32,shadow);
    if(cooper) {
      // Carpenter's pencil nested under the outer welt.
      const cedar=new T.Color(0xb37237),sharpened=new T.Color(0xe0ab6e);
      grid(8,6,(s,t,j)=>add(3.27+.15*cos(2*PI*s)*(j===6?.185:1),
        22.09+[0,.08,.89,1.04,1.13,1.36,1.69][j],.0024+.0027*sin(2*PI*s),
        j===6?shadow:j===5?sharpened:cedar,1));
    }
    if(guest) {
      const ivory=new T.Color(0xf0dec2);
      grid(18,4,(s,t)=>add(1.74+2.19*s,21.98+.3*s+t*(.52+.52*abs(sin(PI*2*s))),
        .0032+.0013*cos(PI*5*s),ivory,.93+.21*cos(PI*5*s)));
    }
  }
  const hardware=kind.length;
  // Dished metal caps, with a rolled lip and a darker inset disk.
  function stud(u,v,rx,ry) {
    const radii=[.84,1,1,.86,.74,.047],heights=[.001,.0043,.0062,.007,.0057,.0063];
    grid(16,5,(s,t,j)=>add(u+rx*cos(2*PI*s)*radii[j],v+ry*sin(2*PI*s)*radii[j],
      heights[j],brass,j===4?.62:1,-1,true));
  }
  for(let i=0;i<4;i++)stud(0,14.25+i*(neckline-15.12)/3,.237,.266);
  for(const s of [-1,1])stud(21+s*1.18,14.62,.143,.19);
  const round=t=>Math.sign(t)*abs(t)**.35;
  grid(32,6,(s,t)=>add(21+(.65+.075*cos(2*PI*t))*round(cos(2*PI*s)),
    14.62+(.58+.083*cos(2*PI*t))*round(sin(2*PI*s)),
    .0049+.002*sin(2*PI*t),brass,1,-1,true));
  if(porter)for(const side of [-1,1])stud(2.86+side*1.15,21.65+side*.11,.12,.146);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('tissue',new T.Float32BufferAttribute(kind,1));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.userData={panel,hardware};
  const material=body.material.clone();
  material.side=T.DoubleSide;
  const source=body.material;
  material.customProgramCacheKey=()=>source.customProgramCacheKey()+'-waistcoat';
  material.onBeforeCompile=(shader,renderer)=>{
    source.onBeforeCompile(shader,renderer);
    shader.vertexShader='varying vec2 cut;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncut=uv;');
    shader.fragmentShader='varying vec2 cut;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float edge=cut.y;
      float along=780.*(restPoint.y+.024*cut.x);
      float mask=1.-smoothstep(.027,.16+min(.22,fwidth(edge)),abs(edge-.284));
      float dash=.5+.5*cos(along)*(1.-smoothstep(.7,2.9,fwidth(along)));
      // Alternating twill, grain aligned to the cloth and filtered at distance.
      float zigzag=abs(fract(cut.x*2.)-.5);
      float stripe=sin(17.*zigzag+580.*restPoint.y);
      float weave=stripe*(1.-smoothstep(.5,2.6,fwidth(cut.x)*34.+fwidth(restPoint.y)*580.));
      float piping=1.-smoothstep(.019,.102+min(.18,fwidth(edge)),abs(edge-.085));
      float pleat=exp(-90.*(21.-abs(cut.x))*(21.-abs(cut.x)));
      diffuseColor.rgb*=1.+.19*weave-.43*piping-.31*pleat;
      diffuseColor.rgb+=mask*(.24+.76*dash)*vec3(.27,.168,.071);
      `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        if(substance>4.5)metalnessFactor=.51;
      `);
  };
  const layer=new T.SkinnedMesh(geo,material);
  layer.name='Fitted waistcoat';
  layer.userData.villageImage=row.image;
  layer.userData.dualPalette=body.userData.dualPalette;
  layer.frustumCulled=false;
  layer.bind(body.skeleton,body.bindMatrix);
  layer.onBeforeRender=body.onBeforeRender;
  layer.onBeforeShadow=body.onBeforeShadow;
  layer.customDepthMaterial=body.customDepthMaterial;
  layer.customDistanceMaterial=body.customDistanceMaterial;
  body.parent.add(layer);
}
