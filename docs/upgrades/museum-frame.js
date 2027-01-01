// The museum visitor is a function of absolute time, with no iterative
// constraints. A hidden panel can be sampled on demand, even on a paused
// mode change. Face framing still follows the same moving eye marker.
export function visitorFrame(original, study, low) {
  let leftTime = 0, rightTime = 0;
  const fibres = low ? study.children.filter(mesh =>
    mesh.name === 'Swept fibres' || mesh.name === 'Combed strands'
  ) : [];

  function sample(time, mode, track, pixel) {
    if (mode !== 'upgrade' && time !== leftTime) {
      original.userData.animate(time);
      leftTime = time;
    }
    if (mode === 'original' && !track) return;

    // The comb material fades to zero alpha at a 4.6 mm view-space
    // footprint. In an orthographic camera even a front-facing surface
    // covers at least one pixel of view space in both screen axes.
    const omit = low && (pixel > .00465 || mode === 'original');
    const refresh = study.userData.skipVisitorFibres && !omit;
    study.userData.skipVisitorFibres = omit;
    for (const mesh of fibres) mesh.visible = !omit;
    if (time !== rightTime || refresh) {
      study.userData.animate(time);
      rightTime = time;
    }
  }
  return {sample};
}
