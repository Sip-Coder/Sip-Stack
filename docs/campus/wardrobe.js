// Garments are keyed by character name so rebuilding a room or changing
// the order of a workshop never changes a returning student's wardrobe.
const Uni='Uni', Source='Source', Cask='Cask', Steep='Steep', Energy='Energy', Culture='Culture';
const gold=0xe8b35c, straw=0xf3d083, cream=0xffefd5, pearl=0xf1f3e4, linen=0xe9cfab,
  honey=0xe1a03b, clay=0xbf633f, paprika=0x9f4236, wine=0x832941, garnet=0x5b2135,
  fig=0x602e57, plum=0x462846, rose=0xe89985, violet=0x825785, mauve=0xd7b3bf,
  mint=0xa1d0b0, fern=0x537644, moss=0x41583a, pine=0x1f4e38, sea=0x167873,
  petrol=0x124951, blue=0x325d87, sky=0x9bc5d2, chambray=0x7197a6, navy=0x233852,
  indigo=0x353d67, ink=0x252936, denim=0x45596b, sand=0xc69d6d, camel=0xb77a40,
  cognac=0x99562e, bark=0x633c2c, espresso=0x412c2a, graphite=0x484851;
const stitching={Uni:gold,Source:0x88ddd2,Cask:0xf2bb76,Steep:0xcbe07f,Energy:0x98d5f4,Culture:0xf2a69d};

// 0 linen, 1 pinstripe, 2 gingham, 3 plaid, 4 herringbone, 5 botanical.
const outfit=(guild,shirt,pants,apron,pattern,extra={})=>
  ({guild,shirt,pants,apron,pattern,thread:stitching[guild],leather:apron===garnet?espresso:cognac,...extra});
// The six student cuts have different hems, fastenings, pockets, footwear
// and collars. These stay on the gallery rig to preserve its reading hand.
const coat=(guild,style,shirt,pants,scarf,pattern,extra={})=>
  outfit(guild,shirt,pants,null,pattern,{style,scarf,thread:scarf,shoe:style===3?pearl:espresso,...extra});
