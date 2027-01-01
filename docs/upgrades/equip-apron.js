import {fitHarness} from './equip-harness.js';
import * as T from 'three';

// The service towel used to share space with the front of the apron.
// Fold it over a brass rail on the side of the belt. The short inside
// leaf lies behind the outside pleats, with a woven border on the hem.
function towel(hips, trim) {
  const positions=[],colors=[],indices=[];
  const linen=new T.Color(0xf8eed9), brass=new T.Color(0xc99051);
  const fold=24, width=24, radius=.006, x=.184, y=.062, z=-.009;
  const grain=[0,.07,.18,.32,.48,.69,.77,.795,.81,.835,.86,.875,.899,.91,.96,.99,1];
  const path=[];
  for (const v of grain.slice(1).reverse()) path.push([-1,v,0]);
  for (let i=0;i<=fold;i++) path.push([0,0,Math.PI*i/fold]);
  for (const v of grain.slice(1)) path.push([1,v,0]);
  for (const [i,[leaf,v,angle]] of path.entries()) {
    for (let j=0;j<=width;j++) {
      const u=j/width-.5, crease=Math.sin(6*Math.PI*u+.7*v);
      const edge=leaf>0;
      const drop=edge ? .182 : .156;
      const border=edge && ((v>=.81 && v<=.835) || (v>=.875 && v<=.899));
      positions.push(x+(leaf || -Math.cos(angle))*radius+v*(.021+.006*crease),
        y+radius*Math.sin(angle)-v*(drop+.008*u+.003*crease),
        z+(.072+.021*v)*u);
      const c=border ? trim : edge && v===.91 ? brass : linen;
      const light=(leaf<0 ? .68 : .92)+.064*crease-(j===0 || j===width ? .13 : 0);
      colors.push(c.r*light,c.g*light,c.b*light);
      const a=i*(width+1)+j;
      if(i && j) indices.push(a-width-2,a-1,a,a,a-width-1,a-width-2);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const cloth=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}));
  cloth.name='Folded service towel';
  const rail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.145,y,z-.045),new T.Vector3(x,y,z-.044),
    new T.Vector3(x,y,z-.036),new T.Vector3(x,y,z+.036),
    new T.Vector3(x,y,z+.044),new T.Vector3(.145,y,z+.045)
  ],false,'catmullrom',.12),36,.004,10),new T.MeshStandardMaterial({color:brass,metalness:.57,roughness:.36}));
  rail.name='Towel rail';
  hips.add(rail,cloth);
}

// The host's two patch pockets were flat sheets with open sides. Fit each
// to the actual bib triangles before adding the crest. Keep the original
// fabric, thread and finish slots, including the pen and rolled edging.
function fitPockets(actor,shirt,add,quad) {
  const {index,attributes:{position:p,restPosition,skinIndex,skinWeight,color}}=actor.geometry;
  const waist=actor.userData.equipPanels.x, bib=shirt+344, pocket=shirt+539;
  const v=new T.Vector3(),hit=v.clone(),weights=v.clone();
  const ray=new T.Ray(v,new T.Vector3(0,0,-1));
  const faces=[];
  for(let i=0;i<index.count;i+=3) {
    const a=index.getX(i);
    if(a<bib || a>=bib+45)continue;
    const ids=[a,index.getX(i+1),index.getX(i+2)];
    const tri=new T.Triangle(...ids.map(k=>new T.Vector3().fromBufferAttribute(p,k)));
    const blend=ids.map(k=>skinIndex.getX(k)===waist ? 0 : skinWeight.getX(k));
    faces.push([tri,new T.Vector3(...blend)]);
  }
  function seat(i,y,lift) {
    const k=pocket+i;
    v.set(p.getX(k),y,.5);
    for(const [tri,blend] of faces) {
      if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit))continue;
      const w=tri.getBarycoord(hit,weights).dot(blend);
      skinIndex.setXY(k,waist+1,waist);
      skinWeight.setXY(k,w,1-w);
      p.setXYZ(k,hit.x,y,hit.z+lift);
      restPosition.copyAt(k,p,k);
      return;
    }
    throw Error('Missing host pocket support');
  }
  // Fold the sides and lower hem back into the bib. The free edge of
  // each return follows the same two bones as the pocket face.
  function hem(path) {
    let previous;
    const dye=new T.Color();
    for(const i of path) {
      const k=pocket+i,w=skinWeight.getX(k);
      dye.fromBufferAttribute(color,k).multiplyScalar(.68);
      v.fromBufferAttribute(p,k);
      const outer=add(v,dye,waist+1,w);
      v.z-=.008;
      const inner=add(v,dye,waist+1,w);
      if(previous)quad(previous.outer,outer,inner,previous.inner);
      previous={outer,inner};
    }
  }
  // Start above the waistband turn. Carry the gold binding and centre
  // seam with the panel rather than leaving them in the old pocket plane.
  for(let j=0;j<9;j++) {
    const low=j<2?j:2*j,high=j<2?j+2:2*j+1;
    const lift=.0054+.0006*(1-((j-4)/4)**2);
    seat(low,.060,.004);
    seat(high,.150,lift);
    seat(18+low,.143,lift+.002);
    seat(18+high,.150,lift+.002);
  }
  for(let i=36;i<46;i++) {
    const lower=p.getY(pocket+i)<.1;
    const relief=p.getZ(pocket+i)-(lower?.149:.142);
    seat(i,lower?.060:.145,(lower?.0055:.0075)+relief);
  }
  hem([2,0,1,4,6,8,10,12,14,16,17]);

  // The dairy uniform has only the waist pocket. On the pen pocket the
  // middle row turns at the chest ridge so the panel follows the fold.
  if(p.getY(pocket+46)<.2 || p.getY(pocket+46)>.24)return;
  for(const i of [46,47,50])seat(i,p.getY(pocket+i),.0051);
  for(const i of [48,49,51])seat(i,.302,i===49?.0055:.004);
  for(const i of [52,53,54])seat(i,p.getY(pocket+i),i===53?.0058:.005);
  for(let i=55;i<63;i++) {
    const left=p.getX(pocket+i)<-.06;
    const relief=p.getZ(pocket+i)-(left?.139:.159);
    seat(i,p.getY(pocket+i),.006+relief);
  }
  hem([52,48,46,47,50,51,54]);
}

