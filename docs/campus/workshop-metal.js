import {paintContext,paintedTexture} from './surface-texture.js';

// Shared outdoor instruments. Keep the markings in a single mipmapped atlas
// so fine ticks recede smoothly on a phone instead of sparkling as geometry.
function instruments(T){
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=768;
  const p=paintContext(sheet);
  // Graduation interval and illustrative pointer position for each face.
  const scales={bar:[1,.32],cool:[10,.30],hot:[20,.71],roast:[50,.68],cold:[5,.14],
    kettle:[20,.83],moisture:[5,.37,'%'],speed:[5,.49,'rpm'],mass:[1,.18,'kg'],glass:[]};
  for(const [i,[name,[step,fraction,unit]]] of Object.entries(scales).entries()){
    p.save();p.translate(128+256*(i%4),128+256*Math.floor(i/4));
    if(name==='glass'){
      const lens=p.createLinearGradient(-16,-128,18,124);
      for(const [level,c] of [[0,'#b3d0d2'],[.22,'#547780'],[.51,'#0c2024'],[.8,'#1e3738'],[1,'#92bba6']])lens.addColorStop(level,c);
      p.fillStyle=lens;p.fillRect(-128,-128,256,256);
      p.strokeStyle='#e6ffffd4';p.lineWidth=10;p.lineCap='round';
      p.beginPath();p.arc(0,0,96,3.48,4.28);p.stroke();
      p.lineWidth=4;p.beginPath();p.arc(0,0,105,.81,1.39);p.stroke();
      p.restore();
      continue;
    }
    const paper=p.createRadialGradient(-24,-33,16,0,0,128);
    paper.addColorStop(0,'#fffdf2');paper.addColorStop(.86,'#eee9d9');paper.addColorStop(1,'#928f81');
    p.fillStyle=paper;p.fillRect(-128,-128,256,256);
    p.fillStyle=p.strokeStyle='#152c33';p.textAlign='center';p.textBaseline='middle';
    p.font='bold 18px sans-serif';
    for(let j=0;j<=30;j++){
      const a=-Math.PI*.75+j*Math.PI/20;
      const x=Math.sin(a),y=-Math.cos(a),r=j%5?100:90;
      p.lineWidth=j%5?2:4;p.beginPath();p.moveTo(x*r,y*r);p.lineTo(x*111,y*111);p.stroke();
      if(j%5===0)p.fillText(String(step*j/5),x*70,y*70);
    }
    p.font='bold 25px sans-serif';p.fillText(unit??(name==='bar'?'bar':'°C'),0,59);
    p.rotate((fraction-.5)*1.5*Math.PI);p.fillStyle='#b32616';
    p.beginPath();p.moveTo(0,-101);p.lineTo(6,27);p.lineTo(-6,27);p.fill();
    p.fillStyle='#213439';p.beginPath();p.arc(0,0,10,0,Math.PI*2);p.fill();
    p.restore();
  }
  const map=paintedTexture(sheet,4);map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshPhongMaterial({map,shininess:38,specular:0x4c5858});
  // A two-component tile offset per instance keeps ALL faces in one draw.
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 dialCell;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv=(dialCell+vMapUv)/vec2(4.,3.);`);
  };
  const cells=Object.fromEntries(Object.keys(scales).map((key,i)=>[key,[i%4,2-Math.floor(i/4)]]));
  return {geometry:new T.CircleGeometry(1,24),material,cells};
}

// Shape broad reflections of the pale sky, dark horizon and workshop windows
// in world space. Modulate existing lighting so the metal follows dusk.
function brushed(material){
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float skyBand=smoothstep(-.12,.44,ray.y);
      float groundBand=1.-smoothstep(-.44,-.02,ray.y);
      float windowBand=1.-smoothstep(.025,.27,abs(ray.x+.42*ray.z));
      float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
      vec3 steelSky=mix(vec3(.39,.42,.43),vec3(1.04,1.22,1.4),skyBand);
      steelSky+=groundBand*vec3(.51,.39,.25)+windowBand*.87+rim*.42;
      outgoingLight=outgoingLight*steelSky + diffuseColor.rgb*windowBand*.09;
      #include <opaque_fragment>`);
  };
  return material;
}

