// Standalone preview binding for an approved named-morph rig.
// The production cast keeps its existing controllers.
export function bindFace(root, clip, aliases={}) {
  const {fps, duration, frames}=clip;
  if (!(fps===60 && duration===8 && Array.isArray(frames) && frames.length===481))
    throw Error('Expected an eight-second face rehearsal at 60 Hz');
  const channels=Object.keys(frames[0]);
  if (!channels.includes('jawOpen') || !channels.includes('eyeBlinkLeft'))
    throw Error('Not a face clip');
  for (const frame of frames) {
    if (Object.keys(frame).length!==channels.length || channels.some(key=>
      !Number.isFinite(frame[key]) || frame[key]<0 || frame[key]>1)) throw Error('Malformed frame');
  }
  const wanted=channels.filter(key=>frames.some(f=>f[key]>0));
  const names=wanted.map(key=>aliases[key]??key);
  if (new Set(names).size!==wanted.length) throw Error('Aliased control collision');
  const bindings=[],found=new Set();
  root.traverse(n=>{
    if(!n.morphTargetDictionary || !n.morphTargetInfluences)return;
    for(const [i,key] of wanted.entries()){
      const index=n.morphTargetDictionary[names[i]];
      if(index===undefined)continue;
      const weights=n.morphTargetInfluences, rest=weights[index];
      if(!Number.isInteger(index)||!Number.isFinite(rest)||rest<0||rest>1)
        throw Error('Invalid rig control '+key);
      found.add(key);
      bindings.push({weights,index,key,rest});
    }
  });
  const missing=wanted.filter(key=>!found.has(key));
  if(missing.length)throw Error('Unmapped controls: '+missing.join(', '));
  return {
    seek(seconds) {
      if(!Number.isFinite(seconds))throw Error('Invalid clock');
      const cursor=((seconds%duration+duration)%duration)*fps;
      const k=Math.min(frames.length-2,Math.floor(cursor)), fraction=cursor-k;
      for(const {weights,index,key,rest} of bindings){
        const value=frames[k][key]*(1-fraction)+frames[k+1][key]*fraction;
        weights[index]=rest+(1-rest)*value;
      }
    },
    restore(){for(const {weights,index,rest} of bindings)weights[index]=rest;}
  };
}
