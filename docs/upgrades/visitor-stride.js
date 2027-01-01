// The gallery moves past a stationary camera. Store contacts in gallery
// coordinates, then take off the distance travelled to get the studio pose.
// The tour's bind positions and shoe profiles are measured in centimetres.
const {sin,cos,PI,sqrt,hypot,min,max,atan2}=Math;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const blend=(a,b,t)=>a+(b-a)*t;
const segment=38.32;
const lock=.602;

// Accelerate over the first step and coast to rest on the last. Both
// endpoints match the stance in front of the painting, even after a seek.
export function travel(t,total) {
  if (t<=0) return 0;
  if (t<.5) return t*t;
  if (t>total-.5) return total-.5-max(0,total-t)**2;
  return t-.25;
}

// Ease acceleration into and out of the first half-stride. Integrate
// a trapezoid with short linear ramps. Its area is one (cruise speed)
// and symmetry preserves the quarter-stride distance at first contact.
// Mirror it on the final step so the gallery and both soles stop together.
function galleryTravel(c,total) {
  const edge=max(0,min(c,total-c));
  if(edge>=.5)return c-.25;
  const ramp=.04;
  const d=(edge**3-max(0,edge-ramp)**3-max(0,edge-.5+ramp)**3)/
    (6*ramp*(.5-ramp));
  return c<.5 ? d : total-.5-d;
}

// Measure each visitor's sole in its own bind frame. The toe-out angle
// and shoe size change where the flat outsole ends. Reuse the two
// extremes if both support the shoe throughout its range of rotation.
const soles=new WeakMap();
function sole(m,shoe,z0) {
  if (soles.has(shoe)) return soles.get(shoe);
  let heel=Infinity,toe=-Infinity;
  for(let i=shoe.from;i<shoe.to;i+=3) if(m.V[i+1]===0) {
    const z=m.V[i+2]-z0;
    heel=min(heel,z);
    toe=max(toe,z);
  }
  // For non-flat soles use the full vertex sweep below.
  let flat=toe>heel;
  for(let i=shoe.from;flat&&i<shoe.to;i+=3) {
    const z=m.V[i+2]-z0;
    flat=m.V[i+1]>=.5*max(0,z-toe,heel-z);
  }
  const profile=flat ? {toe,heel} : null;
  soles.set(shoe,profile);
  return profile;
}

