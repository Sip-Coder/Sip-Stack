import * as T from 'three';

const {sin,cos,PI} = Math;
const pulse = x => Math.max(0,cos(x)) ** 12;

// Equip stores independent transforms in model space. Rotate a set of
// related parts about a landmark on the first part, given in bind space.
// This keeps eyes, ears and markings registered when the skull turns.
function hinge(bones, indices, x,y,z) {
  const parts = indices.map(i => bones[i]);
  const [anchor] = parts;
  const pivot = new T.Vector3(), q = new T.Quaternion(), angles = new T.Euler();
  return (pitch,yaw,roll) => {
    pivot.set(x,y,z).multiply(anchor.scale).applyQuaternion(anchor.quaternion).add(anchor.position);
    q.setFromEuler(angles.set(pitch,yaw,roll));
    for (const part of parts) {
      part.position.sub(pivot).applyQuaternion(q).add(pivot);
      part.quaternion.premultiply(q);
    }
  };
}

function equip(root,id) {
  const b = root.skeleton.bones;
  if (id < 3) {
    const butterfly = id === 2;
    const bank = butterfly ? 5 : id ? 3 : 2;
    // The primaries trail the armwing. Rotate the entire pair at the
    // shoulder before adding the wrist sweep, and steer with the tail.
    const wings = [-1,1].map((side,i) => {
      const j = 1 + i * (butterfly ? 2 : 3);
      const flap = hinge(b,[j,j+1],side*(butterfly ? .003 : .011),.004,0);
      const tip = hinge(b,[j+1],side*(butterfly ? .004 : .085),.005,0);
      const tail = !butterfly && hinge(b,[j+2],0,.002,-.051);
      return (t,turn) => {
        const beat = t * (butterfly ? 20 : id ? 14 : 6);
        flap(.06*cos(beat),0,side*.14*sin(beat) + turn*.06);
        tip(.08*sin(beat),side*.105*cos(beat-.57),side*.095*sin(beat-.8));
        if (tail) tail(.12*cos(t*bank),turn*.21,0);
      };
    });
    return t => {
      const turn = sin(bank*t);
      root.rotation.set(.084*cos(bank*t),.09*turn,-.16*turn);
      for (const wing of wings) wing(t,turn);
    };
  }
  if (id < 5) {
    const head = hinge(b,[1],0,.13,.036), tail = hinge(b,[2],0,.123,-.076);
    return t => {
      const turn = .32 * sin(3*t) + .16 * cos(7*t+id);
      head(-.095 * pulse(4*t),turn,-.17*sin(3*t));
      tail(.21 * sin(6*t),-.4*turn,0);
    };
  }
  if (id === 5) {
    const head = hinge(b,[2,3,4,5,12],0,.255,.205);
    const ear = hinge(b,[5],-.05,.334,.226);
    const tail = hinge(b,[24,23,22,21,20,19],0,.26,-.217);
    const tip = hinge(b,[21,20,19],0,.26,-.395);
    return t => {
      head(-.087*pulse(3*t),.22*sin(2*t),.078*sin(3*t));
      ear(-.32*pulse(5*t),0,.13*cos(3*t));
      tail(.18*sin(2*t),-.18*cos(2*t),0);
      tip(.15*sin(4*t-.77),.28*cos(3*t-.95),0);
    };
  }
  if (id === 6) {
    const head = hinge(b,[14,15,16,17,18,19,20,21],0,1.27,1.28);
    const jaw = hinge(b,[17],0,1.16,1.39);
    const ear = hinge(b,[20,21],.125,1.34,1.29);
    const tail = hinge(b,[22,23],0,1.357,-.882);
    return t => {
      head(-.08*pulse(3*t),.105*sin(3*t),.061*cos(4*t));
      jaw(.034+.032*sin(14*t),.045*cos(14*t),0);
      ear(.095*cos(7*t),.27*pulse(5*t),.33*pulse(8*t));
      tail(0,0,.22*cos(6*t));
    };
  }
  if (id < 9) {
    const head = hinge(b,[2,3,4,5,6,9],0,.20,.09);
    const a = hinge(b,[6],-.03,.27,.084), c = hinge(b,[9],.03,.27,.084);
    const nose = hinge(b,[5],0,.21,.212);
    return t => {
      head(-.088*pulse(4*t),.198*sin(2*t),.055*cos(3*t));
      a(.22*pulse(6*t),0,.13+.09*cos(5*t));
      c(-.18*pulse(5*t),0,-.1-.13*cos(4*t));
      nose(.24*sin(29*t),0,0);
    };
  }
  const neck = hinge(b,[1,2],0,.118,.107), tail = hinge(b,[3],0,.13,-.195);
  return t => {
    root.rotation.set(.035*sin(8*t),.11*sin(3*t),.062*cos(8*t));
    neck(-.084*pulse(4*t),.26*cos(3*t+.41),0);
    tail(.127*sin(7*t),.21*cos(12*t),0);
  };
}

