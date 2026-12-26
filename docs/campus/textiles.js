import {paintContext,paintedTexture} from './surface-texture.js';
// Bind the cloth coordinates to the relaxed garment. The moving vertex
// buffer can then bend an elbow or turn a shoulder without sliding the print.
const guilds=['Uni','Source','Cask','Steep','Energy','Culture'];
const tops=/blouse|shirt|sweater|jacket|coat|sleeve|cardigan/i;
export function tailor(T,geo,rig,spec){
  const pos=rig.positions,count=pos.length/3;
  // Normalized integer attributes keep the additional resident buffers small.
  const cloth=new Int16Array(count*4),colour=new Uint8Array(count*3);
  const dye=new T.Color(spec.thread??0xe1bd73);
  const crest=Math.max(0,guilds.indexOf(spec.guild));
  const pattern=spec.pattern??0;
  for(const g of rig.groups){
    const name=g.name;
    const apron=name==='Work shirt apron';
    const hat=name==='Sun hat',sleeve=name.startsWith('Sleeve');
    const swatch=apron?8:hat?7:tops.test(name)?pattern:/trouser|Denim/.test(name)?6:
      /scarf/.test(name)?5:/cap|Cuff/.test(name)?4:/bag|pouch|backpack|belt|boot|loafer|shoe/.test(name)?9:-1;
    if(swatch<0)continue;
    for(let i=g.from;i<g.to;i+=3){
      const x=pos[i],y=pos[i+1],z=pos[i+2],a=4*i/3;
      // Fold a continuous projection around each side seam. Only the front
      // of the bib carries embroidery, and the shoulder straps stay plain.
      let u=x+Math.sign(x)*(sleeve?-.76:-.37)*z,v=y;
      if(hat){u=x;v=z-.45*y}
      const bib=apron&&z>.028;
      if(bib){u=x;v=y-(spec.man?1.27:1.213)}
      cloth[a]=Math.round(14800*u);
      cloth[a+1]=Math.round(14800*v);
      cloth[a+2]=swatch+1;
      cloth[a+3]=bib?crest+1:0;
      colour[i]=255*dye.r;colour[i+1]=255*dye.g;colour[i+2]=255*dye.b;
    }
  }
  geo.setAttribute('stitch',new T.BufferAttribute(cloth,4));
  geo.setAttribute('dye',new T.BufferAttribute(colour,3,true));
  return {cloth,dye:colour};
}

