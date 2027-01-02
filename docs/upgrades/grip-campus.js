// Adapted from #210. Preserve the current welded topology and pressure
// solver. The library supplies the bend distribution in the tool frame.
import {gripPose} from './grip-poses.js';

export function campusGripPass(id,width){
  const pose=gripPose(id);
  const joints=Object.values(pose.fingers);
  if(id==='wine-glass-stem'){
    // Lead with index and thumb. Ease the supporting fingers around the
    // stem while retaining the independent distal contacts of both hands.
    return {
      drop:width>1?6.2:2,under:2.75,pad:.329,thumb:.19,
      angle:joints.map(({pip},i)=>[3.033,2.985,2.867,2.331][i]+.001*(pip-45)),
      arch:[15.3,17.45,16.1,13.4].map(h=>h*(width>1?1.14:1))
    };
  }
  if(id==='spoon-stir')return {
    drop:0,under:1.27,pad:.259,thumb:.139,
    angle:joints.map(({pip},i)=>[2.95,3.08,2.9,2.42][i]+.002*(pip-78)),
    arch:[0,0,0,0]
  };
  throw Error('Unknown campus contact '+id);
}