const field={hat:'straw'},cap={hat:'cap'},bare={hat:null},spectacles={glasses:true};
const clothes={
  'Welcome guide':outfit(Uni,cream,navy,sea,5,{...field,scarf:honey,neckwear:'kerchief',thread:gold}),
  'Riverside guide':outfit(Uni,sky,ink,null,1,{vest:petrol,neckwear:'bow',scarf:wine,leather:espresso}),
  'Compass guide':outfit(Uni,pearl,plum,null,4,{...spectacles,vest:fig,neckwear:'ribbon',scarf:sea,thread:straw}),
  'Stall chef':outfit(Uni,pearl,graphite,petrol,0,{thread:cream,neckwear:'kerchief',scarf:paprika}),
  'Water student':outfit(Source,sky,navy,petrol,1,{...field,thread:pearl}),
  'Terrace server':outfit(Culture,cream,ink,fig,0,{neckwear:'bow',scarf:plum}),
  'Dinner guest':coat(Culture,3,camel,navy,rose,4,{leather:bark}),
  'Field notes':coat(Uni,2,sea,sand,straw,0),
  'Brewing student':outfit(Cask,chambray,ink,cognac,3,{...cap,leather:espresso}),
  'Orchard student':outfit(Source,rose,moss,pine,2,field),
  'Health student':coat(Energy,1,indigo,denim,mint,1,spectacles),
  'On break':outfit(Culture,mint,plum,null,5,{scarf:fig,neckwear:'ribbon'}),
  'Reading a map':coat(Cask,4,wine,sand,honey,4,{pack:true}),
  'Riverside walk':coat(Uni,0,indigo,camel,honey,3,{id:10,leather:bark}),
  'Bridge walk':outfit(Source,sea,navy,null,2,{...cap,leather:camel}),
  'Coffee break':outfit(Steep,pine,sand,null,5,{neckwear:'kerchief',scarf:straw}),
  'Tea break':outfit(Steep,clay,plum,null,1,spectacles),
  'Cask walk':outfit(Cask,linen,ink,wine,1,{leather:bark}),
  'Orchard walk':outfit(Source,fern,denim,null,3,field),
  'Campus walk':coat(Uni,1,clay,navy,cream,0,{pack:true,...cap}),
  'Palm walk':outfit(Steep,mint,bark,fern,5,{thread:cream}),
  'Pond walk':coat(Steep,4,camel,pine,petrol,1,{id:24,glasses:true}),
  'Lab walk':outfit(Energy,sky,indigo,navy,0,spectacles),
  'Café walk':outfit(Culture,mauve,graphite,plum,2,{neckwear:'bow',scarf:garnet}),
  'Market walk':coat(Culture,5,honey,plum,paprika,0,{pack:true}),
  'Orchard crossing':coat(Source,2,moss,bark,straw,4,{pack:true,shoe:cognac}),
  'Dining crossing':outfit(Culture,cream,ink,garnet,1,{leather:espresso}),
  'Harvest class':outfit(Cask,honey,navy,bark,2,field),
  'Quay walk':outfit(Uni,paprika,navy,null,1,{scarf:straw,neckwear:'kerchief'}),
  'Library walk':outfit(Uni,mint,graphite,null,5,spectacles),
  'North quay':outfit(Uni,blue,ink,null,4,{scarf:gold,neckwear:'bow'}),
  'Southwest crossing':coat(Cask,3,petrol,denim,straw,4,{pack:true,shoe:bark}),
  'Southeast crossing':outfit(Culture,linen,navy,fig,5,{scarf:rose,neckwear:'ribbon'}),
  'Compass walk':coat(Uni,0,violet,ink,cream,1,{pack:true,...cap}),

  'Harvest picker':outfit(Cask,straw,denim,pine,3,field),
  'Grape sorter':outfit(Cask,sky,navy,garnet,1,cap),
  'Crush pad operator':outfit(Cask,honey,ink,bark,2,{leather:espresso}),
  'Fermentation lead':outfit(Cask,cream,espresso,wine,0,{thread:gold}),
  'Basket press operator':outfit(Cask,denim,graphite,cognac,0,{...cap,leather:espresso}),
  'Cellar hand':outfit(Cask,linen,ink,garnet,4,{...spectacles,leather:bark}),
  'Cellar analyst':outfit(Cask,pearl,navy,indigo,1,spectacles),
  'Bottling operator':outfit(Cask,mauve,graphite,garnet,0,cap),
  Mara:outfit(Source,mint,denim,pine,2,field),
  Arlo:outfit(Source,pearl,graphite,blue,1,cap),
  Sol:outfit(Source,honey,moss,petrol,5,field),
  Inez:outfit(Source,sky,navy,sea,0,{...bare,...spectacles}),
  Tomas:outfit(Cask,paprika,denim,espresso,3,field),
  Aline:outfit(Cask,linen,ink,clay,2,cap),
  Ellis:outfit(Cask,pearl,bark,wine,1,{...bare,...spectacles}),
  Luca:outfit(Cask,sky,graphite,bark,3,cap),
  Esme:outfit(Cask,cream,navy,plum,1,{...bare,neckwear:'bow',scarf:wine}),

  'Coffee picker':outfit(Steep,honey,denim,bark,3,field),
  'Green coffee grader':outfit(Steep,mint,ink,pine,1,spectacles),
  'Tea picker':outfit(Steep,pearl,moss,fern,5,field),
  'Tea brewer':outfit(Steep,linen,pine,petrol,4,bare),
  'Cellar attendant':outfit(Steep,sky,navy,moss,0,cap),
  'Produce grader':outfit(Energy,clay,navy,ink,2,field),
  'Pulse grower':outfit(Energy,pearl,denim,blue,3,cap),
  'Seed grader':outfit(Energy,chambray,navy,indigo,1,{...bare,...spectacles}),
  'Juice operator':outfit(Energy,cream,ink,blue,0,{...cap,thread:gold}),
  'Ingredient technician':outfit(Energy,pearl,denim,indigo,1,{...bare,...spectacles}),
  'Dispatch packer':outfit(Energy,sky,ink,navy,3,cap),

  'Orchard grader':outfit(Culture,rose,graphite,fig,2,cap),
  'Cider taster':outfit(Culture,linen,plum,paprika,1,{neckwear:'bow',scarf:garnet}),
  'Agua fresca maker':outfit(Culture,straw,navy,wine,5),
  'Quality analyst':outfit(Culture,mauve,ink,plum,0,spectacles),
  'Shipping clerk':outfit(Uni,chambray,ink,petrol,3,cap),
  'Receiving supervisor':outfit(Uni,cream,graphite,cognac,1,{...bare,...spectacles}),
  'Retail specialist':outfit(Culture,0xffffff,plum,null,0,{bag:false,vest:plum,vestPattern:5,neckwear:'tie',scarf:0x1a5552}),
  'Beverage steward':outfit(Culture,pearl,ink,garnet,1,{neckwear:'bow',scarf:ink,leather:espresso})
};

