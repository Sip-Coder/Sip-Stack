// Both grids run from tear duct to temple in the unposed head, in cm.
// Shift the upper peak towards the nose and the lower trough towards the
// temple. Preserve the aperture at the pupil, and both corner anchors.
export function lidArc(u) {
  return .14*(1-2*u)*Math.sin(Math.PI*u);
}

// During a smile the cheek raises the lower lid. With ordinary downward
// gaze the upper lid leads. Redistribute the same amount of occlusion so
// a smile can't hide more of a work target, or disturb a full blink.
export function lowerTravel(close,smileClose,blink,meet) {
  return meet*close+(.72-meet)*(1-blink)*Math.min(close,Math.max(0,smileClose));
}
