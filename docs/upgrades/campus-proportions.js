// Studio-only campus proportion fit. Bind edits stay in the Upgrade copy.
// Neck length and shoulder breadth are the campus changes. Limb lengths stay on the shared pose solver.
import {BODY_CANON, canonFor, mix, segmentLengths} from './body-proportions.js';

const smooth = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

function statureOf(mesh) {
  let crown = -1e9, sole = 1e9;
  for (let i = 1; i < mesh.V.length; i += 3) {
    crown = Math.max(crown, mesh.V[i]);
    sole = Math.min(sole, mesh.V[i]);
  }
  return {crown, sole, stature: crown - sole};
}

function groupSpan(mesh, test) {
  let minY = 1e9, maxY = -1e9, minX = 1e9, maxX = -1e9, n = 0;
  for (const group of mesh.groups) {
    if (!test(group)) continue;
    for (let i = group.from; i < group.to; i += 3) {
      minY = Math.min(minY, mesh.V[i + 1]);
      maxY = Math.max(maxY, mesh.V[i + 1]);
      minX = Math.min(minX, mesh.V[i]);
      maxX = Math.max(maxX, mesh.V[i]);
      n++;
    }
  }
  return {minY, maxY, width: maxX - minX, n};
}

export function fitCampusBind(mesh) {
  if (mesh.proportioned) return mesh.proportionFit;
  const sex = mesh.man ? 'male' : 'female';
  const age = mesh.spec?.identity?.age ?? 30;
  const canon = canonFor({sex, age});
  const {crown, stature} = statureOf(mesh);
  const portrait = groupSpan(mesh, (g) => g.name === 'Portrait');
  const shirt = groupSpan(mesh, (g) => g.shirt || /blouse|sweater|shirt/i.test(g.name));
  const hip = groupSpan(mesh, (g) => g.trouser || /trouser|Denim|Waist/i.test(g.name));
  const chin = portrait.minY;
  const shirtTop = shirt.n ? shirt.maxY : chin - 4;
  const neckNow = Math.max(0.4, chin - shirtTop);
  const neckTarget = canon.neckOverStature * stature;
  // The shared gaze solve still aims from the authored head height, so the
  // studio lengthens the neck only partway toward the canon.
  const neckGain = mix(neckNow, neckTarget, 0.28) - neckNow;
  // Shirt width is the clothed bideltoid line. Move it toward the canon
  // shoulder-to-hip relation without flattening the authored torso.
  const hipWidth = hip.n ? Math.max(hip.width, 1) : shirt.width;
  const ratioNow = shirt.n ? shirt.width / hipWidth : 1;
  const ratioTarget = canon.biacromialOverHip;
  const ratioNext = mix(ratioNow, ratioTarget, BODY_CANON.stylization);
  const shoulderGain = shirt.width * (ratioNext / ratioNow - 1);
  const shoulderScale = shirt.width > 1 ? (shirt.width + shoulderGain) / shirt.width : 1;

  const headEnd = mesh.headEnd;
  for (let v = 0; v < headEnd; v += 3) mesh.V[v + 1] += neckGain;

  const neck = mesh.groups.find((g) => g.name === 'Neck');
  if (neck) {
    // The neck group still holds the pre-lift coordinates.
    let neckLow = 1e9, neckHigh = -1e9;
    for (let i = neck.from; i < neck.to; i += 3) {
      neckLow = Math.min(neckLow, mesh.V[i + 1]);
      neckHigh = Math.max(neckHigh, mesh.V[i + 1]);
    }
    const span = Math.max(1, neckHigh - neckLow);
    for (let i = neck.from; i < neck.to; i += 3) {
      const t = smooth((mesh.V[i + 1] - neckLow) / span);
      mesh.V[i + 1] += neckGain * t;
    }
  }

  const waist = hip.maxY || 90;
  const shoulderY = mesh.man ? 138.3 : 132.3;
  for (const group of mesh.groups) {
    if (group.head || group.shoe) continue;
    const sleeve = group.arm || /Sleeve|Cuff|Hand|Forearm|Upper arm/i.test(group.name);
    if (!(group.shirt || group.trouser || sleeve || group.name === 'Waist and belt' || group.name === 'Neck')) continue;
    for (let i = group.from; i < group.to; i += 3) {
      const y = mesh.V[i + 1];
      const rise = smooth((y - waist) / Math.max(8, shoulderY - waist));
      // The same spatial falloff on bare skin and cuffs leaves the
      // wrist constraint intact, including short-sleeve appearances.
      const armFade = sleeve ? smooth((y - (shoulderY - 25)) / 18) : 1;
      const weight = rise * armFade;
      if (weight <= 0) continue;
      mesh.V[i] *= 1 + (shoulderScale - 1) * weight;
    }
  }

  mesh.head += neckGain;
  const fit = {
    sex, age, stature, crown, neckGain, shoulderScale,
    target: segmentLengths(stature, {sex, age}),
  };
  mesh.proportioned = true;
  mesh.proportionFit = fit;
  return fit;
}
