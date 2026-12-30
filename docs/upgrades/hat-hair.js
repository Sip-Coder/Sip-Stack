// Hat hair for studio copies.
//
// API
//   applyHatHair(actor, { hat, hair, tier, skull })
//
//   actor  Studio copy. Accepts a campus bind mesh ({V, N, groups, head}),
//          a posed campus rig ({positions, normals, groups}), a Three.js
//          Object3D, or a hero rig. People and base Heroes factories are
//          not modified; callers pass the upgraded copy only.
//   hat    Optional hat. A mesh group ({from, to}), a Three.js Object3D,
//          a vertex range, or omitted to auto-detect Sun hat, Work cap,
//          Newsboy cap, or a separate toque object.
//   hair   Optional hair. Same shapes as hat, or omitted to auto-detect
//          the Hair group or meshes whose names mention hair or groom.
//   tier   'low' or 'high'. Low keeps the same shape with a slightly
//          thinner shell so phones stay inside the hair budget.
//   host   Optional wearer. A separate toque is reseated on host.hat
//          after host.followHead, so the band stays on the hair.
//   skull  Optional frame. { center, unit }. center is [x, y, z] or
//          {x, y, z} in the same units as the mesh. unit is the size of
//          one centimetre in those units (1 for a campus bind mesh, 0.01
//          for an Equip or posed mesh). When skull is omitted, a campus
//          bind or posed rig keeps the authored head centre, and any
//          other mesh takes the centre from its hair range.
//
// Returns { applied, reason, compressed, restored, seated, brim, unit }.
// applied is false when the actor has no hat or no hair (Hummin, bare heads).
//
// What it does
//   The source groom on a hatted head is cut to fit around the hat: crown
//   locks stop at the brim and the scalp is tucked inward. This helper
//   rebuilds one continuous head of hair from that groom, keeps only a
//   thin layer close to the scalp under the hat, leaves the full groom at
//   the nape, ears and sides, compresses the band where the brim meets
//   the hair, and seats the hat as a separate object on top so the crown
//   covers the thin layer without a gap or a poke-through.
//
// Units follow the buffers: campus bind meshes are centimetres, posed
// campus rigs and hero meshes are metres. The helper detects that from
// head height and writes back in the same units.
//
// Import:
//   import { applyHatHair } from './hat-hair.js';

const HAT_NAME = /^(sun hat|work cap|newsboy cap|toque|hat)$/i;
const HAIR_NAME = /^(hair|groom)$/i;
const SKIP_HAIR = /hat|cap|toque|band|headphone|helmet|visor|ear|lash|brow|beard|moustache|mustache/i;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function unitOf(head, sampleY) {
  const y = Number.isFinite(head) ? head : sampleY;
  return y > 20 ? 1 : 0.01;
}

function readPoint(buf, i, out) {
  out[0] = buf[i];
  out[1] = buf[i + 1];
  out[2] = buf[i + 2];
  return out;
}

function writePoint(buf, i, p) {
  buf[i] = p[0];
  buf[i + 1] = p[1];
  buf[i + 2] = p[2];
}

// Campus bind meshes expose V in centimetres. Posed rigs expose positions
// in metres. Three meshes expose a position attribute.
function buffersOf(target) {
  if (!target) return null;
  if (target.V && target.groups) {
    return {pos: target.V, nrm: target.N, groups: target.groups, head: target.head, indices: target.indices, kind: 'bind'};
  }
  if (target.positions && target.groups) {
    return {pos: target.positions, nrm: target.normals, groups: target.groups, head: target.head, indices: target.indices, kind: 'posed'};
  }
  if (target.isMesh && target.geometry?.attributes?.position) {
    const pos = target.geometry.attributes.position;
    return {
      pos: pos.array,
      nrm: target.geometry.attributes.normal?.array,
      groups: [{name: target.name || 'Hair', from: 0, to: pos.count * 3, start: 0, end: target.geometry.index?.count || 0}],
      head: null,
      indices: target.geometry.index?.array,
      kind: 'mesh',
      mesh: target,
      attr: pos
    };
  }
  return null;
}

function findGroup(groups, test) {
  return groups?.find(g => test(g.name || '')) || null;
}

function collectMeshes(root, test, out = []) {
  if (!root) return out;
  if (root.isMesh && test(root.name || '')) out.push(root);
  const kids = root.children || [];
  for (const child of kids) collectMeshes(child, test, out);
  return out;
}

