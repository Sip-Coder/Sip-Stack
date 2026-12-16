// The glint is shared by all the drops. Keep the centre clear enough to
// see the river colour through it, with a reflected sky along the rim.
function waterDrop(){
  const tile=document.createElement('canvas');
  tile.width=tile.height=64;
  const c=tile.getContext('2d');
  const glass=c.createRadialGradient(30,34,3,32,32,30);
  glass.addColorStop(0,'#90fafc25');
  glass.addColorStop(.54,'#a7f4f652');
  glass.addColorStop(.76,'#3295acbb');
  glass.addColorStop(.9,'#c3faffd6');
  glass.addColorStop(1,'#ffffff00');
  c.fillStyle=glass;
  c.fillRect(0,0,64,64);
  c.lineCap='round';
  c.strokeStyle='#f5ffff';
  c.lineWidth=5;
  c.beginPath();c.arc(32,32,22,3.57,4.48);c.stroke();
  c.fillStyle='#deffff';
  c.beginPath();c.ellipse(41,47,8,4,-.52,0,Math.PI*2);c.fill();
  return tile;
}

export function riverSpray(k){
  // Below the controls and the vignette. Allocate the strip and its small
  // particle pool on the first swim, then reuse them across river crossings.
  let canvas,ctx,drop,drops,w,h,scale,age=0,duration=0,wake=0,stroke=0,exiting=false;
  const strip=.46;
  function prepare(){
    if(!canvas){
      canvas=document.createElement('canvas');
      canvas.id='river-spray';
      canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:fixed;inset:auto 0 0;width:100%;height:46%;pointer-events:none';
      document.getElementById('view').after(canvas);
      ctx=canvas.getContext('2d');
      drop=waterDrop();
      drops=Array.from({length:72},()=>({}));
    }
    const density=Math.min(devicePixelRatio,1.65,Math.sqrt(520000/(innerWidth*innerHeight*strip)));
    w=Math.round(innerWidth*density);h=Math.round(innerHeight*density*strip);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    scale=Math.min(w*.56,h);
    if(canvas.hidden)canvas.hidden=false;
  }

  // A fan of short, staggered ballistic arcs on each side of the swimmer.
  // Distances are fractions of the strip so rotation preserves the splash.
  function burst(leaving){
    if(k.state.reduced)return;
    prepare();
    age=0;exiting=leaving;duration=leaving?.31:.79;
    stroke=0;wake=0;
    const count=leaving?18:drops.length;
    for(let i=0;i<count;i++){
      const p=drops[i],side=i%2?1:-1;
      const jet=((i>>1)%4+.45*Math.random())/4;
      p.start=.105*Math.random();
      p.life=.59+.29*Math.random();
      p.x=side*(.12+.2*jet+.044*Math.random());
      p.vx=side*(.065+.15*Math.random()-.06*jet);
      p.rise=(leaving?.57:1)*(.25+.66*Math.random())*(1-.6*Math.abs(.48-jet));
      p.radius=.006+.031*Math.random()**2;
    }
  }

  // An outward travelling pair of ripples with a fine white leading edge.
  // Each crescent tapers at both ends, leaving the view ahead unobstructed.
  function ripples(strength){
    for(let i=0;i<3;i++){
      const t=(stroke+i/3)%1,fade=Math.sin(Math.PI*t);
      for(let side=-1;side<=1;side+=2){
        const x=w*(.5+side*(.123+.216*t)),y=h*(.50+.46*t+.029*Math.sin(7*t+side));
        ctx.setTransform(side*w,0,0,h,x,y);
        ctx.globalAlpha=strength*fade*.41;
        ctx.fillStyle='#c4fbff';
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.bezierCurveTo(.06,.008,.11,.048,.18,.195);
        ctx.bezierCurveTo(.107,.066,.063,.029,0,0);
        ctx.fill();
        ctx.globalAlpha=strength*fade*.74;
        ctx.fillStyle='#e7ffff';
        for(let j=1;j<=8;j++){
          const u=j/9,offset=.012*Math.sin(j*14+side*i);
          ctx.beginPath();
          ctx.ellipse(.15*u,.14*u*u+offset,.0025+.0035*u,.004,0,0,Math.PI*2);
          ctx.fill();
        }
      }
    }
  }

  function update(active,moving,dt){
    if(k.state.reduced||!active&&(!exiting||dt===0)){
      duration=wake=0;exiting=false;
    }else{
      age+=dt;
      if(age>=duration){duration=0;exiting=false}
      wake=Math.min(1,Math.max(0,wake+dt*(active&&moving?4:-3)));
    }
    if(!wake&&!duration){
      if(canvas&&!canvas.hidden)canvas.hidden=true;
      return;
    }
    prepare();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    const foam=duration&&!exiting?Math.max(0,1-age*2.6):0;
    if(wake||foam){
      stroke=(stroke+dt*(1.08+foam))%1;
      ripples(Math.min(1,wake+foam));
    }
    if(!duration)return;
    const count=exiting?18:drops.length;
    for(let i=0;i<count;i++){
      const p=drops[i],u=(age/duration-p.start)/p.life;
      if(u<=0||u>=1)continue;
      const x=w*(.5+p.x+p.vx*u),y=h*(1.035-p.rise*4*u*(1-u));
      const speed=4*p.rise*(2*u-1),r=scale*p.radius*(exiting?.89:1);
      // Shear towards the flight path and round out at the apex.
      const skew=Math.sign(p.vx)*speed*.16;
      ctx.setTransform(r,0,skew*r,r*(1+.35*Math.abs(speed)),x,y);
      ctx.globalAlpha=Math.min(1,u*9,(1-u)*3)*(exiting?.87:.97);
      ctx.drawImage(drop,-1,-1,2,2);
    }
  }
  return {enter:()=>burst(false),update,leave:()=>burst(true)};
}
