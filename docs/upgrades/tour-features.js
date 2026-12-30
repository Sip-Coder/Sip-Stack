// Both tours export the same portrait topology. Keep the different face
// proportions, hairlines and features of each visitor and cellar worker.
import * as T from 'three';
import {lidSkin,mouth} from './campus-countenance.js';
import {lowerCheek,stain} from './campus-features.js';
import {comb} from './campus-comb.js';

const {abs,exp,sin,cos,PI,max}=Math;
const rise=T.MathUtils.smoothstep;
const bell=x=>exp(-x*x);

// Read the individually wrapped sweeps and open patches from the triangle
// stream. Piercings, facial hair and the order of side locks vary by role.
function sweeps({indices:I,groups},group) {
  const end=groups[group+1]?.start??I.length;
  const result=[];
  for(let i=groups[group].start;i<end;) {
    const start=I[i],width=max(I[i+1],I[i+2])-start;
    const closed=I[i+6*(width-1)]===start+width-1;
    const step=6*(closed?width:width-1);
    if(step<6) throw Error('Invalid portrait rings');
    let rows=1;
    do {i+=step;rows++;} while(i<end&&I[i]===start+width*(rows-1));
    result.push({width,rows,from:3*start,to:3*(start+rows*width)});
  }
  return result;
}

function shape(m,mesh,face,flare,half,aged,stubble) {
  const {V,N,head}=m,{color,locks}=mesh.geometry.attributes;
  const man=head>160;
  // Work in the author's cm frame on the face AND attached eyebrows,
  // freckles, whiskers and lips so every feature follows the skin.
  for(let i=face.from;i<m.groups[1].vert*3;i+=3) {
    const x=V[i],a=abs(x),y=V[i+1]-head,z=V[i+2];
    const cheek=bell((a-4.13)/2.15)*bell((y+2.55)/1.41);
    const flesh=bell((a-4.49)/2.18)*bell((y+5.21)/2.32);
    // The tour head already carries each person's cheek width. Reserve
    // the extra fullness beside the lips for the moving smile.
    const pad=lowerCheek(a,y,half);
    const support=flesh*(1-.84*pad);
    const jaw=bell((y+8.47)/1.56);
    V[i]*=1+rise(z,-3,2.7)*rise(a,1.9,5.21)*(.059*support-.047*jaw+.037*bell((y+9.73)/1.22));
    if(z<.3||y>6.5) continue;
    const f=rise(z,.3,4.6),u=a/flare;
    const ridge=bell(u/1.32)*bell((y+1.32)/2.82);
    const tip=bell(u/1.21)*bell((y+3.12)/.93);
    const ala=bell((u-1.42)/.58)*bell((y+3.42)/.74);
    const recess=bell((u-.95)/.47)*bell((y+3.86)/.35);
    const root=bell(u/.59)*bell((y+3.95)/.48);
    const grove=bell((u-2)/.38)*bell((y+3.51)/.84);
    const cupid=bell((a-.41)/.24)*bell((y+4.92)/.72);
    const lip=bell(x/2.38)*bell((y+6.1)/1.15);
    const chin=bell((y+9.63)/1.29)*bell(x/3.51);
    const orbit=bell((a-3.21)/2.11)*bell((y-.11)/1.36);
    const fold=bell((a-1.86*flare+.34*(y+4.27))/.49)*bell((y+5.06)/1.41);
    V[i+2]+=f*((man?-.53:-.324)*ridge-(man?1.04:.87)*tip-.206*ala-.211*recess+
      .37*root-.088*grove+.09*cupid-.14*lip+.278*bell((y+7.96)/.68)*bell(x/2.48)
      -.52*chin-(.225-.11*pad)*cheek+.21*support-.089*orbit-(.05+.066*aged)*fold);
    V[i+1]+=f*(.057*lip-.057*bell((a-half)/.92)*bell((y+6)/1.01));
    if(i>=face.to) continue;
    // Encode only short chin whiskers in the skin zone. The coverage
    // follows the original painted beard edge and clears the lips.
    const density=stubble*rise(-y+.053*x*x,6.05,6.68)*rise(a/2.1+abs(y+6.2)/1.45,1.24,1.77);
    locks.setXYZ(i/3,x/12,y/12,.2+.008*density);
    const under=bell(a/2.39)*bell((y+3.96)/.61);
    const volume=.231*cheek+.114*support+.28*under+.087*orbit-.078*fold;
    color.array[i]*=1+f*volume*.75;
    color.array[i+1]*=1+f*(volume+.069*cheek);
    color.array[i+2]*=1+f*(volume+.132*cheek);
  }
  // Rebuild the smoothed normals on the skull. Preserve both pole normals
  // and the separate surface frames of the moving skin patches.
  const stride=3*face.width,dx=new T.Vector3(),dy=new T.Vector3(),v=new T.Vector3();
  for(let i=face.from+stride;i<face.to-stride;i+=3) {
    const k=(i-face.from)%stride;
    dx.fromArray(V,i+(k===stride-3?3-stride:3)).sub(v.fromArray(V,i+(k?-3:stride-3)));
    dy.fromArray(V,i+stride).sub(v.fromArray(V,i-stride));
    dx.cross(dy).normalize().toArray(N,i);
  }
}

