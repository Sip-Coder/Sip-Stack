import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;
const wine=[
  ['Riesling','White   ·   Pale straw','#706123',0x506543,0xfadb73],
  ['Pinot rosé','Rosé   ·   Salmon','#993850',0xe39778,0xf58168],
  ['Cabernet','Red   ·   Deep ruby','#61203c',0x422735,0x8b0728]
];
// Illustrative analyses for the three comparison samples, in mg/L.
const spring=[
  ['Spring A','Ca 12 mg/L   ·   Mg 3 mg/L','#256b75'],
  ['Spring B','Ca 48 mg/L   ·   Mg 8 mg/L','#185785'],
  ['Spring C','Ca 96 mg/L   ·   Mg 24 mg/L','#395683']
];
const steel=0xeaf1f5,dark=0x536067,gold=0xffc25f,ice=0xd6f1fa;

// Reflected window panes ride across the curved surface as the camera
// moves. Incidence brightens crystal edges without a separate refraction pass.
function glaze(T,clear){
  return new T.ShaderMaterial({
    transparent:clear,depthWrite:!clear,
    side:clear?T.DoubleSide:T.FrontSide,forceSinglePass:false,
    vertexShader:`
      attribute vec4 shade;
      attribute float liquid;
      varying vec4 ink;
      varying float wine;
      varying vec3 eye, axis;
      void main(){
        vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
        axis=normalMatrix*mat3(instanceMatrix)*normal;
        eye=-p.xyz;
        ink=shade;
        wine=liquid;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 ink;
      varying float wine;
      varying vec3 eye, axis;
      void main(){
        vec3 n=normalize(axis), v=normalize(eye);
        vec3 ray=reflect(-v,n);
        float facing=clamp(abs(dot(n,v)),0.,1.);
        float edge=pow(1.-facing,3.);
        float left=abs(ray.x+.68);
        float strip=.46*(1.-smoothstep(.055,.081,left))+
                    .34*(1.-smoothstep(.012,.024,abs(ray.x+.54)))+
                    .16*(1.-smoothstep(.03,.105,abs(ray.x-.59)));
        float light=strip*smoothstep(-.65,-.12,ray.y)*smoothstep(-.1,.36,ray.z)+
                    .06*(1.-smoothstep(.0,.34,left))+
                    .35*smoothstep(.82,.98,ray.y);
        vec3 color;
        if(wine>.5){
          if(!gl_FrontFacing)discard;
          color=ink.rgb*(.44+.68*edge+.46*max(.0,n.y))+
                vec3(.97,.91,.82)*(light*.35+.011*edge);
        }else{
          color=ink.rgb*(.25+.67*facing+.22*edge)+
                vec3(.97,.96,.93)*(light+.19*edge);
        }
        gl_FragColor=vec4(color,min(1.,ink.a+.18*edge+.76*light));
        #include <colorspace_fragment>
      }`
  });
}

