import * as T from 'three';

const {PI,sin,cos}=Math;

// The sampling clips use one of two ceramic cups or a graduated beaker.
// Keep all original vertex slots intact for the staff finish masks. The
// replacement profile uses the same radii and has a closed underside.
function vessel(actor,cup) {
  const {index,attributes:{position,skinIndex,skinWeight,color}}=actor.geometry;
  const radius=position.getZ(48);
  const lab=radius<.04;
  const foot=position.getZ(0), lower=position.getZ(24), middle=position.getZ(36);
  const glaze=new T.MeshStandardMaterial({color:new T.Color().fromBufferAttribute(color,48),roughness:lab?.34:.23});
  const metal=new T.MeshStandardMaterial({color:new T.Color().fromBufferAttribute(color,96),roughness:.32,metalness:.36});
  function attach(name,geometry,material){
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    cup.add(mesh);
  }
  const lathe=profile=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),64);
  for(let i=0;i<index.count;i+=3) {
    const v=index.getX(i);
    if(skinIndex.getX(v)===0 && skinWeight.getX(v)===1) {
      index.setX(i+1,v);
      index.setX(i+2,v);
    }
  }
  const profile=[[0,-.049],[foot-.001,-.049],[foot,-.048],[foot,-.042],[lower,-.033],
    [middle,.003],[radius,.044],[radius*.985,.0455],[radius*.96,.046],
    [radius*.91,.045],[radius*.90,.038],[radius*.90,.012],[lower-.003,-.03],
    [foot-.003,-.039],[0,-.039]];
  attach(lab?'Sample beaker':'Glazed cup',lathe(profile),glaze);
  const outer=y=>T.MathUtils.lerp(middle,radius,(y-.003)/.041);
  attach('Gilt rim',lathe([[outer(.028)+.00018,.028],[outer(.031)+.00018,.031]]),metal);
  if(lab) {
    const ink=new T.MeshStandardMaterial({color:0x293f47,roughness:.46});
    // Printed on the curved wall, with shorter half divisions.
    for(let i=0;i<9;i++) {
      const y=-.019+i*.005;
      const r=h=>h<.003?T.MathUtils.lerp(lower,middle,(h+.033)/.036):outer(h);
      const angle=i%2?.27:.54;
      attach('Graduation',new T.CylinderGeometry(r(y+.0005)+.00017,r(y-.0005)+.00017,
        .001,10,1,true,-.27,angle).translate(0,y,0),ink);
    }
  } else {
    // Rounded ceramic return bends around the whole grip. Leave a
    // finger-width gap between the inside of the handle and the bowl.
    const loop=new T.CurvePath();
    const p=(x,y)=>new T.Vector3(x,y,0);
    loop.add(new T.LineCurve3(p(.002-foot,-.04),p(-.068,-.04)));
    loop.add(new T.QuadraticBezierCurve3(p(-.068,-.04),p(-.079,-.04),p(-.079,-.029)));
    loop.add(new T.LineCurve3(p(-.079,-.029),p(-.079,.029)));
    loop.add(new T.QuadraticBezierCurve3(p(-.079,.029),p(-.079,.04),p(-.068,.04)));
    loop.add(new T.LineCurve3(p(-.068,.04),p(.002-radius,.04)));
    attach('Ceramic handle',new T.TubeGeometry(loop,52,.007,16,false),glaze);
  }
  return {lab,wide:radius>.045};
}

export function sampleCup(actor,cup,sides,supported) {
  const {lab,wide}=vessel(actor,cup);
  // Flexion in radians, little finger through thumb. The wider bowl
  // meets the thumb sooner, and each foot has a different bearing radius.
  const cradle=[.02,.50,lab ? .437 : wide ? .497 : .514,.1,lab ? -.26 : wide ? -.10 : -.145];
  const up=new T.Vector3();
  const offset=new T.Vector3(), origin=new T.Vector3(), spin=new T.Quaternion();
  // A cup lifted to the face needs a steeper grip than one held beneath
  // a probe. Turn about the grip centre, leaving the contact pads and
  // the bottom of the cup in their own frame.
  const pitch=supported ? .27 : .14;
  const upright=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2-pitch);
  const point=(out,x,y,z)=>out.set(x,y,z).multiply(cup.scale)
    .applyQuaternion(cup.quaternion).add(cup.position);
  return {
    beaker:lab,
    pose(inspect) {
      // Seat the wrist before the arm solve. Keep each thumb pivot and
      // its knuckle frame attached when countering the exported wrist roll.
      const {grip}=sides[0], hand=grip[0];
      origin.copy(hand.position);
      spin.copy(hand.quaternion).invert().premultiply(upright).premultiply(cup.quaternion);
      point(offset,lab?-.0472:-.10265,-.019*sin(pitch),-.019*cos(pitch));
      for(const part of grip) {
        part.position.sub(origin).applyQuaternion(spin).add(offset);
        part.quaternion.premultiply(spin);
      }
      if(supported) {
        offset.set(0,-.0014*cup.scale.y,0).applyQuaternion(cup.quaternion);
        // Under the round base the supporting hand can swivel inwards
        // on the lift without ever opening a gap underneath.
        up.set(0,1,0).applyQuaternion(cup.quaternion);
        spin.setFromAxisAngle(up,-.194*inspect);
        for(const part of sides[1].grip) {
          part.position.sub(cup.position).applyQuaternion(spin).add(cup.position).add(offset);
          part.quaternion.premultiply(spin);
        }
      }
    },
    // Cradle the foot on the ring and middle fingers. Oppose the thumb
    // against the side wall while the palm swivels under the cup.
    support(f,p,pulse) {
      const axis=f===4 ? up : offset.subVectors(p[2],p[0]).cross(up).normalize();
      const angle=cradle[f]+.003*pulse;
      spin.setFromAxisAngle(axis,angle);
      for(const i of [2,6,9])p[i].sub(p[0]).applyQuaternion(spin).add(p[0]);
      if(f===1 || f===2) {
        // Flatten the next segment under load, clear of the handle return.
        spin.setFromAxisAngle(axis,-angle-.05);
        for(const i of [6,9])p[i].sub(p[2]).applyQuaternion(spin).add(p[2]);
      }
    },
    fit(f,p,pulse) {
      const place=(i,x,y,z)=>point(p[i],x,y,z);
      if(f===4) {
        if(lab) {
          place(2,-.043,.022,-.037);
          place(6,-.025,.033,-.03425);
          place(9,-.009,.029+.001*pulse,-.0395);
        } else {
          place(2,-.094,.022,-.034);
          place(6,-.080,.034,-.020);
          place(9,-.061,.037+.00034*pulse,-.01321);
        }
        return;
      }
      const y=(f-1.5)*.0167;
      const arc=(i,angle,r,dy)=>place(i,(lab?0:-.079)-r*cos(angle),y+dy,r*sin(angle));
      const start=lab?.57:.81;
      const bend=[.84,.995,1,.93][f]*(lab?.475:1.10);
      const r=lab?[.0376,.0388,.0392,.0398][f]:[.01543,.0173,.0175,.0172][f];
      arc(2,start,r,0);
      arc(6,start+bend,r,pulse*.00024);
      arc(9,start+1.74*bend+.024*pulse,r-.001,pulse*.0007);
    }
  };
}