function optical(m,parts,eye,locks) {
  const {V}=m;
  const g=parts[eye],step=g.width*3, height=g.rows-1;
  const left=g.from,right=left+step-3;
  const incline=V[right+1]-V[left+1];
  // A lid closes on the globe, not on a single straight wire across
  // different slants. Keep a little more lid above the central aperture.
  for(let i=g.from;i<g.to;i+=3) {
    const j=(i-left)/3,u=(j%g.width)/(g.width-1),v=Math.floor(j/g.width)/height;
    const outer=rise(u,.36,1);
    V[i+1]-=.49*(incline-.071)*outer+.039*sin(u*PI)*v;
    V[i+2]+=.146*outer;
    locks.setXYZ(i/3,u,v,-1);
  }
  // Recess the five old wire outlines and the nostril stroke. The fitted
  // skin, line of lashes and recessed nasal openings now replace them.
  for(let i=g.to;i<parts[eye+5].to;i+=3)V[i+2]-=1.44;
  const brow=parts[eye+33],nose=parts[eye+77];
  for(let i=nose.from;i<nose.to;i+=3)V[i+2]-=1.3;
  for(let i=brow.from;i<brow.to;i+=3) {
    const j=(i-brow.from)/3;
    locks.setXYZ(i/3,Math.floor(j/brow.width)/(brow.rows-1),sin(2*PI*j/brow.width),.36);
  }
  // The existing tapered lashes rotate from real attachment points on
  // the moving upper edge. Preserve their varied lengths and direction.
  const lash=parts.slice(eye+6,eye+33).map(({from,to,width},index)=>{
    const u=(.14+.0316*index)*(g.width-1);
    const k=left+height*step+3*Math.floor(u);
    const root=new T.Vector3(),v=new T.Vector3();
    for(let i=from;i<from+width*3;i+=3)root.add(v.fromArray(V,i));
    root.divideScalar(width);
    return {from,to,k,u:u%1,root};
  });
  const rest=V.slice(left,parts[eye+32].to);
  return close=>{
    for(let col=0;col<g.width;col++) {
      const base=3*col;
      for(let j=0;j<g.rows;j++) {
        const r=j+(.245*height-j)*close, row=Math.min(height-1,Math.floor(r));
        const a=base+row*step,p=left+base+j*step;
        V[p+1]=rest[a+1]+(rest[a+step+1]-rest[a+1])*(r-row);
        V[p+2]=rest[a+2]+(rest[a+step+2]-rest[a+2])*(r-row)-.026*close**2;
      }
    }
    const s=sin(1.21*close),c=cos(1.21*close);
    for(const {from,to,k,u,root} of lash) {
      const x=V[k]+u*(V[k+3]-V[k]),y=V[k+1]+u*(V[k+4]-V[k+1]),z=V[k+2]+u*(V[k+5]-V[k+2]);
      for(let i=from;i<to;i+=3){
        const dy=rest[i-left+1]-root.y,dz=rest[i-left+2]-root.z;
        V[i]=x+rest[i-left]-root.x;
        V[i+1]=y+c*dy-s*dz;
        V[i+2]=z+s*dy+c*dz;
      }
    }
  };
}

