import {paintContext,paintedTexture,mobileGraphics} from './surface-texture.js';

// Three print runs per beer style. The primary inks vary along each shelf,
// while the style name stays prominent across cans, carriers and cartons.
const inks={
  'cold-packs':[['#095968','#9d4125','#304b86']],
  lager:[
    ['#075543','#82ae32','#007779'],
    ['#1f549b','#b62f21','#0686b0'],
    ['#401d23','#9a3a24','#222b43']
  ],
  ale:[
    ['#138c95','#e35f2f','#b3284f'],
    ['#f0841c','#893982','#1470b0'],
    ['#231c22','#742436','#21413e']
  ]
};
const gold=['#ffc346','#fe9263','#ffe699'];
const cell=336;

function printRun(T,face){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=cell*3;
  const c=paintContext(sheet);
  c.textAlign='center';c.lineJoin='round';
  const dark='#182235',paper='#fff6db';
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function text(str,x,y,w,font,color){
    c.font=font;c.fillStyle=color;c.fillText(str,x,y,w);
  }
  function art(style,slot,run,small){
    const ink=inks[face.id][slot][run],sun=gold[(slot+run)%3];
    const w=small?136:cell,h=small?136:188;
    c.save();
    c.beginPath();c.rect(0,0,w,h);c.clip();
    c.scale(w/336,h/188);c.translate(168,0);
    rect(-168,0,336,188,ink);
    if(run===0){
      for(let i=-8;i<=8;i++){
        c.save();c.translate(0,86);c.rotate(i*.20);
        c.fillStyle='#fffbe730';c.beginPath();c.moveTo(0,0);
        c.lineTo(-11,-232);c.lineTo(11,-232);c.fill();c.restore();
      }
      c.fillStyle=sun;c.beginPath();c.arc(0,74,56,0,2*Math.PI);c.fill();
      for(let layer=0;layer<3;layer++){
        c.fillStyle=[paper,ink,dark][layer];
        c.beginPath();c.moveTo(-180,188);
        for(let i=0;i<=18;i++){
          const x=i*20-180,peak=Math.sin((i+slot)*2.53+layer*1.32);
          c.lineTo(x,60+27*layer+22*peak);
        }
        c.lineTo(180,188);c.fill();
      }
      for(let j=-8;j<=8;j++)for(let n=0;n<3;n++){
        const x=j*22,b=119+n*12,tip=b-30-14*Math.cos(j*2+run);
        c.beginPath();c.moveTo(x-11,b);c.lineTo(x,tip);c.lineTo(x+11,b);c.fill();
      }
      for(let i=0;i<3;i++){
        c.strokeStyle=[sun,paper,ink][i];c.lineWidth=5;
        c.beginPath();c.moveTo(-190,137+i*10);
        c.bezierCurveTo(-78,99+i*9,64,193+i*9,194,120+i*10);c.stroke();
      }
    }else if(run===1){
      // Traditional enameled oval and a sheaf of barley.
      for(let i=0;i<15;i++)rect(-168,4+13*i,336,2,'#fff7bd42');
      for(let i=0;i<4;i++){
        c.fillStyle=[dark,sun,ink,paper][i];c.beginPath();
        c.ellipse(0,94,184-i*7,92-i*7,0,0,2*Math.PI);c.fill();
      }
      for(let y of [50,138])for(let side of [-1,1]){
        c.save();c.translate(0,y);c.scale(side,1);c.rotate(-.08);
        rect(0,-1,92,2,ink);
        for(let i=0;i<7;i++)for(let j of [-1,1]){
          c.beginPath();c.ellipse(16+i*10,j*6,8,3,j*.72,0,2*Math.PI);c.fill();
        }
        c.restore();
      }
    }else{
      // A coastal print with foam, a cutter and gulls.
      c.fillStyle=sun;c.beginPath();c.arc(88,45,31,0,2*Math.PI);c.fill();
      c.fillStyle=paper;c.beginPath();
      for(let side of [-1,1]){
        c.moveTo(-64+side*3,12);c.lineTo(-64+side*3,60);c.lineTo(-64+side*39,60);
      }
      c.fill();
      rect(-106,63,84,5,dark);
      for(let i=0;i<3;i++){
        const x=-7+22*i,y=26+11*(i%2);
        c.beginPath();c.moveTo(x,y);c.lineTo(x+9,y+4);c.lineTo(x+18,y);
        c.lineTo(x+9,y+10);c.fill();
      }
      for(let i=0;i<8;i++){
        c.fillStyle=[paper,dark,sun,ink][i%4];
        c.beginPath();c.moveTo(-168,188);
        for(let x=-168;x<=168;x+=3)c.lineTo(x,76+14*i+9*Math.sin(.064*x+i*.71));
        c.lineTo(168,188);c.fill();
      }
    }
    rect(-168,0,336,6,sun);rect(-168,182,336,6,sun);
    const words=small?style.toUpperCase().split(' '):[style.toUpperCase()];
    c.rotate(run===2?-.057:0);
    c.font=run===1?'bold 65px Georgia,serif':run===2?'italic 900 76px sans-serif':'900 76px sans-serif';
    words.forEach((word,i)=>{
      const y=words.length===1?118:84+i*64;
      c.lineWidth=run===1?7:11;c.strokeStyle=run===1?paper:dark;
      c.strokeText(word,0,y,small?292:277);
      c.fillStyle=run===1?dark:paper;c.fillText(word,0,y,small?292:277);
    });
    c.restore();
  }
  face.doors.forEach(({slot,style},door)=>{
    if(door%2||!inks[face.id][slot])return;
    for(let run=0;run<3;run++){
      c.save();c.translate(slot*cell,run*cell);
      const ink=inks[face.id][slot][run];
      rect(0,0,cell,cell,ink);
      if(face.id==='cold-packs'){
        for(let i=0;i<3;i++){
          const x=112*i;
          rect(x,0,112,188,[ink,'#b44026','#e3a134'][(i+run)%3]);
          text(['LAGER','PALE ALE','IPA'][i],x+56,149,96,'bold 21px sans-serif',paper);
        }
        rect(0,24,336,98,dark);rect(0,30,336,2,paper);rect(0,114,336,2,paper);
        text('VARIETY',168,87,268,'900 66px Georgia',paper);
        text('B E E R   S E L E C T I O N',168,108,240,'bold 15px sans-serif',gold[run]);
      }else art(style,slot,run,false);
      c.save();c.translate(0,196);art(style,slot,run,true);c.restore();
      // Count patches and barcode are independent of the illustration.
      [6,12,24].forEach((count,i)=>{
        const x=145+i*63;
        rect(x,196,60,62,paper);
        text(String(count),x+30,237,52,'900 47px Arial,sans-serif',dark);
        text('P A C K',x+30,253,48,'bold 12px sans-serif',dark);
      });
      rect(145,265,125,67,paper);
      for(let j=0;j<39;j++)rect(151+j*2.88,271,1+(j*7+slot)%5*.29,39,dark);
      text(style.toUpperCase(),207,326,105,'bold 13px sans-serif',dark);
      c.restore();
    }
  });
  const map=paintedTexture(sheet,3);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Index both a rounded profile and a distant, lighter silhouette into the
// same vertex buffer. Shape and cap detail are visible behind clear glass.
function singles(k,face,map,cans,items){
  const T=k.THREE,position=[],normal=[],index=[],sides=mobileGraphics?8:10;
  const rings=cans?
    [[0,.87],[.04,.91],[.07,1],[.89,1],[.955,.89],[.96,.94],[1,.94],[1,0]]:
    [[0,.92],[.03,1],[.53,1],[.6,.91],[.72,.47],[.83,.39],[.936,.4],[.944,.49],[.99,.49],[1,0]];
  rings.forEach(([y,r],j)=>{
    const before=rings[Math.max(0,j-1)],after=rings[Math.min(rings.length-1,j+1)];
    const slope=r?(before[1]-after[1])*.15/(after[0]-before[0]):1;
    for(let i=0;i<sides;i++){
      const a=2*i*Math.PI/sides,x=Math.sin(a),z=Math.cos(a);
      position.push(x*r,y,z*r);normal.push(x,slope,z);
    }
  });
  function join(rows,step){
    for(let i=1;i<rows.length;i++)for(let j=0;j<sides;j+=step){
      const b=rows[i-1]*sides,t=rows[i]*sides,next=(j+step)%sides;
      index.push(b+j,b+next,t+j);
      if(i<rows.length-1)index.push(t+j,b+next,t+next);
    }
  }
  join(rings.map((_,i)=>i),1);
  const full=index.length;
  join(cans?[0,3,6,7]:[0,2,4,7,9],2);
  const distant=index.length-full;
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setIndex(index);
  // Keep the front row first so distant views can omit the hidden stock.
  items.sort((a,b)=>b.z-a.z);
  const visible=items.filter(p=>p.z>face.z-.25).length,total=items.length;
  const poses=[],designs=[];
  for(const {x,y,z,height,radius,slot,run,tint} of items){
    poses.push(x,y,z,height);designs.push(radius,slot,run,tint);
  }
  g.setAttribute('pose',new T.InstancedBufferAttribute(new Float32Array(poses),4));
  g.setAttribute('design',new T.InstancedBufferAttribute(new Float32Array(designs),4));
  g.instanceCount=items.length;
  g.boundingSphere=new T.Sphere(new T.Vector3(face.x,1.12,face.z-.45),2.75);
  const mat=new T.ShaderMaterial({
    defines:{CAN:cans?1:0},
    uniforms:{labels:{value:map}},
    vertexShader:`
      attribute vec4 pose,design;
      varying vec3 n,eye,local,printInfo;
      void main(){
        vec3 p=pose.xyz+position*vec3(design.x,pose.w,design.x);
        vec4 v=modelViewMatrix*vec4(p,1.);
        local=position;
        eye=-v.xyz;
        n=normalMatrix*normal;
        printInfo=design.yzw;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 n,eye,local,printInfo;
      uniform sampler2D labels;
      void main(){
        vec3 norm=normalize(n),view=normalize(eye);
        float facing=clamp(dot(norm,view),0.,1.);
        vec3 ref=reflect(-view,norm);
        float glint=.52*(1.-smoothstep(.01,.15,abs(ref.x-.47)))+
          .3*(1.-smoothstep(.0,.1,abs(ref.x+.67)))+.7*smoothstep(.83,.98,ref.y);
        vec2 printBase=vec2(printInfo.x,2.-printInfo.y);
        vec3 ink=texture2D(labels,(printBase+vec2(.90,.11))/3.).rgb;
        float h=local.y;
        vec3 metal=vec3(.65,.71,.73)*(.35+.65*facing)+glint;
        #if CAN
          vec3 color=ink;
          float v=(h-.15)*1.48;
        #else
          float green=step(.5,printInfo.z);
          vec3 color=mix(vec3(.152,.033,.004),vec3(.008,.125,.018),green);
          color*=.44+facing*.54;
          if(h<.04)color*=.32;
          if(h>.77&&h<.875)color=(h<.78||h>.865)?metal:ink;
          if(h>.935){
            float flute=.85+.15*cos(21.*atan(local.z,local.x));
            color=metal*vec3(1.,.72,.37)*flute;
          }
          float v=(h-.115)*2.41;
        #endif
        vec2 p=vec2(.5+local.x*.525,v);
        vec2 uv=(printBase+vec2(.012,.022)+clamp(p,.0,1.)*.379)/3.;
        vec3 label=texture2D(labels,uv).rgb;
        bool paper=local.z>.0&&p.x<1.&&p.x>.0&&p.y>.0&&p.y<1.;
        if(paper)color=label*(.59+.54*facing);
        #if CAN
          if(h<.065||h>.92)color=metal;
          if(h>.998){
            float r=length(local.xz);
            float tab=length(vec2(local.x*1.8,local.z-.13));
            if(r>.59&&r<.76)color*=.54;
            if(tab<.45)color*=tab>.28?1.3:.48;
          }
          color+=glint*.25;
        #else
          color+=glint*(paper?.055:.78);
        #endif
        gl_FragColor=vec4(color*(.6+.4*smoothstep(.0,.08,h)),1.);
        #include <colorspace_fragment>
      }`
  });
  mat.map=map;
  k.scene.add(new T.Mesh(g,mat));
  k.tick(()=>{
    const p=k.camera.position;
    const range=Math.hypot(Math.max(0,Math.abs(face.x-p.x)-2.5),p.z-face.z);
    const near=range<(mobileGraphics?3:4);
    g.instanceCount=near?total:visible;
    if(near)g.setDrawRange(0,full);
    else g.setDrawRange(full,distant);
  });
}

// A single mesh per bank carries the printed panels. A carrier has a real
// cut-out grip between two groups of three bottles and an open top.
function packs(k,map){
  const T=k.THREE,positions=[],uv=[],shade=[],indices=[];
  function pack(slot,run,x,y,z,width,count){
    const carrier=count===6,w=width/2,d=carrier?.155:.235,h=carrier?.128:count===12?.136:.273;
    const front=[2,2,332,184],ink=[280,270,48,52],solid=[145,196,5,6];
    function panel(u,v,a,across,up,back,print,light){
      const [sx,sy,sw,sh]=print,first=positions.length/3;
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        positions.push(x+u+across*i,y+v+up*j,z+a+back*(across===0?i:j));
        uv.push((slot+(sx+i*sw)/cell)/3,1-(run+(sy+(1-j)*sh)/cell)/3);
        shade.push(light,light,light);
      }
      indices.push(first,first+1,first+2,first,first+2,first+3);
    }
    panel(-w,0,0,width,h,0,front,1);
    for(const s of [-1,1]){
      panel(w*s,0,s===1?0:-d,0,h,-d*s,front,.69);
    }
    const stamp=count===6?146:count===12?209:272,tag=carrier?.033:.046;
    panel(.008-w,h-tag-.006,.001,tag,tag,0,[stamp,197,58,60],1);
    panel(w-.01-1.55*tag,.008,.001,1.55*tag,tag*.77,0,[146,266,123,65],1);
    panel(w,0,-d,-width,h,0,front,.82);
    if(carrier){
      panel(-w,0,-d/2,width,.195,0,ink,.88);
      for(const a of [-w,.041])panel(a,.195,-d/2,w-.041,.027,0,ink,.95);
      panel(-w,.222,-d/2,width,.017,0,ink,.98);
      panel(-w,.239,-d/2,width,.003,0,solid,.88);
    }else{
      panel(-w,h,0,width,0,-d,front,.86);
      panel(-w,h+.0005,-d/2,width,0,-.004,ink,.41);
      panel(-w,h-.002,.0006,width,.002,0,solid,.9);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    g.setIndex(indices);
    const display=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide}));
    k.scene.add(display);
    return display;
  }
  return {pack,finish};
}

