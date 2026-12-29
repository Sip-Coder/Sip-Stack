// Study lots from the wine, juice, infusion and orchard routes. Small or
// fragile samples travel in a tasting dish. Whole fruit rests on felt.
import * as T from 'three';
import {makeKit} from '../campus/kit.js';
const {PI,sin,cos}=Math;
const TAU=PI*2;
const fruit={
  44:[0xeb8122,0xf5aa21],56:[0xe5cf28,0xa8b930],62:[0x9d2535,0xa8b84c]
};
function shape(parent,name,geometry,color,roughness,options={}) {
  const mat=new T.MeshStandardMaterial({color,roughness,...options});
  const mesh=new T.Mesh(geometry,mat);
  mesh.name=name;parent.add(mesh);
  return mesh;
}
function turn(points){
  return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),48);
}
function blade(parent,x,y,z,angle,length,w,bow,color) {
  const g=new T.PlaneGeometry(1,1,5,14), p=g.attributes.position, colors=[];
  const tint=new T.Color(color);
  for(let i=0;i<p.count;i++){
    const u=.5+p.getY(i),v=2*p.getX(i);
    const wavy=sin(PI*u)*w*(1+.081*sin(31*u));
    p.setXYZ(i,v*wavy,u*length,bow*sin(PI*u)+v*v*wavy*.31);
    const f=.68+.41*u+.26*cos(42*u-2.33*Math.abs(v))+(Math.abs(v)<.21?.32:0);
    colors.push(f*tint.r,f*tint.g,f*tint.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const leaf=shape(parent,'Leaf',g,0xffffff,.59,{side:T.DoubleSide,vertexColors:true});
  leaf.position.set(x,y,z);leaf.rotation.set(.15,angle,.77,'YXZ');
}
export function peel(obj,id,index){
  const apple=id===62,pigment=new T.Color(fruit[id][index]);
  const profile=[];
  for(let i=0;i<=36;i++){
    const a=PI*i/36,y=-.0419*cos(a),r=.0408*sin(a)*(1-.069*cos(a));
    const depression=(apple?.010:.003)*Math.exp(-((r/.013)**2));
    profile.push([r,y-y*depression/.0419]);
  }
  const g=turn(profile),p=g.attributes.position, colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),phi=Math.atan2(x,z);
    const f=.81+.12*cos(3*phi+18*y)+.07*sin(16*phi+34*y)+.08*sin(281*x+72*z);
    const gold=(y/.042)**4;
    colors.push(f*pigment.r+.16*gold,f*pigment.g+.092*gold,f*pigment.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,256);
  for(let i=0;i<(apple?880:5130);i++){
    ctx.fillStyle=i%3?'#cfc6bc':'#bdb396';
    ctx.fillRect(256+255*sin(81*i),128+127*cos(731*i),1.22,1.37);
  }
  const map=new T.CanvasTexture(canvas);
  shape(obj,'Peel',g,0xffffff,apple?.384:.573,{vertexColors:true,map,bumpMap:map,bumpScale:.00042});
  const stem=shape(obj,'Calyx',new T.CylinderGeometry(.0016,apple?.0024:.006,apple?.026:.004,9),0x73562b,.83);
  stem.position.set(0,apple?.044:.04,0);stem.rotation.z=-.17;
  if(apple||!index)blade(obj,.001,apple?.048:.041,0,-.67,.036,.011,.004,0x64862c);
}

export function dish(obj,id,index) {
  const tone=index?0x236060:0xf8ead4;
  const profile=[[0,-.044],[.031,-.044],[.035,-.041],[.036,-.037],[.036,.034],
    [.035,.036],[.032,.036],[.031,.034],[.03,.009],[0,.009]];
  shape(obj,'Stoneware',turn(profile),tone,.31);
  for(const y of [-.037,.033]){
    const ring=shape(obj,'Rim',new T.TorusGeometry(.0355,.00092,7,48),0xb47c43,.39,{metalness:.38});
    ring.rotation.x=PI/2;ring.position.y=y;
  }
  const k=makeKit(obj),{ball,cyl,rod}=k;
  if(id===53){
    cyl(0,.018,0,.03,.029,.015,0x335137,24);
    for(let i=0;i<9;i++) {
      const a=TAU*i/9;
      const x=.013*cos(a),z=.013*sin(a),y=.055+.029*sin(i*2.54)**2;
      rod([x,.015,z],[x,y,z],.00153,0x688033);
      blade(obj,x,y-.027,z,a,.036+.018*(i%2),.010,.008,i%2?0x689238:0x376b40);
      if(i%2)blade(obj,x,y-.042,z,-a,.04,.012,-.006,0x7d993c);
    }
  }else{
    // A single layer of smaller beans on a full bed. Larger berries have
    // distinct skins, with the pale aril and exposed seed on guaraná.
    const fine=id===52||id===57,red=id===51,guarana=id===58;
    const base=id===34?0x9370a1:id===35?(index?0x672d47:0xabb95d):red?0xa62922:
      id===52?0x829464:id===57?0xd9a629:0xb9312a;
    const r=fine?.0043:.0093;
    cyl(0,.023,0,.0298,.029,.022,new T.Color(base).multiplyScalar(.58).getHex(),28);
    const n=fine?3:1;
    for(let h=0;h<=n;h++){
      const count=h?6*h:1;
      for(let i=0;i<count;i++) {
        const a=TAU*i/count+.37*h;
        const x=h*2.01*r*cos(a),z=h*2.01*r*sin(a);
        const y=.036+(.51-.33*h)*r+.001*sin(7*a);
        const tint=new T.Color(base).multiplyScalar(.75+.59*sin(a*7.1+index)**2);
        const c=red&&i===2?(index?0xe39b35:0x809341):tint.getHex();
        ball(x,y,z,r,r*(fine?.88:1.21),r,c,12);
        if(id===52)rod([x,y+.0031,z-.0028],[x,y+.0031,z+.0028],.00056,0x817238);
        if(guarana){
          ball(x,y+.008,z,.007,.005,.007,0xffefcd,12);
          ball(x,y+.011,z,.005,.005,.005,0x2e1721,12);
        }
      }
    }
    if(id===34||id===35||red) {
      rod([0,.044,0],[.006,.071,.001],.00165,0x7e6831);
      blade(obj,.004,.058,.001,index?2.1:-.59,.034,.013,.007,0x5c7b32);
    }
  }
  k.flush();
}

export function gradingLot(actor,id,kit) {
  const round=!!fruit[id],radius=round?4.08:3.6;
  const table=.9285,height=round?.998:.979;
  const items=[-1,1].map((side,i)=>{
    const obj=new T.Group();
    obj.name=side<0?'Right sample':'Left sample';
    actor.obj.add(obj);
    if(round)peel(obj,id,i);else dish(obj,id,i);
    return obj;
  });
  // The recess at an apple's base sits higher than citrus. Set the
  // pad top from the lowest vertex of the actual resting surface.
  const shape=items[0].getObjectByName(round?'Peel':'Stoneware').geometry;
  shape.computeBoundingBox();
  const y=height+shape.boundingBox.min.y-table;
  for(const s of [-1,1]) {
    kit.box(.315*s,.936,.433,.01,.019,.344,0x90613a);
    kit.box(0,.936,.433+.171*s,.636,.019,.009,0x90613a);
    for(const [x,z] of [[.091,.418],[.228,.39]]) {
      kit.cyl(s*x,table+(y-.001)/2,z,round?.018:.044,round?.03:.047,y-.001,0xb7884c,34);
      kit.cyl(s*x,table+y-.001,z,round?.017:.041,round?.017:.041,.002,0x283d39,34);
    }
  }
  return {items,round,radius,height};
}
