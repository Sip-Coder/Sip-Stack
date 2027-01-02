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
      dispose(hummin);
      return {rings: rings.length, leftoverCyan: others.length, ids: api.ids.length};
    }""")
    assert not errors, errors
    print(result)
    browser.close()
print('Hummin expression checks passed.')
