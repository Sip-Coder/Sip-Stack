// Campus meshes are unique per cast member. Sculpt in bind space so a turned
// head, a held leaflet, folded sleeves and gripping fingers keep their pivots.
const {sin,cos,abs,exp} = Math;
const bell = x => exp(-x*x);
const unit = x => Math.min(1,Math.max(0,x));

// The sorters and cellar staff originally had open hands. Shape each one
// around the handled object in bind space, leaving the wrist anchored. The
// normal arm solver still owns pronation, skinning and the surface normals.
function grasp(m,hand,radius) {
  const {V} = m;
  const {wrist,side,from,to} = hand;
  const size = m.man ? 1.1 : 1;
  const rest = V.slice(from,to), delta = new Float32Array(to-from);
  for (let i=from; i<to; i+=3) {
    const d = (wrist[1]-V[i+1])/size;
    // Preserve the palm thickness. Wrap the last two finger joints around
    // the far side and bring the thumb over the opposite side.
    const weight = unit((d-.7)/5.5);
    const tip = unit((d-7)/8);
    const angle = (d-7.5)*size/(radius+1);
    const thumb = i>=hand.thumb;
    const pad = radius+1.25;
    const shift = thumb ? -.86*(d-3.7) : pad*(cos(angle)-1) + 3.05*tip;
    delta[i-from] = side*weight*(pad+shift);
    delta[i+1-from] = weight*((d-7.5)*size-pad*sin(angle) + (thumb ? 3*weight : .84*tip));
  }
  const key = side>0 ? 'left' : 'right';
  return pose => {
    const closed = pose?.grip?.[key]?.close ?? 0;
    for (let i=from;i<to;i+=3) {
      V[i] = rest[i-from]+closed*delta[i-from];
      V[i+1] = rest[i+1-from]+closed*delta[i+1-from];
    }
  };
}

export function fitCostume(m,actor) {
  const {V,groups,head,man} = m;
  const {color:pigment,dye} = actor.body.geometry.attributes;
  // Match the cuff facings to the original guild thread. Shade a narrow
  // ochre edge into it so even the ivory shirts have a readable welt.
  const welt = [.65,.31,.078];
  const face = [], hems = [], grips = [];
  for (const g of groups) {
    const cup = m.spec.job==='pour' && g.side>0;
    if (g.wrist && g.fingers && (cup || m.spec.job==='sort' || m.spec.job==='cellar')) {
      grips.push(grasp(m,g,cup ? 4.02 : 3.55));
    }
    const sleeve = g.name.startsWith('Sleeve');
    const portrait = g.name==='Portrait';
    const apron = g.name==='Work shirt apron';
    const elbow = man ? 113.3 : 107.3;
    for (let i=g.from; i<g.to; i+=3) {
      const x=V[i], y=V[i+1], z=V[i+2];
      let shade = 1, thread = 0;
      if (portrait && z>4.3) {
        const h = y-head;
        // Continuous weights across skin, facial hair and lips. Leave the
        // eyelids to the existing blink solver.
        const corner = bell((abs(x)-2.48)/1.52)*bell((h+5.92)/1.46);
        const cheek = bell((abs(x)-4)/1.94)*bell((h+3.54)/1.85);
        const brow = h>.73 ? bell((h-1.87)/.82)*bell((abs(x)-2.73)/2.4) : 0;
        const lip = bell((h+6.4)/.98)*bell(x/2.16);
        if (corner+cheek+brow+lip>.003) {
          face.push([i,x,y,z,corner,cheek,brow,lip]);
          pigment.array[i+1] *= 1-.082*cheek;
          pigment.array[i+2] *= 1-.053*cheek;
        }
      } else if (sleeve) {
        // Relax the squared-off sleeve cap and give the cloth a diagonal
        // compression fold where the upper arm meets a rolled cuff.
        const k = y-elbow;
        const cap = unit((k-17)/12)*unit((abs(x)-(man?17:14))/10);
        const ripple = bell((k-7)/6)*sin(.95*k+.29*x-.25*z);
        V[i+1] -= cap*1.46;
        V[i] -= g.side*.54*cap;
        V[i+2] += .033*(z+1.39)*ripple;
        shade = 1+.079*ripple-.16*unit(-g.side*m.N[i]);
        if (!m.spec.museum) {
          thread = .75*bell((k-1.37)/.46)+.52*bell((k-4.52)/.4);
          shade -= .135*bell((k-2.93)/1.85);
        }
      } else if (g.name.startsWith('Cuff')) {
        const h = g.held ? z-22.4 : y-elbow+24;
        thread = .65*bell((h-1.1)/.57);
        shade = .87+.14*bell((h+.6)/1.3);
      } else if (g.shirt) {
        const side = unit((abs(x)-6)/12);
        const crease = sin(.78*y+.24*abs(x)+sin(x*.3))*bell((y-110)/7)*side;
        const dart = sin(1.14*x+.47*sin(y*.38))*bell((y-114)/14);
        const fold = .33*crease+.15*dart;
        V[i+2] += fold*unit(abs(z)/8)*Math.sign(z);
        shade = 1+.23*fold-.126*side-.097*bell((y-104)/2.32);
        if (apron && y<98 && z>4) {
          const depth = unit((98-y)/19);
          const pleat = .43*depth*sin(.78*x+.37*depth);
          V[i+2] += pleat;
          shade += .22*pleat;
          hems.push([i,V[i+2],depth,x/20]);
        }
      } else if (g.trouser) {
        const fold = sin(1.14*y-.29*x)*bell((y-48)/5);
        const seam = unit((g.side*x-14)/5);
        V[i+2] += .17*fold;
        shade = 1+.08*fold-.21*unit((8-abs(x))/7)-.08*seam;
      }
      if (shade!==1 || thread) for (let j=0; j<3; j++) {
        const fiber = .42*welt[j]+.58*dye.array[i+j]/255;
        pigment.array[i+j] = shade*((1-thread)*pigment.array[i+j]+thread*fiber);
      }
    }
  }
  pigment.needsUpdate = true;

  return (t,phase,attention,speaking,action,walk) => {
    // All changing shapes are evaluated from rest. Scrubbing, frame stepping
    // and returning to time zero never integrates the previous pose.
    for (const grip of grips) grip(action);
    const smile = speaking ? .4+.54*attention : .13+.32*attention;
    const accent = speaking ? .16*sin(5.7*t)*attention : .024*sin(1.2*t);
    for (const [i,x,y,z,corner,cheek,brow,lip] of face) {
      V[i] = x*(1+.063*corner*smile);
      V[i+1] = y+(.43*corner+.19*cheek)*smile
        + .26*brow*attention*(x>0 ? .77 : 1)+accent*lip;
      V[i+2] = z+.17*cheek*smile+.054*lip*attention;
    }
    const swing = 1.6*walk*sin(phase-.93)+.62*sin(t*1.29);
    const lift = .17+.18*cos(2*t)+.92*(action?.bend || 0);
    for (const [i,z,depth,u] of hems) V[i+2]=z+depth*(lift+swing*u);
  };
}
