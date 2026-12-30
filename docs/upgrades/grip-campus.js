// Thin campus adapter. Existing grip bakers stay in their own modules;
// this only seats distal pads on the shared library's prop surface.
import {applyCampusGrip, gripForCampusJob, gripPose} from './grip-poses.js';

const RADIUS_CM = {
  'wine-glass-stem': 0.56,
  'mug-handle': 3.48,
  'pen-tripod': 0.40,
  'bottle-wrap': 4.24,
  'bottle-pour': 3.40,
  'phone-one-hand': 3.70
};

export function campusGripPass(mesh, actor, id, options = {}) {
  const grip = options.grip || gripForCampusJob(id);
  if (!grip) return null;
  const pose = gripPose(grip);
  actor.obj.parent.userData.gripPose = grip;
  return applyCampusGrip(mesh, grip, {
    radius: options.radius ?? RADIUS_CM[grip],
    // 0.03 cm keeps a fingertip just outside the solid without opening
    // the contact gap past the campus checks' 0.4 mm window.
    pad: options.pad ?? 0.03,
    side: options.side,
    seat: options.seat
  }) || pose;
}

export {gripForCampusJob, gripPose};
