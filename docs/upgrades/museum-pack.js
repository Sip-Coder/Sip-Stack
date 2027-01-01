import * as T from 'three';

const {sin,cos,PI,abs,min,max,exp}=Math;
const {smoothstep:ease}=T.MathUtils;

// The satchel, embossed flap, carry loop, rivets and latch share one
// frame. The shoulder straps keep the tour's live pose over the collar.
// Both ends transition to the new frame where they sew into the bag.
export function museumPack(mesh,{spec,groups,V,N,man}) {
  const bag=groups.find(g=>g.name==='Leather backpack');
  const fasteners=groups.find(g=>g.name==='Brass fastenings');
  const coat=groups[groups.indexOf(bag)-1];
  const {position,normal}=mesh.geometry.attributes;
  const height=man?.06:0;
  // The shell begins at its bottom panel, under the two strap returns.
  let start=bag.from;
  while(start<bag.to && V[start+1]>96+height*100)start+=3;
  const load=[],web=[],back=[],collar=[];
  const width=[.021,.017,.016,.011,.026,.019][spec.style];
  for(let i=bag.from;i<fasteners.to;i+=3) {
    const x=.01*V[i], y=.01*V[i+1]-height, z=.01*V[i+2];
    if(i<start) {
      // Take up slack over the shoulder crown. Taper the pressure on
      // the backs of the smaller shoulders to clear the raised piping.
      const crown=(man?.68:.765)+(x>0?.14:0);
      V[i+1]-=crown*ease(y,1.372,1.408)*(1-ease(z,.008,.036))*(1-ease(-z,man?.052:.022,.094));
      if((spec.reader||coat.shirt)&&y>1.26) {
        const pressure=spec.reader?.0086*ease(y,1.35,1.438)*ease(z,-.05,.05):0;
        collar.push({i,pressure,x:.36*x*ease(y,1.26,1.37)});
      }
      // Spread the lower turn around each jacket. The bomber sleeve
      // pushes the strap in at the front edge of the armhole.
      const turn=ease(y,.98,1.072)*(1-ease(y,1.082,1.16))*ease(z,-.076,.002);
      V[i]+=100*Math.sign(x)*turn*width;
      V[i+2]+=100*turn*.009*ease(z,-.01,.055);
      if(!man&&spec.style===1)V[i]-=Math.sign(x)*.31*ease(y,1.282,1.345)*ease(z,.005,.038);
      if(spec.reader&&x>0) {
        const drop=ease(z,-.204,-.016)*(1-ease(z,.075,.127))*(1-ease(y,1.109,1.19));
        V[i+1]-=3.62*drop;
      }
      const t=y>1.2?ease(-z,.049,.161):ease(-z,.055,.202);
      if(t>0)web.push({i,t});
    }else if(i<bag.to||z<-.24)load.push(i);
  }
  const flare=[.036,.047,.019,.021,.042,.046][spec.style];
  const step=spec.studioStep;
  let bank=0;
  spec.studioStep=(...args)=>{
    const [,,walk,,roll]=args;
    bank=coat.shirt&&walk?roll:0;
    const result=step(...args);
    result.flare+=flare;
    result.returnAngle+=flare;
    return result;
  };
  if(spec.reader) {
    const sleeve=groups.find(g=>g.held&&g.name.startsWith('Sleeve'));
    // Rotate the loaded elbow about the shoulder-to-wrist axis, keeping
    // the guide wrist and finger contact frame unchanged.
    const shoulder=new T.Vector3(man?20:17.31,132.3+100*height,-1.68);
    const axis=new T.Vector3(man?17.31:15.66,116.58+100*height,man?25.79:25.22)
      .sub(shoulder).normalize();
    const v=new T.Vector3();
    for(let i=sleeve.from;i<sleeve.to;i+=3) {
      const y=V[i+1]-100*height,z=V[i+2];
      const angle=(man?.307:.321)*(1-ease(z,12,21))*(1-ease(y,129,139));
      v.fromArray(V,i).sub(shoulder).applyAxisAngle(axis,angle).add(shoulder).toArray(V,i);
      v.fromArray(N,i).applyAxisAngle(axis,angle).toArray(N,i);
    }
  }
  // Back panel plus raised hem, quilting, seams and belt. Keep this
  // shortlist in bind space so no spatial query is needed during a pose.
  for(let i=coat.from;i<coat.to;i+=3)if(V[i+2]<-8&&V[i+1]>89)back.push(i);

  const X=new T.Vector3(),Y=X.clone(),Z=X.clone(),p=X.clone(),q=X.clone();
  const pivot=X.clone(),origin=X.clone(),motion=new T.Matrix4(),turn=new T.Euler();
  // Shoulder datum on the actual 56-column coat, before any torso bend.
  const frame=new T.Matrix4();
  const at=coat.vert+34*56;
  origin.fromArray(V,3*(at+14)).add(q.fromArray(V,3*(at+42))).multiplyScalar(.005);
  let hip=coat.vert;
  while(hip<at&&V[3*hip+1]<101+100*height)hip+=56;
  const delay=.47+.053*(spec.id%6);
  return ({walk,cycle,progress,nod})=>{
    const step=cycle*PI*2;
    // A loose load trails the shoulders, rises a little after heel strike
    // and gives a smaller, damped response as the visitor comes to rest.
    // Analytic response keeps a seek identical to a continuously played pose.
    const moving=walk*walk*(3-2*walk);
    const t=progress*spec.studioTiming.pause;
    const settle=sin(11*t)*exp(-4*t)*ease(t,0,.103)*(1-ease(t,.44,1.24));
    const swing=moving*sin(step-.36-delay)+.19*settle;
    // The gallery torso dips at each footfall (two per stride). Let the
    // load reach its low point just after contact, then follow the rise.
    const bounce=-moving*cos(2*step-delay)+.66*settle;
    const D=position.array,J=normal.array;
    pivot.fromBufferAttribute(position,at+14);
    q.fromBufferAttribute(position,at+42);
    X.subVectors(pivot,q).normalize();
    pivot.lerp(q,.5);
    Z.fromBufferAttribute(position,at).sub(q.fromBufferAttribute(position,at+28));
    Y.crossVectors(Z,X).normalize();
    Z.crossVectors(X,Y);
    // The waist tugs against the two lower strap joins while the chest
    // counter-rotates. The smaller back has less play in its shorter return.
    p.fromBufferAttribute(position,hip+14).sub(q.fromBufferAttribute(position,hip+42));
    const yaw=-Math.atan2(p.dot(Z),p.dot(X));
    // With both feet down the shoulder straps carry more of the load.
    // Let a small turn to inspect the art take the pack with the torso.
    const pull=(man?.13:.29)*(.78+.22*moving);
    turn.set(.045+.009*bounce,pull*yaw-.036*moving*cos(step-.22-delay),-.022*swing);
    motion.makeRotationFromEuler(turn).premultiply(frame.makeBasis(X,Y,Z));
    X.setFromMatrixColumn(motion,0);
    Y.setFromMatrixColumn(motion,1);
    Z.setFromMatrixColumn(motion,2);
    pivot.addScaledVector(X,-.0045*swing).addScaledVector(Y,.0041*bounce);
    // Match the collar's compression and the cardigan's shoulder roll.
    for(const {i,pressure,x} of collar) {
      p.fromArray(D,i).addScaledVector(Y,x*bank-pressure*ease(nod,.01,.72)).toArray(D,i);
    }
    // Against a rounded leather panel the thickest point of the coat
    // changes as the bag banks. Project it onto the new local Z axis.
    // Dimensions in metres match the outer profile of the main shell.
    let support=0;
    for(const i of back) {
      p.fromArray(D,i).sub(pivot);
      const x=abs(p.dot(X)+origin.x),y=p.dot(Y)+origin.y-height;
      const taper=.019*(x/.15)**2.8+.008*ease(1.28-y,0,.141);
      const corner=max(0,x-.133,.977-y,y-1.345);
      support=min(support,p.dot(Z)+origin.z+.1244+taper+corner*corner*11);
    }
    motion.setPosition(pivot.addScaledVector(Z,support).sub(p.copy(origin).applyMatrix4(motion)));
    for(const i of load) {
      p.fromArray(V,i).multiplyScalar(.01).applyMatrix4(motion).toArray(D,i);
      p.fromArray(N,i).transformDirection(motion).toArray(J,i);
    }
    for(const {i,t} of web) {
      p.fromArray(V,i).multiplyScalar(.01).applyMatrix4(motion);
      q.fromArray(D,i).lerp(p,t).toArray(D,i);
      p.fromArray(N,i).transformDirection(motion);
      q.fromArray(J,i).lerp(p,t).normalize().toArray(J,i);
    }
  };
}
