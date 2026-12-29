import * as T from 'three';

const {sin,cos,exp,PI}=Math;
const bell=(x,y=0)=>exp(-x*x-y*y);

// An oval cap with a front and a back. Draw the helix and the branching
// inner fold as surface relief so no tube ends can emerge from the cheek.
// Local u runs toward the back of the head. Positive v is up.
function pinna(roma,side,material) {
  const rows=48, columns=72;
  const pos=[],rgb=[],index=[];
  const shade=new T.Color();
  const base=new T.Color(roma?0xd5956e:0xdfa477);
  const blush=new T.Color(roma?0xb85942:0xcd7358);
  const angle=roma?.61:.68;
  for(let j=0;j<=rows;j++){
    const latitude=PI*(j/rows-.5);
    const v=sin(latitude),width=cos(latitude);
    for(let i=0;i<columns;i++){
      const a=2*PI*i/columns;
      const u=width*sin(a),w=width*cos(a);
      const edge=Math.sqrt(u*u+v*v);
      const open=T.MathUtils.smoothstep(w,.01,.27);
      const helix=bell((edge-.813)/.118)*(1-bell((v+.84)/.32));
      const antihelix=bell((u-.356+.49*(v-.06)**2)/.146,(v-.04)/.59);
      const fork=bell((u+.8*v-.397)/.13,(v-.505)/.249);
      const bowl=bell((u+.082)/.409,(v+.093)/.431);
      const canal=bell((u+.223)/.181,(v+.138)/.154);
      const tragus=bell((u+.523)/.183,(v+.158)/.217);
      const lobe=bell(u/.642,(v+.767)/.248);
      const relief=2.44*helix+1.94*antihelix+1.12*fork-2.5*bowl-1.42*canal+2.01*tragus;
      const radial=u*(10.2+1.14*v+1.23*lobe);
      const depth=6.64*w+open*(relief+2.38*lobe);
      // The lower pad remains under the existing stud on Roma's head.
      const x=(roma?62.4:56.8)+1.47*v+1.76*lobe+sin(angle)*radial+cos(angle)*depth;
      const y=(roma?59:61)+(roma?17.5:18.3)*v+.64*u;
      const z=-.2-1.92*v-cos(angle)*radial+sin(angle)*depth;
      pos.push(.001*side*x,.001*y,.001*z);
      const warmth=.11+open*(.45*bowl+.26*canal+.12*helix+.12*lobe);
      shade.copy(base).lerp(blush,warmth).multiplyScalar(1+open*(.052*helix-.34*bowl-.39*canal));
      rgb.push(shade.r,shade.g,shade.b);
      if(!j)continue;
      const b=j*columns+i,c=j*columns+(i+1)%columns;
      const left=side>0?b:c,right=side>0?c:b;
      if(j>1)index.push(left-columns,right-columns,left);
      if(j<rows)index.push(left,right-columns,right);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(index);
  g.computeVertexNormals();
  for(let i=0;i<columns;i++){
    g.attributes.normal.setXYZ(i,0,-1,0);
    g.attributes.normal.setXYZ(columns*rows+i,0,1,0);
  }
  const mesh=new T.Mesh(g,material);
  mesh.name='Auricle '+side;
  return mesh;
}

export function earStudy(face,roma) {
  if(roma) {
    // Two ovals per side share a cached indexed batch with the head,
    // freckles and nostrils. Filter the isolated ovals by their bounds.
    // Gold hoops and posts reside in the other, metallic batch.
    const head=face.children.find(m=>m.name==='Roma face and band'&&m.material.metalness<.1);
    const g=head.geometry.clone(),p=g.attributes.position;
    const keep=[];
    const original=g.index.array;
    for(let k=0;k<original.length;k+=3){
      const a=original[k];
      if(a>=73*47 && Math.abs(p.getX(a))>.049 && p.getZ(a)<.012)continue;
      keep.push(a,original[k+1],original[k+2]);
    }
    g.setIndex(keep);
    head.geometry=g;
  } else {
    for(const n of face.children) {
      if(!n.isMesh)continue;
      const x=Math.abs(n.position.x),y=n.position.y;
      if((Math.abs(x-.055)<1e-5&&Math.abs(y-.061)<1e-5)||
          (Math.abs(x-.061)<1e-5&&Math.abs(y-.060)<1e-5))n.visible=false;
      const path=n.geometry.parameters?.path?.points;
      if(path?.length===3&&Math.abs(Math.abs(path[0].x)-.061)<1e-5&&Math.abs(path[0].y-.067)<1e-5)
        n.visible=false;
    }
  }
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.67});
  skin.userData.surfaceDetail={kind:'skin'};
  for(const side of [-1,1])face.add(pinna(roma,side,skin));
}
