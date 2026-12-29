// grasp() registers the palm to the handle frame, including the mallet's
// horizontal rotation. Keep the opposing pads on that same moving axis.
export function toolGrip(actor) {
  const anchor=actor.position.clone();
  const driver=actor.getObjectByName('Hoop driver');
  if(!driver && !actor.getObjectByName('Mixing rod') && !actor.getObjectByName('Probe')) return null;

  return (hand,sign,f,p,pad,pulse)=>{
    const mallet=sign<0;
    const {shaftRadius:shaft,gripOffset,shaftFrame}=hand.userData;
    anchor.set(0,-.019*hand.scale.y,0).applyQuaternion(hand.quaternion).add(hand.position);
    const thumb=f===4;
    const thickness=pad/hand.scale.y;
    const height=thumb ? .021 : (f-1.5)*.017;
    const curl=thumb ? -1 : 1;

    // Arc length determines how far this finger reaches around the shaft.
    // Re-seat along the tangent as pressure shifts, never through the tool.
    const contact=shaft+thickness;
    const turn=(thumb ? .019 : f===0 ? .014 : f===2 ? .021 : .018)/contact;
    const angle=[1.31,1.46,1.53,1.4,1.52][f]+.047*pulse;
    // A straight phalanx lies along a chord. Allow for the part of the
    // curved handle that rises above it, especially on the middle finger.
    const sag=contact*(1-Math.cos(turn*.5));
    const clearance=.00032+.88*(sag-.0013)-(thumb ? .00038 : 0);

    function wrap(i,bearing,y,extra) {
      // The mallet tapers from 19 to 15 mm along its 330 mm handle.
      const radius=(mallet ? .019-.004*(.079+y)/.33 : shaft)+extra;
      const x=sign*(radius*Math.cos(bearing)-gripOffset);
      const z=curl*radius*Math.sin(bearing);
      p[i].set(x,-z,y).multiply(hand.scale).applyQuaternion(shaftFrame).add(anchor);
    }
    wrap(2,thumb ? 1.08 : .84+.023*f, height, thickness+.004);
    wrap(6,angle,height+(thumb ? .008 : .0018),thickness-.00045+clearance);
    wrap(9,angle+turn,height-.003+.00032*pulse,thickness+.00015+clearance);
  };
}
