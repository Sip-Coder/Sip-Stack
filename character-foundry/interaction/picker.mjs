// Follow the rendered berries, not the authored path. Layout and stem tags
// match tools/check-upgrade-astra-picker.py. A roster or mesh change must fail.
import * as T from 'three';

function bounds(b) {
  if (b.isEmpty()) throw Error('Missing grapes');
  const center = b.getCenter(new T.Vector3()), size = b.getSize(new T.Vector3());
  return [...center.toArray(),...size.multiplyScalar(.5).toArray()];
}

export async function capture() {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.src = '/astra/index.html#people';
  await new Promise(resolve => { frame.onload=resolve; document.body.append(frame); });
  const read = k => {
    const t = k/100;
    let hand, arm;
    const vertices = frame.contentWindow.astraPose('picker',1,t,true,null,(side,a,b,c,d)=>{
      if (side>0) {
        hand = new T.Vector3().fromArray(d);
        arm = {root:Array.from(a),pole:Array.from(b),wrist:Array.from(c),upper:.316,fore:.282};
      }
    },()=>{})[0].mesh.v;
    const bytes = new Uint8Array(vertices.buffer,vertices.byteOffset,vertices.byteLength);
    const grapes = [new T.Box3(),new T.Box3()], stems = [], p = new T.Vector3();
    let wall = 1;
    for (let i=0;i<vertices.length;i+=7) {
      const j = i*4+24;
      if (bytes[j+3]===9) {
        p.fromArray(vertices,i);
        grapes[stems.length-1].expandByPoint(p);
        if (p.y<.4645) wall = Math.min(wall,.1505-Math.abs(p.x+3.17),.1535-Math.abs(p.z-20.46));
      }
      if (bytes[j+3]===4 && bytes[j]===0x82 && bytes[j+1]===0x63 && bytes[j+2]===0x28) {
        const stem = new T.Line3(new T.Vector3().fromArray(vertices,i+42),
          new T.Vector3().fromArray(vertices,i+63));
        if (Math.abs(stem.distance()-Math.hypot(.032,.076))>.00001) throw Error('Cane layout');
        stems.push(stem);
        i+=59*7;
      }
    }
    if (stems.length!==2 || !arm) throw Error('Picker layout');
    const boxes = grapes.map(bounds);
    return {t,boxes,arm,wall,stem:stems[0].closestPointToPoint(hand,true,p).distanceTo(hand),
      floor:grapes[0].min.y-.3155, count:vertices.length};
  };
  const rows = Array.from({length:531},(_,k)=>read(k));
  for (let k=530;k>=0;k--) {
    if (JSON.stringify(read(k))!==JSON.stringify(rows[k])) throw Error('Picker seek '+k);
  }
  frame.remove();
  return rows;
}
