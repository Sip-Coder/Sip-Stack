// Specialise the shared rig at build time. No runtime string compilation and
// no edits to the assets that Astra, ISG and the estate already rely on.
import {readFileSync,writeFileSync} from 'node:fs';
import {styleHair} from './style-hair.mjs';

const input=new URL('../docs/tour-people.js',import.meta.url);
const output=new URL('../docs/campus/people.js',import.meta.url);
let src=styleHair(readFileSync(input,'utf8'));
function patch(find,replace) {
  const i=src.indexOf(find);
  if(i<0||src.indexOf(find,i+1)>=0)throw Error('Check shared rig at '+find);
  src=src.slice(0,i)+replace+src.slice(i+find.length);
}
// The campus assets use their own portrait, hand and garment topology.
// Strip gallery-only geometry before matching campus attachment points.
// These blocks all close on their opening indent. Keep any fallback after
// the closing brace, including the original lower-resolution geometry.
function omit(first,last) {
  const a=src.indexOf(first), b=src.indexOf(last,a);
  if(a<0 || b<=a)throw Error('Check gallery section '+first);
  patch(src.slice(a,b),'');
}
omit('  // Standalone, high-resolution portrait','  return { create, createCrew, createVisitor, createPortrait }');
omit('    const studioHands =','    const crewArm =');
omit('        // Match the first palm rings','        grid(');
omit('            if (!studioHands','          },');
omit('if (studioHands) visitorDigit','tube(');
omit('// The studio samples the iris','ball(F(eyeX * s');
omit('          // Bind the spine to the pinch','          if (studioHands)');
patch('      const hardware = []\n','');
patch('eyes = [], eyeRegions = [],','eyes = [],');
patch('eyes, eyeRegions,','eyes,');
patch('            const surface = H(', '            return H(');
patch('studioHands ? [4.5, -4.68, -4.15] : ','');
patch('studioHands ? 1.02 : ','');
src=src.replace(/^( +)if \((?:spec\?\.(?:studioFace|portraitOnly)|museumFit|studioHands)\b.*\{\n[\s\S]*?^\1\}\)?(?: else (.*))?\n/gm,
  (_,indent,fallback)=>fallback ? indent+fallback+'\n' : '');
if (/studioHands|visitorDigit|eyeRegions/.test(src)) throw Error('Unexpected gallery anatomy in campus build');
// Fold the disabled numeric overrides so the standard feature expressions
// are shared with the tours and can be specialised by the patches below.
src=src.replace(/\(spec\??\.studioFace \? [.\d]+ : ([.\d]+)\)/g,'$1')
  .replace(/(?:museumFit|spec\?\.studioFace) \? (?:[.\d]+|\(man \? [.\d]+ : [.\d]+\)) : /g,'');
const start=src.indexOf('      // Vary jaw'),end=src.indexOf('      eyeX =');
if(start<0||end<=start)throw Error('Missing face parameter block');
patch(src.slice(start,end),`      features = spec?.identity ?? identity(''),
      {jaw, cheek, nose, flare, spacing, aperture, slant, brow, smile, mouth, iris, lips, raised} = features,
      stubble = fullBeard ? 1 : whiskers === 'stubble' ? 0.5 : 0,
`);
patch(`      raised = museumGuest ? (faceTrait(9) - 0.5) * 0.38 : 0,
      lips = museumGuest ? mix(0.78, 1.2, faceTrait(16)) : 1,
`,'');
patch('const TourPeople =', 'export const TourPeople =');
// A vest can leave the belt clear without adding an apron.
patch('} else if (!galleryWear && !staff) {', '} else if (!galleryWear && !staff && spec?.bag !== false) {');
patch('    function group(name) {',`    let shapingHead = false
    function group(name) {
      if (name === 'Portrait') shapingHead = true
      if (name === 'Neck') shapingHead = false`);
patch(`          b.push(p)
          V.push(...p)
          K.push(...rgb(typeof c == 'function' ? c(p, u, v) : c))`,
`          // Paint in rest coordinates. Move every attachment with the same
          // head warp before deriving the normals, keeping hat and neck fixed.
          K.push(...rgb(typeof c == 'function' ? c(p, u, v) : c))
          if (shapingHead) {
            const y = p[1] - head
            const width = mix(1, features.width, sm((5 - y) / 5))
            p = [p[0] * width, p[1] + lo(y, 0) * (features.length - 1), p[2]]
          }
          b.push(p)
          V.push(...p)`);
