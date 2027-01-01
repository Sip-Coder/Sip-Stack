import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fitCasting,fieldCasting} from '../characters/hummin-shell-fit.js';

// Build the upgrade in the same mould as the wrist. Retain the six material
// batches and the hinge metadata so only the plates move, never the finish.
export function castGlove(rig,side) {
  const hand=rig['hand'+side], s=side==='L'?1:-1;
  const batches=new Map();
  const key=mesh=>mesh.userData.highDetail?'inlay':mesh.material.userData.blueprintId;
  const meshes=rig.garments.surfaces[hand.name];
  for(const m of meshes)batches.set(key(m),[]);
  const V=(...v)=>new T.Vector3(...v);
  let digit=null;
  function add(kind,g) {
    fitCasting(g,hand);
    fieldCasting(g,hand);
    batches.get(kind).push({g,digit});
  }
  function pad(kind,p,x,y=x,z=x) {
    add(kind,new T.SphereGeometry(1,16,10).scale(x,y,z).translate(...p));
  }
  // Axial profiles use fractions of pin-to-pin length and radii in mm.
  // Tuck both ends into the elastomer. Keep a gap between ceramic edges.
  function plate(kind,p,q,rows) {
    const axis=V(...p).sub(V(...q)),length=axis.length();
    const path=rows.map(([t,r])=>new T.Vector2(r*.001,(1-t)*length)).reverse();
    const g=new T.LatheGeometry(path,16);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    add(kind,g.translate(...q));
  }
  const shaft=[[0,0],[0,2.9],[.15,3.1],[.195,3.72],[.26,3.88],[.72,3.81],[.81,3.72],[.845,3.38],[.853,2.94],[1,2.65],[1,0]];
  const tip=[[0,0],[0,2.8],[.15,3.02],[.20,3.5],[.29,3.72],[.71,3.61],[.96,3.46],[1.08,3.3],[1.18,2.95],[1.26,2.3],[1.31,1.55],[1.34,.8],[1.35,0]];
  pad('darkMetal',[0,-.004,0],.015,.017,.017);
  add('pearl',new T.SphereGeometry(1,32,20).scale(.02,.023,.016).translate(s*.002,-.023,.002));
  // Machine a rounded insert on the same dome as the palm. A tucked rim
  // prevents separate ellipsoids cutting through one another in profile.
  function insert(kind,x,y,rx,ry,h) {
    const g=new T.RingGeometry(0,1,36,9),p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=p.getX(i),v=p.getY(i),r=Math.hypot(u,v);
      const dx=rx*u+x,dy=ry*v+y;
      const z=.016*Math.sqrt(1-(dx/.020)**2-(dy/.023)**2);
      const edge=T.MathUtils.smoothstep(r,.88,1);
      p.setXYZ(i,s*.002+dx,-.023+dy,.002+z+h-(h+.0006)*edge);
    }
    g.computeVertexNormals();
    add(kind,g);
  }
  insert('rubber',s*.001,0,.0112,.0097,.00023);
  insert('steel',s*.001,0,.010,.0086,.00044);
  insert('darkMetal',s*.001,0,.008,.00688,.00065);
  // The round palm used to leave the index and little finger suspended.
  // Fit a transverse socket into its flat end and seat each bearing in it.
  pad('rubber',[0,-.035,.001],.018,.0077,.0085);
  pad('pearl',[0,-.034,.001],.0188,.0061,.0095);
  for(let k=0;k<4;k++) {
    const x=(k-1.5)*.0082, y=-.04;
    // Count from the thumb on either hand. Leave the supporting index
    // seated on the curved bib as the outside fingers shorten.
    const order=side==='L'?k:3-k;
    const length=[side==='L'?.010972:.010348,.012532,.011908,.008548][order];
    const root=[x,y,.001],hinge=[x,y-length,.0038],end=[x,hinge[1]-.009,.009];
    pad('ceramicRim',[x,-.036,.0123-.003*Math.abs(x)/.0123],.00365,.0051,.00345);
    pad('rubber',[x,-.037,.001],.00395,.005,.005);
    digit={finger:k,joint:0,pivot:root};
    plate('ceramicRim',root,hinge,shaft);
    // Set the ports into the side of the bearing instead of running a
    // common pin through neighbouring knuckles when the glove closes.
    const pin=[x-.00395,hinge[1],hinge[2]],cap=[x+.00395,hinge[1],hinge[2]];
    plate('steel',pin,cap,[[0,0],[0,1.23],[.07,1.48],[.93,1.48],[1,1.23],[1,0]]);
    for(const t of [.39,.52])plate('inlay',root,hinge,[[t,3.75],[t+.012,3.91],[t+.043,3.91],[t+.055,3.75]]);
    digit={finger:k,joint:1,pivot:hinge};
    pad('darkMetal',hinge,.00374,.0035,.00383);
    plate('pearl',hinge,end,tip);
    digit=null;
  }

  // Seat the thumb on the palm face, below the index socket. The first
  // link lifts away from the palm, the second turns back towards the grip.
  const base=[-s*.018,-.0165,.010],bend=[-s*.0265,-.031,.0185],end=[-s*.0209,-.0425,.0229];
  pad('pearl',[-s*.0135,-.018,.0075],.010,.012,.008);
  pad('darkMetal',base,.00635);
  digit={finger:4,joint:0,pivot:base};
  plate('pearl',base,bend,[[0,4],[.22,4.7],[.26,5.7],[.31,6.16],[.39,6.24],[.69,5.87],[.77,5.52],[.81,4.87],[.84,4],[1,3.8]]);
  plate('inlay',base,bend,[[.39,6.15],[.4,6.32],[.437,6.29],[.45,6.1]]);
  digit={finger:4,joint:1,pivot:bend};
  pad('darkMetal',bend,.00533,.00524,.00532);
  plate('pearl',bend,end,[[0,3.7],[.145,4.23],[.189,4.81],[.21,5.1],[.245,5.33],[.45,5.4],[.88,4.88],[1,4.62],
    [1.08,4.3],[1.16,3.85],[1.23,3.1],[1.28,2.25],[1.312,1.31],[1.327,.64],[1.332,0]]);
  // Seat the rubber grip on the inside of the distal shell.
  const axis=V(...end).sub(V(...bend));
  const seat=V(...bend).addScaledVector(axis,.84);
  const turn=new T.Quaternion().setFromUnitVectors(V(0,-1,0),axis.normalize());
  add('rubber',new T.SphereGeometry(1,16,10).scale(.002,.00385,.00325)
    .translate(s*.0043,0,0).applyQuaternion(turn).translate(...seat));

  for(const mesh of meshes) {
    const shapes=batches.get(key(mesh));
    const parts=[];
    let offset=0;
    for(const {g,digit} of shapes) {
      const count=g.attributes.position.count;
      if(digit)parts.push({...digit,offset,count});
      offset+=count;
    }
    const merged=mergeGeometries(shapes.map(({g})=>g));
    mesh.geometry.copy(merged);
    mesh.userData.digits=parts;
    merged.dispose();
    for(const {g} of shapes)g.dispose();
  }
}
