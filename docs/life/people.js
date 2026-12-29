import { footPlant } from './feet.js';
import * as T from 'three';
import { extendRig, armSolver } from './rig.js';
import { seed, wind, tau } from './forms.js';
import { makeAppearance } from './appearance.js';
import { createDynamics } from './physics.js';
export { rankPeople, finishPeopleLoad } from './appearance.js';

// height, build, shoulder, waist, layers, hair and work clothes
const wardrobe = [
  [1.67, 1.05, 0.91, 1.08, 'straw', '#393126', '#426554', '#594942'],
  [1.84, 1.14, 1.13, 1.08, 'vest', '#382d2b', '#ac644d', '#42474b'],
  [1.71, 0.96, 0.93, 0.89, 'apron', '#452d22', '#f0e3cc', '#3c5155'],
  [1.68, 1.12, 1.04, 1.14, 'cap', '#93867b', '#817487', '#514e43'],
  [1.78, 0.89, 0.97, 0.87, 'skirt', '#583a2e', '#a9563e', '#2a5752'],
  [1.82, 1.05, 1.09, 1.0, 'cap', '#37312c', '#54778a', '#534a40'],
  [1.62, 1.01, 0.9, 1.12, 'scarf', '#b3a59b', '#e3c49a', '#785953'],
  [1.88, 0.94, 1.04, 0.91, 'vest', '#584534', '#d8ddca', '#565348'],
];
const tones = ['#9c674c', '#c68a63', '#c99774', '#aa775b', '#d9a381', '#86573f', '#ba8969', '#c08d69'];

