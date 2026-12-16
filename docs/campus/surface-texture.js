// On touch devices keep painted surfaces in CPU memory while drawing. This
// avoids a canvas GPU backing store competing with the WebGL copy for space.
export const mobileGraphics=typeof window!=='undefined' &&
  (window.matchMedia?.('(any-pointer: coarse)').matches || navigator.maxTouchPoints>0);
export function paintContext(canvas){
  return canvas.getContext('2d',{willReadFrequently:true});
}

// Snapshot finished artwork only. Upload RGBA bytes like the sky and livestock
// textures, bypassing the accelerated canvas-to-WebGL copy. Keep UV orientation,
// mip filtering and caller-selected colour space (some maps encode data).
export function paintedTexture(canvas,anisotropy=1){
  const T=THREE;
  let {width,height}=canvas;
  const scale=1024/Math.max(width,height);
  if(mobileGraphics && scale<1){
    const small=document.createElement('canvas');
    small.width=width=Math.max(1,Math.round(width*scale));
    small.height=height=Math.max(1,Math.round(height*scale));
    const ctx=paintContext(small);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(canvas,0,0,width,height);
    canvas=small;
  }
  const rgba=paintContext(canvas).getImageData(0,0,width,height).data;
  const map=new T.DataTexture(new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength),width,height);
  map.flipY=true;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=mobileGraphics?Math.min(2,anisotropy):anisotropy;
  map.needsUpdate=true;
  return map;
}
