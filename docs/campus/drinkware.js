// The restaurant, cider tasting and hibiscus bench share a glass library.
// Measurements are in scene metres and profiles start at the tabletop.
export const liquid={
  water:0x9acbdf,juice:0xffa30d,milk:0xfff7dc,wine:0x811231,beer:0xd78a16,spirits:0xa84c0a,
  coffee:0x4a210f,tea:0xb45117,kombucha:0xe89b26,health:0xec9631,protein:0xe3d7a6,
  energy:0xf0c54f,carbonated:0xcdeb88,fermented:0xdd941e,regional:0xb91341
};
const {PI,sin,cos}=Math;

function flecks(T,group,material,count,place){
  const dots=new T.InstancedMesh(new T.SphereGeometry(1,7,5),material,count);
  const matrix=new T.Object3D();
  for(let i=0;i<count;i++){
    const [x,y,z,r,h,d,angle=0]=place(i);
    matrix.position.set(x,y,z);matrix.scale.set(r,h,d);
    matrix.rotation.y=angle;matrix.updateMatrix();dots.setMatrixAt(i,matrix.matrix);
  }
  group.add(dots);
}

export function serviceDrink(T,id,tint=liquid[id]){
  const group=new T.Group();
  const clear=new T.MeshPhongMaterial({color:0xb5dbed,opacity:.21,transparent:true,
    depthWrite:false,shininess:90,specular:0xe6fcff});
  const rim=new T.MeshPhongMaterial({color:0xdbf1f4,opacity:.61,transparent:true,
    depthWrite:false,shininess:96,specular:0xffffff});
  const porcelain=new T.MeshPhongMaterial({color:0xfff1cd,shininess:59});
  const gold=new T.MeshPhongMaterial({color:0xc2812b,shininess:57,specular:0xffed9a});
  const beer=id==='beer', espresso=id==='coffee', cup=espresso||id==='tea';
  const sample=id==='sample', wine=id==='wine'||id==='fermented'||sample;
  const whisky=id==='spirits',soda=id==='carbonated';
  const still=id==='fermented', froth=id==='protein';
  const skin=espresso?porcelain:clear;
  function piece(geometry,material,x=0,y=0,z=0){
    const part=new T.Mesh(geometry,material);
    part.position.set(x,y,z);group.add(part);return part;
  }
  function turn(profile,material){
    return piece(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),material);
  }
  function ring(r,y,mat,w=.0022){
    piece(new T.TorusGeometry(r,w,6,40),mat,0,y).rotation.x=PI*.5;
  }
  // Each outline continues up the outside of the bowl, then returns
  // down the inside. A raised edge catches the light on the meniscus.
  let foot,wall,line;
  if(wine){
    foot=[[0,0],[.067,0],[.066,.005],[.047,.009],[.018,.013],[.008,.024],[.006,.086],[.009,.097]];
    wall=[[.015,.105],[.044,.115],[.069,.135],[.081,.159],[.084,.181],[.081,.206],[.069,.249],[.064,.267]];
    line=still?5:4;
  }else if(cup){
    turn([[0,0],[.09,0],[.137,.015],[.149,.022],[.149,.026],[.099,.015],[0,.012]],porcelain);
    ring(.141,.025,gold,.0016);
    foot=[[0,.013],[.041,.013],[.045,.017],[.042,.021]];
    wall=[[.043,.028],[.06,.045],[.074,.063],[.082,.092],[.086,.124],[.087,.14],[.087,.148]];
    line=4;
    piece(new T.TorusGeometry(.039,.009,8,26),skin,-.094,.09).scale.set(.89,1,1);
  }else if(whisky){
    foot=[[0,0],[.068,0],[.069,.01],[.056,.019],[.039,.024],[.035,.033]];
    wall=[[.036,.04],[.054,.051],[.071,.078],[.073,.096],[.066,.12],[.051,.155],[.049,.191]];
    line=2;
  }else if(beer){
    foot=[[0,0],[.063,0],[.063,.01]];
    wall=[[.06,.018],[.068,.133],[.076,.199],[.082,.211],[.083,.221],[.079,.231],[.077,.242],[.078,.264]];
    line=4;
  }else{
    foot=[[0,0],[.058,0],[.06,.008]];
    wall=[[.06,.019],[.063,.068],[.068,.15],[.069,.185],[.07,.213],[.07,.221]];
    line=3;
  }
  const [mouth,top]=wall.at(-1),[radius,y]=wall[line],r=radius-.004;
  const thickness=espresso?.006:.003;
  turn([...foot,...wall,...wall.slice().reverse().map(([w,h])=>[w-thickness,h]),[0,wall[0][1]]],skin);
  ring(mouth-thickness/2,top,espresso?gold:rim);
  // Thin, softly tapered window reflections follow the bowl. Keep the
  // centre clear to compare the colour and depth of the actual pour.
  if(!espresso){
    const positions=[],colors=[],triangles=[];
    for(const [a,width,glow] of [[-.93,.084,.33],[-.79,.016,.51],[1.09,.108,.26],[2.28,.084,.26],[3.96,.054,.36]]){
      wall.forEach(([w,h],i)=>{
        const f=i/(wall.length-1),n=positions.length/3;
        for(const side of [-1,1]){
          const angle=a+side*width*(.27+.73*sin(PI*f));
          positions.push((w+.0005)*sin(angle),h,(w+.0005)*cos(angle));
          colors.push(.82,.94,1,glow*sin(PI*f));
        }
        if(i)triangles.push(n-2,n-1,n,n,n-1,n+1);
      });
    }
    const highlights=new T.BufferGeometry();
    highlights.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    highlights.setAttribute('color',new T.Float32BufferAttribute(colors,4));
    highlights.setIndex(triangles);
    piece(highlights,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  }
  if(wine||whisky)ring(.066,.004,rim,.0015);
  const inside=wall.slice(0,line+1).map(([w,h])=>[w-thickness-.0006,h]);
  const color=new T.Color(tint);
  const shade=new T.MeshPhongMaterial({vertexColors:true,shininess:69,specular:0x887562});
  if(id==='water')Object.assign(shade,{opacity:.38,transparent:true,depthWrite:false});
  const fill=turn([[0,wall[0][1]],...inside,[r*.92,y-.0014],[0,y-.0014]],shade);
  const colors=[],vertices=fill.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const f=(vertices.getY(i)-wall[0][1])/(y-wall[0][1]);
    const t=color.clone().multiplyScalar(.66+.35*f);
    if(f>.95)t.lerp(new T.Color(0xffdfa2),.07);
    colors.push(t.r,t.g,t.b);
  }
  fill.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(beer||espresso||froth){
    const foam=new T.MeshLambertMaterial({color:espresso?0xb46a32:0xffe5b0});
    const h=y+(beer?.034:.005),edge=beer?.073:r;
    turn([[0,y],[r,y],[edge,h-.002],[edge*.9,h+.002],[0,h]],foam);
    flecks(T,group,new T.MeshLambertMaterial({color:espresso?0xe8b25e:0xfff3d3}),beer?115:70,i=>{
      const a=i*2.399,d=edge*.936*Math.sqrt((i+.4)/(beer?115:70)),s=(.003+.0018*sin(i*19))*(beer?1.56:.77);
      return [d*sin(a),h+.001,d*cos(a),s,s*(beer?.65:.19),s*.86];
    });
  }
  if(beer||soda||id==='kombucha'||id==='juice'){
    const pulp=id==='juice';
    const light=new T.MeshPhongMaterial({color:pulp?0xffd759:0xffedab,shininess:72});
    flecks(T,group,light,54,i=>{
      const t=(i*19%59)/59+.014,u=wall[0][1]+(y-wall[0][1])*t;
      const j=wall.findIndex(p=>p[1]>=u),[a,m]=wall[j-1],[b,n]=wall[j];
      const radius=a+(b-a)*(u-m)/(n-m)-.0039,angle=2.398*i;
      const s=.00155+.00076*sin(17*i);
      return [sin(angle)*radius,u,cos(angle)*radius,pulp?s*2.7:s,s,s,angle];
    });
  }
  if(soda||id==='health'){
    const fruit=new T.Group();
    group.add(fruit);
    fruit.position.set(.065,top+.008,0);
    fruit.rotation.set(.18,-.46,-.28);
    const peel=new T.MeshLambertMaterial({color:soda?0x69962f:0xf27314});
    const rind=new T.Mesh(new T.CylinderGeometry(.042,.042,.009,32),peel);
    rind.rotation.x=PI/2;fruit.add(rind);
    const pith=new T.Mesh(new T.CylinderGeometry(.0395,.0395,.01,32),porcelain);
    pith.rotation.x=PI/2;fruit.add(pith);
    // A gap between each of the ten wedges exposes the pale membrane.
    const wedges=new T.RingGeometry(.004,.036,100,1);
    wedges.setIndex(Array.from(wedges.index.array).filter((_,i)=>Math.floor(i/6)%10!==0));
    const juicy=new T.MeshLambertMaterial({color:soda?0xc6df63:0xffad19,side:T.DoubleSide});
    for(const sign of [-1,1]){
      const flesh=new T.Mesh(wedges,juicy);
      flesh.position.z=sign*.0056;fruit.add(flesh);
    }
  }
  if(id==='regional'){
    const ice=new T.MeshPhongMaterial({color:0xffd9db,shininess:72,opacity:.57,transparent:true,depthWrite:false});
    for(let i=0;i<3;i++){
      const a=i*2.094;
      piece(new T.BoxGeometry(.047,.031,.042),ice,.029*cos(a),y+.009,.03*sin(a)).rotation.set(.17,a,.25);
    }
  }
  return group;
}
