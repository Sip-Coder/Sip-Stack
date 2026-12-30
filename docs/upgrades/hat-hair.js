// Hat hair for studio copies.
//
// API
//   applyHatHair(actor, { hat, hair, tier })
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

const HAT_NAME = /^(sun hat|work cap|newsboy cap|toque|hat)$/i;
const HAIR_NAME = /^(hair|groom)$/i;
const SKIP_HAIR = /hat|cap|toque|band|headphone|helmet|visor|ear|lash|brow|beard|moustache|mustache/i;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (x, a, b) => {
  const t = clamp((x - a) / (b - a || 1), 0, 1);
  return t * t * (3 - 2 * t);
};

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
    return {pos: target.V, nrm: target.N, groups: target.groups, head: target.head, kind: 'bind'};
  }
  if (target.positions && target.groups) {
    return {pos: target.positions, nrm: target.normals, groups: target.groups, head: target.head, kind: 'posed'};
  }
  if (target.isMesh && target.geometry?.attributes?.position) {
    const pos = target.geometry.attributes.position;
    return {
      pos: pos.array,
      nrm: target.geometry.attributes.normal?.array,
      groups: [{name: target.name || 'Hair', from: 0, to: pos.count * 3}],
      head: null,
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
    if (actor?.root) return collectMeshes(actor.root, name => /toque|hat|cap/i.test(name) && !/hair/i.test(name));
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
  let n = 0;
  const p = [0, 0, 0];
  for (let i = from; i < to; i += 3) {
    readPoint(pos, i, p);
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p[k]);
      max[k] = Math.max(max[k], p[k]);
    }
    n++;
  }
  return {min, max, n};
}

function skullOf(pos, hair, head, unit) {
  const box = sampleBounds(pos, hair.from, hair.to);
  const cx = 0;
  const cy = Number.isFinite(head) ? head : (box.min[1] + box.max[1]) * 0.5;
  const cz = -1.9 * unit;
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
  if (!count) radius = Math.max(box.max[0] - cx, 7.5 * unit);
  else radius /= count;
  return {cx, cy, cz, radius, box};
}

function hatFrame(pos, hat, meshes, unit) {
  const pts = [];
  const p = [0, 0, 0];
  if (hat) {
    for (let i = hat.from; i < hat.to; i += 3) {
      readPoint(pos, i, p);
      pts.push(p[0], p[1], p[2]);
    }
  }
  for (const mesh of meshes) {
    mesh.updateMatrixWorld?.(true);
    const attr = mesh.geometry?.attributes?.position;
    if (!attr) continue;
    // Separate toque meshes are authored in metres and parented in the
    // actor's metre frame. Convert into the hair buffer's units.
    const scale = unit === 1 ? 100 : 1;
    for (let i = 0; i < attr.count; i++) {
      pts.push(attr.getX(i) * scale, attr.getY(i) * scale, attr.getZ(i) * scale);
    }
  }
  if (!pts.length) return null;
  let low = Infinity, high = -Infinity, crown = 0, n = 0;
  for (let i = 0; i < pts.length; i += 3) {
    low = Math.min(low, pts[i + 1]);
    high = Math.max(high, pts[i + 1]);
  }
  // Brim is the lower band of the hat. The crown sits above it.
  const brim = low + (high - low) * 0.18;
  for (let i = 0; i < pts.length; i += 3) {
    if (pts[i + 1] < brim) continue;
    crown += Math.hypot(pts[i], pts[i + 2] + 1.9 * unit);
    n++;
  }
  return {low, high, brim, crown: n ? crown / n : 9 * unit, pts};
}

function radial(p, skull) {
  const x = p[0] - skull.cx, y = p[1] - skull.cy, z = p[2] - skull.cz;
  const len = Math.hypot(x, y, z) || 1;
  return {x: x / len, y: y / len, z: z / len, len};
}

// Restore the tucked scalp toward a full head, then keep only a thin
// shell wherever the hat covers the crown.
function reshapeHair(pos, nrm, hair, skull, frame, unit, tier) {
  const thin = (tier === 'low' ? 0.16 : 0.22) * unit;
  const band = 0.55 * unit;
  const p = [0, 0, 0];
  let compressed = 0, restored = 0;
  const cover = frame.brim - 0.15 * unit;
  for (let i = hair.from; i < hair.to; i += 3) {
    readPoint(pos, i, p);
    const dir = radial(p, skull);
    const under = p[1] > cover && dir.len < frame.crown + 1.6 * unit;
    const near = Math.abs(p[1] - frame.brim) < band;
    if (under) {
      // Thin continuous layer, close to the scalp. The source crown was
      // tucked, so lift it onto the shell rather than leaving a hollow.
      const shell = Math.max(dir.len, skull.radius * 0.92) ;
      const target = skull.radius + thin + Math.max(0, dir.len - skull.radius) * 0.18;
      const next = Math.min(shell, target);
      p[0] = skull.cx + dir.x * next;
      p[1] = skull.cy + dir.y * next;
      p[2] = skull.cz + dir.z * next;
      compressed++;
    } else if (dir.len < skull.radius * 0.98 && p[1] > skull.cy - 2 * unit) {
      // Sides and nape keep the full groom. Undo the hat tuck so the
      // hairline is one continuous head rather than a cut around the brim.
      const lift = skull.radius + (tier === 'low' ? 0.28 : 0.38) * unit;
      const next = dir.len + (lift - dir.len) * 0.55;
      p[0] = skull.cx + dir.x * next;
      p[1] = skull.cy + dir.y * next;
      p[2] = skull.cz + dir.z * next;
      restored++;
    }
    if (near && !under) {
      // Slight band compression so the brim sits on the hair with no gap.
      const next = dir.len * 0.985;
      p[0] = skull.cx + dir.x * next;
      p[1] = skull.cy + dir.y * next;
      p[2] = skull.cz + dir.z * next;
    }
    writePoint(pos, i, p);
    if (nrm) {
      nrm[i] = dir.x;
      nrm[i + 1] = dir.y;
      nrm[i + 2] = dir.z;
    }
  }
  return {compressed, restored};
}

