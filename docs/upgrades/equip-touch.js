import * as T from 'three';

// Distance to the working face, in the moving prop's own coordinates.
// A bottle can be released or a hand can change tools without a timer
// switching pressure on and off. Do not tint a free hand by default.
const smooth=T.MathUtils.smoothstep;
const point=new T.Vector3();
const cylinder=(x,y,z,r,low,high)=>Math.max(Math.sqrt(x*x+z*z)-r,low-y,y-high);
function frame(part,measure) {
  const q=new T.Quaternion();
  return {
    pose:()=>q.copy(part.quaternion).invert(),
    distance(v) {
      point.copy(v).sub(part.position).applyQuaternion(q).divide(part.scale);
      return measure(point.x,point.y,point.z);
    }
  };
}

function contact(actor,sign) {
  const {action}=actor.userData,{bones}=actor.skeleton;
  const right=sign>0;
  if(action.startsWith('Carry'))return frame(bones.at(-1),
    (x,y,z)=>cylinder(x-sign*.23,y,z-.026,.0128,-.027,.059));
  if(action==='Inspect a sample') {
    const driver=actor.getObjectByName('Hoop driver');
    if(driver) return right ? frame(driver,(x,y,z)=>cylinder(x,y,z,.021,.048,.148)) :
      frame(actor.getObjectByName('Cooper’s mallet'),(x,y,z)=>cylinder(-y,x+.204,z,.019-.004*(x+.283)/.33,-.05,.05));
    const tool=right && (actor.getObjectByName('Probe') || actor.getObjectByName('Mixing rod'));
    if(tool)return frame(tool,(x,y,z)=>cylinder(x,y,z,.017,.0855,.1945));
    const cup=bones[0];
    if(cup.getObjectByName('Ceramic handle') && !right)
      return frame(cup,(x,y,z)=>Math.min(cylinder(x+.079,y,z,.007,-.032,.032),
        cylinder(z,-x,Math.abs(y)-.04,.007,.039,.071)));
    const profile=(cup.getObjectByName('Glazed cup') || cup.getObjectByName('Sample beaker')).geometry.parameters.points;
    const [, ,foot,,bottom,middle,rim]=profile;
    return frame(cup,(x,y,z)=>{
      const r=y<-.042?foot.x:y<-.033?foot.x+(bottom.x-foot.x)*(y+.042)/.009:
        y<.003?bottom.x+(middle.x-bottom.x)*(y+.033)/.036:middle.x+(rim.x-middle.x)*(y-.003)/.041;
      return cylinder(x,y,z,r,-.049,.046);
    });
  }
  if(action==='Pour wine by the stem')return right ?
    frame(bones[1],(x,y,z)=>cylinder(x,y,z,.0378,.009,.185)) :
    frame(bones[2],(x,y,z)=>cylinder(x,y,z,.004,.011,.089));
  if(action==='Pour a tasting flight') {
    // The shoulder of the square bottle has a larger radius at the
    // corners. Match the sampled glass slopes under the little finger.
    if(right)return frame(bones[1],(x,y,z)=>{
      const theta=Math.atan2(x,z);
      return cylinder(x,y,z,.042+.0065*Math.sin(2*theta)**2,.009,.143);
    });
    return frame(bones[2],(x,y,z)=>{
      const r=y<.033?.018+(y-.024):y<.047?.027+.005*(y-.033)/.014:
        y<.069?.032-.001*(y-.047)/.022:y<.101?.031-.008*(y-.069)/.032:.023;
      return cylinder(x,y,z,r,.024,.121);
    });
  }
  const coffee=action==='Steam milk and pour latte art';
  if(coffee||action==='Decant and serve gongfu tea'){
    const handle=coffee ? right?-.079:.084 : right?.083:-.097;
    const cup=frame(bones[coffee ? right?1:0 : right?6:2],(x,y,z)=>
      cylinder(x-handle,y,z,.007,.025,coffee ? right?.065:.073 : .082));
    if(coffee && right){
      const wheel=frame(bones[45],(x,y,z)=>cylinder(x,z,y,.049,-.034,.03));
      return {pose(){cup.pose();wheel.pose();},distance:v=>Math.min(cup.distance(v),wheel.distance(v))};
    }
    return cup;
  }
  return null;
}

export function padStudy(actor,sign) {
  const object=contact(actor,sign);
  if(!object)return null;
  return {
    pose:object.pose,
    distance:object.distance,
    load:position=>1-smooth(object.distance(position),.0001,.0068)
  };
}
