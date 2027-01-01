// Crate uprights and horizontal truck bars use the same hand frame.
// +Y follows the handle. Axial clearance and pad compression are in mm.
import {MathUtils} from 'three';
import {bindPalms} from './campus-tool-palms.js';

const {smoothstep:ease}=MathUtils;

export function loadPalms(mesh,actor,r) {
  const width=mesh.man?1.1:1;
  const fit=r===15 ? {
    drop:mesh.man?8.6:5.3,under:1.27,pad:.262,thumb:.142,
    angle:[2.95,3.06,2.91,2.34],arch:[2.2,2.9,1.9,.9],squeeze
  } : {
    drop:mesh.man?6.3:2.1,under:1.27,pad:.267,thumb:.167,
    angle:[71.8,76.7,70.4,53.7].map(l=>l*width/(r+8*width)),
    arch:[.7,.5,1.4,2.5].map(h=>h*width),squeeze
  };
  return bindPalms(mesh,actor,r,fit);

  function squeeze({V},hand,pads){
    const [x,y]=hand.center;
    // The thumb eases up the shaft only when the load is resting.
    const thumb=[];
    for(let k=1;k<16;k++) for(let i=0;i<9;i++){
      const j=hand.from+3*(1013+9*k+i)+2;
      thumb.push([j,V[j],ease(k,1,13)]);
    }
    // Shorter chords from the last five rings can meet a narrower
    // radial limit than the longer edges near each knuckle.
    for(const pad of pads) {
      const i=(pad.j-hand.from)/3;
      // Keep the first distal ring in contact as the fingertip unloads.
      const ring=Math.floor((i-437)%144/9);
      pad.relief=0;
      if(i>=437&&i<1013&&ring>=11) {
        pad.limit=r+.167;
        pad.relief=1.1*ease(ring,11,15)*(1-ease(pad.rho,r+1,r+6));
      }
    }
    return (load,shift=0)=>{
      const relax=1-ease(load,.18,.94);
      const force=.81+.41*load+.07*shift*hand.side;
      for(const {j,ux,uz,rho,limit,relief} of pads){
        const dist=.1*(Math.max(limit,rho-force*(1-ease(rho,r+1,r+6)))+relief*relax);
        V[j]=x+ux*dist;
        V[j+1]=y+uz*dist;
      }
      for(const [j,z,w] of thumb)V[j]=z+.153*w*(1-load);
    };
  }
}
