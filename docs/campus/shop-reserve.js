import {reserveCases,counterBays} from './shop-layout.js';
import {paintContext,paintedTexture} from './surface-texture.js';
import {reserveStock} from './shop-reserve-stock.js';

// One sheet for the enamel headers, rail tickets, illuminated backs and sign.
// Batch the different rectangles into a single mesh on the shop scene.
function casePrint(k){
  const T=k.THREE,points=[],uv=[];
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=paintContext(canvas);
  c.textAlign='center';c.textBaseline='middle';
  function rect(x,y,w,h,ink){
    c.fillStyle=ink;c.fillRect(x,y,w,h);
  }
  function words(s,x,y,limit,font,ink){
    c.fillStyle=ink;c.font=font;c.fillText(s,x,y,limit);
  }
  function wash(y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(([p,t])=>g.addColorStop(p,t));
    rect(0,y,1024,h,g);
  }
  function lock(x,y,scale,ink){
    c.save();c.translate(x,y);c.scale(scale,scale);
    c.strokeStyle=ink;c.lineWidth=4;
    c.beginPath();c.arc(0,-5,10,Math.PI,2*Math.PI);
    c.lineTo(10,3);c.stroke();
    rect(-14,-5,28,21,ink);rect(-2,1,4,9,'#671d22');
    c.restore();
  }
  const gold='#ebc27f',cream='#fff5db';
  wash(0,200,[[0,'#491719'],[.52,'#761c2a'],[1,'#371316']]);
  for(const s of [-1,1]){
    rect(13,100+s*90,998,3,gold);
    rect(13,100+s*83,998,1,gold);
    c.save();c.translate(512,100);c.scale(s,1);
    for(let j=0;j<7;j++){
      c.beginPath();c.ellipse(374,0,91-j*6,21,Math.PI*(j-3)/15,0,2*Math.PI);
      c.lineWidth=1.2;c.strokeStyle='#d398555d';c.stroke();
    }
    lock(374,0,1.33,gold);c.restore();
  }
  words('Fine Spirits',512,81,500,'bold 92px Georgia,serif',cream);
  words('P L E A S E   A S K   F O R   A S S I S T A N C E',512,147,518,'bold 22px sans-serif',gold);

  counterBays.forEach(({name},i)=>{
    const y=204+i*72;
    wash(y,72,[[0,'#ec3d4e'],[.22,'#ce2135'],[1,'#a70b25']]);
    lock(43,y+36,1.25,cream);
    words(name.toUpperCase(),278,y+38,380,'bold 43px sans-serif',cream);
    rect(513,y,511,72,'#fff1d7');rect(513,y+54,511,18,'#68271e');
    words(name,692,y+31,305,'bold 34px Georgia,serif','#391e1b');
    for(let m=0;m<37;m++)rect(865+m*3.8,y+9,1.1+(m*73%5)*.5,36,'#251f1b');
  });
  // Gradients model the pool of warm light under each shelf. A separate
  // strip on the lip stays white even when the rest of the store is dim.
  wash(568,220,[[0,'#fff8e4'],[.14,'#e9cc97'],[.55,'#a56a44'],[1,'#392425']]);
  wash(792,230,[[0,'#ffffee'],[.22,'#ffe7be'],[.64,'#e3c293'],[1,'#977050']]);
  for(const x of [0,1024]){
    const shade=c.createLinearGradient(x,0,x?944:80,0);
    shade.addColorStop(0,'#3b1c18a1');shade.addColorStop(1,'#3b1c1800');
    rect(0,568,1024,456,shade);
  }
  function panel(x,y,z,side,w,h,left,top,width,height){
    for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
      points.push(x+side*(a-.5)*w,y+(b-.5)*h,z);
      uv.push((left+2+a*(width-4))/1024,1-(top+2+(1-b)*(height-4))/1024);
    }
  }
  function finish(){
    const map=paintedTexture(canvas,4);
    map.colorSpace=T.SRGBColorSpace;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    k.scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map})));
  }
  return {panel,finish};
}

