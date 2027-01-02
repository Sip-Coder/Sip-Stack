import {model, dispose} from '../people/models.js';

// Only the selected experiment owns a second rig. No saved pose, joint
// transform or garment buffer is borrowed from the reference on the left.
export async function revision(row, signal) {
  const root = row.tab === 'Heroes' && row.image === 'portraits/cast-hummin.webp'
    ? await (await import('./hero-revision.js')).humminRevision(signal)
    : await model(row, signal, true);
  try {
    signal.throwIfAborted();
    if (row.kind === 'Sculpture') {
      (await import('./carving.js')).carving(root,row);
    } else if (row.kind === 'Wildlife') {
      (await import('./wildlife.js')).naturalMotion(root, row);
    } else if (row.tab === 'Sip Equip') {
      const [{upgradeStaff}, {tailorStaff}] = await Promise.all([
        import('./equip-motion.js'), import('./equip-tailoring.js')
      ]);
      upgradeStaff(root, row);
      tailorStaff(root, row);
      if (/\/shots-3[45]\.webp$/.test(row.image)) {
        const {seatGuests} = await import('./equip-cafe.js');
        return await seatGuests(root,row,signal);
      }
    } else if (row.tab === 'Astra' && /\/tours-(sippy|roma)\.webp$/.test(row.image)) {
      (await import('./guide-portrait.js')).guidePortrait(root,row);
    } else if (row.tab === 'Astra' && row.image.endsWith('/tours-astra01.webp')) {
      (await import('./picker-handoff.js')).pickerHandoff(root);
    } else if (row.tab === 'Astra' && row.name === 'Hummin') {
      (await import('./guide-servo.js')).guideServo(root);
    } else if (row.tab === 'ISG') {
      (await import('./museum.js')).museumStudy(root);
    } else if (row.tab === 'Village') {
      (await import('./village.js')).villageStudy(root, row);
    }
    signal.throwIfAborted();
    if (row.tab === 'Astra' && /tours-astra(0[1-9]|10)\.webp$/.test(row.image))
      (await import('./feet-shoes.js')).estateShoes(root);
    if (['ISG','Uni','Sip Academy'].includes(row.tab)) (await import('./feet-shoes.js')).finishShoes(root);
    return root;
  } catch (error) {
    dispose(root);
    throw error;
  }
}
