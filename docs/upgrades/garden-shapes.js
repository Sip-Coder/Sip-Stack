// Batched section rings for small landmarks (feet, beaks, feelers and eyes).
// Each group has a private surface. The source flock shares cached geometry.
import * as T from 'three';
import {Sections,mesh} from '../life/forms.js';

export const v=(...values)=>new T.Vector3(...values);
export const {smoothstep:ease,lerp}=T.MathUtils;
export class Shapes extends Sections {
  oval(x,y,z,a,b,c,tone,n=16,m=10){
    const rings=[];
    for(let k=0;k<=m;k++){
      const t=Math.PI*(k/m-.5);
      rings.push([y+b*Math.sin(t),a*Math.cos(t),c*Math.cos(t),x,z]);
    }
    this.loft(rings,tone,n);
  }
  rod(from,to,r,s,color,n=10) {
    const a=v(...from),axis=v(...to).sub(a).normalize();
    const across=v().crossVectors(axis,Math.abs(axis.y)<.95?v(0,1,0):v(1,0,0)).normalize();
    const out=v().crossVectors(across,axis);
    this.loft([[0,r,r],[1,s,s]],color,n,0,([x,t,z])=>
      v(...(t?to:from)).addScaledVector(across,x).addScaledVector(out,z).toArray());
  }
  draw(parent,name,options={}) {
    return mesh(parent,this.geometry(),new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,roughness:.65,...options
    }),name);
  }
}