function seatHatBuffer(pos, hat, skull, unit) {
  if (!hat) return 0;
  const clear = 0.28 * unit;
  const p = [0, 0, 0];
  let moved = 0;
  for (let i = hat.from; i < hat.to; i += 3) {
    readPoint(pos, i, p);
    const dir = radial(p, skull);
    const need = skull.radius + clear;
    // Only the crown is seated. The brim stays where the costume placed it.
    if (p[1] > skull.cy + 2.2 * unit && dir.len < need) {
      p[0] = skull.cx + dir.x * need;
      p[1] = skull.cy + dir.y * need;
      p[2] = skull.cz + dir.z * need;
      writePoint(pos, i, p);
      moved++;
    }
  }
  return moved;
}

function seatHatMesh(mesh, skull, unit) {
  if (!mesh?.geometry?.attributes?.position) return 0;
  const attr = mesh.geometry.attributes.position;
  const scale = unit === 1 ? 100 : 1;
  const clear = 0.28 * unit;
  let moved = 0;
  for (let i = 0; i < attr.count; i++) {
    const p = [attr.getX(i) * scale, attr.getY(i) * scale, attr.getZ(i) * scale];
    const dir = radial(p, skull);
    const need = skull.radius + clear;
    if (p[1] > skull.cy + 4 * unit && dir.len < need) {
      attr.setXYZ(i, (skull.cx + dir.x * need) / scale, (skull.cy + dir.y * need) / scale, (skull.cz + dir.z * need) / scale);
      moved++;
    }
  }
  if (moved) {
    attr.needsUpdate = true;
    mesh.geometry.computeVertexNormals?.();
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
 */
export function applyHatHair(actor, {hat, hair, tier = 'high'} = {}) {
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
    let compressed = 0, restored = 0, seated = 0;
    for (const mesh of hairs) {
      const local = buffersOf(mesh);
      const range = {from: 0, to: local.pos.length};
      const unit = unitOf(null, sampleBounds(local.pos, 0, local.pos.length).max[1]);
      const skull = skullOf(local.pos, range, null, unit);
      const frame = hatFrame(local.pos, null, meshes, unit);
      if (!frame) continue;
      const moved = reshapeHair(local.pos, local.nrm, range, skull, frame, unit, tier);
      compressed += moved.compressed;
      restored += moved.restored;
      mark(local);
      mesh.geometry.computeBoundingSphere?.();
    }
    for (const mesh of meshes) seated += seatHatMesh(mesh, {cx: 0, cy: 0, cz: 0, radius: 0.08}, 0.01);
    return {applied: compressed + restored > 0, compressed, restored, seated, brim: null, unit: 0.01};
  }

  const hairGroup = hairRange(buf, hair);
  const hatGroup = hatRange(buf, hat);
  if (!hairGroup) return {applied: false, reason: 'no hair'};
  if (!hatGroup && !meshes.length) {
    // A toque is a separate object. If the caller only passed the rig,
    // still rebuild the hair and treat the crown as covered.
    if (!(campus?.spec?.hat || actor?.spec?.hat)) return {applied: false, reason: 'no hat'};
  }

  const sample = sampleBounds(buf.pos, hairGroup.from, hairGroup.to);
  const unit = unitOf(buf.head, sample.max[1]);
  const skull = skullOf(buf.pos, hairGroup, buf.head, unit);
  const frame = hatFrame(buf.pos, hatGroup, meshes, unit) || {
    low: skull.cy + 4.2 * unit,
    high: skull.box.max[1] + 1.2 * unit,
    brim: skull.cy + 4.4 * unit,
    crown: skull.radius + 1.4 * unit,
    pts: []
  };

  const moved = reshapeHair(buf.pos, buf.nrm, hairGroup, skull, frame, unit, tier);
  let seated = seatHatBuffer(buf.pos, hatGroup, skull, unit);
  for (const mesh of meshes) seated += seatHatMesh(mesh, skull, unit);
  mark(buf);

  const host = actor.userData ? actor : actor.root || actor;
  if (host.userData) host.userData.hatHair = {brim: frame.brim, unit, tier};

  return {
    applied: true,
    compressed: moved.compressed,
    restored: moved.restored,
    seated,
    brim: frame.brim,
    unit
  };
}