function resolveCampus(actor) {
  if (buffersOf(actor)) return actor;
  if (actor?.rig && buffersOf(actor.rig)) return actor.rig;
  if (actor?.body?.geometry && actor.rig) return actor.rig;
  return null;
}

function hatMeshes(actor, hat) {
  if (!hat) {
    if (actor?.hat?.isObject3D) return [actor.hat];
    if (actor?.isObject3D) return collectMeshes(actor, name => HAT_NAME.test(name) || /toque/i.test(name));
    if (actor?.root) return collectMeshes(actor.root, name => HAT_NAME.test(name) || /toque/i.test(name));
    return [];
  }
  if (hat.isObject3D) return [hat];
  if (Array.isArray(hat) && hat[0]?.isObject3D) return hat;
  return [];
}

function hairRange(buf, hair) {
  if (!hair) return findGroup(buf.groups, name => HAIR_NAME.test(name));
  if (typeof hair.from === 'number' && typeof hair.to === 'number') return hair;
  if (hair.isMesh) return {name: hair.name, from: 0, to: hair.geometry.attributes.position.count * 3, mesh: hair};
  return findGroup(buf.groups, name => HAIR_NAME.test(name));
}

function hatRange(buf, hat) {
  if (hat && typeof hat.from === 'number') return hat;
  return findGroup(buf.groups, name => HAT_NAME.test(name));
}

function sampleBounds(pos, from, to) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const p = [0, 0, 0];
  for (let i = from; i < to; i += 3) {
    readPoint(pos, i, p);
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p[k]);
      max[k] = Math.max(max[k], p[k]);
    }
  }
  return {min, max};
}

function centreOf(center) {
  if (!center) return null;
  if (Array.isArray(center) && center.length >= 3) return {cx: center[0], cy: center[1], cz: center[2]};
  if (Number.isFinite(center.x) && Number.isFinite(center.y) && Number.isFinite(center.z)) {
    return {cx: center.x, cy: center.y, cz: center.z};
  }
  return null;
}

// Campus heads are authored at x = 0, z = -1.9 cm. Other meshes, Equip
// among them, sit in their own bind frame, so the centre comes from the hair.
function skullOf(pos, hair, head, unit, frame, campus) {
  const box = sampleBounds(pos, hair.from, hair.to);
  const given = centreOf(frame?.center);
  let cx, cy, cz;
  if (given) {
    cx = given.cx; cy = given.cy; cz = given.cz;
  } else if (campus) {
    cx = 0;
    cy = Number.isFinite(head) ? head : (box.min[1] + box.max[1]) * 0.5;
    cz = -1.9 * unit;
  } else {
    cx = (box.min[0] + box.max[0]) * 0.5;
    cz = (box.min[2] + box.max[2]) * 0.5;
    // The crown, not the hanging lengths, sets the height of the centre.
    let top = box.max[1], band = 0, countY = 0;
    const p = [0, 0, 0];
    const floor = box.min[1] + (box.max[1] - box.min[1]) * 0.55;
    for (let i = hair.from; i < hair.to; i += 3) {
      readPoint(pos, i, p);
      if (p[1] < floor) continue;
      band += p[1];
      countY++;
    }
    cy = countY ? band / countY - 4.2 * unit : (box.min[1] + box.max[1]) * 0.5;
    if (!Number.isFinite(cy)) cy = top;
  }
  // Radius of the visible hairline, used as the scalp the thin layer sits on.
  let radius = 0, count = 0;
  const p = [0, 0, 0];
  const line = cy + 1.2 * unit;
  for (let i = hair.from; i < hair.to; i += 3) {
    readPoint(pos, i, p);
    if (Math.abs(p[1] - line) > 1.4 * unit) continue;
    radius += Math.hypot(p[0] - cx, p[2] - cz);
    count++;
  }
  if (!count) radius = Math.max(Math.abs(box.max[0] - cx), Math.abs(box.min[0] - cx), 7.5 * unit);
  else radius /= count;
  return {cx, cy, cz, radius, box};
}

