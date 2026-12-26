import {paintContext,paintedTexture} from './surface-texture.js';
import {glazing} from './shop-glass.js';

// One print sheet for the full run of numbered metal headers. Keep the
// numerals large enough to count off from across the rear walkway.
function headers(k,doors,z,side){
  const T=k.THREE,positions=[],uv=[];
  const sheet=document.createElement('canvas');
  const cols=4,rows=Math.ceil(doors.length/cols);
  const w=256,h=104;
  sheet.width=cols*w;sheet.height=rows*h;
  const c=paintContext(sheet);
  c.textAlign='center';c.textBaseline='middle';
  for(const [i,{x,width,number,style}] of doors.entries()){
    const left=i%cols*w,top=Math.floor(i/cols)*h;
    c.save();c.translate(left,top);
    const silver=c.createLinearGradient(0,0,0,h);
    for(const [stop,ink] of [[0,'#91979b'],[.09,'#fbf9f3'],[.62,'#c4c7ca'],[1,'#8f9598']])
      silver.addColorStop(stop,ink);
    c.fillStyle=silver;c.fillRect(0,0,w,h);
    for(let line=0;line<h;line+=2){
      c.fillStyle=line%6?'#ffffff21':'#2b3c5513';c.fillRect(0,line,w,1);
    }
    c.fillStyle='#f8f8f1';c.fillRect(78,5,100,60);
    c.fillStyle='#922337';c.font='900 62px sans-serif';c.fillText(number,128,39,96);
    c.fillStyle='#202a35';c.font='bold 23px sans-serif';c.fillText(style.toUpperCase(),128,84,225);
    for(const edge of [12,244]){
      c.fillStyle='#687179';c.beginPath();c.arc(edge,17,3,0,2*Math.PI);c.fill();
      c.fillStyle='#fff';c.fillRect(edge-2,16,4,1);
    }
    c.restore();
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      positions.push(x+side*(a-.5)*width,2.34+b*.313,z);
      uv.push((left+2+a*(w-4))/sheet.width,1-(top+2+(1-b)*(h-4))/sheet.height);
    }
  }
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  k.scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map})));
}

// Narrow highlights along the brushed-steel extrusions change with the
// viewing angle. All uprights, rails and pulls share one instanced draw.
function steel(T){
  return new T.ShaderMaterial({
    vertexShader:`
      varying vec3 eye;
      varying vec3 axis;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        vec4 world=m*vec4(position,1.);
        eye=cameraPosition-world.xyz;
        axis=normalize(mat3(m)*normal);
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 eye;
      varying vec3 axis;
      void main(){
        vec3 ray=reflect(-normalize(eye),axis);
        float sky=smoothstep(-.21,.45,ray.y);
        float row=cos(18.*ray.x+1.8*ray.y);
        float gleam=.43*smoothstep(.84,1.,row)+.14*smoothstep(-.4,.8,row);
        vec3 base=mix(vec3(.18,.18,.19),vec3(.48,.52,.58),sky);
        gl_FragColor=vec4(base+gleam,1.);
        #include <colorspace_fragment>
      }`
  });
}

export function coolerWall(k,banks){
  const {THREE:T,box}=k;
  const doors=banks.flatMap(face=>face.doors);
  const glass=glazing(T),metal=steel(T);
  const strip=new T.MeshBasicMaterial({color:0xfffff4});
  const gasket=0x171c22,shadow=0x373e45,trim=0x99a5b1;
  const {z}=banks[0],span=banks.reduce((w,b)=>w+b.width,0);
  const center=(doors[0].x+doors[doors.length-1].x)/2;
  function rail(y,d,h,depth,material){
    box(center,y,z+d,span,h,depth,material);
  }
  // Continuous kick plate, return grille and lintel.
  rail(.083,-.33,.166,.716,metal);
  rail(.085,.031,.075,.009,shadow);
  for(let j=0;j<4;j++)rail(.056+j*.019,.039,.007,.009,metal);
  rail(.154,.025,.012,.05,trim);
  rail(2.473,-.403,.396,.862,shadow);
  rail(2.655,.031,.036,.059,metal);
  rail(2.328,.031,.028,.05,metal);
  headers(k,doors,z+.034,1);
  headers(k,doors,z-.84,-1);
  for(const {x,width,number} of doors){
    const half=width/2,side=number%2?1:-1;
    // Perimeter gaskets, aluminium frames and return handles. A narrow
    // gap between panes exposes the strip lights from oblique views.
    box(x,1.23,z-.026,width-.068,2.093,.009,glass);
    for(const y of [.179,2.284]){
      box(x,y,z-.018,width-.002,.055,.086,gasket);
      box(x,y,z+.029,width-.009,.034,.013,metal);
    }
    for(const s of [-1,1]){
      const edge=x+s*(half-.02);
      box(edge,1.231,z-.011,.039,2.057,.055,gasket);
      box(edge,1.231,z+.022,.029,2.066,.022,metal);
      box(edge-s*.022,1.231,z-.061,.02,2.051,.011,strip);
      for(const y of [.311,2.144])box(edge, y,z+.04,.026,.076,.018,shadow);
    }
    const handle=x+side*(half-.107);
    for(const s of [-1,1]){
      box(handle,1.19+s*.338,z+.008,.039,.068,.072,gasket);
      box(handle,1.19+s*.338,z+.052,.028,.043,.078,metal);
    }
    box(handle,1.19,z+.089,.034,.726,.039,metal);
    box(handle-side*.017,1.19,z+.094,.008,.633,.024,shadow);
    // The case frames shadow the side edges of the stock.
    box(x-half+.014,1.222,z-.463,.026,2.13,.716,shadow);
  }
  for(const s of [-1,1])box(center+s*(span/2+.053),1.335,z-.399,.105,2.67,.879,metal);
}
