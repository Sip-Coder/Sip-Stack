import {mixers} from './shop-mixers.js';
import {ranges} from './shop-ranges.js';
import {shopFeature,displayOrder} from './shop-tour.js';
import {coolerWall} from './shop-cooler.js';
import {beerStock,varietyPacks} from './shop-beer.js';
import {paintContext,paintedTexture,mobileGraphics} from './surface-texture.js';

// Every bay uses its own style names, in the same order on the
// bottles and the shelf tickets. The artwork only lives while inside.
function artwork(T,bays,columns,aspect,paint){
  const rows=Math.ceil(bays.length/columns);
  const width=Math.floor((mobileGraphics?1024:1536)/Math.max(columns,rows/aspect));
  const height=Math.floor(width/aspect);
  const canvas=document.createElement('canvas');
  canvas.width=columns*width;canvas.height=rows*height;
  const c=paintContext(canvas);
  bays.forEach((bay,i)=>{
    c.save();
    c.translate(i%columns*width,Math.floor(i/columns)*height);
    c.scale(width/120,height*aspect/120);
    paint(c,bay,i);
    c.restore();
  });
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  return {map,columns,rows};
}

function label(c,{name,color,form},i){
  const dark=i%4===0||i%5===1, gold=dark?'#ebc779':'#ab813d';
  const ink=dark?'#fff3d8':'#27201c',base=dark?'#1f292d':'#fff3d9';
  c.fillStyle=base;c.fillRect(0,0,120,120);
  c.strokeStyle=c.fillStyle=gold;
  c.lineWidth=1.5;c.strokeRect(5,5,110,110);
  c.strokeRect(8,8,104,104);
  for(const x of [8,112])for(const y of [8,112]){
    c.beginPath();c.arc(x,y,4,0,2*Math.PI);c.fill();
  }
  c.translate(60,32);
  c.beginPath();c.arc(0,0,17,0,Math.PI*2);c.stroke();
  c.strokeStyle=c.fillStyle=dark?gold:color;
  if(form==='wine'||form==='sparkling'){
    for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
      c.beginPath();c.arc((j-1+row*.5)*7,row*6-3,3,0,Math.PI*2);c.fill();
    }
    c.beginPath();c.ellipse(3,-10,5,2.2,-.47,0,2*Math.PI);c.fill();
  }else if(form==='amber'){
    c.beginPath();c.ellipse(0,0,10,13,0,0,Math.PI*2);c.fill();
    c.fillStyle=base;
    for(const y of [-6,6])c.fillRect(-10,y-.9,20,1.8);
    for(const x of [-3,3])c.fillRect(x,-13,.9,26);
  }else for(const angle of [-.82,0,.82]){
    c.save();c.translate(0,10);c.rotate(angle);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-9,0,-21);
    c.quadraticCurveTo(8,-9,0,0);c.fill();
    c.restore();
  }
  c.fillStyle=ink;c.textAlign='center';
  const words=name.toUpperCase().split(' ');
  c.font=i%3?'bold 18px Georgia, serif':'bold 17px sans-serif';
  if(name.length>9&&words.length>1){
    c.fillText(words.shift(),0,36,94);c.fillText(words.join(' '),0,53,94);
  }else c.fillText(name.toUpperCase(),0,45,94);
  c.fillStyle=dark?gold:color;
  c.fillRect(-44,60,88,5);
  c.fillStyle=gold;c.fillRect(-28,68,56,2);c.fillRect(-18,72,36,1);
}

function ticket(c,{name,color},i){
  c.fillStyle=i%5?'#fff8e3':'#ffca56';c.fillRect(0,0,120,30);
  c.fillStyle=color;c.fillRect(0,0,7,30);
  c.fillStyle='#171c1c';c.font='bold 15px sans-serif';c.textAlign='center';
  c.fillText(name.toUpperCase(),53,20,84);
  for(let j=0;j<8;j++)c.fillRect(99+2*j,6,(i+j)%3?.75:1.5,18);
}