export function wardrobe(name,spec) {
  return {...spec,...(clothes[name]??{guild:Uni,pattern:0,thread:gold})};
}

// One accessory mesh per wearer, in the frame of the bottom collar seam.
// It uses the same fabric atlas as the body and stays independent of head yaw.
function tailoring(T,spec,tailor,material) {
  const p=[],colors=[],indices=[],tone=new T.Color();
  const {vest,scarf,neckwear,man}=spec;
  function point(x,y,z,color,light=1) {
    tone.setHex(color).multiplyScalar(light);
    colors.push(tone.r,tone.g,tone.b);
    p.push(x,y,z);
  }
  function panel(n,m,draw){
    const base=p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++) {
      draw(i/n,j/m,i,j);
      const a=base+j*(n+1)+i,b=a+n+1;
      if(i<n&&j<m)indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  function knot(x,y,z,w,h,d,color,roll=0) {
    panel(16,8,(u,v)=>{
      const a=u*2*Math.PI,b=(v-.5)*Math.PI;
      const l=w*Math.cos(b)*Math.sin(a),r=h*Math.sin(b);
      point(x+l*Math.cos(roll)-r*Math.sin(roll),y+r*Math.cos(roll)+l*Math.sin(roll),
        z+d*Math.cos(b)*Math.cos(a),color,.78+.27*v);
    });
  }
  if(vest) {
    // The V opens from the third button and the top curves over each shoulder.
    const rows=[[man?-.371:-.341,.171,.132,0],[-.297,.168,.132,0],[-.22,.173,.137,0],
      [-.154,.18,.142,0],[-.095,.19,.146,.165],[-.032,.196,.132,.37],
      [.006,.19,.114,.48],[.039,.174,.099,.56],[.057,.14,.084,.67]];
    for(const side of [-1,1])panel(40,rows.length-1,(_u,v,i,j)=>{
      const [y,w,d,opening]=rows[j];
      const distance=[0,.012,.022,.037,.094][i]??Math.PI*(i-3)/37;
      const a=opening+(Math.PI-opening)*distance/Math.PI;
      const edge=(i===1||i===2)&&j>2;
      const hem=j===0?.017*Math.abs(Math.sin(a))+.018*Math.max(0,1-a/.19):0;
      point(side*(w+(man?.026:0))*Math.sin(a),
        y-(man?.008:0)+hem,
        .006+(d+(man?.006:0))*Math.cos(a),edge?spec.thread:vest,
        edge?.84:i<4?1.28:.85+v*.18);
    });
    for(const [y,d] of [[-.296,.14],[-.23,.144],[-.164,.15]]) {
      knot(0,y,d+(man?.006:0),.009,.009,.006,gold);
    }
    // A brass fob chain drops from the second button to a welt pocket.
    const chain=t=>[.121*t,-.23-.044*Math.sin(t*Math.PI)+.013*t,
      .01+(.137+(man?.006:0))*Math.sqrt(1-(.121*t/(man?.2:.174))**2)];
    panel(32,4,(u,v)=>{
      const [x,y,z]=chain(u),angle=v*2*Math.PI;
      point(x,y+.0021*Math.sin(angle),z+.0021*Math.cos(angle),gold,.7+.5*Math.cos(angle));
    });
    knot(...chain(1),.005,.005,.005,gold);
  }
  const divide=p.length;
  let finish;
  if(spec.studioNeckwear){
    finish=spec.studioNeckwear({panel,point,positions:p});
  }else if(neckwear==='tie'){
    // Fold the white collar points around a tapered knot. The blade follows
    // the shirt front and slips under the waistcoat just above its top button.
    for(const side of [-1,1])panel(8,8,(u,v)=>{
      const t=side<0?1-u:u;
      const x=(.014+.064*t)*v+.047*(1-v);
      point(side*x,-.025+(.089-.032*t)*v,
        .126-(.046+.016*t)*v+.008*Math.sin(Math.PI*v),spec.shirt,.83+.16*t);
    });
    const blade=[[-.185,.036,.141],[-.119,.031,.141],[-.074,.026,.137],
      [-.037,.021,.131],[-.003,.017,.119],[.023,.014,.108]];
    panel(16,blade.length-1,(u,v,i,j)=>{
      const [y,w,z]=blade[j],x=2*u-1,fold=Math.exp(-18*x*x)*v*v;
      point(x*w,y,z+.006*(1-x*x)-.005*fold,scarf,1.08-.32*x*x-.4*fold);
    });
    const knotRows=[[.012,.011,.108,.006],[.017,.016,.108,.014],
      [.045,.026,.096,.019],[.054,.023,.091,.013],[.056,.019,.09,0]];
    panel(24,knotRows.length-1,(u,v,i,j)=>{
      const [y,w,z,d]=knotRows[j],a=u*2*Math.PI;
      point(w*Math.sin(a),y,z+d*Math.cos(a),scarf,.74+.39*v);
    });
  }else{
    if(neckwear==='kerchief') {
      panel(36,5,(u,v)=>{
        const a=2*Math.PI*u, f=Math.cos(a),r=.1-.012*v+.006*Math.sin(v*Math.PI);
        point(r*Math.sin(a),.053+.035*v-.038*Math.max(0,f)**4,
          .006+(r-.003)*f,scarf,.68+.34*Math.sin(v*Math.PI));
      });
    } else {
      if(man)panel(6,4,(u,v)=>{
        const w=u-.5;
        point(w*(.021+.04*v),-.016+.052*v,.12-.022*v-.009*w*w,pearl,.95);
      });
      for(const side of [-1,1])knot(.033*side,.042,.103,.039,.024,.016,scarf,side*.21);
    }
    const x=neckwear==='kerchief'?-.022:0;
    if(neckwear!=='bow')for(const side of [-1,1])panel(8,20,(u,v,i,j)=>{
      const w=u-.5;
      point(x+side*v*.026+w*(.026+.012*v),.038-v*(side<0?.117:.083)+.012*w*side*v,
        .114+.04*Math.sin(1.48*v)+side*.003+.004*Math.cos(w*2*Math.PI),
        j===17||i===0?spec.thread:scarf,.78+.2*Math.cos(w*2*Math.PI));
    });
    knot(x,.039,.119,.021,.019,.015,scarf);
    knot(x,.039,.133,.009,.009,.004,gold);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  tailor(T,geo,{positions:p,groups:[{name:'Waistcoat',from:0,to:divide},
    {name:neckwear==='tie'?'Necktie':'Silk scarf',from:divide,to:p.length}]},
    {...spec,pattern:spec.vestPattern??spec.pattern});
  const mesh=new T.Mesh(geo,material);
  if(finish)mesh.userData.drape=finish(geo);
  mesh.receiveShadow=true;
  mesh.matrixAutoUpdate=false;
  return mesh;
}

export function accessories(a,T,tailor) {
  if(!a.spec.neckwear)return;
  const anchor=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),front=new T.Vector3();
  const vertex=new T.Vector3();
  let mesh,rig,neck,n;
  return ()=>{
    if(!mesh) {
      mesh=tailoring(T,a.spec,tailor,a.body.material);
      a.obj.add(mesh);
    }
    if(rig!==a.rig){
      rig=a.rig;
      neck=rig.groups.find(g=>g.name==='Neck');
      n=rig.indices[neck.start+2]-rig.indices[neck.start];
    }
    anchor.set(0,0,0);right.set(0,0,0);front.set(0,0,0);
    for(let i=0;i<n;i++) {
      const angle=2*Math.PI*i/n;
      vertex.fromArray(rig.positions,neck.from+3*i);
      anchor.add(vertex);
      right.addScaledVector(vertex,Math.sin(angle));
      front.addScaledVector(vertex,Math.cos(angle));
    }
    anchor.multiplyScalar(1/n);
    right.normalize();
    up.crossVectors(front,right).normalize();
    front.crossVectors(right,up);
    mesh.userData.drape?.(a);
    mesh.matrix.makeBasis(right,up,front).setPosition(anchor);
    mesh.matrixWorldNeedsUpdate=true;
  };
}
