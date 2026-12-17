import {paintContext,paintedTexture} from './surface-texture.js';

// Keep the printed sleeves and the food surfaces on one sheet. The first
// three rows wrap glass. The lower two strips follow the oven spring cuts.
const cache=new WeakMap();
const {PI,cos,sin,pow,abs}=Math;
const recipes=[
  ['RED WINE','CASK   •   VALLEY CELLAR','#2a533a','#78243f'],
  ['APPLE','ORCHARD PRESS','#ae4a20','#963123'],
  ['CITRUS','ORCHARD PRESS','#ec901a','#ab5023'],
  ['PEAR','ORCHARD PRESS','#98a344','#4b5f30'],
  ['HONEY','VALLEY APIARY','#a34009','#662c16'],
  ['HONEY','VALLEY APIARY','#f49c0e','#92461c']
];
function paint(T){
  if(typeof document==='undefined')return null;
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const c=paintContext(sheet);
  let seed=14;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  recipes.forEach(([name,source,juice,ink],i)=>{
    c.save();c.translate(i%2*512,Math.floor(i/2)*192);
    c.fillStyle=juice;c.fillRect(0,0,512,192);
    // Honey deepens towards the base of the jar. Bright streaks along
    // the side walls catch the light beyond the edge of the paper.
    const depth=c.createLinearGradient(0,0,0,192);
    depth.addColorStop(0,'#2a1305ad');depth.addColorStop(.41,'#ffda5904');
    depth.addColorStop(.87,'#2c0e0c35');depth.addColorStop(.98,'#110e13a2');
    c.fillStyle=depth;c.fillRect(0,0,512,192);
    const gleam=c.createLinearGradient(0,0,512,0);
    for(const [at,tint] of [[0,'#fff9db06'],[.21,'#12242567'],[.24,'#f5fff961'],[.262,'#fdfbe106'],
      [.68,'#f3e7b200'],[.739,'#fffee79f'],[.756,'#13130f88'],[1,'#fffee70a']])
      gleam.addColorStop(at,tint);
    c.fillStyle=gleam;c.fillRect(0,0,512,192);
    const jar=i>=4;
    c.fillStyle=i?'#b77529':ink;c.fillRect(0,0,512,36);
    for(let j=0;j<512;j+=6){
      c.fillStyle=j%12?'#fff4cb40':'#38121741';
      c.fillRect(j,6,3,25);
    }
    c.fillStyle='#f8cb72';c.fillRect(0,31,512,3);c.fillRect(0,5,512,2);
    if(!i){
      c.fillStyle='#d9a45f';c.fillRect(0,0,512,5);
      for(let j=0;j<148;j++)dot(rand()*512,rand()*4,.2+rand()*1.2,'#794321c1');
    }
    c.fillStyle='#fce8c1';c.fillRect(141,59,230,111);
    c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(148,65,216,99);
    c.fillStyle=ink;c.textAlign='center';c.font='bold 33px Georgia,serif';
    c.fillText(name,256,132,187);
    c.font='bold 14px sans-serif';c.fillText(source,256,153,186);
    c.fillStyle='#d29239';c.fillRect(168,87,53,2);c.fillRect(291,87,53,2);
    if(i===0){
      for(let row=0;row<3;row++)for(let b=0;b<3-row;b++)
        dot(246+5*row+10*b,81+9*row,4.5,ink);
      c.fillStyle='#60743d';c.beginPath();c.ellipse(263,75,7,3,-.4,0,2*PI);c.fill();
    }else if(jar){
      for(const side of [-1,1]){
        c.beginPath();c.ellipse(256+side*9,80,10,5,side*-.53,0,2*PI);c.stroke();
      }
      c.beginPath();c.ellipse(256,91,8,13,0,0,2*PI);c.fill();
      c.fillStyle=ink;
      for(const j of [86,92,98])c.fillRect(249,j,14,3);
    }else{
      dot(256,91,12,juice);if(i===3)dot(256,83,8,juice);
      c.fillStyle='#60743d';c.beginPath();c.ellipse(264,76,8,4,-.59,0,2*PI);c.fill();
    }
    c.restore();
  });
  for(let i=0;i<2;i++){
    c.save();c.translate(0,576+i*224);
    const crust=c.createLinearGradient(0,0,0,224);
    ['#59220e','#a3410d','#e18e34','#ba4d14','#d67821','#a1370d','#5e2c16']
      .forEach((t,j)=>crust.addColorStop(j/6,t));
    c.fillStyle=crust;c.fillRect(0,0,1024,224);
    c.beginPath();c.rect(0,0,1024,224);c.clip();
    for(let j=0;j<9000;j++){
      const x=rand()*1024,y=rand()*224;
      dot(x,y,.47+rand()*2.7,j%3?'#ffebbe3d':'#521a105a');
    }
    // Several nested, irregular light and dark lips along each score.
    for(let j=-1;j<=1;j++){
      c.save();c.translate(512+j*258,112);c.rotate(-.37);
      for(let n=0;n<4;n++){
        const r=[67,57,52,32][n],h=49;
        c.beginPath();
        for(let s=0;s<94;s++){
          const a=s*2*PI/94;
          c.lineTo(r*cos(a)*(.9+.14*rand())+n*3,h*sin(a));
        }
        c.closePath();c.fillStyle=['#f5ca79','#862e0c','#f1b55a','#d77e2f'][n];c.fill();
      }
      for(let g=0;g<167;g++)dot((rand()-.5)*86,(rand()-.5)*75,rand()*2.9,g%2?'#9342169d':'#fff1ac9a');
      c.restore();
    }
    c.restore();
  }
  const map=paintedTexture(sheet,3);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function provisions(k){
  if(cache.has(k))return cache.get(k);
  const T=k.THREE,map=paint(T);
  const glass=new T.MeshPhongMaterial({map,shininess:55,specular:0x858278});
  const bread=new T.MeshLambertMaterial({map});
  for(const material of [bread,glass])material.userData.fineDetail=true;
  // A separate sleeve and capsule on the bottling line allow them to
  // appear independently when the corker and labeler finish their strokes.
  function vessel(i,rows){
    const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),22);
    const uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++){
      const v=rows[j%rows.length][2];
      uv.setXY(j,(i%2*512+3+uv.getX(j)*506)/1024,1-(Math.floor(i/2)*192+v)/1024);
    }
    geo.computeBoundingSphere();return geo;
  }
  const bottle=[[0,.014,189],[.043,.008,188],[.067,0,187],[.076,.005,185],[.078,.023,182],
    [.078,.251,48],[.077,.268,47],[.069,.282,45],[.042,.305,43],[.03,.321,42],
    [.027,.329,41],[.027,.389,39],[.031,.389,38],[.031,.413,37],[.022,.413,37],[.021,.393,188],[0,.383,189]];
  const jar=[[0,.004,187],[.096,.004,185],[.109,.012,181],[.112,.022,178],[.112,.194,55],[.109,.202,51],
    [.097,.217,46],[.097,.226,44],[.11,.226,35],[.112,.233,30],[.112,.266,6],[.102,.273,5],[0,.273,5]];
  const rotating=[
    vessel(0,bottle.map(([r,h,v])=>[r,h,v>46?47+.046*v:v])),
    vessel(0,[[.033,.314,35],[.029,.372,17],[.033,.385,16],[.034,.415,7],[.028,.421,6],[.022,.421,3],[0,.421,2]]),
    vessel(0,[[.0785,.044,174],[.0785,.231,56]])
  ];
  const stock=recipes.map((_,i)=>{
    if(i>=4)return vessel(i,jar);
    const rows=bottle.slice(0,9).concat([[.03,.321,42],[.029,.365,38],[.034,.365,35],[.037,.367,31],
      [.037,.409,8],[.033,.416,4],[0,.416,4]]);
    return vessel(i,rows);
  });

  // A tapered oval loaf, scored after proofing. The groove in the crust
  // and the lighter split in the baked surface use the same coordinates.
  function loaf(long){
    const geo=new T.SphereGeometry(1,32,24),uv=geo.attributes.uv,pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const u=uv.getX(j),v=uv.getY(j);
      const t=2*v-1,r=pow(Math.max(0,1-pow(abs(t),long?5:2)),.47);
      const a=2*PI*(u-.5),d=abs(t*2+.063*a-Math.round(t*2+.063*a));
      const cut=abs(t)<.73 && abs(a)<1.25?Math.max(0,1-d*7):0;
      const w=r*(1-.117*cut+.015*cos(3*a+4*t));
      const h=cos(a)*w;
      if(long)pos.setXYZ(j,.078*w*sin(a),.402*t,.082*h);
      else pos.setXYZ(j,t*.269,.095+.165*Math.max(-.57,h),.183*w*sin(a));
      uv.setXY(j,(3+1018*v)/1024,1-(576+224*Number(long)+3+218*u)/1024);
    }
    geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
  }
  const round=loaf(false),long=loaf(true);
  // The brioche bakes in a fluted mould with a little second ball of
  // dough tucked into its crown. Map both to uncut, egg-washed crust.
  const roll=new T.LatheGeometry([[0,0],[.084,0],[.111,.085],[.122,.116],
    [.118,.147],[.088,.168],[.052,.162],[.041,.157],[.064,.184],[.057,.216],
    [.037,.239],[0,.247]].map(p=>new T.Vector2(...p)),40);
  const pos=roll.attributes.position,wrap=roll.attributes.uv;
  for(let i=0;i<wrap.count;i++){
    const u=wrap.getX(i),v=wrap.getY(i);
    const ridge=1+(v<.4?.059:.014)*cos(2*PI*10*u);
    pos.setXYZ(i,pos.getX(i)*ridge,pos.getY(i),pos.getZ(i)*ridge);
    wrap.setXY(i,.003+.132*u,1-(580+214*v)/1024);
  }
  roll.computeVertexNormals();roll.computeBoundingSphere();
  const glaze=new T.MeshPhongMaterial({map,shininess:23,specular:0x684521});
  glaze.userData.fineDetail=true;
  const knot=new T.CatmullRomCurve3([[-.139,-.088,.033],[-.022,.009,.041],[.104,.128,0],
    [.203,.091,0],[.183,-.079,0],[0,-.122,0],[-.183,-.079,0],[-.203,.091,0],
    [-.104,.128,0],[.022,.009,-.038],[.139,-.088,.033]].map(v=>new T.Vector3(...v)));
  const pretzel=new T.TubeGeometry(knot,58,.037,7);
  const uv=pretzel.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*.13+.03,1-(584+uv.getY(j)*202)/1024);
  pretzel.computeBoundingSphere();
  const api={glass,rotating,
    package(i,x,y,z,yaw,scale=1){k.mesh(stock[i],glass,x,y,z,yaw,0,0,scale)},
    loaf(x,y,z,a,s){k.mesh(round,bread,x,y,z,a,0,0,s)},
    brioche(x,y,z,a,s){k.mesh(roll,glaze,x,y,z,a,0,0,s)},
    baguette(x,y,z,a,rx,rz){k.mesh(long,bread,x,y,z,a,rx,rz)},
    pretzel(x,y,z,a){k.mesh(pretzel,bread,x,y,z,a)}
  };
  cache.set(k,api);
  return api;
}