function plant(m,shoe,c,stride,track,clearance,lateral,bank,twist,total,first,gallery) {
  const s=shoe.side, last=total-.5;
  const x0=s*(m.staff ? 7.03 : m.man ? 14 : 10), z0=m.staff ? 0 : 5*s;
  const contact=Math.floor(c+(s===first?.5:0))-(s===first?.5:0);
  const p=c-contact;
  // Let museum shoes roll off a little earlier. Both feet still carry
  // weight for 6.6% of a stride on each transfer. Ease the start and
  // finish of the swing without forcing a faster, shorter recovery.
  const stance=gallery ? .566 : lock;
  const t=max(0,(p-stance)/(1-stance));
  const air=gallery ? blend(smooth(t),t**3*(10-15*t+6*t*t),.44) : smooth(t);
  const fromRest=contact<=0, toRest=contact+1>=last;
  const ahead=(gallery ? .225 : .272)*stride;
  // The last two feet share the same final travel distance. The
  // penultimate foot stays there while the other catches up.
  const distance=gallery ? galleryTravel : travel;
  const anchor=t=>t<=0?z0:t>=last?last*stride+z0:distance(t,total)*stride+ahead;
  const start=anchor(contact),end=anchor(contact+1);
  // Bring the foot up with a softer acceleration through toe-off.
  const rise=gallery ? sin(PI*blend(t,smooth(t),.15))**2 : sin(PI*air);
  const landing=contact<=0||contact>=last?0:1-smooth(p/(gallery?.136:.111));
  const push=contact>=last?0:smooth((p-(contact<0?.50:.405))/(contact<0?.149:.244));
  // Loaded visitors roll over the heel more slowly. A longer, gentler
  // release spreads dorsiflexion across the end of the swing.
  const heelTime=.166+(m.spec?.pack ? .008 : 0);
  const pitch=gallery ?
    (contact<0 ? .27 : .401)*push*(1-smooth((p-.645)/.278))
      -.154*(landing+(toRest?0:smooth((p-.806)/heelTime))) :
    .425*push*(1-smooth((p-.65)/.268))-.165*(landing+(toRest?0:smooth((p-.839)/.15)));
  const sn=sin(pitch),cs=cos(pitch);
  const profile=gallery && sole(m,shoe,z0);
  const pivot=profile ? (sn<0?profile.heel:profile.toe) : (sn<0?-6.37:18.31);
  const width=s*track;
  const x=blend(fromRest||contact>=last?x0:width,toRest?x0:width,air)+s*1.27*rise;
  const z=blend(start,end,air)-distance(c,total)*stride+pivot*(1-cs);
  // Find the lowest vertex after pitch. Trainers, boots and loafers have
  // different heel thicknesses and curved toe boxes.
  let y=profile ? sn*pivot : -Infinity;
  if(!profile) for (let i=shoe.from;i<shoe.to;i+=3) {
    y=max(y,sn*(m.V[i+2]-z0)-cs*m.V[i+1]);
  }
  if (gallery && t>0) {
    // A grounded sole pivots about either the heel or the toe. In the
    // air that pivot switch caused a sharp vertical reversal. Follow a
    // free arc in cm from toe-off to heel strike and fade back onto the
    // actual sole before contact. The first and last steps start or
    // finish with a flatter shoe.
    const launch=contact<0 ? 4.85 : 6.92;
    const curve=blend(launch,toRest?0:.94,smooth((t-.125)/.795));
    y=blend(y,curve,smooth(t/.311)*(1-smooth((t-.735)/.265)));
  }
  y+=clearance*rise;
  const ay=y+8*cs,az=z+8*sn;
  const hx=9*s+lateral,hz=-.75-s*9*twist,roll=9*s*bank;
  const dx=hx-x,dz=hz-az;
  const ceiling=ay+sqrt((2*segment)**2-dx*dx-dz*dz)-84-roll;
  return {x,y,z,x0,z0,sn,cs,ay,az,hx,hz,roll,ceiling,side:s,swing:rise,planted:p<=stance};
}

function knee(leg,down) {
  const {hx,hz,ay,az,side,x}=leg;
  const hy=84+down+leg.roll;
  // Project the forward knee direction onto the plane perpendicular to
  // the whole ankle-to-hip line, including lateral weight transfer.
  const dx=hx-x,dy=hy-ay,dz=hz-az;
  const span=dx*dx+dy*dy+dz*dz;
  const outward=.088*side;
  const projection=(dz+outward*dx)/span;
  const px=outward-dx*projection,py=-dy*projection,pz=1-dz*projection;
  const scale=sqrt(segment*segment-.25*span)/hypot(px,py,pz);
  const kx=.5*(x+hx)+scale*px,ky=.5*(ay+hy)+scale*py,kz=.5*(az+hz)+scale*pz;
  const shin=atan2(kz-az,ky-ay),thigh=atan2(hz-kz,hy-ky);
  return Object.assign(leg,{hy,kx,ky,kz,shin,thigh,bend:min(1,max(0,(shin-thigh-.13)/.83))});
}

