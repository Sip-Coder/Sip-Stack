import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;
const cache=new WeakMap();

// One half of the sheet wraps each berry. The other half follows the
// five spreading lobes of a vine leaf, including the notch at its base.
function surfaces(T){
  if(typeof document==='undefined')return new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide});
  const sheet=document.createElement('canvas');
  sheet.width=512;sheet.height=256;
  const c=paintContext(sheet);
  let seed=298;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function dot(x,y,r,tint){
    c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
  }
  const skin=c.createLinearGradient(0,0,0,256);
  ['#30142a','#513664','#746795','#604976','#483268','#28193d'].forEach((t,i)=>skin.addColorStop(i/5,t));
  c.fillStyle=skin;c.fillRect(0,0,256,256);
  // Irregular patches of rubbed-off wax interrupt the blue bloom.
  for(let i=0;i<56;i++){
    const x=256*rand(),y=215*rand()+22,r=9+rand()*37;
    for(const u of [x,x-256,x+256]){
      const haze=c.createRadialGradient(u,y,0,u,y,r);
      haze.addColorStop(0,i%3?'#30003257':'#dedcff5b');haze.addColorStop(1,'#44335800');
      c.fillStyle=haze;c.fillRect(Math.max(u-r,0),y-r,Math.min(256,u+r)-Math.max(0,u-r),2*r);
    }
  }
  for(let j=0;j<3100;j++)dot(rand()*256,rand()*256,.25+rand()*.91,j%3?'#eadcff3f':'#27113042');
  c.fillStyle='#956956';c.fillRect(0,246,256,4);
  c.fillStyle='#241623';c.fillRect(0,250,256,6);
  const green=c.createRadialGradient(384,217,0,384,217,238);
  green.addColorStop(0,'#497226');green.addColorStop(.67,'#81a034');green.addColorStop(1,'#cfce45');
  c.fillStyle=green;c.fillRect(256,0,256,256);
  const line=(x,y,u,v,w)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.strokeStyle='#ebf9908c';c.lineWidth=w;c.stroke();
  };
  for(const [u,v] of [[-116,-22],[-106,-131],[0,-218],[106,-131],[116,-22]]){
    line(384,216,384+u,216+v,2.6);
    for(let j=2;j<=10;j++)for(const side of [-1,1]){
      const x=384+u*j/11,y=216+v*j/11;
      line(x,y,x+u*.15+side*v*.17,y+v*.15-side*u*.17,1);
    }
  }
  for(let j=0;j<1700;j++)dot(257+rand()*255,rand()*255,rand()*2.4,j%3?'#57833552':'#f0f58636');
  c.fillStyle='#ffffff';c.fillRect(502,246,10,10);
  const map=paintedTexture(sheet,2);
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,specular:0x343445,shininess:28,side:T.DoubleSide});
  mat.userData.fineDetail=true;
  return mat;
}

function model(T){
  const pos=[],colors=[],uv=[],faces=[];
  const point=new T.Vector3(),color=new T.Color();
  function add(geo,matrix,tint,stem=false){
    const base=pos.length/3,attr=geo.attributes;
    color.setHex(tint);
    for(let i=0;i<attr.position.count;i++){
      point.fromBufferAttribute(attr.position,i).applyMatrix4(matrix);
      pos.push(point.x,point.y,point.z);
      const shade=.77+.23*attr.uv.getY(i);
      colors.push(color.r*shade,color.g*shade,color.b*shade);
      if(stem)uv.push(.99,.02);
      else uv.push(.004+.49*attr.uv.getX(i),attr.uv.getY(i));
    }
    for(const i of geo.index.array)faces.push(base+i);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    g.name=name;
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
    return g;
  }
  return {pos,colors,uv,faces,add,finish};
}

function leaf(T){
  const {pos,colors,uv,faces,finish}=model(T);
  const lobes=[[-.04,-.04],[-.48,-.12],[-.96,.17],[-.54,.25],
    [-.93,.62],[-.84,1.03],[-.36,.82],[-.29,1.31],[0,1.69],
    [.29,1.31],[.36,.82],[.82,1.03],[.95,.59],[.54,.25],[.95,.17],[.44,-.1]];
  pos.push(0,0,0);colors.push(1,1,1);uv.push(.75,.156);
  const n=lobes.length*4;
  for(let i=0;i<n;i++){
    const [x,y]=lobes[i>>2],[u,v]=lobes[(1+(i>>2))%lobes.length],t=(i%4)/4;
    const tooth=i%2?.955:1,w=(x+(u-x)*t)*tooth,h=(y+(v-y)*t)*tooth;
    pos.push(w,-h,.21*Math.abs(w)+.09*sin(i*PI/4)-.07*h*h);
    colors.push(.96,1,.78);uv.push(.75+.24*w,.156+.49*h);
    faces.push(0,i+1,(i+1)%n+1);
  }
  return finish('Lobed vine leaf');
}

