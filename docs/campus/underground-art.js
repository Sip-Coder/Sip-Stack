import {paintContext,paintedTexture} from './surface-texture.js';
// Painted in one atlas. Coordinates in the geometry refer to these panels,
// so an entire platform, from its floor tiles to its clock, is a single draw.
export const districts={
  Source:         [0x127686,0x74efd7],
  'Compass Court':[0x1e5472,0xffce64],
  Library:        [0x842e42,0xffab5b],
  Energy:         [0x664397,0xb1f0ff],
  Steep:          [0x126342,0xb1f98c],
  Culture:        [0xa43152,0xff9276],
  Bridge:         [0x20578c,0x70dfff],
  Stall:          [0x9d431d,0xffce65],
  Cask:           [0x672d47,0xf4a454]
};
// Small brass crests use simple silhouettes that read through the cab glass.
const crests={
  Source:'M0 -27 Q-36 11 -11 22 Q0 29 11 22 Q36 11 0 -27Z M-10 7 Q-9 14 -3 15',
  'Compass Court':'M0 -28L6 -7L24 -17L9 0L26 14L5 8L0 27L-6 8L-25 14L-10 0L-24 -17L-6 -7Z',
  Library:'M0 -11Q-12 -21 -24 -16V17Q-12 12 0 21Q12 12 24 17V-16Q12 -21 0 -11V21',
  Energy:'M7 -26L-19 5H-3L-9 26L20 -5H2Z',
  Steep:'M-15 15Q-28 -18 24 -22Q21 21 -15 15L-22 23M-15 15L12 -10',
  Culture:'M-17 -22H17Q21 5 0 5Q-21 5 -17 -22M-16 -9H16M0 5V22M-13 22H13',
  Bridge:'M-26 16V-4Q0 -28 26 -4V16H18Q0 -19 -18 16ZM-21 24H21',
  Stall:'M-24 -5L-18 -20H18L24 -5V0Q18 9 12 0Q6 9 0 0Q-6 9 -12 0Q-18 9 -24 0V-5M-19 5V20H19V5',
  Cask:'M-15 -22H15Q24 0 15 22H-15Q-24 0 -15 -22M-19 -12H19M-19 12H19M0 -22V22'
};
const {PI,sin,cos}=Math;
export function atlas(T,stations){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=paintContext(canvas),uv={};
  let seed=952;
  const noise=()=>((seed=seed*16807%2147483647)/2147483647);
  function panel(name,x,y,w,h,draw){
    uv[name]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    draw();c.restore();
  }
  function fill(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function circle(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  panel('plain',0,982,512,42,()=>fill(0,0,512,42,'white'));
  stations.forEach(({name},i)=>panel(name,0,i*88,512,88,()=>{
    c.scale(1,88/108);
    const [color]=districts[name];
    fill(0,0,512,108,'#'+color.toString(16).padStart(6,'0'));
    c.strokeStyle='#ffe79d';c.lineWidth=3;c.strokeRect(9,9,494,90);
    for(const x of [31,481]){
      c.save();c.translate(x,54);c.scale(.64,1.58);c.rotate(PI/4);
      fill(-8,-8,16,16,'#ffdc80');c.restore();
    }
    c.font='bold 70px Georgia,serif';c.textAlign='center';
    c.fillStyle='#fff5cf';c.textBaseline='middle';c.fillText(name,256,54,386);
  }));
  stations.forEach(({name},i)=>panel('crest-'+name,(i%5)*96,792+Math.floor(i/5)*94,96,94,()=>{
    fill(0,0,96,94,'#153338');
    c.translate(48,47);
    circle(0,0,43,'#ffdc86');circle(0,0,39,'#153338');
    c.lineWidth=4.4;c.lineJoin=c.lineCap='round';c.strokeStyle='#ffe1a1';
    c.stroke(new Path2D(crests[name]));
  }));
  panel('clock',512,0,256,256,()=>{
    fill(0,0,256,256,'#143536');
    c.translate(128,128);
    circle(0,0,124,'#ffc567');circle(0,0,115,'#733a1e');circle(0,0,110,'#ffeab3');
    for(let i=0;i<60;i++){
      fill(-1.6,-106,3.2,i%5?5:12,'#4e3024');c.rotate(PI/30);
    }
    c.font='bold 26px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=1;i<=12;i++)c.fillText(i,sin(i*PI/6)*78,-cos(i*PI/6)*78);
    c.rotate(-PI/3);fill(-6,-63,12,74,'#142d32');
    c.rotate(PI*2/3);fill(-4,-93,8,108,'#142d32');circle(0,0,9,'#80322a');
  });
  function stone(name,x,y,tiles){
    panel(name,x,y,256,256,()=>{
      fill(0,0,256,256,tiles?'#938a7a':'#584f4a');
      const w=tiles?32:64;
      for(let j=0;j<8;j++)for(let i=0;i<=256/w;i++){
        const px=w*i-(!tiles&&j%2?32:0),py=32*j;
        const tone=80+noise()*16;
        fill(px+1,py+1,w-2,30,'hsl(38 20% '+tone+'%)');
        fill(px+2,py+2,w-4,2,'#ffffffa0');
        fill(px+2,py+28,w-4,2,tiles?'#62493124':'#2b201736');
        fill(px+2,py+3,2,25,'#ffffff43');
      }
      for(let i=0;i<1000;i++)fill(noise()*256,noise()*256,noise()*10,1,'#49321f13');
    });
  }
  stone('brick',768,0,false);stone('tile',512,256,true);
  panel('books',768,256,256,256,()=>{
    fill(0,0,256,256,'#31181a');
    const colors=['#83542b','#772d33','#254e4f','#344368','#91492a','#456254'];
    for(let row=0;row<4;row++){
      let x=1;
      const y=64*row+57;
      while(x<256){
        const h=30+noise()*22,w=6+noise()*10;
        fill(x,y-h,w,h,colors[Math.floor(noise()*6)]);
        for(const a of [5,9,h-6])fill(x+1,y-a,w-2,1.8,'#ffd883ba');
        fill(x+1,y-h,1.5,h,'#ffffff33');x+=w+2;
      }
      fill(0,y,256,7,'#804720');fill(0,y,256,2,'#e5a75c');
    }
  });
  panel('floor',512,512,256,256,()=>{
    fill(0,0,256,256,'#fff0da');
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*64,y=j*64;
      fill(x,y,63,63,(i+j)%2?'#d5bf98':'#f2e6cf');
      c.save();c.translate(x+32,y+32);c.rotate(PI/4);
      fill(-10,-10,20,20,'#597272');fill(-6,-6,12,12,'#efbd67');c.restore();
    }
  });
  panel('slats',768,512,256,256,()=>{
    fill(0,0,256,256,'#36292a');
    for(let i=0;i<16;i++){
      fill(16*i,0,14,256,'hsl(29 55% '+(57+12*noise())+'%)');
      fill(16*i,0,2,256,'#ffda977a');
    }
    for(let i=0;i<440;i++)fill(noise()*256,noise()*256,1,noise()*60,'#39173038');
  });
  panel('glass',512,768,256,256,()=>{
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#83f5ea');g.addColorStop(.5,'#feffb4');g.addColorStop(1,'#257d64');
    fill(0,0,256,256,g);
    for(let i=-256;i<512;i+=64){
      c.strokeStyle='#10554f';c.lineWidth=6;c.beginPath();
      c.moveTo(i,0);c.lineTo(i+128,256);c.moveTo(i,0);c.lineTo(i-128,256);c.stroke();
    }
    fill(0,0,6,256,'#3e3228');fill(250,0,6,256,'#3e3228');
  });
  panel('water',768,768,256,256,()=>{
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#27bbd9');g.addColorStop(.67,'#9ce3ff');g.addColorStop(1,'#ebffff');
    fill(0,0,256,256,g);
    for(let i=0;i<500;i++)fill(noise()*256,noise()*256,noise()*7,noise()*160,noise()>.4?'#d4faff66':'#006fbd40');
  });
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  return {map,uv};
}
