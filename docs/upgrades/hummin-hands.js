import * as T from 'three';

// Upgrade-studio Hummin hands. Sizes are fractions of standing height H and
// are converted into the wrist socket's local units, so a body rebuild can
// keep this module. Socket +Y runs up the forearm; the hand extends along -Y.

const FINGERS = [
  { id: 'index', free: 0.879, girth: 0.96, segs: [0.412, 0.310, 0.278], curl: [0.42, 0.68, 0.46] },
  { id: 'middle', free: 1.000, girth: 1.00, segs: [0.407, 0.331, 0.262], curl: [0.52, 0.74, 0.50] },
  { id: 'ring', free: 0.910, girth: 0.92, segs: [0.381, 0.336, 0.283], curl: [0.48, 0.78, 0.52] },
  { id: 'little', free: 0.700, girth: 0.80, segs: [0.341, 0.320, 0.339], curl: [0.46, 0.76, 0.42] },
];
// Distal knuckle drop from the middle MCP, fraction of hand length.
const KNUCKLE = { index: -0.028, middle: 0, ring: -0.042, little: -0.125 };
const SLOT = { index: 0.30, middle: 0.10, ring: -0.10, little: -0.30 };
const SPREAD = { index: 0.05, middle: 0.015, ring: -0.02, little: -0.06 };

function surface(color, roughness, metalness, extra = {}) {
  return new T.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
}

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const node = new T.Mesh(geometry, material);
  node.position.set(x, y, z);
  node.castShadow = node.receiveShadow = true;
  return node;
}

function hideLegacyHands(rig) {
  for (const side of ['L', 'R']) {
    const hand = rig['hand' + side];
    if (!hand) continue;
    hand.traverse(node => {
      if (node === hand) return;
      if (node.userData.humminRobotHand) return;
      if (node.name === 'humminWrist' + side) return;
      if (node.isMesh) {
        node.visible = false;
        node.userData.humminLegacyHand = true;
      }
    });
  }
}

