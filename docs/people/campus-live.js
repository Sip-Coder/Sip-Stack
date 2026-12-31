// Isolated actors reuse the campus skinning, wardrobe, tool and gesture solvers.
// Only the mesh and costume change for the Sip Academy edition.
import * as T from 'three';
import {people} from '../campus/students.js?v=staging1';
import {TourPeople} from '../campus/people.js?v=carry1';
import {identity} from '../campus/identity.js';
import {makeKit} from '../campus/kit.js';
import {crew} from '../campus/shop-crew.js';
import {work} from '../campus/terrace-staff.js';

// The campus texture and batching modules expect the standalone site's
// global Three namespace. The gallery shares its single pinned ES module.
globalThis.THREE ??= T;

const path = file => new URL('./campus-data/' + file, import.meta.url);
let roster, gestures;
async function readAsset(file, signal) {
  const result = await fetch(path(file), {signal});
  if (!result.ok) throw new Error('Missing campus asset ' + file);
  return result;
}

// The Academy exports contain the original bind positions in cm, normals,
// pigment, indexed triangles and joint weights. Decode into fresh buffers so
// even a comparison against the same actor has independent writable joints.
async function academyRig(id, spec, signal) {
  const result = await readAsset(id + '.rig', signal);
  const stream = result.body.pipeThrough(new DecompressionStream('gzip'));
  const data = await new Response(stream).arrayBuffer();
  const end = new Uint8Array(data).indexOf(10);
  const mesh = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 0, end)));
  let offset = (end + 4) & ~3;
  function read(Type, size) {
    const next = offset + Type.BYTES_PER_ELEMENT * size;
    const out = new Type(data.slice(offset, next));
    offset = next;
    return out;
  }
  mesh.V = Float32Array.from(read(Int16Array, mesh.n), x => x / 160);
  mesh.N = Float32Array.from(read(Int8Array, mesh.n), x => x / 127);
  mesh.colors = read(Uint8Array, mesh.n);
  mesh.indices = read(Uint16Array, mesh.k);
  for (let i = 1; i < mesh.k; i++) mesh.indices[i] += mesh.indices[i - 1];
  for (const g of mesh.groups) {
    if (g.weighted) g.weights = read(Float32Array, g.to - g.from);
  }
  if (offset !== data.byteLength) throw new Error('Invalid campus rig ' + id);
  mesh.spec = spec;
  return TourPeople.fromMesh(mesh);
}

// Sampled Academy gestures supply hand targets to the same public arm solver.
// XYZ grip targets are in metres. Free hands use seven joint controls.
function gestureFor(id, spec) {
  if (id === 0) return 'chef';
  if (id === 1) return 'water';
  if (id === 31) return 'wave';
  if (id === 32) return 'invite';
  if (spec.seated) return 'table';
  if (spec.job === 'sample') return 'taste';
}
function freeHand([lift,spread,bend,drift,roll,wave,open]) {
  return {free:true,lift,spread,bend,drift,roll,wave,open};
}
function playback(key,{seconds,values}) {
  return (actor,time,pose) => {
    const cursor = (time % seconds) * 12, i = Math.floor(cursor);
    const next = values[i+1] || values[0];
    const sample = values[i].map((v,j) => T.MathUtils.lerp(v,next[j],cursor-i)/10000);
    const nod = sample.pop();
    if (pose.look) pose.look[1] -= nod*pose.look[2];
    if (key === 'chef') {
      pose.left = freeHand(sample);
    } else if (key === 'wave' || key === 'invite') {
      pose.right = freeHand(sample);
      pose.left = freeHand(sample.slice(7));
    } else {
      pose.right = sample.slice(0,3);
      pose.left = sample.slice(3);
      const items = actor.samples || actor.glasses;
      if (items) {
        items[0].position.fromArray(pose.right);
        items[1].position.fromArray(pose.left);
      }
      if (actor.glasses) pose.look[0] = pose.left[1] - pose.right[1];
    }
  };
}

const actions = {
  stir:'Stir with a paddle', sort:'Sort by hand', welcome:'Wave hello',
  cellar:'Reach across the workbench', book:'Hold the ledger',
  carrier:'Carry a crate', sample:'Compare tasting glasses', pour:'Pour a drink',
  server:'Walk with a tray', bartender:'Shake a cocktail', chef:'Plate with tweezers',
  sommelier:'Present the bottle', host:'Welcome guests', receiver:'Check the delivery',
  guest:'Talk at the table'
};
const storeActions = [
  'Scan a bottle','Hold a shopping basket','Scan a bottle','Present a phone',
  'Stock the shelf','Push a case dolly','Stock the shelf','Push a case dolly',
  'Read the bottle label','Walk the aisle','Check the paperwork','Discuss the delivery','Pull a pallet jack'
];
function describe(id, member) {
  if (storeActions[id-70]) return storeActions[id-70];
  const {spec, walk, job, prop} = member;
  if (job === 'vendor') return 'Show the ' + prop;
  if (spec.stall) return 'Greet with spoon in hand';
  if (id === 1) return 'Compare water samples';
  if (spec.seated) return 'Talk at the table';
  if (job || spec.job) return actions[job || spec.job];
  if (walk) return spec.reader ? 'Walk with a guidebook' : 'Walk in place';
  return spec.reader ? 'Read the field guide' : 'Look around';
}

