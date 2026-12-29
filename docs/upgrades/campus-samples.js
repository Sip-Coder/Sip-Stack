// Personal objects in metres. The origin is level with the gripping fingers.
import * as T from 'three';

const {sin,cos,PI}=Math;
function mesh(group,name,geo,color,options={}) {
  const material=new T.MeshStandardMaterial({color,roughness:.61,...options});
  const obj=new T.Mesh(geo,material);
  obj.name=name;
  group.add(obj);
  return obj;
}
function vessel(group,name,profile,color,options) {
  const curve=profile.map(([r,h])=>new T.Vector2(r,h));
  return mesh(group,name,new T.LatheGeometry(curve,48),color,options);
}
function paper(draw) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=384;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// Wort sample with a graduated hydrometer. The glass is open above the
// meniscus. The counterweight stays submerged and the stem bobs as it settles.
function sample(group) {
  group.name='Brewing trial';
  const glass={transparent:true,opacity:.112,roughness:.17,depthWrite:false,side:T.DoubleSide};
  vessel(group,'Trial jar',[[0,-.07],[.024,-.07],[.025,-.068],[.025,.127],[.0245,.128],
    [.0234,.128],[.023,.127],[.023,-.066],[0,-.066]],0x83a4b2,glass);
  for(const y of [-.068,.127]){
    const ring=mesh(group,'Rolled glass',new T.TorusGeometry(.0242,.0011,8,48),0xc8d9d6,{roughness:.16});
    ring.position.y=y;ring.rotation.x=PI/2;
  }
  vessel(group,'Amber wort',[[0,-.065],[.0228,-.065],[.0228,.083],[.021,.082],[0,.082]],
    0x984207,{transparent:true,opacity:.94,roughness:.22,depthWrite:false});
  vessel(group,'Glass markings',[[.0252,-.061],[.0252,.122]],0xffffff,{
    transparent:true,alphaTest:.34,side:T.DoubleSide,map:paper(g=>{
      g.fillStyle='#f7f4d5';g.font='bold 32px sans-serif';
      // Empty-cylinder marks in mL at the 23 mm internal radius.
      for(let k=1;k<=30;k++){
        const y=384*(1-(10*k/(PI*23**2)-.005)/.183);
        for(const x of [110,622]){
          g.fillRect(x,y,k%5?33:79,3);
          if(k%5===0)g.fillText(k*10,x+91,y+10);
        }
      }
    })});
  const float=new T.Group();
  group.add(float);
  vessel(float,'Weighted bulb',[[0,-.057],[.010,-.055],[.013,-.043],[.013,.024],
    [.006,.043],[.0054,.136],[.003,.138],[0,.138]],0xf0e4c6,{roughness:.27});
  vessel(float,'Ballast',[[0,-.058],[.0106,-.056],[.01325,-.044],[.01325,-.02]],0x442d1d);
  vessel(float,'Density scale',[[.00565,.052],[.00565,.132]],0xffffff,{
    map:paper(g=>{
      g.fillStyle='#eee8d2';g.fillRect(0,0,1024,384);
      for(const [y,color] of [[3,'#a73721'],[124,'#376353'],[262,'#cea241']]){
        g.fillStyle=color;g.fillRect(0,y,1024,114);
      }
      g.fillStyle='#faf2cf';
      for(let i=0;i<20;i++)g.fillRect(0,12+19*i,1024,i%5?3:9);
    })});
  return (time,rise)=>{float.position.y=.0007*sin(time*4.2)+.0012*sin(time*10)*rise*(1-rise);};
}