function palmShell(width, length, thick, wrist, thumbSide) {
  const rings = 8, sides = 14;
  const positions = [], indices = [];
  const ring = (t, cap) => {
    const y = cap === 'wrist' ? 0.004 * length : cap === 'tip' ? -length : -length * t;
    const flare = cap === 'wrist' ? 0 : T.MathUtils.smoothstep(t, 0.0, 0.78);
    const halfW = T.MathUtils.lerp(wrist * 0.48, width * 0.50, flare);
    const halfT = T.MathUtils.lerp(wrist * 0.40, thick * 0.50, flare);
    const start = positions.length / 3;
    if (cap) {
      positions.push(0, y, 0);
      return start;
    }
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      const cx = Math.cos(a), cz = Math.sin(a);
      const medial = cx * thumbSide;
      const palm = Math.max(0, -cz);
      const thenar = Math.max(0, medial) * palm * 0.16 * width * flare;
      const hypo = Math.max(0, -medial) * 0.08 * width * flare;
      const drop = t > 0.70 ? Math.max(0, -medial) * 0.20 * length * ((t - 0.70) / 0.30) : 0;
      positions.push(
        cx * halfW + thumbSide * (thenar * 0.55 + hypo),
        y - drop,
        cz * halfT - palm * thenar * 0.85,
      );
    }
    return start;
  };
  const wristCap = ring(0, 'wrist');
  const starts = [];
  for (let r = 0; r <= rings; r++) starts.push(ring(r / rings));
  const tipCap = ring(1, 'tip');
  for (let s = 0; s < sides; s++) {
    const n = (s + 1) % sides;
    indices.push(wristCap, starts[0] + n, starts[0] + s);
    indices.push(tipCap, starts[rings] + s, starts[rings] + n);
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < sides; s++) {
      const n = (s + 1) % sides;
      const a = starts[r] + s, b = starts[r] + n, c = starts[r + 1] + s, d = starts[r + 1] + n;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function plate(length, radius, material) {
  // Bevels stop short of both pins, leaving the bearing visible.
  const section = [[.08,.65],[.16,.94],[.28,1],[.76,.84],[.90,.74],[.95,.48]];
  const profile = [[0,0], ...section.map(([u,r])=>[radius*r,length*(u-.95)]).reverse(),
    [0,-length*.9]].map(([r,y])=>new T.Vector2(r,y));
  const g = new T.LatheGeometry(profile.reverse(),8).toNonIndexed();
  g.computeVertexNormals();
  return mesh(g,material,0,-.05*length,0);
}

function drum(radius, material) {
  const node = mesh(new T.CylinderGeometry(radius, radius, radius * 1.82, 10), material);
  node.rotation.z = Math.PI / 2;
  return node;
}

function wineGlass(H, glassMat, wineMat) {
  const glass = new T.Group();
  glass.name = 'Hummin review wine glass';
  // Only the long, straight section crosses the palm. Bowl and foot
  // start beyond the outside plates on either side.
  const profile = [[0,-.066],[.025,-.066],[.026,-.064],[.003,-.057],
    [.003,.056],[.010,.060],[.025,.081],[.023,.103],[.021,.103],
    [.023,.081],[.009,.062],[0,.060]].map(([r,y])=>new T.Vector2(r*H,y*H));
  glass.add(mesh(new T.LatheGeometry(profile,32),glassMat));
  glass.add(mesh(new T.CylinderGeometry(.021*H,.009*H,.018*H,28),wineMat,0,.072*H,0));
  return glass;
}

function buildHand(side, H, mats) {
  const thumbSide = side === 'L' ? -1 : 1;
  const HL = 0.117 * H;
  const width = 0.085 * H;
  const thick = 0.042 * H;
  const wrist = 0.045 * H;
  const palmLen = 0.056 * H;
  const middleFree = HL - palmLen;

  const root = new T.Group();
  root.name = 'Hummin robot hand ' + side;
  root.userData.humminRobotHand = true;

  root.add(mesh(new T.CylinderGeometry(wrist * 0.50, wrist * 0.47, 0.014 * H, 14), mats.graphite, 0, -0.003 * H, 0));
  root.add(mesh(palmShell(width, palmLen, thick, wrist, thumbSide), mats.enamel));
  // Knuckle ridge so the arc reads from the back of the hand.
  for (const finger of FINGERS) {
    const x = thumbSide * SLOT[finger.id] * width;
    const y = -palmLen + KNUCKLE[finger.id] * HL;
    root.add(mesh(new T.SphereGeometry(0.0084 * H * finger.girth, 10, 8), mats.porcelain, x, y, thick * 0.22));
  }

  const fingers = [];
  for (const finger of FINGERS) {
    const free = finger.free * middleFree;
    const lengths = finger.segs.map(part => part * free);
    const radius = 0.0076 * H * finger.girth;
    const mcp = new T.Group();
    mcp.position.set(
      thumbSide * SLOT[finger.id] * width,
      -palmLen + KNUCKLE[finger.id] * HL,
      0.001 * H,
    );
    root.add(mcp);
    const joints = [];
    let parent = mcp;
    for (let j = 0; j < 3; j++) {
      const hinge = new T.Group();
      if (j) hinge.position.y = -lengths[j - 1];
      parent.add(hinge);
      hinge.add(drum(radius * 0.95, mats.titanium));
      hinge.add(plate(lengths[j] * 0.96, radius * (1 - 0.06 * j), j === 2 ? mats.porcelain : mats.enamel));
      joints.push(hinge);
      parent = hinge;
    }
    fingers.push({ finger, mcp, joints, lengths });
  }

  const thumb = new T.Group();
  thumb.position.set(thumbSide * width * 0.38, -palmLen * 0.60, -thick * 0.29);
  root.add(thumb);
  const thumbLen = [0.028 * H, 0.022 * H];
  const thumbJoints = [];
  let thumbParent = thumb;
  for (let j = 0; j < 2; j++) {
    const hinge = new T.Group();
    if (j) hinge.position.y = -thumbLen[j - 1];
    thumbParent.add(hinge);
    hinge.add(drum(0.0074 * H, mats.titanium));

    hinge.add(plate(thumbLen[j] * 0.96, 0.0078 * H * (1 - 0.08 * j), j ? mats.porcelain : mats.enamel));
    thumbJoints.push(hinge);
    thumbParent = hinge;
  }

  const glass = wineGlass(H, mats.glass, mats.wine);
  glass.visible = false;
  // Stem sits in the palm, on the curl side, so the fingers can close around it.
  glass.position.set(0,-.049*H,-.028*H);
  glass.rotation.z = -Math.PI/2;
  root.add(glass);

  return { root, side, thumbSide, fingers, thumb, thumbJoints, glass };
}

function applyPose(hand, pose, open = 0) {
  const flat = pose === 'flat';
  const hold = pose === 'glass' && hand.side === 'R';
  hand.glass.visible = hold;
  for (const entry of hand.fingers) {
    let [mcp, pip, dip] = flat ? [0.02, 0.03, 0.02] : entry.finger.curl;
    let spread = hand.thumbSide * SPREAD[entry.finger.id] * (flat ? 1.2 : 0.7);
    if (hold) {
      const grip = {
        index: [0.75, 1.30, 1.08, 0.02],
        middle: [.73, 1.24, 1.10, 0.00],
        ring: [.78, 1.28, 1.04, -0.02],
        little: [.84, 1.44, 1.20, -0.04],
      }[entry.finger.id];
      mcp = grip[0]; pip = grip[1]; dip = grip[2];
      spread = hand.thumbSide * grip[3];
    }
    const ease = 1 - open;
    entry.mcp.rotation.x = mcp * ease;
    entry.mcp.rotation.z = spread;
    entry.joints[1].rotation.x = pip * ease;
    entry.joints[2].rotation.x = dip * ease;
  }
  const angle = hold ? -.30 : .70;
  hand.thumb.rotation.set(hold ? 1.58 : .23,0,hand.thumbSide*angle,'ZXY');
  hand.thumbJoints[0].rotation.x = 0;
  hand.thumbJoints[1].rotation.x = hold ? -1.10 : flat ? .10 : .36*(1-open);
}

function fitMount(mount, socket) {
  socket.updateWorldMatrix(true, false);
  const scale = new T.Vector3();
  socket.getWorldScale(scale);
  mount.scale.setScalar(1 / (scale.x || 1));
}

// The bow is keyed in the chest frame. Keep the hand and its mount
// exactly on the pin. Only the shoulder, elbow and wrist angles change.
function bowReach(rig, mount) {
  const {upperArmR:arm,forearmR:fore,humminWristR:socket,handR:hand}=rig;
  const upper=fore.position.length(), lower=socket.position.length();
  const elbow=new T.Vector3(), goal=new T.Vector3(), axis=new T.Vector3();
  const bend=new T.Vector3(), next=new T.Vector3(), direction=new T.Vector3();
  const orientation=new T.Quaternion(), turn=new T.Quaternion();
  return (depth,lift)=>{
    orientation.multiplyQuaternions(arm.quaternion,fore.quaternion);
    elbow.copy(fore.position).applyQuaternion(arm.quaternion);
    goal.copy(socket.position);
    goal.z+=depth;
    goal.applyQuaternion(orientation).add(elbow);
    goal.z+=lift;
    axis.copy(goal).normalize();
    const reach=T.MathUtils.clamp(goal.length(),Math.abs(upper-lower)+1e-6,upper+lower-1e-6);
    // Law of cosines with the current elbow as pole. Hold the existing
    // palm orientation as the forearm follows the new wrist target.
    const along=(reach*reach+upper*upper-lower*lower)/(2*reach);
    bend.copy(elbow).addScaledVector(axis,-elbow.dot(axis));
    if(bend.lengthSq()<1e-12)return;
    bend.normalize();
    next.copy(axis).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)));
    turn.setFromUnitVectors(elbow.normalize(),direction.copy(next).normalize());
    arm.quaternion.premultiply(turn);
    direction.copy(axis).multiplyScalar(reach).sub(next).normalize()
      .applyQuaternion(turn.copy(arm.quaternion).invert());
    turn.setFromUnitVectors(bend.copy(socket.position).normalize().applyQuaternion(fore.quaternion),direction);
    fore.quaternion.premultiply(turn);
    turn.multiplyQuaternions(arm.quaternion,fore.quaternion).invert().multiply(orientation);
    hand.quaternion.premultiply(turn);
    mount.quaternion.premultiply(turn);
  };
}

