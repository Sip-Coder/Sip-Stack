import {paintContext,paintedTexture} from './surface-texture.js';

const {sin,cos,PI}=Math;

// One softly ribbed, backlit bract. The narrow edge, midrib and side veins
// follow the UVs of each folded scale, even on the small trellis meshes.
function bract(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=192;
  const c=paintContext(sheet),wash=c.createLinearGradient(0,192,0,0);
  const stops=['#405526','#799030','#a9c440','#cadd66','#e5ed90'];
  stops.forEach((tone,i)=>wash.addColorStop(i/4,tone));
  c.fillStyle=wash;c.fillRect(0,0,192,192);
  const edge=c.createLinearGradient(0,0,192,0);
  for(const [t,col] of [[0,'#fff2aeeb'],[.04,'#f6f49929'],[.43,'#385c1836'],[.53,'#fff7bb22'],[.93,'#68800825'],[1,'#ffe780cf']])
    edge.addColorStop(t,col);
  c.fillStyle=edge;c.fillRect(0,0,192,192);
  c.lineCap='round';
  for(const sign of [-1,1])for(let i=0;i<10;i++){
    const y=21+i*17+sign*3;
    c.beginPath();c.moveTo(96,y);
    c.bezierCurveTo(96+sign*27,y-8,96+sign*49,y-29,96+sign*96,y-41);
    c.strokeStyle=i%2?'#f3ffaf52':'#71852863';c.lineWidth=1.2;c.stroke();
  }
  c.fillStyle='#fffab16b';c.fillRect(94.5,0,3,192);
  // Golden lupulin glands collect where each bract meets the central stem.
  for(let i=0;i<42;i++){
    const x=96+sin(i*21.6)*(19+i*1.6),y=107+31*sin(i*3.7)+.18*Math.abs(x-96);
    c.fillStyle=i%2?'#f8bd36':'#ffdc66';
    c.beginPath();c.arc(x,y,1.7+i%3*.7,0,2*PI);c.fill();
  }
  const map=paintedTexture(sheet,2);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true});
}

// The stem is at -Y. Offset neighbouring whorls and lift their tips away
// from the core. The silhouettes stay scalloped from any viewing angle.
function geometry(T,length,field,variant){
  const pos=[],uv=[],colors=[],faces=[];
  const rows=field?[5,5,5,4,3]:[5,6,6,6,5,4,3];
  const wide=field?2:4,long=field?2:5;
  const shades=[0xe5f1af,0xcded9e,0xfcfbc1,0xe7e594,0xe1ffcf].map(n=>new T.Color(n));
  // A tapered central spindle closes the spaces between scales at the tip.
  for(let ring=0;ring<=7;ring++)for(let j=0;j<8;j++){
    const t=ring/7,a=j*PI/4,r=.214*Math.pow(sin(PI*Math.pow(t,.8)),.6);
    pos.push(length*r*sin(a),length*(t-.5),length*r*cos(a));
    uv.push(.3,.35+t*.42);colors.push(.8,.9,.44);
    if(!ring)continue;
    const i=ring*8+j,b=ring*8+(j+1)%8;
    faces.push(i-8,b-8,i,b-8,b,i);
  }
  rows.forEach((count,row)=>{
    const base=row*(field?.17:.119);
    for(let j=0;j<count;j++){
      const seed=row*13+j*3+variant*2,angle=2*PI*j/count+row*2.41+.065*sin(seed);
      const tone=shades[(row+j*2+variant)%shades.length],start=pos.length/3;
      const reach=(field?.375:.31)+.019*cos(seed);
      for(let v=0;v<=long;v++)for(let u=0;u<=wide;u++){
        const t=v/long,w=2*u/wide-1;
        const h=base+reach*(t-.16*t*w*w);
        const shape=Math.pow(Math.max(0,sin(PI*Math.pow(Math.min(1,h),.78))),.66);
        const spread=.59+.59*sin(PI*t)-.48*t*t;
        const a=angle+w*spread*PI/count+.095*t*sin(seed);
        const r=shape*(.166+.156*t-.032*w*w+.012*cos(seed))+.009*t;
        pos.push(length*r*sin(a),length*(h-.5),length*r*cos(a));
        colors.push(tone.r,tone.g,tone.b);
        uv.push(u/wide,t);
        if(!u||!v)continue;
        const i=start+v*(wide+1)+u,b=i-wide-1;
        faces.push(b-1,b,i,i,i-1,b-1);
      }
    }
  });
  const geo=new T.BufferGeometry();
  geo.name='Hop cone';
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
  return geo;
}

// All cones of the same size share a single draw call. The outdoor bines
// carry hundreds of smaller cones with a simpler fold on each scale.
export function hopCones(k,length,field=false){
  const T=k.THREE,leaf=bract(T);
  leaf.userData.fineDetail=true;
  const forms=(field?[1]:[.9,1,1.07]).map((f,i)=>geometry(T,length*f,field,i));
  let n=0;
  return (x,y,z,yaw,pitch,roll=0)=>{
    k.mesh(forms[n++%forms.length],leaf,x,y,z,yaw,pitch,roll);
  };
}

export function hopCrates(k,spacing=.211){
  const cone=hopCones(k,spacing*1.51);
  return (x,y,z,side=1)=>{
    // Nest a loose layer across the pile. A few clipped stems show which
    // end attached to the bine. Keep the near row below the back of the tray.
    for(let i=0;i<16;i++){
      const a=i*2.39+side;
      cone(x+spacing*(i%4-1.5+.065*sin(3*a)),y+spacing*(.59+.12*cos(a)),
        z+spacing*((i>>2)-1.5+.06*cos(a)),a,.41+.23*sin(a),.21*cos(2*a));
    }
    for(const [u,v,angle] of [[-.94,-.72,.79],[.58,-1.28,1.37],[1.36,.27,-.4],[-1.33,.89,.16],[.03,.57,-1.1]]){
      const a=angle*side,axis=[sin(a),.11*cos(a),cos(a)];
      const c=[x+u*side*spacing,y+spacing*(1.46+.12*sin(a)),z+v*spacing];
      cone(...c,a,PI*.5-axis[1]);
      const stem=t=>c.map((p,i)=>p-t*axis[i]*spacing);
      k.rod(stem(.48),stem(.91),spacing*.045,0x85933a,6);
    }
  };
}
