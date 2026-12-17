import {paintContext,paintedTexture} from './surface-texture.js';

// A single cutout for the trained vines, folded across the midrib in 3D.
// Coordinates run from the petiole at (128,207) to the tip at (128,6).
function foliage(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=paintContext(canvas);
  let seed=329;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const edge=[[128,207],[112,244],[88,237],[59,218],[37,192],[68,163],
    [21,161],[5,126],[11,87],[40,95],[33,61],[69,78],[94,103],
    [84,61],[104,48],[128,6]];
  const outline=edge.concat(edge.slice(1,-1).reverse().map(([x,y])=>[256-x,y]));
  c.beginPath();
  outline.forEach(([x,y],i)=>{
    const [u,v]=outline[(i+1)%outline.length];
    c.lineTo(x,y);
    const n=Math.ceil(Math.hypot(x-u,y-v)/10);
    for(let j=0;j<n;j++){
      const t=(j+.6)/n;
      c.lineTo(x+(u-x)*t+(y-v)*.42/n,y+(v-y)*t+(u-x)*.42/n);
      c.lineTo(x+(u-x)*(j+1)/n,y+(v-y)*(j+1)/n);
    }
  });
  c.closePath();
  const wash=c.createRadialGradient(128,185,0,128,168,162);
  wash.addColorStop(0,'#577329');wash.addColorStop(.58,'#76a237');wash.addColorStop(1,'#bcd955');
  c.fillStyle=wash;c.fill();c.strokeStyle='#cede72';c.lineWidth=1.3;c.stroke();
  c.clip();
  function vein(x,y,u,v,width){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.lineWidth=width;c.strokeStyle='#e2ec90bc';c.stroke();
  }
  for(const [u,v] of [[38,192],[9,88],[128,6],[247,88],[218,192]]){
    const dx=u-128,dy=v-207;
    for(let i=1;i<8;i++)for(const s of [-1,1]){
      const t=(i+.26*random())/9,x=128+t*dx,y=207+t*dy;
      const w=.21-.12*t;
      vein(x,y,x+w*(dx+s*dy),y+w*(dy-s*dx),1.15-.6*t);
    }
    vein(128,207,u,v,2.3);
  }
  for(let i=0;i<3500;i++){
    c.fillStyle=i%3?'#25471223':'#e6eb852b';
    c.fillRect(256*random(),256*random(),1+3*random(),1+2*random());
  }
  const map=paintedTexture(canvas,2);
  map.colorSpace=T.SRGBColorSpace;
  // A little transmitted light keeps the veins visible from beneath.
  const mat=new T.MeshLambertMaterial({map,alphaTest:.39,side:T.DoubleSide,
    vertexColors:true,emissiveMap:map,emissive:0x555526});
  mat.userData.fineDetail=true;
  // Eight triangles retain the fold without tessellating every tooth.
  const shapes=[0x98c9a6,0xe2efb8,0xfff3b0].map((tint,i)=>{
    const g=new T.PlaneGeometry(2,2,2,2),p=g.attributes.position;
    const shade=new T.Color(tint),colors=[];
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j)+.617;
      p.setXYZ(j,x,-y,(.13+i*.06)*Math.abs(x)-(.08+i*.04)*y*y+.045*Math.sin(j*1.6));
      colors.push(shade.r,shade.g,shade.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    return g;
  });
  return {mat,shapes};
}

const leaves=new WeakMap();
export function vineLeaves(k){
  if(!leaves.has(k))leaves.set(k,foliage(k.THREE));
  const {mat,shapes}=leaves.get(k);
  return (point,size,yaw,bend,roll,tint)=>{
    k.mesh(shapes[tint],mat,...point,yaw,bend,roll,size);
  };
}
