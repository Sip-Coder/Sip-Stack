// Local millimetres. Anchors are the corner of the mouth, the angle of
// the jaw and the start of its ascending branch, not a common head shape.
// The guided tour stores a larger local head than the other three rigs.
const profiles={
  sippy:[30,12,0,1,6.3,1.9],
  roma:[33,14,0,1,6.5,2.0],
  guide:[-94,-145,0,2,13,3.4],
  guideRoma:[-85,-122,0,2,12,3.8],
  equip:[73,51,0,1,8.3,1.85],
  campus:[-64,-90,-7,1,5.2,.8]
};
const smooth=x=>{
  const t=Math.min(1,Math.max(0,x));
  return t*t*(3-2*t);
};
const bell=x=>Math.exp(-x*x);

export function fitMandible(v,family) {
  const [lip,corner,hinge,scale,drop,taper]=profiles[family];
  const x=Math.abs(v.x)/scale,y=(v.y-lip)/scale,z=(v.z-hinge)/scale;
  if(y>=26)return v;
  if(family==='campus'){
    // Campus control rings converge at the underside. Bend the whole
    // section together so adjacent rows cannot shear past one another.
    const lower=1-smooth((y+26)/24);
    v.y+=lower*(2.5*smooth((11-z)/27)-.75*bell((z-9)/12));
  }else if(family!=='equip'){
    // The lowest point in profile is often medial to the jaw. Carry
    // the ascending ramus across the underside, then roll the tissue
    // inward below the external oblique line. Leave the chin pad alone.
    const hero=family==='sippy'||family==='roma';
    const level=(v.y-corner)/scale;
    const base=1-smooth((level+1)/24);
    const back=smooth((11-z)/31)*(1-smooth((-z-32)/31));
    const pad=(1-smooth((x-9)/23))*bell((z-7)/24);
    const slope=hero?.04:.12;
    const rim=level+slope*z-.455*(5-z+Math.hypot(5-z,2));
    const roll=(1-smooth((rim+10)/14))*smooth((x-8)/22)*bell((z-4)/35);
    v.y+=scale*base*((hero?5:8)*back+(hero?1.2:5)*pad-(hero?1.8:3)*bell((z-6)/9)*smooth((x-12)/16));
    v.x-=Math.sign(v.x)*scale*3.5*roll;
  }
  if(x<12)return v;
  const outer=smooth((x-12)/20);
  // Preserve chin projection. A short rounded elbow blends a shallow
  // anterior slope into the steeper posterior one below the ear.
  const under=outer*(1-smooth((y+14)/14))*(1-smooth((v.y-corner-6*scale)/(34*scale)));
  v.y+=under*drop*(1.12*smooth((-z-5)/25)-bell(z/17));
  // Shape the edge outside the throat. Carry the angle toward the
  // ear while lifting the middle of the underside clear of the neck.
  if(family!=='equip'){
    const edge=(family==="campus"?.72:1)*smooth((x-17)/16)*(1-smooth((y+15)/14));
    const turn=bell((z-4)/15);
    v.y+=scale*edge*(3.6*bell((z-26)/15)-3.1*turn);
    v.x-=Math.sign(v.x)*scale*edge*1.45*bell((z-17)/26);
  }
  const cheek=(family==='campus'?1-smooth((z-15)/23):1)*(family==='equip'?smooth((x-36)/22):outer)*bell((y-2)/20)*(1-smooth((y-8)/18));
  v.x-=Math.sign(v.x)*taper*cheek*smooth((z+29)/36);
  const fold=bell((x-24+.37*y)/12)*bell((y-6)/14);
  v.z-=smooth((z-10)/28)*((family==='equip'?.12:.65)*taper*cheek*bell((x-44)/19)+.32*scale*fold*outer);
  return v;
}

// Blend a short, rounded turn into the broad cheek fit. The profile
// ordinate is measured after the chin and hood clearances are applied.
// z points toward the chin. Keep the crest lateral to the throat.
export function turnJaw(v,family,jo=false){
  const [lip,,,scale]=profiles[family];
  const y=(v.y-lip)/scale,z=v.z/scale,x=Math.abs(v.x)/scale;
  if(y>=-4||z>51||z< -37)return;
  const campus=family==='campus',hero=family==='sippy'||family==='roma';
  const seat=campus?(jo?5:3):hero?5:6.5;
  const d=z-seat;
  const gate=smooth((-y-4)/(campus?23:hero?10:16))*smooth((z+37)/24)*(1-smooth((z-26)/25));
  // Difference between long and short arcs. Their slopes converge
  // away from the corner, leaving the chin and ear seats unchanged.
  const bend=Math.hypot(d,1.6)-Math.hypot(d,10);
  const lateral=smooth((x-9)/20);
  let shift;
  if(campus){
    // Continue the lower line into the chin instead of leaving a second
    // convex lobe where the final two campus rings meet the neck.
    shift=(jo?.67*bend:.87*bend+2)-2.7*bell((z-22)/12);
  }
  else if(hero){
    const sippy=family==='sippy';
    shift=.86*bend+5.1-(sippy?8.7:3.25)*bell((z-16)/9)
      +1.8*bell((z+3)/15)-(sippy?2.1:2.5)*bell((z-29)/10);
  }
  else shift=1.05*bend+4.7-5*bell((z-19)/11)
    +(family==='guide'?1.2:2.1)*bell((z+3)/15)-1.4*bell((z-29)/10);
  // Shorten the transition along the guide and Hero ramus without
  // adding more downward displacement under the chin.
  if(!campus)v.z-=scale*gate*.49*d*bell(d/11);
  v.y+=scale*gate*shift;
  v.x+=Math.sign(v.x)*scale*gate*lateral*(campus?(jo?3.5:2):3.4)*bell(d/10);
}
