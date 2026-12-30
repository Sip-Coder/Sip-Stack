// Shared adult body canon for Upgrade studio copies.
// Pure data and arithmetic: no three.js, no DOM, no scene side effects.
// Lengths returned by the helpers use the same unit as the stature argument.
//
// Primary limb and breadth ratios are ANSUR II means (Gordon et al., 2014),
// computed from the public male and female CSVs. Joint heights used as a
// cross-check follow Drillis and Contini segment fractions of stature, with
// the joint levels tabulated by Winter: shoulder 0.818 H, elbow 0.630 H,
// wrist 0.485 H, hip 0.530 H, knee 0.285 H, ankle 0.039 H.

const freeze = (value) => Object.freeze(value);

const male = freeze({
  sex: 'male',
  sample: 4082,
  statureMm: 1756.2,
  biacromialMm: 415.7,
  hipMm: 345.7,
  upperArmMm: 335.2,
  forearmMm: 267.9,
  thighMm: 412.5,
  shankMm: 415.5,
  tragionTopMm: 131.1,
  biacromialOverStature: 0.2367,
  hipOverStature: 0.1969,
  biacromialOverHip: 1.202,
  upperArmOverStature: 0.1909,
  forearmOverStature: 0.1525,
  upperOverFore: 1.251,
  thighOverStature: 0.2349,
  shankOverStature: 0.2366,
  thighOverShank: 0.993,
  cervicaleOverStature: 0.864,
  acromialOverStature: 0.8204,
  trochanterOverStature: 0.513,
  kneeOverStature: 0.2781,
  malleolusOverStature: 0.0415,
  sittingOverStature: 0.5229,
  headOverStature: 0.13,
  neckOverStature: 0.05,
});

const female = freeze({
  sex: 'female',
  sample: 1986,
  statureMm: 1628.5,
  biacromialMm: 365.3,
  hipMm: 353.8,
  upperArmMm: 311.2,
  forearmMm: 241.3,
  thighMm: 396.4,
  shankMm: 386.3,
  tragionTopMm: 126.5,
  biacromialOverStature: 0.2244,
  hipOverStature: 0.2173,
  biacromialOverHip: 1.033,
  upperArmOverStature: 0.1911,
  forearmOverStature: 0.1482,
  upperOverFore: 1.29,
  thighOverStature: 0.2434,
  shankOverStature: 0.2372,
  thighOverShank: 1.026,
  cervicaleOverStature: 0.857,
  acromialOverStature: 0.8198,
  trochanterOverStature: 0.5191,
  kneeOverStature: 0.2757,
  malleolusOverStature: 0.0385,
  sittingOverStature: 0.526,
  headOverStature: 0.13,
  neckOverStature: 0.052,
});

// Drillis and Contini fractions of stature. Head is the chin-to-crown
// length. Limb values are the segment lengths implied by the Winter joint
// heights, not the swapped 0.129 / 0.186 labels that appear in some tables.
const drillis = freeze({
  headOverStature: 0.13,
  upperArmOverStature: 0.186,
  forearmOverStature: 0.146,
  thighOverStature: 0.245,
  shankOverStature: 0.246,
  shoulderOverStature: 0.818,
  elbowOverStature: 0.63,
  wristOverStature: 0.485,
  hipOverStature: 0.53,
  kneeOverStature: 0.285,
  ankleOverStature: 0.039,
});

export const BODY_CANON = freeze({
  version: 1,
  // Studio copies keep a share of the authored silhouette so each person
  // still reads as themselves. 0 keeps the source rig, 1 is the full canon.
  stylization: 0.68,
  sources: freeze([
    'Gordon, C. C. et al. 2012 Anthropometric Survey of U.S. Army Personnel (ANSUR II), 2014. Public male and female summary statistics.',
    'Drillis, R. and Contini, R. Body Segment Parameters. NYU, 1966. Segment lengths as fractions of stature.',
    'Winter, D. A. Biomechanics and Motor Control of Human Movement. Joint centres as fractions of stature.',
    'NASA Anthropometric Source Book. Reference stature and segment ratios used as a cross-check against ANSUR II.',
  ]),
  male,
  female,
  drillis,
});

export function sexKey(sex) {
  if (sex === 'female' || sex === 'woman' || sex === false) return 'female';
  return 'male';
}

function ageHeadScale(age) {
  if (!Number.isFinite(age) || age >= 18) return 1;
  // Younger heads are a larger share of stature. Clamp so a child study
  // cannot pull the adult canon past a readable stylized range.
  const years = Math.max(4, age);
  return Math.min(1.18, 1 + (18 - years) * 0.012);
}

export function canonFor({ sex = 'male', age = 30 } = {}) {
  const base = BODY_CANON[sexKey(sex)];
  const head = base.headOverStature * ageHeadScale(age);
  return freeze({
    ...base,
    age,
    headOverStature: head,
    headsTall: 1 / head,
  });
}

export function segmentLengths(stature, options = {}) {
  const canon = canonFor(options);
  const length = (ratio) => stature * ratio;
  return freeze({
    stature,
    sex: canon.sex,
    head: length(canon.headOverStature),
    neck: length(canon.neckOverStature),
    biacromial: length(canon.biacromialOverStature),
    hip: length(canon.hipOverStature),
    upperArm: length(canon.upperArmOverStature),
    forearm: length(canon.forearmOverStature),
    thigh: length(canon.thighOverStature),
    shank: length(canon.shankOverStature),
    shoulderHeight: length(canon.acromialOverStature),
    hipHeight: length(canon.trochanterOverStature),
    kneeHeight: length(canon.kneeOverStature),
    ankleHeight: length(canon.malleolusOverStature),
  });
}

export function mix(current, target, amount = BODY_CANON.stylization) {
  const t = Math.min(1, Math.max(0, amount));
  return current + (target - current) * t;
}

export function blendToward(current, stature, options = {}) {
  const target = segmentLengths(stature, options);
  const amount = options.stylization ?? BODY_CANON.stylization;
  const out = { stature, sex: target.sex };
  for (const key of Object.keys(target)) {
    if (key === 'stature' || key === 'sex') continue;
    const from = current?.[key];
    out[key] = Number.isFinite(from) ? mix(from, target[key], amount) : target[key];
  }
  return freeze(out);
}

export function ratio(part, whole) {
  return whole ? part / whole : 0;
}

export function headsTall(headLength, stature) {
  return headLength ? stature / headLength : 0;
}
