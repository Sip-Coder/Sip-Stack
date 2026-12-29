const {exp,abs}=Math;
const bell=x=>exp(-x*x);
const limit=x=>Math.max(0,Math.min(1,x));
const ease=x=>limit(x)**2*(3-2*limit(x));

// Preserve all coarse points, their joint influences and their expression
// deltas. Bisect edges near the nose in pairs of adjacent triangles so
// the fine surface never has a T junction against the coarser cheek.
function subdivide(faces,p,attributes,pass) {
  const n=p.length/3,edges=new Map(),result=[];
  function edge(a,b) {
    const x=abs(p[3*a]+p[3*b])*500;
    const y=(p[3*a+1]+p[3*b+1])*500,z=(p[3*a+2]+p[3*b+2])*500;
    if(z<85 || x>25 || y<80 || y>126) return -1;
    if(pass===1 && (y>113 || x>21 || y<85))return -1;
    if(pass===2 && (x<3 || x>18 || y>100 || y<86))return -1;
    const key=Math.min(a,b)*n+Math.max(a,b);
    if(edges.has(key))return edges.get(key);
    const id=p.length/3;
    for(const array of attributes) {
      const stride=array.length/id;
      for(let j=0;j<stride;j++)array.push(.5*(array[a*stride+j]+array[b*stride+j]));
    }
    edges.set(key,id);
    return id;
  }
  for(let i=0;i<faces.length;i+=3) {
    const a=faces[i],b=faces[i+1],c=faces[i+2];
    const ab=edge(a,b),bc=edge(b,c),ca=edge(c,a);
    if(ab>=0 && bc>=0 && ca>=0)result.push(a,ab,ca,ab,b,bc,bc,c,ca,ab,bc,ca);
    else if(ab<0 && bc<0 && ca<0)result.push(a,b,c);
    else if(ab<0 && bc<0)result.push(c,ca,b,ca,a,b);
    else if(bc<0 && ca<0)result.push(a,ab,c,ab,b,c);
    else if(ca<0 && ab<0)result.push(b,bc,a,bc,c,a);
    else if(ab<0)result.push(c,ca,bc,ca,a,b,ca,b,bc);
    else if(bc<0)result.push(a,ab,ca,ab,b,c,ab,c,ca);
    else result.push(b,bc,ab,bc,c,a,bc,a,ab);
  }
  // Round the bridge without disturbing the transition into the cheek.
  const sum=new Float32Array(p.length),visits=new Uint8Array(p.length/3);
  for(let i=0;i<result.length;i++) {
    const a=result[i],b=result[i%3===2?i-2:i+1];
    if(p[3*a+2]<.085 || p[3*a+1]<.08 || p[3*a+1]>.126)continue;
    visits[a]++;
    for(let j=0;j<3;j++)sum[3*a+j]+=p[3*b+j];
  }
  for(let a=0;a<visits.length;a++)if(visits[a]) {
    const x=abs(p[3*a])*1000,y=p[3*a+1]*1000;
    const w=(pass===0?.37:.23)*ease((25-x)/7)*ease((y-81)/6)*ease((125-y)/10);
    for(let j=3*a;j<3*a+3;j++)p[j]+=w*(sum[j]/visits[a]-p[j]);
  }
  return result;
}

export function shapeNose(triangles,p,color,breath,skin,fields) {
  for(let pass=0;pass<3;pass++) triangles=subdivide(triangles,p,[p,color,skin,...fields],pass);
  for(let i=0;i<p.length;i+=3) {
    const x=abs(p[i])*1000,y=p[i+1]*1000,z=p[i+2]*1000;
    if(x>26 || y<78 || y>123 || z<84) {breath.push(0,0,0);continue}
    // Work in a sloping plane under the nose. Carve each naris into the
    // head itself. Its long axis follows the angle of the alar cartilage.
    const dx=x-10.1,dy=(y+z-190.65)*.707;
    const r=Math.hypot((dx-.29*dy)/4.60,(dy+.44*dx)/2.41);
    const hollow=1-ease((r-.41)/.66);
    const wing=bell((x-13.7)/4.7)*bell((y-96)/5.3);
    const rim=bell((r-1.17)/.32);
    const depth=1.26*hollow-.108*rim;
    // An occlusion channel, stored in the otherwise unused hair
    // coordinate of the portrait material, shadows the inside wall.
    skin[i/3*4+3]=Math.round(255*(1-ease((r-.47)/.8)));
    p[i+1]+=.001*depth;
    p[i+2]+=.001*(.87*wing-depth);
    const shade=(1-.8*hollow)*(1-.19*rim);
    color[i]*=shade*(1+.065*wing);
    color[i+1]*=shade*(1-.07*wing-.21*hollow);
    color[i+2]*=shade*(1-.08*wing-.24*hollow);
    const flare=bell((x-12)/6.4)*bell((y-94)/5.8);
    breath.push(.00052*Math.sign(p[i])*flare,.00017*flare,.00016*flare);
  }
  return triangles;
}
