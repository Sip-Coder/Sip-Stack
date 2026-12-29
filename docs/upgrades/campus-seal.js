// A single continuous trunk from the hind feet through the neck and muzzle.
// Local +X is the nose, +/- Z the two sides. No detached spots or neck ball.
import * as T from 'three';

const {sin,cos,PI,abs}=Math;
const smooth=T.MathUtils.smoothstep;
const coat=/* glsl */`
  float tissue=skinField.x;
  if(tissue<2.5) {
    vec2 axis=vec2(bodyPoint.x,atan(skinField.z,skinField.y)*.26);
    float mask=smoothstep(-.78,-.48,axis.x)*(1.-smoothstep(.54,.86,axis.x));
    mask*=smoothstep(-.74,.32,skinField.y);
    vec2 q=axis*vec2(14.,17.)+.19*sin(axis.yx*30.+4.)+.09*cos(axis*61.);
    float cellNoise=labSpeck(q);
    float radius=length(fract(q)-.5);
    float nap=bodyPoint.z*.68+bodyPoint.y*.54+.014*sin(bodyPoint.x*19.);
    float coatMark=(1.-smoothstep(.18+.19*cellNoise,.32+.16*cellNoise+length(fwidth(q)),radius));
    float fleck=labSpeck(axis*vec2(127.,388.))+.43*labLine(1420.*nap);
    diffuseColor.rgb*=1.-mask*coatMark*(.28+.75*cellNoise)+labDetail*(.19*fleck+.046*labGrain);
    labSatin=.27;
  } else if(tissue<3.5)labSatin=.76;
  else if(tissue<4.5)labSatin=.52;
`;

