"""Check the high-tier linear light buffer before tone mapping can mask broken edge pixels."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 690, 'height': 460}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(args.url.rstrip('/') + '/people/?tier=high')
    page.wait_for_selector('article')
    results = page.evaluate(r"""async () => {
      const T=await import('three');
      const {createStage}=await import('../upgrades/stage.js');
      const host=document.createElement('div');
      host.style.cssText='position:fixed;inset:0;width:690px;height:460px;z-index:10';
      document.body.append(host);
      const stage=createStage(host,()=>{});
      stage.configure({mode:'split',light:'studio'});
      // Read the resolved 16-bit target as the display pass begins. Negative
      // radiance can become a black or white pinprick depending on occlusion.
      let ink, last;
      T.Scene.prototype.onBeforeRender=function(renderer) {
        const target=renderer.getRenderTarget();
        if(target?.depthTexture && target.texture.type===T.HalfFloatType) ink=target;
        if(!ink || this.children[0]?.material?.uniforms?.colorMap?.value!==ink.texture) return;
        const {width,height}=ink;
        const values=new Uint16Array(width*height*4);
        renderer.readRenderTargetPixels(ink,0,0,width,height,values);
        const result={visible:0,bad:0};
        for(let i=0;i<values.length;i+=4) {
          if(values[i+3]<0x1400) continue;
          result.visible++;
          for(let c=i;c<i+3;c++) {
            // Exclude signed zero. All bits set in the exponent means infinity or NaN.
            if(values[c]>0x8000 || (values[c]&0x7c00)===0x7c00) {result.bad++;break;}
          }
        }
        last=result;
      };
      const results=[];
      for(const id of ['pedia_uni-0','pedia_uni-13','uni-47','uni-36','pedia_uni-31','pedia_uni-92']){
        last=null;
        await stage.load(cast.find(row=>row.image.endsWith('/'+id+'.webp')),'portrait');
        results.push({id,...last});
        last=null;
        stage.command('step');
        await new Promise(requestAnimationFrame);
        results.push({id:id+' step',...last});
      }
      stage.destroy();
      return results;
    }""")
    browser.close()
    print(results)
    assert not errors, errors
    assert all(x['visible'] > 5000 and x['bad'] == 0 for x in results), results
