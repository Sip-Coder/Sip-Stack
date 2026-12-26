import {paintContext,paintedTexture,mobileGraphics} from './surface-texture.js';
import {crossings} from './world.js';
import {orchard} from './orchard.js';

function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(paintContext(canvas));
  const tex = paintedTexture(canvas,4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// The five masonry landmarks. Dimensions are in metres, with the decorated
// entrances facing down the valley. Build all the painted surfaces locally.
export function halls(k) {
  const T = k.THREE, {PI, cos, sin, hypot} = Math;
  const {box, cyl, ball, mesh, rod} = k;
  let seed = 1218;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stone = 0xe1c198, light = 0xffe3af, shadow = 0x755241, trim = 0xc19870,
        oak = 0x683f2b, iron = 0x323b39, slate = 0x3c5360, brass = 0xe5a147, gild = 0xffce6d;

  // Use the same seamless weather field on the different masonry textures
  // to break up repeating bricks and add dark run-off below ledges.
  function weatherMap() {
    const side=256, data=new Uint8Array(side*side);
    data.fill(128);
    for(let n=4;n<=side;n*=2){
      const field=Float32Array.from({length:n*n},()=> (rand()-.5)*198/Math.sqrt(n));
      const sample=(x,y)=>field[(y%n)*n+x%n];
      for(let j=0;j<side;j++){
        const y=j*n/side, t=y%1, v=Math.floor(y);
        for(let i=0;i<side;i++){
          const x=i*n/side, u=Math.floor(x), f=x%1;
          const a=sample(u,v)*(1-f)+sample(u+1,v)*f;
          const b=sample(u,v+1)*(1-f)+sample(u+1,v+1)*f;
          const index=j*side+i;
          data[index]=Math.max(0,Math.min(255,data[index]+a*(1-t)+b*t+.5));
        }
      }
    }
    const t=new T.DataTexture(data,side,side,T.RedFormat);
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;
    return t;
  }
  const weather=weatherMap();
  function masonry(color, grout, rows, cols, kind='wall') {
    const size=768;
    const map = paint(size,size,c => {
      c.fillStyle=grout; c.fillRect(0,0,size,size);
      const w=size/cols,h=size/rows,joint=rows<12?3.3:2.2;
      if(kind==='stucco'){
        c.fillStyle=color;c.fillRect(0,0,size,size);
        for(let i=0;i<2300;i++){
          c.fillStyle=i%2?'#542f1708':'#fffefa1a';
          c.fillRect(rand()*size,rand()*size,rand()*42,rand()*11);
        }
      }
      // Draw two extra courses so curved tile ends wrap at the image edge.
      for(let r=-1;r<=rows && kind!=='stucco';r++){
        const y=r*h;
        for(let i=-1;i<cols;i++){
          const x=w*(i+(r&1)*.5);
          c.save(); c.translate(x,y);
          if(kind==='wall'){
            c.beginPath();c.roundRect(0,0,w-joint,h-joint,2+rand()*4);c.clip();
            c.fillStyle=color;c.fillRect(0,0,w,h);
            const g=c.createLinearGradient(0,0,0,h);
            for(const [off,col] of [[0,'#ffeec191'],[.09,'#ffefb521'],[.26,'#fffbd500'],[.83,'#2d181619'],[1,'#321414a3']])g.addColorStop(off,col);
            c.fillStyle=g;c.fillRect(0,0,w,h);
            c.fillStyle='#ffeac768'; c.fillRect(1,0,2,h-4);
            c.fillStyle='#3c281d58'; c.fillRect(w-joint-2,2,2,h);
            for(let j=0;j<7;j++){
              c.fillStyle=j<4?'#381d140d':'#fff5d119';
              c.beginPath(); c.ellipse(rand()*w,rand()*h,rand()*w*.37,rand()*h*.16,rand()-.5,0,PI*2);c.fill();
            }
          } else {
            const clay=kind==='clay';
            c.beginPath();c.roundRect(0,0,w-.8,h-.9,[0,0,clay?2:7,clay?2:7]);c.clip();
            c.fillStyle=color;c.fillRect(0,0,w,h);
            if(clay){
              const rib=c.createLinearGradient(0,0,w,0);
              ['#4a1a17cc','#ffe1ab43','#ffdf9d90','#ffd1a825','#471b14a3','#69211231','#4e1c17a3']
                .forEach((v,i)=>rib.addColorStop(i/6,v));
              c.fillStyle=rib;c.fillRect(0,0,w,h);
            }
            const bevel=c.createLinearGradient(0,0,0,h);
            for(const [off,col] of [[0,'#0e1720c2'],[.27,'#17141f24'],[.7,'#f4f6e700'],[.92,'#e1fbfd4e'],[1,'#0d1725f4']])bevel.addColorStop(off,col);
            c.fillStyle=bevel;c.fillRect(0,0,w,h);
            c.fillStyle='#ffe7be52';c.fillRect(0,0,1.8,h);
          }
          c.globalAlpha=.04+.16*rand();c.fillStyle=rand()<.54?'#ffffd7':'#1e1310';c.fillRect(0,0,w,h);
          c.restore();
        }
      }
      // A grain layer is cheaper to paint once on the CPU than to sample on
      // every fragment, and remains visible when inspecting a doorway.
      const img=c.getImageData(0,0,size,size), p=img.data;
      let a=48511;
      for(let i=0;i<p.length;i+=4){
        a=(Math.imul(a,1664525)+1013904223)>>>0;
        const shade=(a>>>26)*.56-17;
        p[i]+=shade;p[i+1]+=shade;p[i+2]+=shade;
      }
      c.putImageData(img,0,0);
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    const mat = new T.MeshLambertMaterial({map});
    mat.onBeforeCompile = shader => {
      shader.uniforms.weather={value:weather};
      shader.uniforms.masonryTint={value:new T.Color(color)};
      shader.vertexShader = 'varying vec4 wallCoords;\n'+shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = modelMatrix * instanceMatrix;
        #endif
        vec3 p = (m * vec4(position,1.)).xyz;
        vec3 n = normalize(mat3(m) * normal);
        vec3 an = abs(n);
        vec2 steep = an.x>an.z ? p.zy : p.xy;
        // Keep each roof's courses parallel to its ridge.
        vec2 pitch = an.x>an.z ? vec2(p.z,-p.x*sign(n.x)) : vec2(p.x,-p.z*sign(n.z));
        vMapUv = (an.y>.999 ? p.xz : an.y>.62 ? pitch : steep) * .31;
        wallCoords=vec4(p.x+p.z,p.y,uv.y,1.-an.y);
      `);
      shader.fragmentShader='uniform sampler2D weather;uniform vec3 masonryTint;varying vec4 wallCoords;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        if(dot(diffuseColor.rgb,diffuseColor.rgb)<.000001) diffuseColor.rgb=masonryTint;
        vec2 q=wallCoords.xy;
        float age=texture2D(weather,q*.055).r;
        float rain=texture2D(weather,q*vec2(.49,.085)).r;
        float stain=clamp((.61-age)*.86+(.53-rain)*.25,0.,.42);
        float top=smoothstep(.86,1.,wallCoords.z)*(1.-step(1.01,wallCoords.z));
        float base=1.-smoothstep(.0,.2,wallCoords.z);
        float shade=1.04-stain-wallCoords.w*(.21*base+.36*top);
        diffuseColor.rgb *= max(.24,shade)*vec3(1.,1.+stain*.18,1.+stain*.08);
      `);
    };
    return mat;
  }
  const brick = masonry('#be6743','#d7a579',19,8),
        blocks = masonry('#e9cda4','#ae8865',9,5),
        redTile = masonry('#b35131','#582b24',10,12,'clay'),
        tiles = masonry('#415763','#1b2833',12,10,'slate');

  // An atlas of stained fanlights, paneled oak, enamel and folded pennants.
  const detail = mobileGraphics?1:k.state.quality==='high'?2:innerWidth>720?1.5:1;
  const atlas = paint(2048*detail,1024*detail,c => {
    c.scale(detail,detail);
    function circle(x,y,r,col) {
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
    }
    function line(x,y,X,Y,w,col) {
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
      c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    function shape(d,col) {
      c.fillStyle=col;c.fill(new Path2D(d));
    }
    for(let i=0;i<6;i++) {
      c.save(); c.translate(i*256,0);
      c.beginPath();c.arc(128,128,126,PI,PI*2);c.lineTo(254,511);c.lineTo(2,511);c.closePath();c.clip();
      const grad=c.createLinearGradient(0,0,60,512);
      grad.addColorStop(0,'#231a1b');
      grad.addColorStop(.38,['#74999c','#945838','#503e3b'][i%3]);
      grad.addColorStop(.85,['#413634','#ffc26a','#aa6629'][i%3]);
      grad.addColorStop(1,'#41261c'); c.fillStyle=grad;c.fillRect(0,0,256,512);
      for(let j=0;j<32;j++){
        c.fillStyle=rand()<.4?'#ffe7a825':'#1a243922';
        c.fillRect(128*rand(),512*rand(),rand()*180,rand()*40);
      }
      if(i<3){
        // Glimpses of copper flasks, pendant lights and books behind the glazing.
        c.save();
        const shine=c.createRadialGradient(156,313,12,156,313,184);
        shine.addColorStop(0,'#ffefa6f3');shine.addColorStop(.56,'#ffb8516e');shine.addColorStop(1,'#f2852400');
        c.globalAlpha=i===0?.43:.97;c.fillStyle=shine;c.fillRect(0,96,256,416);
        for(const [u,v] of [[31,247],[155,322],[223,202]]){
          const halo=c.createRadialGradient(u,v,3,u,v,49);
          halo.addColorStop(0,'#fffed4');halo.addColorStop(.34,'#ffde7985');halo.addColorStop(1,'#ffbf3000');
          c.fillStyle=halo;c.fillRect(u-50,v-50,100,100);
          line(u,129,u,v,2,'#5d3417a1');
          circle(u,v,8,'#fff0b3');line(u-9,v-9,u+9,v-9,4,'#764122');
        }
        for(const y of [369,455]){
          line(0,y,256,y,7,'#43230c9e');
          for(let j=0;j<19;j++){
            const x=rand()*256, w=4+rand()*16, h=rand()*27+5;
            c.fillStyle=rand()<.44?'#74452188':'#45221d96';
            c.fillRect(x,y-h,w,h);c.fillRect(x+w*.35,y-h-6,w*.33,9);
            c.fillStyle='#fff8d458';c.fillRect(x+1,y-h,1.6,h-3);
          }
        }
        c.restore();
      }
      c.fillStyle='#f8efbf20';c.rotate(.45);c.fillRect(186,-160,36,640);
      c.fillRect(234,-160,9,640);c.rotate(-.45);
      for(let j=1;j<8;j++) {
        const a=j*PI/8;
        line(128,128,128+128*cos(a),128-128*sin(a),4,'#34231d');
      }
      for(const r of [46,120]){
        c.strokeStyle='#3d291c';c.lineWidth=6;c.beginPath();c.arc(128,128,r,PI,2*PI);c.stroke();
      }
      const door=i>=3;
      if(door) {
        c.fillStyle=['#6c3f25','#385047','#793625'][i-3]; c.fillRect(0,126,256,386);
        for(let j=0;j<175;j++){
          const x=rand()*256,y=135+rand()*338;
          const col=rand()<.45?'#ffdda126':'#230d1529';
          line(x,y,x+rand()*2-1,y+rand()*62,rand()*2.2,col);
        }
        for(let j=0;j<140;j++){
          c.fillStyle=rand()<.45?'#ffdda114':'#230d150e';
          c.fillRect(256*rand(),126,rand()*4,386);
        }
        for(const x of [0,128]){
          for(const [y,h] of [[150,194],[370,111]]){
            c.fillStyle='#271e1c';c.fillRect(x+13,y,102,h);
            c.fillStyle='#d18d4f';c.fillRect(x+15,y+6,98,h-5);
            c.fillStyle='#472a21';c.fillRect(x+19,y+9,90,h-14);
            c.fillStyle=i===4?'#405449':'#7f4629';c.fillRect(x+22,y+13,84,h-21);
            c.strokeStyle='#c28a51'; c.lineWidth=2;c.strokeRect(x+27,y+18,74,h-31);
            for(let j=0;j<12;j++) {
              const sx=x+33+rand()*62;
              line(sx,y+20,sx+rand(),y+h*.83,rand()+.5,'#481c1277');
            }
            const cx=x+64,cy=y+h*.53;
            for(const s of [-1,1]){
              line(cx+s*22,cy,cx,cy+h*.21,1.2,'#deac69a8');
              line(cx+s*22,cy,cx,cy-h*.21,1.2,'#deac69a8');
            }
            circle(cx,cy,5,'#d69c50');circle(cx-1,cy-2,2,'#ffe4a4');
          }
          const u=x?151:105;
          circle(u,337,11,'#43271f');circle(u,335,8,'#d49027');circle(u-1,332,4,'#ffeda0');
        }
      } else {
        for(let j=1;j<6;j++)line(0,128+j*64,256,128+j*64,5,'#35251e');
        for(let j=1;j<4;j++)line(j*64,128,j*64,512,5,'#332821');
      }
      // Recess beneath the projecting lintel and warm the edges of the glazing.
      const recess=c.createRadialGradient(128,254,80,128,239,260);
      recess.addColorStop(0,'#331b1500');recess.addColorStop(1,'#22141468');
      c.fillStyle=recess;c.fillRect(0,0,256,512);
      for(const s of [-1,1]){
        const edge=c.createLinearGradient(128+s*94,0,128+s*126,0);
        edge.addColorStop(0,'#33171400');edge.addColorStop(1,'#231119b8');
        c.fillStyle=edge;c.fillRect(0,0,256,512);
      }
      for(let j=1;j<=7;j++) {
        const a=j*PI/8;
        circle(128+81*cos(a),128-81*sin(a),3.4,'#eab467');
      }
      line(128,98,128,512,10,'#34221d');line(132,98,132,512,2,'#bd8e53');
      line(0,129,256,129,11,'#211a18');line(0,135,256,135,3,'#e8b46a');
      c.restore();
    }
    c.save();c.translate(0,512);
    circle(256,256,252,'#624126');circle(256,256,244,'#d79a3b');circle(256,256,234,'#1b343b');
    circle(256,256,211,'#fff1bc');circle(256,256,130,'#a37e56');circle(256,256,126,'#ffdfa1');
    c.translate(256,256);c.textAlign='center';c.font='bold 54px Georgia,serif';
    for(const s of 'XII I II III IV V VI VII VIII IX X XI'.split(' ')){
      c.fillStyle='#372224';c.fillText(s,0,-146);
      for(let i=0;i<5;i++) {
        line(0,-203,0,-193,4,'#422823');c.rotate(PI/30);
      }
    }
    for(const [a,r] of [[-.94,110],[1.055,164]]){
      c.save();c.rotate(a);line(0,36,0,-r,14,'#1e1d25');circle(0,-r*.7,16,'#1e1d25');c.restore();
    }
    circle(0,0,23,'#271f1e');circle(0,0,14,'#dc9435');c.restore();
    for(let i=0;i<4;i++){
      c.save();c.translate(512+i*256,512);
      shape('M7 6H249V382Q236 437 128 504Q20 437 7 382Z','#f8c978');
      shape('M14 12H242V378Q232 429 128 491Q25 429 14 378Z',['#821e34','#105244','#20496a','#824233'][i]);
      const gold='#ffda8d';
      if(!i) {
        for(let j=0;j<4;j++)for(let p=0;p<=j;p++) circle(128+(p-j/2)*42,318-j*38,19,gold);
        shape('M128 175Q140 83 190 115Q193 132 167 130Q146 128 134 175M123 179Q69 182 49 107Q104 104 123 179M140 175Q185 132 218 158Q204 190 140 175',gold);
      } else if(i===1){
        shape('M120 334Q58 266 37 202Q112 206 120 299Q113 179 201 138Q206 241 129 291L125 349Z',gold);
      } else if(i===2){
        shape('M38 171Q80 153 122 194V332Q80 291 38 307M218 171Q176 153 134 194V332Q176 291 218 307',gold);
      } else {
        shape('M130 126 Q90 192 66 230 C11 376 244 370 185 230Z',gold);
      }
      const shade=c.createLinearGradient(0,0,256,0);
      [0,.35,.75,1].forEach((x,j)=>shade.addColorStop(x,j%2?'#ffe6ca16':'#260b1a3f'));
      shape('M7 6H249V382Q236 437 128 504Q20 437 7 382Z',shade);
      c.restore();
    }
    // Wisteria clusters on the remaining strip. The cutout leaves follow
    // individual strands, so daylight shows between them at the edge.
    for(let i=0;i<2;i++){
      c.save();c.translate(1536,i*512);
      for(let j=0;j<270;j++){
        const phi=rand()*2*PI, r=185*Math.sqrt(rand()), x=256+r*cos(phi), y=253+r*sin(phi);
        c.save();c.translate(x,y);c.rotate(rand()*2*PI);c.scale(.49+rand()*.51,.5+rand()*.5);
        const a=rand();
        shape('M-52 1Q-10 -54 56 0Q-27 47 -52 1',a<.4?'#314a1a':a<.6?'#455c20':a<.9?'#617520':'#728e31');
        shape('M-52 1Q-10 -54 56 0Z',a<.45?'#5b741f':a<.76?'#839c29':'#b2bb42');
        c.restore();
      }
      if(i){
        for(const [lx,ly,size] of [[157,119,.68],[263,179,.89],[363,124,.61]]){
          for(let j=0;j<31;j++){
            const t=j/31, r=size*(24-14*t),x=lx+cos(j*5)*r,y=ly+t*338*size;
            circle(x,y,r,j%2?'#a0619e':'#995799');
            circle(x-4,y-5,.84*r,j%3?'#c18ec7':'#ddaad4');
            circle(x-8,y-8,r*.47,'#f8d3df');
          }
        }
      }
      c.restore();
    }
  });
  // Bake all flat inlays into one atlas draw. Use a separate UV row for
  // the fanlights so their semicircular heads fit the arches exactly.

  const inlay = {pos:[], uv:[], indices:[], emissive:[]};
  const pools=[], dusk={value:0};
  // Sparse, local pools of reflected light. Set them against the actual
  // wall plane so a stone pier or a projecting window sill cuts the beam.
  const spill={positions:[],uv:[],indices:[],color:[]};
  function wallLight(x,y,z,w,h,a=0,power=.5){
    const n=spill.positions.length/3;
    for(const j of [0,1])for(const i of [0,1]){
      const side=(i-.5)*w;
      spill.positions.push(x+side*cos(a),y+(j-.5)*h,z-side*sin(a));
      spill.uv.push(i,j);
      spill.color.push(power,power*.78,power*.5);
    }
    spill.indices.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  function painting(id,x,y,z,w,h,a=0) {
    const px=id>=11 ? 1536 : id<6 ? id*256 : id===6 ? 0 : 512+(id-7)*256;
    const width=id===6 || id>=11 ? 512 : 256, row=id<6||id===11 ? 1 : 0;
    const radiance=id<3 ? .6+.4*rand() : id===6 ? .35 : 0;
    if(id<3||id===6)
      wallLight(x-sin(a)*.035,y+h*.48,z-cos(a)*.035,id===6?5.43:2.57*w,1.79*h,a,.64);
    if(id<3)pools.push(x+sin(a)*.26,y+h*.45,z+cos(a)*.26);
    const rows=id<6 ? [[0,0],[h-w*.5,.75],[h,1]] : [[0,0],[h,1]];
    for(const [v,t] of rows){
      const n=inlay.pos.length/3;
      for(const i of [0,1]){
        const dx=(i-.5)*w;
        inlay.pos.push(x+dx*cos(a),y+v,z-dx*sin(a));
        inlay.uv.push((px+2+i*(width-4))/2048,(2+t*508+row*512)/1024);
        // Only the fanlight of a closed door glows.
        inlay.emissive.push(id>=3 && id<6 && t===1?.87:radiance);
      }
      if(v)inlay.indices.push(n-2,n-1,n,n,n-1,n+1);
    }
  }
  function finishInlays(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(inlay.pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(inlay.uv,2));
    g.setIndex(inlay.indices);
    g.setAttribute('lamp',new T.Float32BufferAttribute(inlay.emissive,1));
    const finish=new T.MeshBasicMaterial({map:atlas,alphaTest:.42});
    finish.onBeforeCompile=shader=>{
      shader.uniforms.dusk=dusk;
      shader.vertexShader='attribute float lamp; varying float radiance;\n'+shader.vertexShader
        .replace('#include <uv_vertex>',`#include <uv_vertex>
          radiance=lamp;
        `);
      shader.fragmentShader='uniform float dusk; varying float radiance;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`#include <map_fragment>
          vec3 pane=diffuseColor.rgb;
          float lit=smoothstep(.024,.41,pane.r);
          float gold=lit*min(1.,radiance*1.14);
          vec3 day=pane+vec3(.172,.069,.017)*gold;
          vec3 night=pane*vec3(.29,.28,.39)
            +gold*vec3(1.37,.55,.121)+pane*gold*.54;
          diffuseColor.rgb=mix(day,night,dusk);
        `);
    };
    k.scene.add(new T.Mesh(g,finish));

    const surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(spill.positions,3));
    surface.setAttribute('uv',new T.Float32BufferAttribute(spill.uv,2));
    surface.setAttribute('color',new T.Float32BufferAttribute(spill.color,3));
    surface.setIndex(spill.indices);
    const diffuse=paint(192,192,c=>{
      const fade=c.createRadialGradient(96,96,1,96,96,96);
      fade.addColorStop(0,'#ffdc80');fade.addColorStop(.35,'#ff913bc2');
      fade.addColorStop(.66,'#f26f2243');fade.addColorStop(1,'#ec511000');
      c.fillStyle=fade;c.fillRect(0,0,192,192);
    });
    const bounce=new T.Mesh(surface,new T.MeshBasicMaterial({
      map:diffuse,transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending
    }));
    k.scene.add(bounce);
    // One additive pass for all the warm halos. The bulbs and mullions
    // remain geometry, and another building still occludes the light.
    const map=paint(96,96,c=>{
      const halo=c.createRadialGradient(48,48,0,48,48,48);
      halo.addColorStop(0,'#fffdcd');halo.addColorStop(.28,'#ffca6e60');halo.addColorStop(1,'#fcad4600');
      c.fillStyle=halo;c.fillRect(0,0,96,96);
    });
    const points=new T.BufferGeometry();
    points.setAttribute('position',new T.Float32BufferAttribute(pools,3));
    const glows=new T.PointsMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:4.4});
    const wash = new T.Points(points,glows);
    k.scene.add(wash);
    glows.opacity=.33;
    function illumination(){
      dusk.value=k.twilight?1:0;
      wash.visible=bounce.visible=!!k.twilight;
      lamp.color.setHex(k.twilight?0xffefad:0xffdf8f);
      bronze.color.setHex(k.twilight?0xffe9c2:0xfff9ea);
      verdigris.emissive.setHex(k.twilight?0xb37850:0x322518);
      glass.color.setHex(k.twilight?0xfff9d4:0xdeab85);
    }
    illumination();
    k.tick(()=>{if(!!k.twilight!==wash.visible)illumination()});
  }
  function frame(x,y,z,a=0) {
    const C=cos(a), S=sin(a);
    return {
      at:(u,v,d)=>[x+C*u+S*d,y+v,z-S*u+C*d],
      block:(u,v,d,w,h,l,c)=>box(x+C*u+S*d,y+v,z-S*u+C*d,w,h,l,c,a)
    };
  }
  const arches = new Map();
  function arch(x,y,z,r,t,d,c,a=0){
    const key = [r,t,d].join('/');
    if(!arches.has(key)){
      const s=new T.Shape();
      s.absarc(0,0,r+t,0,PI,false);s.absarc(0,0,r,PI,0,true);s.closePath();
      const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:r<1.3?6:11});
      g.translate(0,0,-d*.5);arches.set(key,g);
    }
    mesh(arches.get(key),c,x,y,z,a);
  }
  function opening(x,y,z,w,h,id,a=0){
    const {block,at}=frame(x,y,z,a), door=id>=3, r=w*.5, spring=h-r;
    painting(id,...at(0,0,.071),w,h,a);
    arch(...at(0,spring,.07),r-.035,.17,.28,door?light:stone,a);
    for(const s of [-1,1]){
      block((r+.045)*s,spring*.5,.07,.16,spring,.28,stone);
      block((r+.05)*s,spring,.094,.28,.15,.36,light);
    }
    block(0,h+.045,.17,.24,.33,.22,light);
    block(0,-.045,.11,w+.47,.17,.43,trim);
    if(door){
      for(const s of [-1,1]){
        block((r+.06)*s,.24,.12,.34,.51,.38,trim);
        block((r+.06)*s,.49,.14,.4,.09,.41,light);
        block((r+.046)*s,(spring+.5)*.5,.165,.074,spring-.57,.032,trim);
        block((r+.046)*s,spring-.117,.12,.223,.046,.29,shadow);
      }
    }
  }
  function pennant(x,y,z,id,a=0,h=3){
    const {block,at}=frame(x,y,z,a);
    block(0,0,.22,h*.62,.07,.07,brass);
    for(const s of [-1,1]){
      block(s*h*.23,0,.1,.07,.07,.34,iron);
      ball(...at(s*h*.31,0,.22),.09,.09,.09,gild);
    }
    painting(id,...at(0,-h,.215),h*.49,h,a);
  }
  function building(x,y,z,w,h,d,c){
    box(x,y+h/2-.24,z,w,h+.48,d,c);
    box(x,y+.35,z,w+.059,.86,d+.059,trim);
    box(x,y+.78,z,w+.11,.13,d+.11,stone);
    box(x,y+h-.34,z,w+.18,.24,d+.18,shadow);
    box(x,y+h-.14,z,w+.42,.19,d+.42,stone);
    for(const s of [-1,1]) for(const t of [-1,1]){
      const u=x+s*(w/2-.18), v=z+t*(d/2-.18);
      box(u,y+h/2,v,.55,h,.55,stone);
      for(let j=1.1;j<h-.6;j+=.89)box(u,y+j,v,.63,.37,.63,trim);
    }
  }
  // Ridge running along Z. Shape extrusion closes the gable ends behind
  // the carved fascia beams.
  function gable(x,y,z,w,h,d,wall,roof){
    const s=new T.Shape();
    s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});
    mesh(g,wall,x,y,z-d/2);
    for(const sign of [-1,1]){
      const a=-sign*Math.atan2(h,w/2),l=hypot(w*.5,h)+.95;
      box(x+sign*w/4,y+h/2+.12,z,l,.26,d+1,roof,0,0,a);
      for(const end of [-1,1]){
        box(x+sign*w/4,y+h/2-.065,z+end*(d/2+.38),l,.2,.24,oak,0,0,a);
        box(x+sign*w/4,y+h/2+.035,z+end*(d/2+.54),l,.16,.12,light,0,0,a);
      }
    }
    box(x,y+h+.17,z,.33,.19,d+1.22,slate);
  }
  function longRoof(x,y,z,w,h,d,roof){
    for(const sign of [-1,1]){
      box(x,y+h/2,z+sign*d/4,w+.85,.3,hypot(h,d/2)+.9,roof,0,sign*Math.atan2(h,d/2));
    }
    box(x,y+h+.11,z,w+1,.26,.3,shadow);
    for(const s of [-1,1]){
      const tri=new T.Shape();
      tri.moveTo(-d/2,0);tri.lineTo(d/2,0);tri.lineTo(0,h);tri.closePath();
      mesh(new T.ExtrudeGeometry(tri,{depth:.13,bevelEnabled:false}),blocks,x+s*(w/2-.06),y,z,s*PI/2);
    }
  }
  function creeper(x,y,z,a=0,n=4){
    const {at}=frame(x,y,z,a);
    for(let j=0;j<n;j++){
      const len=2+rand()*3.5, dx=(rand()-.5)*1.6;
      for(let i=0;i<len*2;i++){
        const t=i/(len*2),r=1.56*(1-t*.65);
        const p=at(dx+sin(i*.78)*.23,-i*.46-r*.4,.21+rand()*.16);
        painting(rand()<.5?12:11,...p,r,r,a+(rand()-.5)*.42);
      }
    }
  }
  function lantern(x,y,z,a=0) {
    const {at,block}=frame(x,y,z,a);
    block(0,.28,.22,.09,.08,.56,iron);
    block(0,0,.4,.24,.45,.24,lamp);
    pools.push(...at(0,0,.59));
    wallLight(...at(0,-.09,.19),3.69,5.28,a,.71);
    for(let i of [-1,1])for(let j of [-1,1]){
      block(.11*i,0,.4+.11*j,.023,.46,.023,iron);
    }
    cyl(...at(0,-.23,.4),.21,.13,.1,iron,6);
    cyl(...at(0,.25,.4),.073,.22,.14,iron,6);
    ball(...at(0,-.34,.4),.061,.084,.061,brass,6);
  }
  const lamp=new T.MeshBasicMaterial({color:0xffdf8f});
  // One small plume of steam. A single fixed local buffer powers the puffs.
  function steam(x,y,z){
    const map=paint(64,64,c=>{
      const grad=c.createRadialGradient(32,32,2,32,32,31);
      grad.addColorStop(0,'#fff');grad.addColorStop(.57,'#ffffff96');grad.addColorStop(1,'#ffffff00');
      c.fillStyle=grad;c.fillRect(0,0,64,64);
    });
    const g=new T.BufferGeometry(), count=22;
    const pos=new T.BufferAttribute(new Float32Array(count*3),3);
    g.setAttribute('position',pos);
    g.boundingSphere=new T.Sphere(new T.Vector3(1.4,2.6,0),5.6);
    const mat=new T.PointsMaterial({map,color:0xfff9ef,transparent:true,depthWrite:false,opacity:.16,size:3.9});
    const plume=new T.Points(g,mat);
    plume.position.set(x,y,z);k.scene.add(plume);
    function move(t) {
      for(let i=0;i<count;i++){
        const p=(i/count+t*.157)%1;
        pos.setXYZ(i,3*p*p+sin(p*21+i)*p,1.13*p+4.6*p*p,.28*sin(7*p+i)*p);
      }
      pos.needsUpdate=true;
    }
    move(0);
    k.tick(t=>{if(!k.state.reduced)move(t)});
  }
  function sideWindows(x,y,z,w,h,d,n,levels=2,upperDoor=false){
    for(const s of [-1,1])for(let j=0;j<levels;j++){
      for(let i=0;i<n;i++){
        const u=z + d*((i+.5)/n-.5);
        const style=~~(rand()*3);
        // Second west arch opens onto the conservatory's Upper Walk.
        if(upperDoor&&s<0&&i===1&&j===1)opening(x-w/2,4.05,u,1.93,3.49,4,-PI/2);
        else opening(x+s*w/2,y+.97+h*j/levels,u,1.41,2.86,style,s*PI/2);
      }
    }
  }
  function parapet(x,y,z,w){
    box(x,y,z,w,.18,.48,stone);
    box(x,y+.79,z,w,.14,.31,light);
    for(let i=0;i<=w/.29;i++) {
      const u=x-w*.5+i*.29;
      box(u,y+.39,z,i%8?.095:.23,.74,.19,stone);
    }
  }
  function brewery(){
    const x=-35,y=k.ground(-34,-8),z=-1;
    // Two wings flank an open brewing gallery. The copper kettle is a solid
    // turned profile behind the full-height, glazed opening.
    for(const [cx,w,doors] of [[-43,6,[-44.2,-41.8]],[-26,8,[-28.4,-25]]]){
      building(cx,y,-8,w,8.52,13.92,brick);
      longRoof(cx,y+8.52,-8,w,2.72,14,tiles);
      box(cx,y+4.12,z,w+.1,.3,.4,stone);
      for(const dx of doors){
        opening(dx,y+.11,z,1.9,3.56,3);
        opening(dx,y+4.8,z,1.47,2.98,1);
      }
      for(const off of [-1,1]){
        opening(cx+off*1.4,y+1,-14.96,1.45,2.8,0,PI);
        opening(cx+off*1.4,y+4.9,-14.96,1.45,2.8,1,PI);
      }
    }
    sideWindows(-34,y,-8,24,8.52,13.92,5);
    // The terrace opposite looks straight at the brewery's gable end.
    for(const v of [-13.55,-2.45]){
      pennant(-21.82,y+8.08,v,7,PI/2,3.48);
      creeper(-21.88,y+8.53,v+(v<-8?1.34:-1.34),PI/2,3);
    }
    for(const v of [-11.36,-8.79,-6.04,-3.54]) lantern(-21.89,y+2.28,v,PI/2);
    box(-22,y+4.11,-8,.42,.22,14,stone);
    cyl(-21.82,y+9.35,-8,.71,.71,.13,stone,20,0,0,PI/2);
    cyl(-21.71,y+9.35,-8,.51,.51,.12,oak,20,0,0,PI/2);
    cyl(-21.63,y+9.35,-8,.21,.21,.13,gild,20,0,0,PI/2);
    // Stand stone piers proud of the façade around the cellar crest.
    for(const s of [-1,1]){
      box(-25+s*1.36,y+1.4,z+.1,.35,2.8,.5,blocks);
      box(-25+s*1.36,y+2.7,z+.25,.56,.17,.4,stone);
    }
    arch(-25,y+2.67,z+.13,1.18,.36,.44,blocks);
    voussoirs(-25,y+2.67,z+.35,1.36,.36,5);
    pennant(-25,y+5.12,z+.31,7,0,1.69);
    for(const s of [-1,1])lantern(-25+s*1.36,y+2.01,z+.24);
    creeper(-22.51,y+8.96,z+.11,0,3);
    creeper(-45.15,y+8.16,z+.11,0,3);
    steam(-28.97,y+16.85,-4.3);
    for(const s of [-1,1]){
      const u=x+s*4.7;
      box(u,y+6.38,-8,.8,12.76,14.06,brick);
      box(u,y+8.4,z+.18,.64,8.3,.48,brick);
      for(const h of [4.4,8.42,12.46])box(u,y+h,z+.16,.92,.32,.71,stone);
      pennant(u+s*1.72,y+8.7,z+.44,7,0,3.9);
      creeper(u,y+10.3,z+.31,0,4);
      creeper(u,y+4.52,z+.67,0,2);
    }
    box(x,y+2.11,-8,10,4.34,14.24,blocks);
    box(x,y+4.18,z+.16,10.4,.25,1,stone);
    for(let i=-1;i<=1;i++){
      const u=x+i*2.87;
      opening(u,y+.09,z+.14,2.12,3.54,i?1:3);
      opening(u,y+.98,-15.14,1.65,2.98,0,PI);
      opening(u,y+5.68,-15,1.65,3.7,0,PI);
    }
    parapet(x,y+4.32,z+.35,9.6);
    box(x,y+8.42,-11.77,8.69,8.64,6.46,brick);
    box(x,y+8.47,-8.49,8.56,8.4,.17,0x4d2d20);
    for(let i=-3;i<=3;i++){
      box(x+i*1.15,y+8.5,-8.27,.12,8.5,.16,oak);
      for(const v of [6.5,8.5,10.5])box(x+i*1.15,y+v,-8.35,1,1.63,.2,0x915231);
    }
    gable(x,y+12.72,-8,10.25,2.8,14,brick,tiles);
    const cut = new T.Shape();
    cut.moveTo(-4.31,12.75);cut.lineTo(-4.31,8.35);
    cut.absarc(0,8.35,4.31,PI,0,true);cut.lineTo(4.31,12.75);cut.closePath();
    mesh(new T.ExtrudeGeometry(cut,{depth:1.05,bevelEnabled:false}),brick,x,y,z-1.05);
    arch(x,y+8.35,z+.12,4.17,.35,.34,stone);
    voussoirs(x,y+8.35,z+.29,4.345,.35,14);
    arch(x,y+8.35,z+.16,4.1,.12,.28,iron);
    for(let j=-4;j<=4;j++){
      const u=.88*j, h=8.35+Math.sqrt(4.12**2-u*u)-4.28;
      box(x+u,y+4.28+h/2,z,.085,h,.105,iron);
    }
    for(let j=0;j<5;j++) {
      const v=5.8+j*1.48;
      box(x,y+v,z+.04,2*Math.sqrt(4.18**2-Math.max(0,v-8.35)**2),.075,.1,iron);
    }
    cyl(x,y+13.69,z+.07,.54,.54,.34,stone,24,PI/2);
    cyl(x,y+13.69,z+.26,.36,.36,.07,oak,24,PI/2);
    const glint = paint(256,256,c=>{
      const g=c.createLinearGradient(0,0,256,0);
      const stripe=['#271217','#9b4517','#fff6b3','#c06024','#753010','#471319','#a43b17','#f49843','#fff1b7','#ffbe58','#a33715','#ffda79','#54240e'];
      stripe.forEach((col,i)=>g.addColorStop(i/(stripe.length-1),col));
      c.fillStyle=g;c.fillRect(0,0,256,256);
      // Distorted reflections of the high arched windows and hammer marks.
      for(const u of [38,68,166,203]){
        const skew=Math.sign(u-128)*7;
        for(let v=35;v<=165;v+=31){
          c.fillStyle='#fff8cb6c';
          c.fillRect(u+skew*Math.pow((v-117)/100,2),v,6,28);
        }
      }
      for(let i=0;i<2400;i++) {
        c.fillStyle=i%2?'#ffe49322':'#5e130c1c';
        c.fillRect(rand()*256,rand()*256,2+rand()*7,1.2);
      }
      const v=c.createLinearGradient(0,0,0,256);
      ['#ffefbf99','#9a480911','#fcb96155','#86301100','#490a0588'].forEach((s,i)=>v.addColorStop(i/4,s));
      c.fillStyle=v;c.fillRect(0,0,256,256);
    });
    const copper=new T.MeshMatcapMaterial({matcap:glint});
    const profile = [[0,4.18],[2.46,4.18],[2.5,4.52],[2.5,6.27],[2.45,6.5],
      [2.28,6.8],[1.9,7.15],[1.3,7.54],[.88,7.8],[.68,8.1],[.62,8.54],[.62,9.46],[0,9.46]];
    mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),copper,x,y,-4.79);
    for(const h of [4.7,5.9,6.38,8.5,9.45]){
      const r=h<7?2.55:.74;
      cyl(x,y+h,-4.79,r,r,.105,brass,32);
    }
    for(const h of [4.89,6.31,8.63,9.27]){
      const r=h<7?2.538:.689;
      cyl(x,y+h,-4.79,r,r,.048,copper,32);
    }
    // Brass inspection port with an enamel dial and bent sight tube.
    for(const [r,d,col] of [[.45,-2.34,iron],[.404,-2.26,brass],[.34,-2.21,lamp]]){
      cyl(x,y+5.4,d,r,r,.103,col,20,PI/2);
    }
    box(x+.071,y+5.47,-2.15,.283,.046,.016,iron,0,0,.8);
    rod([x-1.26,y+5.1,-2.44],[x-1.26,y+6.03,-2.44],.066,brass,10);
    for(const h of [5.1,6.03])rod([x-1.26,y+h,-2.44],[x-1.26,y+h,-2.89],.098,copper,10);
    for(let j=0;j<22;j++){
      const a=j*PI/22;
      ball(x+2.51*cos(a),y+6.14,-4.79+2.51*sin(a),.058,.058,.058,gild,6);
    }
    function pipe(points,r){
      const bends=points.map(([u,v,d])=>[x+u,y+v,d]);
      bends.forEach((p,i)=>{
        if(i)rod(bends[i-1],p,r,copper,12);
        ball(...p,r,r,r,copper,10);
      });
    }
    pipe([[0,9.4,-4.79],[0,10,-4.79],[-.4,10.42,-4.79],[-3,10.42,-4.79],[-3.44,10,-4.79],[-3.44,4.28,-4.79]],.27);
    pipe([[.35,8.89,-4.79],[2.8,8.89,-4.79],[3.2,8.52,-4.79],[3.2,4.26,-4.79]],.17);
    pipe([[-3.4,4.25,-3],[-3.4,7.7,-3],[-2.9,8.2,-3],[-2.1,8.2,-3],[-1.8,7.9,-3],[-1.8,5.6,-3]],.098);
    for(const s of [-1,1]){
      const u=x+s*2.64;
      rod([u,y+12,-3.2],[u,y+9.36,-3.2],.029,iron);
      cyl(u,y+9.37,-3.2,.093,.31,.29,brass,12);
      ball(u,y+9.17,-3.2,.189,.21,.189,lamp,8);
      pools.push(u,y+9.09,-3.06);
    }
    for(const dz of [-3.32,-6.08])box(x,y+11.76,dz,9,.16,.16,iron);
    // The springing of the great arch and the adjoining vaults are
    // illuminated at night. Keep the reflected pools inside the masonry.
    for(const dx of [-44.2,-41.8,-35,-28.4]){
      const depth=dx===-35?.39:.23;
      lantern(dx,y+3.95,z+depth);
    }
    for(const side of [-1,1]){
      lantern(x+side*4.61,y+7.42,z+.38);
      wallLight(x+side*4.54,y+8.43,z+.47,2.59,8.67,0,.47);
    }
    for(let i=-5;i<=5;i++){
      const theta=i*PI/13;
      const u=x+4.37*sin(theta), v=y+8.35+4.37*cos(theta);
      ball(u,v,z+.369,.065,.065,.068,lamp,6);
      pools.push(u,v,z+.43);
    }
    wallLight(x,y+13.63,z+.19,6.43,3.17,0,.54);
    // The dark brick recess catches reflections from the kettle.
    wallLight(x,y+7.31,-8.16,11,9,0,1.03);
    wallLight(x,y+6.41,-1.24,9.4,8.32,0,.24);
    for(const [u,v,h] of [[-28.97,-4.3,16.6],[-42.35,-10.7,13.65]]){
      cyl(u,y+h/2,v,.56,.94,h,brick,16);
      for(const dh of [0,-.43,-1.29])cyl(u,y+h+dh,v,.69,.69,.145,trim,16);
      cyl(u,y+h+.09,v,.45,.45,.07,0x3b2218,16);
    }
  }
  // The observation deck, the college pavilion and the garden lantern
  // share one pattern of chased copper. Each bay of the roof has a raised
  // standing seam, a star and a gilded lancet beaten into the metal.
  const enamel=paint(256,768,c=>{
    const ground=c.createLinearGradient(0,0,256,0);
    ['#73432a','#144144','#175554','#307a71','#28736e','#195b60','#0d393e','#73432a']
      .forEach((col,i)=>ground.addColorStop(i/7,col));
    c.fillStyle=ground;c.fillRect(0,0,256,768);
    const patina=c.createLinearGradient(0,0,0,768);
    ['#f8bf6e88','#f1d89240','#6fbbb528','#093b432a','#0633389e','#d6792b55']
      .forEach((col,i)=>patina.addColorStop(i/5,col));
    c.fillStyle=patina;c.fillRect(0,0,256,768);
    for(let j=1;j<8;j++){
      c.fillStyle='#102f339b';c.fillRect(0,j*96,256,3);
      c.fillStyle='#fff0c345';c.fillRect(0,j*96+3,256,2);
    }
    for(let i=0;i<3800;i++){
      c.fillStyle=i%2?'#77efd011':'#10091416';
      c.fillRect(rand()*256,rand()*768,rand()*17,rand()*13);
    }
    for(const edge of [0,256]){
      const band=c.createLinearGradient(edge-12,0,edge+12,0);
      ['#774015','#fabc59','#fff3ac','#e8983a','#6d3613'].forEach((col,i)=>band.addColorStop(i/4,col));
      c.fillStyle=band;c.fillRect(edge-12,0,24,768);
    }
    c.beginPath();c.moveTo(19,704);c.bezierCurveTo(19,453,128,515,128,235);
    c.bezierCurveTo(128,515,237,453,237,704);c.closePath();
    c.fillStyle='#08233666';c.fill();c.strokeStyle='#ffcc71';c.lineWidth=5;c.stroke();
    c.fillStyle='#e5a148';c.fillRect(0,711,256,9);c.fillRect(0,752,256,11);
    c.fillStyle='#ffdd87';
    for(const [x,y,w,h] of [[128,554,66,117],[49,314,14,35],[207,314,14,35],[128,143,25,66]]){
      c.beginPath();
      for(let j=0;j<16;j++){
        const a=j*PI/8,r=j%2?.2:j%4?.59:1;
        c.lineTo(x+r*w*sin(a),y+r*h*cos(a));
      }
      c.closePath();c.fill();
    }
    c.fillStyle='#935722';c.beginPath();c.arc(128,554,9,0,PI*2);c.fill();
  });
  enamel.wrapS=T.RepeatWrapping;
  const verdigris=new T.MeshPhongMaterial({
    map:enamel,emissiveMap:enamel,emissive:0x322518,specular:0xffdb81,shininess:24
  });
  // Reflected highlights move with the view across the telescope and
  // meridians. A small shared matcap carries both the sky and lamps.
  const polish=paint(256,256,c=>{
    const sky=c.createLinearGradient(0,0,0,256);
    for(const [y,hue] of [[0,'#ffd671'],[.18,'#fff0a4'],[.33,'#ebb260'],
      [.46,'#b8713d'],[.53,'#68341d'],[.57,'#9a4922'],[.72,'#ffb542'],
      [.77,'#ffda72'],[.9,'#904312'],[1,'#fed972']])sky.addColorStop(y,hue);
    c.fillStyle=sky;c.fillRect(0,0,256,256);
    for(const x of [45,68,118,195,220]){
      const streak=c.createLinearGradient(x-16,0,x+16,0);
      streak.addColorStop(0,'#ffcf6700');streak.addColorStop(.45,'#fff5adc4');
      streak.addColorStop(.68,'#ffe7955e');streak.addColorStop(1,'#ffcf6700');
      c.fillStyle=streak;c.fillRect(x-16,124,32,62+34*sin(x));
    }
    for(const [x,y,r] of [[52,71,37],[99,147,33],[222,149,26],[185,221,24]]){
      const g=c.createRadialGradient(x,y,2,x,y,r);
      g.addColorStop(0,'#fffef2');g.addColorStop(.34,'#fff1b5dc');g.addColorStop(1,'#ffe57d00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
  });
  const bronze=new T.MeshMatcapMaterial({matcap:polish});
  // The clerestory is a continuous, luminous arcade. Its narrow metal
  // divisions follow the same radial subdivision as the dome ribs above.
  const leaded=paint(384,256,c=>{
    c.fillStyle='#273038';c.fillRect(0,0,384,256);
    const band=c.createRadialGradient(192,140,9,192,140,205);
    ['#fff9bf','#ffcf69','#e58a35','#774126'].forEach((col,i)=>band.addColorStop(i/3,col));
    c.fillStyle=band;
    c.beginPath();c.moveTo(24,224);c.lineTo(24,130);
    c.bezierCurveTo(24,-7,360,-7,360,130);c.lineTo(360,224);c.closePath();
    c.fill();c.strokeStyle='#f6bb69';c.lineWidth=7;c.stroke();
    c.fillStyle='#4f2e1e';c.fillRect(20,130,344,8);
    for(let j=0;j<7;j++){
      const a=PI*j/6;
      c.beginPath();c.moveTo(192,134);c.lineTo(192+160*cos(a),134-100*sin(a));
      c.strokeStyle='#582f1f';c.lineWidth=7;c.stroke();
      if(j>0 && j<6)c.fillRect(j*54+24,130,7,94);
    }
    c.fillStyle='#f8c768';c.fillRect(0,239,384,8);c.fillRect(0,0,11,256);
  });
  leaded.wrapS=T.RepeatWrapping;
  const glass=new T.MeshBasicMaterial({map:leaded,color:0xdeab85});
  function cupola(x,y,z,r,h,drum,bays,open=false){
    const skirt=.932*r, base=y+drum;
    const arc=new T.CylinderGeometry(skirt,skirt,drum,bays*4,1,true);
    for(let j=0;j<arc.attributes.uv.count;j++)
      arc.attributes.uv.setX(j,bays*arc.attributes.uv.getX(j));
    mesh(arc,glass,x,y+drum/2,z);
    cyl(x,y,z,r*.967,r,.17,bronze,40);
    cyl(x,base,z,r,r*.979,.21,bronze,40);
    const profile=[[1,.01],[.98,.13],[.94,.27],[.874,.405],[.77,.55],
      [.64,.697],[.49,.818],[.35,.909],[.19,.97],[.067,1],[0,1]];
    const rows=open?profile.slice(0,9):profile;
    const dome=new T.LatheGeometry(rows.map(([u,v])=>new T.Vector2(u*r,v*h)),bays*8);
    const pos=dome.attributes.position,uv=dome.attributes.uv;
    // Narrow paired shoulders catch the sky at grazing angles.
    const seam=[0,.048,.19,.36,.5,.64,.81,.952];
    for(let j=0;j<pos.count;j++){
      const row=j%rows.length,col=Math.floor(j/rows.length);
      const q=Math.floor(col/8)+seam[col%8],a=q*2*PI/bays;
      const radius=rows[row][0]*r*(col%8?1:1.028);
      pos.setX(j,radius*sin(a));pos.setZ(j,radius*cos(a));
      uv.setXY(j,q,row/(profile.length-1));
    }
    dome.computeVertexNormals();
    mesh(dome,verdigris,x,base,z);
    for(let j=0;j<bays;j++){
      const a=2*PI*j/bays;
      const u=x+skirt*sin(a),v=z+skirt*cos(a);
      cyl(u,base-drum*.5,v,.057,.088,drum,bronze,6);
      if(j%2===0)pools.push(x+r*sin(a),base-drum*.45,z+r*cos(a));
    }
    if(!open){
      cyl(x,base+h,z,.19,.35,.32,bronze,12);
      cyl(x,base+h+.57,z,.028,.074,1.12,bronze,8);
      ball(x,base+h+.31,z,.21,.28,.21,bronze,10);
      ball(x,base+h+1.12,z,.111,.14,.111,lamp,8);
      pools.push(x,base+h+1.24,z);
    }
    return base+h;
  }
  function library(){
    const x=23,y=k.ground(23,-46),z=-46;
    // The 20 sides give each window and pilaster its own tangent plane.
    const count=20, R=9.6, flat=R*cos(PI/count);
    // Omit the south face below the gallery so the reading room opens
    // directly onto the footpath rather than through a separate scene.
    const gap=PI/count;
    function openDrum(radius,h,t,c,segments){
      const g=new T.CylinderGeometry(radius,radius,t,segments,1,true,gap,2*(PI-gap));
      mesh(g,c,x,y+h,z);
    }
    openDrum(R,4.55,9.5,blocks,count-1);
    const width=R*sin(gap);
    const panel=new T.Shape();
    panel.moveTo(-width,9.3);panel.lineTo(-width,3.57);
    panel.absarc(0,3.57,1.052,PI,0,true);panel.lineTo(width,3.57);
    panel.lineTo(width,9.3);panel.closePath();
    mesh(new T.ExtrudeGeometry(panel,{depth:.28,bevelEnabled:false}),blocks,x,y,z+flat-.28);
    for(const side of [-1,1]){
      box(x+side*1.29,y+1.78,z+flat-.14,.46,3.58,.28,blocks);
      box(x+side*1.18,y+1.79,z+flat-.45,.26,3.58,1.36,stone);
      box(x+side*1.18,y+3.58,z+flat-.44,.45,.19,1.4,light);
      box(x+side*2.47,y+2.41,z+8.55,2.53,4.87,.23,oak);
      box(x+side*3.85,y+2.46,z+3.06,.12,4.96,10.88,oak);
    }
    box(x,y+2.43,z-2.36,7.72,4.88,.12,oak);
    box(x,y+4.77,z+3.1,7.76,.16,10.88,oak);
    box(x,y+.007,z+3.03,7.76,.023,10.88,blocks);
    box(x,y+.009,z+9.08,2.78,.026,1.49,stone);
    box(x,y+4.69,z+8.88,2.91,.2,.91,oak);
    arch(x,y+3.57,z+flat-.44,1.022,.28,1.4,light);
    for(const [h,r,t,c] of [[.2,9.64,.5,trim],[.52,9.68,.16,light],[.75,9.62,.24,shadow],
        [5.38,9.76,.23,trim],[8.95,9.72,.36,shadow],[9.19,9.91,.24,light],[9.43,10.16,.28,stone],
        [9.65,9.85,.16,trim],[10.46,9.82,.16,stone]]){
      if(h<1)openDrum(r,h,t,c,38);
      else cyl(x,y+h,z,r,r,t,c,40);
    }
    for(let i=0;i<count;i++){
      const a=i*2*PI/count;
      const {at,block}=frame(x,y,z,a);
      const gate=i%5===0;
      if(i)opening(...at(0,gate?.09:.96,gate?9.63:flat),gate?2.04:1.74,gate?4.54:3.66,gate?4:i%3,a);
      opening(...at(0,5.74,flat),1.19,2.59,i%2,a);
      block(1.47,4.9,flat+.13,.34,8.33,.46,stone);
      block(1.47,5.22,flat+.19,.45,.085,.52,bronze);
      block(1.47,8.84,flat+.24,.61,.105,.63,bronze);
      if(!(i%2)){
        block(1.47,5.67,flat+.19,.46,.066,.51,lamp);
        wallLight(...at(1.47,5.64,flat+.46),1.67,5.87,a,.78);
      }
      for(const h of [1,5.41,8.64])block(1.47,h,flat+.18,.6,.37,.61,light);
      for(let n=-2;n<=2;n++)block(.588*n,10,9.56,.15,.86,.18,trim);
      if(i%5===0) for(const s of [-1,1])lantern(...at(1.45*s,2.52,flat+.37),a);
      if(i%5===1)pennant(...at(0,8.92,flat+.27),9,a,3.26);
      if(i%4===2)creeper(...at(1.42,8.56,flat+.29),a,3);
    }
    cyl(x,y+9.32,z,10.24,10.18,.099,bronze,40);
    cyl(x,y+10.56,z,9.84,9.83,.084,bronze,40);
    const crown=cupola(x,y+10.49,z,8.74,3.78,1.19,24,true);
    // Bronze gnomons mark the eight compass directions on the balustrade.
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const {at,block}=frame(x,y,z,a);
      block(0,10.27,9.58,.49,1.21,.49,stone);
      block(0,10.86,9.58,.58,.14,.58,bronze);
      cyl(...at(0,11.08,9.58),.13,.26,.41,bronze,8);
      ball(...at(0,11.36,9.58),.172,.221,.172,lamp,8);
      pools.push(...at(0,11.37,9.82));
    }
    const map=paint(1024,512,c=>{
      c.fillStyle='#184072';c.fillRect(0,0,1024,512);
      c.fillStyle='#b67f42';c.strokeStyle='#fdcd70';c.lineWidth=3;
      const coast=[
        [121,96,195,77,240,95,259,72,331,105,314,117,341,139,290,163,261,193,245,181,242,214,270,234,219,204,185,146,162,144,169,123,102,135],
        [266,237,312,244,341,263,367,266,343,323,312,338,279,411,274,363,281,310,249,272],
        [331,43,420,29,407,75,374,95,362,115,348,88],
        [486,151,524,120,536,84,562,75,559,110,623,67,750,37,796,82,939,75,976,111,884,123,822,165,838,207,791,217,782,245,736,212,702,208,687,250,655,202,640,194,606,225,596,194,555,158,529,163,520,140,496,174],
        [464,222,498,166,562,175,611,225,634,226,603,265,609,292,565,352,546,343,524,269,479,254],
        [790,310,825,279,849,302,864,265,900,326,864,360,839,338,794,350],
        [665,292,653,316,647,314,652,301],[900,378,924,354,911,383]
      ];
      for(const points of coast) {
        c.beginPath();
        for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
        c.closePath();c.fill();c.stroke();
      }
      c.fillStyle='#f5c9759a';
      for(let i=0;i<1024;i+=64)c.fillRect(i,0,1.6,512);
      for(let j=32;j<512;j+=32)c.fillRect(0,j,1024,j===256?4:1.5);
    });
    const globe=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x493429,specular:0xffcd81,shininess:37});
    k.tick(()=>globe.emissive.setHex(k.twilight?0xb98973:0x493429));
    const gy=crown+3.41;
    cyl(x,crown-.74,z,2.1,2.86,1.54,bronze,32);
    cyl(x,crown+.014,z,2.17,2.07,.13,lamp,32);
    cyl(x,crown+.125,z,2.32,2.17,.13,bronze,32);
    mesh(new T.SphereGeometry(4.03,54,36),globe,x,gy,z,-1.05,0,-.37);
    mesh(new T.TorusGeometry(4.43,.133,8,56),bronze,x,gy,z,-.38,0,-.37);
    mesh(new T.TorusGeometry(4.54,.095,8,56),bronze,x,gy,z,0,PI*.5,-.37);
    mesh(new T.TorusGeometry(4.78,.052,6,56),bronze,x,gy,z,.13,1.26,.73);
    rod([x-1.78,gy-4.58,z],[x+1.78,gy+4.58,z],.092,bronze);
    ball(x+1.78,gy+4.58,z,.27,.27,.27,bronze,10);
    // Inlaid markers along the tilted ecliptic, with a northern star finial.
    const ecliptic=new T.Euler(1.26,.13,.73,'YXZ');
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      const p=new T.Vector3(cos(a)*4.78,sin(a)*4.78,0).applyEuler(ecliptic);
      const r=j%4?.089:.169;
      ball(x+p.x,gy+p.y,z+p.z,r,r,r,lamp,6);
      if(!(j%4))pools.push(x+p.x,gy+p.y,z+p.z);
    }
    const starX=x+2, starY=gy+5.22;
    for(let j=0;j<4;j++)box(starX,starY,z,.099,j%2?.93:1.36,.092,bronze,0,0,j*PI/4);
    ball(starX,starY,z,.182,.182,.182,lamp,8);
    pools.push(starX,starY,z+.19);
    // Brass refractor on an equatorial mount.
    const lens=[x+8.91,gy+1.77,z+5.22], eyepiece=[x+2.77,gy-1.74,z+4.3];
    const end=t=>eyepiece.map((v,i)=>v+t*(lens[i]-v));
    for(const [u,v,h] of [[4.2,3.8,14.05],[7,3.84,12.65],[5,1.2,14.39]])
      rod([x+u,y+h,z+v],end(.42),.16,bronze);
    rod(eyepiece,lens,.39,bronze,16);
    rod(end(.62),end(1.03),.55,0x116163,16);
    for(const t of [0,.31,.64,.95,1.04])rod(end(t-.025),end(t),t<.6?.48:.64,bronze,16);
    rod(end(1.03),end(1.05),.51,0x243e54,16);
  }
  function clocktower(x,y,z){
    building(x,y,z,5.4,22.6,5.4,blocks);
    for(let i=0;i<4;i++){
      const a=i*PI*.5;
      const {at,block}=frame(x,y,z,a);
      for(const h of [1.1,7.1,12.55]){
        opening(...at(0,h,2.7),1.34,3,1,a);
      }
      painting(6,...at(0,17.52,2.73),3.92,3.92,a);
      pools.push(...at(0,19.49,2.97));
      for(const s of [-1,1]){
        block(s*2.28,22.44,2.81,.27,.157,.49,lamp);
        wallLight(...at(s*2.28,22.41,3.08),1.63,4.8,a,.66);
      }
      block(0,22.24,2.98,5.77,.099,.08,bronze);
      block(0,25.63,2.67,5.32,.087,.082,bronze);
      for(const s of [-1,1]) {
        block(s*2.29,11.55,2.75,.32,22.19,.33,stone);
        block(s*1.95,24.05,1.98,.46,3.12,.46,stone);
      }
      arch(...at(0,23.48,2.03),1.75,.44,.41,stone,a);
      for(let j=-4;j<=4;j++)block(j*.53,22.82,2.77,.17,.8,.18,trim);
    }
    for(const h of [5.3,11.33,16.5,21.77,22.47,23.22,25.52]){
      const w=h===25.52?5.34:6.1;
      box(x,y+h,z,w,.27,w,light);
      box(x,y+h-.24,z,w-.26,.22,w-.26,shadow);
    }
    cyl(x,y+23.99,z,.61,1.06,1.38,brass,12);
    cyl(x,y+24.87,z,.11,.11,1.38,iron,8);
    cyl(x,y+26.54,z,2.76,4.12,1.96,slate,4,0,PI/4);
    cyl(x,y+30.78,z,.14,2.76,6.54,tiles,4,0,PI/4);
    cyl(x,y+34.4,z,.04,.115,2.1,brass,10);
    ball(x,y+34.23,z,.32,.32,.32,lamp,8);
    pools.push(x,y+34.53,z);
    for(const i of [-1,1])for(const j of [-1,1]){
      rod([x+1.96*i,y+27.51,z+1.96*j],[x+.084*i,y+34.04,z+.084*j],.052,bronze);
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      cyl(x+2.31*s,y+26.84,z+2.31*t,.06,.48,2.84,slate,6);
      ball(x+2.31*s,y+28.29,z+2.31*t,.12,.12,.12,lamp,6);
      pools.push(x+2.31*s,y+28.37,z+2.31*t);
    }
  }
  // A leaded rose above six lancets. The fine glasswork is a single
  // cutout, with a projecting bronze grille and actual stone reveals.
  function roseWindow(x,y,z){
    const map=paint(768,848,c=>{
      const ink='#442b21', brass='#df9e4a', gold='#ffed9d';
      function circle(x,y,r,w,line,fill){
        c.beginPath();c.arc(x,y,r,0,PI*2);
        if(fill){c.fillStyle=fill;c.fill();}
        c.lineWidth=w;c.strokeStyle=line;c.stroke();
      }
      function panes(x,y,r){
        const grad=c.createRadialGradient(x,y,r*.06,x,y,r);
        grad.addColorStop(0,'#fff9b5');grad.addColorStop(.49,'#fac26f');
        grad.addColorStop(.85,'#cd6337');grad.addColorStop(1,'#69372b');
        return grad;
      }
      c.beginPath();c.arc(384,384,383,PI,PI*2);
      c.lineTo(767,848);c.lineTo(1,848);c.closePath();c.clip();
      c.fillStyle=panes(384,340,445);c.fillRect(0,0,768,848);
      c.strokeStyle='#492e25b8';c.lineWidth=4;
      for(let i=-12;i<12;i++)for(const sign of [-1,1]){
        c.beginPath();c.moveTo(i*84,0);c.lineTo(i*84+sign*695,848);c.stroke();
      }
      c.save();c.translate(384,263);
      for(let i=0;i<16;i++){
        c.rotate(PI/8);
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-515);c.lineWidth=9;c.strokeStyle=ink;c.stroke();
        circle(0,-279,16,5,ink,gold);
      }
      circle(0,0,241,18,ink,'#204749');
      circle(0,0,241,6,brass);
      circle(0,0,221,4,gold);
      for(let i=0;i<12;i++){
        c.rotate(PI/6);
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-224);c.lineWidth=9;c.strokeStyle=brass;c.stroke();
        c.beginPath();c.moveTo(0,-44);
        c.bezierCurveTo(-53,-112,-58,-180,0,-209);
        c.bezierCurveTo(58,-180,53,-112,0,-44);
        c.fillStyle=panes(0,-125,113);c.fill();
        c.lineWidth=9;c.strokeStyle=ink;c.stroke();
        c.lineWidth=3;c.strokeStyle=brass;c.stroke();
        circle(0,-165,15,4,ink,gold);
        circle(49,-185,8,3,brass,gold);
      }
      circle(0,0,69,8,ink,'#984023');
      circle(0,0,50,9,brass,gold);c.restore();
      for(let i=0;i<6;i++){
        const u=i*128+64,v=544-Math.abs(i-2.5)**2*25;
        c.beginPath();c.moveTo(u-57,848);c.lineTo(u-57,v+61);
        c.quadraticCurveTo(u-57,v,u,v-37);c.quadraticCurveTo(u+57,v,u+57,v+61);
        c.lineTo(u+57,848);c.fillStyle=panes(u,670,278);c.fill();
        c.lineWidth=19;c.strokeStyle=ink;c.stroke();
        c.lineWidth=6;c.strokeStyle=brass;c.stroke();
        c.fillStyle=ink;c.fillRect(u-4,v+20,8,465);
        circle(u,v+46,24,6,ink,gold);circle(u,v+46,12,3,brass,'#245058');
        for(let j=0;j<5;j++)c.fillRect(u-57,v+j*68+104,114,6);
      }
      for(let i=0;i<9000;i++){
        c.fillStyle=i%2?'#ffffc726':'#2a101519';
        c.fillRect(rand()*768,rand()*848,rand()*9,rand()*6);
      }
    });
    mesh(new T.PlaneGeometry(6.9,7.62),new T.MeshBasicMaterial({map,alphaTest:.4}),x,y+9.18,z+.097);
    for(let i=-2;i<=2;i++){
      const h=2.96+Math.abs(i)*.61;
      box(x+i*1.15,y+5.4+h*.5,z+.18,.103,h,.16,oak);
    }
    box(x,y+7.12,z+.2,6.89,.13,.25,oak);
    pools.push(x,y+10.58,z+.54);
    wallLight(x,y+9.66,z+.54,12.3,12.3,0,.39);
    const frieze=paint(1024,60,c=>{
      c.fillStyle='#2f4142';c.fillRect(0,0,1024,60);
      c.fillStyle='#f2c16a';c.textAlign='center';c.font='bold 45px Georgia, serif';
      c.fillText('S I P    E Q U I P',512,46);
      for(const side of [-1,1]){
        c.save();c.translate(512,30);c.scale(side,1);
        c.fillRect(219,-2,237,4);c.translate(480,0);c.rotate(PI/4);
        c.fillRect(-10,-10,20,20);c.restore();
      }
    });
    mesh(new T.PlaneGeometry(8.05,.47),new T.MeshBasicMaterial({map:frieze}),x,y+4.94,z+.36);
  }
  function voussoirs(x,y,z,r,t,n){
    for(let i=-n;i<=n;i++){
      const a=i*PI/(n*2+1);
      box(x-r*sin(a),y+r*cos(a),z,i===0?.38:.043,i===0?t+.18:t,i===0?.12:.04,
        i===0?light:trim,0,0,a);
    }
  }
  function academicCourt(){
    const x=54,z=-40,y=k.ground(x,-48);
    building(x,y,-48.36,34,10.54,15.28,blocks);
    longRoof(x,y+10.54,-48.36,34,3.38,15.28,tiles);
    sideWindows(x,y,-48.36,34,10.54,15.28,5);
    for(let i=-5;i<=5;i++){
      const u=x+2.91*i;
      if(Math.abs(i)>1){
        opening(u,y+.16,z-.72,2.1,4.5,1);
        opening(u,y+6.04,z-.72,1.8,3.53,1);
        arch(u,y+3.53,z-.06,1.24,.22,.43,stone);
        box(u-1.45,y+1.84,z-.06,.39,3.72,.47,light);
        box(u-1.45,y+3.4,z-.06,.59,.32,.58,stone);
        parapet(u,y+4.97,z-.06,2.88);
      }
      for(const v of [1.25,6.33]) opening(u,y+v,-56,1.61,3.16,0,PI);
    }
    box(x,y+4.88,z-.45,34,.3,.96,trim);
    box(x+16.01,y+1.85,z-.06,.39,3.72,.47,light);
    box(x,y+7.1,-48,9.11,14.2,16,blocks);
    gable(x,y+14.2,-48,9.15,3.18,16,blocks,tiles);
    for(let i=-1;i<=1;i++)opening(x+2.96*i,y+.14,z,2.13,4.31,3);
    box(x,y+4.98,z,9.37,.41,.68,trim);
    box(x,y+5.28,z,9.53,.19,.83,light);
    roseWindow(x,y,z);
    arch(x,y+9.54,z+.16,3.42,.42,.63,light);
    voussoirs(x,y+9.54,z+.477,3.63,.42,11);
    box(x,y+13.81,z+.12,9.34,.23,.49,stone);
    for(let j=-9;j<=9;j++)box(x+.46*j,y+13.57,z+.17,.21,.32,.26,trim);
    cyl(x,y+15.15,z+.13,.96,.96,.24,stone,20,PI/2);
    cyl(x,y+15.15,z+.27,.79,.79,.09,slate,20,PI/2);
    cyl(x,y+15.15,z+.37,.29,.29,.15,gild,16,PI/2);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      box(x-.53*sin(a),y+15.15+.53*cos(a),z+.34,.075,i%2?.24:.38,.12,brass,0,0,a);
    }
    for(const s of [-1,1]){
      box(x+s*3.62,y+7.62,z+.12,.44,4.58,.56,light);
      creeper(x+s*4.36,y+14.29,z+.21,0,6);
      creeper(x+s*4.2,y+8.67,z+.31,0,4);
      for(const u of [5.75,10.21,16.08]){
        if(s>0||u<9)creeper(x+s*u,y+5.02,z+.18,0,2);
      }
      pennant(x+s*7.24,y+10.05,z,9,0,4.42);
      lantern(x+s*4.18,y+3.43,z+.026);
      lantern(x+s*1.48,y+3.16,z+.054);
      lantern(x+s*8.74,y+2.85,z+.27);
      wallLight(x+s*4.17,y+6.32,z+.42,2.7,7.41,0,.73);
    }
    // A second, smaller pavilion balances the high clock spire.
    cyl(x+11.77,y+12.21,-48.3,3.74,3.88,3.69,blocks,32);
    cupola(x+11.77,y+13.97,-48.3,4.14,3.22,1.58,16);
    clocktower(40.66,y,-42.26);
  }
  function source(){
    const y=k.ground(-35,-56);
    // The lower portions of the barn are limewashed. Terracotta roofs and
    // paired silos mark the ridge above the water school.
    for(const [x,w,h,ds] of [[-47,12,7.4,[-47]],[-35,12,5.34,[-32]],[-23,12,6.69,[-20]]]){
      building(x,y,-56,w,h,12,blocks);
      if(x===-35) longRoof(x,y+h,-56,w,3,12,redTile);
      else gable(x,y+h,-56,w,3.8,12,blocks,redTile);
      for(const dx of ds){
        opening(dx,y+.08,-50,2.05,3.84,5);
        for(const side of [-1,1])lantern(dx+side*1.45,y+2.39,-50);
      }
      for(let i=-1;i<=1;i++) {
        const dx=x+i*3;
        if(!ds.includes(dx)) opening(dx,y+1.18,-50,1.29,2.47,0);
        opening(dx,y+1.23,-62,1.29,2.47,0,PI);
      }
      if(x!==-35){
        for(let i=-1;i<=1;i++)opening(x+i*2.32,y+4.42,-50,1.23,2.47,2);
        box(x,y+4.02,-50,12,.2,.36,oak);
        box(x,y+h-.03,-49.92,12,.16,.16,oak);
        for(let i=-1;i<=1;i++){
          const v=3.45-Math.abs(i)*1.7;
          box(x+i*2.8,y+h+v*.5,-49.93,.15,v,.18,oak);
        }
        for(const s of [-1,1]){
          rod([x+5.86*s,y+h,-49.87],[x,y+h+3.62,-49.87],.092,oak);
          rod([x+2.83*s,y+h+1.81,-49.87],[x,y+h,-49.87],.086,oak);
        }
        cyl(x,y+h+1.79,-49.78,.71,.71,.14,light,20,PI/2);
        cyl(x,y+h+1.79,-49.68,.56,.56,.12,oak,20,PI/2);
        for(let r=-2;r<=2;r++){
          const g=Math.sqrt(.56*.56-r*r*.04);
          box(x,y+h+1.79+r*.2,-49.598,2*g,.078,.095,trim);
        }
        pennant(x-4.08,y+h-.12,-49.76,10);
        creeper(x+5.62,y+h,-49.93,0,2);
      }
    }
    sideWindows(-35,y,-56,36,6,12,4,1);
    for(const u of [-38,-33]){
      cyl(u,y+6.3,-59,2,2,12.3,0xa2aea9,24);
      ball(u,y+12.4,-59,2.06,1.35,2.06,slate,18);
      for(let i=0;i<4;i++)cyl(u,y+12.36-i*1.3,-59,2.06,2.06,.12,iron,20);
      cyl(u,y+13.91,-59,.4,.4,.56,iron,10);
    }
    // Fruit trees trained against the orchard wall.
    const fruit=orchard(k);
    for(let i=0;i<4;i++){
      const u=-40.9+2.15*i;
      box(u,y+.42,-49.84,1.66,.76,.44,brick);
      box(u,y+.83,-49.84,1.76,.13,.54,stone);
      cyl(u,y+1.68,-49.8,.048,.1,2.15,oak,6);
      for(let j=-1;j<=1;j++){
        rod([u,y+1.57,-49.8],[u+j*.66,y+2.9,-49.8],.05,oak,5);
        for(let p=0;p<4;p++){
          const px=u+j*.63+(rand()-.5)*.4, py=y+2.21+p*.41+rand()*.22;
          ball(px,py,-49.82,.42,.47,.4,rand()<.4?0x567825:0x788e24,7);
          mesh(...fruit.model(rand()<.5?'orange':'apple'),px+.11,py-.15,-49.39,p+j,0,0,.084);
        }
      }
    }
  }
  function lab(){
    const x=62,y=k.ground(62,-9),z=-3;
    const plaster=masonry('#f5cd99','#dba275',1,1,'stucco');
    building(x,y,-9,24,7.92,12,plaster);
    // Match the green striped canvas of the valley stalls, with a short
    // scalloped valance hanging down from each of the gallery canopies.
    const shade=paint(512,256,c=>{
      for(let i=0;i<9;i++){
        const dx=512/9, start=dx*i;
        c.beginPath();c.moveTo(start,0);c.lineTo(start+dx+.5,0);
        c.lineTo(start+dx+.5,222);c.quadraticCurveTo(start+dx/2,277,start,222);
        c.closePath();c.save();c.clip();
        c.fillStyle=i%2?'#fff0cb':'#257567';c.fillRect(0,0,512,256);
        const g=c.createLinearGradient(start,0,start+dx,0);
        ['#261812aa','#fffffa55','#fff8fd2b','#e8ded619','#493a2d49'].forEach((v,j)=>g.addColorStop(j*.25,v));
        c.fillStyle=g;c.fillRect(0,0,512,256);
        c.fillStyle='#ffe499';c.fillRect(0,215,512,4);c.restore();
      }
    });
    const canopy=new T.MeshLambertMaterial({map:shade,alphaTest:.5,side:T.DoubleSide});
    const cloth=new T.PlaneGeometry(3.36,1.62,1,2);
    for(let j=0;j<2;j++){
      cloth.attributes.position.setXYZ(j,3.36*(j-.5),.29,-.77);
      cloth.attributes.position.setXYZ(j+2,3.36*(j-.5),-.08,.818);
      cloth.attributes.position.setXYZ(j+4,3.36*(j-.5),-.46,.818);
      cloth.attributes.uv.setY(j+2,.21);
    }
    cloth.computeVertexNormals();
    longRoof(x,y+7.92,-9,24,2.47,12,tiles);
    sideWindows(x,y,-9,24,7.92,12,4,2,true);
    for(let i=-3;i<=3;i++){
      const u=x+i*3.1;
      opening(u,y+.99,-15,1.5,2.97,0,PI);
      opening(u,y+4.89,-15,1.29,2.62,1,PI);
    }
    box(x,y+4.16,z,24,.27,.48,stone);
    box(x,y+4.48,z,24,.18,.63,light);
    for(const u of [53,57,61,66,71]){
      opening(u,y+.15,z,2.03,3.61,u===66?0:4);
      for(const s of [-1,1]){
        const p=u+s*1.29;
        box(p,y+2.07,z+.19,.23,4.14,.39,0x30544c);
        rod([p,y+3.12,z+.19],[p,y+4.2,z+1.08],.08,0x30544c);
        box(p,y+4,z+.58,.17,.2,1.41,0x30544c);
      }
      for(const s of [-1,1])lantern(u+1.29*s,y+2.28,z+.28);
      mesh(cloth,canopy,u,y+4.24,z+.72);
      box(u,y+4.14,z+1.49,3.45,.079,.068,brass);
      opening(u,y+4.93,z,1.35,2.6,0);
    }
    for(const u of [55,63.5,68.5]){
      pennant(u,y+7.91,z+.23,8);
      creeper(u+.91,y+8.02,z+.04,0,2);
    }
    for(const u of [51.23,58.75,64.21,69.42,72.67]){
      for(const h of [4.47,7.59]) box(u,y+h,z+.14,.35,.19,.35,stone);
      box(u,y+6.05,z+.1,.21,3.04,.26,light);
    }
    cyl(61,y+9.79,-9,2.52,2.65,1.67,plaster,24);
    cupola(61,y+10.58,-9,2.89,2.69,1.64,12);
  }
  brewery();
  library();
  academicCourt();
  source();
  lab();
  finishInlays();
}

// Load the library's fitted bookshelves when the walker first approaches
// the rotunda. The shelves, brass rail and map desk share two primitives.
export function readingRoom(k) {
  const T=k.THREE, x=23, z=-46, y=k.ground(x,z), oak=0x653d2b, brass=0xc99a53;
  let seed=6091;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647, {sin,cos}=Math;
  const page=paint(1024,512,c=>{
    c.fillStyle='#30201c';c.fillRect(0,0,1024,512);
    for(let j=0;j<5;j++) {
      let sx=8;
      const v=504-j*101;
      while(sx<985) {
        const w=13+rand()*26,h=58+rand()*32;
        c.fillStyle=['#76412e','#38605c','#364566','#876635','#8e3229','#555e35'][~~(rand()*6)];
        c.fillRect(sx,v-h,w,h);
        c.fillStyle='#fffbd439';c.fillRect(sx+2,v-h,1,h);
        c.fillStyle='#1f111c40';c.fillRect(sx+w-5,v-h,5,h);
        c.fillStyle='#dfaf59';
        for(const Y of [v-h+6,v-8,v-11])c.fillRect(sx+2,Y,w-4,2);
        c.fillRect(sx+w/2-1,v-h+19,2,h/3);
        sx+=w+2;
      }
      c.fillStyle='#985633';c.fillRect(0,v,1024,9);
      c.fillStyle='#ecc282';c.fillRect(0,v,1024,2);
    }
  });
  const volumes=new T.MeshLambertMaterial({map:page,emissive:0x130b04});
  const group=new T.Group(), forms=new Map();
  function furniture(u,v,w,l,h,d,color,a=0){
    if(!forms.has(color)) forms.set(color,[]);
    const matrix=new T.Matrix4().makeRotationY(a);
    matrix.scale(new T.Vector3(l,h,d));
    matrix.setPosition(u,v,w);
    forms.get(color).push(matrix);
  }
  const {PI}=Math;
  // Mahogany book presses either side of the survey cabinet.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const u=s*3.7, w=6.59-3.31*j;
      for(let i=0;i<2;i++)furniture(u,1.31+2*i,w,3.29,1.89,.56,volumes,PI*.5);
      for(const h of [.23,2.31,4.34]){
        furniture(u,h,w,3.33,.15,.72,oak,PI*.5);
        furniture(u,h+.086,w,3.33,.03,.72,brass,PI*.5);
      }
      furniture(u,2.28,w+1.59,.13,4.45,.75,oak,PI*.5);
    }
    for(const h of [1.17,3.2])furniture(s*1.77,h,-1.96,3.49,1.97,.7,volumes);
    for(const h of [.17,2.18,4.21])furniture(s*1.77,h,-1.96,3.5,.13,.82,oak);
    furniture(s*3.12,2.29,7.92,.27,4.74,.28,oak);
    furniture(s*3.12,2.29,2.66,.27,4.74,.28,oak);
  }
  // The atlas and the wall survey use the same north-up projection.
  // Marker positions and the three river crossings follow the walking map.
  const plan=paint(768,576,c=>{
    c.scale(1.5,1.5);
    c.fillStyle='#edd49b';c.fillRect(0,0,512,384);
    c.lineWidth=5;c.strokeStyle='#9e6238';c.strokeRect(14,14,484,356);
    c.lineWidth=2;c.strokeRect(21,21,470,342);
    c.strokeStyle='#805f3b68';
    for(let i=0;i<34;i++) {
      c.beginPath();
      for(let j=0;j<35;j++)c.lineTo(35+i*13+sin(j*.47+.08*i)*9,36+9*j+cos(i*.5)*8);
      c.stroke();
    }
    c.save();c.translate(256,201);c.scale(2.72,2.29);
    c.fillStyle='#61a9a6';c.fillRect(-9,-78,18,148);
    c.strokeStyle='#fff6c2a8';c.lineWidth=.52;
    for(let i=0;i<74;i++){
      const u=rand()*16-8,v=rand()*142-77;
      c.beginPath();c.moveTo(u,v);c.lineTo(u,v+3);c.stroke();
    }
    function ink(line,color,w){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();
      for(const [x,z] of line)c.lineTo(x,z);
      c.stroke();
    }
    ink([[-12,-67],[-12,54]],'#a56f3c',1.28);
    ink([[12,-67],[12,54]],'#a56f3c',1.28);
    ink([[34,-36],[34,31]],'#a56f3c',1.4);
    ink([[12,-29],[61,-29],[61,42]],'#a56f3c',1.4);
    ink([[-12,16],[-32,6],[-50,6],[-55,-43],[-12,-43]],'#a56f3c',1.4);
    ink([[-73,-30],[-17,-30]],'#674629',2.3);
    for(const v of crossings){
      c.fillStyle='#764b32';c.fillRect(-13,v-2.6,26,5.2);
      c.fillStyle='#f8d8ab';c.fillRect(-13,v-1.62,26,3.24);
    }
    for(const [u,v,l,d] of [[-34,-8,24,14],[-35,-56,36,12],[54,-48,34,16],
                            [62,-9,24,12],[30,39,26,10],[-17.5,29,5,5],[34,0,26,31]]){
      c.fillStyle=u===34?'#577850':'#8f472c';c.fillRect(u-l/2,v-d/2,l,d);
      c.fillStyle=u===34?'#c2bc73':'#cea05d';c.fillRect(u-l/2+1,v-d/2+1,l-2,d-2);
      if(l>8)for(let j=1;j<l-1;j+=3)ink([[u-l/2+j,v-d/2+1],[u-l/2+j,v+d/2-1]],'#78532e',.39);
    }
    c.beginPath();c.arc(23,-46,9.2,0,2*PI);
    c.fillStyle='#82492f';c.fill();c.lineWidth=1;c.strokeStyle='#ffebb9';c.stroke();
    c.fillStyle='#fff2cc';c.font='bold 10px Georgia,serif';c.textAlign='center';c.fillText('G',23,-42);
    ink([[9,5],[30.9,5]],'#a1392a',1.5);
    ink([[-25,0],[-25,4],[-52,4],[-52,19]],'#a1392a',1.5);
    c.restore();
    c.fillStyle='#693222';c.font='bold 15px Georgia,serif';c.textAlign='center';
    c.fillText('N',63,57);
    c.beginPath();c.moveTo(63,61);c.lineTo(70,85);c.lineTo(63,79);c.lineTo(56,85);c.fill();
    c.fillText('SIP EQUIP',106,336);
  });

  const carpet=paint(384,1152,c=>{
    c.fillStyle='#933929';c.fillRect(0,0,384,1152);
    for(let j=0;j<18;j++){
      c.save();c.translate(192,32+j*64);
      for(const side of [-1,1]){
        c.fillStyle='#ffdc849c';c.save();c.translate(138*side,0);c.rotate(PI/4);
        c.fillRect(-8,-8,16,16);c.fillStyle='#5b3024';c.fillRect(-5,-5,10,10);c.restore();
      }
      if(j%3===1){
        c.rotate(PI/4);
        for(const [r,col] of [[65,'#611e19'],[59,'#d68949'],[56,'#78241d'],[41,'#a05038'],[26,'#d99441'],[22,'#6f2925']]){
          c.fillStyle=col;c.fillRect(-r,-r,2*r,2*r);
        }
        c.rotate(PI/4);c.fillStyle='#d68249';c.fillRect(-9,-9,18,18);
      }
      c.restore();
    }
    c.fillStyle='#210c1526';
    for(let j=1;j<1152;j+=3)c.fillRect(0,j,384,1);
  });

  furniture(0,.023,3.37,3.27,.006,9.87,new T.MeshLambertMaterial({map:carpet}));
  for(const side of [-1,1]){
    furniture(side*1.53,.028,3.37,.034,.005,9.87,brass);
    furniture(side*1.43,.028,3.37,.11,.005,9.87,brass);
    furniture(0,.028,3.37+side*4.7,3,.005,.034,brass);
  }
  const survey=new T.MeshBasicMaterial({map:plan});
  furniture(0,2.45,-1.5,3.2,2.4,.13,brass);
  furniture(0,2.45,-1.42,3,2.2,.05,survey);
  // Reading desk at the survey marker. The atlas is bound down the
  // middle, with two curved page blocks and a gilt cover.
  furniture(0,.92,6,2,.13,1.1,oak);
  furniture(0,.85,6,1.91,.031,1.06,brass);
  furniture(0,.73,6,1.86,.21,.99,oak);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      furniture(s*.83,.36,6+t*.418,.134,.72,.15,oak);
      for(const v of [.12,.56])furniture(s*.83,v,6+t*.418,.165,.057,.177,brass);
      furniture(s*.45,.73,6+t*.511,.83,.164,.03,0x8c5132);
      furniture(s*.45,.73,6+t*.537,.17,.041,.038,brass);
    }
    furniture(.298*s,1.011,6,.577,.046,.76,0x433928);
    furniture(.298*s,1.037,6,.577,.012,.76,brass);
    furniture(.298*s,1.065,6,.55,.047,.72,0xf0d6a1);
  }
  const pages=new T.PlaneGeometry(1.15,.731,36,1);
  pages.rotateX(-PI*.5);
  const coords=pages.attributes.position;
  for(let i=0;i<coords.count;i++){
    const u=Math.abs(coords.getX(i)/.575);
    coords.setY(i,.006+.065*sin(Math.pow(u,.7)*PI));
  }
  const atlas=new T.Mesh(pages,survey);
  atlas.position.set(0,1.09,6);group.add(atlas);
  furniture(0,1.099,6,.014,.018,.756,oak);
  for(let j=0;j<3;j++){
    furniture(-.779,1.031+j*.069,5.92,.266,.051,.44,0xe2b877,.11*j);
    furniture(-.779,1.064+j*.069,5.92,.277,.015,.45,[0x963e31,0x294556,0x476849][j],.11*j);
  }
  furniture(.78,1.068,5.81,.19,.163,.17,0x2b4141);
  furniture(.78,1.155,5.81,.11,.039,.11,brass);
  // A cut goose quill resting in the ink bottle beside the atlas.
  const feather=paint(128,320,c=>{
    c.translate(62,0);
    c.strokeStyle='#d79a3c';c.lineWidth=6;c.beginPath();c.moveTo(0,318);c.lineTo(0,43);c.stroke();
    for(let i=0;i<92;i++){
      const r=Math.sin(PI*i/92), j=57+i*2.12;
      c.lineWidth=2.75;
      for(const s of [-1,1]){
        c.strokeStyle=s===1?'#f9e5b1':'#fff8df';
        c.beginPath();c.moveTo(0,j);c.lineTo(s*(r*46+rand()*4),j-56);c.stroke();
      }
    }
  });
  const quill=new T.Mesh(new T.PlaneGeometry(.19,.43),new T.MeshBasicMaterial({
    map:feather,alphaTest:.35,side:T.DoubleSide
  }));
  quill.position.set(.874,1.361,5.81);quill.rotation.z=-.45;group.add(quill);
  for(const s of [-1,1]){
    furniture(s*2.3,2.31,8.412,1.81,3.97,.06,brass);
    furniture(s*2.3,2.31,8.38,1.74,3.91,.06,oak);
    for(const v of [1.37,2.97])furniture(s*2.3,v,8.34,1.32,1.55,.06,volumes);
  }
  // Hanging coffer lights over the central runner.
  const opal=new T.MeshBasicMaterial({color:0xffe69c});
  for(const w of [.7,4.15,7.45]){
    furniture(0,4.44,w,7.1,.22,.39,oak);
    furniture(0,4,w,.09,1.05,.09,brass);
    furniture(0,3.49,w,.68,.42,.68,opal);
    for(const u of [-1,1])for(const v of [-1,1]){
      furniture(.333*u,3.49,w+.333*v,.054,.42,.054,oak);
    }
    furniture(0,3.49,w,.72,.037,.72,brass);
    for(const h of [3.27,3.73]) furniture(0,h,w,.74,.08,.74,brass);
  }
  const dark=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,5,32,32,32);
    g.addColorStop(0,'#1b100eb3');g.addColorStop(.55,'#24110585');g.addColorStop(1,'#23100b00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const contact=new T.Mesh(new T.PlaneGeometry(3.54,2.4),new T.MeshBasicMaterial({
    map:dark,transparent:true,depthWrite:false
  }));
  contact.position.set(0,.038,6);contact.rotation.x=-PI/2;group.add(contact);
  const cube=new T.BoxGeometry();
  const solid=new T.MeshLambertMaterial();
  // A reading lamp's footprint repeats along the runner and fades out
  // across the shelves. Compute that light per vertex inside this room,
  // without adding real-time point lights to the whole valley.
  const readingLight={value:k.twilight?1:.31};
  function litFurniture(material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.readingLight=readingLight;
      shader.vertexShader='varying float pool;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vec3 local=(instanceMatrix*vec4(position,1.)).xyz;
          float dz=mod(local.z+.99,3.375)-1.6875;
          vec3 d=vec3(local.x,local.y-3.41,dz);
          pool=1.52/(1.+.14*dot(d,d));
        `);
      shader.fragmentShader='varying float pool;uniform float readingLight;\n'+shader.fragmentShader
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.22,.74,.28)*pool*readingLight;
        `);
    };
  }
  litFurniture(solid);litFurniture(volumes);
  for(const [material,instances] of forms){
    const m=new T.InstancedMesh(cube,material.isMaterial?material:solid,instances.length);
    for(let i=0;i<instances.length;i++){
      m.setMatrixAt(i,instances[i]);
      if(!material.isMaterial)m.setColorAt(i,new T.Color(material));
    }
    group.add(m);
  }
  group.position.set(x,y,z);k.scene.add(group);
  // Skip the interior once the student has moved out of the district.
  k.tick(()=>{
    group.visible=k.camera.position.distanceToSquared(group.position)<38*38;
    readingLight.value=k.twilight?1:.31;
  });
  return group;
}
