// Bind-space fits for the two tool sizes. Angles are shaft azimuth in
// radians. Arch and axial travel are in millimetres.
export function campusGripPass(id,width){
  if(id==='wine-glass-stem'){
    // Index and thumb meet on opposite sides of the stem. Retain
    // length in the proximal arch rather than winding around the glass.
    return {
      drop:width>1?6.2:2,under:2.75,pad:.329,thumb:.19,
      angle:[.98,1.45,1.72,1.41],thumbSweep:-1.65,
      arch:[31.1,30.1,25.5,20.2].map(h=>h*(width>1?1.14:1)),
      travel:[4,1,-3,-5]
    };
  }
  if(id==='spoon-stir')return {
    drop:0,under:1.27,pad:.259,thumb:.139,
    angle:[1.57,3.08,2.96,2.45],thumbSweep:-.63,
    arch:[9,0,0,0],travel:[32,0,0,0],guide:true
  };
  throw Error('Unknown campus contact '+id);
}
