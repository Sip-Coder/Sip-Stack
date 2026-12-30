// A scarf hangs from a fixed tuck. Its end swings behind the shoulder
// and continues past the stop. Integrate a driven pendulum once on load
// so frame stepping, slow playback and seeks all agree.
const {min,max,sin,cos,sqrt,PI}=Math;
const rate=120;

function motion({ramp,walk,pause},length) {
  const dt=1/rate, n=Math.ceil((walk+pause)*rate)+1;
  const trace=new Float32Array(4*n);
  // Effective lengths in metres. The shorter, looser fringe lags behind
  // the broad panel, with higher frequency and less damping.
  const k=9.81/(length*.008),drag=1.04*sqrt(k);
  let x=0,z=0,vx=0,vz=0,u=0,w=0,du=0,dw=0;
  for(let i=1;i<n;i++){
    const t=i*dt, remaining=max(0,walk-t);
    const speed=min(1,t/ramp,remaining/ramp);
    const distance=t<ramp?t*t/(2*ramp):remaining<ramp?
      walk-ramp-remaining*remaining/(2*ramp):t-ramp/2;
    const angle=8*PI*distance/(walk-ramp);
    // The coat supports the back of the fabric. A forward impulse at
    // the last step lifts the cloth away from the chest, then it settles.
    const brake=remaining<ramp?sin(PI*remaining/ramp):0;
    const ax=speed*32*sin(angle)-drag*vx-k*x;
    const az=speed*21*(1-cos(2*angle))+82*brake-drag*vz-k*z;
    const au=-.55*ax-11*du-258*u,aw=-.64*az-11*dw-258*w;
    vx+=ax*dt;vz+=az*dt;du+=au*dt;dw+=aw*dt;
    x+=vx*dt;z+=vz*dt;u+=du*dt;w+=dw*dt;
    // Settle against the shirt. Units from here down are centimetres.
    if(z<0){z=0;vz=0;}
    // Suppress the submillimetre residual before returning to rest.
    const release=min(1,max(0,(walk+1.3-t)/.48));
    const fade=release*release*(3-2*release);
    trace[4*i]=x*fade;
    trace[4*i+1]=z*fade;
    trace[4*i+2]=u*fade;
    trace[4*i+3]=w*fade;
  }
  return trace;
}

export function scarfMotion({groups,V,N,spec}){
  const g=groups.find(g=>g.name==='Fringed scarf');
  if(!g)return;
  const {walk,pause,ramp}=spec.studioTiming;
  // Use one deformation for the cloth, sewn cords and border. The free
  // ends of the fringe have an additional mode below the slanted hem.
  const hem=V[g.from+1],end=V[g.from+24*3+1];
  const length=V[g.from+400*3+1]-hem-8.6;
  const trace=motion(spec.studioTiming,length);
  const points=[];
  const dx=(end-hem)/(V[g.from+24*3]-V[g.from]);
  for(let i=g.from;i<g.to;i+=3){
    const x=V[i],y=V[i+1],z=V[i+2];
    const height=hem+(x-V[g.from])*dx-y;
    if(height<=-length||z<=0)continue;
    const a=1+height/length,b=max(0,height/4);
    points.push({i,x,y,z,nx:N[i],ny:N[i+1],nz:N[i+2],a:a*a,b:b*b,
      da:2*a/length,db:b*.5});
  }
  return (phase,progress)=>{
    // Invert the ramp integral used in the walk controller. After the
    // fourth stride the phase stops changing but the fringe keeps moving.
    const d=phase*.25*(walk-ramp),left=walk-ramp-d;
    const time=progress>0?walk+progress*pause:
      d<ramp/2?sqrt(2*ramp*d):left<ramp/2?walk-sqrt(2*ramp*max(0,left)):d+ramp*.5;
    const sample=time*rate,k=Math.floor(sample),f=sample-k;
    const at=j=>trace[4*k+j]*(1-f)+trace[4*k+j+4]*f;
    const x=at(0),z=at(1),u=at(2),w=at(3);
    const lift=.60*(x*x+z*z)/length;
    for(const p of points){
      const i=p.i;
      V[i]=p.x+p.a*x+p.b*u;
      V[i+1]=p.y+p.a*lift;
      V[i+2]=p.z+p.a*z+p.b*w;
      // Inverse transpose for the height-dependent bend.
      const slope=((p.da*x+p.db*u)*p.nx+p.da*lift*p.ny+(p.da*z+p.db*w)*p.nz)/
        (1+dx*(p.da*x+p.db*u)-p.da*lift);
      const a=p.nx-dx*slope,b=p.ny+slope,c=p.nz;
      const scale=1/sqrt(a*a+b*b+c*c||1);
      N[i]=a*scale;N[i+1]=b*scale;N[i+2]=c*scale;
    }
  };
}