function meshPoints(mesh, unit) {
  mesh.updateMatrixWorld?.(true);
  const attr = mesh.geometry?.attributes?.position;
  if (!attr) return [];
  const scale = unit === 1 ? 100 : 1;
  const e = mesh.matrixWorld?.elements;
  const pts = [];
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i), y = attr.getY(i), z = attr.getZ(i);
    if (e) {
      pts.push(
        (e[0] * x + e[4] * y + e[8] * z + e[12]) * scale,
        (e[1] * x + e[5] * y + e[9] * z + e[13]) * scale,
        (e[2] * x + e[6] * y + e[10] * z + e[14]) * scale
      );
    } else pts.push(x * scale, y * scale, z * scale);
  }
  return pts;
}

function boundsOf(pts) {
  let low = Infinity, high = -Infinity;
  for (let i = 1; i < pts.length; i += 3) {
    low = Math.min(low, pts[i]);
    high = Math.max(high, pts[i]);
  }
  return {low, high};
}

// A separate toque is often still in its local metre frame when the studio
// copy is built. Those points do not sit on the head, so they cannot set the brim.
function meshFitsHair(pts, hairBox, unit) {
  if (pts.length < 9) return false;
  const hat = boundsOf(pts);
  const hairMid = (hairBox.min[1] + hairBox.max[1]) * 0.5;
  return hat.high > hairMid && hat.low < hairBox.max[1] + 8 * unit && hat.high > hairBox.min[1];
}

function hatFrame(pos, hat, meshes, hairBox, unit, crownLimit, skull) {
  const cx = skull?.cx || 0;
  const cz = skull?.cz ?? -1.9 * unit;
  const pts = [];
  const p = [0, 0, 0];
  if (hat) {
    for (let i = hat.from; i < hat.to; i += 3) {
      readPoint(pos, i, p);
      pts.push(p[0], p[1], p[2]);
    }
  }
  const fitted = [];
  for (const mesh of meshes) {
    const sampled = meshPoints(mesh, unit);
    if (!meshFitsHair(sampled, hairBox, unit)) continue;
    fitted.push(mesh);
    for (let i = 0; i < sampled.length; i++) pts.push(sampled[i]);
  }
  if (!pts.length) return {frame: null, fitted};
  let high = -Infinity;
  for (let i = 1; i < pts.length; i += 3) high = Math.max(high, pts[i]);
  // The wide brim and the visor hang below the crown. The hem is the
  // lowest point of the crown itself, where the hair has to meet the hat.
  crownLimit = crownLimit || 12 * unit;
  let low = Infinity, crown = 0, n = 0;
  for (let i = 0; i < pts.length; i += 3) {
    const reach = Math.hypot(pts[i] - cx, pts[i + 2] - cz);
    if (reach > crownLimit) continue;
    low = Math.min(low, pts[i + 1]);
    crown += reach;
    n++;
  }
  if (!n) {
    for (let i = 0; i < pts.length; i += 3) low = Math.min(low, pts[i + 1]);
  }
  const brim = low + 0.35 * unit;
  return {frame: {low, high, brim, crown: n ? crown / n : 9 * unit, toque: !hat && fitted.length > 0}, fitted};
}

// Head radius by direction and height. Hair has to sit just outside the
// skin in that direction, or the scalp shows between the groom and the hat.
function headField(buf, unit, skull) {
  const face = findGroup(buf.groups, name => /^(portrait|head)$/i.test(name));
  if (!face) return null;
  const cx = skull?.cx || 0;
  const cz = skull?.cz ?? -1.9 * unit;
  const step = 0.7 * unit;
  const bins = 20;
  const field = new Map();
  const p = [0, 0, 0];
  for (let i = face.from; i < face.to; i += 3) {
    readPoint(buf.pos, i, p);
    const yaw = Math.atan2(p[0] - cx, p[2] - cz);
    const bin = Math.round((yaw + Math.PI) / (Math.PI * 2) * bins) % bins;
    const key = bin + ':' + Math.round(p[1] / step);
    const reach = Math.hypot(p[0] - cx, p[2] - cz);
    field.set(key, Math.max(field.get(key) || 0, reach));
  }
  return {step, bins, field, cx, cz};
}

function skinAt(skin, p, fallback) {
  if (!skin) return fallback;
  const cx = skin.cx || 0;
  const cz = skin.cz ?? -1.9 * (fallback > 1 ? 1 : 0.01);
  const yaw = Math.atan2(p[0] - cx, p[2] - cz);
  const bin = Math.round((yaw + Math.PI) / (Math.PI * 2) * skin.bins) % skin.bins;
  const slice = Math.round(p[1] / skin.step);
  let radius = 0;
  for (let b = -1; b <= 1; b++) for (let s = -1; s <= 1; s++) {
    const key = ((bin + b + skin.bins) % skin.bins) + ':' + (slice + s);
    radius = Math.max(radius, skin.field.get(key) || 0);
  }
  return radius || fallback;
}

