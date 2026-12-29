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

function plant(m,shoe,c,stride,track,clearance,lateral,bank,twist,total,first) {
  const s=shoe.side, last=total-.5;
  const x0=s*(m.staff ? 7.03 : m.man ? 14 : 10), z0=m.staff ? 0 : 5*s;
  const contact=Math.floor(c+(s===first?.5:0))-(s===first?.5:0);
  const p=c-contact;
  const air=smooth((p-lock)/(1-lock));
  const fromRest=contact<=0, toRest=contact+1>=last;
  const ahead=.272*stride;
  // The last two feet share the same final travel distance. The
  // penultimate foot stays there while the other catches up.
  const anchor=t=>t<=0?z0:t>=last?last*stride+z0:travel(t,total)*stride+ahead;
  const start=anchor(contact),end=anchor(contact+1);
  const rise=sin(PI*air);
  const landing=contact<=0||contact>=last?0:1-smooth(p/.111);
  const push=contact>=last?0:smooth((p-(contact<0?.50:.405))/(contact<0?.149:.244));
  const pitch=.425*push*(1-smooth((p-.65)/.268))
    -.165*(landing+(toRest?0:smooth((p-.839)/.15)));
  const sn=sin(pitch),cs=cos(pitch);
  const pivot=sn<0?-6.37:18.31;
  const width=s*track;
  const x=blend(fromRest||contact>=last?x0:width,toRest?x0:width,air)+s*1.27*rise;
  const z=blend(start,end,air)-travel(c,total)*stride+pivot*(1-cs);
  // Find the lowest vertex after pitch. Trainers, boots and loafers have
  // different heel thicknesses and curved toe boxes.
  let y=-Infinity;
  for (let i=shoe.from;i<shoe.to;i+=3) {
    y=max(y,sn*(m.V[i+2]-z0)-cs*m.V[i+1]);
  }
  y+=clearance*rise;
  const ay=y+8*cs,az=z+8*sn;
  const hx=9*s+lateral,hz=-.75-s*9*twist,roll=9*s*bank;
  const dx=hx-x,dz=hz-az;
  const ceiling=ay+sqrt((2*segment)**2-dx*dx-dz*dz)-84-roll;
  return {x,y,z,x0,z0,sn,cs,ay,az,hx,hz,roll,ceiling,side:s,swing:rise,planted:p<=lock};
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
  const length=(man?96:91)+(id*17%9)-(reader?4:0)-(pack?3:0);
  const track=(pack?8.3:7)+(id*5%7)*.18;
  const clearance=3.65+.16*(id*5%8);
  const shift=(reader?1:id%2?1:-1)*study*1.58;
  const sway=lateral+shift;
  const satchel=id===0||id===15;
  // Allow for the sleeve and cuff, not just the bare arm. The loose
  // bomber hem needs more room than the belted trench at hip height.
  const slim=[.192,.232,.186,.167,.198,.223];
  const broad=[.147,.16,.132,.148,.142,.198];
  const clearanceAngle=satchel ? .278 : (man ? broad : slim)[spec.style];
  const flare=clearanceAngle+.016*walk*cos(2*PI*c+.28)**2+.008*study;
  const support=groundedSteps(m,c,walk,sway,bank,twist,study,lean,4,length,track,clearance,pack);
  return {...support,flare,returnAngle:flare+.047};
}

// The contact solver is shared. Each cast supplies its own step length,
// number of strides, lateral weight transfer, and room for clothing.
export function groundedSteps(m,c,walk,sway,bank,twist,study,lean,total,length,track,clearance,pack,load=0,first=-1) {
  const feet={};
  for (const group of m.groups) if (group.shoe) {
    feet[group.side]=plant(m,group,c,length,track,clearance,sway+lean,bank,twist,total,first);
  }
  const a=feet[1].ceiling,b=feet[-1].ceiling;
  // Transfer weight without a cusp at double support or a locked knee.
  const soften=.39+load+(pack?.21:0)+.15*study+.32*walk*(1-cos(4*PI*c-1.29));
  const down=.5*(a+b-hypot(a-b,.43))-soften;
  knee(feet[1],down);
  knee(feet[-1],down);
  m.spec.inspectStride?.(feet,travel(c,total)*length);
  return {down,feet,lateral:sway};
}
