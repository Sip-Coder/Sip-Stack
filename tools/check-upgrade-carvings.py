"""Check that sculpture studies retain their source geometry and stay still."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Base URL serving docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {model,dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {createStage}=await import('../upgrades/stage.js');
      const rows=cast.filter(row=>row.kind==='Sculpture');
      const assert=(ok,msg)=>{ if(!ok)throw Error(msg); };
      const media={};
      const same=(a,b)=>a.length===b.length&&a.every((v,k)=>v===b[k]);
      let vertices=0;
      for(const row of rows) {
        const signal=new AbortController().signal;
        const [reference,study]=await Promise.all([model(row,signal),revision(row,signal)]);
        const surface=await createSurface(study,row,signal);
        try {
          const source=reference.geometry, g=study.geometry;
          const untouched=source.attributes.color.array.slice(), ink=g.attributes.color.array.slice();
          assert(g!==source&&reference.material!==study.material,row.name+' shared resources');
          assert(!study.userData.animate&&!reference.userData.animate,row.name+' motion');
          assert(!reference.userData.carvingFocus,row.name+' reference metadata');
          const key=study.material.userData.medium;
          media[key]=(media[key]||0)+1;
          vertices+=g.attributes.position.count;
          const sameIndex=g.index?same(g.index.array,source.index.array):!source.index;
          assert(sameIndex,row.name+' topology');
          const [x,y,r=.399]=study.userData.carvingFocus;
          const bb=new T.Box3().setFromObject(reference);
          const scale=2/Math.max(...bb.getSize(new T.Vector3()).toArray());
          const centre=bb.getCenter(new T.Vector3());
          const v=new T.Vector3();
          let nearest=Infinity;
          for(let i=0;i<g.attributes.position.count;i++){
            v.fromBufferAttribute(g.attributes.position,i).sub(centre).multiplyScalar(scale);
            nearest=Math.min(nearest,Math.hypot(v.x-.106*v.z-x,v.y-.068*v.z-y));
          }
          assert(nearest<r*.72,row.name+' detail targeted empty space: '+nearest);
          for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),row.name+' invalid geometry');
          for(const detail of [0,2,1]){
            surface.apply({detail,sheen:2-detail,palette:detail?'original':'terracotta'});
            // No pose callback. Let a real animation frame elapse in each
            // finish and compare every position, pigment and world matrix.
            await new Promise(requestAnimationFrame);
            reference.updateMatrixWorld(true);
            study.updateMatrixWorld(true);
            assert(same(reference.matrixWorld.elements,study.matrixWorld.elements),row.name+' transform');
            assert(same(g.attributes.position.array,source.attributes.position.array),row.name+' geometry');
            assert(same(untouched,source.attributes.color.array)&&same(ink,g.attributes.color.array),row.name+' pigment');
            surface.restore();
          }
        } finally {surface.dispose();dispose(study);dispose(reference);}
      }
      assert(rows.length===112,'incomplete sculpture set');
      // Exercise the shared camera where the old centre crop missed both
      // sculptures, including narrow split mode on a phone.
      const host=document.createElement('div');
      host.style='position:fixed;top:0;left:0;width:320px;height:320px;z-index:99999';
      document.body.append(host);
      let state;
      // Preserve the last static frame for inspection across compositor swaps.
      const getContext=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,opts) {
        return getContext.call(this,type,type==='webgl2'?{...opts,preserveDrawingBuffer:true}:opts);
      };
      const stage=createStage(host,s=>state=s);
      HTMLCanvasElement.prototype.getContext=getContext;
      const gl=host.querySelector('canvas').getContext('webgl2');
      const frame=()=>new Promise(requestAnimationFrame);
      let views=0;
      try {
        for(const id of [469,477,494,537,574]){
          await stage.load(cast[id]);
          assert(!state.moving&&!state.playing,'sculpture playback');
          for(const [width,height] of [[320,320],[950,460]]) {
            host.style.width=width+'px';host.style.height=height+'px';
            await frame();await frame();
            stage.configure({mode:'split'});
            stage.command('hands');await frame();await frame();
            const side=width/2,block=side/2|0;
            const bytes=new Uint8Array(4*block*block);
            for(const half of [0,1]) {
              gl.readPixels(half*side+(side-block)/2,(height-block)/2,block,block,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
              let occupied=0;
              for(let i=3;i<bytes.length;i+=4)if(bytes[i]>128)occupied++;
              assert(occupied>block*block*.1,id+' empty detail '+width+'px, pane '+half);
              views++;
            }
            stage.configure({mode:'original'});
            assert(Math.abs(state.zoom-3.2)<1e-5,id+' original preset');
            stage.command('reset');
            assert(state.zoom===1,id+' reset');
          }
        }
      } finally {stage.destroy();host.remove();}
      return {models:rows.length,vertices,media,repeatFrames:rows.length*3,views};
    }"""))
    browser.close()
    if errors:
        raise RuntimeError(errors)
