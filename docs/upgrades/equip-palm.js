import {elbowStudy,sections} from './equip-elbow.js';
import * as T from 'three';

// Station distance from the wrist (towards the fingers), thickness and
// breadth radii, all in mm. Carry one surface around the bend instead of
// nesting a spherical wrist between the two open ends of the source mesh.
const wristRings=[
  [-66,31.4,34.5],[-58,30.6,33.8],[-39,28.4,32],[-25,25.8,30],
  [-15,24.3,29.5],[-8,23.2,29],[0,22,29],[7,21.5,29],
  [14,21.5,30],[23,20,32],[32,19,34],[43,18.4,36],[54,17.9,37],
  [65,17,37],[75,15.5,36]
];
const bareRings=[
  [-217,40,40],[-214,45,45],[-206,45,45],[-180,45,46],[-142,42,44],[-104,37,39],...wristRings
];
const radial=28;
const directions=Array.from({length:radial},(_,i)=>{
  const theta=2*Math.PI*i/radial;
  return [Math.cos(theta),Math.sin(theta)];
});
const wrist=new T.Vector3(), base=new T.Vector3();
const across=new T.Vector3(), depth=new T.Vector3(), point=new T.Vector3();
const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), d=new T.Vector3();
const fore=new T.Vector3(), distal=new T.Vector3();
const twist=new T.Quaternion(), orientation=new T.Quaternion();

