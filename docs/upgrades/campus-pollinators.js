// Preserve the campus wing paintings. The flight model here is a close
// study, with the thorax as its pivot and -Z pointing towards the antennae.
import * as T from 'three';
import {sculpt} from '../campus/wildlife.js';
import {dispose} from '../people/models.js';

const {PI,sin,cos}=Math;
const sides=[-1,1],ink=0x28191d,pollen=0xf8b325,cream=0xffefd7;

function thorax(body,bee,mat) {
  const hull=sculpt(T);
  hull.oval(0,.01,-.081,bee?.119:.071,bee?.118:.086,.147,bee?0xab6e24:ink,0,28);
  hull.oval(0,.013,-.09,bee?.089:.048,bee?.121:.089,.122,bee?0x693f1d:0x41302c,0,28);
  if(bee) {
    // Fine hairs stand further off the shoulder than the abdomen.
    for(let j=0;j<132;j++) {
      const a=j*2.39996,f=(j+.5)/66-1,w=Math.sqrt(1-f*f);
      hull.oval(.119*w*cos(a),.01+.117*w*sin(a),-.081+.138*f,
        .004,.014,.004,j%3?pollen:0xcca063,a-PI/2,6);
    }
  } else {
    for(const s of sides)for(let i=0;i<5;i++)
      hull.oval(s*.053,.066-.007*(i%2),-.17+.039*i,.012,.011,.017,cream,0,12);
  }
  body.add(hull.finish(mat,'Thorax'));
  const sections=sculpt(T);
  for(let j=0;j<7;j++){
    const w=(bee?.112:.049)*Math.sqrt(1-((j-2.5)/4.4)**2);
    sections.oval(0,-.002*j,.047*j,w,w,.058,bee&&j%2?pollen:ink,0,24);
  }
  const tail=sections.finish(mat,'Abdomen');
  tail.position.set(0,0,.023);
  body.add(tail);
  return tail;
}

function rod(obj,name,pts,r,paint){
  const route=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const m=new T.Mesh(new T.TubeGeometry(route,14,r,7,false),paint);
  m.name=name;obj.add(m);
}

function head(body,bee,mat,dark) {
  const part=sculpt(T);
  part.oval(0,0,0,.079,.077,.081,ink,0,28);
  for(const side of sides){
    part.oval(.058*side,.009,-.023,.046,.062,.051,0x453b39,0,24);
    part.oval(.064*side,.012,-.036,.043,.056,.044,0x1d1720,0,24);
    part.oval(.077*side,.041,-.069,.008,.009,.008,cream,0,12);
    for(let j=0;j<3;j++)part.oval(.026*side,.054-.029*j,-.065,.009,.008,.01,bee?0xbe802d:cream,0,12);
  }
  const face=part.finish(mat,'Compound eyes');
  face.position.set(0,.017,-.229);
  body.add(face);
  const tip=new T.SphereGeometry(1,18,12);
  for(const s of sides){
    const x=(bee?.104:.149)*s, z=bee?-.166:-.284;
    rod(face,'Antenna',[[.021*s,.034,-.03],[.049*s,.11,-.085],[x,.086,z]],.006,dark);
    const club=new T.Mesh(tip,dark);
    club.scale.set(.012,.011,.027);club.position.set(x,.086,z);club.rotation.y=-.42*s;
    face.add(club);
  }
  if(!bee) {
    const coil=[[0,-.038,-.051]];
    for(let i=0;i<=14;i++) {
      const a=i*.51,r=.035-.0017*i;
      coil.push([0,-.088+r*cos(a),-.058-r*sin(a)]);
    }
    rod(face,'Coiled proboscis',coil,.006,dark);
  }
  return face;
}

