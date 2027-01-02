"""Check studio hat hair on Uni, Sip Academy, Heroes and a phone viewport."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

root = Path(__file__).resolve().parents[1]
expression = (root / "docs/upgrades/campus-expression.js").read_text()
hero = (root / "docs/upgrades/hero.js").read_text()
helper = (root / "docs/upgrades/hat-hair.js").read_text()
assert "export function applyHatHair" in helper
assert "applyHatHair" in expression and "spec.hat" in expression
assert "applyHatHair" in hero and "hummin" in hero

HATS = [0, 1, 5, 6, 11, 15, 16, 20, 24, 26, 30, 31, 34, 35, 38, 41, 42, 43, 44, 46, 47, 49, 51, 52, 53, 55, 56, 57, 59, 61, 62, 66, 74, 75, 76, 77, 81, 82, 89, 90]

PROBE = """async ({ids, prefix}) => {
  const {revision} = await import('../upgrades/revision.js');
  const {dispose} = await import('./models.js');
  const {applyHatHair} = await import('../upgrades/hat-hair.js');
  const T = await import('three');
  const ray = new T.Raycaster();
  const bare = applyHatHair({name: 'sippy'}, {tier: 'high'});
  if (bare.applied) throw Error('helper applied with no hat');
  const hum = applyHatHair({name: 'hummin'}, {tier: 'high'});
  if (hum.applied || hum.reason !== 'hummin') throw Error('Hummin was not left alone');
  let fibres = 0;
  for (const id of ids) {
    const image = 'portraits/' + prefix + id + '.webp';
    const row = cast.find(r => r.image === image);
    if (!row) throw Error('missing ' + image);
    const actor = await revision(row, new AbortController().signal);
    actor.userData.animate(0);
    actor.updateMatrixWorld(true);
    let body = null, toque = null, swept = null;
    actor.traverse(n => {
      if (n.isMesh && n.geometry?.attributes?.locks && n.userData.hatHair) body = n;
      if (n.isMesh && n.geometry?.type === 'LatheGeometry' && n.geometry.attributes.position.count === 935) toque = n;
      if (n.name === 'Swept fibres') swept = n;
    });
    if (!body) throw Error(image + ' has no groom');
    if(!body.userData.hatHair?.covered)throw Error(image+" missed hat fit");
    const p = body.geometry.attributes.position, locks = body.geometry.attributes.locks;
    const hairAt = i => Math.abs(locks.getZ(i)) > 0.05;
    const v = new T.Vector3();
    let hair = 0, top = -1e9, cx = 0, cz = 0, n = 0, ymin = 1e9;
    for (let i = 0; i < p.count; i++) {
      if (!hairAt(i)) continue;
      v.fromBufferAttribute(p, i).applyMatrix4(body.matrixWorld);
      if (v.y < 1.42) continue;
      hair++;
      top = Math.max(top, v.y);
      cx += v.x; cz += v.z; n++;
      ymin = Math.min(ymin, v.y);
    }
    if (hair < 400) throw Error(image + ' hair ' + hair);
    if (top < 1.62) throw Error(image + ' hair stops at ' + top.toFixed(3));
    cx /= n; cz /= n;
    if (swept) fibres = Math.max(fibres, swept.geometry.attributes.position.count);
    if (id === 0 || id === 89) {
      if (!toque) throw Error(image + ' has no toque');
      let nose = null, best = -1, ymax = top;
      for (let i = 0; i < p.count; i++) {
        if (hairAt(i)) continue;
        v.fromBufferAttribute(p, i).applyMatrix4(body.matrixWorld);
        if (v.y < ymin || v.y > ymax) continue;
        const d = Math.hypot(v.x - cx, v.z - cz);
        if (d > best && d < 0.105) { best = d; nose = v.clone(); }
      }
      const back = new T.Vector3(cx - nose.x, 0, cz - nose.z).normalize();
      let hem = 1e9;
      const a = toque.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(toque.matrixWorld);
        const dx = v.x - cx, dz = v.z - cz, r = Math.hypot(dx, dz);
        if (r > 0.125 || r < 0.04) continue;
        if (dx * back.x + dz * back.z < 0.01) continue;
        hem = Math.min(hem, v.y);
      }
      const origin = new T.Vector3(cx, hem - 0.006, cz).addScaledVector(back, 0.30);
      ray.set(origin, back.clone().negate());
      const hit = ray.intersectObject(body, false)[0];
      if (!hit) throw Error(image + ' gap under the toque');
      const f = hit.face;
      if (!(hairAt(f.a) || hairAt(f.b) || hairAt(f.c))) throw Error(image + ' gap under the toque');
    }
    dispose(actor);
  }
  return {count: ids.length, fibres};
}"""

# Observe the bind buffer before posing. Keep the outer clearance limits
# independent of the inset used by the fitter and test every covered point.
AUDIT = """
  const [bottom,rx,rz,curveStart,tip]=({
    toque:[3.7,8.8,10.1,10,17],straw:[2.3,7.35,9.55,10.8,13.1],
    village:[0,8.1,9.8,2,7.4],equip:[0,7.9,9.6,3,10]
  })[kind]||[2.25,7.9,9.95,5.6,12.95];
  for(let j=hair.from;j<hair.to;j+=3) {
    const h=(pos[j+1]-cy)/unit;
    if(h<bottom)continue;
    const radius=Math.hypot((pos[j]-cx)/unit/rx,(pos[j+2]-cz)/unit/rz,
                            Math.max(0,h-curveStart)/(tip-curveStart));
    if(!(radius<1))throw Error(kind+' outside binding at vertex '+j/3+' radius '+radius);
  }
