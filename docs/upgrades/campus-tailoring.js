// Campus meshes are unique per cast member. Sculpt in bind space so a turned
// head, a held leaflet, folded sleeves and gripping fingers keep their pivots.
import {cutGarments} from './campus-walkwear.js';
const {sin,cos,abs,exp} = Math;
const bell = x => exp(-x*x);
const unit = x => Math.min(1,Math.max(0,x));

export function fitCostume(m,actor,id,pedestrian) {
  const movement=pedestrian && cutGarments(m,actor);
  const {V,groups,man} = m;
  const {color:pigment,dye} = actor.body.geometry.attributes;
  // Match the cuff facings to the original guild thread. Shade a narrow
  // ochre edge into it so even the ivory shirts have a readable welt.
  const welt = [.65,.31,.078];
  const hems = [];
  for (const g of groups) {
    const sleeve = g.name.startsWith('Sleeve');
    const apron = g.name==='Work shirt apron';
    const serviceBelt=apron&&(id===87||id===104);
    const elbow = man ? 113.3 : 107.3;
    for (let i=g.from; i<g.to; i+=3) {
      const x=V[i], y=V[i+1], z=V[i+2];
      let shade = 1, thread = 0;
      if(serviceBelt){
        // Let the flared belt edge wrap past the rounded outer hip even
        // when the wearer bows over a tray. Fade into the bib and skirt.
        const spread=unit((abs(x)-12)/5);
        V[i]+=.78*Math.sign(x)*spread*bell((y-(man?104:102))/4.81);
      }
      if (sleeve) {
        // Relax the squared-off sleeve cap and give the cloth a diagonal
        // compression fold where the upper arm meets a rolled cuff.
        const k = y-elbow;
        const cap = (pedestrian && m.spec.apron && !m.spec.museum ? .17 : 1)*unit((k-17)/12)*unit((abs(x)-(man?17:14))/10);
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

  return (t,phase,action,walk) => {
    // All changing shapes are evaluated from rest. Scrubbing, frame stepping
    // and returning to time zero never integrates the previous pose.
    if(movement)movement(walk,phase);
    const swing = 1.6*walk*sin(phase-.93)+.62*sin(t*1.29);
    const lift = .17+.18*cos(2*t)+.92*(action?.bend || 0);
    for (const [i,z,depth,u] of hems) V[i+2]=z+depth*(lift+swing*u);
  };
}
