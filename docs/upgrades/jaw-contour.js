import {MathUtils} from 'three';

// Work once on the fitted portrait in centimetres. The sparse control
// rings can leave a second corner between the cheek and mandibular angle.
// Estimate the lateral contour on each side and ease its curvature over
// ~6 mm, without changing the chin, mouth, cheekbones or head width.
export function easeJaw(V,face,end) {
  const {from,width,rows}=face;
  const stride=3*width;
  const {abs,round,min,max}=Math;
  const {smoothstep,lerp}=MathUtils;
  for(const side of [-1,1]){
    const start=from+3*round(width*(side<0?.25:.75));
    const level=r=>V[start+stride*r+1];
    const lateral=r=>side*V[start+stride*r];
    const shift=new Float32Array(rows);
    // Symmetric binomial filter. Preserve a straight taper even on the
    // sloping underside, where neighbouring rows aren't evenly spaced.
    for(let r=3;r<rows*.4;r++){
      const h=level(r),x=lateral(r),t=r/(rows-1);
      const weight=smoothstep(t,.048,.107)*(1-smoothstep(t,.265,.378));
      let delta=0;
      for(let k=1;k<=3;k++){
        const f=(h-level(r-k))/(level(r+k)-level(r-k));
        const mid=lerp(lateral(r-k),lateral(r+k),f);
        delta+=(k===1?15:k===2?6:1)*(mid-x);
      }
      shift[r]=weight*max(-.105,min(.04,delta/32));
    }
    // Apply one displacement field to the underlying skin and its
    // attached whiskers and details. Ease out before the mouth corners.
    for(let i=from;i<end;i+=3){
      const x=side*V[i],y=V[i+1];
      if(x<3.1||y<=level(2)||y>=level(Math.ceil(rows*.4)))continue;
      let r=2;
      while(level(r+1)<y)r++;
      const f=(y-level(r))/(level(r+1)-level(r));
      V[i]+=side*smoothstep(x,3.1,5.1)*lerp(shift[r],shift[r+1],f);
    }
  }
}