export function harborSeal(root,spine,finish) {
  const xyz=[],rgb=[],field=[],faces=[];
  const c=new T.Color(),ink=0x0c1319,cream=0xe5dfce,slate=0x54565c;
  function point(x,y,z,tag,tone,a=0,b=0) {
    c.set(tone);
    rgb.push(c.r,c.g,c.b);
    field.push(tag,a,b);
    return xyz.push(x,y,z)/3-1;
  }
  function join(i,n,j) {
    const k=j===n-1?i-n+1:i+1;
    faces.push(i-n,i,k,i-n,k,k-n);
  }
  // Ring paths are ordered nose first. Subdivide the ventral and dorsal
  // profiles independently so the muzzle stays blunt when the neck turns.
  function loft(keys,side,tag,n=28) {
    const path=new T.CatmullRomCurve3(keys.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const radii=new T.CatmullRomCurve3(keys.map(([x,,,h,d])=>new T.Vector3(x,h,d)));
    const upper=new T.Color(tag?0x46494e:0x827e79),lower=new T.Color(tag?0x85827b:0xe0d5c4);
    for(let r=0;r<=keys.length*3;r++) {
      const u=r/(keys.length*3),v=path.getPoint(u),w=radii.getPoint(u);
      const spread=smooth(-v.x,tag===1 ? .06 : .83,tag===1 ? .21 : 1.085);
      for(let j=0;j<n;j++) {
        const a=2*PI*j/n,y=cos(a),z=sin(a);
        const ridge=tag ? .009*cos(z*PI*4.9)*spread : 0;
        const tone=c.copy(upper).lerp(lower,1-smooth(y,-.91,.63));
        const i=point(v.x+ridge,v.y+w.y*y,v.z*side+w.z*z,tag,tone,y,z);
        if(r)join(i,n,j);
      }
    }
  }
  loft([[.97,.138,0,0,0],[.956,.138,0,.055,.084],[.918,.15,0,.101,.142],
    [.84,.173,0,.163,.18],[.757,.182,0,.19,.201],[.627,.155,0,.192,.21],
    [.48,.101,0,.209,.225],[.26,.038,0,.247,.271],[.035,.006,0,.28,.294],
    [-.202,-.013,0,.269,.269],[-.417,-.038,0,.219,.202],[-.63,-.054,0,.123,.122],
    [-.786,-.06,0,.065,.085],[-.811,-.065,0,.001,.001]],1,0,40);
  const bodyCount=xyz.length/3;
  function oval(x,y,z,w,h,d,tone,tag,n=16) {
    for(let k=0;k<=n/2;k++)for(let j=0;j<n;j++) {
      const r=2*PI*k/n,a=2*PI*j/n;
      const i=point(x+w*cos(r),y+h*sin(r)*cos(a),z+d*sin(r)*sin(a),tag,tone);
      if(k)join(i,n,j);
    }
  }
  function cord(path,width,tone,tag) {
    const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)));
    const geo=new T.TubeGeometry(curve,9,width,6);
    const p=geo.attributes.position,k=xyz.length/3;
    for(let i=0;i<p.count;i++)point(p.getX(i),p.getY(i),p.getZ(i),tag,tone);
    for(const j of geo.index.array)faces.push(k+j);
    geo.dispose();
  }
  oval(.958,.175,0,.033,.029,.055,0x272323,4,22);
  cord([[.985,.16,0],[.975,.132,0],[.975,.106,0]],.0032,0x54443b,5);
  for(const s of [-1,1]) {
    loft([[.354,-.054,.208,.005,.006],[.284,-.088,.239,.078,.073],
      [.174,-.134,.292,.066,.089],[.039,-.169,.37,.047,.098],[-.117,-.206,.429,.029,.093],
      [-.184,-.211,.46,.015,.076],[-.206,-.218,.48,.001,.001]],s,1);
    loft([[-.64,-.058,.058,.019,.016],[-.747,-.063,.059,.059,.056],
      [-.827,-.069,.083,.054,.078],[-.975,-.075,.144,.033,.124],[-1.061,-.075,.155,.015,.121],
      [-1.095,-.079,.175,.001,.002]],s,2);
    oval(.818,.213,.161*s,.057,.06,.046,slate,3);
    oval(.835,.217,.169*s,.046,.049,.043,ink,3);

    oval(.983,.179,.024*s,.01,.014,.009,0x080808,4,14);
    oval(.919,.128,.062*s,.062,.066,.099,0xe2d7c1,5,24);
    cord([[.975,.106,0],[.968,.081,s*.061],[.952,.085,s*.104]],.004,ink,5);
    for(let j=0;j<7;j++) {
      const y=.148-.0094*j;
      const r=.109+.008*(j%3);
      cord([[.946,y,s*r],[.965,y+.006,s*.174],[.936-.013*j,y+.047-.015*j,s*(.299-.008*j+.015*cos(j*4))]],
        .00188,cream,6);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('field',new T.Float32BufferAttribute(field,3));
  g.setIndex(faces);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}));
  mesh.name='Harbor seal';
  root.add(mesh);
  root.userData.upgradeAction='Scan, steer and push off with the hind flippers';
  const p=g.attributes.position,rest=finish(mesh,'seal coat',coat);
  return t=>{
    const turn=sin(.848*t-.68),phase=4.24*t+.29*sin(1.46*t);
    const effort=.34+.66*smooth(sin(1.29*t),-.84,.48);
    const look=.353*sin(.848*t+.37)+.112*sin(1.75*t);
    const blink=smooth(cos(1.39*t+.81+.39*sin(.92*t)),.983,.9998);
    mesh.rotation.set(.194*turn,-.31+.23*turn,.061*cos(1.35*t),'YXZ');
    mesh.position.y=.032*sin(.96*t);
    spine.pose(x=>smooth(x,.19,.62)*look+smooth(-x,.02,1.12)*(.655*effort*sin(phase+2.57*x)-.25*turn));
    for(let i=0;i<p.count;i++) {
      let x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i);
      const tag=field[3*i],side=Math.sign(z);
      if(tag===1) {
        const w=smooth(.29-x,0,.47);
        const a=(.143*cos(1.47*t)+.076*turn*side)*w;
        const b=(.106*turn+.247*side*sin(1.47*t))*w;
        const d=x-.262,e=z-.249*side;
        x=.262+d*cos(a)-e*side*sin(a);
        z=.249*side+e*cos(a)+d*side*sin(a);
        y+=e*sin(b);
      } else if(tag===3)y=.214+(y-.214)*(1-.975*blink);
      else if(tag===6){
        const w=smooth(abs(z),.145,.321);
        x-=w*(.019+.016*effort+.017*sin(1.77*t+side));
        y+=w*.015*cos(2.09*t+side);
      }
      if(i<bodyCount)y+=.0052*sin(2.36*t)*smooth(.43-abs(x),0,.31)*field[3*i+1];
      y+=smooth(x,.235,.877)*(.063*cos(1.32*t+.63)-.012);
      spine.bend(p,i,x,y,z);
    }
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}
