"""Check studio Hummin height, limb ratios, ear pucks and wrist sockets."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const T = await import('three');
      const {revision} = await import('../upgrades/revision.js');
      const row = cast.find(item => item.image === 'portraits/cast-hummin.webp');
      const root = await revision(row, new AbortController().signal);
      root.updateMatrixWorld(true);
      const head = root.getObjectByName('head');
      if (head) head.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(root);
      const height = box.max.y - box.min.y;
      const assert = (ok, msg) => { if (!ok) throw Error(msg); };
      assert(height > 1.52 && height < 1.58, 'height ' + height);
      const wristL = root.getObjectByName('humminWristL');
      const wristR = root.getObjectByName('humminWristR');
      assert(wristL && wristR, 'missing wrist sockets');
      assert(wristL.parent?.name === 'forearmL' && wristR.parent?.name === 'forearmR', 'socket parent');
      assert(wristL.children.some(child => child.name === 'handL') || wristL.getObjectByName('handL') || wristL.children.length, 'hand missing from socket');
      const handL = root.getObjectByName('handL');
      const handR = root.getObjectByName('handR');
      assert(handL?.parent === wristL && handR?.parent === wristR, 'placeholder hand left the socket');
      assert(Math.abs(wristL.quaternion.x) < 1e-6 && Math.abs(wristL.quaternion.w - 1) < 1e-6, 'socket orientation');
      const dist = (a, b) => a.getWorldPosition(new T.Vector3()).distanceTo(b.getWorldPosition(new T.Vector3())) / height;
      const upper = dist(root.getObjectByName('upperArmL'), root.getObjectByName('forearmL'));
      const forearm = dist(root.getObjectByName('forearmL'), wristL);
      const shin = dist(root.getObjectByName('shinL'), root.getObjectByName('footL'));
      assert(Math.abs(upper - 0.100) < 0.012, 'upper arm ' + upper);
      assert(Math.abs(forearm - 0.126) < 0.012, 'forearm ' + forearm);
      assert(forearm > upper, 'forearm shorter than upper arm');
      assert(Math.abs(shin - 0.133) < 0.02, 'shin ' + shin);
      const housing = root.getObjectByName('Helmet housing');
      const ears = housing.children.filter(node => node.name === 'Service receiver');
      assert(ears.length === 2, 'ear count');
      const ear = ears.find(node => node.getWorldPosition(new T.Vector3()).x > 0);
      assert(ear.getObjectByName('Ear ring')?.material?.emissive?.getHexString() === '3fc9bd', 'ear ring material');
      const earBox = new T.Box3().setFromObject(ear);
      const headBox = new T.Box3();
      root.getObjectByName('head')?.traverse(node => {
        if (!node.isMesh) return;
        let parent = node.parent, skip = false;
        while (parent) { if (parent.name === 'Service receiver') skip = true; parent = parent.parent; }
        if (!skip) headBox.expandByObject(node);
      });
      const headH = headBox.max.y - headBox.min.y;
      const housingRatio = (earBox.max.y - earBox.min.y) / headH;
      let domeMaxX = -Infinity;
      const point = new T.Vector3();
      root.traverse(node => {
        if (!node.isMesh) return;
        let parent = node.parent, skip = false;
        while (parent) { if (parent.name === 'Service receiver') skip = true; parent = parent.parent; }
        if (skip || !node.name && false) return;
        if (skip) return;
        const head = node;
        let underHead = false, walk = node.parent;
        while (walk) { if (walk.name === 'head') underHead = true; walk = walk.parent; }
        if (!underHead) return;
        const pos = node.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld);
          domeMaxX = Math.max(domeMaxX, point.x);
        }
      });
      const protrusion = (earBox.max.x - domeMaxX) / headH;
      assert(housingRatio > 0.32 && housingRatio < 0.42, 'ear diameter ' + housingRatio);
      assert(protrusion > 0.010 && protrusion < 0.040, 'ear protrusion ' + protrusion);
      const earDepth = (earBox.max.x - earBox.min.x) / (earBox.max.y - earBox.min.y);
      assert(earDepth > 0.14 && earDepth < 0.28, 'ear depth ' + earDepth);
      const pads = [];
      root.traverse(node => {
        if (!node.isMesh || node.material?.color?.getHexString() !== '0a0d0c') return;
        if (node.parent?.name === 'upperArmL' || node.parent?.name === 'upperArmR' || node.parent?.name === 'hips')
          pads.push(node.parent.name);
      });
      assert(pads.length === 0, 'flared pads remain ' + pads.join(','));
      return {height, heightIn: height * 39.3700787, upper, forearm, shin, housingRatio, protrusion, sockets: [wristL.name, wristR.name]};
    }"""))
    browser.close()