export function workshopMetal(k){
  const T=k.THREE,{PI,sin,cos}=Math;
  const dials=instruments(T),steel=0xb3c6cb,black=0x283435;
  const steelFinish=brushed(new T.MeshPhongMaterial({shininess:54,specular:0x756452}));
  const cylinder=new T.CylinderGeometry(1,1,1,24),head=new T.SphereGeometry(1,24,10);
  const groups=new Map(),obj=new T.Object3D();
  function instance(geometry,point,w,h,d,value,yaw,pitch=0,roll=0){
    obj.position.set(...point);obj.scale.set(w,h,d);
    obj.rotation.set(pitch,yaw,roll,'YXZ');obj.updateMatrix();
    // Group solid parts by quadrant so entire distant galleries can be culled.
    const area=geometry===dials.geometry?0:(point[0]>0?2:0)+(point[2]>0?1:0);
    const key=geometry.id+'/'+area;
    if(!groups.has(key))groups.set(key,{geometry,parts:[]});
    groups.get(key).parts.push([obj.matrix.clone(),value]);
  }
  function finish(){
    for(const {geometry,parts} of groups.values()){
      const face=geometry===dials.geometry;
      const m=new T.InstancedMesh(geometry,face?dials.material:steelFinish,parts.length);
      const cells=[];
      parts.forEach(([matrix,value],i)=>{
        m.setMatrixAt(i,matrix);
        if(face)cells.push(...dials.cells[value]);
        else m.setColorAt(i,new T.Color(value));
      });
      if(face)geometry.setAttribute('dialCell',new T.InstancedBufferAttribute(new Float32Array(cells),2));
      m.receiveShadow=true;m.castShadow=!face;
      k.scene.add(m);
    }
    groups.clear();
  }
  // Bench-local coordinates already account for the view's direction. World
  // coordinates need an explicit sign to put the glass outside its casing.
  function site(side=1,project){
    const pt=project??((x,y,z)=>[x,y,z]);
    const yaw=side<0?PI:0,front=project?1:side;
    const drum=(x,y,z,r,h,c=steel,axis=0)=>instance(cylinder,pt(x,y,z),r,h,r,c,yaw,axis===1?PI/2:0,axis===2?PI/2:0);
    const dome=(x,y,z,r,h,c=steel)=>instance(head,pt(x,y,z),r,h,r,c,yaw);
    function gauge(x,y,z,r,scale='bar'){
      drum(x,y,z,r,r*.64,steel,1);
      drum(x,y,z+front*r*.32,r*.92,r*.09,black,1);
      instance(dials.geometry,pt(x,y,z+front*r*.38),r*.856,r*.856,1,scale,yaw);
    }
    // Two ferrules meet at the gasket. A clamp and its tightening lug hold them.
    function union(x,y,z,r,axis=0){
      const pos=a=>pt(x+(axis===2?a:0),y+(axis===0?a:0),z+(axis===1?a:0));
      for(const a of [-.36,.36])k.cyl(...pos(r*a),r*1.47,r*1.47,r*.51,steel,10,axis===1?PI/2:0,yaw,axis===2?PI/2:0);
      k.cyl(...pt(x,y,z),r*1.69,r*1.69,r*.64,0x70858b,10,axis===1?PI/2:0,yaw,axis===2?PI/2:0);
      k.box(...pt(x+(axis===2?0:r*1.54),y+(axis===2?r*1.54:0),z),r*.66,r*.69,r*1.6,steel);
    }
    // Compression rods sit outside the plate pack, just inside each end plate.
    function frame(left,right,bottom,top,center,depth,r){
      for(const y of [bottom,top])for(const s of [-1,1]){
        const z=center+s*depth;
        k.rod(pt(left-3*r,y,z),pt(right+3*r,y,z),r,steel,8);
        for(const [x,dir] of [[left,-1],[right,1]]){
          k.cyl(...pt(x+dir*.32*r,y,z),r*1.78,r*1.78,r*.62,black,10,0,yaw,PI/2);
          k.cyl(...pt(x+dir*1.42*r,y,z),r*1.54,r*1.54,r*1.72,steel,6,0,yaw,PI/2);
        }
      }
    }
    function port(x,y,z,r,trim){
      drum(x,y,z,r,r*.63,trim,1);
      drum(x,y,z+front*r*.323,r*.758,r*.076,black,1);
      instance(dials.geometry,pt(x,y,z+front*r*.391),r*.673,r*.673,1,'glass',yaw);
      for(let i=0;i<8;i++){
        const a=PI*i/4;
        k.cyl(...pt(x+r*.87*cos(a),y+r*.87*sin(a),z+front*r*.36),r*.064,r*.064,r*.09,steel,6,PI/2,yaw);
      }
    }
    return {drum,dome,gauge,union,frame,port};
  }
  return {site,finish,brushed};
}
