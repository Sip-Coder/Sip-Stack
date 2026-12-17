import { Vector2, Vector3, Matrix4, MathUtils } from 'three';

const inch = .0254;
const limit = x => MathUtils.clamp(x, -1, 1);
const weight = x => MathUtils.clamp(x, 0, 1);
const control = {
  yaw: 'Turn head · Shift or twist to tilt',
  jawOpen: 'Open jaw',
  browInner: 'Inner brow',
  browMid: 'Brow arch',
  browOuter: 'Outer brow',
  eyeUpper: 'Blink · Widen · Look',
  eyeLower: 'Squint · Look',
  cheek: 'Lift cheek',
  nose: 'Sneer',
  corner: 'Smile · Frown · Stretch',
  lipUpper: 'Lift lip · Pucker',
  lipLower: 'Lower lip · Funnel',
  chin: 'Open jaw · Slide sideways for tongue',
};

function drag(name, base, x, y, tilt) {
  const side = name.endsWith('L') ? 'L' : 'R';
  const outward = side === 'L' ? x : -x;
  const change = {};
  function add(key, d) { change[key] = weight((base[key] || 0) + d); }
  function axis(key, d) { change[key] = limit((base[key] || 0) + d); }
  switch (name.replace(/[LR]$/, '')) {
    case 'yaw':
      if (tilt) axis('roll', x * .6);
      else { axis('yaw', x * .42); axis('pitch', y * .54); }
      break;
    case 'jawOpen': add('jawOpen', -y); break;
    case 'browInner':
    case 'browMid':
    case 'browOuter':
      if (!name.startsWith('browOuter')) add('browInnerUp', y);
      if (!name.startsWith('browInner')) add('browOuterUp' + side, y);
      add('browDown' + side, -y);
      break;
    case 'eyeUpper':
      add('eyeBlink' + side, -y);
      add('eyeWide' + side, y);
      axis('lookX', x);
      break;
    case 'eyeLower':
      add('eyeSquint' + side, y);
      axis('lookX', x);
      axis('lookY', y);
      break;
    case 'cheek': add('cheekSquint' + side, y); break;
    case 'nose': add('noseSneer', y); break;
    case 'corner':
      add('mouthSmile' + side, y);
      add('mouthFrown' + side, -y);
      add('mouthStretch' + side, outward);
      break;
    case 'lipUpper':
      add('mouthUpperUp', y);
      add('mouthPucker', -y);
      break;
    case 'lipLower':
      add('mouthLowerDown', -y);
      add('mouthFunnel', y);
      break;
    case 'chin':
      add('tongueOut', x);
      add('jawOpen', -y);
      change.jawOpen = Math.max(change.jawOpen, .65 * change.tongueOut);
  }
  return change;
}

const ghostControls = {
  yaw: 'yaw', pitch: 'yaw', roll: 'yaw', jawOpen: 'jawOpen', tongueOut: 'chin',
  browInnerUp: 'browInnerL', noseSneer: 'nose', lookX: 'eyeUpperL', lookY: 'eyeLowerL',
  mouthUpperUp: 'lipUpper', mouthPucker: 'lipUpper', mouthLowerDown: 'lipLower', mouthFunnel: 'lipLower',
};
for (const side of ['L', 'R']) {
  for (const [key, name] of Object.entries({
    browDown: 'browMid', browOuterUp: 'browOuter', eyeBlink: 'eyeUpper', eyeWide: 'eyeUpper',
    eyeSquint: 'eyeLower', cheekSquint: 'cheek', mouthSmile: 'corner', mouthFrown: 'corner', mouthStretch: 'corner',
  })) ghostControls[key + side] = name + side;
}

function svg(parent, tag, attrs) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  parent.append(element);
  return element;
}

// Resolve Blender landmarks against the packed mesh *once*. Each draw then
// samples just these skinned, morphed vertices, even during a replay or turn.
function anchorIndex(bust, position) {
  const vertices = bust.geometry.attributes.position;
  const target = new Vector3().fromArray(position);
  let index, best = Infinity;
  const v = new Vector3();
  for (let i = 0; i < vertices.count; i++) {
    const distance = v.fromBufferAttribute(vertices, i).distanceToSquared(target);
    if (distance < best) { best = distance; index = i; }
  }
  return index;
}

