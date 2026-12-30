"""Check Equip and village hat-hair wiring against the shared helper."""
import os
from playwright.sync_api import sync_playwright

url = os.sys.argv[1] if len(os.sys.argv) > 1 else "http://localhost:9000"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.goto(url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {createSurface} = await import('../upgrades/surface.js');
      const {applyEquipHatHair} = await import('../upgrades/equip-hat-hair.js');
      const {applyVillageHatHair} = await import('../upgrades/village-hat-hair.js');
      const {dispose} = await import('./models.js');
      const report = [];
      async function equip(file, expectHat) {
        const row = cast.find(r => r.image.endsWith('/' + file + '.webp'));
        const root = await revision(row, new AbortController().signal);
        const before = root.geometry.attributes.position.count;
        await createSurface(root, row, new AbortController().signal);
        const count = root.geometry.attributes.position.count;
        const mask = root.geometry.attributes.finishMask;
        const moved = !!root.userData.hatHairMoved;
        const low = applyEquipHatHair(root, 'low');
        const high = applyEquipHatHair(root, 'high');
        dispose(root);
        if (count !== before) throw Error(file + ' vertex count changed');
        if (!mask || mask.count !== count) throw Error(file + ' finish mask mismatch');
        if (moved) throw Error(file + ' studio kept a flattened hat groom');
        if (expectHat && (!low.applied || !high.applied)) throw Error(file + ' helper rejected ranges ' + JSON.stringify({low, high}));
        if (!expectHat && (low.applied || high.applied)) throw Error(file + ' bare head was accepted');
        report.push({file, count, moved, low: low.reason || low.applied, high: high.reason || high.applied});
      }
      async function village(file, expectHat) {
        const row = cast.find(r => r.image.endsWith('/' + file + '.webp'));
        const root = await revision(row, new AbortController().signal);
        const hair = root.getObjectByName('Swept hair');
        const count = hair.geometry.attributes.position.count;
        const moved = !!root.userData.hatHairMoved;
        const low = applyVillageHatHair(root, 'low');
        const high = applyVillageHatHair(root, 'high');
        const after = hair.geometry.attributes.position.count;
        dispose(root);
        if (count !== after) throw Error(file + ' hair count changed');
        if (expectHat && !moved) throw Error(file + ' hat hair did not move');
        if (!expectHat && moved) throw Error(file + ' bare head was reshaped');
        if (expectHat && (!low.applied || !high.applied)) throw Error(file + ' tier failed');
        report.push({file, count, moved, low: low.applied, high: high.applied});
      }
      await equip('shots-0', true);
      await equip('shots-4', true);
      await equip('shots-3', true);
      await equip('shots-2', false);
      await village('cast-harvester', true);
      await village('cast-cellar-worker', true);
      await village('cast-oarsman', true);
      await village('cast-pier-hand', true);
      await village('cast-cooper', false);
      return report;
    }""")
    browser.close()
print(result)