function radial(p, skull) {
  const x = p[0] - skull.cx, y = p[1] - skull.cy, z = p[2] - skull.cz;
  const len = Math.hypot(x, y, z) || 1;
  return {x: x / len, y: y / len, z: z / len, len};
}

function horiz(p, skull) {
  return Math.hypot(p[0] - skull.cx, p[2] - skull.cz);
}

// One continuous groom. Under the hat the hair is a thin shell on the
// scalp. At the brim the cut edge is lifted so the hair meets the hat.
// Nape, ears and sides keep the full groom.
function reshapeHair(pos, nrm, hair, skull, frame, unit, tier, skin) {
  const thin = (tier === 'low' ? 0.16 : 0.24) * unit;
  const shell = skull.radius + thin;
  const p = [0, 0, 0];
  let compressed = 0, restored = 0;
  const hem = frame.low;
  for (let i = hair.from; i < hair.to; i += 3) {
    readPoint(pos, i, p);
    const dir = radial(p, skull);
    const reach = horiz(p, skull);
    const onHead = reach < skull.radius + 2.2 * unit;
    // The tucked scalp sits inside the skin, so the head shows between the
    // hair and the hat. Push that band back out to a thin shell. Hair well
    // inside the crown can stay thin; the hat covers it.
    const covered = onHead && p[1] > hem - 0.35 * unit;
    // The source groom stops short of the hat. Raise that cut edge until
    // the hair meets the hem. Nape, ears and the hanging lengths stay put.
    const gap = frame.toque && onHead && p[1] <= hem && p[1] > hem - 2.6 * unit && reach > skull.radius * 0.62;
    if (covered) {
      const clear = skinAt(skin, p, shell) + 0.28 * unit;
      const deep = p[1] > hem + 1.4 * unit;
      // Stay outside the skin and inside the hat. A deep crown can be thin.
      let want = Math.max(reach, clear);
      if (deep && want > clear + 0.4 * unit) want = clear + 0.12 * unit;
      want = Math.min(want, clear + 0.2 * unit);
      if (Math.abs(want - reach) > 1e-4 && reach > 1e-4) {
        const s = want / reach;
        p[0] = skull.cx + (p[0] - skull.cx) * s;
        p[2] = skull.cz + (p[2] - skull.cz) * s;
        if (want > reach) restored++;
        else compressed++;
      }
    }
    if (gap) {
      const t = clamp((p[1] - (hem - 2.6 * unit)) / (2.6 * unit), 0, 1);
      p[1] += Math.max(0, hem - 0.05 * unit - p[1]) * (0.15 + 0.7 * t);
      restored++;
    }
    writePoint(pos, i, p);
    if (nrm && (covered || gap)) {
      const d = radial(p, skull);
      nrm[i] = d.x;
      nrm[i + 1] = d.y;
      nrm[i + 2] = d.z;
    }
  }
  return {compressed, restored};
}

// Walk the same triangle strips the campus groom uses. A cut lock ends
// near the brim; carry its upper rows onto the thin scalp under the hat.
function strips(buf, group) {
  const idx = buf.indices;
  if (!idx || group.start == null || group.end == null) return [];
  const runs = [];
  for (let j = group.start; j < group.end; ) {
    const first = idx[j];
    const width = Math.max(idx[j + 1], idx[j + 2]) - first;
    if (width <= 0) break;
    const wrap = idx[j + (width - 1) * 6] === first + width - 1;
    const step = (wrap ? width : width - 1) * 6;
    if (step <= 0) break;
    let rows = 1;
    do { j += step; rows++; } while (j < group.end && idx[j] === first + width * (rows - 1));
    runs.push({first, width, rows});
  }
  return runs;
}

