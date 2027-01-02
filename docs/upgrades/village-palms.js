// Join the four finger roots to the palm on the high-detail Village skin.
// The original loft caps the palm and each digit separately. Reuse the
// same vertex IDs to keep the existing skin and expression morphs aligned.
export function joinPalm(geo,side,origin,palm,roots,thumbLoops,loaded) {
  const {position:p,skinWeight:weight,skinIndex:bone}=geo.attributes;
  const {s,hand,fingers}=side;
  const ring=palm[0].length;
  if(palm.some(loop=>loop.length!==27)||[...roots,...thumbLoops].some(loop=>loop.length!==12))
    throw Error('Village hand topology changed');
  // Cut a socket in the radial surface. Follow the rim from the wrist
  // to the index knuckle, returning through the heel of the hand.
  const at=(u,row)=>palm[row][(u-4*s+ring)%ring];
  const rim=[],hole=new Set();
  for(let u=-3;u<=3;u++)for(let j=4;j<=8;j++)hole.add(at(u,j));
  for(let j=0;j<10;j++) {
    const u=Math.min(3,j,10-j);
    const row=Math.max(4,Math.min(8,11-j));
    rim[j]=at(u,row);
    rim[10+j]=at(-u,12-row);
  }
  // Rotate the insertion toward the palm, mirrored by handedness.
  // This keeps the web clear when the thumb opposes a stem or handle.
  if(s>0)rim.push(...rim.splice(0,4));
  else rim.unshift(...rim.splice(-4));
  const cap=new Set([...palm[0],...roots.flat()]);
  const faces=[],tri=geo.index.array;
  for(let j=0;j<tri.length;j+=3) {
    const a=tri[j],b=tri[j+1],c=tri[j+2];
    if(hole.has(a)&&hole.has(b)&&hole.has(c))continue;
    if(!cap.has(a)||!cap.has(b)||!cap.has(c))faces.push(a,b,c);
  }
  // Triangulate between rings of different sizes in angular order.
  function join(base,top) {
    let i=0,j=0;
    while(i<base.length||j<top.length){
      const a=base[i%base.length],b=top[j%top.length];
      if((i+.5)*top.length<(j+.5)*base.length)faces.push(a,base[++i%base.length],b);
      else faces.push(b,a,top[++j%top.length]);
    }
  }
  const thumb=roots[4];
  join(thumb,rim);
  // A low arch carries the heel into the proximal thumb. Keeping this
  // in the body palette lets the web move with the same skin shader.
  for(let j=0;j<12;j++) {
    const anchor=rim[Math.round(j*rim.length/12)%rim.length];
    const end=thumbLoops[3][j];
    for(let k=0;k<3;k++) {
      const v=thumbLoops[k][j];
      const t=(k+1)*.25;
      const arch=.015*t*(1-t);
      p.setXYZ(v,p.getX(anchor)*(1-t)+p.getX(end)*t-s*arch,
        p.getY(anchor)*(1-t)+p.getY(end)*t,p.getZ(anchor)*(1-t)+p.getZ(end)*t+arch);
      bone.setXYZW(v,fingers[4][1],hand,0,0);
      weight.setXYZW(v,t,1-t,0,0);
    }
  }

  // Close each web between the sides of two fingers. The outside
  // edges of those webs now form part of the knuckle contour.
  const edge=[];
  for(let d=0;d<4;d++) {
    const left=roots[d],right=d<3 && roots[d+1];
    edge.push(...left.slice(d?2:0,right?5:11));
    if(right)for(let k=0;k<4;k++){
      const a=left[k+4],b=left[k+5],c=right[(14-k)%12],e=right[(13-k)%12];
      faces.push(a,b,c,c,b,e);
    }
  }
  for(let d=2;d>=0;d--)edge.push(...roots[d].slice(8,d?11:12));

  // Bring the last four palm loops up behind the knuckles. A fuller
  // arch covers the metacarpals and falls away toward the little finger.
  for(let j=0;j<ring;j++){
    const a=j*2*Math.PI/ring;
    const sn=Math.sin(a),cs=Math.cos(a),back=s*sn>0;
    // Ease the heel on the little-finger side into the outer knuckle.
    const taper=Math.max(0,-cs)**2;
    for(const [k,delta] of [[4,.006],[5,.003],[6,.0008]]) {
      const v=palm[k][j];
      p.setZ(v,p.getZ(v)+delta*taper);
    }
    const z=.007+.043*cs;
    const digit=Math.max(0,Math.min(3,Math.round((.04-z)/.023)));
    const crest=Math.cos((z-.04)*Math.PI*2/.023);
    const start=palm[4][j];
    const x=.013*Math.sign(sn)*Math.abs(sn)**.58*(1+.12*crest);
    const y=.079-(loaded?.004:.012)*(digit/3)**2-.0017*(1-crest)+(back?-.001:.001);
    for(let k=0;k<4;k++){
      const v=palm[k][j],mix=1-k/4;
      p.setXYZ(v,p.getX(start)*(1-mix)+(origin.x+x)*mix,
        p.getY(start)*(1-mix)+(origin.y-y)*mix, p.getZ(start)*(1-mix)+(origin.z+z)*mix);
      bone.setXYZW(v,hand,fingers[digit][0],0,0);
      const bend=.16*mix;
      weight.setXYZW(v,1-bend,bend,0,0);
    }
  }

  join(edge,palm[0]);
  geo.setIndex(faces);
}
