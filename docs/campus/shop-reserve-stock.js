import {paintContext,paintedTexture} from './surface-texture.js';

// The same engraving is printed on the case and the bottle in front.
// Each spirit has two style plates, with a separate glass profile.
const start={scotch:0,agave:2,bourbon:4,brandy:6,rum:8,gin:10};
const plates=[
  ['SINGLE MALT','Scotch','12 YEARS OLD','#101f3d'],
  ['BLENDED','Scotch','18 YEARS OLD','#601c2a'],
  ['TEQUILA','Reposado','MÉXICO','#104640'],
  ['TEQUILA','Añejo','MÉXICO','#182540'],
  ['STRAIGHT','Bourbon','WHISKEY','#671a28'],
  ['SINGLE BARREL','Bourbon','WHISKEY','#102338'],
  ['FRANCE','Cognac','GRAPE BRANDY','#161217'],
  ['FRANCE','Armagnac','GRAPE BRANDY','#1d1718'],
  ['CANE JUICE','Aged Rum','6 YEARS OLD','#451f2e'],
  ['MOLASSES','Aged Rum','10 YEARS OLD','#13373a'],
  ['JUNIPER','London Dry','GIN','#063142'],
  ['JUNIPER','Citrus Gin','ORANGE PEEL','#21381e']
];