// The pasture skeleton is hierarchical. Leave the trunk and all four
// terrain solves intact while a sound draws one ear, then the animal's gaze.
function pasture(animal,id) {
  const b = animal.skeleton.bones;
  const calf = id % 2, cow = id >= 4, fringe = id >= 6 ? 1 : 0;
  const [,neck,head] = b;
  const ears = cow ? [b[5+fringe], b[7+fringe]] : [b[5], b[6]];
  const bell = b[cow ? 8+fringe : 4], tail = b[cow ? 9+fringe : 3];
  return time => {
    const t = time * (calf ? 1.42 : 1) + id;
    const listen = pulse(.95*t), turn = .25 * sin(.83*t) + .18 * listen;
    neck.rotation.y += turn * .52;
    head.rotation.y += turn;
    head.rotation.x -= .14 * listen;
    head.rotation.z += .073 * cos(t*1.38);
    ears[0].rotation.x = -.32 * pulse(2.2*t) - .13 * listen;
    ears[1].rotation.x = -.24 * pulse(2.2*t-.51);
    bell.rotation.y = -.24 * sin(.83*t-.39);
    if (cow) {
      b[3+fringe].rotation.y = .066 * sin(6.3*t);
      tail.rotation.z += .22 * pulse(2.16*t);
    } else {
      tail.rotation.x = .22 * cos(4*t);
    }
  };
}

// In the Village the flock steers towards neighbours by integrating velocity.
// Isolate the bird in a reproducible bank, landing, hop and takeoff while
// retaining the authored wing folding and the same 27-second perch schedule.
function villageBird(group,bird,name) {
  const head = bird.getObjectByName('bird head');
  const wings = [-1,1].map(side => ({
    side, wing:bird.getObjectByName('wing'+side), tip:bird.getObjectByName('wrist'+side)
  }));
  const rate = {Gull:5.9,Swallow:11.7,Kingfisher:16.3,Finch:14.4}[name];
  return t => {
    const clock = (t+10)%27;
    const flight = T.MathUtils.smoothstep(clock,7,9) * (1-T.MathUtils.smoothstep(clock,22,27));
    const bank = flight * .37 * sin(.89*t);
    group.position.set(0,0,0);
    const hop = sin(PI*T.MathUtils.clamp((clock-3.2)/.36,0,1));
    bird.position.set(0,bird.scale.y*.13*hop,0);
    bird.rotation.set(.08*flight*cos(1.43*t),.44*flight*sin(.89*t-.51),bank,'YXZ');
    head.rotation.y += .21*sin(2.4*t) - bank;
    head.rotation.z = -.65*bank + (1-flight)*.14*sin(4*t);
    for (const {side,wing,tip} of wings) {
      const drive = flight * side;
      wing.rotation.x = drive * .105*cos(rate*t);
      wing.rotation.z += drive*.175*sin(rate*t);
      tip.rotation.z += drive*.24*sin(rate*t-.82);
      tip.rotation.y += drive*.13*cos(rate*t-.43);
    }
  };
}

