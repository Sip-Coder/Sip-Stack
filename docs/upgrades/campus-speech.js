// Visual articulation in the studio. The role owns the beginning and
// end of a turn. A speaker can be breathing under load at the same time.
const {sin,cos,floor,min,max}=Math;
const mix=(a,b,u)=>a+(b-a)*u;
function smooth(x) {
  x=max(0,min(1,x));
  return x*x*(3-2*x);
}

// Jaw excursion in cm, lip rounding, spread and the next constriction.
// Alternate closed lips with softer, open transitions. These gestures
// suggest a speaking rhythm without trying to encode particular words.
const shapes=[
  [.694,.008,.049,0], [.392,.118,0,.116], [.562,.032,.017,.049],
  [.443,0,.056,0], [.733,.027,.009,.142], [.537,.135,0,.052],
  [.422,0,.06,.108], [.644,.031,.032,0], [.476,.065,0,.031],
  [.669,.103,0,.122], [.536,.004,.051,.06], [.621,.018,.035,0],
  [.467,.137,0,.09]
];

export function articulation(time,id,voice,attention) {
  const breath=attention?.breath??0, purse=attention?.purse??0;
  if(!(voice>0))return {opening:breath,round:purse,spread:0};
  const offset=(id*29%31)/31, tempo=3.18+.62*offset;
  const beat=time*tempo+id*.617+.046*sin(3.74*time+id)+.093*cos(1.33*time+id);
  const index=floor(beat), u=beat-index;
  const direction=id%3===1?-1:1;
  const count=shapes.length;
  const current=(direction*index%count+count)%count;
  const a=shapes[current], b=shapes[(current+direction+count)%count];
  // A soft consonant can leave a gap. A full closure holds a little
  // longer. Both sides arrive at each target with zero slope.
  const centre=.5+.049*sin(index*2.33+id);
  const pad=a[3]===0?.057:0;
  const jaw=u<centre ? mix(a[0],a[3],smooth(u/(centre-pad))) :
    mix(a[3],b[0],smooth((u-centre-pad)/(1-centre-pad)));
  // The lips anticipate the next vowel. The jaw catches up a few frames
  // later, so narrowing and opening no longer peak on every same beat.
  const transition=smooth((u-.038)/.736);
  const emphasis=.906+.092*cos(1.902*beat+.53*id);
  const gain=min(1,voice), strength=gain*(1.84-.84*gain);
  const rest=1-smooth(gain/.19);
  return {
    opening:breath*rest+strength*emphasis*jaw,
    round:purse*rest+strength*mix(a[1],b[1],transition),
    spread:strength*mix(a[2],b[2],transition)
  };
}