// Rig units × 1000, indexed by the controller's fixed Emote tick.
// Each wrist target combines forearm-local reach with a chest-normal
// correction for the thickness of the stitched grape and pocket.
// These values steer the two-bone solver, never a hand transform.
const BOW_START=45;
const BOW_TARGET=[
  [0.733,0], [1.547,0], [2.361,1], [3.175,4], [3.989,7.08],
  [-4.021,9.33], [-12.156,10.39], [-20.291,10.36], [-28.426,9.04], [-33.343,8.65],
  [-37.354,7.94], [-39.903,7.19], [-41.738,6.5], [-43.522,6.38], [-44.078,6.65],
  [-44.633,6.78], [-45.189,6.82], [-45.744,6.56], [-46.3,6.16], [-46.3,6.2],
  [-46.3,6.35], [-46.3,6.37], [-46.3,6.31], [-46.3,6.3], [-46.3,6.28],
  [-46.3,6.24], [-46.236,6.26], [-46.09,6.38], [-45.945,6.48], [-45.799,6.61],
  [-45.654,6.66], [-45.508,6.68], [-45.363,6.59], [-45.217,6.55], [-44.775,6.5],
  [-44.292,6.47], [-43.809,6.22], [-42.791,6.29], [-41.764,5.74], [-39.505,6.64],
  [-37.594,7.2], [-34.296,8.3], [-31.018,8.37], [-27.993,7.9], [-25.017,7.14],
  [-23.0,5.92], [-17.394,5.32], [-10.027,4.07], [-1.488,3.04], [-0.496,0.45],
];

