// Metres. The river flows south (+Z), with the high orchards to the north.
export const crossings = [-29, 16, 43];
// The river splits around Compass Court. Azimuth is clockwise from north.
export const court={z:-7.25,deck:1.6,island:11.8,basin:17.5};
export const spokes=[38,111,144,-144,-111,-38].map(deg=>{
  const angle=deg*Math.PI/180;
  return {deg,angle,x:Math.sin(angle),z:-Math.cos(angle)};
});
export const radius=(x,z)=>Math.hypot(x,z-court.z);
export const riverside = { x: -12.9, z: 33.2, yaw: .305, pitch: .046 };
export const spawn = { x:-12.05,z:54.35,yaw:-.012,pitch:-.027 };
const stop = (id,name,x,z,guild='',angle=0) => ({id,name,x,z,guild,angle});
export const spots = [
  stop('welcome','University gate',-13.6,50),
  stop('mentor','Riverside welcome',-13.6,21),
  stop('guide','Guild guide',-2.6,-3.5),
  stop('plaza','Compass Court',0,court.z),
  stop('stall','Riverside stall',-14.91,29),
  stop('bridge','Flower bridge',2.3,15.25),
  stop('cellar','Cellar arch',-25,-.1),
  stop('library','Globe library',23,-40),
  stop('leak','Citrus bed',30.9,5),
  stop('aroma','Aroma bench',30.9,-7),
  stop('citrus','Citrus grove',30.9,10.5),
  stop('lab','Infusion lab',57,-1.4),
  stop('service','Dining terrace',28,32),
  stop('water','Water',-20,-47,'Source'),
  stop('juice','Juice',-32,-47,'Source'),
  stop('milk','Milk',-47,-47,'Source'),
  stop('wine','Wine',-43,2.2,'Cask'),
  stop('beer','Beer',-36,2.2,'Cask'),
  stop('spirits','Spirits',-29,2.2,'Cask'),
  stop('coffee','Coffee',23,-3.2,'Steep'),
  stop('tea','Tea',46,-3.2,'Steep'),
  stop('kombucha','Kombucha',25,3.2,'Steep',Math.PI),
  stop('health','Health',53,.6,'Energy'),
  stop('protein','Protein',61,.6,'Energy'),
  stop('energy','Energy',71,.6,'Energy'),
  stop('carbonated','Carbonated',23,28,'Culture',Math.PI),
  stop('fermented','Fermented',31,28,'Culture',Math.PI),
  stop('regional','Regional',39,28,'Culture',Math.PI)
];
export const lookup = Object.fromEntries(spots.map(s=>[s.id,s]));
export const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
export function ramp(t) {
  const s=clamp(t,0,1); return s*s*(3-2*s);
}
// Distances from the river centre to the open ends of the rail tunnels.
// Ease around the library terrace and the back of the wine arcade, then
// straighten through each tunnel mouth before returning to station level.
export const boreDepth=9;
export const railEdge=(x,z)=>z<0?(x<0?24:29):32;
export const cutStart=(x,z)=>z<0?(x<0?20:22):28;
export function railZ(x,z){
  const a=Math.abs(x),end=railEdge(x,z)+boreDepth;
  const shift=z<0&&x>0 ? 5.55*ramp((a-11.5)/12.5)
    : z>0&&x<0 ? 1.25*ramp((a-11.5)/11.5) : 0;
  return z+shift*ramp((52-a)/(52-end));
}

// The slopes at Headwaters reach the track just beyond the first pier.
// At Quayside the deck stays above standing height until 24 m inland.
const headwaters={piers:[16.65],low:16};
const quayside={piers:[16.65,21.65,26.65],low:24};
export const railApproach=z=>z<0?headwaters:quayside;
export const railHalfWidth=u=>1.93+.81*(Math.max(0,19-u)/(19-11.5))**2;
export function railPier(x,bank){
  // A pier on a bend must fit under both edges of the sloping deck.
  const z=railZ(x,bank);
  const width=v=>railHalfWidth(Math.abs(v))-Math.abs(railZ(v,bank)-z);
  return {z,half:Math.min(width(x-.6),width(x+.6))};
}

