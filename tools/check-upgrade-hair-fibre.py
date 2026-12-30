"""Check studio hair fibres on guides, heroes and Hummin."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const signal = new AbortController().signal;
      const hairMeshes = root => {
        const found = [];
        root.traverse(node => {
          const surface = node.geometry?.attributes.astraSurface;
          if (!surface) return;
          let hair = 0;
          for (let i = 0; i < surface.count; i++) if (surface.getX(i) === 3) hair++;
          if (hair > surface.count * .8) found.push(node);
        });
        return found;
      };
      const report = {};
      for (const [index, label] of [[3, 'Sippy'], [4, 'Roma']]) {
        const root = await revision(cast[index], signal);
        try {
          const meshes = hairMeshes(root);
          if (!meshes.length) throw Error(label + ' guide hair missing');
          let fibres = 0;
          for (const mesh of meshes) {
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            if (mats.some(mat => !mat.userData.fibreShaded)) throw Error(label + ' hair material still shared');
            const groom = mesh.getObjectByName('Guide fibres');
            if (!groom || groom.geometry.attributes.position.count < 400) throw Error(label + ' guide fibres missing');
            if (!groom.geometry.attributes.strandTangent) throw Error(label + ' guide tangents missing');
            fibres += groom.geometry.attributes.position.count;
          }
          // The face keeps the shared guide material. Only the hair clone is shaded.
          let faceShared = false;
          root.traverse(node => {
            if (node.name !== 'Guide expression') return;
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            faceShared = mats.some(mat => mat.userData.fibreShaded);
          });
          if (faceShared) throw Error(label + ' face picked up hair shading');
          report[label] = {meshes: meshes.length, fibres};
        } finally { dispose(root); }
      }
      const hummin = await revision(cast[5], signal);
      try {
        let fibres = 0;
        hummin.traverse(node => { if (node.name === 'Guide fibres') fibres++; });
        if (fibres) throw Error('Hummin grew hair fibres');
        report.Hummin = {fibres};
      } finally { dispose(hummin); }
      const hero = await revision(cast[0], signal);
      try {
        let loose = null;
        hero.traverse(node => { if (node.name === 'Hairline and loose fibres') loose = node; });
        if (!loose || loose.geometry.attributes.position.count < 200) throw Error('Hero hairline fibres missing');
        if (!loose.geometry.attributes.strandTangent) throw Error('Hero hair tangents missing');
        report.Hero = {fibres: loose.geometry.attributes.position.count};
      } finally { dispose(hero); }
      return report;
    }"""))
    browser.close()