export function palmStudy({hand,lower,upper,sign,skin,armSkin,bare,glove,colors,faces,updates,reading,carrying}) {
  const stations=reading ? wristRings.slice(0,10) : bare ? bareRings : wristRings;
  // Keep the two existing digit ranges stable. The first three rings
  // reuse the old wrist's 84 vertices, and the rest follow both hands.
  const head=colors.length/3;
  for(let i=0;i<3*radial;i++) colors.push(0,0,0);
  return ()=>{
    const tail=colors.length/3;
    const index=(i,j)=>(i<3 ? head+i*radial : tail+(i-3)*radial)+(j+radial)%radial;
    const rings=stations.map(([station,width,height],i)=>directions.map(([x,z],j)=>{
      const dorsal=sign*x;
      // Carrying hands seat the upright posts against the deeper 80 mm
      // pad of the original grip. Preserve that profile on the inside.
      const bearing=carrying && station===75 ? T.MathUtils.smoothstep(-dorsal,.65,.96) : 0;
      const y=station+5*bearing,w=width-2.3*bearing,h=height-.5*bearing;
      const pad=Math.exp(-(((z-.54)/.42)**2+((y-40)/21)**2))*Math.max(0,-dorsal);
      const handWeight=T.MathUtils.smoothstep(y,8,60);
      const joints=Math.cos((z*h-8.5)*Math.PI/8.5)*Math.exp(-(((y-79)/19)**2));
      // Flatten the back of the hand, then round over the knuckles and
      // build out the muscle running from the heel to the base of the thumb.
      const wrinkle=glove ? Math.sin(.52*y+1.2*z+x)*Math.exp(-(((y+4)/16)**2)) : 0;
      // Let the extensor tendons fan out towards the knuckles. Restrict
      // the added relief to the back, preserving the pads fitted to tools.
      const back=T.MathUtils.smoothstep(dorsal,.3,.9);
      const line=z*h/(.57+.43*handWeight);
      const tendon=Math.cos((line-8.5)*Math.PI/8.5)*Math.exp(-(((y-51)/42)**2));
      // The last station seats the rolled grip against tool handles.
      // The finger web continues from this open boundary.
      const ridge=back*(1.74*joints+.83*tendon)*(glove?.79:1);
      const web=T.MathUtils.smoothstep(y,69,85);
      const valley=.5+.5*Math.cos(z*h*Math.PI/8.5);
      // Carry the distal palm back with the knuckle arc so the retreated little knuckle stays covered.
      const arc=T.MathUtils.smoothstep(y,58,86);
      const knuckleReach=arc*(z<-.15 ? 8*T.MathUtils.smoothstep(-z,.18,.92) : z>.45 ? 1.1 : 0);
      // Roll the exposed knuckle edge back, keeping the inner bearing
      // surface fixed where cups, rods and carrying handles rest.
      const roll=y===75 ? T.MathUtils.smoothstep(dorsal,-.45,0) : 0;
      const offset=y-station-roll*5.9+web*(1.9-3.3*valley-1.5*T.MathUtils.smoothstep(-z,.28,.93))+knuckleReach;
      const xx=x*(w*(1+.28*z*z*handWeight)+.92*joints+wrinkle+ridge)+x*pad*6;
      const zz=z*(h+1.2*x*x*handWeight+wrinkle+arc*(z<0?3.4:1.2)-roll*1.5)+2.5*pad;
      const warmth=Math.max(0,-dorsal)*handWeight;
      const shade=1-.056*pad+.095*wrinkle+.045*joints-.155*valley*web;
      const k=index(i,j);
      const tint=bare ? armSkin.clone().lerp(skin,T.MathUtils.smoothstep(y,-200,-40)) : skin;
      colors[3*k]=tint.r*shade*(1+(glove ? 0 : .1*warmth));
      colors[3*k+1]=tint.g*shade;
      colors[3*k+2]=tint.b*shade;
      if(i) faces.push(index(i-1,j),index(i-1,j+1),index(i,j+1),index(i,j+1),k,index(i-1,j));
      return [xx*.001,zz*.001,k*3,offset*.001];
    }));
    const end=colors.length/3;
    const join=upper && elbowStudy({upper,lower,radial,armSkin,faces,colors,index,head});
    updates.push((buffer,normals)=>{
      distal.set(0,-1,0).applyQuaternion(hand.quaternion);
      fore.set(0,-1,0).applyQuaternion(lower.quaternion);
      const scale=hand.scale.y;
      wrist.copy(hand.position).addScaledVector(distal,-.056*scale);
      // Use the minimum turn between the two axes. Directly interpolating
      // bone quaternions can twist a whole turn when an arm crosses the body.
      twist.setFromUnitVectors(distal,fore).multiply(hand.quaternion);
      const elbow=bare && orientation.copy(lower.quaternion).invert().multiply(twist);
      const angle=bare ? Math.atan2(elbow.y,elbow.w)*2 : 0;
      for(let i=join?3:0;i<rings.length;i++) {
        const y=stations[i][0], t=T.MathUtils.clamp((y+32)/64,0,1);
        orientation.slerpQuaternions(twist,hand.quaternion,t);
        const size=T.MathUtils.lerp(lower.scale.x,scale,t);
        across.set(size,0,0).applyQuaternion(orientation);
        depth.set(0,0,size).applyQuaternion(orientation);
        base.copy(wrist);
        if(y<=-32) base.addScaledVector(fore,.001*y*lower.scale.y);
        else if(y>=32) base.addScaledVector(distal,.001*y*scale);
        else base.addScaledVector(fore,-.032*(1-t)**2*lower.scale.y)
          .addScaledVector(distal,.032*t*t*scale);
        for(const [x,z,k,offset] of rings[i]) {
          if(bare && i<3) {
            // Ease onto the 12-sided elbow in its own frame. Project
            // radially to avoid a twist when the palm rolls over.
            const u=Math.atan2(z,x)-angle;
            const sector=Math.PI/6;
            const bevel=Math.cos(sector/2)/Math.cos(u-Math.round(u/sector-.5)*sector-sector/2);
            const radius=(i===2 ? .045 : .0449*bevel)*(i===0 ? .95 : 1);
            point.set(radius*Math.cos(u),-.261-y*.001,radius*Math.sin(u))
              .multiply(lower.scale).applyQuaternion(lower.quaternion).add(lower.position);
          } else point.copy(base).addScaledVector(across,x).addScaledVector(depth,z).addScaledVector(distal,size*offset);
          point.toArray(buffer,k);
        }
      }
      if(join)join(buffer,normals);
      for(let i=0;i<rings.length;i++) for(let j=0;j<radial;j++) {
        const k=index(i,j)*3;
        a.fromArray(buffer,index(i,j+1)*3).sub(b.fromArray(buffer,index(i,j-1)*3));
        const prev=join && !i ? end+(sections-1)*radial+j : index(Math.max(0,i-1),j);
        c.fromArray(buffer,index(Math.min(rings.length-1,i+1),j)*3).sub(d.fromArray(buffer,prev*3));
        a.cross(c).normalize().toArray(normals,k);
      }
    });
    return {
      head,tail,end,
      // Station and breadth are fixed to the skin as the wrist twists.
      mapPalm(map) {
        // Continue the forearm grain under rolled sleeves without
        // assigning the knuckle or fingernail bands to the elbow.
        if(join)for(let i=0;i<sections;i++)directions.forEach(([x,z],j)=>{
          map.setXYZW(end+i*radial+j,z*.045,-.355+.138*i/sections,-2,x*sign);
        });
        stations.forEach(([y,,h],i)=>directions.forEach(([x,z],j)=>{
          map.setXYZW(index(i,j),z*h*.001,y*.001,-2,x*sign);
        }));
      }
    };
  };
}