// Bare terrain only. A bank under a footbridge must stay below its deck.
export function bankHeight(x,z) {
  const a=Math.abs(x);
  if(x<0) {
    // Keep the towpath level from the footbridge to the South Gate
    // stairs. Ease the hill back in on the inland side of the path.
    const edge=11-.75*ramp((z-46)/4);
    const slope=ramp((a-edge)/(13-edge));
    // Ease the towpath through the north-west arch.
    const width=9-5*ramp((-z-23)/18)+1.26*ramp((8-Math.abs(z+35))/4);
    return ramp((a-13)/width)*(2*ramp((18-z)/12)+2*ramp((-z-23)/18))
      +4*ramp((a-57)/21)+2.6*ramp((z-41)/20)*slope;
  }
  // The north bridge meets a broad ramp up to the library forecourt.
  const width=10-8*ramp((-z-34)/11);
  return ramp((a-11)/width)*(3*ramp((-z-17)/16)+3*ramp((z-46)/15));
}

export const bridgeHeight=x=>1.55*(1-(x/11)**2);

// A continuous walking surface smooths the shallow treads on the six ramps.
export function ground(x,z) {
  if(Math.abs(x)<=11&&crossings.some(c=>Math.abs(z-c)<=2.4))return bridgeHeight(x);
  const r=radius(x,z);
  if(r<=court.island)return court.deck;
  const land=bankHeight(x,z);
  if(r>=court.basin)return land;
  const u=(r-court.island)/(court.basin-court.island);
  return court.deck+(land-court.deck)*u;
}
function onBridge(x,z) {
  const v=z-court.z;
  return spokes.some(s=>x*s.x+v*s.z>0&&Math.abs(x*s.z-v*s.x)<1.83);
}

