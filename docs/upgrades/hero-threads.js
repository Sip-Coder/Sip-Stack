// Fit a single saddle between two moving leg rings and the waistband.
// All distances below are in the character's neutral pattern space.
import * as T from 'three';

const {sin,cos,PI}=Math;
const vec=()=>new T.Vector3();
const mod=(i,n)=>(i%n+n)%n;
const point=(mesh,i)=>vec().fromBufferAttribute(mesh.geometry.attributes.position,i);
const keep=(mesh,include)=>{
  const g=mesh.geometry,src=g.index.array,out=[];
  for(let i=0;i<src.length;i+=3){
    if(include(src[i])&&include(src[i+1])&&include(src[i+2]))out.push(src[i],src[i+1],src[i+2]);
  }
  g.setIndex(out);
};

function mapped(mesh,canvas){
  const tex=new T.CanvasTexture(canvas);
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
  const m=Array.isArray(mesh.material)?mesh.material[0]:mesh.material,mat=m.clone();
  mat.onBeforeCompile=m.onBeforeCompile;mat.customProgramCacheKey=m.customProgramCacheKey;
  mat.map=tex;
  mesh.material=mat;
}

// The old border alternated by triangle. Paint the welt and stitch line
// on the actual, continuously parameterised flap so both diagonals agree.
function finishPocket(pocket,roma=false){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle=roma?'#315f55':'#ffffff';c.fillRect(0,0,384,512);
  c.fillStyle=roma?'#1b4037':'#d1bda5';c.fillRect(0,334,384,15);
  c.strokeStyle=roma?'#bc9b62':'#a08161';c.lineWidth=3;
  c.strokeRect(10,10,364,492);
  c.setLineDash([10,7]);c.strokeRect(21,21,342,470);
  c.beginPath();c.moveTo(12,356);c.lineTo(372,356);c.stroke();
  c.fillStyle=roma?'#d4ad68':'#a08161';
  for(const x of [24,360])c.fillRect(x-4,318,8,40);
  for(const [r,color] of [[20,'#705139'],[17,'#af804d'],[10,'#eac481']]){
    c.fillStyle=color;c.beginPath();c.arc(192,400,r,0,PI*2);c.fill();
  }
  if(roma){
    // The flap and its existing hem thread are in pocket space.
    const g=pocket.geometry=pocket.geometry.clone(),{position:p,color}=g.attributes;
    const uv=[];
    for(let i=0;i<p.count;i++){
      uv.push(.5+p.getZ(i)/.082,(p.getY(i)+.047)/.082);
      color.setXYZ(i,1,1,1);
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  mapped(pocket,canvas);
  pocket.geometry.clearGroups();
}

// The belt is part of Roma's rigid hip pattern. Keep its two turned
// edges intact and lay the thread on the leather between them.
function waistThread(rig,mesh){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=96;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,1536,96);
  c.fillStyle='#865632';c.fillRect(0,20,1536,76);
  c.strokeStyle='#d9ab72';c.lineWidth=4;c.setLineDash([11,7]);
  for(const y of [32,84]){
    c.beginPath();c.moveTo(0,y);c.lineTo(1536,y);c.stroke();
  }
  for(let i=0;i<3;i++){
    c.fillStyle='#542f20';c.beginPath();c.arc(82+i*54,58,7,0,2*PI);c.fill();
  }
  for(const x of [174,594,942,1362]){
    c.fillStyle='#4e3020';c.fillRect(x-25,20,50,76);
    c.fillStyle='#b47c4a';c.fillRect(x-19,20,38,76);
  }
  const g=mesh.geometry,{position:p,color}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(2*p.count),2);
  const first=17*33;
  for(let j=0;j<2;j++)for(let i=0;i<=22;i++){
    const k=first+j*23+i;
    uv.setXY(k,i/22,j?.975:.24);color.setXYZ(k,1,1,1);
  }
  g.setAttribute('uv',uv);mapped(mesh,canvas);
  const buckle=rig.root.getObjectByName('Roma hips');
  const path=new T.CatmullRomCurve3([
    vec().set(-.013,.07,.068),vec().set(-.004,.07,.071),vec().set(.006,.07,.068),vec().set(.008,.07,.062)
  ]);
  const mat=new T.MeshStandardMaterial({color:0xdab46c,roughness:.36,metalness:.52});
  const pin=new T.Mesh(new T.TubeGeometry(path,12,.00125,7),mat);
  pin.name='Belt buckle tongue';
  buckle.add(pin);
}