// The Equip export preserves the order of the garment strips, but tools
// precede them and vary in size. Locate the shirt's first two rings and
// the start of the skirt by their bind pose, never by a character ID.
export function fitApron(actor,add,quad,host) {
  const {index,attributes:{position:p,color,skinIndex,skinWeight}}=actor.geometry;
  const waist=actor.userData.equipPanels.x;
  let shirt,skirt;
  for(let i=0;i<p.count;i++) {
    if(skinIndex.getX(i)===waist && !p.getX(i) && p.getY(i)===Math.fround(.041)
      && p.getY(i+2)===Math.fround(.080)) shirt=i;
    if(skinIndex.getX(i)===waist+2) {skirt=i;break;}
  }
  if(shirt===undefined || skirt===undefined) throw Error('Missing apron panels');
  const belt=shirt+296, bib=belt+48;
  // The tie is a 16-sided band, narrower at the top. Tuck the actual
  // shirt and trouser rings beneath it, including the return at the back.
  for(const first of [shirt,skirt-96]) {
    for(let i=first;i<first+(first===shirt ? 48 : 96);i++) {
      const y=p.getY(i), x=p.getX(i), z=p.getZ(i);
      if(y<.04) continue;
      const radius=Math.hypot(x/.164,z/.122);
      const scale=Math.min(1,.948/radius);
      p.setXYZ(i,x*scale,y,z*scale);
    }
  }
  // Sew each side return to the five matching bib corners. The two
  // pieces share their hip/chest blend but can differ by several mm.
  for(const [a,b] of [[0,100],[2,101],[18,104],[27,107],[36,110],
                       [16,162],[17,164],[26,168],[35,171],[44,174]]) {
    p.copyAt(bib+b,p,bib+a);
  }

  // The tray carriers' long skirts follow the front knee. Keep the pocket
  // on the uninterrupted panel below the bend rather than bridging it.
  if(actor.userData.action==='Carry a tray') {
    for(let i=skirt+72;i<skirt+108;i++) {
      p.setY(i,p.getY(i)-.09);
      skinWeight.setXY(i,1,0);
    }
  }

  // Only the pen-pocket uniform has the extra towel and border block.
  // Retire its triangles, keeping the array order for the finish masks.
  const first=bib+258;
  if(p.getY(first)===Math.fround(-.104) && p.getY(first+16)===Math.fround(.072)) {
    for(let i=0;i<index.count;i+=3) {
      const a=index.getX(i);
      if(a<first || a>=first+48) continue;
      index.setX(i+1,a);
      index.setX(i+2,a);
    }
    towel(actor.skeleton.bones[waist],new T.Color().fromBufferAttribute(color,belt));
  }
  fitHarness(actor,shirt,add,quad);
  if(host) fitPockets(actor,shirt,add,quad);
}
