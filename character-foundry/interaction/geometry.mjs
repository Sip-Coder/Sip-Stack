// Offline CPU queries. Positions in metres, times in seconds, +Y up.
// Negative separation means overlap. Transform skinned samples to prop space first.
export function point(p) {
  if (!Array.isArray(p) || p.length !== 3 || ![p[0],p[1],p[2]].every(Number.isFinite))
    throw new TypeError('Expected three finite coordinates');
  return p;
}
const sub = (a,b) => point(a).map((n,i) => n - point(b)[i]);
const dot = (a,b) => a.reduce((sum,v,i) => sum + v*b[i],0);
export const distance = (a,b) => Math.hypot(...sub(a,b));

function positive(x) {
  if (!(Number.isFinite(x) && x > 0)) throw new RangeError('Expected a positive dimension');
  return x;
}

export function capsule(p,a,b,radius) {
  const ab = sub(b,a), length2 = dot(ab,ab);
  const u = length2 ? Math.max(0,Math.min(1,dot(sub(p,a),ab)/length2)) : 0;
  return distance(p,a.map((v,i) => v + u*ab[i])) - positive(radius);
}

// Euclidean distance outside, nearest face inside. Also used for sphere vs OBB.
export function box(x,y,z,hx,hy,hz) {
  const a = Math.abs(x)-hx, b = Math.abs(y)-hy, c = Math.abs(z)-hz;
  const u = Math.max(0,a), v = Math.max(0,b), w = Math.max(0,c);
  return Math.sqrt(u*u+v*v+w*w) + Math.min(0,Math.max(a,b,c));
}

export function orientedBox(center,half,q) {
  point(center);
  point(half).forEach(positive);
  if (q.length !== 4 || !q.every(Number.isFinite) || Math.abs(Math.hypot(...q)-1)>1e-6)
    throw new TypeError('Expected a unit quaternion [x,y,z,w]');
  const [x,y,z,w] = q;
  const axes = [
    [1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
    [2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
    [2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]
  ];
  return p => {
    const d = sub(p,center);
    return box(...axes.map(axis => dot(d,axis)),...half);
  };
}

// Axis-aligned box pair. Inputs are center and half-extents, prevalidated at ingestion.
export function separation(a,b) {
  return box(a[0]-b[0],a[1]-b[1],a[2]-b[2],a[3]+b[3],a[4]+b[4],a[5]+b[5]);
}

// Signed radial gap to an apple's measured profile, not Euclidean distance at the poles.
export function apple(p) {
  const [x,y,z] = point(p);
  const radius = .0408*Math.sqrt(Math.max(0,1-(y/.0419)**2))*(1+.069*y/.0419);
  return Math.max(Math.abs(y)-.0419,Math.hypot(x,z)-radius);
}

export function cylinder(p,radius,height) {
  const [x,y,z] = point(p);
  const d = Math.hypot(x,z)-positive(radius), h = Math.abs(y)-positive(height)/2;
  return Math.min(0,Math.max(d,h)) + Math.hypot(Math.max(d,0),Math.max(h,0));
}

// Negative inside the reachable annulus. Includes the folded-arm limit.
export function reach(root,wrist,upper,fore) {
  const length = distance(root,wrist);
  positive(upper);
  positive(fore);
  return Math.max(length-upper-fore,Math.abs(upper-fore)-length);
}

// First descending intersection of a released parcel with a horizontal opening.
// The caller samples the receiver at arrival time for a moving glass.
export function landing(origin,velocity,level) {
  const [x,y,z] = point(origin), [vx,vy,vz] = point(velocity);
  if (!Number.isFinite(level) || y<level) throw new RangeError('Invalid release height');
  const t = (vy + Math.sqrt(vy*vy + 19.62*(y-level)))/9.81;
  return {time:t, point:[x+vx*t,level,z+vz*t]};
}
