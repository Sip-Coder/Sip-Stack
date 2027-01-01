"""Compare the real studio reference against fresh People loads, including motion."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/?tier=low")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const {model, dispose} = await import('./models.js');
      const {createStage} = await import('../upgrades/stage.js');
      const T = await import('three');
      // Observe the two actors when the viewer attaches them. Keep the
      // stage offscreen to exercise every load without 125 shader warmups.
      const stage = createStage(document.createElement('div'), () => {});
      const add = T.Group.prototype.add;
      let pair;
      T.Group.prototype.add = function(...nodes) {
        if (nodes.length === 2 && nodes[0].isSkinnedMesh && nodes[0].userData.animate)
          pair = nodes;
        return add.apply(this, nodes);
      };
      const rows = cast.filter(row => row.tab === 'Sip Equip' && row.kind === 'Human');
      let poses = 0;
      function compare(row, original, source) {
        for (const name of ['position','normal','skinIndex','skinWeight']) {
          const a = original.geometry.getAttribute(name).array;
          const b = source.geometry.getAttribute(name).array;
          if (a.buffer === b.buffer || a.length !== b.length) throw Error(row.image+' '+name);
          for (let k=0; k<a.length; k++) {
            if (a[k] !== b[k]) throw Error(row.image+' changed '+name+'['+k+'] at pose '+poses);
          }
        }
        for (const [i,bone] of original.skeleton.bones.entries()) {
          const ref = source.skeleton.bones[i];
          if (bone === ref || !bone.position.equals(ref.position) ||
              !bone.quaternion.equals(ref.quaternion) || !bone.scale.equals(ref.scale))
            throw Error(row.image+' original bone '+i+' moved');
        }
        poses++;
      }
      try {
        for (const row of rows) {
          pair = null;
          const ref = await model(row, new AbortController().signal);
          try {
            await stage.load(row);
            if (!pair) throw Error(row.image+' missing studio pair');
            const [left,right] = pair;
            compare(row, left, ref);
            let fitted = 0;
            right.traverse(node => {
              if (!node.userData.equipHandsFitted) return;
              if (node.geometry === left.geometry) throw Error(row.image+' shared geometry');
              fitted++;
            });
            if (!fitted || left.userData.equipHandsFitted) throw Error(row.image+' hand fit isolation');
            for (const [i,mode] of ['original','split','upgrade'].entries()) {
              stage.configure({mode});
              stage.command('step');
              ref.userData.animate((i+1)/60,1/60);
              compare(row,left,ref);
            }
          } finally {
            dispose(ref);
          }
        }
        if (rows.length !== 125 || poses !== 500) throw Error('Incomplete cast');
        return {actors:rows.length,poses};
      } finally {
        T.Group.prototype.add = add;
        stage.destroy();
      }
    }"""))
    browser.close()