export function beerStock(k,face,shelves,feature){
  const map=printRun(k.THREE,face),cases=packs(k,map);
  const bottles=[],cans=[];
  // Leave a quiet margin on each side for the silver door frames.
  for(const {number,slot,x,width} of face.doors){
    const open=width-.126;
    // Each pair tells one story. Odd doors hold individual cans and
    // bottles. Even doors have six-packs and 12- and 24-can cartons.
    const order=number%2?
      ['glass','can','glass','can','glass','stack']:
      ['case','sleeve','carrier','carrier','sleeve','sleeve'];
    if(number%2&&slot===1)[order[3],order[4]]=[order[4],order[3]];
    shelves.forEach((y,row)=>{
      if(feature?.door.number===number && feature.row===row)return;
      const mode=order[row],run=(slot+row+number)%3;
      const z=face.z-.165;
      const green=face.id==='lager'&&slot!==2;
      if(mode==='case'||mode==='sleeve'){
        const count=mode==='case'?24:12;
        for(let i=0;i<2;i++)for(let j=0;j<(count===24?1:2);j++)for(let layer=0;layer<2;layer++){
          cases.pack(slot,(run+i)%3,x+(i-.5)*open/2,y+j*.137,z-layer*.246,open/2-.016,count);
        }
      }else if(mode==='carrier'){
        for(let i=0;i<3;i++){
          const u=x+open*(i-1)/3,style=(run+i)%3;
          cases.pack(slot,style,u,y,z,open/3-.009,6);
          for(let a=-1;a<=1;a++)for(let b=0;b<2;b++){
            bottles.push({x:u+a*.071,y,z:z-.039-b*.077,radius:.033,height:.228,slot,run:style,tint:green&&style!==1?1:0});
          }
        }
      }else{
        const glass=mode==='glass',stacked=mode==='stack';
        const n=glass?9:10,step=open/n,depth=mobileGraphics?2:3;
        for(let i=0;i<n;i++)for(let layer=0;layer<depth;layer++)for(let j=0;j<(stacked?2:1);j++){
          const style=(run+Math.floor(3*i/n))%3;
          const height=glass?.242+.02*style:stacked?.133:.178+.016*style;
          (glass?bottles:cans).push({
            x:x+(i-(n-1)/2)*step,y:y+j*height,z:z-.046-.081*layer,
            radius:step*.46,height,slot,run:style,tint:green&&style!==1?1:0
          });
        }
      }
    });
  }
  cases.finish();
  singles(k,face,map,false,bottles);
  singles(k,face,map,true,cans);
}