function cluster(T,small){
  const {add,finish}=model(T),tool=new T.Object3D();
  const skin=new T.SphereGeometry(1,small?5:9,small?3:6);
  const stem=new T.CylinderGeometry(.8,1,1,5,1,true);
  const up=new T.Vector3(0,1,0);
  function twig(a,b,r,tint){
    const axis=b.clone().sub(a);
    tool.position.lerpVectors(a,b,.5);
    tool.quaternion.setFromUnitVectors(up,axis.clone().normalize());
    tool.scale.set(r,axis.length(),r);tool.updateMatrix();add(stem,tool.matrix,tint,true);
  }
  const top=new T.Vector3(0,.096,0),joint=new T.Vector3(.014,.059,.008),root=new T.Vector3(0,.018,0);
  twig(top,joint,.006,0x906131);twig(joint,root,.0058,0x99a139);
  twig(root,new T.Vector3(.019,-.171,.009),.004,0x809033);
  const shades=[0xffffff,0xffb8cc,0xcdc6f9,0xe7dbf1,0xe7aed6,0xb9c7ee];
  const rings=small?[6,5,4,2,1]:[7,7,5,3,1];
  rings.forEach((count,i)=>{
    for(let j=0;j<count;j++){
      const a=2*PI*j/count+i*2.45,r=(count-1)*.0105+.006*sin(7*a+i);
      const w=(small?.037:.031)+.004*sin(3.7*j+2.2*i);
      const p=new T.Vector3(r*sin(a)+i*.004,-i*.049+.008*cos(a*4)+.01*sin(a),r*cos(a));
      const axis=new T.Vector3(-sin(a),.46+.07*i, -cos(a)).normalize();
      if(!small&&i<2)twig(root,p,.0021,0x7b962c);
      tool.position.copy(p);tool.quaternion.setFromUnitVectors(up,axis);
      tool.scale.set(w,w*1.09,w*.984);tool.updateMatrix();
      add(skin,tool.matrix,shades[(j+3*i)%6]);
    }
  });
  return finish('Wine grapes');
}

// Vineyard rows and the adjacent harvest stations share the same two
// batches. Only fruit close enough for the visitor to inspect needs the
// full model. Keep a small overlap at the edges for the casting shadows.
function bunches(k,fruit,mat){
  const {THREE:T,camera}=k;
  const rows=[],view=new T.Matrix4(),previous=new T.Matrix4(),frustum=new T.Frustum();
  const bounds=new T.Sphere(new T.Vector3(),.92);
  let light,batches;
  k.tick(()=>{
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(view.equals(previous)&&light===(k.state.quality==='light'))return;
    previous.copy(view);
    light=k.state.quality==='light';
    if(!batches)batches=[fruit,cluster(T,true)].map(g=>{
      const draw=new T.InstancedMesh(g,mat,rows.length);
      draw.frustumCulled=false; // The visible instances are selected below.
      draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
      k.scene.add(draw);
      return draw;
    });
    frustum.setFromProjectionMatrix(view);
    for(const draw of batches)draw.count=0;
    for(const {at,matrix} of rows){
      const d=camera.position.distanceToSquared(at);
      if(d>(light?17:27)**2)continue;
      bounds.center.copy(at);
      if(!frustum.intersectsSphere(bounds))continue;
      const draw=batches[d<(light?3.6:5.5)**2?0:1];
      draw.setMatrixAt(draw.count++,matrix);
    }
    for(const draw of batches)draw.instanceMatrix.needsUpdate=true;
  });
  return (x,y,z,r,angle,tilt=0)=>{
    const at=new T.Vector3(x,y,z);
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,angle,0,'YXZ'));
    matrix.scale(new T.Vector3(r,r,r)).setPosition(at);
    rows.push({at,matrix});
  };
}

export function vineyard(k){
  if(cache.has(k))return cache.get(k);
  const T=k.THREE,mat=surfaces(T),fruit=cluster(T,false),blade=leaf(T);
  const single=model(T);
  single.add(new T.SphereGeometry(.029,9,6),new T.Matrix4(),0xffffff);
  const berry=single.finish('Detached berry');
  let rows;
  const vines={
    fruit,blade,berry,mat,
    bunch(...args){rows??=bunches(k,fruit,mat);rows(...args)},
    loose(x,y,z,a){k.mesh(berry,mat,x,y,z,a,1.3+a*.25)},
    leaf(x,y,z,r,a,bend,roll=0){k.mesh(blade,mat,x,y,z,a,bend,roll,r)}
  };
  cache.set(k,vines);
  return vines;
}
