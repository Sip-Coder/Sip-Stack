import * as T from 'three';
import {makeKit} from '../campus/kit.js';
import {pasture} from '../campus/pasture.js';
import {bird,swallows,koi} from '../campus/wildlife.js';
import {riverFish} from '../campus/river-fish.js';
import {manta,seal} from '../campus/river-visitors.js';
import {interior} from '../campus/glass.js';

const livestock = ['Dairy sheep','Lamb','Dairy goat','Goat kid',
  'Dairy cow','Holstein calf','Highland cow','Highland calf'];
const waterfowl = ['swan','hen','drake','duckling','goose'];

// Keep the clock, camera and actor buffers local to the comparison panel.
function context() {
  const k = makeKit(new T.Group(),new T.PerspectiveCamera(),{reduced:false},{block(){}});
  const ticks = [];
  k.tick = fn => ticks.push(fn);
  k.step = t => {
    k.time = t;
    for (const fn of ticks) fn(t);
  };
  return k;
}

function graze(root,id) {
  const k = context();
  k.camera.position.set(-65,2,-49);
  pasture(k);
  const animal = k.scene.getObjectByName(livestock[id]);
  animal.position.set(0,0,0);
  animal.rotation.y = -.62;
  root.add(animal);
  return k.step;
}

function glide(root,id) {
  const mat = new T.MeshLambertMaterial({vertexColors:true});
  const {hull,head} = bird(T,mat,waterfowl[id-8]);
  root.add(hull);
  return t => {
    const glance = Math.sin(.54*t);
    hull.position.y = .008*Math.sin(3*t);
    hull.rotation.set(.042*Math.sin(4.2*t),-.12,.034*Math.cos(2.1*t),'YXZ');
    head.rotation.y = .49*glance+.114*Math.cos(2.7*t);
    head.rotation.z = -.13+.071*Math.cos(1.87*t)-.19*glance**6;
  };
}

function shoal(root,id) {
  const k = context();
  k.discover = () => {};
  riverFish(k);
  const fish = k.scene.getObjectByName(id===15?'Koi shoal':'Atlantic salmon shoal');
  fish.count = 1;
  fish.frustumCulled = false;
  const origin = new T.Matrix4();
  root.add(fish);
  return t => {
    k.step(t); // Retain fin phase and the shader's travelling wave.
    fish.setMatrixAt(0,origin);
    fish.instanceMatrix.needsUpdate = true;
    fish.rotation.set(.08*Math.sin(t*3),-.08,.031*Math.sin(t*2));
  };
}

function pollinator(root,id) {
  const k = context();
  interior(k,id-19);
  k.step(0);
  const insect = k.scene.children[0];
  for (const obj of [...insect.children]) {
    if (obj.isInstancedMesh && !obj.count) insect.remove(obj);
  }
  insect.rotation.set(.55,.13,0);
  root.add(insect);
  return k.step;
}

export function wildlifeModel(id) {
  const root = new T.Group();
  let action, animate;
  if (id < 8) {
    animate = graze(root,id);
    action = 'Graze and lift head';
  } else if (id < 13) {
    animate = glide(root,id);
    action = 'Glide and look around';
  } else if (id === 13 || id === 14) {
    animate = (id===13 ? swallows : koi)(T,root,true);
    root.rotation.y = id===13 ? -1.3 : -.08;
    action = id===13 ? 'Bank and flap' : 'Swim in place';
  } else if (id < 17) {
    animate = shoal(root,id);
    action = 'Swim with fin beats';
  } else if (id < 19) {
    const mat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const {mesh,swim} = (id===17 ? manta : seal)(T,mat);
    root.add(mesh);
    mesh.rotation.y = id===17 ? -1.3 : -.12;
    animate = swim;
    action = id===17 ? 'Undulate fins' : 'Turn and swim';
  } else {
    animate = pollinator(root,id);
    action = 'Hover and beat wings';
  }
  root.userData.action = action;
  root.userData.animate = animate;
  animate(0);
  root.updateMatrixWorld(true);
  return root;
}