function campusSwimmer(mesh,id) {
  const p = mesh.geometry.attributes.position;
  const ray = id === 17;
  const yaw = mesh.rotation.y;
  return t => {
    const turn = sin(.86*t);
    mesh.rotation.set(.22*turn,yaw+.31*sin(.86*t-.35),.098*cos(1.78*t),'YXZ');
    if (!ray) mesh.children[0].rotation.y += .25*sin(.86*t+.47);
    // swim() has already regenerated this tick's local surface. Cup the ray's
    // wing tips on the downbeat, or carry the seal's turn into its hind fins.
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i);
      if (ray) {
        const tip = Math.min(1,Math.abs(z)/1.68);
        p.setY(i,p.getY(i) + tip**3 * (.155*cos(2.17*t+x) + .11*turn*Math.sign(z)));
      } else {
        p.setZ(i,z + Math.max(0,-x)**2 * .13 * sin(3.45*t+2.1*x));
      }
    }
    p.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };
}

function campus(root,actor,id) {
  if (id < 8) return pasture(actor,id);
  if (id < 13) {
    const head=actor.children[0];
    const paddle = [2.26,3.4,3.15,5.5,2.8][id-8];
    return t => {
      const turn = sin(.92*t);
      actor.rotation.y += .22 * turn;
      actor.rotation.x += .058 * sin(paddle*t);
      head.rotation.y += .25 * sin(.92*t+.55);
      head.rotation.z -= .21 * pulse(1.59*t);
      head.rotation.x = -.076 * cos(paddle*t);
    };
  }
  if (id === 13) {
    const p = actor.geometry.attributes.position;
    return t => {
      actor.rotation.set(.29*sin(1.62*t),.24*cos(1.62*t),.11*sin(3*t));
      // The source regenerates each wing. Delay the tips relative to the wrist.
      for (let i=0;i<p.count;i++) {
        const span = Math.hypot(p.getZ(i),p.getY(i));
        const lag = T.MathUtils.smoothstep(span,.32,.7);
        p.setY(i,p.getY(i)-lag*.12*cos(19*t));
      }
      p.needsUpdate = true;
    };
  }
  if (id < 17) {
    // Retain the pond mesh and the river shader's own tail beat.
    const beat = id === 16 ? 6.3 : 4.7;
    return t => {
      root.rotation.set(.15*sin(1.23*t),.25*sin(1.23*t-.37)+.07*sin(beat*t),.076*sin(2*t));
    };
  }
  if (id < 19) return campusSwimmer(actor,id);
  const bee = id === 21;
  const wings = actor.children.find(part => part.isInstancedMesh && part.count===2);
  const matrix = new T.Matrix4(), flex = new T.Matrix4();
  return t => {
    const steer = bee ? sin(4.12*t) : sin(1.87*t);
    root.rotation.set(.16*cos(3.2*t),.31*steer,-.25*steer);
    for (let i=0;i<2;i++) {
      wings.getMatrixAt(i,matrix);
      flex.makeRotationX((bee ? .09 : .19)*cos((bee ? 79.6 : 21.24)*t + i*.47));
      wings.setMatrixAt(i,matrix.multiply(flex));
    }
    wings.instanceMatrix.needsUpdate = true;
  };
}

export function naturalMotion(root,row) {
  if (row.tab === 'Astra') return root;
  const {animate,duration} = root.userData;
  let refine;
  if (row.tab === 'Sip Equip') {
    const adjust = equip(root,Number(row.image.match(/fauna-(\d+)/)[1]));
    refine = t => adjust(t * 2*PI / duration);
  } else if (row.tab === 'Village') {
    if (root.userData.action === 'Flight and perching') {
      refine = villageBird(root,root.children[0],row.name);
    } else if (row.name === 'Trout') {
      refine = t => root.rotation.set(.075*sin(2*t),.18*sin(1.6*t),.19*cos(1.59*t));
    } else {
      // Match the stroke phase of the Village wing shader. Keep the firefly
      // lantern in the same transform as its body as it banks.
      const rate = {Dragonfly:39,Butterfly:16,Firefly:16}[row.name];
      refine = t => {
        const bank = .23*sin(t*2.14);
        root.rotation.set(.14*cos(rate*(t+.42)),bank,.8*bank);
      };
    }
  } else {
    refine = campus(root,root.children[0],Number(row.image.match(/-w(\d+)/)[1]));
  }
  root.userData.animate = (t,dt) => {
    animate(t,dt);
    refine(t);
  };
  root.userData.animate(0,0);
  root.updateMatrixWorld(true);
  return root;
}