function limb(body,s,i,bee,dark) {
  const leg=new T.Group(),z=(i-1)*.06;
  leg.position.set(.039*s,-.036,-.073+z);
  rod(leg,'Femur',[[0,0,0],[.04*s,-.03,.36*z],[.079*s,-.041,.86*z]],.011,dark);
  rod(leg,'Tibia',[[.079*s,-.041,.86*z],[.091*s,-.122,.031+1.32*z],
    [.067*s,-.163,.064+1.84*z],[.068*s,-.174,.101+2.07*z]],.007,dark);
  if(bee&&i===2) {
    const basket=new T.Mesh(new T.SphereGeometry(1,20,16),new T.MeshStandardMaterial({color:pollen}));
    basket.position.set(.087*s,-.111,.117);basket.scale.set(.041,.051,.046);
    basket.rotation.x=-.74;basket.name='Pollen load';leg.add(basket);
  }
  body.add(leg);
  return leg;
}

function wing(body,material,side,bee){
  const geo=new T.PlaneGeometry(1,1,18,14).translate(.5,0,0).rotateX(-PI/2);
  const pos=geo.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  const rest=pos.array.slice();
  const mesh=new T.Mesh(geo,material);
  mesh.name='Flight surface';
  mesh.position.set(side*(bee?.074:.036),.039,-.045);
  mesh.scale.set(side,1,bee?.86:1);
  body.add(mesh);
  return (phase,bank)=>{
    const angle=.309+(bee?.692:.803)*sin(phase)+.081*cos(2*phase)+.058*side*bank;
    mesh.rotation.z=side*angle;
    // Keep the leading edge stiffer. Let the trailing edge lag the
    // shoulder, bending around a fixed attachment, on both strokes.
    const lag=-.194*cos(phase-.26),rise=.045+.021*sin(phase);
    for(let j=0;j<pos.count;j++){
      const x=rest[3*j],z=rest[3*j+2],camber=rise*(1-4*z*z);
      const pitch=lag*x*(.95+z);
      const y=x*(camber+pitch),depth=z*cos(pitch);
      // Project each span segment back to its rest length. A bent wing
      // loses projected span instead of gaining area at the stroke peak.
      let span=0;
      if(j%19){
        const dx=x-rest[3*j-3],dy=y-pos.getY(j-1),dz=depth-pos.getZ(j-1);
        span=pos.getX(j-1)+Math.sqrt(Math.max(0,dx*dx-dy*dy-dz*dz));
      }
      pos.setXYZ(j,span,y,depth);
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  };
}

export function pollinator(root,id){
  const bee=id===21,source=root.children[0];
  const halves=source.children.find(n=>n.isInstancedMesh&&n.count===2);
  const map=halves.material.map;
  halves.material.map=null;
  const frame=new T.Matrix4();
  halves.getMatrixAt(0,frame);
  const size=new T.Vector3().setFromMatrixColumn(frame,0).length();
  root.remove(source);dispose(source);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.58});
  const dark=new T.MeshStandardMaterial({color:ink,roughness:.52});
  const paper=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.22,
    roughness:bee?.31:.62,transparent:bee,depthWrite:!bee,opacity:bee?.66:1});
  const body=new T.Group();body.name='Hover';
  body.scale.setScalar(size);root.add(body);
  const abdomen=thorax(body,bee,mat);
  const face=head(body,bee,mat,dark);
  const wings=sides.map(s=>wing(body,paper,s,bee));
  const legs=sides.flatMap(s=>[0,1,2].map(i=>limb(body,s,i,bee,dark)));
  if(bee)root.userData.upgradeAction='Hover with pollen · slowed wingbeats';
  return t=>{
    const steer=sin((bee?3.82:1.67)*t+.713*id),pulse=.83*sin(2.13*t);
    const phase=2*PI*(bee?12.67:id===19?3.38:3.91)*t+pulse;
    body.rotation.set(.549+.038*cos(phase)+.043*pulse,PI-.364*steer,.196*steer,'XYZ');
    body.position.set(size*.071*steer,size*(.054*pulse-.026*cos(phase)),0);
    abdomen.rotation.x=.134+.103*cos(phase-.83);
    face.rotation.y=-.182*steer+.092*sin(4.22*t);
    face.rotation.x=-.04+.071*pulse;
    for(let j=0;j<legs.length;j++)legs[j].rotation.x=.116*sin(2.74*t+j*.71)-.067*pulse;
    for(const flex of wings)flex(phase,steer);
  };
}