function engraving(T){
  const sheet=document.createElement('canvas');
  sheet.width=1200;sheet.height=1024;
  const c=paintContext(sheet);
  plates.forEach(([top,title,base,paper],i)=>{
    c.save();c.translate((i%6)*200+100,Math.floor(i/6)*512);
    c.fillStyle=paper;c.fillRect(-100,0,200,512);
    const gilt=c.createLinearGradient(-90,0,94,56);
    for(const [stop,color] of [[0,'#be8134'],[.23,'#fff1ab'],[.6,'#d89343'],[.9,'#ffd783'],[1,'#b2763b']])
      gilt.addColorStop(stop,color);
    c.strokeStyle=c.fillStyle=gilt;
    c.lineWidth=3;c.strokeRect(-90,11,180,490);
    c.lineWidth=1.4;c.strokeRect(-84,18,168,476);
    // Guilloché medallion and a botanical motif over the title.
    for(const [y,scale] of [[93,1],[399,.78]]){
      c.save();c.translate(0,y);c.scale(scale,scale);
      for(let r=0;r<28;r++){
        c.rotate(Math.PI/14);c.beginPath();c.ellipse(0,47,9,17,0,0,Math.PI*2);c.stroke();
      }
      c.lineWidth=3;
      for(const radius of [38,65]){
        c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();
      }
      if(y===93&&base.endsWith('YEARS OLD')){
        c.textAlign='center';c.fillStyle='#fff3d5';c.font='bold 45px Georgia,serif';
        c.fillText(base.split(' ')[0],0,8,57);
        c.font='bold 13px sans-serif';c.fillText('YEARS',0,25);
      }else if(i===6||i===7){
        for(let row=0;row<4;row++)for(let g=0;g<4-row;g++){
          c.beginPath();c.arc((g-1.5+row/2)*12,row*11-10,5.4,0,Math.PI*2);c.fill();
        }
        c.beginPath();c.ellipse(4,-22,11,4,-.48,0,Math.PI*2);c.fill();
      }else if(i===2||i===3){
        c.translate(0,17);
        for(let j=-3;j<=3;j++){
          c.save();c.rotate(.36*j);
          c.beginPath();c.moveTo(-5,0);c.lineTo(0,-44+Math.abs(j)*4);c.lineTo(5,0);c.fill();c.restore();
        }
      }else{
        for(let j=0;j<5;j++)for(const d of [-1,1]){
          c.beginPath();c.ellipse(d*7,j*9-20,3.7,8,d*.91,0,Math.PI*2);c.fill();
        }
        c.fillRect(-1,12,2,19);
      }
      c.restore();
    }
    c.textAlign='center';
    c.font='bold 19px Georgia,serif';c.fillText(top,0,208,152);
    c.fillRect(-64,220,128,2);
    c.font='bold 43px Georgia,serif';c.fillStyle='#fff3d5';c.fillText(title,0,262,158);
    c.fillStyle=gilt;c.fillRect(-64,276,128,2);
    c.font='bold 22px Georgia,serif';c.fillText(base,0,303,154);
    for(const y of [34,468])for(const d of [-1,1]){
      c.save();c.translate(68*d,y);c.rotate(Math.PI/4);c.fillRect(-6,-6,12,12);c.restore();
    }
    c.restore();
  });
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

// Height and radius fractions from the heavy foot to the stopper.
const profiles={
  gin:[[0,.86],[.04,.95],[.12,1],[.57,1],[.61,.96],[.7,.45],[.76,.33],[.94,.33],[.95,.45],[1,.45],[1,0]],
  scotch:[[0,.91],[.034,.99],[.08,1],[.57,1],[.63,.95],[.7,.46],[.73,.33],[.86,.33],[.875,.39],[.98,.39],[1,.36],[1,0]],
  agave:[[0,.89],[.057,1],[.42,.93],[.54,.79],[.66,.42],[.73,.29],[.82,.29],[.84,.43],[.89,.38],[.95,.56],[1,.42],[1,0]],
  bourbon:[[0,.91],[.05,.97],[.53,1],[.6,.92],[.65,.61],[.68,.34],[.76,.34],[.8,.39],[.88,.39],[.9,.49],[1,.49],[1,0]],
  brandy:[[0,.59],[.047,.79],[.19,.99],[.31,1],[.47,.86],[.62,.39],[.71,.21],[.8,.21],[.86,.4],[.93,.43],[1,.27],[1,0]],
  rum:[[0,.8],[.05,.93],[.26,.98],[.51,1],[.61,.89],[.7,.32],[.78,.27],[.86,.27],[.88,.4],[.97,.43],[1,.39],[1,0]]
};

// Second silhouettes for the right side of each case. Shoulder, neck ring
// and stopper remain separate profiles even where the body is rectangular.
const alternative={
  gin:[[0,.68],[.1,.87],[.28,1],[.48,.98],[.61,.81],[.7,.37],[.86,.35],[.89,.55],[.96,.54],[1,.4],[1,0]],
  scotch:[[0,.8],[.05,.92],[.11,.96],[.5,1],[.6,.95],[.68,.74],[.74,.34],[.84,.3],[.86,.4],[.9,.4],[.92,.53],[.98,.49],[1,.33],[1,0]],
  agave:[[0,.73],[.042,.85],[.12,.92],[.44,1],[.53,.96],[.67,.29],[.76,.25],[.793,.35],[.83,.36],[.85,.25],[.93,.6],[1,.36],[1,0]],
  bourbon:[[0,.83],[.028,.94],[.093,.98],[.55,1],[.615,.92],[.656,.43],[.68,.31],[.795,.31],[.81,.38],[.886,.38],[.9,.53],[.972,.53],[1,.48],[1,0]],
  brandy:[[0,.79],[.046,.95],[.084,.95],[.43,1],[.56,.94],[.635,.68],[.69,.27],[.82,.26],[.84,.34],[.9,.32],[.92,.56],[.99,.56],[1,.5],[1,0]],
  rum:[[0,.72],[.036,.92],[.12,.98],[.38,1],[.475,.95],[.575,.73],[.65,.35],[.7,.29],[.83,.29],[.85,.41],[.9,.41],[.94,.53],[1,.49],[1,0]]
};

function glassAndFoil(T){
  const map=engraving(T);
  const skin=new T.ShaderMaterial({
    uniforms:{plate:{value:map}},
    vertexShader:`
      attribute vec3 side;
      attribute vec3 edition;
      varying vec3 local, design, eye, n;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;
        eye=-view.xyz;
        local=side;
        design=edition;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform sampler2D plate;
      varying vec3 local, design, eye, n;
      void main(){
        vec3 N=normalize(n), V=normalize(eye), R=reflect(-V,N);
        float facing=clamp(dot(N,V),0.,1.);
        float h=local.y;
        float style=floor(design.x+.5);
        bool bottle=design.y<.5;
        bool cognac=style==6.||style==7.;
        float glint=.55*(1.-smoothstep(.01,.13,abs(R.x+.55)))+
          .25*(1.-smoothstep(.02,.21,abs(R.x-.43)))+
          .48*smoothstep(.77,.96,R.y);
        vec3 gold=vec3(.98,.53,.12)*(.32+.64*facing)+glint*vec3(1.,.89,.51);
        vec2 uv=vec2(.5+local.x*.5,h);
        if(bottle){
          uv.x=.5+local.x*.54;
          uv.y=.5+.82*(h-(cognac?.305:.337));
        }
        vec2 tile=vec2(mod(style,6.),1.-floor(style/6.));
        vec3 print=texture2D(plate,(tile+clamp(uv,.005,.995))/vec2(6.,2.)).rgb;
        vec3 color=print*(.64+.41*facing);
        if(bottle){
          vec3 amber=mix(vec3(.27,.035,.006),vec3(.84,.29,.012),design.z);
          if(style>=10.)amber=mix(vec3(.022,.16,.24),vec3(.65,.87,.89),design.z);
          float edge=1.-facing;
          float light=.22+.61*facing+.58*smoothstep(.57,.87,edge);
          color=amber*light*(1.15-.73*h);
          // Heavy clear heel, cut facets and a refracting line above the foot.
          float facet=pow(abs(cos(atan(local.x,local.z)*12.)),6.);
          if(h<.11){
            color=mix(color,vec3(.53,.42,.26),.48)+facet*(.04+.34*glint);
            if(abs(h-.085)<.008)color+=vec3(.37,.28,.16);
          }
          if(h>.71)color=mix(color,vec3(.39,.32,.22),.39);
          if(abs(h-.056)<.008||abs(h-.69)<.005)color*=.32;
          color+=vec3(1.,.96,.87)*(glint+.18*pow(edge,3.));
          bool seal=h>(cognac?.79:.849);
          if(seal)color=mix(gold,vec3(.39,.012,.008)*light+glint*.54,step(.48,design.z));
          if(h>.87&&(cognac||style==3.))color=vec3(.65,.58,.43)*(.21+glint+facet*.51);
          if(abs(h-.74)<.017||abs(h-.842)<.013||abs(h-.973)<.012)color=gold;
          if(abs(h-.814)<.006||abs(h-.927)<.004)color*=.52;
          vec2 label=abs(uv-.5);
          if(local.z>.0&&label.x<.481&&label.y<.136){
            color=print*(.54+.58*facing);
            if(label.y>.127||label.x>.459)color=gold;
          }
        }else{
          if(design.y>1.5)color+=glint*.24;
          if(h<.025||h>.975)color=gold;
        }
        gl_FragColor=vec4(color*(.52+.48*smoothstep(.0,.08,h)),1.);
        #include <colorspace_fragment>
      }`
  });
  skin.map=map;
  return skin;
}

export function reserveStock(k){
  const T=k.THREE;
  const position=[],normal=[],side=[],edition=[],index=[];
  const feet=[],offsets=[];
  function stock(x,y,z,yaw,width,id,row){
    const c=Math.cos(yaw),s=Math.sin(yaw),pear=id==='brandy';
    const slots=pear?7:8,pitch=(width-.03)/slots;
    for(let i=0;i<slots;i++){
      const code=start[id]+(i<slots/2?0:1);
      const seed=row*11+i*3+code*17,variant=seed%7/6;
      const u=(i-(slots-1)/2)*pitch;
      const tube=!pear&&(i+row+code)%9===0;
      const paired=pear||!tube&&(i+row)%4!==1;
      const r=Math.min(pear?.076:.064,pitch*.45);
      const second=code%2===1;
      const height=(pear?.246:id==='rum'?.238:id==='scotch'&&!second?.3:.268)+.009*(seed%4);
      function footprint(depth,halfWidth,halfDepth,carton){
        for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]]){
          const along=u+halfWidth*a,across=depth+halfDepth*b;
          feet.push(x+along*c+across*s,y+.001,z-along*s+across*c);
          offsets.push(a,b,carton);
        }
      }
      function vertex(a,b,d,nx,ny,nz,sx,sz,type){
        position.push(x+a*c+d*s,y+b*height*(type===1?1.07:1),z-a*s+d*c);
        normal.push(nx*c+nz*s,ny,-nx*s+nz*c);
        side.push(sx,b,sz);
        edition.push(code,type,variant);
      }
      function lathe(rings,segments,radius,depth,type){
        for(let j=0;j<rings.length;j++){
          const [h,scale]=rings[j];
          const prev=rings[Math.max(j-1,0)],next=rings[Math.min(j+1,rings.length-1)];
          const tilt=scale?(prev[1]-next[1])*radius/((next[0]-prev[0])*height):1;
          const root=position.length/3;
          for(let l=0;l<segments;l++){
            const a=l*2*Math.PI/segments,nx=Math.sin(a),nz=Math.cos(a);
            // Rounded square bourbon shoulders and oval flasks. The neck
            // and stopper are round. Use the same cross section for normals.
            const square=!type&&h<.665&&(id==='bourbon'||pear&&second);
            const oval=!type&&h<.65&&(id==='rum'||pear);
            const shape=square?(nx**6+nz**6)**(-1/6):1;
            const aX=nx*shape,aZ=nz*shape,aspect=oval?.74:1;
            vertex(u+aX*radius*scale,h,depth+aZ*radius*scale*aspect,
              square?aX**5:nx,tilt,(square?aZ**5:nz)/aspect,aX,aZ,type);
            const curr=root+l,after=root+(l+1)%segments;
            if(j)index.push(curr-segments,after-segments,curr,curr,after-segments,after);
          }
        }
      }
      if(tube){
        footprint(.023,r*1.46,r*1.46,0);
        lathe([[0,1],[1,1],[1,0]],14,r,.023,2);
      }else{
        const half=pitch*.47,depth=paired?-.089:.022;
        footprint(depth,half*1.34,.108,1);
        const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
        for(let j=0;j<4;j++){
          const root=position.length/3;
          for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
            const [dx,dz]=corners[(j+a)%4];
            const nx=corners[j][0]+corners[(j+1)%4][0],nz=corners[j][1]+corners[(j+1)%4][1];
            vertex(u+dx*half,b,depth+dz*.078,nx,0,nz,2*a-1,1,1);
          }
          index.push(root,root+1,root+2,root,root+2,root+3);
        }
        const root=position.length/3;
        for(const [a,d] of corners)vertex(u+a*half,1,depth+d*.078,0,1,0,a,d,1);
        index.push(root,root+1,root+2,root,root+2,root+3);
      }
      if(paired){
        const radius=r*(.88+.1*variant);
        footprint(.097,radius*1.36,radius*1.36,0);
        lathe((second?alternative:profiles)[id],16,radius,.097,0);
      }
    }
  }
  // Finalize the shared stock after the last cabinet. A single draw
  // covers all bottles, tubes and gift boxes.
  stock.finish=()=>{
    const geometry=new T.BufferGeometry();
    for(const [name,values] of Object.entries({position,normal,side,edition}))
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,3));
    geometry.setIndex(index);
    k.scene.add(new T.Mesh(geometry,glassAndFoil(T)));
    // Soft contact directly under each foot, below the cabinet glazing.
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        attribute vec3 offset;
        varying vec3 p;
        void main(){
          p=offset;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 p;
        void main(){
          float d=p.z>.5?max(abs(p.x),abs(p.y)):length(p.xy);
          gl_FragColor=vec4(.09,.036,.01,.52*(1.-smoothstep(.37,1.,d)));
        }`
    });
    const shadows=new T.BufferGeometry();
    shadows.setAttribute('position',new T.Float32BufferAttribute(feet,3));
    shadows.setAttribute('offset',new T.Float32BufferAttribute(offsets,3));
    const shade=new T.Mesh(shadows,mat);
    shade.renderOrder=-1;
    k.scene.add(shade);
  };
  return stock;
}
