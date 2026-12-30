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

function standingHeight(rig) {
  rig.root.updateWorldMatrix(true, true);
  const box = new T.Box3().setFromObject(rig.root);
  const measured = box.max.y - box.min.y;
  // The studio actor's world box is the standing height after any body
  // rebuild. rig.height stays the People factory value and is not used.
  if (measured > 1.2 && measured < 2.3) return measured;
  return 1.85;
}

function wristSocket(rig, side) {
  return rig['humminWrist' + side]
    || rig.root.getObjectByName('humminWrist' + side)
    || rig['hand' + side];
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
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function plate(length, radius, material) {
  const body = Math.max(radius * 0.55, length - radius * 0.72);
  return mesh(new T.CapsuleGeometry(radius, body, 4, 10), material, 0, -length * 0.50, 0);
}

function drum(radius, material) {
  const node = mesh(new T.CylinderGeometry(radius, radius, radius * 0.62, 10), material);
  node.rotation.z = Math.PI / 2;
  return node;
}

function wineGlass(H, glassMat, wineMat) {
  const glass = new T.Group();
  glass.name = 'Hummin review wine glass';
  const s = H / 1.85;
  const profile = [
    [0.000, 0.000], [0.032, 0.000], [0.034, 0.005], [0.010, 0.010],
    [0.005, 0.055], [0.007, 0.062], [0.026, 0.082], [0.034, 0.112],
    [0.031, 0.132], [0.000, 0.134],
  ].map(([x, y]) => new T.Vector2(x * s, y * s));
  const bowl = mesh(new T.LatheGeometry(profile, 18), glassMat);
  bowl.material.side = T.DoubleSide;
  glass.add(bowl);
  glass.add(mesh(new T.CylinderGeometry(0.024 * s, 0.018 * s, 0.034 * s, 14), wineMat, 0, 0.104 * s, 0));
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
  thumb.position.set(thumbSide * width * 0.46, -palmLen * 0.22, -thick * 0.18);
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
  glass.position.set(thumbSide * -0.006 * H, -0.062 * H, -0.034 * H);
  glass.rotation.x = 0.02;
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
        index: [1.15, 1.28, 0.92, 0.02],
        middle: [1.28, 1.38, 0.98, 0.00],
        ring: [1.34, 1.40, 1.00, -0.02],
        little: [1.38, 1.38, 0.82, -0.04],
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
  if (flat) {
    // Point the thumb forward and a little out so it clears the thigh.
    hand.thumb.rotation.set(-1.05, hand.thumbSide * 0.35, hand.thumbSide * 0.55);
    hand.thumbJoints[0].rotation.x = 0.10;
    hand.thumbJoints[1].rotation.x = 0.06;
  } else if (hold) {
    hand.thumb.rotation.set(0.15, hand.thumbSide * 0.55, hand.thumbSide * 0.15);
    hand.thumbJoints[0].rotation.x = 0.70;
    hand.thumbJoints[1].rotation.x = 0.78;
  } else {
    hand.thumb.rotation.set(-0.72, hand.thumbSide * 0.40, hand.thumbSide * 0.48);
    hand.thumbJoints[0].rotation.x = 0.32 * (1 - open);
    hand.thumbJoints[1].rotation.x = 0.24 * (1 - open);
  }
}

function fitMount(mount, socket) {
  socket.updateWorldMatrix(true, false);
  const scale = new T.Vector3();
  socket.getWorldScale(scale);
  mount.scale.setScalar(1 / (scale.x || 1));
}

export function humminRobotHands(rig) {
  hideLegacyHands(rig);
  const H = standingHeight(rig);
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
    const socket = wristSocket(rig, side);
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
    for (const side of ['L', 'R']) applyPose(hands[side].hand, pose, side === 'L' ? open : open * 0.35);
  };
}