// A brushed metal reflection map shared by the churns and their fittings.
function reflection(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=256;
  const g=paintContext(sheet),sky=g.createLinearGradient(0,0,0,256);
  for(const [y,c] of [[0,'#827467'],[.17,'#eee4ce'],[.32,'#6f7882'],[.45,'#c2cedc'],
    [.51,'#cfd7dc'],[.54,'#726558'],[.57,'#473e37'],[.75,'#c1ad92'],[1,'#302421']])sky.addColorStop(y,c);
  g.fillStyle=sky;g.fillRect(0,0,256,256);
  for(const [x,w] of [[15,17],[51,36],[68,12],[157,48],[225,29]]){
    const strip=g.createLinearGradient(x-w,0,x+w,0);
    for(const [t,c] of [[0,'#28334100'],[.29,'#243444c4'],[.44,'#415059a8'],
      [.48,'#f1f8ffe6'],[.61,'#fffaf2e0'],[1,'#fff9f000']])strip.addColorStop(t,c);
    g.fillStyle=strip;g.fillRect(x-w,46,w*2,153);
    g.fillStyle='#fffcf9c9';
    for(let j=0;j<4;j++)g.fillRect(x+3*sin(j),42+j*29,w*.19,27);
  }
  for(let i=0;i<2300;i++){
    g.fillStyle=i%2?'#fff9e816':'#2d333915';
    g.fillRect(128+128*cos(2*i),128+128*sin(i*2.19),6+8*sin(i),.8);
  }
  const tex=paintedTexture(sheet);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

// Cards, bottle papers and churn plates share a single image. Generate it
// only for rooms with a tasting table or cellar rack.
function stationery(T){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const g=paintContext(sheet),paper='#fff2cf',foil='#d3a44f';
  g.textAlign='center';g.textBaseline='middle';
  function line(s,x,y,size,ink,width,font='Georgia,serif'){
    g.fillStyle=ink;g.font='bold '+size+'px '+font;g.fillText(s,x,y,width);
  }
  function panel(x,y,w,h,ink){
    g.fillStyle=ink;g.fillRect(x,y,w,h);
    g.strokeStyle=foil;g.lineWidth=3;g.strokeRect(x+8,y+8,w-16,h-16);
  }
  const drinks=[...wine,...spring];
  drinks.forEach(([name,detail,ink],i)=>{
    const x=i%3*340,y=i<3?0:98;
    panel(x,y,340,96,ink);
    line(name,x+170,y+32,37,paper,300);
    line(detail,x+170,y+68,26,paper,310,'Arial,sans-serif');
  });
  for(let i=0;i<12;i++){
    const [name,,ink]=drinks[i]||[i===11?'Syrup':String(2018+i-6),null,'#57253a'];
    const water=i>=3&&i<=5;
    g.save();g.translate(i%4*256,198+Math.floor(i/4)*204);
    panel(0,0,256,202,paper);
    g.strokeStyle=foil;g.lineWidth=1.3;g.strokeRect(13,13,230,176);
    // The same ridge line sits over flowing water or vineyard rows.
    g.fillStyle=ink;
    g.beginPath();g.moveTo(38,96);g.lineTo(94,43);g.lineTo(115,59);
    g.lineTo(153,29);g.lineTo(219,96);g.closePath();g.fill();
    g.strokeStyle=paper;g.lineWidth=2.5;
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(39,98-j*5);g.quadraticCurveTo(119,74-j*4,216,92-j*4);g.stroke();
    }
    if(!water)for(let j=0;j<12;j++){
      g.beginPath();g.moveTo(124,71);g.lineTo(48+j*14,98);g.stroke();
    }
    for(const d of [-1,1]){
      g.save();g.translate(128+d*92,55);g.scale(d,1);
      g.fillStyle=foil;
      for(let j=0;j<5;j++){
        g.beginPath();g.ellipse(j*4-9,j*7-19,3,8,-.66,0,2*PI);g.fill();
      }
      g.restore();
    }
    g.fillStyle=foil;g.beginPath();g.arc(119,38,9,0,PI*2);g.fill();
    line(name,128,127,42,ink,219);
    line(water?'S T I L L':i===11?'F O U N T A I N':i>=6?'V I N T A G E':'V I N E Y A R D',128,169,17,ink,210,'Arial,sans-serif');
    g.restore();
  }
  for(let i=0;i<3;i++){
    const x=i*340;
    panel(x,818,340,198,'#153d44');
    line('D A I R Y',x+170,866,41,paper,264);
    line('0'+(i+1),x+170,949,101,paper,184);
    for(const s of [-1,1]){
      g.fillStyle=foil;g.beginPath();g.arc(x+170+s*124,942,10,0,PI*2);g.fill();
    }
  }
  const map=paintedTexture(sheet,4);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map});
}