// The tall cases have clear sides as well as glass doors. Derive the
// strip-light reflections from the same ceiling grid as the floor.
function glazing(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 world;
      varying vec3 axis;
      varying vec2 pane;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        world=(m*vec4(position,1.)).xyz;
        axis=normalize(mat3(m)*normal);
        pane=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec3 axis;
      varying vec2 pane;
      void main(){
        vec3 ray=reflect(normalize(world-cameraPosition),axis);
        vec2 ceiling=world.xz+ray.xz*(5.69-world.y)/max(.02,ray.y);
        vec2 light=vec2(2.5,0.)+5.*clamp(floor((ceiling+vec2(0.,2.5))/5.),vec2(-3.,-2.),vec2(2.));
        float r=length(max(abs(light-ceiling)-vec2(.27,.52),0.));
        float glint=.37*(1.-smoothstep(.0,.12,r))+.13*(1.-smoothstep(.0,.65,r));
        float edge=min(min(pane.x,pane.y),min(1.-pane.x,1.-pane.y));
        float incidence=clamp(abs(dot(ray,axis)),0.,1.);
        float streak=abs(dot(ray,vec3(1.,-.38,.17)));
        float band=.065*(1.-smoothstep(.02,.15,abs(streak-.39)));
        float sheen=.072+band+.24*pow(1.-incidence,3.)+.18*(1.-smoothstep(.0,.016,edge));
        gl_FragColor=vec4(mix(vec3(.57,.78,.85),vec3(1.),glint*2.),sheen+glint);
        #include <colorspace_fragment>
      }`
  });
}

export function reserveDisplays(k){
  const {THREE:T,box,cyl}=k;
  const {panel,finish}=casePrint(k),stock=reserveStock(k);
  const glass=glazing(T);
  const lacquer=new T.MeshPhongMaterial({color:0xd21d35,shininess:52,specular:0x9e5c65});
  const led=new T.MeshBasicMaterial({color:0xfffae2});
  const metal=new T.MeshPhongMaterial({color:0xc1c4c4,shininess:45,specular:0xffffff});
  const black=0x1a1c22,wine=0x741829,gold=0xe8af5e;
  for(const {id,name,detail,x,z,w,h,d,front} of [...reserveCases,...counterBays]){
    const tall=front>0,yaw=tall?0:Math.PI;
    const lip=d/2,base=tall?.266:.213,top=tall?1.9:.976,rows=tall?4:2;
    const pitch=(top-base)/rows,mid=(top+base)/2;
    const strip=204+72*counterBays.findIndex(b=>b.id===id);
    const at=t=>z+t*front;
    k.block(x,z,w,d);
    const displayHeight=tall?h:1.675;
    k.discover({x,y:displayHeight/2,z,w,h:displayHeight,d,front,reserve:id,name,detail,
      kind:tall?'Locked case · Middle crossing':'Fine spirits counter · By the entrance',
      action:tall?'Study case':'Study counter'});

    // Recessed kick plate, red enamel surround and recessed side windows.
    box(x,.072,z,w-.052,.144,d-.072,black);
    const plinth=base-.025;
    box(x,(plinth+.132)/2,z,w-.002,plinth-.132,d,lacquer);
    box(x,mid,at(-lip+.023),w-.009,top-base,.046,wine);
    box(x,(h-.014+top)/2,z,w-.002,h-.014-top,d,lacquer);
    box(x,h-.007,z,w-.003,.014,d+.019,lacquer);
    box(x,h-.016,at(lip+.001),w-.003,.004,.002,0xee6071);
    panel(x,(h+top)/2,at(lip+.002),front,tall?1.28:.887,tall?.167:.104,0,strip,512,72);
    for(const s of [-1,1]){
      const edge=x+s*(w/2-.038);
      if(tall){
        box(edge,mid,at(-lip+.054),.076,top-base,.108,lacquer);
        box(x+s*(w/2-.012),mid,z,.007,top-base,d-.17,glass);
        for(const offset of [-.24,.246])box(x+s*.731,mid,at(offset),.021,top-base,.019,metal);
      }else box(edge,mid,z,.074,top-base,d-.012,wine);
      box(edge,mid,at(lip-.049),.076,top-base,.098,lacquer);
      box(edge-s*.044,mid,at(lip-.019),.014,top-base,.028,metal);
      box(edge-s*.053,mid,at(lip-.069),.012,top-base,.016,led);
    }
    for(let j=0;j<rows;j++){
      const y=base+j*pitch;
      panel(x,y+pitch/2,at(-lip+.048),front,1.37,pitch,0,tall?568:792,1024,tall?220:230);
      box(x,y-.017,z,1.396,.022,d-.144,0x50443c);
      box(x,y-.003,z,1.398,.006,d-.14,0xf0deb9);
      box(x,y-.019,at(lip-.061),1.37,.037,.028,metal);
      box(x,y+pitch-.034,at(lip-.096),1.327,.011,.024,led);
      for(let t=-3;t<=3;t+=2){
        panel(x+t*.168,y-.018,at(lip-.044),front,.194,.029,513,strip,511,72);
      }
      stock(x,y,at(.012),yaw,1.3,id,j);
    }
    // Twin sliding panes with extruded tracks, finger pulls and cam lock.
    for(const y of [base-.028,top])box(x,y,at(lip-.016),1.35,.026,.036,metal);
    for(const s of [-1,1]){
      box(x+s*.334,mid,at(lip-.022+s*.005),.674,top-base+.012,.006,glass);
      box(x+s*.005,mid,at(lip-.015),.007,top-base,.01,0x9da7ae);
      const grip=x+s*.12;
      for(const t of [-1,1])box(grip,mid+t*.057,at(lip+.002),.021,.019,.04,metal);
      box(grip,mid,at(lip+.029),.016,.143,.02,metal);
    }
    box(x,mid,at(lip+.009),.17,.041,.027,metal);
    for(const [r,offset,color] of [[.043,.025,black],[.038,.037,gold],[.025,.048,metal]]){
      cyl(x,mid,at(lip+offset),r,r,.014,color,16,Math.PI/2);
    }
    box(x,mid,at(lip+.056),.006,.026,.003,black);

    if(!tall){
      // A second, shallower row behind the counter leaves the worktop clear.
      box(x,1.4,z+.37,w-.008,.6,.058,wine);
      panel(x,1.4,z+.338,-1,1.48,.6,0,568,1024,220);
      box(x,1.154,z+.105,w-.004,.108,.52,black);
      box(x,1.214,z+.105,w-.004,.012,.53,gold);
      stock(x,1.22,z+.091,yaw,1.3,id,2);
      box(x,1.42,z-.143,1.49,.41,.008,glass);
      for(const s of [-1,1]){
        box(x+s*.737,1.42,z-.145,.024,.42,.034,metal);
        box(x+s*.736,1.42,z+.098,.014,.406,.455,glass);
      }
      box(x,1.645,z+.1,w-.005,.06,.57,black);
      box(x,1.61,z-.125,w-.05,.012,.05,led);
    }
  }
  const {x,z}=counterBays[2];
  box(x,2.39,z+.33,7.55,1.456,.13,black);
  box(x,2.39,z+.245,7.458,1.397,.042,gold);
  panel(x,2.39,z+.219,-1,7.39,1.346,0,0,1024,200);
  finish();
  stock.finish();
}
