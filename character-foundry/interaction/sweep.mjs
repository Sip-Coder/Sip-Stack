// Fractional time of contact for two moving AABBs. Each input has centre
// xyz followed by positive half extents. All six faces interpolate linearly.
// For rotations use conservative envelopes or subdivide the actual motion.
export function sweep(a,b,c,d) {
  for (const box of [a,b,c,d]) {
    if (box.length!==6 || !box.every(Number.isFinite) || !(0 in box && 1 in box && 2 in box) ||
        !(box[3]>0 && box[4]>0 && box[5]>0)) throw Error('Invalid sweep box');
  }
  let enter=0,exit=1,flat=false;
  // For each axis solve +/- (centre1-centre2) <= extent1+extent2.
  // Intersect the six valid time intervals including tangencies.
  for (let i=0;i<3;i++) {
    for (let side=-1;side<=1;side+=2) {
      const start=side*(a[i]-b[i])-(a[i+3]+b[i+3]);
      const end=side*(c[i]-d[i])-(c[i+3]+d[i+3]);
      if (start>0 && end>0) return null;
      if (start===0 && end===0) flat=true;
      if (start>0) enter=Math.max(enter,start/(start-end));
      if (end>0) exit=Math.min(exit,start/(start-end));
      if (enter>exit) return null;
    }
  }
  return {enter,exit,overlap:!flat && enter<exit};
}