export function tasting(k){
  const {THREE:T,mesh,box,cyl,rod,ball}=k;
  const shapes=new Map();
  const glazeBottle=glaze(T,false),glass=glaze(T,true);
  let steelwork,hardware,print;
  function shape(id,make){
    if(!shapes.has(id))shapes.set(id,make());
    return shapes.get(id);
  }
  // Each cross section carries its own colour and optical density. A lip,
  // a collar and a thick foot stay in the same instanced mesh as the body.
  function turn(id,x,y,z,rows,n,finish=steelwork,scale=1){
    const geo=shape(id,()=>{
      const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r*scale,h*scale)),n);
      const colors=[],liquid=[],tint=new T.Color();
      for(let i=0;i<=n;i++)for(const [,,ink,opacity=1,pour=0] of rows){
        tint.set(ink);
        colors.push(tint.r,tint.g,tint.b);
        if(finish!==steelwork){colors.push(finish.transparent?opacity:1);liquid.push(pour)}
      }
      if(finish===steelwork)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      else{
        g.setAttribute('shade',new T.Float32BufferAttribute(colors,4));
        g.setAttribute('liquid',new T.Uint8BufferAttribute(liquid,1));
      }
      // Three indexes a lathe by longitude. Draw the entire pour before
      // the front wall so highlights cannot flicker between adjacent strips.
      if(liquid[0]){
        const contents=[],wall=[],faces=g.index.array;
        for(let i=0;i<faces.length;i+=3){
          const a=faces[i],b=faces[i+1],c=faces[i+2];
          if(liquid[a]===liquid[b]&&liquid[b]===liquid[c]){
            (liquid[a]?contents:wall).push(a,b,c);
          }
        }
        g.setIndex(contents.concat(wall));
      }
      g.computeBoundingSphere();
      return g;
    });
    mesh(geo,finish,x,y,z);
  }
  function panel(id,outline,[u,v,w,h],x,y,z,pitch=0){
    print??=stationery(T);
    const geo=shape(id,()=>{
      const g=outline(),uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(u+2+uv.getX(i)*(w-4))/1024,
        1-(v+2+(1-uv.getY(i))*(h-4))/1024);
      g.computeBoundingSphere();return g;
    });
    mesh(geo,print,x,y,z,0,pitch);
  }
  function wrap(id,r,h,angle,rect,x,y,z){
    panel(id,()=>new T.CylinderGeometry(r,r,h,20,1,true,-angle/2,angle),rect,x,y,z);
  }
  function bottle(x,y,z,tint,h=.46,row,style){
    const label=style??(row==='syrup'?11:row===undefined?2:6+row);
    const water=label>=3&&label<6;
    const n=h<.4?12:32;
    const foil=water?0x8dd4ee:[0xffd793,0xb6615c,0x8e153b][label%3];
    const color=water?ice:tint;
    // A tapered flute for Riesling, sloping Burgundy shoulders for Pinot
    // and a straight Bordeaux body with square shoulders for Cabernet.
    const type=label<3?label:2;
    const radius=[.106,.146,.132][type],neck=water?.057:[.035,.043,.043][type];
    const slope=[
      [[radius,.432],[.103,.50],[.091,.574],[.059,.672],[.042,.753],[neck,.813]],
      [[radius,.44],[.143,.493],[.133,.533],[.112,.581],[.068,.641],[.047,.697],[neck,.74]],
      [[radius,.55],[.13,.598],[.117,.64],[.088,.663],[neck+.009,.678],[neck,.699]]
    ][type];
    const heel=water?ice:new T.Color(color).multiplyScalar(.26);
    const cap=type===0?.864:.84;
    // Combine sub-pixel foil seams on the smaller library bottles.
    const collar=h<.4?[[neck+.004,.899,foil]]:[
      [neck+.004,cap+.007,foil],[neck+.004,cap+.012,gold],[neck+.004,cap+.02,gold],
      [neck+.004,cap+.023,foil],[neck+.004,.926,foil],[neck+.005,.93,gold],
      [neck+.005,.939,gold],[neck+.004,.942,foil]
    ];
    turn('b'+h+tint+label,x,y,z,[
      [0,.053,dark,.81],[radius*.83,.002,heel,.92],[radius*.94,.003,heel,.94],
      [radius,.022,heel,.74],[radius,.07,color,.14],
      ...slope.map(([r,y])=>[r,y,color,.1]),
      [neck,cap,color,.13],[neck,cap+.003,foil],...collar,[neck+.004,.947,foil],
      [neck+.01,.953,foil],[neck+.01,.991,foil],[neck+.005,1,foil],[0,1,foil]
    ],n,water?glass:glazeBottle,h);
    wrap('label'+h+label,h*(radius+.002),h*.253,2.46,
      [label%4*256,198+Math.floor(label/4)*204,256,202],x,y+h*.297,z);
    if(water){
      turn('spring',x,y,z,[[0,.018,ice,.52],[.079,.027,0x69bcd9,.52],
        [.079,.355,0xc2edff,.093],[.075,.373,ice,.14],[.054,.403,ice,.22],
        [.036,.424,ice,.1],[.036,.52,ice,.22],[.032,.516,0x87d1f2,.78],[0,.516,ice,.42]],24,glass);
    }
  }
  function vintage(x,y,z,row){
    const label=row+6;
    k.box(x,y,z,.299,.101,.018,gold);
    panel('year'+row,()=>new T.PlaneGeometry(.28,.086),
      [label%4*256+42,198+Math.floor(label/4)*204+101,172,54],x,y,z+.01);
  }
  function carafe(x,y,z){
    // Supper club serves a hibiscus infusion in an open carafe.
    const red=0xb20f32;
    turn('hibiscus',x,y,z,[
      [0,.023,red,.99,1],[.105,.023,red,.97,1],[.124,.052,red,.97,1],
      [.124,.182,red,.97,1],[.086,.271,red,.93,1],[.084,.279,0xe12748,.94,1],[0,.277,red,.95,1],
      [0,.001,ice,.26],[.109,.001,ice,.33],[.124,.009,ice,.48],[.13,.042,ice,.15],
      [.13,.182,ice,.1],[.062,.34,ice,.08],[.061,.424,ice,.08],
      [.073,.472,ice,.21],[.074,.479,ice,.56],[.069,.479,ice,.62],[.068,.472,ice,.13]
    ],30,glass);
  }
  function goblet(x,y,z,tint){
    // The same pour deepens in the centre and lightens at the meniscus.
    const body=new T.Color(tint),deep=body.clone().multiplyScalar(.38);
    const density=.965-.4*body.g-.27*body.b;
    const rim=body.clone().lerp(new T.Color(0xffb05e),.24);
    // The pour and its glass share one draw order from every viewpoint.
    // Repeat the centre points to keep the meniscus and foot normals level.
    const pour=[
      [0,.195,deep,density],[.057,.208,tint,density],[.09,.231,deep,density],
      [.106,.26,tint,density],[.111,.29,tint,density],[.11,.313,rim,.72],
      [.107,.314,rim,.89],[.104,.309,tint,density],[.083,.308,deep,density],[0,.308,deep,density],[0,.308,deep,density]
    ];
    turn('goblet'+tint,x,y,z,[
      ...pour.map(sample=>[...sample,1]),
      [0,.004,ice,.18],[0,.004,ice,.18],[.072,.001,ice,.23],[.079,.003,ice,.68],[.078,.007,ice,.35],
      [.034,.012,ice,.15],[.013,.019,ice,.39],[.007,.031,steel,.58],[.006,.159,ice,.59],
      [.008,.178,ice,.55],[.021,.191,ice,.26],[.061,.204,ice,.09],
      [.093,.229,ice,.065],[.11,.259,ice,.052],[.115,.291,ice,.062],[.112,.342,ice,.074],
      [.1,.402,ice,.06],[.084,.452,ice,.14],[.083,.455,ice,.69],[.08,.454,steel,.69],
      [.08,.449,ice,.3]
    ],32,glass);
  }
  function waterGlass(x,y,z){
    turn('tumbler',x,y,z,[
      [0,.005,ice,.49],[.061,.001,steel,.83],[.067,.009,ice,.95],
      [.068,.026,ice,.64],[.069,.037,ice,.075],[.078,.257,ice,.068],
      [.079,.261,ice,.98],[.075,.263,ice,.79],[.074,.258,ice,.26]
    ],28,glass);
    turn('water',x,y,z,[
      [0,.024,ice,.51],[.061,.022,0x74b9d0,.6],[.066,.034,ice,.18],
      [.071,.18,0xc6efff,.098],[.071,.188,ice,.72],[.067,.184,0x7dc2e8,.38],[0,.184,ice,.23]
    ],28,glass);
  }
  function flight(x,y,z,water){
    box(x,y+.018,z-.055,2.288,.036,.977,0x473028);
    box(x,y+.042,z-.055,2.256,.014,.944,0x203837);
    for(const s of [-1,1])box(x,y+.051,z-.055+s*.461,2.226,.004,.004,gold);
    for(let i=0;i<3;i++){
      const a=x+(i-1)*.73,u=a-.119,v=a+.128,b=z-.218,d=z+.184;
      const r=water?.106:.109;
      for(const [px,pz] of [[u,b],[v,d]]){
        cyl(px,y+.051,pz,r+.017,r+.017,.005,0xba8948,28);
        cyl(px,y+.055,pz,r+.011,r+.011,.006,0x0c1919,28);
      }
      bottle(u,y+.058,b,water?ice:wine[i][3],water?.663:[.743,.658,.69][i],undefined,i+(water?3:0));
      if(water)waterGlass(v,y+.058,d);
      else goblet(v,y+.058,d,wine[i][4]);
      const angle=-.58;
      box(a,y+.088,z+.539,.578,.181,.032,0xb48749,0,angle);
      panel('card'+i+water,()=>new T.PlaneGeometry(.561,.165),[340*i,water?98:0,340,96],
        a,y+.088-.017*sin(angle),z+.539+.017*cos(angle),angle);
    }
  }
  function churns(x,y,z){
    if(!steelwork){
      const matcap=reflection(T);
      steelwork=new T.MeshMatcapMaterial({matcap,vertexColors:true});
      steelwork.addEventListener('dispose',()=>matcap.dispose());
      hardware=new T.MeshMatcapMaterial({matcap,color:steel});
    }
    for(let i=0;i<3;i++){
      const a=x+(i-1)*.774;
      turn('can',a,y,z,[
        [0,.014,dark],[.25,.003,dark],[.269,.004,steel],[.275,.012,steel],
        [.275,.051,steel],[.268,.059,dark],[.253,.063,steel],[.251,.09,steel],
        [.251,.155,steel],[.257,.161,steel],[.257,.169,steel],[.251,.175,steel],
        [.251,.47,steel],[.257,.476,steel],[.257,.485,steel],[.251,.49,steel],
        [.251,.52,steel],[.245,.55,steel],[.222,.576,steel],[.164,.637,steel],
        [.155,.655,steel],[.155,.725,steel],[.164,.733,steel],[.171,.739,steel],
        [.172,.75,steel],[.169,.754,steel],[.16,.754,dark],[.152,.745,dark],[.139,.707,dark]
      ],44);
      turn('lid',a,y,z,[
        [.135,.73,dark],[.146,.749,dark],[.146,.757,dark],[.164,.76,steel],[.172,.765,steel],
        [.172,.784,steel],[.168,.791,steel],[.161,.794,steel],[.148,.793,steel],
        [.138,.801,steel],[0,.809,steel]
      ],36);
      // Bridged lid grip and two D handles on riveted shoulder brackets.
      rod([a-.076,y+.858,z],[a+.076,y+.858,z],.013,hardware,10);
      for(const s of [-1,1]){
        ball(a+s*.076,y+.858,z,.013,.013,.013,hardware);
        rod([a+s*.076,y+.858,z],[a+s*.087,y+.793,z],.013,hardware,10);
        box(a+s*.245,y+.509,z,.033,.091,.193,dark);
        rod([a+s*.331,y+.593,z-.093],[a+s*.331,y+.593,z+.093],.018,hardware,10);
        for(const t of [-1,1]){
          ball(a+s*.331,y+.593,z+t*.093,.018,.018,.018,hardware);
          rod([a+s*.25,y+.522,z+t*.074],[a+s*.331,y+.593,z+t*.093],.014,hardware,10);
          for(const h of [.49,.534])cyl(a+s*.262,y+h,z+t*.072,.009,.011,.012,hardware,10,0,0,PI/2);
        }
      }
      wrap('churn'+i,.253,.144,.986,[340*i,818,340,198],a,y+.325,z);
    }
  }
  return {flight,churns,bottle,goblet,waterGlass,vintage,carafe};
}
