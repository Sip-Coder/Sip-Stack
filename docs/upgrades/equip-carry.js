import * as T from 'three';

const gripX=.23, gripZ=.026, gripRadius=.0128;
const steel=0xaebcc1, brass=0xe1b473, leather=0x613622;
const {sin,cos,PI}=Math;

// Accumulate the pieces once in load space. The packed bone then carries
// every material, including the contact surfaces, without per-frame copies.
function part(load,name,roughness,metalness=0) {
  const vertices=[],normals=[],colors=[],triangles=[];
  const add=(shape,ink,x,y,z)=>{
    const start=vertices.length/3;
    const c=new T.Color(ink);
    const {position,normal}=shape.attributes;
    for (let i=0;i<position.count;i++) {
      vertices.push(x+position.getX(i),y+position.getY(i),z+position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(c.r,c.g,c.b);
    }
    for (const i of shape.index.array) triangles.push(start+i);
    shape.dispose();
  };
  const box=(color,w,h,d,...at)=>add(new T.BoxGeometry(w,h,d),color,...at);
  const disk=(color,r,h,...at)=>add(new T.CylinderGeometry(r,r,h,24),color,...at);
  const lathe=(color,points,x,y,z)=>add(new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),28),color,x,y,z);
  const material=new T.MeshStandardMaterial({roughness,metalness,vertexColors:true});
  function finish(){
    if (!vertices.length) { material.dispose(); return; }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(triangles);
    const mesh=new T.Mesh(g,material);
    mesh.name=name;
    load.add(mesh);
    return mesh;
  }
  return {add,box,disk,lathe,material,finish};
}