patch('compact ? 32 : 52,\n      compact ? 27 : 44,','compact ? 32 : 72,\n      compact ? 27 : 60,');
patch('compact ? 10 : 16,\n        compact ? 5 : 7,','compact ? 10 : 24,\n        compact ? 5 : 11,');
patch('w * mix(jaw,','w * mix(1, features.chinWidth, sm((-y - 8) / 2.8)) * mix(jaw,');
// Hollow out the throat just under the jaw. Keep the base pinned under the
// collar and taper the nape back into the skull behind the ears.
patch('6.07 : 4.91, 5.48, 0, -1.34', '5.71 : 4.73, 5.26, 0, -1.46');
patch('5.79 : 5, 5.83, 0, -1.4', '5.38 : 4.76, 5.41, 0, -1.61');
patch('5.88, 6.05, 0, -1.11','5.62, 5.93, 0, -1.39');
patch('0.63 * G(a - 4, y + 2.85','0.38 * G(a - 4, y + 2.85');
patch('0.4 * G(x, y + 3.4','0.24 * G(x, y + 3.4');
patch('1 - 0.25 * G(y + 3.97, x','1 - 0.16 * G(y + 3.97, x');
patch('0.68 * G(x - 4, y + 2.34','features.malar * G(x - 4, y + 2.34');
patch('0.41 * G(x - 3, y - 0.18','features.recess * G(x - eyeX, y - 0.18');
patch('0.58 * G(x - 3, y - 1.48','(0.43 + 0.35 * features.recess) * G(x - eyeX, y - 1.48');
patch('0.32 * G(x, y + 9.6','features.chin * G(x, y + 9.6');
patch('0.16 * G(x, y + 4.75, 0.3, 0.6)',`0.16 * G(x, y + 4.75, 0.3, 0.6) -
          features.cleft * G(x, y + 9.51, 0.68, 0.53) -
          features.dimple * G(x - 2.92 * mouth, y + 5.88 - smile, 0.53, 0.55)`);
patch('0.09 * S(a * P) + raised', 'features.lipLine * S(a * P) + raised');
patch('museumGuest && (older || smile > 0.54)', 'older || smile > 0.59');
patch('tint(skin, older ? 0.78 : 0.84)','tint(skin, older ? 0.81 : 0.87)');
patch('tint(skin, 0.84), (t) => 0.053','tint(skin, 0.90), (t) => 0.049');
patch('0.24 * S(t * P) + 0.038 * t','0.154 * S(t * P) + 0.024 * t');
patch('tint(shade, 0.75),\n        (t) => 0.16 * S(t * P)', 'tint(shade, 0.83),\n        (t) => 0.116 * S(t * P)');
patch('1.64) * nose * G(x, y + 1.24','1.64) * features.bridge * G(x, y + 1.24');
patch('y + 3.1, 1.19 * flare, 0.98','y + 3.1 + features.drop, 1.19 * features.bulb, 0.98');
patch('1.34 * flare, y + 3.47','1.34 * flare, y + 3.47 + features.drop');
patch('flare, -3.84 + 0.154','flare, -3.84 - features.drop + 0.154');
patch('1.57 + spacing + (man ? 3.1 : 2.99) * t','eyeX + (t - 0.5) * (man ? 3.1 : 2.99) * features.eyeWidth');
patch('(man ? .49 : .63)*S(t*P)','(man ? .49 : .63)*features.arch*S(t*P)');
patch('(man?.365:.28)*W','(man?.365:.28)*features.weight*W');
patch('+ raised * (t - 0.5)','+ features.corner * (t - 0.5)');
patch('(0.42 + 0.22 * G(a - 0.28','(1 + features.lipBalance) * (0.42 + 0.22 * features.bow * G(a - 0.28');
patch('-0.58 * (1 - a * a)','-0.58 * (1 - features.lipBalance) * (1 - a * a)');
patch('(time + (man ? 1.08 : staff ? 2.63 : 0.52))','(time + (m.spec?.identity?.blink ?? 0.52))');
// Keep a little flex even in the trailing arm. Let the hand lag the
// reversal of the swing. A held leaflet stays in its own rigid frame.
patch(`      const upper = walk * (0.251 * s * C(phase - 0.31) + 0.028) + (variant?.swing || 0) * s,
        fore = upper + walk * (-0.098 + 0.115 * s * C(phase - 0.49)) + (variant?.elbow || 0)`,
`      const upper = walk * (0.225 * s * C(phase - 0.31) + 0.076) + rest * 0.047 + (variant?.swing || 0) * s,
        fore = upper + walk * (-0.205 + 0.101 * s * C(phase - 0.57)) - rest * (0.139 + 0.021 * g) + (variant?.elbow || 0)
      const lag = arm && !held ? walk * 0.072 * s * S(phase - 0.52) : 0`);
patch('          const cuff = weights[i + 1]',`          if (lag && dy < -26.4) {
            const wristY = dy + 26.4
            dy -= lag * dz
            dz += lag * wristY
          }
          const cuff = weights[i + 1]`);
