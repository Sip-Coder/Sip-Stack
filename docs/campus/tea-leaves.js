import {paintContext,paintedTexture} from './surface-texture.js';
import {seeded} from './seeded.js';

// The rib and lateral veins follow the blade's UVs as it curls in the rollers.
function leafSurface(T){
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=192;
  const c=paintContext(canvas),random=seeded(830);
  const wash=c.createLinearGradient(0,0,0,192);
  ['#e7edc5','#f9ffe4','#c7d8bf','#f4f8c9','#d6e5af'].forEach((v,i)=>wash.addColorStop(i/4,v));
  c.fillStyle=wash;
  c.fillRect(0,0,512,192);
  for(const side of [-1,1]){
    for(let x=50+side*9;x<500;x+=42+random()*14){
      for(let i=0;i<2;i++){
        c.beginPath();
        c.moveTo(x+i*4,96);
        c.bezierCurveTo(x+42+i*4,96+side*29,x+43+i*4,96+side*75,x+114,96+side*90);
        c.lineWidth=i?3:5;
        c.strokeStyle=i?'#ffffdfdd':'#34452050';
        c.stroke();
      }
    }
  }
  for(let i=0;i<2800;i++){
    c.fillStyle=random()<.5?'#fffdcf38':'#0f3b1924';
    c.fillRect(random()*512,random()*192,1+random()*3,1);
  }
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

function blade(T,rolled){
  const p=[],uv=[],colors=[],index=[];
  const cross=[-1,-.55,-.04,0,.04,.55,1];
  for(let i=-1;i<=36;i++){
    // A short stalk, fine teeth at the margins and a swept, tapering tip.
    const t=i/36,arc=Math.sin(Math.PI*Math.max(0,t));
    const width=i<=0?.011:.19*arc**.83*(1.1-.28*t);
    const twist=rolled?Math.sin(9*t)*1.35:t-.4;
    for(const v of cross){
      const edge=Math.abs(v)===1,notch=edge&&i%2===1;
      const across=width*v*(notch?.91:1);
      const fold=rolled?width*v*v*.62:-width*Math.abs(v)*.32;
      const y=arc*.09+.022*Math.sin(10*t)+fold*Math.cos(twist)-across*Math.sin(twist);
      const z=.05*t*t+fold*Math.sin(twist)+across*Math.cos(twist);
      const n=p.length/3,k=cross.length;
      p.push(t-.5+(notch?-.008:0),y,z);
      uv.push(Math.max(0,t),.5+v*.5);
      if(i<0||v===0)colors.push(2.7,2.15,1.38);
      else if(edge)colors.push(1.6,1.45,.94);
      else colors.push(.79+t*.43,1+t*.36,.85);
      if(i>=0&&v!==-1)index.push(n-k-1,n-k,n,n-k-1,n,n-1);
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',p,3],['uv',uv,2],['color',colors,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function teaLeaves({T,model,partRoot},kind){
  // The demonstration also contains smaller blue airflow particles.
  const leaves=partRoot.children.filter(o=>o.userData.demoParticle && o.geometry.parameters?.radius>.04);
  const fresh=kind==='withering',geometry=blade(T,!fresh),material=leaves[0].material;
  Object.assign(material,{side:T.DoubleSide,vertexColors:true,roughness:.57,map:leafSurface(T)});
  for(const g of new Set(leaves.map(o=>o.geometry)))g.dispose();
  const random=seeded(1826);
  if(!fresh&&kind!=='oxidation'){
    // Keep each moving particle on the original path through the drum or screen.
    geometry.rotateY(Math.PI/2).scale(.18,.24,kind==='sieve'?.09:.12);
    if(kind==='dryer')material.color.setHex(0x904823);
    if(kind==='sieve')material.color.setHex(0x573323);
    for(const leaf of leaves){
      leaf.geometry=geometry;
      leaf.rotation.y=random()*Math.PI;
    }
    return;
  }

  // One instanced draw for the shallow bed. The original animation still
  // drives moisture loss and the shared green-to-copper oxidation colour.
  partRoot.remove(...leaves);
  model.pitch=.87; // Look over the rim at the leaf bed.
  const layers=fresh?2:4;
  const bed=new T.InstancedMesh(geometry,material,16*7*layers);
  bed.name='Tea leaf bed';
  bed.position.y=1.154;
  const leaf=new T.Object3D(),color=new T.Color();
  for(let i=0;i<bed.count;i++){
    const layer=Math.floor(i/112),length=(.22+random()*.13)*(fresh?1:.74);
    const x=(i%16-7.5+(random()-.5)*.72)*.152;
    const z=(Math.floor(i/16)%7-3+(random()-.5)*.72)*.155;
    leaf.position.set(x,.016+layer*(fresh?.036:.022)+random()*.016,z);
    leaf.rotation.set((random()-.5)*.55,random()*Math.PI*2,(random()-.5)*.28,'YXZ');
    leaf.scale.set(length,length*(.7+random()*.55),length*(.74+random()*.45));
    leaf.updateMatrix();
    bed.setMatrixAt(i,leaf.matrix);
    const tone=(.66+random()*.76)*(layer===0?.67:1);
    bed.setColorAt(i,color.setRGB(tone*(.62+random()*.61),tone*1.12,tone*.75));
  }
  partRoot.add(bed);
  if(fresh){
    const update=model.update;
    model.update=(...args)=>{
      update(...args);
      bed.scale.y=leaves[0].scale.y/.4;
    };
  }
}