function apple(group) {
  group.name='Orchard apple';
  const lathe=[];
  for(let j=0;j<=40;j++){
    const a=j*PI/40,y=-.037*cos(a),r=.036*sin(a)*(1-.069*cos(a));
    lathe.push([r,y-.0108*Math.exp(-((r/.012)**2))*y/.037]);
  }
  const flesh=vessel(group,'Apple peel',lathe,0xffffff,{roughness:.44,vertexColors:true});
  const p=flesh.geometry.attributes.position, color=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const red=new T.Color(0x962025),coral=new T.Color(0xe5512b),yellow=new T.Color(0xe9bb55),pigment=new T.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const d=.009*sin(5*a+.9);
    p.setXYZ(i,x*(1+d),y*(1+2*d),z*(1+d));
    pigment.copy(red).lerp(coral,.39+.31*cos(a*3)+.09*sin(a*17+y*58))
      .lerp(yellow,.47*(y/.038)**4+.19*(.5+.5*sin(a*27)));
    color.setXYZ(i,pigment.r,pigment.g,pigment.b);
  }
  flesh.geometry.setAttribute('color',color);
  flesh.geometry.computeVertexNormals();
  const skin=paper(g=>{
    g.fillStyle='#fff';g.fillRect(0,0,1024,384);
    // Fixed lenticels and fine streaks in the skin, stable through a seek.
    for(let k=0;k<1050;k++){
      g.fillStyle=k%4?'#d3ca9e':'#bcb082';
      g.fillRect(512+509*sin(831*k),192+190*sin(1931*k),2+k%3,1+k%2);
    }
  });
  flesh.material.map=skin;
  const stem=mesh(group,'Stem',new T.CylinderGeometry(.0013,.002,.027,9),0x6b4322);
  stem.position.set(.001,.039,0);stem.rotation.z=-.13;
  const leaf=mesh(group,'Apple leaf',new T.PlaneGeometry(1,1,10,8),0xffffff,
    {side:T.DoubleSide,vertexColors:true});
  const v=leaf.geometry.attributes.position;
  const tint=new T.BufferAttribute(new Float32Array(v.count*3),3);
  for(let j=0;j<v.count;j++){
    const u=v.getX(j)+.5,w=v.getY(j)*2;
    const width=.014*sin(PI*u);
    v.setXYZ(j,.002+.037*u,.041+.015*u+.006*sin(PI*u)+.43*w*width,
      .008*sin(PI*u)+.9*w*width-.19*width*w*w);
    const b=w===0?1.76:.92+.108*sin(69*u);
    tint.setXYZ(j,.112*b,.253*b,.035*b);
  }
  leaf.geometry.setAttribute('color',tint);
  leaf.geometry.computeVertexNormals();
  for(const part of group.children){
    part.scale.multiplyScalar(4.08/3.6);
    part.position.multiplyScalar(4.08/3.6);
  }
}

function coffee(group) {
  group.name='Break coffee';
  const ivory=0xfff2d9;
  vessel(group,'Paper cup',[[0,-.061],[.029,-.061],[.030,-.059],[.0388,.06],[0,.06]],ivory);
  vessel(group,'Kraft sleeve',[[.031,-.039],[.0348,-.038],[.0376,.035],[.035,.036]],0xffffff,{
    map:paper(g=>{
      g.fillStyle='#b07947';g.fillRect(0,0,1024,384);
      for(let k=0;k<160;k++){
        g.fillStyle=k%2?'#9b673a':'#c5905d';
        g.fillRect(k*6.4,0,1.82,384);
      }
      g.textAlign='center';
      for(const x of [345,857]) {
        g.beginPath();g.arc(x,192,92,0,2*PI);g.fillStyle='#194942';g.fill();
        g.beginPath();g.arc(x,192,79,0,2*PI);g.lineWidth=3;g.strokeStyle='#deab61';g.stroke();
        g.fillStyle='#fff0c3';g.font='bold 72px serif';g.fillText('Sip',x,210);
      }
    })});
  vessel(group,'Reusable lid',[[.038,.054],[.041,.054],[.042,.056],[.042,.062],
    [.040,.064],[.037,.065],[.036,.072],[.035,.073],[.031,.073],[.03,.07],[.025,.067],[0,.067]],
    0x153e3c,{roughness:.39});
  const slot=mesh(group,'Sip opening',new T.SphereGeometry(1,16,8),0x0e1513);
  slot.position.set(0,.073,-.033);slot.scale.set(.0055,.0005,.0018);
}

export function studyItem(actor,id) {
  const object=new T.Group();
  actor.obj.add(object);
  const update=id===5?sample(object):id===6?apple(object):coffee(object);
  return {object,update};
}