const contactGeometry = new T.PlaneGeometry(0.25, 0.4);
contactGeometry.rotateX(-Math.PI / 2);
const contactMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  vertexShader:
    'varying vec2 footprint;void main(){footprint=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:
    'varying vec2 footprint;void main(){float d=dot(footprint,footprint);gl_FragColor=vec4(.055,.036,.024,.27*(1.-smoothstep(.01,.98,d)));}',
});
export function worker(parent, variant, unit, job, bulk = false) {
  let identity = 91238 + variant * 147;
  for (const letter of job) identity = Math.imul(identity, 31) + letter.charCodeAt(0);
  const rand = seed(identity);
  const [stature, body, frame, waist, style, hair, shirt, pants] = wardrobe[variant % 8];
  const height = stature * (0.983 + 0.034 * rand()),
    build = body * (0.975 + 0.05 * rand()),
    shoulder = frame * (0.98 + 0.04 * rand());
  const skin = new T.Color(tones[variant % 8]).offsetHSL(0, (rand() - 0.5) * 0.03, (rand() - 0.5) * 0.025),
    g = new T.Group();
  g.name = job;
  const bones = [],
    bind = [];
  function bone(name, x, y, z, parentIndex) {
    const b = new T.Bone();
    b.name = name;
    const p = new T.Vector3(x, y, z);
    bind.push(p);
    b.position.copy(p);
    if (parentIndex !== undefined) {
      b.position.sub(bind[parentIndex]);
      bones[parentIndex].add(b);
    }
    bones.push(b);
    return bones.length - 1;
  }
  const hip = bone('pelvis', 0, 0.89, 0),
    spine = bone('lumbar', 0, 1.04, 0, hip),
    chest = bone('chest', 0, 1.29, 0, spine),
    neck = bone('neck', 0, 1.49, 0, chest),
    head = bone('head', 0, 1.54, 0, neck);
  const sides = [-1, 1].map((s) => {
    const x = s * 0.205 * shoulder,
      h = s * 0.098 * build;
    const clav = bone('clavicle', s * 0.055, 1.43, 0, chest),
      arm = bone('shoulder', x, 1.43, 0, clav),
      elbow = bone('elbow', x + s * 0.033, 1.14, -0.015, arm),
      hand = bone('wrist', x + s * 0.042, 0.903, 0.014, elbow);
    const thigh = bone('hip', h, 0.89, 0, hip),
      shin = bone('knee', h, 0.481, 0.008, thigh),
      ankle = bone('ankle', h, 0.078, 0, shin);
    return { s, x, h, arm, elbow, hand, thigh, shin, ankle };
  });
  const hem = bone('hem', 0, 1.06, 0, spine);
  const rig = extendRig({ bones, bind, bone, hip, spine, chest, neck, head, hem, sides, style });
  g.add(bones[hip]);
  g.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(bones);
  const appearance = makeAppearance(
    {
      rig,
      bones,
      bind,
      hip,
      spine,
      chest,
      neck,
      head,
      sides,
      skin,
      pants,
      shirt,
      hair,
      style,
      build,
      shoulder,
      waist,
      variant,
    },
    g,
    skeleton,
    bulk,
  );
  const { tiers, layers } = appearance,
    low = tiers[2][0];
  const skinRoot = new T.Group();
  skinRoot.scale.setScalar((unit * height) / 1.76);
  skinRoot.add(g);
  skinRoot.name = job;
  if (!bulk) skinRoot.userData.preparePeopleLOD = appearance.ensure;
  g.name = '';
  parent.add(skinRoot);
  const prints = sides.map(() => {
    const shadow = new T.Mesh(contactGeometry, contactMaterial);
    skinRoot.add(shadow);
    return shadow;
  });
  const dynamics = createDynamics({
    root: skinRoot,
    rig,
    style,
    build,
    waist,
    clothColor: style === 'apron' ? '#586e69' : style === 'scarf' ? '#964e3f' : pants,
    seed: identity,
  });
  const world = new T.Vector3(),
    lens = new T.Vector3();
  let currentLevel = 2,
    currentAction = job;
  function setLOD(level, mobile = false) {
    currentLevel = bulk ? 2 : level;
    appearance.select(currentLevel);
    dynamics.setLOD(currentLevel, mobile);
  }
  setLOD(2);
  function lod(camera, mobile, allowMedium = true, allowHigh = true) {
    skinRoot.getWorldPosition(world);
    camera.getWorldPosition(lens);
    appearance.aim(lens);
    const d = world.distanceTo(lens) / skinRoot.matrixWorld.getMaxScaleOnAxis();
    const close = d < (currentLevel === 0 ? 6.9 : 6);
    const mid = d < (currentLevel < 2 ? 20.7 : 18);
    setLOD(!mobile && allowHigh && close ? 0 : mid && (!mobile || allowMedium) ? 1 : 2, mobile);
    dynamics.finish();
  }
  const gait = footPlant(skinRoot, bones, sides, bones[hip], prints);
  const { grasp, release, palms, grips, gripErrors } = armSolver(rig);
  let cycles = 0,
    prevX = NaN,
    prevZ = 0,
    prevYaw = 0,
    prevTime = NaN,
    speed = 0,
    activeMotion = null;
  const phase = rand() * tau;
  const gazeMark = new T.Vector3(),
    nextMark = new T.Vector3();
  function pose(t, action = job, floor = null, motion = null) {
    release();
    currentAction = action;
    activeMotion = motion;
    const pos = skinRoot.position,
      sc = skinRoot.scale.y,
      dt = t - prevTime;
    const dist = Math.hypot(pos.x - prevX, pos.z - prevZ) / sc;
    const yaw = skinRoot.rotation.y,
      turn = Math.atan2(Math.sin(yaw - prevYaw), Math.cos(yaw - prevYaw));
    const walking = action === 'walk' || action === 'carry';
    if (dt > 0 && dt < 0.31 && dist < 1.8) speed += (dist / dt - speed) * (1 - Math.exp(-dt * 12));
    else speed = 0;
    // The root is scaled by stature. A taller walker naturally covers more
    // ground per step while a shorter walker turns the legs over more often.
    const stride = rig.studioWalk?.stride ??
      T.MathUtils.clamp(0.72 + 0.45 * speed, 0.72, 1.34) * (action === 'carry' ? 0.92 : 1);
    if (dt > 0 && dt < 0.31 && dist < 1.8 && walking) cycles += (dist + 0.16 * Math.abs(turn)) / stride;
    const cycle = motion ? motion.step * 0.5 : rig.studioWalk?.cycle ?? cycles;
    const effort = motion ? 1 : T.MathUtils.smoothstep(speed, 0, 0.9);
    const sway = walking ? Math.sin(tau * cycle) * effort : Math.sin(t * 0.81 + phase) * 0.34;
    prevX = pos.x;
    prevZ = pos.z;
    prevTime = t;
    prevYaw = yaw;
    const step = motion ? Math.floor(motion.step) : 0;
    const onFlight = motion?.direction || 0;
    const nextTread = motion?.tread(step),
      age = motion ? motion.step - step : 0;
    const treadPhase = nextTread ? nextTread.index - 1 + age : 0;
    const ascent =
      onFlight > 0 && nextTread
        ? T.MathUtils.smoothstep(treadPhase, 0, 2) *
          (1 -
            T.MathUtils.smoothstep(
              treadPhase,
              nextTread.flight.treads.length - 2,
              nextTread.flight.treads.length,
            ))
        : 0;
    const trunkLean = ascent * 0.245 + (onFlight < 0 ? 0.024 : 0);
    // Track a visible tread two and a half contacts ahead. The cervical joints
    // supply most of the turn and the eyes make the finer vertical adjustment.
    let headPitch = 0,
      headYaw = 0,
      eyePitch = null,
      eyeYaw = null;
    if (onFlight) {
      motion.point(step + 2, gazeMark);
      motion.point(step + 3, nextMark);
      gazeMark.lerp(nextMark, 0.5);
      const dx = gazeMark.x - pos.x,
        dz = gazeMark.z - pos.z;
      const downward = Math.atan2(pos.y + 1.52 * sc - gazeMark.y, Math.max(0.001, Math.hypot(dx, dz)));
      const bearing = Math.atan2(
        dx * Math.cos(yaw) - dz * Math.sin(yaw),
        dx * Math.sin(yaw) + dz * Math.cos(yaw),
      );
      headPitch = T.MathUtils.clamp((downward * 0.72 - trunkLean) / 1.22, -0.4, 0.54);
      headYaw = T.MathUtils.clamp(bearing * 0.65, -0.48, 0.48);
      eyePitch = T.MathUtils.clamp(downward - trunkLean - 1.22 * headPitch, -0.32, 0.51);
      eyeYaw = T.MathUtils.clamp(bearing - 1.22 * headYaw, -0.38, 0.38);
    }
    const work = 0.5 - 0.5 * Math.cos(t * 1.8 + phase),
      stroke = Math.sin(t * 2),
      breath = Math.sin(t * 1.75 + phase);
    const pelvis = bones[hip];
    pelvis.position.set(
      0.026 * sway,
      walking ? 0.821 - 0.023 * Math.cos(cycle * tau * 2) * effort : 0.869 + breath * 0.004,
      0,
    );
    pelvis.rotation.set(0, 0.0785 * sway, 0.0506 * sway);
    bones[chest].rotation.set(0.018 * breath, -0.105 * sway, -0.018 * sway);
    bones[spine].rotation.x =
      action === 'pick'
        ? 0.23 * work
        : action === 'inspect'
          ? 0.18 + 0.12 * work
          : action === 'row'
            ? 0.12 * stroke
            : trunkLean;
    bones[head].rotation.set(
      action === 'pick' || action === 'inspect' ? 0.16 + 0.14 * work : onFlight ? headPitch : 0.025 * breath,
      onFlight ? headYaw : 0.19 * Math.sin(t * 0.67 + phase),
      -0.026 * sway,
    );
    bones[hem].rotation.set(0.03 * wind(t, pos.x, pos.z), 0, 0.021 * sway);
    for (let i = 0; i < 2; i++) {
      const { s, thigh, shin, ankle, arm, elbow, hand, h } = sides[i],
        p = (cycle + i * 0.5) % 1;
      let reach = walking ? (onFlight ? 0.18 : 0.31) * Math.cos(tau * p) * effort : 0.06,
        bend = -0.23 - 0.06 * work,
        spread = 0.065;
      if (action === 'row') {
        reach = -0.71 - 0.42 * stroke;
        bend = -0.82 + 0.49 * stroke;
        bones[thigh].rotation.x = -1.54;
        bones[shin].rotation.x = 1.27;
      }
      if (action === 'carry') {
        reach = -0.62;
        bend = -1.05;
        spread = 0.09;
      }
      if (action === 'pick') {
        reach = i ? -0.64 - work * 0.89 : -0.36;
        bend = i ? -0.8 + 0.62 * work : -1.01;
      }
      if (action === 'taste') {
        reach = i ? -0.37 - 0.4 * work : -0.13;
        bend = i ? -0.98 - 1.1 * work : -0.31;
      }
      if (action === 'inspect') {
        reach = -0.84 - 0.3 * work;
        bend = -0.52 + 0.25 * work;
      }
      if (action === 'talk' && i) {
        reach = -0.29 - 0.24 * work;
        bend = -0.82 - 0.3 * work;
        spread = 0.21 * work;
      }
      bones[arm].rotation.set(reach, 0, s * spread);
      bones[elbow].rotation.x = bend;
      const pronation =
        action === 'carry'
          ? 0.44
          : action === 'row'
            ? 0.7 + 0.13 * stroke
            : action === 'taste'
              ? 0.22 + 0.55 * work
              : action === 'inspect'
                ? 0.35 + 0.22 * work
                : action === 'pick'
                  ? 0.26 + 0.3 * work
                  : 0.1 + 0.06 * sway;
      bones[hand].rotation.set(-0.08 * breath, s * pronation, 0);
    }
    rig.studioPose?.(t, action, work, sway, walking, onFlight);
    appearance.animate(t, action, phase, eyePitch, eyeYaw);
    // A low work surface requires flexion at the knees before planted-leg IK.
    if (action === 'inspect') pelvis.position.y -= skinRoot.userData.inspectLowering || 0;
    dynamics.pose(t, action);
    gait.solve(t, action, cycle, stride, floor, dynamics, motion, rig.studioWalk?.lift);
    rig.update();
  }
  pose(0);
  return {
    g: skinRoot,
    get action() {
      return currentAction;
    },
    get motion() {
      return activeMotion;
    },
    feet: gait.feet,
    tiers,
    setLOD,
    aim: appearance.aim,
    dynamics,
    pose,
    grasp,
    palms,
    targets: grips,
    gripErrors,
    rig,
    lod,
    low,
    hands: sides.map((s) => bones[s.hand]),
    hip: bones[hip],
    layers,
    skeleton,
  };
}