// A lightly arched nail with a rounded cuticle and a narrow pale free
// edge. Sample the actual pad rings so the plate follows each distal joint.
export function nailStudy({start,skin,colors,faces,updates,reading,sign}) {
  const bed=skin.clone().lerp(new T.Color(0xd98d8c),.36);
  const edge=new T.Color(0xffe1c7);
  const rows=reading
    ? [[7.2,.57],[7.31,.91],[7.45,1.17],[7.72,1.33],[8.46,1.43],[9.25,1.46],[9.39,1.4],[9.68,1.18]]
    : [[6.7,.25],[6.94,.89],[7.5,1.19],[8.5,1.22],[8.88,1.08],[9.11,.73]];
  const first=colors.length/3, columns=7;
  const grid=[];
  for(let f=0;f<5;f++) for(let i=0;i<rows.length;i++) for(let j=0;j<columns;j++) {
    const [height,width]=rows[i];
    // Readers expose the whole plate. A pale half-moon emerges from
    // the proximal fold, with a separate narrow edge over the fingertip.
    const x=j/3-1, s=x*width;
    const moon=i===1||i===2 ? (1-x*x)*(f===4?.16:.092) : 0;
    const free=i===7?.51:i===6?.24:i===5?.042:0;
    const pale=reading ? moon+free : i===5 ? .45 : i===4 ? .10 : .027;
    const tone=bed.clone().lerp(edge,pale);
    if(reading && i<6) {
      tone.g*=.98-.095*x*x;
      tone.b*=.98-.076*x*x;
      tone.multiplyScalar(.97+.038*Math.cos(f*4.3+j*2.9));
    }
    if(!i || !j || j===columns-1)tone.multiplyScalar(.84);
    const k=colors.length/3;
    colors.push(tone.r,tone.g,tone.b);
    if(i && j) {
      if(reading && sign<0)faces.push(k-columns-1,k,k-columns,k,k-columns-1,k-1);
      else faces.push(k-columns-1,k-columns,k,k,k-1,k-columns-1);
    }
    // The cuticle rows follow the same arc so the inside of the
    // narrower first row cannot fold over the next row on a turn.
    const u=height+(reading
      ? (i<4 ? .16*s*s : i>=5 ? -.31*x*x : 0)
      : (i<2 ? .105*s*s : i>=4 ? -.36*x*x : 0));
    const ring=Math.floor(u), sector=Math.floor(s);
    const idx=o=>3*(start+f*144+12*ring+((sector+o+12)%12));
    grid.push([k*3,idx(0),idx(1),s-sector,u-ring,
      .00039+.00035*(1-x*x)*(i===0 || i===rows.length-1 ? 0 : 1)]);
  }
  const sample=(buffer,k,l,t,u)=>a.fromArray(buffer,k).lerp(b.fromArray(buffer,l),t)
    .lerp(c.fromArray(buffer,k+36).lerp(d.fromArray(buffer,l+36),t),u);
  updates.push((buffer,normals)=>{
    for(const [out,k,l,t,u,rise] of grid) {
      point.copy(sample(normals,k,l,t,u)).normalize().toArray(normals,out);
      sample(buffer,k,l,t,u).addScaledVector(point,rise).toArray(buffer,out);
    }
  });
  return [first,colors.length/3];
}