"""


def audit(route):
    marker = "return {covered,compressed};"
    assert helper.count(marker) == 1
    route.fulfill(body=helper.replace(marker, AUDIT + marker), content_type="application/javascript")


EXTRA = """async () => {
  const {revision}=await import('../upgrades/revision.js');
  const {createSurface}=await import('../upgrades/surface.js');
  const {dispose}=await import('./models.js');
  for(const id of ['cast-harvester','cast-cellar-worker','cast-oarsman','cast-pier-hand','shots-0','shots-3','shots-4']){
    const row=cast.find(r=>r.image==='portraits/'+id+'.webp');
    const signal=new AbortController().signal,root=await revision(row,signal);
    const surface=await createSurface(root,row,signal);
    if(!root.userData.hatHair?.covered)throw Error(id+' has no covered hair');
    surface.dispose?.();
    dispose(root);
  }
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    errors = []
    page = browser.new_page(reduced_motion="reduce")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/hat-hair.js", audit)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    uni = page.evaluate(PROBE, {"ids": HATS, "prefix": "uni-"})
    academy = page.evaluate(PROBE, {"ids": HATS, "prefix": "pedia_uni-"})
    if uni["fibres"] > 27398 or academy["fibres"] > 27398:
        raise SystemExit(f"hair budget {uni['fibres']} {academy['fibres']}")

    heroes = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const names = [];
      for (const heroName of ['Sippy', 'Roma', 'Hummin']) {
        const row = cast.find(r => r.tab === 'Heroes' && r.name === heroName);
        if (!row) throw Error('missing hero ' + heroName);
        const actor = await revision(row, new AbortController().signal);
        actor.userData.animate?.(0);
        let hair = 0;
        actor.traverse(n => {
          if (n.isMesh && /hair|groom|fibre|fiber/i.test(n.name || '')) hair += n.geometry?.attributes?.position?.count || 0;
        });
        if (heroName === 'Hummin' && hair) throw Error('Hummin grew hair');
        if (heroName !== 'Hummin' && !hair) throw Error(heroName + ' lost hair');
        names.push(heroName);
        dispose(actor);
      }
      return names;
    }""")

    phone = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce")
    phone.on("pageerror", lambda error: errors.append(str(error)))
    phone.route("**/hat-hair.js", audit)
    phone.goto(args.url.rstrip("/") + "/people/")
    phone.wait_for_selector("article")
    mobile = phone.evaluate(PROBE, {"ids": HATS, "prefix": "uni-"})
    phone.evaluate(PROBE, {"ids": HATS, "prefix": "pedia_uni-"})
    for device in (page, phone):
        device.evaluate(EXTRA)
    if errors:
        raise SystemExit("page errors: " + "; ".join(errors))
    print(f"hat hair: {uni['count']} Uni, {academy['count']} Sip Academy, mobile {mobile['count']}, fibres {uni['fibres']}, heroes {', '.join(heroes)}")
    browser.close()
