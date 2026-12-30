"""Measure studio hero eye canon and keep Hummin's cyan visor readable."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const T = await import('three');
      const {revision} = await import('../upgrades/revision.js');
      const {createSurface} = await import('../upgrades/surface.js');
      const {dispose} = await import('./models.js');
      const assert = (ok, msg) => { if (!ok) throw Error(msg); };
      const signal = new AbortController().signal;
      const result = {};

      for (const [index, name] of [[0, 'sippy'], [1, 'roma']]) {
        const root = await revision(cast[index], signal);
        let canon = root.userData.faceCanon;
        root.traverse(n => { if (!canon && n.userData.faceCanon) canon = n.userData.faceCanon; });
        assert(canon, name + ' missing face canon');
        assert(canon.eyeWidths > 4.6 && canon.eyeWidths < 5.4, name + ' eye widths ' + canon.eyeWidths);
        assert(Math.abs(canon.spacing - canon.eyeWidth) < 0.004, name + ' spacing ' + JSON.stringify(canon));
        const left = root.getObjectByName(name === 'roma' ? 'eye 1' : 'sippy-head')
          || root.getObjectByName('eye 1');
        assert(left, name + ' missing eye');
        root.userData.animate(0.2, 1/60);
        root.updateMatrixWorld(true);
        const probe = new T.WebGLRenderer({alpha:true});
        probe.setSize(64,64);
        const probeScene = new T.Scene();
        probeScene.add(root);
        root.updateMatrixWorld(true);
        const aim = root.getObjectByName(name === 'roma' ? 'Roma eye 1' : 'sippy-head') || root;
        const faceBox = new T.Box3().setFromObject(aim);
        const faceCenter = faceBox.getCenter(new T.Vector3());
        const probeCam = new T.PerspectiveCamera(30,1,.01,8);
        probeCam.position.set(faceCenter.x, faceCenter.y, faceBox.max.z + 0.35);
        probeCam.lookAt(faceCenter);
        probe.render(probeScene, probeCam);
        probe.dispose();
        if (name === 'roma') {
          const eye = root.getObjectByName('eye 1');
          const left = root.getObjectByName('eye -1');
          assert(eye.scale.x < 0.78 && eye.scale.x > 0.62, 'roma eye scale ' + eye.scale.x);
          assert(eye.scale.y < 0.78 && eye.scale.y > 0.2, 'roma blink scale ' + eye.scale.y);
          assert(left.scale.x > -0.78 && left.scale.x < -0.62, 'roma left eye mirror ' + left.scale.x);
        } else {
          const sockets = [];
          root.traverse(n => {
            if (n.isGroup && n.parent?.name === 'sippy-head' && n.children?.some(m => m.material?.userData?.blueprintId === 'sclera')) sockets.push(n);
          });
          assert(sockets.length === 2, 'sippy sockets ' + sockets.length);
          assert(sockets[0].scale.x < 0.72 && sockets[0].scale.x > 0.55, 'sippy socket scale ' + sockets[0].scale.x);
        }
        result[name] = canon;
        dispose(root);
      }

      const hummin = await revision(cast[2], signal);
      const surface = await createSurface(hummin, cast[2], signal);
      surface.apply({});
      hummin.updateMatrixWorld(true);
      let visor = null;
      hummin.traverse(n => {
        if (n.isMesh && n.material?.userData?.blueprintId === 'visor') visor = n;
      });
      assert(visor, 'missing visor');
      const box = new T.Box3().setFromObject(visor);
      const center = box.getCenter(new T.Vector3());
      const renderer = new T.WebGLRenderer({alpha: true});
      renderer.setSize(320, 320);
      const scene = new T.Scene();
      scene.add(hummin);
      scene.add(new T.HemisphereLight(0xffffff, 1.2));
      const key = new T.DirectionalLight(0xffffff, 2.2);
      key.position.set(center.x + 0.2, center.y + 0.3, center.z + 1);
      scene.add(key);
      const cam = new T.PerspectiveCamera(24, 1, 0.01, 8);
      cam.position.set(center.x, center.y, box.max.z + 0.38);
      cam.lookAt(center);
      renderer.render(scene, cam);
      const pix = new Uint8Array(320 * 320 * 4);
      const gl = renderer.getContext();
      gl.readPixels(0, 0, 320, 320, gl.RGBA, gl.UNSIGNED_BYTE, pix);
      let cyan = 0;
      for (let i = 0; i < pix.length; i += 4)
        if (pix[i] < 110 && pix[i + 1] > 80 && pix[i + 2] > 80 && pix[i + 1] > pix[i] + 18) cyan++;
      assert(gl.getError() === gl.NO_ERROR, 'visor render');
      assert(cyan > 1800, 'Hummin visor lost cyan ' + cyan);
      result.hummin = {cyan, cache: String(visor.material.customProgramCacheKey())};
      renderer.dispose();
      surface.dispose();
      dispose(hummin);
      return result;
    }"""))
    assert not errors, errors
    browser.close()
