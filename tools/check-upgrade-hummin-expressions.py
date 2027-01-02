"""Verify the studio Hummin expression set, per-eye visor masks and ear-ring material."""
import argparse
import json
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
IDS = [
    'neutral', 'happy', 'excited', 'curious', 'thinking', 'surprised', 'wink', 'laugh',
    'love', 'focused', 'sleep', 'rollSpiral', 'blink', 'wistful', 'proud', 'skeptical',
    'embarrassed', 'determined', 'tender', 'mischievous', 'concerned', 'relieved', 'sad',
    'confused', 'shy', 'amused', 'bored', 'nervous', 'hopeful', 'grateful', 'annoyed',
    'awed', 'content',
]
EYE_FIELDS = [
    'gazeX', 'gazeY', 'eyeShape', 'shapeMix', 'openness', 'curve', 'tilt', 'width', 'eyeY',
    'upperLid', 'upperLidAngle', 'lowerLid', 'lowerLidAngle', 'brow', 'browTilt', 'browLift',
]
EAR_FIELDS = ['color', 'baseIntensity', 'pulseHz', 'amplitude', 'waveform']
HEAD_FIELDS = ['pitch', 'yaw', 'roll']
TRANS_FIELDS = ['inMs', 'outMs', 'holdMs', 'easing']


def load_presets():
    text = (ROOT / 'docs/upgrades/hummin-expressions-data.js').read_text()
    match = re.search(r'export const HUMMIN_EXPRESSIONS = (\[[\s\S]*?\n\]);', text)
    if not match:
        raise SystemExit('HUMMIN_EXPRESSIONS table missing')
    return json.loads(match.group(1))


def check_source():
    presets = load_presets()
    assert [p['id'] for p in presets] == IDS, [p['id'] for p in presets]
    assert len(presets) == 33
    # Compare the rendered controls. Names, pulse colour and timing must
    # never be the sole differences between two thumbnails.
    from itertools import combinations
    from math import dist
    def vector(p):
        values = [4*x for x in p['mouth']]
        for side in ('posX', 'negX'):
            eye = p['eyes'][side]
            values.extend(eye[k] for k in ('openness','curve','tilt','width','upperLid',
                          'lowerLid','upperLidAngle','lowerLidAngle','brow','browTilt','gazeX','gazeY'))
            values.extend(int(eye['eyeShape']==s) for s in ('dot','heart','spiral'))
        return values
    closest = min((dist(vector(a), vector(b)), a['id'], b['id'])
                  for a,b in combinations(presets, 2))
    assert closest[0] >= .30, closest
    print('Closest visor controls', closest)
    for preset in presets:
        for side in ('posX', 'negX'):
            eye = preset['eyes'][side]
            missing = [k for k in EYE_FIELDS if k not in eye]
            assert not missing, (preset['id'], side, missing)
        for key in EAR_FIELDS:
            assert key in preset['earRing'], (preset['id'], key)
        for key in HEAD_FIELDS:
            assert key in preset['headDeg'], (preset['id'], key)
        for key in TRANS_FIELDS:
            assert key in preset['transition'], (preset['id'], key)
        assert 'gazeX' in preset['eyes']['gaze'] and 'gazeY' in preset['eyes']['gaze']
        assert preset['body'] and preset['blink']['behavior']
    data = (ROOT / 'docs/upgrades/hummin-expressions-data.js').read_text()
    helpers = (ROOT / 'docs/upgrades/hummin-expressions.js').read_text()
    assert 'export const HUMMIN_EXPRESSIONS' in data
    assert 'function ' not in data and '=>' not in data
    assert "from './hummin-expressions-data.js'" in helpers
    visor = (ROOT / 'docs/upgrades/hummin-display.js').read_text()
    for token in ('eyeL0', 'eyeR0', 'browL', 'browR', 'upperLid', 'lidU', 'lidD', 'visorPreset', 'humminEarRing'):
        assert token in visor, 'visor missing ' + token
    assert 'posSide?eyeL0:eyeR0' in visor.replace(' ', '')
    face = (ROOT / 'docs/upgrades/hummin-face.js').read_text()
    assert 'humminEarRing' in visor and 'earRingMaterial' in visor
    assert 'material.name = source.name' in visor
    assert 'poseSpan' in face
    assert 'HUMMIN_EXPRESSION_IDS' in face
    studio = (ROOT / 'docs/upgrades/index.html').read_text()
    assert 'id="expr-pick"' in studio and 'Hummin expression' in studio
    print('Source checks passed: 33 presets, per-eye masks, ear-ring clone, picker.')
    return presets


