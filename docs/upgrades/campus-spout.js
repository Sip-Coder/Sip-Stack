import * as T from 'three';

// Between lift and return the kettle rotates around a fixed horizontal
// offset. Sample its height at emission, including the velocity of the lip.
const {sin,cos,hypot,PI}=Math;
const {smoothstep}=T.MathUtils;
const gravity=9.81,begin=2.66,end=4.97,throat=1.034;
const rings=29,sides=16;
const radius=.0059,speed=.105;
export const incline=t=>smoothstep(t,1.68,3.09)-smoothstep(t,4.56,5.83);
export const rotation=angle=>.184-.872*angle;

export function wineJet(stream,spout) {
  const geometry=stream.geometry;
  const p=geometry.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  stream.frustumCulled=false;
  const tangent=spout.geometry.parameters.path.getTangent(1);
  const exit=Math.atan2(tangent.y,tangent.x);
  const sample=new T.Vector3();
  // X is displacement from the lip. Z stores the changing stream
  // radius, conserving the volume flux as a parcel falls faster.
  function parcel(t,age){
    const s=t-age,tilt=incline(s);
    const angle=rotation(tilt)+exit;
    const lipRate=(incline(s+.001)-incline(s-.001))/.002;
    const vx=speed*cos(angle),vy=speed*sin(angle)-.102*lipRate;
    const open=smoothstep(s,begin,3.23)*(1-smoothstep(s,4.56,end));
    return sample.set(vx*age,1.344-.102*tilt+(vy-.5*gravity*age)*age,
      radius*open*Math.sqrt(speed/hypot(vx,vy-gravity*age)));
  }
  return (t,tip,aim)=>{
    stream.visible=false;
    if(t<=begin||t>end+.27)return;
    const first=Math.max(0,t-end);
    if(parcel(t,first).y<=throat)return;
    let last=t-begin;
    if(parcel(t,last).y<throat){
      let lo=first,hi=last;
      for(let i=0;i<17;i++){
        const age=(lo+hi)/2;
        if(parcel(t,age).y<throat)hi=age;
        else lo=age;
      }
      last=lo;
    }
    // Keep the local frame anchored to the nozzle and the aiming plane.
    // The leading parcel only reaches the throat after its flight time.
    const h=tip.y-aim.y;
    stream.position.set(tip.x,tip.y-h/2,tip.z);
    stream.scale.set(radius,h,radius);
    stream.visible=true;
    for(let i=0;i<rings;i++){
      const age=T.MathUtils.lerp(first,last,i/(rings-1));
      const {x,y,z:r}=parcel(t,age);
      const ahead=parcel(t,age+.0001);
      const a=Math.atan2(ahead.y-y,ahead.x-x);
      for(let j=0;j<=sides;j++){
        const phi=j*2*PI/sides,u=r*cos(phi);
        p.setXYZ(i*(sides+1)+j,(x-sin(a)*u)/radius,.5+(y-tip.y+cos(a)*u)/h,r*sin(phi)/radius);
      }
    }
    p.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}
