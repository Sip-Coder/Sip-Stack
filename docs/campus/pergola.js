import {paintContext,paintedTexture} from './surface-texture.js';
import {vineLeaves} from './vine-leaves.js';

const {sin,cos,PI}=Math;

// The grain follows the length of each piece, including the knee braces.
// Bake the joinery together so the entire timber frame takes one draw.
function carpentry(k,random){
  const T=k.THREE,canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const c=paintContext(canvas);
  c.fillStyle='#ba7646';c.fillRect(0,0,512,128);
  for(let i=0;i<640;i++){
    const y=random()*128;
    c.beginPath();
    for(let x=0;x<=512;x+=4){
      const wave=3*sin(x*PI/128+y*.11)+5*cos(x*PI/256+y*.06);
      c.lineTo(x,y+wave+random()*.77);
    }
    c.lineWidth=.2+random()*1.6;
    c.strokeStyle=i%3?'#421f0d26':'#ffdc963b';c.stroke();
  }
  const map=paintedTexture(canvas,4);
  map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  const pos=[],colors=[],uv=[],faces=[];
  const unit=new T.BoxGeometry(),p=unit.attributes.position;
  const up=new T.Vector3(0,1,0),q=new T.Quaternion(),v=new T.Vector3();
  function beam(start,end,width,depth,tint,cut=0){
    const a=new T.Vector3(...start),axis=new T.Vector3(...end).sub(a);
    const length=axis.length(),offset=random(),base=pos.length/3;
    q.setFromUnitVectors(up,axis.normalize());
    const color=new T.Color(tint);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const cap=Math.abs(unit.attributes.normal.getY(i))===1;
      const u=(v.y+.5)*length-Math.sign(v.y)*cut*(.5+v.z);
      uv.push(offset+(cap?v.x*width:u)/2.6,.5+(cap?v.z:v.x+v.z)*.43);
      colors.push(color.r,color.g,color.b);
      v.set(v.x*width,u,v.z*depth).applyQuaternion(q).add(a);
      pos.push(v.x,v.y,v.z);
    }
    for(const i of unit.index.array)faces.push(base+i);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(faces);geo.computeVertexNormals();
    k.mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true}));
  }
  return {beam,finish};
}

