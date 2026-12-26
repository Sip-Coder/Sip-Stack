import {terraceStaff} from './terrace-staff.js';
import {fineDining} from './terrace-fine.js';
import {terraceDining} from './terrace-dining.js';
import {terraceBack,backLevel} from './terrace-back.js';
import {terraceMarket} from './terrace-market.js';

// The dining room, service corridor and covered market share a ground
// floor. Only the two openings connect them, never the stairs above.
export function terraceFloor(hall){
  return (x,z,y=0)=>{
    if(Math.abs(y)<.6){
      if(z< -7.66&&z>=-21.68&&Math.abs(x)<=9.68)
        return z< -8.32||Math.abs(x)<1.52?0:NaN;
      if(x>9.68&&x<=25.68&&Math.abs(z)<=7.66)
        return x>10.32||Math.abs(z-6)<.92?0:NaN;
    }
    return hall(x,z,y);
  };
}

export function terraceLevel(x,z){
  if(z< -8)return backLevel(x,z);
  if(x>10)return 'Terrace Market';
  return x>2&&Math.abs(z)<4.4?'The bar':'Dining room';
}

// Portals replace entire wall sections, including the skirting, windows
// and trim on the two original exterior walls.
export function terraceWalls(k,sign){
  const {box,rod}=k;
  const wood=0x613728,brass=0xe3ac57,plaster=0xe9b77e,teal=0x154941;
  function portal(x,z,angle,left,right,r,there,back){
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(u,h,v)=>[x+u*c+v*s,h,z-u*s+v*c];
    const piece=(u,h,v,w,b,d,color)=>box(...at(u,h,v),w,b,d,color,angle);
    for(const side of [-1,1]){
      const span=(side<0?left:right)-r,mid=side*(span/2+r);
      piece(mid,2.25,0,span,4.5,.3,plaster);
      piece(mid,.43,0,span,.86,.37,wood);
      piece(mid,.89,0,span,.08,.41,brass);
      piece(side*r,1.26,0,.17,2.52,.49,teal);
      for(const y of [.16,.31,2.34,2.45])piece(side*r,y,0,.24,.075,.54,brass);
    }
    piece(0,3.94,0,2*r,1.12,.3,plaster);
    const arch=a=>[r*Math.cos(a),2.5+.89*Math.sin(a)];
    for(let i=0;i<24;i++){
      const [u,h]=arch(i*Math.PI/24),[v,b]=arch((i+1)*Math.PI/24);
      const low=(h+b)/2;
      piece((u+v)/2,(3.4+low)/2,0,u-v+.001,3.4-low,.299,wood);
      for(const side of [-1,1]){
        rod(at(u,h,.158*side),at(v,b,.158*side),.082,teal,8);
        rod(at(u,h,.235*side),at(v,b,.235*side),.024,brass,6);
      }
    }
    sign(...at(0,3.72,.22),r*1.92,.46,there,angle);
    sign(...at(0,3.72,-.22),r*1.92,.46,back,angle+Math.PI);
  }
  portal(0,-8,0,10,10,1.8,'Kitchen & receiving','Dining room');
  portal(10,6,-Math.PI/2,14,2,1.2,'Terrace Market','Restaurant');
}

export function terrace(k,sign,windows){
  const {staff,finish}=terraceStaff(k);
  const tools={staff,sign,windows};
  terraceDining(k,tools);
  terraceBack(k,tools);
  terraceMarket(k,tools);
  fineDining(k,tools);
  return finish();
}