export function relief(mesh,m,id) {
  const {V,head,eyeRegions}=m;
  const {position,normal,color}=mesh.geometry.attributes;
  const locks=new T.BufferAttribute(new Int16Array(V.length),3,true);
  mesh.geometry.setAttribute('locks',locks);
  const parts=sweeps(m,0);
  const eyes=eyeRegions.map(({from})=>parts.findIndex(g=>g.from===from));
  const index=parts.findIndex(g=>g.width===47&&g.rows===9);
  const [lower,upper,seam]=parts.slice(index,index+3);
  const half=abs(V[lower.from]),flare=abs(V[parts[index-1].from])/.47;
  const aged=[2,3,16,22,26,33,39,45].includes(id)?1:.09+(id%6)*.07;
  const tone=m.spec?.skin??new T.Color().fromBufferAttribute(color,Math.floor(parts[0].width*52.5));
  const skin=new T.Color(tone);
  const beard=parts.slice(index+3).some(g=>g.width===4&&g.rows===8);
  const stubble=beard?1:[8,25,33,36,42,44].includes(id)?.61:0;
  shape(m,mesh,parts[0],flare,half,aged,stubble);
  const sweep=eyes.map(e=>optical(m,parts,e,locks));
  // Replace old raised crease tubes with tension in the actual face.
  for(let i=seam.from;i<seam.to;i+=3)V[i+2]-=.93;
  const hair=sweeps(m,1);
  for(const g of parts.slice(index+3)) {
    if(g.width===4&&g.rows===11) {
      for(let i=g.from;i<g.to;i+=3)V[i+2]-=.56;
    }
    // Sweep each short whisker from the upper lip at its own angle.
    // The original hairline left a sharp rectangular break in the middle.
    if(g.width===4&&g.rows===5) {
      const phase=g.from*.1799,sign=Math.sign(V[g.from]);
      const side=rise(abs(V[g.from]),.26,2.7);
      for(let i=g.from;i<g.to;i+=3) {
        const t=Math.floor((i-g.from)/(3*g.width))/(g.rows-1);
        V[i]+=(.068*sin(phase)*t-.074*sign)*(1-side);
        V[i+1]+=.104*(t-.46)*cos(phase*2.18)+.112*side;
        V[i+2]+=.038*t*sin(phase*4.3)-.026;
      }
    }
    // Hair around the jaw follows its curvature. Break up the
    // parallel ridges and shorten the abrupt spike below the chin.
    if(g.width===4&&g.rows===8) {
      const phase=g.from*.1799,root=V[g.from],side=rise(abs(root),2.3,5.9);
      for(let i=g.from;i<g.to;i+=3) {
        const t=Math.floor((i-g.from)/(3*g.width))/(g.rows-1);
        const w=sin(PI*t);
        V[i]+=(.081*sin(phase)+.075*sin(phase*.6+6*t))*w;
        V[i+1]+=(.45*(1-side)+.139*cos(phase))*t*t;
        V[i+2]+=.076*w*cos(phase*1.47+5*t)-.066*t;
      }
    }
    if(g.width===4&&(g.rows===8||g.rows===5))hair.push(g);
  }
  for(const [n,{from,to,width,rows}] of hair.entries()) {
    for(let i=from;i<to;i+=3) {
      const k=(i-from)/3,t=Math.floor(k/width)/(rows-1);
      const phase=2*PI*(k%width)/width+.18*sin(5*t+n)+.714*n;
      locks.setXYZ(i/3,cos(phase),sin(phase),.6+.4*t);
    }
  }
  const tint=new T.Color();
  for(const g of [lower,upper])for(let i=g.from;i<g.to;i+=3) {
    const k=(i-g.from)/3,u=k%g.width/(g.width-1),v=Math.floor(k/g.width)/(g.rows-1);
    const fullness=sin(PI*u);
    locks.setXYZ(i/3,u,v,g===lower?-.4:-.23);
    // Soften the abrupt V in the lower vermilion and roll it into
    // the corners. Both lips still share exactly the same closed curve.
    const arc=sin(2*PI*u)**2;
    V[i+1]+=(g===lower?.031-.17*arc:.066*arc)*v*fullness;
    V[i+2]+=(.136*sin(PI*v)-.026*(1-v)+.11*arc*v)*fullness;
    tint.fromBufferAttribute(color,i/3).lerp(skin,.01+(.18+.28*(1-fullness))*v).multiplyScalar(.84+.30*sin(2.69*v));
    color.setXYZ(i/3,tint.r,tint.g,tint.b);
  }
  const dx=new T.Vector3(),dy=new T.Vector3(),q=new T.Vector3();
  for(const g of [lower,upper]) {
    const stride=3*g.width;
    for(let i=g.from;i<g.to;i+=3) {
      const col=(i-g.from)%stride;
      dx.fromArray(V,col===stride-3?i:i+3).sub(q.fromArray(V,col?i-3:i));
      dy.fromArray(V,i+stride>=g.to?i:i+stride).sub(q.fromArray(V,i-stride<g.from?i:i-stride));
      dx.cross(dy).normalize().multiplyScalar(g===lower?-1:1).toArray(m.N,i);
    }
  }
  const actor={body:mesh,rig:{positions:position.array,normals:normal.array}};
  const lining=mouth(actor,lower,upper);
  // Shade the upturned lower lid with the eye socket even as the
  // performer looks down. The shallower tour sockets need less shadow.
  const cover=lidSkin({V,head,spec:{skin,identity:{length:1}}},actor,parts[0],
    eyes.map(i=>parts[i]),true,{socket:true,occlusion:.41});
  const strands=comb(actor,hair,m);
  return {lower,upper,half,sweep,
    finish:()=>stain(mesh.material,new T.Vector3(flare,0,aged)),
    afterPose(){lining();cover();strands?.();}};
}