export function navigation(){
  const boxes=[], floors=[];
  // A local spatial index keeps the joystick and route planner independent
  // of how many pots and trellises exist on the opposite side of the valley.
  const cells=new Map(), cell=v=>Math.floor(v/5);
  function block(x,z,w,d,bottom=-100,top=100){
    const b={x,z,w:w/2+.28,d:d/2+.28,bottom,top};
    boxes.push(b);
    for(let i=cell(x-b.w);i<=cell(x+b.w);i++)for(let j=cell(z-b.d);j<=cell(z+b.d);j++){
      const id=i*100+j;
      if(!cells.has(id))cells.set(id,[]);
      cells.get(id).push(b);
    }
  }
  const floor=fn=>floors.push(fn);
  // Walk between the stone piers. Only the low deck, cut and tunnel
  // need a continuous barrier following the railway.
  for(const z of [-35,23])for(const side of [-1,1]){
    const edge=railEdge(side,z),{piers,low}=railApproach(z);
    for(const u of piers){
      if(u>=low)break;
      const pier=railPier(side*u,z);
      block(side*u,pier.z,.981,2*pier.half-.19);
    }
    for(let u=low+.25;u<edge+boreDepth;u+=.5){
      const x=side*u,half=u>=edge-.3?2.52:2.3+.6*ramp((19-u)/3);
      block(x,railZ(x,z),.5,2*half);
    }
  }
  block(0,court.z,1.05,1.05);
  block(-17.5,29,5,4.5);
  block(-34,-8,24,14);
  block(23,-40,2,1.1);
  block(-35,-56,36,12);
  block(54,-48,34,16);
  block(62,-9,24,12);
  block(30,39,26,10);
  function height(x,z,y) {
    for(const fn of floors) {
      const h=fn(x,z,y);
      if(h!=null) return h;
    }
    return ground(x,z);
  }
  function valid(x,z,prev) {
    if(Math.abs(x)>76 || z < -68 || z>61) return false;
    if((x-23)**2+(z+46)**2<10.15**2 && !(Math.abs(x-23)<.8 && z>-37.95 || Math.abs(x-23)<2.74 && z<=-37.95 && z>-47))return false;
    const r=radius(x,z);
    if(r<court.basin+.35){
      if(r>court.island-.7&&!onBridge(x,z))return false;
    }else if(Math.abs(x)<9.38&&!crossings.some(c=>Math.abs(z-c)<1.83))return false;
    const y=height(x,z,prev);
    if(!Number.isFinite(y) || prev!=null && Math.abs(y-prev)>.53) return false;
    // A path may touch the edge of a padded obstacle. Allow for rounding
    // when several short strides add up to slightly more than one grid step.
    const tolerance=1e-9;
    for(const b of cells.get(cell(x)*100+cell(z))||[]){
      if(Math.abs(x-b.x)<b.w-tolerance && Math.abs(z-b.z)<b.d-tolerance &&
         y+.23<b.top && y+1.6>b.bottom)return false;
    }
    return true;
  }
  // Validate full segments on the chosen route, including the narrow seam
  // where each diagonal bridge meets the circular bank. Remember clipped
  // edges so subsequent journeys need only one search.
  const clipped=new Set();
  const edgeKey=(x,z,dx,dz)=>((z+80)*200+x+90)*10+(dx+1)*3+dz+1;
  function clear(a,b) {
    const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.045);
    for(let i=1;i<n;i++)if(!valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,a.y))return false;
    return true;
  }
  function route(from,to) {
    for(let attempt=0;attempt<12;attempt++){
      const steps=search(from,to);
      let ok=true;
      for(let i=1;i<steps.length;i++){
        const a=steps[i-1],b=steps[i];
        if(clear(a,b))continue;
        clipped.add(edgeKey(a.x,a.z,b.x-a.x,b.z-a.z));
        clipped.add(edgeKey(b.x,b.z,a.x-b.x,a.z-b.z));
        ok=false;
      }
      if(ok)return steps;
    }
    return [];
  }
  function search(from,to){
    // Equipment has a surveyed viewing position in its public aisle.
    const exact=!!to.view;
    if(exact)to=to.view;
    const grid=1, key=(x,z)=>(z+80)*200+x+90;
    let start;
    for(let r=0;r<=2&&!start;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const x=Math.round(from.x)+i,z=Math.round(from.z)+j;
      if(!start&&valid(x,z,from.y)&&clear(from,{x,z})) {start={x,z,y:height(x,z,from.y)};break}
    }
    if(!start)return [];
    const open=[start], seen=new Set([key(start.x,start.z)]);
    const directions=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
    let best=Infinity, last;
    for(let i=0;i<open.length;i++){
      const p=open[i], d=Math.hypot(p.x-to.x,p.z-to.z);
      if(d<best && Math.abs(p.y-ground(to.x,to.z))<2.1) {best=d;last=p}
      if(best<=(exact?.05:1.62))break;
      for(const [dx,dz] of directions){
        const x=p.x+dx*grid,z=p.z+dz*grid,id=key(x,z);
        if(seen.has(id)||clipped.has(edgeKey(p.x,p.z,dx,dz)))continue;
        const mx=(x+p.x)/2,mz=(z+p.z)/2;
        if(!valid(mx,mz,p.y))continue;
        const mid=height(mx,mz,p.y);
        if(!valid(x,z,mid))continue;
        if(dx&&dz&&(!valid(x,p.z,p.y)||!valid(p.x,z,p.y)))continue;
        seen.add(id);open.push({x,z,y:height(x,z,mid),parent:p});
      }
    }
    const path=[];
    for(let p=last;p;p=p.parent)path.push({x:p.x,z:p.z,y:p.y});
    return path.reverse();
  }
  return {block,floor,height,valid,route,boxes};
}