function fabrics(){
  // Six shirtings, denim, straw, twill and leather share one mip chain
  // with the six embroidered faculty marks.
  const tile=512,canvas=document.createElement('canvas');
  canvas.width=canvas.height=tile*4;
  const ctx=paintContext(canvas);
  let seed=587;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function path(d,fill=false){
    const p=new Path2D(d);
    fill?ctx.fill(p):ctx.stroke(p);
  }
  function leaf(x,y,a,w,h){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  for(let i=0;i<16;i++){
    const ox=i%4*tile,oy=Math.floor(i/4)*tile;
    ctx.save();ctx.translate(ox,oy);ctx.beginPath();ctx.rect(0,0,tile,tile);ctx.clip();
    ctx.fillStyle=i<10?'#800000':'#000';ctx.fillRect(0,0,tile,tile);
    ctx.lineCap=ctx.lineJoin='round';
    if(i<10){
      const plane=ctx.getImageData(ox,oy,tile,tile),pixels=plane.data;
      const thread=Array.from({length:512},()=>random()-.5);
      for(let y=0,k=0;y<tile;y++)for(let x=0;x<tile;x++,k+=4){
        const a=x%8,b=y%8,slant=(x+y)%12;
        const weave=(a<4)===(b<4)?(b-4)*2.9:(a-4)*3.1;
        let tone=132+weave+thread[x]*16+thread[511-y]*15+24*(random()-.5);
        if(i===4)tone+=((x+(x%64<32?y:-y)+512)%16-8)*2.5;
        if(i===6||i===8)tone+=2.1*(slant-6);
        if(i===7)tone=122+(y%16<4?-36:6)+((x+2*y)%24)+52*(random()-.5);
        if(i===9)tone=127+52*(random()-.5)+thread[y]*7;
        pixels[k]=tone;
      }
      ctx.putImageData(plane,ox,oy);
      ctx.globalCompositeOperation='lighter';
      if(i===1||i===2||i===3||i===8){
        for(let axis=0;axis<2;axis++){
          if(axis){ctx.translate(tile,0);ctx.rotate(Math.PI/2)}
          for(let x=0;x<tile;x+=i===3?128:64){
            function line(offset,width,color){ctx.fillStyle=color;ctx.fillRect(x+offset,0,width,tile)}
            if(i===1&&!axis){line(12,5,'#00be00');line(22,1,'#009e00')}
            if(i===2)line(8,32,'#005700');
            if(i===3){line(12,48,'#004400');line(24,12,'#005600');line(71,3,'#000098');line(79,2,'#007f00')}
            if(i===8&&!axis){line(20,1,'#00002a');line(26,1,'#000020')}
          }
        }
      }
      if(i===5){
        for(let x=0;x<4;x++)for(let y=0;y<4;y++){
          ctx.save();ctx.translate(x*128+64,y*128+64);ctx.rotate((x+y)%2?.52:-.52);
          ctx.lineWidth=3;ctx.strokeStyle='#009400';ctx.fillStyle='#00a300';
          path('M1 42Q-9 14 4 -32');
          for(const s of [-1,1])for(let n=0;n<3;n++)leaf(s*14-1,17-n*18,s*.86,5,16);
          ctx.fillStyle='#0000b0';leaf(3,-36,.16,5,12);
          ctx.restore();
        }
      }
    }else{
      // Gold bullion border, laurel stitches and a different device per guild.
      ctx.translate(256,256);
      ctx.lineWidth=9;ctx.strokeStyle=ctx.fillStyle='#ffb743';
      for(const r of [183,212]){
        ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
        ctx.setLineDash([10,13]);
      }
      ctx.setLineDash([]);ctx.lineWidth=13;ctx.strokeStyle=ctx.fillStyle='#ffe9ae';
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);ctx.lineWidth=5;path('M9 159Q158 123 143 -23');
        for(let n=0;n<7;n++)leaf(48+112*Math.sin(n*.19),147-16*n-n*n*1.5,.75+n*.21,6,16);
        ctx.restore();
      }
      if(i===10){
        path('M-84 -32H71Q67 78 0 82Q-78 79 -84 -32ZM72 -25Q141 -29 90 19L67 30M-70 99H73M-24 -63Q-56 -86 -24 -118M15 -68Q-15 -98 15 -133');
      }else if(i===11){
        path('M0 -131C-28 -70 -84 -27 -84 19A84 84 0 0 0 84 19C84 -27 28 -70 0 -131ZM-53 13Q-52 57 -16 68');
      }else if(i===12){
        for(let n=0;n<4;n++)for(let j=0;j<4-n;j++)leaf((j-(3-n)/2)*48,-44+n*44,0,20,20);
        path('M0 -73Q0 -107 42 -127');leaf(-36,-107,.54,41,17);
      }else if(i===13){
        path('M-65 87Q-121 -79 92 -105Q102 115 -65 87ZM-72 103L60 -68M-4 19L-7 -42M-25 43L30 42');
      }else if(i===14){
        path('M27 -137L-86 20H-15L-36 120L94 -47H15Z',true);
      }else{
        path('M-102 -94Q-52 -111 0 -74Q52 -111 102 -94V65Q51 47 0 87Q-51 47 -102 65ZM0 -74V87M-75 -53L-31 -44M-75 -18L-31 -9M31 -44L75 -53M31 -9L75 -18');
      }
    }
    ctx.restore();
  }
  const map=paintedTexture(canvas,4);
  map.flipY=false;return map;
}