// Surface colours in sRGB. Group identical facings together as in a real
// store. The letterpress label always identifies the style, never a brand.
const glass={
  amber:[0x7e3210,0xad5415,0x52200f,0x451d10,0xc47a27],
  clear:[0xcee6eb,0x95c7c9,0xb7d8e5,0x275d86,0xe6e2d9],
  wine:[0x26352a,0x241524,0x26392e,0x3b1727,0x485036],
  sparkling:[0x2a3920,0x5e6025,0xb4a158,0x202a20,0xd49578],
  cream:[0x2a1512,0x282421,0xc3a376,0x451f12,0x27211e],
  liqueur:[0xae2824,0x6b201a,0x719544,0xda8822,0x311b1a],
  beer:[0x58200b,0x34551a,0x612409,0x331b0f,0x683915],
  soft:[0xe8961e,0xa6321f,0x97c8cf,0x47141c,0xd5ba55],
  can:[0x34888a,0xc89b36,0xaf3641,0x215d95,0xb4bcbd]
};

// Products whose contents or carton identify a more specific colour.
const paletteByStyle={
  'cold-wine':[0xc57667,null,0xea9222],
  'cold-packs':[null,0x5d2c12,0xd9cc7d],
  'cold-cans':[0xcce7eb],
  water:[null,null,0x412013],
  pantry:[0x89362a,0x344257,0x3a6347]
};

// One profile shared by all the packages. Each row gives the height,
// body and neck weights, surface slope and shoulder adjustment.
// Two index ranges allow the same instance data to be drawn with a
// simpler silhouette farther down an aisle.
function profile(T){
  const rings=[
    [0,.94,0,-.35,0],[.025,1,0,-.04,0],[.54,1,0,.04,1],
    [.604,.87,.13,.55,.8],[.694,.07,.93,.63,.35],[.73,0,1,.05,.1],
    [.882,0,1,0,0],[.895,0,1.1,0,0],[.986,0,1.1,.03,0],
    [1,0,1,.7,0],[1,0,0,1,0]
  ];
  const positions=[],weights=[],indices=[];
  for(const [h,body,neck,slope,offset] of rings)for(let i=0;i<12;i++){
    const a=(i-.5)*Math.PI/6;
    positions.push(Math.sin(a),h,Math.cos(a));
    weights.push(body,neck,slope,offset);
  }
  function join(rows,step){
    for(let r=1;r<rows.length;r++)for(let i=0;i<12;i+=step){
      const a=rows[r-1]*12,b=rows[r]*12,j=(i+step)%12;
      indices.push(a+i,a+j,b+i,b+i,a+j,b+j);
    }
  }
  join(rings.map((_,i)=>i),1);
  const full=indices.length;
  join([0,2,4,7,8,10],2);
  return {
    position:new T.Float32BufferAttribute(positions,3),
    profile:new T.Float32BufferAttribute(weights,4),
    index:new T.Uint16BufferAttribute(indices,1),
    full,coarse:indices.length-full
  };
}

