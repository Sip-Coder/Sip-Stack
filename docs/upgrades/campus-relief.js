// Work in the campus builder's centimetres, before attaching the whiskers.
// The 72-column face has only a few vertices across a nostril. Reshape the
// broader cartilages here. Leave the fine inner rim to the surface shader.
export function cartilage({V,spec,head},end) {
  const {width,length,flare,drop,bulb,nose}=spec.identity;
  const g=t=>Math.exp(-t*t);
  for(let i=0;i<end;i+=3) {
    if(V[i+2]<.15)continue;
    const x=Math.abs(V[i])/width;
    const y=(V[i+1]-head)/length;
    if(y>3.0||x>7.4)continue;
    const t=Math.min(1,V[i+2]/4.2),front=t*t*(3-2*t);
    // Carry attached hairs with the chin as its projecting ridge eases
    // into the jaw. At the temple keep the original skull contour.
    const jaw=g(x/3.86)*g((y+9.71)/1.76);
    const lower=g(x/2.95)*g((y+8.07)/.71);
    const a=x/flare,b=y+drop;
    // Support the sidewalls of the bridge. Turn the ala away from the
    // groove at the cheek and roll the underside back toward the lip.
    const wing=g((a-1.47)/.57)*g((b+3.45)/.62);
    const furrow=g((a-2.11)/.37)*g((b+3.5)/.78);
    const tip=g(x/(1.17*bulb))*g((b+3.04)/.75);
    const septum=g(x/.49)*g((b+3.96)/.61);
    const ridge=g(x/1.28)*g((b+1.47)/2.06);
    const sill=g((a-1.)/.49)*g((b+3.88)/.41);
    const roll=g((x-3.86)/1.63)*g((y+1.72)/.78);
    const trough=g((x-2.82)/1.67)*g((y+1.14)/.46);
    const lip=g(x/2.45)*g((y+6.03)/1.07);
    V[i+2]+=front*(.226*wing-.098*furrow+.162*tip*nose+.124*septum+.160*ridge-.081*sill
      +.108*roll-.049*trough-.094*lip-(.167+.332*spec.identity.chin)*jaw+.105*lower);
    V[i+1]+=front*(.062*tip-.082*septum-.045*wing);
  }
}

// Reconstruct the moving skin gradient after the smile, blink and jaw
// displacements. Keep the eye aperture and mouth lining independent.
export function movingNormals(actor,{V:rest,head},face){
  // Body bank adds a shear after the rigid head rotation. Use metres
  // from the final stream so the light also follows that small change.
  const {position,normal}=actor.body.geometry.attributes;
  const V=position.array,N=normal.array;
  const stride=3*face.width,zone=[];
  for(let i=face.from+stride;i<face.to-stride;i+=3) {
    const y=rest[i+1]-head;
    if(y< -10.5||y>5.8||rest[i+2]<1.3)continue;
    zone.push(i);
  }
  return ()=>{
    for(let k=0;k<zone.length;k++){
      const i=zone[k];
      const a=V[i+3]-V[i-3],b=V[i+4]-V[i-2],c=V[i+5]-V[i-1];
      const d=V[i+stride]-V[i-stride],e=V[i+stride+1]-V[i-stride+1],f=V[i+stride+2]-V[i-stride+2];
      const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d;
      const inv=1/Math.sqrt(Math.max(1e-22,x*x+y*y+z*z));
      N[i]=x*inv;N[i+1]=y*inv;N[i+2]=z*inv;
    }
  };
}