function portrait(id, member, spec, studio) {
  const camera = new T.PerspectiveCamera(45, 1, .01, 25);
  const state = {quality:'high', reduced:false, player:{x:0,z:-24}};
  const kit = makeKit(new T.Scene(), camera, state, {block(){}, discover(){}});
  const ticks = [];
  kit.tick = fn => ticks.push(fn);
  const root = new T.Group();
  let actor;
  function assemble(k, cast) {
    actor = cast(member.key, 0, 0, 0, spec);
    if (member.walk) actor.route = true;
    if (id >= 83) work(k, actor, member);
    else if (id >= 70) {
      // Register the two-person shop interactions. Keep only the selected
      // actor and its hand props on the studio stage.
      crew(k, name => name === member.key ? actor : {obj:new T.Group()}, new T.Group());
    }
    return actor;
  }
  const pose = people(kit, () => 0, assemble, studio);
  let blend;
  root.add(actor.obj);
  root.userData.action = studio.label || describe(id,member);
  root.userData.animate = time => {
    camera.position.set(.5*Math.sin(.84*time),1.58+.07*Math.sin(1.3*time),2.5);
    for (const step of ticks) step(time);
    actor.obj.position.set(0,0,0);
    actor.obj.rotation.y = 0;
    if (member.walk || [75,77,82].includes(id)) {
      actor.walk = 1;
      actor.cycle = time * (id === 82 ? -.74 : 1.04);
    }
    pose(time);
    actor.poseLegs?.();
    actor.afterPose?.();
    if(spec.studioBlend){
      blend ??= spec.studioBlend(actor.rig.groups,actor.body.geometry);
      blend();
    }
    if (id === 74 || id === 76) actor.obj.rotation.y += Math.PI/2;
  };
  root.userData.animate(0);
  return root;
}

export async function campusModel(row, signal, upgraded = false, companion = false) {
  const [, edition, animal, number] = row.image.match(/(pedia_uni|uni)-(w?)(\d+)\.webp$/);
  const id = Number(number);
  if (animal) {
    const {wildlifeModel} = await import('./campus-wild.js');
    return wildlifeModel(id);
  }
  roster ??= readAsset('roster.json').then(r => r.json()).catch(error => {
    roster = null;
    throw error;
  });
  const member = (await roster)[id];
  const academy = edition === 'pedia_uni';
  const spec = {...member.spec, ...(academy && member.changes), identity: identity(member.identity)};
  const studio = {};
  const study = upgraded && (await import('../upgrades/campus-motion.js')).campusStudy(id,member,spec);
  if (academy) {
    const key = gestureFor(id,spec);
    if (key) {
      gestures ??= readAsset('gestures.json').then(r => r.json()).catch(error => {
        gestures = null;
        throw error;
      });
      studio.adjust = playback(key,(await gestures)[key]);
      if (key === 'invite') studio.label = 'Offer directions';
      if (key === 'wave') studio.label = 'Wave and offer directions';
    }
    studio.rig = await academyRig(id,spec,signal);
  }
  if (study) {
    const recorded = studio.adjust;
    studio.adjust = (actor, time, pose) => {
      recorded?.(actor, time, pose);
      study(actor, time, pose);
    };
  }
  signal?.throwIfAborted();
  const root=portrait(id,member,spec,studio);
  if (study && root.userData.atCounter && !companion) {
    let partner;
    try {
      const {counterPair}=await import('../upgrades/campus-checkout.js');
      const other=root.userData.atCounter.partner;
      partner=await campusModel({image:edition+'-'+other+'.webp'},signal,true,true);
      signal?.throwIfAborted();
      return counterPair(root,partner, (await roster)[other].key);
    } catch (error) {
      const {dispose}=await import('./models.js');
      dispose(root);
      if (partner) dispose(partner);
      throw error;
    }
  }
  if (study && spec.seated && !companion) {
    const {seat,sitTogether}=await import('../upgrades/campus-conversation.js');
    const place=seat(id);
    if (place) {
      try {
        const image=edition+'-'+place.partner+'.webp';
        const guest=await campusModel({image},signal,true,true);
        const label = place.partner===12 ? 'Fern' : place.partner===13 ? 'Jo' : (await roster)[place.partner].key;
        return sitTogether(root,guest,place.side,label);
      } catch (error) {
        (await import('./models.js')).dispose(root);
        throw error;
      }
    }
  }
  return root;
}