function grain(material) {
  material.customProgramCacheKey=()=> 'equip-ash-v1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nboard=position*1000.;');
    shader.fragmentShader='varying vec3 board;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float run=board.x+.81*board.z;
      float ring=board.y+.6*sin(run*.062)+1.3*sin(run*.028+.1*board.y);
      float knot=length(vec2((run-33.)*.41,board.y-64.));
      ring+=3.2*exp(-.006*knot*knot);
      float coarse=sin(.66*ring+.75*cos(ring*.56));
      float fine=sin(2.7*ring+sin(run*.19+ring))*(1.-smoothstep(.4,1.6,fwidth(ring)));
      diffuseColor.rgb*=1.+.084*coarse+.16*fine-.16*exp(-.026*knot*knot);
    `);
  };
}

function frame(load,tray,stripe) {
  const boards=part(load,'Slatted wood',.71), rails=part(load,'Load hardware',.37,.48);
  const grips=part(load,'Upright grips',.63);
  const shell=tray?rails:boards;
  const body=tray?steel:0x985d38;
  if (!tray) grain(boards.material);
  shell.box(body,.394,.02,.243,0,-.04,0);
  for(const s of [-1,1]) {
    shell.box(body,.017,.058,.241,s*.185,-.009,0);
    shell.box(stripe,.37,.027,.013,0,-.021,s*.115);
    if (!tray) {
      for(const z of [-.101,.101]) boards.box(0x855331,.027,.135,.024,s*.175,.029,z);
      for(const y of [.019,.068]) {
        boards.box(y>.04?0xaf7951:body,.37,.039,.012,0,y,s*.115);
        for(const x of [-.174,.174]) {
          // Recessed fasteners on both faces of each board.
          rails.add(new T.CylinderGeometry(.004,.004,.002,12).rotateX(PI/2),brass,x,y,s*.121);
        }
      }
      boards.box(body,.017,.035,.24,s*.185,.070,0);
    }
    // The authored hand was closed through the solid wall. Two brackets
    // put a vertical handle outside it with space for opposing fingertips.
    rails.box(steel,.006,.104,.034,s*.196,.016,gripZ);
    for(const y of [-.032,.064]) {
      rails.box(steel,.045,.009,.024,s*.211,y,gripZ);
      rails.disk(tray?steel:brass,.014,.01,s*gripX,y,gripZ);
    }
    grips.disk(tray?0x20474b:leather,gripRadius,.086,s*gripX,.016,gripZ);
  }
  boards.finish();
  rails.finish();
  grips.finish();
}

// Keep the tones and proportions of the original delivery. Seat each
// bottle on the floor and put the label and cap on the outside of the glass.
function vessels(load,tint,accent,can,short) {
  const glass=part(load,can?'Cans':'Bottles',can?.37:.235,can?.58:.06);
  const foil=part(load,'Caps and rims',.34,.48), paper=part(load,'Labels',.69);
  for (const x of [-.109,0,.109]) {
    if(can) {
      const y=short?.147:.19;
      glass.lathe(tint,[[0,-.03],[.031,-.03],[.036,-.021],[.036,y-.012],[.032,y-.005],[.032,y]],x,0,0);
      foil.disk(steel,.033,.004,x,y,0);
      foil.add(new T.TorusGeometry(.031,.0016,6,28).rotateX(PI/2),steel,x,y+.002,0);
      foil.add(new T.TorusGeometry(.006,.0016,6,18).scale(1,1.6,1).rotateX(PI/2),0x697982,x,y+.004,.003);
      for (const v of [0,PI]) {
        const band=new T.CylinderGeometry(.0363,.0363,y-.028,8,1,true,v-.33,.66);
        paper.add(band,accent,x,y*.5-.005,0);
      }
    } else {
      glass.lathe(tint,[[0,-.03],[.025,-.03],[.031,-.027],[.032,-.022],[.032,.092],[.031,.101],
        [.028,.11],[.018,.122],[.014,.13],[.013,.175],[.015,.178]],x,0,0);
      paper.disk(0xe8dbc0,.0326,.086,x,.037,0);
      for (const y of [0,.074]) paper.disk(accent,.0328,.003,x,y,0);
      for (const s of [-1,1]) {
        foil.add(new T.CylinderGeometry(.012,.012,.002,20).rotateX(PI/2),accent,x,.039,s*.0325);
        paper.box(tint,.022,.002,.001,x,.017,s*.0324);
      }
      foil.disk(accent,.015,.021,x,.1855,0);
      foil.disk(brass,.0158,.003,x,.179,0);
    }
  }
  glass.finish(); foil.finish(); paper.finish();
}

function harvest(load,line) {
  const crop=part(load,'Harvest',.64);
  if(['Brewery','Distillery','Protein'].includes(line)) {
    for (const x of [-.084,.084]) {
      const bag=new T.LatheGeometry([[0,-.03],[.06,-.03],[.077,-.017],[.081,.056],[.073,.088],
        [.039,.115],[.029,.123],[.052,.151],[.045,.152],[.024,.131],[0,.126]].map(p=>new T.Vector2(...p)),40);
      const pos=bag.attributes.position;
      for(let i=0;i<pos.count;i++) {
        const u=pos.getX(i),v=pos.getZ(i),h=pos.getY(i),a=Math.atan2(u,v);
        const gather=T.MathUtils.smoothstep(h,.04,.16);
        const fold=1+gather*(.079*sin(11*a+x*20)+.056*sin(7*a+h*30));
        pos.setXYZ(i,u*fold,h+.004*gather*cos(a*5),v*fold);
      }
      bag.computeVertexNormals();
      crop.add(bag,0xbe985f,x,0,0);
      for(let j=0;j<3;j++) crop.add(new T.TorusGeometry(.033,.0024,6,32).rotateX(PI/2),leather,x,.119+j*.004,0);
    }
  } else {
    const leaves=line==='Tea' || line==='Health';
    const small=line==='Coffee'||line==='Winery';
    const palette=leaves?[0x48743b,0x5d8837,0x77964a]:line==='Coffee'?[0x9b3231,0xc34527,0x749138]:
      line==='Juice'?[0xbd4526,0x819a46,0xe6a337]:[0x594469,0x796080,0x869a4b];
    // Staggered layers keep small fruit supported by the fruit underneath.
    const r=leaves?.019:small?.016:.036;
    for(let j=0;j<(small?5:leaves?4:2);j++) {
      const nx=Math.floor(.33/(2*r))-j%2, nz=Math.floor(.199/(2*r))-j%2;
      for(let a=0;a<nx;a++) for(let b=0;b<nz;b++){
        const k=a+11*b+67*j;
        const tone=Math.abs(Math.floor(1397*sin(46.89*k+4.2)));
        const x=(2*a+1-nx)*r, y=-.03+r+j*r*1.41, z=(2*b+1-nz)*r;
        const item=new T.SphereGeometry(r,small?8:12,small?6:8);
        if(leaves) item.scale(.57,.22,1.87).rotateX(-.57).rotateY(2.49*k);
        else if(!small) item.scale(1,.97,1);
        const shade=new T.Color(palette[tone%3]).multiplyScalar(.82+.38*sin(k*7.22)**2);
        crop.add(item,shade,x,y,z);
      }
    }
  }
  crop.finish();
}

export function cargo(actor,row,load) {
  const tray=actor.userData.action==='Carry a tray';
  const {index,attributes:{color,skinIndex}}=actor.geometry;
  const joint=actor.skeleton.bones.length-1;
  const first=skinIndex.array.findIndex((j,i)=>i%4===0 && j===joint)/4;
  const contents=first+(tray?120:360);
  const tint=i=>new T.Color().fromBufferAttribute(color,i);
  if(first<0 || skinIndex.getX(contents)!==joint) throw Error('Unknown load');
  for(let i=0;i<index.count;i+=3) if(skinIndex.getX(index.getX(i))===joint) {
    index.setX(i+1,index.getX(i));
    index.setX(i+2,index.getX(i));
  }
  const [line,station]=row.location.split(' · ');
  frame(load,tray,tint(first+48));
  if (tray || station==='Packing') {
    const can=line==='Energy' || line==='Carbonated';
    vessels(load,tint(contents),tint(contents+48),can,line==='Carbonated');
  } else harvest(load,line);
}

// Fit the phalanges around the actual posts in load space. The pad
// centres run on a slightly larger radius to clear each chord mid-span.
export function wrapHandle(load,sign,f,p,pulse) {
  const point=(i,x,y,z)=>p[i].set((gripX+x)*sign,y,gripZ+z)
    .multiply(load.scale).applyQuaternion(load.quaternion).add(load.position);
  if (f===4) {
    point(2,.021,.039,-.041);
    point(6,.005,.047,-.0245);
    point(9,-.014,.042+.0008*pulse,-.018);
    return;
  }
  const y=.012+(f-1.5)*.017;
  const ring=(i,t,r,dy)=>point(i,r*cos(t),y+dy,r*sin(t));
  const start=.756+.033*f;
  const reach=f===0?.83:f===3?.944:1.002;
  const radius=[.022,.0239,.0239,.02363][f];
  ring(2,start,radius,0);
  ring(6,start+reach,radius,.00045*pulse);
  ring(9,start+1.72*reach+.034*pulse,.0217,.0012*pulse);
}