function continueLocks(buf, hair, skull, frame, unit, tier) {
  const group = buf.groups.find(g => g.name === (hair.name || 'Hair')) || hair;
  const thin = (tier === 'low' ? 0.18 : 0.28) * unit;
  const shell = skull.radius + thin;
  const p = [0, 0, 0];
  let moved = 0;
  const crown = Math.min(frame.high - 0.8 * unit, frame.low + 2.4 * unit);
  for (const run of strips(buf, group)) {
    if (run.width >= 28 || run.rows < 4) continue;
    let top = -Infinity, low = Infinity;
    for (let r = 0; r < run.rows; r++) for (let c = 0; c < run.width; c++) {
      const y = buf.pos[(run.first + r * run.width + c) * 3 + 1];
      top = Math.max(top, y);
      low = Math.min(low, y);
    }
    // Only locks that were cut at the hat. Hanging lengths stay down.
    if (top < frame.low - 3.2 * unit || low > frame.low + 0.4 * unit) continue;
    if (top > frame.low + 1.6 * unit && top - low > 6 * unit) continue;
    for (let r = 0; r < run.rows; r++) {
      const t = run.rows === 1 ? 1 : r / (run.rows - 1);
      if (t < 0.35) continue;
      const rise = (t - 0.35) / 0.65;
      for (let c = 0; c < run.width; c++) {
        const i = (run.first + r * run.width + c) * 3;
        readPoint(buf.pos, i, p);
        if (p[1] < frame.low - 3.2 * unit) continue;
        const dir = radial(p, skull);
        const next = dir.len + (shell - dir.len) * 0.7 * rise;
        p[0] = skull.cx + dir.x * next;
        p[2] = skull.cz + dir.z * next;
        p[1] = p[1] + (crown - p[1]) * rise;
        writePoint(buf.pos, i, p);
        moved++;
      }
    }
  }
  return moved;
}

function seatHatBuffer(pos, hat, skull, frame, unit) {
  if (!hat) return 0;
  const clear = 0.42 * unit;
  const p = [0, 0, 0];
  let moved = 0;
  for (let i = hat.from; i < hat.to; i += 3) {
    readPoint(pos, i, p);
    const dir = radial(p, skull);
    const need = skull.radius + clear;
    // Only the crown is seated. The brim stays where the costume placed it.
    if (p[1] > frame.brim && dir.len < need) {
      p[0] = skull.cx + dir.x * need;
      p[1] = skull.cy + dir.y * need;
      p[2] = skull.cz + dir.z * need;
      writePoint(pos, i, p);
      moved++;
    }
  }
  return moved;
}

function mark(buf) {
  if (buf.attr) buf.attr.needsUpdate = true;
  if (buf.mesh) buf.mesh.geometry.attributes.normal && (buf.mesh.geometry.attributes.normal.needsUpdate = true);
}

/**
 * Build one continuous head of hair and seat the hat on top.
 * @param {object} actor studio copy
 * @param {{hat?: object, hair?: object, tier?: string}} [options]
 * @returns {{applied: boolean, reason?: string, compressed?: number, restored?: number, seated?: number, brim?: number, unit?: number}}
 */
function dropToque(mesh, line, unit) {
  if (!mesh || !Number.isFinite(line)) return;
  mesh.updateMatrixWorld?.(true);
  const pts = meshPoints(mesh, unit);
  if (pts.length < 9) return;
  const hat = boundsOf(pts);
  // The band has to meet the hair. A toque that rides high leaves skin
  // between the hem and the groom. The anchor writes a matrix, so the
  // drop goes on that matrix rather than on position.
  const gap = Math.max(hat.low - (line - 0.35 * unit), 1.6 * unit);
  if (gap > 0.12 * unit) {
    const drop = Math.min(gap, 2.2 * unit) / (unit === 1 ? 100 : 1);
    if (mesh.matrix) {
      mesh.matrix.elements[13] -= drop;
      mesh.matrixWorldNeedsUpdate = true;
      mesh.updateMatrixWorld?.(true);
    } else {
      mesh.position.y -= drop;
      mesh.updateMatrixWorld?.(true);
    }
  }
}

function hairLineOf(buf, hair, skull) {
  // The crown sits inside the hat. The line the hem has to meet is the
  // top of the hair that still stands outside the head.
  let line = -Infinity;
  const p = [0, 0, 0];
  for (let i = hair.from; i < hair.to; i += 3) {
    readPoint(buf.pos, i, p);
    if (horiz(p, skull) < skull.radius * 0.92) continue;
    line = Math.max(line, p[1]);
  }
  return line;
}