function packaging(T,{map,columns,rows}){
  // Only the glass and foil reflect the cool ceiling strips. Moving
  // highlights are calculated from the eye, so no reflection pass is needed.
  const material=new T.ShaderMaterial({
    uniforms:{labels:{value:map},grid:{value:new T.Vector2(columns,rows)}},
    vertexShader:`
      attribute vec4 profile, pose, cut, ink;
      varying vec3 eye, n, surface;
      varying vec4 paint;
      varying vec3 code;
      void main(){
        float body=profile.x+cut.y*profile.y;
        vec2 dir=position.xz;
        bool carton=cut.y>1.0;
        bool can=cut.y>.85;
        if(can) body=position.y<1.?1.:(body==0.?0.:.92);
        if(carton){
          dir/=max(abs(dir.x),abs(dir.y));
          // Fold the top seam of the coffee pouch.
          if(cut.y>1.2)dir.y*=1.-.9*smoothstep(.72,.99,position.y);
        }
        float h=position.y+profile.w*cut.z;
        vec3 local=vec3(dir.x*body*cut.x,h*pose.w,dir.y*body*cut.x);
        vec4 view=modelViewMatrix*vec4(local+pose.xyz,1.);
        eye=-view.xyz;
        n=normalMatrix*vec3(dir.x,can?0.:profile.z,dir.y);
        surface=vec3(dir.x,h,dir.y);
        paint=ink;
        code=vec3(cut.w,cut.y,clamp(1.22+pose.z*2.,.12,1.));
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform sampler2D labels;
      uniform vec2 grid;
      varying vec3 eye, n, surface;
      varying vec4 paint;
      varying vec3 code;
      void main(){
        vec3 norm=normalize(n), ray=normalize(eye);
        float height=surface.y;
        bool tin=code.y>.85;
        bool box=code.y>1.;
        vec3 reflected=reflect(-ray,norm);
        float facing=clamp(dot(norm,ray),0.,1.);
        float rim=pow(1.-facing,3.);
        float column=reflected.x+paint.w*.094;
        float strip=.33*(1.-smoothstep(.015,.14,abs(column-.48)))+
          .13*(1.-smoothstep(.03,.19,abs(column+.68)));
        vec3 foil=paint.w<.2?vec3(.32,.018,.026):paint.w>.5?vec3(.02,.024,.02):vec3(.77,.45,.11);
        vec3 color=paint.rgb*(.22+.54*facing);
        if(box){
          if(abs(height-.90)<.016||abs(height-.12)<.008)color=vec3(.78,.49,.18);
          if(height>.956)color*=.55;
        }else{
          if(height>(tin?.96:.872))color=tin?vec3(.52,.58,.63):foil;
          if(height<.04||abs(height-.90)<.006)color*=.24;
          if(!tin&&abs(height-.792)<.028)color=mix(color,foil,.83);
          if(!tin&&abs(height-.77)<.007)color=vec3(.86,.52,.18);
          color+=vec3(.83,.94,1.)*(.1*rim+strip+.02*pow(facing,11.));
          color+=vec3(.67,.71,.75)*smoothstep(.83,1.,reflected.y);
        }
        vec2 p=vec2(.5+surface.x*.55,(height-(tin?.23:.15))*(tin?1.9:2.85));
        float cell=floor(code.x+.5);
        vec2 base=vec2(mod(cell,grid.x),grid.y-1.-floor(cell/grid.x));
        vec3 paper=texture2D(labels,(base+clamp(p,.02,.98))/grid).rgb;
        if(surface.z>.0&&p.x>.0&&p.x<1.&&p.y>.0&&p.y<1.){
          vec3 shade=mix(vec3(1.),vec3(.98,.68,.38),paint.w*.56);
          if(paint.w>.95)paper=mix(min(paint.rgb*.22,vec3(.095)),vec3(.99,.84,.53),1.-paper.r);
          color=paper*shade*(.45+.52*facing);
        }
        color*=code.z*(.38+.62*smoothstep(0.,.13,height));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  // The room's resource collector releases material maps on exit.
  material.map=map;
  return material;
}

// Grouped stock keeps the label and package consistent from the front
// row to the next unit behind it. Chilled doors hold the same styles.
function stockType(face,slot){
  if(face.id==='cold-packs')return ['assortment','soft','wine'][slot];
  if(face.id==='cold-wine'&&slot===2||face.id==='cold-cans'&&!slot)return 'soft';
  return ranges[face.id]?.[slot][3]??face.form;
}

const sizes=['375 mL','750 mL','1 L','1.75 L'];
const sizeRun=face=>!face.cold&&['01','02'].includes(face.number);

function packages(k,face,start,rows,lathe,material,feature){
  const {THREE:T,camera}=k,{id,width,cold,x,z,yaw}=face;
  const pose=[],cut=[],ink=[];
  const tint=new T.Color();
  const slots=face.styles.length,span=width/slots;
  let front;
  for(let layer=0;layer<3;layer++){
    for(let slot=0;slot<slots;slot++){
      const style=start+slot,form=stockType(face,slot);
      if(form==='assortment')continue;
      const type=(id==='rum'&&!slot||id==='water'&&slot<2)?'clear':(id==='agave'&&slot===1?'amber':form);
      const palette=glass[type];
      const tall=form==='wine'||form==='sparkling';
      for(let row=0;row<rows.length;row++){
        const seq=style*37+row*7;
        const sized=sizeRun(face)&&row<3;
        const count=sized?12:id==='pantry'?11:cold?12:slots>3?Math.floor(span/.109):tall?16:14+seq%2;
        const step=(span-.094)/count;
        for(let j=0;j<count;j++){
          const size=Math.floor(j/3),n=sized?style:seq+Math.floor(j/4)*13;
          const can=type==='can',box=id==='pantry'||id==='cold-cans'&&!slot||
            !cold&&!sized&&(form==='amber'||form==='cream')&&row>=2&&n%6===0;
          const shoulder=tall?-.054:.022*(n%5-2);
          const radius=sized?[.035,.044,.05,.061][size]:step*(box?.467:can?.354:.38+.016*(n%4));
          const height=sized?[.208,.254,.282,.309][size]:can?.202+.013*(n%4):tall?.304+.004*(n%3):.255+.012*(n%5);
          const neck=id==='pantry'&&!slot?1.3:box?1.1:can?.93:tall?.34:.32+.035*(n%5);
          const u=cold?face.doors[2*slot+(j<6?0:1)].x-x+((j%6)-2.5)*.118:
            (slot-(slots-1)/2)*span+(j-(count-1)/2)*step;
          if(feature && row===feature.row && Math.abs(u-feature.u)<(cold?.41:.39))continue;
          const d=-(cold?.2:.112)-layer*.15;
          pose.push(u,rows[row],d,height);
          cut.push(radius,neck,box||can?0:shoulder,style);
          tint.set(ranges[id]?.[slot][2]??paletteByStyle[id]?.[slot]??palette[n%palette.length]);
          ink.push(tint.r,tint.g,tint.b,n%4/3);
        }
      }
    }
    if(!layer)front=pose.length/4;
  }
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',lathe.position);
  g.setAttribute('profile',lathe.profile);
  g.setIndex(lathe.index);
  for(const [name,values] of Object.entries({pose,cut,ink})){
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4));
  }
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,-.24),Math.hypot(width/2,1.2));
  const stock=new T.Mesh(g,material);
  stock.rotation.y=yaw;
  stock.position.set(x,0,z);
  k.scene.add(stock);
  const s=Math.sin(yaw),c=Math.cos(yaw);
  k.tick(()=>{
    const dx=camera.position.x-x,dz=camera.position.z-z;
    const normal=dx*s+dz*c;
    stock.visible=cold||normal>-.56;
    if(!stock.visible)return;
    const beyond=Math.max(0,Math.abs(dx*c-dz*s)-width/2);
    const range=Math.hypot(normal,beyond);
    // The front row conceals the reserve stock from distant views.
    const compact=mobileGraphics||k.state.quality==='light';
    g.instanceCount=front*(normal<0&&range<5||range<(compact?1.6:3.2)?3:range<6?2:1);
    if(range<(compact?3:4))g.setDrawRange(0,lathe.full);
    else g.setDrawRange(lathe.full,lathe.coarse);
  });
}

export function stockShelves(k,faces){
  const T=k.THREE;
  const bays=faces.flatMap(f=>f.styles.map((name,i)=>({name,form:stockType(f,i),color:'#'+f.color.toString(16).padStart(6,'0')})));
  const labels=artwork(T,bays,10,1,label), tickets=artwork(T,[...bays,...sizes.map(name=>({name,color:"#103a34"}))],5,4,ticket);
  const lathe=profile(T),material=packaging(T,labels);
  const lit=new T.MeshBasicMaterial({color:0xfff7db});
  const led=new T.MeshBasicMaterial({color:0xe2f9ff});
  coolerWall(k,faces.filter(f=>f.cold));
  const points=[],uv=[];
  const order=shopFeature(k.state.study?.current);
  let start=0;
  faces.forEach(face=>{
    const feature=order?.face===face?order:null;
    const {x,z,yaw,width,cold}=face,slots=face.styles.length,span=width/slots;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const h=cold?2.35:1.94,depth=cold?.86:.58,lip=cold?-.11:0;
    const shelves=Array.from({length:cold?6:5},(_,r)=>cold?.18+r*.345:.129+r*.354);
    const steel=0x282c2e,edge=0x545d60;
    function box(u,y,d,w,b,l,paint){
      k.box(x+u*c+d*s,y,z-u*s+d*c,w,b,l,paint,yaw);
    }
    function railTag(u,y,index,w=.171,h=.041){
      const {columns,rows}=tickets;
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const across=u+(a-.5)*w,d=lip+.002;
        points.push(x+across*c+d*s,y+(b-.5)*h,z-across*s+d*c);
        uv.push((index%columns+.015+.97*a)/columns,1-(Math.floor(index/columns)+.97-.94*b)/rows);
      }
    }
    if(!cold)box(0,h/2,.02-depth,width,h,.04,0x252729);
    box(0,.052,-depth/2,width,.104,depth-.04,0x191b1c);
    box(0,h-.038,-depth/2,width,.076,depth,steel);
    box(0,h-.077,-.072+lip,width-.04,.016,.052,cold?led:lit);
    for(let j=0;j<4;j++){
      const u=(j-1.5)*(width-.05)/3;
      box(u,h/2,-depth+.062,.048,h,.08,edge);
      if(j===0||j===3)box(u,h/2,-depth/2,.043,h,depth,steel);
    }
    if(!cold)for(let i=0;i<slots;i++)
      railTag((i-(slots-1)/2)*span,h-.038,start+i,Math.min(.51,span*.88),.071);
    for(const [row,y] of shelves.entries()){
      box(0,y-.016,(lip-depth)/2,width,.032,depth+lip-.008,cold?0x848688:0x222529);
      box(0,y-.024,lip-.024,width,.05,.048,cold?0x494845:0x141619);
      if(cold){
        for(const {x:doorX,slot} of face.doors)for(const side of [-1,1])
          railTag(doorX-x+side*.183,y-.024,start+slot);
      }else if(sizeRun(face)&&row<3){
        for(let bay=0;bay<slots;bay++)for(let j=0;j<sizes.length;j++)
          railTag((bay-(slots-1)/2)*span+(j-1.5)*(span-.094)/4,y-.024,bays.length+j);
      }else{
        for(let bay=0;bay<slots;bay++)for(let j=-1;j<=1;j++)
          railTag((bay-(slots-1)/2)*span+j*span*.332,y-.024,start+bay);
      }
    }
    if(feature)displayOrder(k,feature,shelves[feature.row]);
    if(face.id==='cold-packs')varietyPacks(k,face,shelves);
    if(face.id==='mixers')mixers(k,face,shelves);
    else if(face.id==='lager'||face.id==='ale')beerStock(k,face,shelves,feature);
    else packages(k,face,start,shelves,lathe,material,feature);
    start+=slots;
  });
  const tags=new T.BufferGeometry();
  tags.setAttribute('position',new T.Float32BufferAttribute(points,3));
  tags.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  k.scene.add(new T.Mesh(tags,new T.MeshBasicMaterial({map:tickets.map})));
}
