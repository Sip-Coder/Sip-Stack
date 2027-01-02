"""Measure actual Studio frame submissions on paused, matched poses."""
from playwright.sync_api import sync_playwright
import argparse
import os,base64,pathlib

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('url',help='Server rooted at docs/')
parser.add_argument('output',type=pathlib.Path,help='Folder for lossless Split samples')
parser.add_argument('--baseline',action='store_true',help='Skip module fixtures on unmodified main')
args=parser.parse_args()
out=args.output
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader'])
 for tier in ['low','mid','high']:
  p=b.new_page(reduced_motion='reduce')
  p.goto(args.url.rstrip('/')+'/people/?tier='+tier);p.wait_for_selector('article')
  p.evaluate("""async baseline=>{
   const {createStage}=await import('../upgrades/stage.js')
   if(!baseline){
   const T=await import('three')
   const {optimizeScene}=await import('../upgrades/scene-optimize.js')
   const test=new T.Group(), box=new T.BoxGeometry(), mat=new T.MeshBasicMaterial()
   const instances=new T.InstancedMesh(box,mat,3)
   const a=new T.Mesh(box,mat),b=new T.Mesh(box,mat.clone())
   const c=new T.Mesh(box,mat.clone()),d=new T.Mesh(box,mat.clone())
   c.material.onBeforeCompile=()=>{}
   d.material.customProgramCacheKey=()=> 'isolated'
   const mask=new T.Mesh(box.clone(),mat)
   mask.geometry.setAttribute('finishMask',new T.BufferAttribute(new Float32Array(96),4))
   const hand=new T.Mesh(box,mat);hand.name='Right hand'
   const other=instances.clone()
   other.position.x=3
   test.add(a,b,c,d,mask,hand,instances,other)
   const verify=optimizeScene(test,{tier:'low'})
   if(test.children.length!==10 || [hand,mask,c,d].some(n=>!n.layers.mask))
     throw Error('unsafe batching')
   const combined=test.children.find(n=>n.count===6)
   const m=new T.Matrix4()
   combined.getMatrixAt(3,m)
   if(m.elements[12]!==3)throw Error('instance moved')
   b.position.y=1
   verify()
   if(!a.layers.mask || !b.layers.mask)throw Error('late animation lost')
   }
   const host=document.createElement('div')
   document.body.replaceChildren(host)
   host.style='position:fixed;inset:0'
   const gl=WebGL2RenderingContext.prototype
   let count=0
   for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
     const original=gl[k]
     gl[k]=function(...args){count++;return original.apply(this,args)}
   }
   const stage=createStage(host,()=>{})
   const frame=()=>new Promise(requestAnimationFrame)
   window.load=async id=>{await stage.load(cast.find(r=>r.image.endsWith('/cast-'+id+'.webp')),'body');await frame();await frame()}
   const canvas=host.querySelector('canvas'), ctx=canvas.getContext('webgl2')
   window.sample=async([mode,angle,save])=>{
     stage.configure({mode})
     await frame();await frame()
     count=0
     const start=performance.now()
     stage.command('angle:'+angle)
     await frame()
     ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,new Uint8Array(4))
     return [count,Math.round(performance.now()-start),save?canvas.toDataURL().split(',')[1]:null]
   }
  }""",args.baseline)
  for hero in ['sippy','roma','hummin']:
   p.evaluate('id=>load(id)',hero)
   for screen,w,h in [('desktop',1440,900),('phone',390,844),('tablet',768,1024)]:
    save=tier=='low'
    if not save and screen=='tablet':continue
    p.set_viewport_size(dict(width=w,height=h))
    for mode in (['split'] if screen=='tablet' else ['original','upgrade','split']):
     for angle in (['front','quarter','right'] if save and mode=='split' else ['front']):
      calls,ms,data=p.evaluate('args=>sample(args)',[mode,angle,save and mode=='split'])
      assert calls>0, (hero,mode,angle)
      print(tier,hero,screen,mode,angle,calls,ms,flush=True)
      if data:(out/f'{screen}-{hero}-{angle}.png').write_bytes(base64.b64decode(data))
  p.close()
 b.close()