export function varietyPacks(k,face,shelves){
  const map=printRun(k.THREE,face),cases=packs(k,map),refill=packs(k,map);
  for(const {slot,x,width,number} of face.doors){
    if(slot)continue;
    const count=number%2?12:24;
    shelves.forEach((y,row)=>{
      for(const side of [-1,1])for(let layer=0;layer<2;layer++)for(let j=0;j<24/count;j++)
        (number===13&&layer&&row===3?refill:cases).pack(slot,(row+j+side+1)%3,x+side*.176,y+j*.137,face.z-.165-layer*.246,(width-.16)/2,count);
    });
  }
  cases.finish();
  const cartons=refill.finish();
  cartons.name='Door 13 · October stock';
  cartons.visible=false;
  k.discover({x:face.doors[0].x,z:-14.86,y:1.31,w:face.doors[0].width,d:.03,h:2.62,front:-1,
    name:'Load door 13',kind:'Rear shelf · Rotate 12-packs',action:'Rotate stock',
    detail:'It’s August. The two lots of identical beer variety packs are both in date. September arrived today. October arrived yesterday. Which best-before date should face the shopper?',
    activity(container,redraw){
      const result=document.createElement('p');
      result.setAttribute('role','status');
      const update=()=>{
        result.textContent=cartons.visible?
          'September faces the glass. The October cartons now fill the gap behind them. Rotate by earliest date first. If dates match, sell the first delivery first (FIFO).':
          'Follow the best-before dates first. The later delivery can have the shorter shelf life. Try again.';
        redraw();
      };
      for(const month of ['September','October']){
        const choice=document.createElement('button');
        choice.type='button';choice.textContent=month;
        choice.onclick=()=>{cartons.visible=month==='September';update()};
        container.append(choice);
      }
      container.append(result);
      if(cartons.visible)update();
    }});
}

