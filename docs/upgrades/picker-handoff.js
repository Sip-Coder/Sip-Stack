import * as T from 'three';

// Astra reuses a vertex range: before release it holds the last delivery,
// afterwards it holds the next sprig. Split the two props in the studio
// copy so the loop reset can dissolve in place instead of crossing the arm.
export function pickerHandoff(root){
  const animate=root.userData.animate;
  const node=root.children.find(o=>o.geometry?.attributes.astraSurface &&
    Number.isFinite(o.geometry.drawRange.count));
  if(!node)return;
  const g=node.geometry;
  const {color,astraSurface}=g.attributes;
  const cane=new T.Color('#826328');
  const stem=i=>astraSurface.getX(i)===11 && Math.abs(color.getX(i)-cane.r)<.0001 &&
    Math.abs(color.getY(i)-cane.g)<.0001 && Math.abs(color.getZ(i)-cane.b)<.0001;
  // Five capped sides, twelve vertices per side. Both clusters are
  // generated from the same seed and have equal topology at every tier.
  if(!stem(0))return;
  let count=60;
  while(count<g.drawRange.count && !stem(count))count++;
  if(count*2>g.groups[0].count)return;
  function prop(name){
    const geometry=new T.BufferGeometry();
    for(const [key,a] of Object.entries(g.attributes)){
      const data=a.array.slice(count*a.itemSize,2*count*a.itemSize);
      geometry.setAttribute(key,new T.BufferAttribute(data,a.itemSize,a.normalized));
    }
    const material=node.material[0].clone();
    material.transparent=true;
    material.forceSinglePass=true;
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    mesh.frustumCulled=false;
    mesh.matrixAutoUpdate=false;
    root.add(mesh);
    // Studio finishes temporarily substitute the drawing material.
    mesh.onBeforeRender=()=>{mesh.material.opacity=mesh.userData.coverage;};
    return mesh;
  }
  const tray=prop('Previous delivery');
  animate(2.650001);
  const vine=prop('Next sprig');
  const rest=vine.geometry.attributes.position.array.slice();
  root.userData.animate=seconds=>{
    animate(seconds);
    const t=seconds%5.3;
    const base=node.geometry;
    const opaque=base.groups[0];
    const end=opaque.count;
    opaque.count=count;
    base.addGroup(2*count,end-2*count,0);
    const a=vine.geometry.attributes.position;
    a.array.set(t<=2.65?rest:base.attributes.position.array.subarray(3*count,6*count));
    a.needsUpdate=true;
    const incoming=T.MathUtils.smoothstep(t,2.40,2.90);
    for(const item of [tray,vine]){
      item.matrix.copy(node.matrix);
      item.matrixWorldNeedsUpdate=true;
      item.userData.coverage=item===tray?1-incoming:incoming;
      item.visible=item.userData.coverage>0;
    }
  };
  root.userData.animate(0);
}