export function applyHatHair(actor, {hat, hair, tier = 'high', host, skull: skullFrame} = {}) {
  if (!actor) return {applied: false, reason: 'no actor'};
  if (actor.name === 'hummin' || actor.userData?.robot) {
    return {applied: false, reason: 'hummin'};
  }

  const campus = resolveCampus(actor);
  const buf = buffersOf(campus) || buffersOf(actor);
  const meshes = hatMeshes(actor, hat);
  if (!buf && !meshes.length) return {applied: false, reason: 'no hair buffer'};

  // Hero and other Object3D grooms: reshape hair meshes in place.
  if (!buf) {
    const root = actor.root || actor;
    const hairs = hair?.isObject3D ? [hair] : collectMeshes(root, name => /hair|groom|lock/i.test(name) && !SKIP_HAIR.test(name));
    if (!hairs.length || !meshes.length) return {applied: false, reason: 'no hat'};
    let compressed = 0, restored = 0;
    for (const mesh of hairs) {
      const local = buffersOf(mesh);
      const range = {from: 0, to: local.pos.length};
      const unit = Number.isFinite(skullFrame?.unit) ? skullFrame.unit : unitOf(null, sampleBounds(local.pos, 0, local.pos.length).max[1]);
      const skull = skullOf(local.pos, range, null, unit, skullFrame, false);
      const hairBox = sampleBounds(local.pos, 0, local.pos.length);
      const {frame} = hatFrame(local.pos, null, meshes, hairBox, unit, skull.radius + 3.6 * unit, skull);
      if (!frame) continue;
      const moved = reshapeHair(local.pos, local.nrm, range, skull, frame, unit, tier, null);
      compressed += moved.compressed;
      restored += moved.restored;
      mark(local);
      mesh.geometry.computeBoundingSphere?.();
    }
    return {applied: compressed + restored > 0, compressed, restored, seated: 0, brim: null, unit: 0.01};
  }

  const hairGroup = hairRange(buf, hair);
  const hatGroup = hatRange(buf, hat);
  if (!hairGroup) return {applied: false, reason: 'no hair'};

  const hairBox = sampleBounds(buf.pos, hairGroup.from, hairGroup.to);
  const unit = Number.isFinite(skullFrame?.unit) ? skullFrame.unit : unitOf(buf.head, hairBox.max[1]);
  const campusFrame = (buf.kind === 'bind' || buf.kind === 'posed') && Number.isFinite(buf.head);
  const skull = skullOf(buf.pos, hairGroup, buf.head, unit, skullFrame, campusFrame);
  const framed = hatFrame(buf.pos, hatGroup, meshes, hairBox, unit, skull.radius + 3.6 * unit, skull);
  if (!hatGroup && !framed.fitted.length) {
    // A toque is a separate object. If the caller only passed the rig,
    // still rebuild the hair and treat the crown as covered.
    if (!(campus?.spec?.hat || actor?.spec?.hat || meshes.length)) return {applied: false, reason: 'no hat'};
  }

  const frame = framed.frame || {
    low: skull.cy + 3.6 * unit,
    high: hairBox.max[1] + 1.6 * unit,
    brim: skull.cy + 4.2 * unit,
    crown: skull.radius + 1.6 * unit,
    toque: true
  };

  const moved = reshapeHair(buf.pos, buf.nrm, hairGroup, skull, frame, unit, tier, headField(buf, unit, skull));
  // Locks already belong to the same groom. The hem lift above carries
  // their cut roots up to the hat; a second rise made fibres spike through.
  void continueLocks;
  const seated = seatHatBuffer(buf.pos, hatGroup, skull, frame, unit);
  mark(buf);

  const wearer = host || actor;
  if (frame.toque && wearer?.hat) {
    const line = hairLineOf(buf, hairGroup, skull);
    const reseat = () => dropToque(wearer.hat, line, unit);
    reseat();
    if (typeof wearer.followHead === 'function' && !wearer.followHead.hatHair) {
      const follow = wearer.followHead;
      const wrapped = () => { follow(); reseat(); };
      wrapped.hatHair = true;
      wearer.followHead = wrapped;
    }
  }

  const hostNode = wearer.userData ? wearer : wearer.root || actor;
  if (hostNode.userData) hostNode.userData.hatHair = {brim: frame.brim, unit, tier};

  return {
    applied: true,
    compressed: moved.compressed,
    restored: moved.restored,
    seated,
    brim: frame.brim,
    unit
  };
}