parser = argparse.ArgumentParser()
parser.add_argument('url', nargs='?', help='Server rooted at docs/')
parser.add_argument('--sheet', action='store_true', help='Regenerate the labelled studio sheets')
args = parser.parse_args()
presets = check_source()
if not args.url:
    raise SystemExit(0)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME') or None, args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if 'Shader Error' in msg.text else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {HUMMIN_EXPRESSION_IDS} = await import('../upgrades/hummin-expressions.js');
      const {dispose} = await import('./models.js');
      const signal = new AbortController().signal;
      const hummin = await revision(cast[2], signal);
      let api = hummin.userData.humminExpression;
      hummin.traverse(n => { if (!api && n.userData.humminExpression) api = n.userData.humminExpression; });
      if (!api) throw Error('missing expression api');
      if (api.ids.join() !== HUMMIN_EXPRESSION_IDS.join()) throw Error('id mismatch');
      const chest = hummin.getObjectByName('chest');
      const chestY = chest.position.y;
      const rings = [];
      const others = [];
      hummin.traverse(n => {
        if (!n.isMesh || !n.material?.emissive) return;
        if (n.name==='Ear ring' && n.material.userData?.humminEarRing) rings.push(n);
        else others.push(n.material);
      });
      if (rings.length < 2) throw Error('ear rings not cloned ' + rings.length);
      const shared = rings[0].material;
      if (rings.some(m => m.material !== shared)) throw Error('ear rings should share the clone');
      if (rings.some(m => Array.isArray(m.material))) throw Error('ear ring material slot changed');
      if (shared.userData?.blueprintId !== 'cyan') throw Error('ear ring clone lost blueprintId');
      if (others.includes(shared)) throw Error('clone leaked');
      api.set('skeptical');
      hummin.userData.animate(0.4, 1/60);
      const face = [];
      hummin.traverse(n => { if (n.userData?.humminExpression) face.push(n); });
      const T=await import('three');
      const scene=new T.Scene(), renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(300,240);
      scene.background=new T.Color(0xd5dfe7);
      const sun=new T.DirectionalLight(0xfff5db,2);
      sun.position.set(-1,3,3);
      scene.add(hummin,sun,new T.HemisphereLight(0xffffff,0xeddac3,1.8));
      let visor;
      hummin.traverse(m=>{if(m.material?.userData.blueprintId==='visor')visor=m});
      const frames=[];
      for(const id of api.ids){
        api.set(id,0,true);
        hummin.userData.animate(.1,1/60);
        hummin.updateMatrixWorld(true);
        const bounds=new T.Box3().setFromObject(visor,true);
        const centre=bounds.getCenter(new T.Vector3());
        const w=bounds.getSize(new T.Vector3()).x*.84;
        const camera=new T.OrthographicCamera(-w,w,w*.8,-w*.8,.01,5);
        camera.position.copy(centre);camera.position.z+=2;
        camera.lookAt(centre);
        renderer.render(scene,camera);
        frames.push(renderer.domElement.toDataURL().split(',')[1]);
      }
      renderer.dispose();
      // Stationary cues lift or lower the fitted chest once. Reapplying
      // the cue must not accumulate translation across fixed ticks.
      const {FIXED_DT} = await import('../characters/motion.js');
      const {selectAction, animate} = hummin.userData;
      const cues = ['excited', 'laugh', 'amused', 'hopeful', 'awed', 'sad', 'bored', 'sleep'];
      selectAction('Idle');
      for (const id of cues) {
        api.set(id, undefined, true);
        animate(0, FIXED_DT);
        const heldY = chest.position.y;
        if (!(Math.abs(heldY - chestY) > 1e-9)) throw Error(id + ' missing chest cue');
        for (let tick = 2; tick <= 180; tick++) {
          animate(0, FIXED_DT);
          if (!(Math.abs(chest.position.y - heldY) <= 1e-9))
            throw Error(id + ' chest drift at tick ' + tick);
        }
        api.live();
        animate(0, FIXED_DT);
        if (!(Math.abs(chest.position.y - chestY) <= 1e-9))
          throw Error(id + ' Live chest offset ' + (chest.position.y - chestY));
      }
      dispose(hummin);
      return {frames, stationaryCues: cues.length, rings: rings.length, leftoverCyan: others.length, ids: api.ids.length};
    }""")
    assert not errors, errors
    import base64
    import io
    from PIL import Image, ImageDraw
    masks = []
    sheet = Image.new('RGB', (900, 858), '#142132')
    draw = ImageDraw.Draw(sheet)
    phone = Image.new("RGB", (288, 228), "#142132")
    for i, frame in enumerate(result.pop('frames')):
        im = Image.open(io.BytesIO(base64.b64decode(frame))).convert('RGB')
        x, y = i % 6 * 150, i // 6 * 143
        sheet.paste(im.resize((149, 120), Image.Resampling.LANCZOS), (x, y))
        draw.text((x+7, y+123), IDS[i].capitalize(), fill='white')
        small = im.resize((48, 38), Image.Resampling.LANCZOS)
        phone.paste(small, (i%6*48, i//6*38))
        masks.append({k for k,(r,g,b) in enumerate(map(small.getpixel, ((x,y) for y in range(38) for x in range(48))))
                      if min(g,b)-r > 38 and min(g,b)>85 and 8<k%48<39 and 9<k//48<29})
    if args.sheet:
        folder = ROOT / 'docs/upgrades/review/hummin-expressions'
        sheet.save(folder / 'all.png')
        phone.save(folder / 'phone.png')
    scores = sorted((len(a & b)/len(a | b),IDS[i],IDS[j])
                    for i,a in enumerate(masks) for j,b in enumerate(masks[:i]))
    assert all(masks), 'Empty glow mask'
    assert scores[-1][0] < .75, scores[-1]
    # Flat, short mouths supply little contrast. Require more separation
    # for the reported pair than for unrelated expressions.
    for score, left, right in scores:
        if (left, right) in [('annoyed','focused'), ('content','bored')]:
            print(left, right, score)
            assert score < .48, (left, right, score)
    print(result)
    browser.close()
print('Hummin expression checks passed.')