// Use the sales-floor print runs and pack dimensions on the reserve racks.
export function backstock(k,banks){
  const ale=banks.find(f=>f.id==='ale'),map=printRun(k.THREE,ale);
  const carriers=packs(k,map),bottles=[];
  for(let row=0;row<2;row++)for(let j=-7;j<=7;j++){
    const x=-8+j*.254,y=.18+.87*row,z=-19.94,slot=Math.floor((j+7)/5);
    carriers.pack(slot,row,x,y,z,.239,6);
    for(let i=-1;i<=1;i++)for(let a=0;a<2;a++)
      bottles.push({x:x+.072*i,y,z:z-.04-a*.077,radius:.033,height:.228,slot,run:row,tint:0});
  }
  carriers.finish();
  singles(k,{x:-8,z:-19.8},map,false,bottles);
  const boxes=packs(k,printRun(k.THREE,banks.find(f=>f.id==='cold-packs')));
  for(const count of [12,24]){
    const center=count===12?-3:2;
    for(let j=-5;j<=5;j++)for(let row=0;row<2;row++){
      const tiers=count===12?4:2;
      for(let a=0;a<tiers;a++)for(let b=0;b<2;b++)
        boxes.pack(0,(j+6+row)%3,center+.354*j,.18+.87*row+a*(count===12?.138:.275),-19.94-b*.25,.343,count);
    }
  }
  boxes.finish();
}
