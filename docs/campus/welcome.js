import {paintContext,paintedTexture} from './surface-texture.js';
// The processional road on the west bank follows the river to the court.
export function welcome(k) {
  const {THREE:T,cyl,rod,box,mesh,ball,ground,block,beacon}=k;
  const {sin,cos,PI}=Math;
  const paper=0xffecd0, jade=0x154641, gold=0xe0a94a, dark=0x312823, lime=0xd3b48e;
  const bulb=new T.MeshBasicMaterial({color:0xffe69e});
  function lettering(x,y,z,w,h,heading,line='',bg='#103e39'){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=Math.round(1024*h/w);
    const ctx=paintContext(canvas),n=canvas.height;
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,n);
    for(const t of [7,17]){
      ctx.strokeStyle=t===7?'#ac7936':'#f5cd80';ctx.lineWidth=t===7?6:2;ctx.strokeRect(t,t,1024-t*2,n-2*t);
    }
    for(const u of [25,999])for(const v of [25,n-25]){
      ctx.fillStyle='#e3ba75';ctx.beginPath();ctx.arc(u,v,7,0,2*PI);ctx.fill();
    }
    ctx.fillStyle='#fff2cb';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.floor(n*(line?.42:.56))+'px Georgia,serif';
    ctx.fillText(heading,512,n*(line?.415:.51),912);
    if(line){
      ctx.font='bold '+Math.floor(n*.144)+'px system-ui';
      ctx.fillStyle='#f4cb81';ctx.fillText(line,512,n*.745,896);
    }
    const map=paintedTexture(canvas,4);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshBasicMaterial({map,toneMapped:false});
    mesh(new T.PlaneGeometry(w,h),mat,x,y,z);
    box(x,y,z-.079,w+.07,h+.07,.13,gold);
    box(x,y,z-.088,w+.124,h+.12,.09,dark);
  }
  const x=-12.25,z=46.8;
  for(const hand of [-1,1]){
    const X=x+hand*2.72;
    block(X,z,1.02,.97);
    for(const [y,r,h,color] of [[.56,.92,1.5,lime],[1.25,1.06,.14,paper],[1.36,.86,.09,gold],[2.58,.668,2.36,paper],
        [3.80,.8,.13,jade],[3.95,1,.19,lime],[4.1,1.06,.16,paper],[4.44,.68,.57,jade],[4.75,.85,.10,gold]]){
      box(X,y,z,r,h,r,color);
    }
    for(let i=0;i<6;i++){
      box(X,.24+i*.18,z,.948,.053,.948,0xae906a);
    }
    for(const u of [-1,1]){
      cyl(X+u*.29,2.52,z+.325,.043,.061,2.15,gold,7);
      rod([X,3.68,z+.37],[X+u*.24,3.25,z+.37],.029,gold,5);
      rod([X+u*.24,3.25,z+.37],[X,2.86,z+.37],.029,gold,5);
    }
    ball(X,5,z,.211,.31,.211,gold,12);
    const Z=z+.68;
    rod([X,3.19,z+.34],[X,3.19,Z],.045,dark,7);
    cyl(X,2.84,Z,.188,.12,.44,bulb,8);
    cyl(X,3.12,Z,.07,.24,.19,jade,8);
    cyl(X,2.59,Z,.155,.04,.16,gold,8);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      rod([X+.12*sin(a),2.62,Z+.12*cos(a)],[X+.195*sin(a),3.069,Z+.195*cos(a)],.014,dark,5);
    }
    beacon(X,2.84,Z,1.25);
    for(let i=0;i<2;i++){
      k.flowerBoxes.push({x:X+.22*hand,y:1.45,z:z+.35-i*.55,phase:PI*.94});
    }
    for(let i=0;i<3;i++){
      const b=hand*(2.72+i*.32);
      box(x+b,.29,z,.33,.5,.46,lime);
    }
  }
  for(let i=0;i<33;i++){
    const a=PI*(i+.5)/33;
    const px=x-2.667*cos(a),py=3.06+2.14*sin(a),angle=Math.atan2(2.14*cos(a),2.667*sin(a));
    box(px,py,z,.265,.38,.47,i%2?paper:lime,0,0,angle);
    box(px,py-.044,z+.244,.267,.25,.068,jade,0,0,angle);
    box(px,py-.044,z+.282,.267,.038,.024,gold,0,0,angle);
  }
  lettering(x,4.745,z+.347,4.2,.85,'Sip Studies Academy','C O M P A S S   C O U R T');
  // A miniature of the armillary waiting at the far end of the path.
  ball(x,5.62,z,.274,.274,.274,jade,16);
  for(const a of [0,1.57,2.45])mesh(new T.TorusGeometry(.394,.027,5,32),gold,x,5.62,z,a,.46);
  rod([x-.16,5.19,z],[x+.16,6.08,z],.024,gold);
  for(const [px,pz,title,line] of [
    [-14.88,37.7,'Compass Court  ↑','G U I L D S   •   S T R A I G H T   A H E A D'],
    [-14.74,19.88,'Compass Court  ↑','C A S K   ←      •      →   S T E E P'],
    [-19.69,10.8,'←  Wine works','V I N E Y A R D    •    C E L L A R'],
    [-21.5,32.9,'←  Merchant row','D I S P A T C H    •    S H O P'],
    [50.54,21.3,'Garden laboratory  ↑','E N E R G Y   G U I L D'],
    [-19.44,-31.25,'←  Orchard works','S O U R C E   G U I L D'],
    [-23.09,-15.84,'Malt house  ↑','C A S K   G U I L D'],
    [26.25,-17.6,'Botanical works  ↑','S T E E P   G U I L D'],
    [51,40.45,'Soda garden  ↑','C U L T U R E   G U I L D']
  ]){
    const y=ground(px,pz);
    block(px,pz,1.83,.18);
    for(const h of [-1,1]){
      cyl(px+.65*h,y+1,pz,.038,.064,2,dark,7);
      ball(px+.65*h,y+1.975,pz,.075,.089,.075,gold,7);
    }
    lettering(px,y+1.584,pz+.102,1.88,.52,title,line);
    beacon(px,y+2,pz,.46);
    cyl(px,y+1.91,pz,.08,.056,.13,bulb,7);
  }
  // Lantern garlands hang high enough to leave the clock tower visible.
  // The last string sits just in front of the stall, south of the rail deck.
  for(const [Z,width] of [[40,5.5],[34.8,5.5],[26.12,5.5]]){
    const pos=t=>[x+(t-.5)*width,3.92-.67*sin(t*PI),Z];
    for(const side of [-1,1]){
      const px=x+side*width*.5;
      cyl(px,1.97,Z,.054,.087,4,dark,8);block(px,Z,.18,.18);
      ball(px,4.06,Z,.093,.14,.093,gold);
    }
    for(let j=0;j<18;j++){
      const pt=pos(j/18);
      rod(pt,pos((j+1)/18),.012,jade,4);
      if(j%2){
        const [u,y,v]=pt;
        cyl(u,y-.046,v,.034,.04,.109,dark,6);
        ball(u,y-.136,v,.05,.078,.05,bulb,6);
        if(j%6===3)beacon(u,y-.136,v,.68);
      }
    }
  }
}