export function humminRobotHands(rig) {
  hideLegacyHands(rig);
  const H = rig.height;
  const mats = {
    enamel: surface('#fffae4', 0.29, 0.18, { clearcoat: 0.8, clearcoatRoughness: 0.19 }),
    porcelain: surface('#c4bca7', 0.24, 0.13, { clearcoat: 0.75 }),
    titanium: surface('#b0b5b4', 0.32, 0.78),
    graphite: surface('#424545', 0.42, 0.42),
    glass: surface('#e7f6f8', 0.06, 0.04, { transparent: true, opacity: 0.42, depthWrite: false }),
    wine: surface('#7a2230', 0.28, 0.05, { transparent: true, opacity: 0.82 }),
  };
  const requested = new URLSearchParams(location.search).get('handPose');
  let pose = ['flat', 'curl', 'glass'].includes(requested) ? requested : 'curl';
  const hands = {};
  for (const side of ['L', 'R']) {
    const socket = rig['humminWrist'+side];
    const mount = new T.Group();
    mount.name = 'humminHandMount' + side;
    mount.userData.humminRobotHand = true;
    socket.add(mount);
    fitMount(mount, socket);
    const hand = buildHand(side, H, mats);
    mount.add(hand.root);
    hands[side] = { socket, mount, hand };
    applyPose(hand, pose);
  }
  const reach=bowReach(rig,hands.R.mount);
  rig.humminHands = {
    pose,
    setPose(next) {
      if (!['flat', 'curl', 'glass'].includes(next)) return;
      pose = rig.humminHands.pose = next;
      for (const side of ['L', 'R']) applyPose(hands[side].hand, pose);
    },
  };
  rig.root.userData.humminHands = rig.humminHands;
  return frame => {
    for (const side of ['L', 'R']) fitMount(hands[side].mount, hands[side].socket);
    const u = frame?.emote ?? -1;
    const open = u < 0 || pose !== 'curl' ? 0 : Math.max(0, Math.sin(Math.PI * u));
    for (const side of ['L','R']) {
      const {hand,mount} = hands[side];
      const sign=side==='L'?1:-1;
      const amount=1-open;
      mount.rotation.set(0,-sign*.94*amount,sign*.16*amount);
      applyPose(hand,pose,side==='L'?open:open*.35);
    }
    const target=BOW_TARGET[Math.round(126*u)-BOW_START];
    if(target)reach(target[0]/1000,target[1]/1000);
  };
}