export function visitorStride(m,c,walk,lateral,bank,twist,study,lean) {
  const {spec}=m;
  const {id,reader,pack,man}=spec;
  // Shorter steps under a load, different paths and toe clearance for
  // different wearers. During a pause settle a little onto one foot.
  const length=(man?94:91)+(id*17%7)-(reader?4:0)-(pack?3:0);
  const track=(pack?8.3:7)+(id*5%7)*.18;
  const clearance=2.68+.14*(id*5%8);
  const shift=(reader?1:id%2?1:-1)*study*1.58;
  const sway=lateral+shift;
  const satchel=id===0||id===15;
  // Allow for the sleeve and cuff, not just the bare arm. The loose
  // bomber hem needs more room than the belted trench at hip height.
  const slim=[.192,.232,.186,.178,.198,.223];
  const broad=[.147,.172,.132,.148,.142,.198];
  const clearanceAngle=satchel ? .278 : (man ? broad : slim)[spec.style];
  // The slim jacket brushes the free sleeve as the hip passes under
  // it in single support. Reserve about 4 mm at the cuff only in stride.
  const sleeveEase=!man && !pack && spec.style===1 ? .014*walk : 0;
  const flare=clearanceAngle+sleeveEase+.016*walk*cos(2*PI*c+.28)**2+.008*study;
  const support=groundedSteps(m,c,walk,sway,bank,twist,study,lean,4,length,track,clearance,pack,0,-1,true);
  // Bring the elbow in first. Recover most of the lost reach at the
  // wrist so the cuff can still pass the belt, bag or guide.
  // The pack's side panel limits travel as the chest turns. Only the
  // short jacket clears its straps with additional relaxation at rest.
  const cut=spec.style;
  const tuck=pack
    ? [.043,.036,.051,.073,.038,.052][cut]+(cut===2?.018*study:0)
    : (satchel?.063:[.057,.048,.051,.088,.038,.052][cut])
      +[.045,.045,.018,.045,0,.018][cut]*study;
  // The pack already adds space at the shoulder. Ease the elbow in
  // equally at shoulder and forearm to preserve the hanging wrist angle.
  // The cuff passes closest to the hip in mid-swing. Allow more return
  // at the ends of the arc, following the lag of the arm behind the leg.
  const ease=pack ? [.012,.032,.008,.014,.010,.016][cut] : 0;
  const arc=walk*cos(2*PI*c-.4)**2;
  // The reader's bag sits forward of the right hip. Return the arm
  // toward the body as it swings behind the bag, keeping full clearance
  // on the way past the clasp and while studying the guide.
  const back=satchel ? walk*smooth(-cos(2*PI*c-.43)) : 0;
  // On wider short jackets and shirts the upper sleeve runs under
  // the strap. Keep the shoulder angle there and relax only the wrist.
  const underStrap=man && (cut===2 || cut===3);
  const relax=pack && !underStrap ? ease+.009*arc : .078*back;
  const wrist=pack ? (cut===1 ? .026 : .015)*arc : 0;
  return {...support,flare:flare-tuck-relax,returnAngle:flare+.047-2*tuck-relax+wrist};
}

// The contact solver is shared. Each cast supplies its own step length,
// number of strides, lateral weight transfer, and room for clothing.
export function groundedSteps(m,c,walk,sway,bank,twist,study,lean,total,length,track,clearance,pack,load=0,first=-1,gallery=false) {
  const feet={};
  for (const group of m.groups) if (group.shoe) {
    feet[group.side]=plant(m,group,c,length,track,clearance,sway+lean,bank,twist,total,first,gallery);
  }
  const a=feet[1].ceiling,b=feet[-1].ceiling;
  // Transfer weight without a cusp at double support or a locked knee.
  const soften=.39+load+(pack?.21:0)+.15*study+.32*walk*(1-cos(4*PI*c-1.29));
  let down=.5*(a+b-hypot(a-b,.43))-soften;
  if (gallery) {
    // Following the lower leg-reach limit directly gave the pelvis a
    // sudden dip when support changed feet. Keep the original two-beat
    // rise per stride and use the two limits only as a soft ceiling.
    // Both smooth minima stay below their inputs. At the endpoints
    // recover the exact standing posture, including a reading lean.
    const gate=smooth(c/.26)*smooth((total-c)/.41);
    const nominal=-1.45-1.43*cos(4*PI*c+.1)-(pack ? .14 : 0);
    const reach=.5*(a+b-hypot(a-b,.76))-.18;
    const free=.5*(nominal+reach-hypot(nominal-reach,1.48));
    down=blend(down,free,gate);
  }
  knee(feet[1],down);
  knee(feet[-1],down);
  m.spec.inspectStride?.(feet,(gallery ? galleryTravel : travel)(c,total)*length);
  return {down,feet,lateral:sway};
}
