// Everything a hand can hold. The editor acts on this table; the rail of tools and the strip below the picture are built from it.

const BRUSH = ['size', 'strength'], SET_DOWN = ['scale', 'density'];

/**
 * `uses` names the sliders a tool needs, `swap` the tool it turns into while Shift is down, `sign` the pen mark above the brush.
 */
export const SETS = {
  Sculpt: {
    raise: { label: 'Raise', hint: 'Press and hold to grow land', uses: BRUSH, swap: 'lower', sign: 'M0 0V-20M-6-14 0-20 6-14' },
    lower: { label: 'Lower', hint: 'Press and hold to dig', uses: BRUSH, swap: 'raise', sign: 'M0-20V0M-6-6 0 0 6-6' },
    push: { label: 'Push', hint: 'Drag a hill to somewhere else', uses: BRUSH, swap: 'smooth', sign: 'M-10-10H10M4-16 10-10 4-4' },
    smooth: { label: 'Smooth', hint: 'Rub lumps and edges away', uses: BRUSH, sign: 'M-12-10q6-7 12 0t12 0' },
    flatten: { label: 'Flatten', hint: 'Makes a terrace at the height you press', uses: BRUSH, swap: 'smooth', sign: 'M-11 0H11M0-20V-6M-5-11 0-6 5-11' },
    cliff: { label: 'Cliff', hint: 'Throws up a sheer-sided plateau', uses: [...BRUSH, 'lift'], swap: 'smooth', sign: 'M-13 0H-2L0-16H12' },
    rough: { label: 'Roughen', hint: 'Breaks even ground into knolls', uses: BRUSH, swap: 'smooth', sign: 'M-13-2-7-14-1-3 6-17 13-2' },
  },
  Paint: {
    sand: { label: 'Sand', hint: 'Spreads a beach', uses: BRUSH },
    grass: { label: 'Grass', hint: 'Spreads a meadow', uses: BRUSH },
    bare: { label: 'Bare rock', hint: 'Strips the ground to rock', uses: BRUSH },
    natural: { label: 'Natural', hint: 'Gives the ground back to the weather', uses: BRUSH },
  },
  Place: {
    stone: { label: 'Rock', uses: SET_DOWN },
    stack: { label: 'Sea stack', uses: SET_DOWN },
    palm: { label: 'Palm', uses: SET_DOWN },
    tree: { label: 'Tree', uses: SET_DOWN },
    bush: { label: 'Bush', uses: SET_DOWN },
    plant: { label: 'Plant', uses: SET_DOWN },
    shell: { label: 'Shell', uses: SET_DOWN },
    erase: { label: 'Erase', hint: 'Clears plants, stones and grass', uses: ['size'], sign: 'M-6-14 6-2M6-14-6-2' },
  },
};

export const LOOK_TOOL = { label: 'Look', hint: 'Drag to turn, scroll to zoom, double-click to drop in close', key: 'Esc' };

/** All tools by name. The number keys follow the rail: 1 to 7 sculpt, 8 goes through the paints, 9 through the things to place, 0 clears. */
export const TOOLS = { look: LOOK_TOOL };
for (const [set, tools] of Object.entries(SETS)) {
  Object.entries(tools).forEach(([id, tool], i) => {
    tool.key = id === 'erase' ? '0' : { Sculpt: `${i + 1}`, Paint: '8', Place: '9' }[set];
    tool.hint ??= 'Tap to set one down, drag to scatter';
    TOOLS[id] = tool;
  });
}

/** What Shift does to a tool, in words. */
export const shiftHint = id => (TOOLS[id].swap ? `Shift to ${TOOLS[TOOLS[id].swap].label.toLowerCase()}` : '');
