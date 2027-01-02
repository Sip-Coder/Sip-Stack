// Readers slide over a flat sheet. Build the open hand in millimetres,
// with +X towards the thumb, +Y from wrist to fingertips, +Z on the back.
// These stations follow the knuckle arc, independent of the curled tool
// grips, whose encoded roots lie in a different joint frame.
import * as T from 'three';
import {freeLength,pipBreadth,setback,tipRadius} from './hand-proportions.js';
import {reading} from './equip-attention.js';

const {sin,cos,PI,max,min}=Math;
const {lerp,smoothstep}=T.MathUtils;
// The print reaches 805.65 mm. Leave 20 microns for depth precision.
const paper=.80567;
const pulp=[0,0,0,0,0,0,0,.44,1.22,1.46,1.08,0];

// Each fingertip screens some of the light falling on the book. A tight
// patch follows pressure. Its softer edge widens as the pad rises.
// The tabletop, palms and print share one coordinate frame.
function paperShade(book){
  const pads=Array.from({length:10},()=>new T.Vector4());
  const material=book.material;
  material.customProgramCacheKey=()=> 'equip-book-contact';
  material.onBeforeCompile=shader=>{
    shader.uniforms.pads={value:pads};
    const varying='varying vec3 paperPoint;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npaperPoint=position;');
    shader.fragmentShader=varying+'uniform vec4 pads[10];\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(paperPoint.y>.805 && paperPoint.z>.4) {
        float visibility=1.;
        for(int i=0;i<10;i++){
          vec4 tip=pads[i];
          vec2 delta=1000.*(paperPoint.xz-tip.xy);
          float r2=dot(delta,delta);
          float spread=9.+.56*tip.z;
          visibility*=1.-.44*exp2(-r2/(spread*spread)-.21*tip.z)
            -.45*tip.w*exp2(-r2/24.);
        }
        diffuseColor.rgb*=visibility;
      }
    `);
  };
  return pads;
}

// Trace just below the line of text. The arm solver follows this
// wrist, and the other hand holds its own page during the short return.
export function pageContact(root,sides,id) {
  const pads=paperShade(root.getObjectByName('Reading corner'));
  const track=reading(id,root.userData.duration),positive=id===33;
  const goal=new T.Vector3(),pad=new T.Vector3(),q=new T.Quaternion();
  const tilt=new T.Euler(),turn=new T.Quaternion();
  const up=new T.Vector3(0,1,0),center=new T.Vector3();
  return (cycle,time)=>{
    const lift=track(time,'finger',goal);
    for(const {grip,arm,sign} of sides) {
      const hand=grip[0],s=hand.scale.y;
      const lead=positive===(sign>0);
      // Follow the forearm diagonally across the page. Turning the
      // hand outward near a margin used to double the wrist bend.
      const yaw=lead?sign*(-.146+1.3*(sign*goal.x-.1)):.023*sin(cycle+.7);
      q.setFromAxisAngle(up,yaw);
      turn.copy(hand.quaternion).premultiply(q);
      if(lead) {
        // Roll onto the index side. The other fingertips remain relaxed
        // and clear of the desk where they pass the edge of the book.
        turn.multiply(q.setFromEuler(tilt.set(0,-sign*.185,-sign*.105)));
        pad.set(-.0095*sign,-.098,.0317).multiplyScalar(s).applyQuaternion(turn);
        center.set(goal.x-pad.x+.009*sign,.8054-pad.y,goal.z-.033-pad.z);
      } else {
        center.set(sign*(.148*s+.0025*sin(cycle)),.80578+.0228*s,.514+.002*cos(cycle+.23));
      }
      q.copy(hand.quaternion).invert().premultiply(turn);
      for(let k=grip.length-1;k>=0;k--){
        const part=grip[k];
        part.position.sub(hand.position).applyQuaternion(q).add(center);
        part.quaternion.premultiply(q);
      }
      // Raise the elbow pole so the sleeve clears the rear edge.
      arm[1].position.y+=lead?.049:.002;
      hand.userData.reading={lead,lift:lead?lift:0,cycle,pads};
    }
  };
}

// The tracing hand runs little-to-index. Measure along local Y from
// the centre of the first visible ring, independently of the buried bind roots.
const fingers=[
  // centre, PIP, DIP, relaxed spread
  [-27.35,102,119,-5],[-8.85,116,140,-2.5],
  [8.95,121,148,1.6],[27,116,139,5.4]
].map(([x,pip,dip,spread],i)=>{
  const f=3-i, web=97-169*setback[f];
  // Allocate the free length to the whole sloping ray. Lateral
  // spread and the fall to the page consume part of that length.
  const drop=[5.5,6,5,5.2][i];
  const reach=Math.sqrt((72.5*freeLength[f])**2-spread**2-drop**2);
  return [x,web,pip,dip,web+reach,8.85*pipBreadth[f],spread];
});
const radii=[1.15,1,.978,1.025,.945,.884,.926,.823,tipRadius,.724,.482,0];
const thumb=[
  // centre across, reach, height, width, thickness, angle towards index
  [40,52,-2,14,11.5,.14], [44,60,-4,14,11.5,.45],
  [49,67,-5,12.5,10.7,.74], [51.8,74,-5.5,11.3,10.1,1.02],
  [54.8,81,-6,10.55,9.7,1.24], [56.4,88,-7,10.35,9.4,1.38],
  [57.3,92,-7.3,9.65,8.94,1.46], [57.7,99,-7.6,9.41,8.55,1.53],
  [57.8,104,-7.7,8.64,7.8,1.58], [57.5,109.2,-7.7,4.8,5.0,1.67],
  [57.2,110.2,-7.7,0,0,1.67]
];
const sections=12;
const ring=(f,i,j)=>144*f+sections*i+(j+sections)%sections;
const periphery=[];
for(let f=0;f<4;f++)for(let j=f? -1:-3;j<=(f===3?3:2);j++)periphery.push(ring(f,0,j));
for(let f=3;f>=0;f--)for(let j=f===3?4:5;j<=8;j++)periphery.push(ring(f,0,j));

// Reserve the same digit bands used by nailStudy, the finish and contact
// probes. A shared web joins adjacent digits and one thumb rim opens in
// the side of the palm. There are no buried or separately capped fingers.
export function readingHand({hand,sign,skin,colors,faces,updates,start}) {
  const points=[],weld=[],mapping=[];
  let palm;
  const at=i=>i<720?start+i:palm+i-720;
  function vertex(i,x,y,z,tone=1) {
    points[i]=new T.Vector3(x,y,z);
    colors[3*at(i)]=skin.r*tone;
    colors[3*at(i)+1]=skin.g*tone;
    colors[3*at(i)+2]=skin.b*tone;
  }
  for(const [f,[x,web,pip,dip,tip,r,spread]] of fingers.entries()){
    const stops=[web,lerp(web,pip,.35),pip-4,pip,pip+5,lerp(pip,dip,.67),
      dip,dip+4,tip-10,tip-6,tip-1.4,tip];
    for(let i=0;i<12;i++){
      const y=stops[i], u=(y-web)/(tip-web);
      const radius=r*radii[i];
      const height=[.12,.076,.081,.115,.118,.056,0,-.022,-.042,-.079,-.13,-.12][i]*r;
      const rise=(f===0?-1:0)+[2,2.4,2.8,2.6,2.1,1.23,.65,.18,-.33,-.63,-.72,-.48][i];
      for(let j=0;j<sections;j++){
        const a=j*PI/6, top=cos(a), side=sin(a);
        const width=i===0?min(9/Math.sqrt(.75),radius+1.3):radius;
        const bend=sin(PI*u)*[-.32,.12,-.13,.86][f];
        const lateral=x+u*spread+bend+width*side;
        const settle=[6.15,2.78,1.53,2.52][f]*smoothstep(i,2,8);
        // The short digit descends from the web. Avoid an extra
        // crest above the PIP followed by a steep dive to the paper.
        const center=f===0&&i<8 ? -1.9-5.88*(y-web)/(stops[8]-web)+
          1.15*sin(PI*(y-web)/(stops[8]-web)) : rise+height-settle;
        const depth=center+top*radius*(top>0?.92:.97);
        vertex(ring(f,i,j),lateral,y-(i===10?1.02*side*side:0),depth,1-.065*(1-u)*side**2-((i===4||i===7)?.048*max(0,-top):0));
      }
    }
  }
  for(let f=0;f<3;f++)for(let j=2;j<=4;j++){
    const a=ring(f,0,j), b=ring(f+1,0,12-j);
    points[a].set(18*(f-1),[86.5,95.8,95.5][f]+(j===3?2:0),[10,2,-7][j-2]);
    points[b].copy(points[a]);
    weld.push([a,b]);
  }
  // Shared sectors sit between adjacent knuckles. Balance the
  // remaining rim so its centroid and the dorsal/palmar midpoint agree.
  for(const [f,[,web]] of fingers.entries()){
    const rim=[1,5,7,11].map(j=>points[ring(f,0,j)]);
    let delta=0;
    for(let j=0;j<12;j++)delta+=web-points[ring(f,0,j)].y;
    for(const p of rim)p.y+=delta/rim.length;
  }
  for(const [i,[x,y,z,w,h,theta]] of thumb.entries())for(let j=0;j<sections;j++){
    const angle=j*PI/6+.76*smoothstep(i,1,6);
    vertex(ring(4,i+1,j),x+1.3*smoothstep(i,1,7)+w*sin(angle)*sin(theta),y-2.5-w*sin(angle)*cos(theta),
      z+h*cos(angle)-smoothstep(i,3,7)*1.35);
  }
  // The thumb root is filled from the palm at assembly time.
  return shell=>{
    palm=colors.length/3;
    const first=faces.length;
    const tri=(a,b,c)=>sign>0?faces.push(a,b,c):faces.push(a,c,b);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
    for(let f=0;f<5;f++)for(let i=0;i<10;i++)for(let j=0;j<sections;j++){
      const a=at(ring(f,i,j)),b=at(ring(f,i,j+1));
      tri(a,b,b+12);
      tri(b+12,a+12,a);
    }
    // Blend the elliptical wrist into a flatter back. At the knuckles,
    // follow the finger fan and let the web dip between adjacent joints.
    // A 4 by 2 opening in the thumb mound leaves three unused internal
    // grid points. Omit them from the animated geometry.
    const loop=(i,j)=>{
      const col=j%36,k=36*i+col;
      if(i===5)return periphery[col];
      return 720+k-(k>=56?3:0);
    };
    for(let i=0;i<5;i++)for(let j=0;j<36;j++) {
      if(i===1 && j>16 && j<20)continue;
      const a=PI*(j/18-.5),top=cos(a),side=sin(a);
      const edge=points[periphery[j]],blend=[.04,.25,.6,.9,1][i];
      const x=lerp(34*side,edge.x,blend)+[2,3,1,.6,.1][i]*max(0,side)**4;
      const y=lerp([33,48,64,68,70][i],edge.y,[0,0,.19,.51,.76][i]);
      const ridge=(1-cos(PI*x/9))*.5;
      const pad=max(0,-top)*max(0,side);
      const depth=top*(19.3+3.7*side**2)+max(0,top)*ridge*1.25-pad*6;
      const knuckle=Math.exp(-(((y-81-.18*x+.01*x*x)/10)**2));
      const z=lerp(depth,edge.z,[0,.03,.23,.55,.80][i])+max(0,top)*ridge*(blend+2.45*knuckle);
      const k=loop(i,j);
      vertex(k,x,y,z,1+.027*ridge);
      mapping.push([at(k),x*.001,y*.001,-2,top]);
      if(i<2 && j>=16 && j<20)continue;
      quad(at(k),at(loop(i,j+1)),at(loop(i+1,j+1)),at(loop(i+1,j)));
    }
    const rim=[loop(1,16)];
    for(let j=16;j<=20;j++)rim.push(loop(0,j));
    rim.push(loop(1,20));
    for(let j=20;j>=16;j--)rim.push(loop(2,j));
    for(const [j,which] of rim.entries()){
      const k=ring(4,0,j),v=points[which];
      vertex(k,v.x,v.y,v.z);
      weld.push([k,which]);
    }
    // Connect 28 wrist samples to 36 samples round the palm.
    const wrist=i=>shell.end-28+((21+sign*i)%28+28)%28;
    let m=0,n=0;
    while(m<28||n<36){
      if((m+1)*36<=(n+1)*28){tri(wrist(m),wrist(m+1),palm+n%36);m++;}
      else {tri(wrist(m),palm+(n+1)%36,palm+n%36);n++;}
    }
    // Add one rounded arc beyond the nail. A single cone between the
    // last full ring and the tip left a sharp corner when the pad lifted.
    const caps=[];
    for(let f=0;f<5;f++){
      const base=colors.length/3;
      for(let j=0;j<sections;j++){
        const k=base+j,next=base+(j+1)%sections;
        const a=at(ring(f,10,j)),b=at(ring(f,10,j+1)),tip=at(ring(f,11,j));
        colors.push(skin.r,skin.g,skin.b);
        caps.push([k,a,at(ring(f,10,j+6)),tip]);
        quad(a,b,next,k);
        tri(k,next,tip);
      }
    }
    const last=faces.length;
    const v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3();
    const map=shell.mapPalm;
    shell.end=colors.length/3;
    shell.mapPalm=attr=>{
      map(attr);
      for(const row of mapping)attr.setXYZW(...row);
      // Interpolate the existing grain coordinates across the new arc.
      for(const [k,a,,tip] of caps)
        attr.setXYZW(k,attr.getX(a),lerp(attr.getY(a),attr.getY(tip),.5),10.5,attr.getW(a));
    };
    const vertices=points.map((_,i)=>3*at(i));
    // As the tracking hand draws in, the two outside fingers arch
    // first. Shorten their projected reach as the joints rise, keeping
    // the segment lengths and the supporting pads on the page.
    const flex=points.map(()=>new T.Vector3());
    for(let f=0;f<4;f++){
      const high=[5.5,8,7.2,1.7][f];
      const center=i=>points[ring(f,i,0)].clone().lerp(points[ring(f,i,6)],.5);
      let retreat=0;
      for(const [lo,hi,z0,z1] of [[0,3,0,high],[3,6,high,.66*high],[6,8,.66*high,.43*high],[8,11,.43*high,.35*high]]){
        const from=center(lo),span=center(hi).sub(from);
        const dz=z1-z0;
        const loss=span.y-Math.sqrt(span.y**2+span.z**2-(span.z+dz)**2);
        for(let i=lo+1;i<=hi;i++){
          const t=(center(i).y-from.y)/span.y;
          const tuck=smoothstep(i,0,10)*[4.35,1.8,-.72,-2.62][f];
          for(let j=0;j<sections;j++)flex[ring(f,i,j)].set(tuck,-retreat-loss*t,lerp(z0,z1,t));
        }
        retreat+=loss;
      }
    }
    // Curl the other fingers into an arch behind the tracing index.
    const folded=points.map(()=>new T.Vector3());
    for(let f=0;f<3;f++){
      const center=i=>points[ring(f,i,0)].clone().lerp(points[ring(f,i,6)],.5);
      const pivots=[center(0),center(3),center(6),center(11)];
      const rise=[.24,.36,.41][f],mid=[-.26,-.245,-.20][f];
      // Bend the last joint in the same sense as the middle joint.
      // Close the fan gradually from the little finger towards the index.
      const axes=[rise,mid,[-.47,-.484,-.434][f]];
      const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),[-.084,-.039,-.014][f]);
      const offset=new T.Vector3();
      for(let h=0;h<3;h++) {
        const base=pivots[h],end=pivots[h+1];
        const L=end.clone().sub(base);
        const axis=new T.Vector3(1,0,0),angle=axes[h];
        for(let k=[1,4,7][h];k<=[3,6,11][h];k++) {
          const orig=center(k),to=orig.clone().sub(base).applyAxisAngle(axis,angle).add(base).add(offset);
          const slope=k===3?(rise+mid)*.5:k===6?(mid+axes[2])*.5:k<3?.46*rise:k===4?.65*mid:angle;
          for(let j=0;j<sections;j++) {
            const i=ring(f,k,j);
            folded[i].subVectors(points[i],orig).applyAxisAngle(axis,slope).add(to)
              .sub(pivots[0]).applyQuaternion(turn).add(pivots[0]).sub(points[i]);
          }
        }
        offset.sub(L).add(L.applyAxisAngle(axis,angle));
      }
    }
    // Put the fleshy part of each pad on the flexor side only. The
    // thumb turns its pad in towards the index. Keep the nail anchors,
    // web and terminal point in their fitted positions.
    const cushion=points.map((_,i)=>{
      if(i>=720)return 0;
      const angle=i%12*PI/6+(i>=576?.76:0);
      return pulp[Math.floor(i%144/12)]*smoothstep(-cos(angle),.28,.96);
    });
    // Linear interpolation between flexed poses shortens the bones.
    // Restore each span along its own direction, carrying its offset
    // into the next hinge. Leave the tracing pad on its page trajectory.
    const correction=Array.from({length:36},()=>new T.Vector3());
    const spans=[];
    for(let f=0;f<3;f++)for(const [a,b] of [[0,3],[3,6],[6,11]]){
      const delta=field=>field[ring(f,b,0)].clone().add(field[ring(f,b,6)])
        .sub(field[ring(f,a,0)]).sub(field[ring(f,a,6)]).multiplyScalar(.5);
      spans.push({f,a,b,rest:delta(points),motion:delta(folded)});
    }
    const curls=[];
    updates.push((buffer,normals,pressure)=>{
      const {lead,lift,cycle,pads}=hand.userData.reading;
      const scale=.001*hand.scale.y;
      for(let f=0;f<4;f++)curls[f]=lead?
        (f===3?.17:.79+.19*cos(cycle*4-.4*f)):.28+.15*sin(cycle+.4*f);
      if(lead)for(const {f,a,b,rest,motion} of spans){
        w.copy(rest).addScaledVector(motion,curls[f]);
        w.multiplyScalar(rest.length()/w.length()-1);
        for(let k=a+1;k<=b;k++)
          correction[12*f+k].copy(correction[12*f+a]).addScaledVector(w,(k-a)/(b-a));
      }
      for(let i=0;i<points.length;i++){
        const f=Math.floor(i/144);
        const curl=lead&&f<3;
        u.copy(points[i]).addScaledVector(curl?folded[i]:flex[i],curls[f]||0);
        if(curl)u.add(correction[Math.floor(i/12)]);
        const {x,y}=u;
        const offset=vertices[i];
        const z=u.z+(curl?.85*smoothstep(Math.floor(i%144/12),3,9):0)+(f===3?lift*6*smoothstep(Math.floor(i%144/12),1,10):0);
        v.set(sign*z,56-y,x).multiplyScalar(scale)
          .applyQuaternion(hand.quaternion).add(hand.position);
        if(cushion[i]&&!curl){
          // The free pad rounds out as the index lifts. Ease the last
          // fraction of a millimetre into a flat bearing surface.
          const gap=v.y-paper-cushion[i]*scale;
          pressure[offset/3]=smoothstep(-gap,0,1.55*scale);
          const edge=.28*scale;
          v.y=paper+(gap>=edge?gap:max(0,gap+edge)**2/(4*edge));
        }
        v.toArray(buffer,offset);
        normals.fill(0,offset,offset+3);
      }
      for(let f=0;f<5;f++){
        const i=vertices[ring(f,9,f===4?4:6)];
        pads[f+(sign>0?5:0)].set(buffer[i],buffer[i+2],max(0,buffer[i+1]-paper)*1000,pressure[i/3]);
      }
      for(const [k,a,b,tip] of caps){
        // Half a radius and one quarter of the remaining length form
        // a smooth crown, fitted to the deformed and mirrored ring.
        u.fromArray(buffer,3*a);
        v.fromArray(buffer,3*b).lerp(u,.5);
        w.fromArray(buffer,3*tip).sub(v);
        u.lerp(v,.46).addScaledVector(w,.74);
        u.y=max(paper,u.y);
        u.toArray(buffer,k*3);
        normals.fill(0,k*3,k*3+3);
      }
      for(let k=first;k<last;k+=3){
        const a=3*faces[k],b=3*faces[k+1],c=3*faces[k+2];
        u.fromArray(buffer,a);
        v.fromArray(buffer,b).sub(u).cross(w.fromArray(buffer,c).sub(u));
        for(let j=k;j<k+3;j++){
          const h=3*faces[j];
          if(h<3*start||h>=3*(start+720)&&h<3*palm)continue;
          normals[h]+=v.x;normals[h+1]+=v.y;normals[h+2]+=v.z;
        }
      }
      for(const [a,b] of weld) {
        v.fromArray(normals,vertices[a]).add(w.fromArray(normals,vertices[b]));
        v.toArray(normals,vertices[a]);v.toArray(normals,vertices[b]);
      }
      // All twelve sectors meet at a single rounded tip.
      for(let f=0;f<5;f++){
        const tip=vertices[ring(f,11,0)];
        v.setScalar(0);
        for(let j=0;j<36;j+=3)v.add(w.fromArray(normals,tip+j));
        for(let j=0;j<36;j+=3)v.toArray(normals,tip+j);
      }
      for(const k of vertices)v.fromArray(normals,k).normalize().toArray(normals,k);
      for(const [k] of caps)v.fromArray(normals,3*k).normalize().toArray(normals,3*k);
    });
  };
}