// A free greeting hand has no tool to constrain it. Swing the arm from its
// shoulder and turn the forearm gradually, keeping each bone at rest length.
// Axes are defined locally even at the apex where a target solver can flip.
// Opt-in tangent angle for a cylindrical working grip. Place the
// wrist on the near side of the tool so the metacarpals, not the tool
// centreline, continue the direction of the forearm.
patch('      wrist = add(target, mul(palm, handLength))',`      if (axis && grip.tangent) {
        const angle = side * grip.tangent
        palm = add(mul(palm, C(angle)), mul(cross(palm, axis), S(angle)))
      }
      wrist = add(target, mul(palm, handLength))`)
patch('  function workArm(m, action, side, shoulder, rest) {',`  function freeArm(m, side, root, rest, motion) {
    const {lift, spread, bend, drift, wave, roll, open} = motion
    const frame = (pitch, angle, twist = 0) => {
      const a = side * S(angle), b = C(angle)
      const y = [-a, b * C(pitch), -b * S(pitch)]
      const x = [b, a * C(pitch), -a * S(pitch)]
      const z = cross(x, y)
      return [add(mul(x, C(twist)), mul(z, S(twist))), y, sub(mul(z, C(twist)), mul(x, S(twist)))]
    }
    const upper = frame(lift, spread)
    const lower = frame(lift + bend, drift)
    const hand = frame(lift + bend + 0.105 * open, drift + wave, roll)
    const elbow = sub(root, mul(upper[1], m.man ? 30 : 28))
    const wrist = sub(elbow, mul(lower[1], 26.4))
    return {root, rest, elbow, wrist, upper, lower, hand, roll, open, flex: cl(0.65 * (1 - dot(upper[1], lower[1])))}
  }

  function workArm(m, action, side, shoulder, rest) {`);
patch('    const target = mul(action[key], 100)',`    if (action[key].free) return freeArm(m, side, shoulder, rest, action[key])
    const target = mul(action[key], 100)`);
// The campus cellar crew handles samples on a low bench. No overhead tap.
patch("    const overhand = m.spec.role === 'cellar' && side > 0\n",'');
patch(`    // Raise the turning elbow to reach over the tap and keep the wrist clear.
    if (overhand) poleDirection = [1, 0.62, 0]
`,'');
patch('[side * 0.78, -0.94, -0.72]', '[side * 0.39, -1.0, -0.67]');
// The academy crates have upright side grips. Use the ordinary low elbow
// position for both arms, with no overhand reach across the load.
patch("    const carrying = m.spec.role === 'carrier'\n",'');
patch('Reach down over the crate handles. The pouring arm lifts outward','The pouring arm lifts outward');
patch('    if (carrying) poleDirection = [side, -0.32, 0.25]\n','');
patch('[side, -0.29, 0.57]', '[side * 0.55, -0.82, -0.32]');
patch('pouring ? [side, -0.48, 0.31]', 'pouring ? [side * 0.38, -0.48, -0.82]');
patch('pouring ? 0.72 :', 'pouring ? 0.25 :');
// Only unclasped hands get finger motion. Preserve the precise wrap of all
// tool grips and the visitor's folded guide. Distances are in centimetres.
patch('      for (let j = 0; j < 4; j++) {\n        let d = (1.5 - j)',`      if (crewArm) groups.at(-1).fingers = V.length
      for (let j = 0; j < 4; j++) {
        let d = (1.5 - j)`);
patch('      let th = [\n        hand(1.52',`      if (crewArm) groups.at(-1).thumb = V.length
      let th = [
        hand(1.52`);
patch('      const palm = sm((wy + 4.9 - m.V[v + 1]) / 5.1)',`      const palm = sm((wy + 4.9 - m.V[v + 1]) / 5.1)
      let hx = x, hy = y + 26.4, hz = z
      if (v >= group.fingers) {
        const open = arm.open ?? 0.36
        if (v >= group.thumb) {
          const tip = sm((-hy - 3.2) / 7)
          hz += 2.1 * open * tip
          hy += 1.1 * open * tip
          hx += s * 0.8 * open * tip
        } else {
          const tip = sm((-hy - 7.3) / 8)
          const curl = (1 - open) * tip
          hx += s * (1.2 * open * tip - 2.15 * curl)
          hy += 1.4 * curl
          hz += z * tip * (0.36 * open - 0.075)
        }
      }`);
patch('x * hand[0][k] + (y + 26.4) * hand[1][k] + z * hand[2][k]', 'hx * hand[0][k] + hy * hand[1][k] + hz * hand[2][k]');
// The comparison gallery can supply a prebuilt costume to the same pose solver.
patch('return { create, createCrew, createVisitor, createPortrait }','return { create, createCrew, createVisitor, fromMesh: actorFor }');
src=`// Generated by node tools/build-people.mjs. Change the generator, not this copy.
import {identity} from './identity.js'
`+src;
if(process.argv.includes('--check')){
  if(readFileSync(output,'utf8')!==src)throw Error('Regenerate docs/campus/people.js');
}else writeFileSync(output,src);