export function harvestPergola(k,grapes,top){
  const {ground,block,rod,box,cyl}=k,leaf=vineLeaves(k);
  const posts=[-47.76,-43.965,-39.91,-35.72,-31.797];
  const iron=0x32443e,bronze=0xc49353,bark=0x604027,stem=0x839331;
  let seed=741;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const {beam,finish}=carpentry(k,random);
  for(const x of posts){
    const y=ground(x,9.22);
    block(x,9.22,.24,.254);
    box(x,y+.19,9.22,.254,.414,.26,0xb48d6e);
    box(x,y+.393,9.22,.286,.067,.29,0xe2bc92);
    beam([x,y+.41,9.22],[x,top-.12,9.22],.17,.17,0xd3b79d);
    for(const h of [y+.468,top-.27,top-.99]){
      box(x,h,9.22,.185,.075,.185,iron);
      cyl(x,h,9.317,.018,.018,.014,bronze,6,PI/2);
    }
    beam([x,top-.898,9.22],[x,top-.093,10.47],.115,.127,0xd4b498);
    beam([x,top-.061,8.85],[x,top-.061,11.68],.172,.183,0xf0d6b5,.135);
    for(const z of [9.22,11.295]){
      box(x,top-.066,z,.185,.13,.067,iron);
      cyl(x,top-.066,z,.022,.022,.2,bronze,6,0,0,PI/2);
    }
  }
  for(const z of [9.22,10.33,11.295])
    beam([-48.12,top+.09,z],[-31.42,top+.09,z],.161,.129,0xc09b7b);
  for(let i=0;i<26;i++){
    const x=-47.95+i*.654;
    beam([x,top+.215,8.915],[x,top+.215,11.61],.066,.094,0xffe8c5,.073);
  }
  finish();

  // Small overlaps close the elbows of the open-ended branch segments.
  function cane(a,b,r){
    const axis=b.map((n,i)=>n-a[i]);
    const overlap=.65*r/Math.hypot(...axis);
    rod(a.map((n,i)=>n-axis[i]*overlap),b.map((n,i)=>n+axis[i]*overlap),r,bark,7);
  }

  // Alternate leaves on short petioles. A shoot grows out over a rail,
  // then bends under its own weight. The youngest leaves are smaller.
  function shoot(origin,angle,length,drop){
    let joint=origin;
    const count=Math.ceil((length+drop)/.115);
    for(let i=1;i<=count;i++){
      const t=i/count,reach=length*sin(1.65*t),a=angle+.15*sin(5*t);
      const next=[origin[0]+reach*sin(a),origin[1]+.09*sin(PI*t)-drop*t*t,
        origin[2]+reach*cos(a)];
      rod(joint,next,.011-.006*t,stem,5);
      const side=i%2?1:-1,yaw=a+side*(.47+random()*1.16);
      const tip=[next[0]+.095*sin(yaw),next[1]+.045*random(),next[2]+.095*cos(yaw)];
      rod(next,tip,.0045,stem,4);
      leaf(tip,(.141+.061*random())*(1-.45*t*t),yaw,
        -.69-random()*.99+Math.min(1,drop*2)*t,side*(random()-.5),t>.82?2:random()<.47?0:1);
      joint=next;
    }
    if(drop<.24)return;
    // The growing tip curls back on itself beyond the last leaf.
    const end=joint;
    for(let i=1;i<=16;i++){
      const a=i*.53,r=.051-i*.0025;
      const next=[end[0]+r*sin(a),end[1]-.053+r*cos(a),end[2]+.003*i];
      rod(joint,next,.0034,stem,4);joint=next;
    }
  }

  // Each trunk forks at the top of a post. One arm crosses the rafters
  // to feed the outer rail. Keep fruit and trailing tips clear of the lamps.
  for(const [index,x] of posts.entries()){
    const y=ground(x,9.22);
    let joint=[x+.212,y-.045,9.22];
    for(let i=1;i<=16;i++){
      const t=i/16,a=Math.max(0,t-.19)*(7.9+index*.54);
      const r=i<=3?.203:.16;
      const next=[x+r*cos(a),y+(top+.292-y)*t,9.22+r*sin(a)];
      cane(joint,next,.052-.021*t);
      if(i===5||i===9||i===12||i===14)shoot(next,PI/2-a,.245,.21);
      joint=next;
    }
    const fork=joint;
    for(const side of [-1,1]){
      const z=side<0?9.085:11.46;
      let start=fork;
      if(side>0)for(let j=1;j<=14;j++){
        const next=[x+.12*sin(j*.61),top+.293+.023*sin(j*1.3),fork[2]+(z-fork[2])*j/14];
        cane(start,next,.026);start=next;
        if(j%3===1)shoot(start,j%2?PI/2:-PI/2,.28+.42*random(),.08);
      }
      for(const dir of [-1,1]){
        const neighbor=posts[index+dir];
        if(!neighbor)continue;
        const length=Math.abs(neighbor-x)*(.49+.08*sin(index*3+side+dir));
        let node=start;
        for(let i=1;i<=12;i++){
          const t=i/12;
          const next=[x+dir*length*t,top+.224+.057*sin(t*8+index),z+.07*sin(i*.91+index)];
          cane(node,next,.027-.014*t);
          if(i%2===1){
            const out=i%4===1;
            const inwardDrop=i===3?.4:.11;
            shoot(next,(out?side:-side)>0?0:PI,out?.22+.17*random():.42+.45*random(),
              out?.29+.54*random():inwardDrop);
          }else if(i===6||i===10){
            const a=(side>0?0:PI)+dir*(.23+random()*.6);
            shoot(next,a,.26+.19*random(),.12+.22*random());
          }
          if(i===7&&!(side<0&&index%2===0)){
            const r=.88+.37*random(),u=next[0]+.08*dir,v=z+side*.16;
            const h=top-.12-random()*.145;
            rod(next,[u,h+.096*r,v],.009,stem,5);
            grapes.bunch(u,h,v,r,random()*2*PI);
          }
          node=next;
        }
      }
    }
  }
}
