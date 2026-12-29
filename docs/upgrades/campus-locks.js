// Secondary motion on the free hems only. Each angle is a sample of the
// performance at an absolute time, so seeking never advances a simulation.
const {sin,cos,hypot}=Math;
const ease=(x,a,b)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};
const pulse=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const loop=(t,p)=>t-p*Math.floor(t/p);

// Follow the major turns and nods. The short crop, tied puff, fade and
// swept quiff stay fixed, as do glasses, hats, earrings and the hairline.
function cue(id,t) {
  if(id===1) {
    const phase=.946*t+.24*sin(.946*t);
    const sample=ease(cos(phase+.27),-.52,.52);
    return [.246-.492*sample,.36+.128*sin(phase)**2];
  }
  if(id===6) {
    const u=loop(t,6.58)/6.58;
    const look=pulse(u,.039,.189,.595,.77);
    return [-.17+.14*pulse(u,.227,.481,.594,.811)+.097*sin(1.03*t),.47*look];
  }
  if(id===8) {
    const u=loop(t,8.13)/8.13;
    const look=pulse(u,.066,.217,.319,.507);
    return [.084-.56*pulse(u,.359,.579,.684,.883)+.109*sin(1.03*t)+.18*look,.512*look];
  }
  if(id===31) {
    const u=loop(t+.61,7.46);
    return [.113*pulse(u,.1,.54,5.18,5.82)+.365*pulse(u,3.52,3.94,4.49,4.96),
      .111*pulse(u,2.67,2.99,3.02,3.48)];
  }
  const u=loop(t+.936,8.93);
  const read=pulse(u,.396,.925,3.07,3.55)+pulse(u,5.23,5.87,6.94,7.58);
  return [(.179-.171*pulse(u,1.22,2.32,6.46,6.78))*read,.704*read];
}

export function looseHair(m,actor,id) {
  if(![1,6,8,31,33].includes(id))return;
  const {head,V,N}=m;
  const g=actor.rig.groups.find(g=>g.name==='Hair');
  // End patches in the live and archived meshes are identical. Braid
  // ties and three woven strands on each side use the same angular field.
  // The two narrow temple curls beyond the ties are pinned at the ears.
  const braid=id===6, curls=id===31;
  const end=g.to-(braid?2*4*12*3:0);
  const count=braid?2*(3*4*30+8*6):curls?22*7+23*4*16:36*15+30*4*16;
  const strand=[];
  const length=braid?7.8:curls?8.6:id===33?8.2:6.2;
  // The portrait finish smooths the fringe during setup. Take the
  // baseline once on the first pose, after it has completed.
  const first=end-count*3;
  let rest;
  return time=>{
    if(!rest) {
      rest=N.slice(first,end);
      for(let i=first;i<end;i+=3) {
        const t=Math.min(1,(head-3.65-V[i+1])/length);
        if(t<=0)continue;
        const x=V[i], z=V[i+2]+2;
        strand.push({i,x,z,radius:hypot(x,z),w:t*t*(3-2*t),dy:-6*t*(1-t)/length});
      }
    }
    // Damped lag, rebound and a much smaller settling lobe. Heavy
    // braids trail their turn a little longer than the short bob.
    const delay=braid?.181:curls?.139:.105;
    const now=cue(id,time), lag=cue(id,time-delay);
    const rebound=cue(id,time-2.55*delay), tail=cue(id,time-4.16*delay);
    const response=k=>lag[k]-now[k]-.29*(rebound[k]-lag[k])+.076*(tail[k]-rebound[k]);
    const turn=.067*Math.tanh(10.5*response(0));
    const fall=(braid?.089:.045)*now[1]-.028*Math.tanh(9*response(1));
    for(const {i,x,z,radius,w,dy} of strand) {
      // Follow a circular path around the neck. The height and radius
      // are invariant, so a settling tip cannot descend into a collar.
      const angle=turn-fall*x/radius, c=cos(angle*w),s=sin(angle*w);
      V[i]=x*c+z*s;
      V[i+2]=z*c-x*s-2;
      // Inverse-transpose of this twist, including the change in slope
      // along the hem. Keep the original normals at the fixed roots.
      const j=i-first, nx=rest[j], ny=rest[j+1], nz=rest[j+2];
      const d=-w*fall*z/(radius*radius*radius);
      const q=(nx*z-nz*x)/(1+d*radius*radius);
      const a=nx-q*d*z, b=ny-q*dy*angle, h=nz+q*d*x;
      const inv=1/(hypot(a,b,h)||1);
      N[i]=(a*c+h*s)*inv;
      N[i+1]=b*inv;
      N[i+2]=(h*c-a*s)*inv;
    }
  };
}
