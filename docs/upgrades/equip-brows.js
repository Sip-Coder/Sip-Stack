import * as T from 'three';

// The authored brow has nine columns with four points each. Use these
// as moving guides and keep their indices for the original finish data.
export function combBrows(root,first,headIndex){
  const {index,attributes:{position:p,color}}=root.geometry;
  const offsets=[first+623,first+735];
  const guides=[],tones=[],bones=[],weights=[];
  const tint=new T.Color();
  for(const start of offsets){
    const columns=new Map();
    for(let i=start;i<start+36;i++){
      const x=Math.abs(p.getX(i));
      if(!columns.has(x))columns.set(x,[]);
      columns.get(x).push(i);
    }
    const grid=[...columns].sort(([a],[b])=>a-b).map(([,row])=>row.sort((a,b)=>p.getY(a)-p.getY(b)));
    if(grid.length!==9||grid.some(row=>row.length!==4))throw Error('Unknown Equip brow grid');
    const anchor=(u,v,gain)=>{
      const x=T.MathUtils.clamp(8*u,0,7.999),y=T.MathUtils.clamp(3*v,0,2.999);
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      guides.push([grid[i][j],grid[i+1][j],grid[i][j+1],grid[i+1][j+1],a,b]);
      tint.fromBufferAttribute(color,grid[i][j]).multiplyScalar(gain);
      tones.push(tint.r,tint.g,tint.b);
      bones.push(headIndex,0,0,0);weights.push(1,0,0,0);
    };
    for(let k=0;k<512;k++){
      const u=.017+.97*Math.pow(k/512,1.32);
      const seed=Math.abs(Math.sin((k+start)*12.9898)*43758.5453)%1;
      const v=.03+seed*(.67+.22*u);
      const slope=.30-.27*u+.095*Math.cos(17*k);
      const length=.042+.036*u+.014*Math.cos(k*2);
      const gain=.84+.47*Math.sin(k*3.1)**2;
      anchor(u,v,gain);
      const fullness=1-T.MathUtils.smoothstep(u,.48,.94);
      anchor(u-.004-.004*fullness,v+.095+.058*fullness,gain*.95);
      anchor(u+length,v+slope,gain*1.26);
    }
  }
  for(let k=0;k<index.count;k+=3){
    const i=index.getX(k);
    if(offsets.some(start=>i>=start&&i<start+36)){
      index.setX(k+1,i);index.setX(k+2,i);
    }
  }
  const geometry=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(tones.length),3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const brow=new T.SkinnedMesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  brow.name='Brow fibres';
  brow.bind(root.skeleton,root.bindMatrix);
  brow.frustumCulled=false;
  root.add(brow);
  const {lerp}=T.MathUtils;
  return ()=>{
    for(let k=0;k<guides.length;k++){
      const [i,j,l,m,a,b]=guides[k];
      for(let c=0;c<3;c++){
        const x=lerp(p.array[3*i+c],p.array[3*j+c],a);
        const y=lerp(p.array[3*l+c],p.array[3*m+c],a);
        position.array[3*k+c]=lerp(x,y,b)+(c===2?.00013:0);
      }
    }
    position.needsUpdate=true;
  };
}