export function joinTrousers(rig){
  const roma=rig.name==='roma',pieces=rig.garments?.surfaces;
  const torso=rig.root.getObjectByName('Subcutaneous torso and neck');
  const anchor=torso.bindMatrix.clone().invert();
  const waist=roma?rig.root.getObjectByName('Roma fitted trouser rise and belt'):pieces['trouser-rise'][0];
  if(roma){
    waistThread(rig,waist);
    for(const side of [1,-1])finishPocket(rig.root.getObjectByName('Roma pocket '+side),true);
  }
  const pants=roma&&rig.root.getObjectByName('Roma tailored explorer clothes');
  // Roma's 32-segment waist repeats its first column. Sippy wraps
  // directly from column 27 to 0. Use a complete ring from each pattern.
  const stride=roma?33:28,top=stride*(roma?10:7),outer=roma?16:14;
  const columns=roma?24:28,rows=10;
  const hip=rig.joints.indexOf(rig.hips);
  const pos=[],indices=[],col=[],bones=[],weights=[],uv=[],matches=[];
  const v=(mesh,i)=>point(mesh,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(anchor);
  if(roma){
    // Ease the rear crest into the belt across four existing rows.
    // Keep the side seam and the leather itself at their original depth.
    const p=waist.geometry.attributes.position;
    for(const [row,trim] of [.0038,.0024,.0012,.0004].entries()){
      for(let j=0;j<stride;j++){
        const i=top+stride*row+j;
        const back=Math.max(0,-cos(j*PI/outer));
        p.setZ(i,p.getZ(i)+trim*back*back);
      }
    }
    waist.geometry.computeVertexNormals();
  }else{
    // Turn out the front hem over the lifting thigh. Both cloth faces
    // travel together and the flare tapers away before the side seam.
    const hoodie=pieces.hoodie[0],hem=hoodie.geometry;
    const {position:h,skinWeight:w,skinIndex:j}=hem.attributes;
    const original=hoodie.skeleton,body=torso.skeleton;
    const legs=[rig.thighL,rig.thighR],first=original.bones.length;
    const inverse=legs.map(bone=>body.boneInverses[body.bones.indexOf(bone)]);
    hoodie.skeleton=new T.Skeleton([...original.bones,...legs],[...original.boneInverses,...inverse]);
    const hips=original.bones.indexOf(rig.hips);
    for(let i=0;i<h.count;i++){
      const row=Math.floor(i/stride)%19;
      if(row>1)continue;
      const phi=2*PI*(i%stride)/stride;
      const taper=row?.33:1,room=Math.max(0,cos(phi))*taper;
      const wrap=T.MathUtils.smoothstep(cos(phi),-.12,.62)*(row?.50:1);
      h.setZ(i,h.getZ(i)+.008*room);
      h.setY(i,h.getY(i)+.0035*room);
      if(!wrap)continue;
      // Allow a rising knee to lift its half of the hem. A narrow
      // region across the centerline responds to both legs.
      const share=T.MathUtils.smoothstep(sin(phi),-.42,.42),lift=.44*wrap;
      j.setXYZW(i,hips,first,first+1,0);
      w.setXYZW(i,1-lift,lift*share,lift*(1-share),0);
    }
    hem.computeVertexNormals();
    const p=waist.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const phi=i%stride*2*PI/stride;
      p.setZ(i,p.getZ(i)-.012*Math.max(0,cos(phi)));
    }
  }
  const front=v(waist,top),back=v(waist,top+outer);
  const color=roma?new T.Color().fromBufferAttribute(waist.geometry.attributes.color,top):new T.Color();
  // Outer columns ascend to the waist. The remaining columns meet
  // their mirrored partner along one closed, curved center seam.
  const spine=[];
  // The joined seat replaces the buried liner in this region. Clip
  // only its concealed faces so they cannot poke through on a stride.
  const y=rig.anatomy.joints.hips.y;
  keep(torso,i=>torso.geometry.attributes.position.getY(i)>y+.014);
  for(const name of ['Left','Right']){
    const liner=rig.root.getObjectByName(name+' leg '+(roma?'skin':'liner'));
    keep(liner,i=>liner.geometry.attributes.position.getY(i)<y-.111);
  }
  const W=waist.geometry.attributes;
  for(let i=top;i<top+stride;i++){
    W.skinIndex.setXYZW(i,waist.skeleton.bones.indexOf(rig.hips),0,0,0);
    W.skinWeight.setXYZW(i,1,0,0,0);
  }
  for(const sign of [1,-1]){
    const side=sign>0?'L':'R',thigh=rig.joints.indexOf(rig['thigh'+side]);
    const leg=roma?pants:pieces['trousers-'+side][0];
    // Roma's two trouser legs share a batch with the shirt and sleeves.
    // Find each pattern by the first transverse row assigned to its shin.
    const js=leg.geometry.attributes.skinIndex;
    let start=0;
    if(roma){
      while(start<js.count&&leg.skeleton.bones[js.getX(start)]!==rig['shin'+side])start++;
      if(start===js.count)throw Error('Missing jogger '+side);
    }
    const cut=start+(roma?22*25:23*columns);
    if(roma)keep(leg,i=>i<=cut+columns||i>=start+29*25);
    else{
      pieces['trousers-'+side][1].visible=false;
      keep(leg,i=>i%(26*columns)<cut+columns);
      finishPocket(rig.root.getObjectByName('Sippy gusseted cargo pocket '+side));
    }
    const grid=[];
    for(let j=0;j<columns;j++){
      const inner=j>outer;
      const k=mod(sign*(j-(roma?2:0)),columns);
      const low=v(leg,cut+k),hi=inner?back.clone():v(waist,top+mod(sign*j,2*outer));
      if(inner){
        const u=(j-outer)/(columns-outer);
        hi.lerp(front,.5-.5*cos(PI*u));
        hi.y-=(roma?.067:.0465)*sin(PI*u);
      }
      const row=[];
      for(let i=0;i<=rows;i++){
        if(i===rows&&(inner||j===0||j===outer)&&sign<0){row.push(spine[j]);continue;}
        const t=i/rows,e=t*t*(3-2*t),ridge=sin(PI*t);
        const id=pos.length/3;
        const p=low.clone().lerp(hi,t);
        p.x=T.MathUtils.lerp(low.x,hi.x,e);
        p.z+=ridge*(roma?.0041:-.004)*cos(k*2*PI/columns);
        // Continue the outward curve into the tucked panel. The cubic
        // slope is flat at the thigh and rounds off one row below the hip.
        if(roma){
          const rear=Math.max(0,-cos(j*PI/outer));
          p.z-=.041*t*t*t*(1-t)*rear*rear;
        }
        if(!inner)p.x+=sign*ridge*.0016*sin(PI*j/outer);
        if(i===rows)spine[j]=id;
        if(i===0)matches.push({mesh:leg,index:cut+k,id});
        if(i===rows&&!inner)matches.push({mesh:waist,index:top+mod(sign*j,2*outer),id});
        const shade=1-(inner?.046:.012)*ridge;
        col.push(color.r*shade,color.g*shade,color.b*shade);
        pos.push(p.x,p.y,p.z);bones.push(hip,thigh,0,0);
        // Use a gradual weight transfer through the entire span. A
        // short, steep transition folds back on itself during the roll.
        const share=roma?t**.8:t;
        weights.push(share,1-share,0,0);
        uv.push(j/columns,t);row.push(id);
      }
      grid.push(row);
    }
    for(let j=0;j<columns;j++){
      const a=grid[j],b=grid[(j+1)%columns];
      for(let i=0;i<rows;i++){
        if(sign>0)indices.push(a[i],b[i],a[i+1],b[i],b[i+1],a[i+1]);
        else indices.push(a[i],a[i+1],b[i],b[i],a[i+1],b[i+1]);
      }
    }
  }
  keep(waist,i=>(roma?i:i%(15*stride))>=top);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  const n=g.attributes.normal;
  for(const {mesh,index,id} of matches){
    const m=mesh.geometry.attributes.normal;
    const mean=vec().fromBufferAttribute(n,id).add(vec().fromBufferAttribute(m,index)).normalize();
    m.setXYZ(index,mean.x,mean.y,mean.z);
    n.setXYZ(id,mean.x,mean.y,mean.z);
  }
  // The seat shares the trouser dye, with no leather UV chart.
  const panel=new T.SkinnedMesh(g,roma?pants.material:waist.material);
  panel.bind(torso.skeleton,torso.bindMatrix);panel.frustumCulled=false;
  panel.name='Joined trouser seat';panel.castShadow=panel.receiveShadow=true;
  rig.root.add(panel);
}
