import * as T from 'three';

// Upper and lower end pairs interleave on the source mesh. The elbow
// ring follows the cuff in the buffer. Work shoulder to wrist instead.
const cuts=Array.from({length:12},(_,row)=>Array.from({length:12},(_,col)=>{
  const pair=upper=>col<2?col+2*upper:2*col+upper;
  if(row===2||row===3)return pair(3-row);
  if(row>=10)return 180+pair(11-row);
  return [36,24,0,0,264,252,240,228,216,204][row]+col;
}));
const vector=()=>new T.Vector3();
const ring=Array.from({length:12},(_,j)=>new T.Vector3(Math.sin(j*Math.PI/6),0,Math.cos(j*Math.PI/6)));
const ease=[.137,.125,0,-.102,-.124,-.078];
const ends=[0,1,8,9,10,11],folds=[.0011,-.0018,0,.0017,-.0014,.001];

// The long sleeve has one ring on a rigid half-angle joint. Transport the
// fabric from the upper arm around the elbow and down the forearm. Keep
// the authored shoulder, wrist, hand and props in their original frames.
export function foldedSleeves(actor,thread,anchors) {
  const {position:p,normal,skinIndex,restPosition:rest}=actor.geometry.attributes;
  const braid=thread.geometry.attributes.position;
  const {z:left,w:right}=actor.userData.equipPanels;
  const sides=[];
  for(let start=0;start<p.count;start++) {
    const id=skinIndex.getX(start);
    if((id!==left && id!==right) || p.getY(start)!==Math.fround(-.262)
      || p.getY(start+2)!==Math.fround(-.240) || skinIndex.getX(start+108)!==id+1)continue;
    // Reader A has a 72-vertex watch ahead of the sleeve binding.
    const lowerStart=start+(p.getY(start+144)===Math.fround(-.259)?72:0);
    if(skinIndex.getX(lowerStart+264)!==id+2 || p.getY(lowerStart+168)!==Math.fround(-.218))
      throw Error('Unknown cuff pattern');
    const arm=actor.skeleton.bones.slice(id,id+3);
    const embroidery=[];
    // Track each stitch with its original barycentric weights across
    // the deforming panel. All other support vertices are fixed.
    const edge=start+24;
    const active=i=>i>=edge && i<edge+12;
    for(const {stitch,a,b,c,x,y,z} of anchors)if(active(a)||active(b)||active(c)) {
      embroidery.push({stitch,bind:vector().fromBufferAttribute(braid,stitch),
        a:a-edge,b:b-edge,c:c-edge,x,y,z});
    }
    const cuff=Array.from({length:36},(_,i)=>vector().fromBufferAttribute(normal,lowerStart+144+i));
    sides.push({arm,start,lowerStart,embroidery,cuff,loaded:false});
    start=lowerStart+275;
  }
  if(!sides.length)return;
  if(sides.length!==2)throw Error('Unknown sleeve pattern');
  const up=vector(),fore=vector(),axis=vector(),tangent=vector(),inside=vector();
  const inUpper=vector(),inLower=vector(),inBind=vector(),radial=vector();
  const turn=new T.Quaternion(),basis=turn.clone(),half=turn.clone();
  const inv=[turn.clone(),turn.clone(),turn.clone()];
  const v=vector(),w=vector(),u=vector(),across=vector(),along=vector(),middle=vector();
  const rows=Array.from({length:12},()=>Array.from({length:12},vector));
  const pressures=new Float32Array(12);
  const pull=i=>pressures[i]||0;

  const reading=actor.userData.action==='Follow a line of text';
  // The cloth compresses over the page slightly before crossing its
  // outer edge. Preserve the cuff stitch and the wrist under it.
  function overPage(point,lower) {
    const x=point.x+lower.position.x,z=point.z+lower.position.z;
    const page=(1-T.MathUtils.smoothstep(Math.abs(x),.258,.308))*T.MathUtils.smoothstep(z,.315,.362);
    const load=.7852+.0206*page-lower.position.y-point.y;
    if(load>-.003)point.y+=T.MathUtils.smoothstep(z,.258,.306)*(load>=.003?load:(load+.003)**2/.012);
  }

  function bend(side) {
    const {arm,start,lowerStart,embroidery,cuff}=side,[upper,lower]=arm;
    const scale=upper.scale.y;
    up.subVectors(upper.position,lower.position).normalize();
    fore.set(0,-1,0).applyQuaternion(lower.quaternion);
    inside.addVectors(up,fore).normalize();
    tangent.subVectors(fore,up).normalize();
    axis.crossVectors(up,fore).normalize();
    inUpper.crossVectors(axis,up);
    inLower.crossVectors(fore,axis);
    const cosine=inside.dot(fore),sine=tangent.dot(fore);
    const contact=T.MathUtils.smoothstep(cosine,.76,.955);
    turn.setFromUnitVectors(v.copy(up).negate(),fore);
    basis.multiplyQuaternions(turn,upper.quaternion);
    half.identity().slerp(turn,.5).multiply(upper.quaternion);
    for(let i=0;i<3;i++)inv[i].copy(arm[i].quaternion).invert();

    // Compress just the inner side of the upper arm as the forearm
    // meets it. The woven service band follows the same change in cut.
    inBind.copy(inUpper).applyQuaternion(inv[0]);
    for(let j=0;j<12;j++) {
      for(const row of ends) {
        const pt=rows[row][j].fromBufferAttribute(rest,(row<2?start:lowerStart)+(row===11?168+j:cuts[row][j]));
        if(row<2) {
          if(row===1) {
            pressures[j]=-.55*contact*Math.max(0,pt.dot(inBind));
            pt.addScaledVector(inBind,pressures[j]);
          }
          pt.y+=.311;
          pt.multiply(upper.scale).applyQuaternion(upper.quaternion);
        } else {
          if(row===9)pt.y+=.008*contact;
          pt.multiply(lower.scale).applyQuaternion(basis);
          const squeeze=row===8?.51:row===9?.24:0;
          pt.addScaledVector(inLower,-squeeze*contact*Math.max(0,pt.dot(inLower)));
          if(reading)overPage(pt,lower);
        }
        pt.divideScalar(scale);
      }
      radial.copy(ring[j]).applyQuaternion(half);
      const inner=Math.max(0,radial.dot(inside)),outer=Math.max(0,-radial.dot(inside));
      const begin=rows[1][j],end=rows[8][j];
      const a=-begin.dot(tangent),b=end.dot(tangent);
      // Two cubic spans share one tangent across the bend. Allow the
      // outer fabric to extend further around the olecranon and keep
      // the compressed rows in order when the forearm approaches 145°.
      const shift=.085*inner*(b-a);
      middle.copy(radial).multiplyScalar(.051)
        .addScaledVector(inside,.07*inner*(1-sine)-.002*outer)
        .addScaledVector(tangent,shift);
      const round=cosine*outer;
      const h=Math.min(.117+.109*round,(.98+1.22*round)*(a+shift),(.98+1.22*round)*(b-shift));
      const first=Math.min(.139,1.16*(a+shift)/sine),last=Math.min(.176,1.16*(b-shift)/sine);
      for(let i=2;i<=7;i++) {
        const upperHalf=i<=4;
        const t=(upperHalf?(i-1)/3:(i-4)/4)+ease[i-2]*cosine*(1-inner),s=1-t;
        const pt=rows[i][j];
        if(upperHalf)pt.lerpVectors(begin,middle,t*t*(3-2*t))
          .addScaledVector(up,-first*t*s*s).addScaledVector(tangent,-h*s*t*t);
        else pt.lerpVectors(middle,end,t*t*(3-2*t))
          .addScaledVector(tangent,h*t*s*s).addScaledVector(fore,-last*s*t*t);
        const wrinkle=folds[i-2];
        pt.addScaledVector(radial,wrinkle*cosine*(1-.67*outer+.24*radial.dot(axis)-.35*inner*contact));
        if(reading && i>4) {
          overPage(pt.multiplyScalar(scale),lower);
          pt.divideScalar(scale);
        }
      }
    }
    if(contact || side.loaded) {
      for(const {stitch,bind,a,b,c,x,y,z} of embroidery) {
        v.copy(bind).addScaledVector(inBind,x*pull(a)+y*pull(b)+z*pull(c));
        braid.setXYZ(stitch,v.x,v.y,v.z);
      }
      side.loaded=contact>0;
      braid.needsUpdate=true;
    }
    // Bring the sleeve edge and cuff binding to the exact same ring.
    // The cuff turns with the sleeve. The wrist retains its independent
    // angle and the original ribbing sits underneath the binding.
    for(let i=0;i<cuff.length;i++) {
      const k=lowerStart+144+i;
      v.fromBufferAttribute(rest,k).multiply(lower.scale).applyQuaternion(basis);
      if(reading)overPage(v,lower);
      v.applyQuaternion(inv[1]).divide(lower.scale);
      p.setXYZ(k,v.x,v.y,v.z);
      u.copy(cuff[i]).divide(lower.scale).applyQuaternion(basis)
        .applyQuaternion(inv[1]).multiply(lower.scale).normalize();
      normal.setXYZ(k,u.x,u.y,u.z);
    }
    // Surface normals come from the bent section, in each original
    // bone's local frame. The source finish masks and UVs remain fixed.
    for(let row=1;row<=11;row++)for(let j=0;j<12;j++) {
      const part=row<=3?0:row===4?2:1,i=(part?lowerStart:start)+cuts[row][j];
      v.copy(rows[row][j]).multiplyScalar(scale);
      if(part===0)v.add(w.subVectors(lower.position,upper.position));
      v.applyQuaternion(inv[part]).divide(arm[part].scale);
      p.setXYZ(i,v.x,v.y,v.z);
      across.subVectors(rows[row][(j+1)%12],rows[row][(j+11)%12]);
      along.subVectors(rows[Math.min(11,row+1)][j],rows[row-1][j]);
      u.crossVectors(along,across).applyQuaternion(inv[part]).multiply(arm[part].scale).normalize();
      normal.setXYZ(i,u.x,u.y,u.z);
    }
  }
  const animate=actor.userData.animate;
  function drape() {
    for(const side of sides)bend(side);
    p.needsUpdate=normal.needsUpdate=true;
  }
  actor.userData.animate=t=>{animate(t);drape()};
  drape();
}