// One immutable set of swatches serves outdoor and indoor outfits.
let swatches;
export function clothMaterial(T){
  const tex=swatches??=fabrics();
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x241b13,shininess:16});
  m.customProgramCacheKey=()=> 'uni-wardrobe-v2';
  m.onBeforeCompile=shader=>{
    shader.uniforms.clothMap={value:tex};
    shader.vertexShader='attribute vec4 stitch;attribute vec3 dye;varying vec4 cloth;varying vec3 trim;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cloth=vec4(stitch.xy/14800.,stitch.zw);
      trim=dye;
    `);
    shader.fragmentShader=`uniform sampler2D clothMap;
      varying vec4 cloth;
      varying vec3 trim;
      // Variation in the pigment radiating outwards from the pupil.
      vec3 eyePigment(vec2 p,float lid) {
        float r=length(p)*.92;
        float aa=clamp(fwidth(r)*.66,.018,.19);
        float angle=atan(p.y,p.x+.00001);
        float strokes=sin(angle*53.+3.*sin(21.*angle))+cos(98.*angle+6.*r);
        float fibres=1.+.14*strokes*(1.-smoothstep(.02,.10,aa));
        vec3 iris=pow(trim,vec3(2.2))*fibres*(1.48-.73*p.y);
        iris+=vec3(.117,.053,.007)*exp(-100.*(r-.32)*(r-.32));
        iris=mix(iris,vec3(.027,.021,.022),smoothstep(.38-aa,.55+aa,r));
        vec3 sclera=vec3(.65,.591,.536)-vec3(.05,.16,.19)*smoothstep(.7,1.42,r);
        vec3 eye=mix(iris,sclera,smoothstep(.542-aa,.542+aa,r));
        eye=mix(vec3(.009,.007,.009),eye,smoothstep(.265-aa,.265+aa,r));
        eye*=1.-.44*smoothstep(.55,1.,lid);
        vec2 gleam=p-vec2(.18,-.26);
        return eye+vec3(.31,.38,.48)*exp(-96.*dot(gleam,gleam));
      }
      float skinGrain(vec2 p) {
        vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      vec3 sampleCloth(float n,vec2 st) {
        vec2 tile=vec2(mod(n,4.),floor(n*.25));
        vec2 coord=.25*(tile+fract(st)*.993+.0035);
        #if __VERSION__ >= 300
          return textureGrad(clothMap,coord,dFdx(st)*.25,dFdy(st)*.25).rgb;
        #else
          return texture2D(clothMap,coord).rgb;
        #endif
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if (cloth.z < -1.5) {
        diffuseColor.rgb=eyePigment(cloth.xy*1.48,cloth.w*.001);
      } else if (cloth.z < -.5) {
        vec2 cm=14.8*cloth.xy;
        // Fade small features with distance to avoid dancing pixels.
        float detail=1.-smoothstep(.06,.29,length(fwidth(cm)));
        vec2 pores=cm*3.4+vec2(cloth.w);
        vec2 cell=floor(pores);
        float grain=skinGrain(cell);
        vec2 centre=.21+.58*vec2(skinGrain(cell+5.),skinGrain(cell+32.));
        float spot=1.-smoothstep(.03,.25,length(fract(pores)-centre));
        vec2 region=(abs(cm)-vec2(3.8,2.37))*vec2(.46,.64);
        float freckle=smoothstep(.68,.85,grain)*spot*exp(-dot(region,region));
        float density=.08+.42*fract(abs(cloth.w)*.017);
        diffuseColor.rgb*=1.+detail*(.026*(grain-.5)-freckle*density);
      } else if (cloth.z>.5){
        float n=floor(cloth.z+.5)-1.;
        vec3 tx=sampleCloth(n,cloth.xy*(n==7.?8.5:4.5));
        float textile=n<6.?1.:.25;
        vec3 ink=mix(diffuseColor.rgb,trim,tx.g*.73*textile);
        ink=mix(ink,vec3(.98,.84,.57),tx.b*.59*textile);
        if (cloth.w>.75 && abs(cloth.x)<.058 && abs(cloth.y)<.058) {
          vec3 crest=sampleCloth(9.+floor(cloth.w+.5),vec2(cloth.x,-cloth.y)/.116+.50);
          float fade=1.-smoothstep(.036,.105,fwidth(cloth.x)+fwidth(cloth.y));
          ink=mix(ink,crest,crest.r*.92*fade);
        }
        diffuseColor.rgb=ink*clamp(.19+tx.r*1.59,.60,1.31);
      }
    `).replace('#include <opaque_fragment>',`
      if (cloth.z<-.5 && cloth.z>-1.5) {
        // A soft contribution from indirect light under the cheekbones.
        outgoingLight+=diffuseColor.rgb*reflectedLight.indirectDiffuse*vec3(.21,.15,.12);
      }
      #include <opaque_fragment>
    `);
  };
  return m;
}