export function createWidgets(container, bust, head, camera, { onStart, onInput, signal }) {
  const root = svg(container, 'svg', {
    style: 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;user-select:none;display:none',
    'stroke-linejoin': 'round', 'stroke-linecap': 'round',
    'aria-hidden': true,
  });
  const gold = '#ffcf76', cream = '#fff6d7', mint = '#70edc4', coral = '#ff856f';
  const rings = {}, dots = {};
  for (const name of ['yaw', 'jawOpen']) {
    const group = svg(root, 'g', { 'data-control': name, fill: 'none' });
    const hit = svg(group, 'path', { stroke: 'transparent', 'stroke-width': 44 });
    const border = svg(group, 'path', { stroke: '#12232677', 'stroke-width': 2.9 });
    const line = svg(group, 'path', { stroke: gold, 'stroke-width': 1.2 });
    rings[name] = { name, hit, border, line, point: new Vector2() };
  }
  for (const [name, anchor] of Object.entries(bust.userData.anchors)) {
    const group = svg(root, 'g', { 'data-control': name });
    svg(group, 'circle', { r: 22, fill: 'transparent' });
    if (name === 'chin') svg(group, 'path', { d: 'M-10 0H10M0 -10V10', stroke: '#243032' });
    const color = name.endsWith('L') ? mint : name.endsWith('R') ? coral : cream;
    const dot = svg(group, 'circle', { r: 3, stroke: '#253434', 'stroke-width': 1.1, fill: color });
    dots[name] = { name, group, dot, point: new Vector2(), index: anchorIndex(bust, anchor) };
  }
  const hint = document.createElement('span');
  hint.style.cssText = 'position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:5px 10px;border-radius:99px;background:#132126e6;color:white;font:600 12px system-ui;white-space:nowrap;pointer-events:none';
  container.append(hint);
  const cursor = svg(root, 'path', {
    d: 'M0 0L6 20L10 14L15 22L19 20L14 12L22 11Z', fill: cream,
    stroke: '#1c2d30', 'stroke-linejoin': 'round', 'stroke-width': 1.4, visibility: 'hidden',
  });
  let hovered, active, twist, pose, previous, lastCursor;
  const cursorPoint = new Vector2();
  function focus(target) {
    for (const entry of Object.values(dots)) {
      entry.dot.setAttribute('r', target === entry ? 5.5 : 3);
      entry.dot.setAttribute('stroke', target === entry ? '#fff' : '#253434');
    }
    for (const ring of Object.values(rings)) {
      ring.line.setAttribute('stroke-width', target === ring ? 2.6 : 1.2);
      ring.line.setAttribute('stroke', target === ring ? cream : gold);
    }
    hint.hidden = !hovered;
    if (hovered) hint.textContent = control[hovered.name.replace(/[LR]$/, '')];
    root.style.cursor = active ? 'grabbing' : hovered ? 'grab' : 'default';
  }
  focus(null);

  const inverseRest = head.matrixWorld.clone().invert(), transform = new Matrix4();
  const point = new Vector3(), projected = new Vector2();
  const pathPoint = root.createSVGPoint();
  function update(width, height, values, ghost) {
    pose = values;
    root.style.display = 'block';
    function project(v, out) {
      v.project(camera);
      out.set(width * (v.x + 1) / 2, height * (1 - v.y) / 2);
    }
    for (const dot of Object.values(dots)) {
      project(bust.getVertexPosition(dot.index, point).applyMatrix4(bust.matrixWorld), dot.point);
      dot.group.setAttribute('transform', `translate(${dot.point.x},${dot.point.y})`);
    }
    const { cornerL: left, cornerR: right, chin, lipUpper: lip } = dots;
    const angle = Math.atan2(dots.cheekL.point.y - dots.cheekR.point.y, dots.cheekL.point.x - dots.cheekR.point.x);
    const rx = left.point.distanceTo(right.point) * .69 + 5;
    const upper = lip.point.clone();
    const lift = Math.max(0, upper.y - Math.min(left.point.y, right.point.y));
    upper.y -= lift;
    const ry = chin.point.distanceTo(upper) * .5 + height * .029 + 5;
    const center = chin.point.clone().lerp(upper, .5);
    transform.multiplyMatrices(head.matrixWorld, inverseRest);
    let jaw = '', crown = '';
    for (let i = 0; i < 64; i++) {
      const a = i * Math.PI / 32, op = i ? 'L' : 'M';
      const x = Math.cos(a), y = Math.sin(a);
      project(point.set(4.4 * x, 2.4, 4.75 * y).multiplyScalar(inch).applyMatrix4(transform), projected);
      if (i === 10) rings.yaw.point.copy(projected);
      crown += op + projected.x.toFixed(2) + ' ' + projected.y.toFixed(2);
      projected.set(center.x + rx * x, center.y + ry * y).rotateAround(center, angle);
      if (i === 6) rings.jawOpen.point.copy(projected);
      jaw += op + projected.x.toFixed(2) + ' ' + projected.y.toFixed(2);
    }
    for (const ring of Object.values(rings)) {
      const d = (ring === rings.yaw ? crown : jaw) + 'Z';
      for (const path of [ring.hit, ring.border, ring.line]) path.setAttribute('d', d);
    }
    const name = ghostControls[ghost] || ghost;
    const target = ghost && (dots[name] || rings[name]);
    if (target) {
      const now = performance.now();
      cursorPoint.lerp(target.point, previous ? 1 - Math.exp((lastCursor - now) / 48) : 1);
      lastCursor = now;
      cursor.setAttribute('transform', `translate(${cursorPoint.x},${cursorPoint.y})`);
    }
    if (target !== previous) {
      cursor.setAttribute('visibility', target ? 'visible' : 'hidden');
      focus(hovered || target);
      previous = target;
    }
  }

  // Hit regions overlap around the lips and lids. Resolve by proximity,
  // independent of SVG stacking order, with a 44 px diameter for every dot.
  function pick(event) {
    const rect = root.getBoundingClientRect();
    pathPoint.x = event.clientX - rect.x;
    pathPoint.y = event.clientY - rect.y;
    let closest, min = 22;
    for (const dot of Object.values(dots)) {
      const distance = dot.point.distanceTo(pathPoint);
      if (distance < min) { closest = dot; min = distance; }
    }
    for (const ring of Object.values(rings)) {
      if (ring.border.isPointInStroke(pathPoint) && min > 5) return ring;
      if (!closest && ring.hit.isPointInStroke(pathPoint)) closest = ring;
    }
    return closest;
  }
  function hover(next) {
    if (hovered === next) return;
    hovered = next;
    focus(hovered || previous);
  }
  root.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (active) {
      if (active.name !== 'yaw' || twist) return;
      twist = { id: event.pointerId, start: Math.atan2(event.clientY - active.y, event.clientX - active.x) };
      root.setPointerCapture(event.pointerId);
      return;
    }
    const picked = pick(event);
    if (!picked) return;
    onStart();
    active = { id: event.pointerId, name: picked.name, base: { ...pose }, x: event.clientX, y: event.clientY };
    root.setPointerCapture(event.pointerId);
    hovered = picked;
    focus(picked);
  }, { signal });
  root.addEventListener('pointermove', event => {
    if (!active) return hover(pick(event));
    const x = event.clientX - active.x, y = event.clientY - active.y;
    if (twist?.id === event.pointerId) {
      const d = Math.atan2(y, x) - twist.start;
      onInput({ roll: limit((active.base.roll || 0) + Math.atan2(Math.sin(d), Math.cos(d)) / .38) });
    } else if (event.pointerId === active.id) {
      const distance = MathUtils.clamp(container.clientHeight * .1, 38, 65);
      onInput(drag(active.name, active.base, x / distance, -y / distance, event.shiftKey));
    }
  }, { signal });
  root.addEventListener('pointerleave', () => { if (!active) hover(null); }, { signal });
  root.addEventListener('lostpointercapture', event => {
    if (event.pointerId === active?.id) {
      active = twist = null;
      hover(null);
    } else if (event.pointerId === twist?.id) twist = null;
  }, { signal });
  return {
    update,
    hide() {
      root.style.display = 'none';
      active = twist = null;
      hover(null);
      hint.hidden = true;
    },
    dispose() { root.remove(); hint.remove(); },
  };
}
