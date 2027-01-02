"""Measure actual Studio frame submissions on paused, matched poses."""
from playwright.sync_api import sync_playwright
import argparse,json,statistics,io
from PIL import Image
import os,base64,pathlib

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('url',help='Server rooted at docs/')
parser.add_argument('output',type=pathlib.Path,help='Folder for lossless Split samples')
parser.add_argument('--baseline',action='store_true',help='Skip module fixtures on unmodified main')
parser.add_argument("--suite", choices=["views","phone","caps"],default="views")
parser.add_argument('--tiers',nargs='+',default=['low','mid','high'])
parser.add_argument('--actors',nargs='+')
parser.add_argument('--resume',action='store_true',help='Reuse completed stills in this run only')
args=parser.parse_args()
out=args.output
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader'])
 for tier in args.tiers:
  if args.suite=='phone' and tier!='low':continue
  p=b.new_page(device_scale_factor=2 if args.suite=='caps' else 1,reduced_motion='reduce')
  p.set_default_timeout(240000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('**/people/people.js',lambda r:r.fulfill(body=''))
  p.goto(args.url.rstrip('/')+'/people/?tier='+tier)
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
   // Attribute actual submissions, including depth and shadow draws, to
   // the closest parent. Only enable this instrumentation for the cap run.
   let count=0,parent='screen',parents={}
   window.traceParents=async()=>{
     const {Mesh}=await import('three')
     for(const hook of ['onBeforeRender','onBeforeShadow']){
       const base=Mesh.prototype[hook]
       Mesh.prototype[hook]=function(...args){
         const node=this.parent
         parent=(hook==='onBeforeShadow'?'shadow':args[1]?.overrideMaterial?'floor':'colour')
              +'/'+(node?.name||this.name||'unnamed')+'#'+(node?.id??'screen')
         return base.apply(this,args)
       }
     }
   }
   for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
     const original=gl[k]
     gl[k]=function(...args){count++;if(window.tracing)parents[parent]=(parents[parent]||0)+1;return original.apply(this,args)}
   }
   let state;const stage=createStage(host,s=>state=s)
   const frame=()=>new Promise(requestAnimationFrame)
   window.load=async id=>{await stage.load(cast.find(r=>r.image.endsWith('/'+id+'.webp')),'body');await frame();await frame()}
   const canvas=host.querySelector('canvas'), ctx=canvas.getContext('webgl2')
   window.sample=async([mode,angle,save,steps])=>{
     stage.configure({mode})
     await frame();await frame()
     count=0;parents={};window.parentsByDraw=parents
     const start=performance.now()
     for(let i=0;i<steps;i++)stage.command('step')
     stage.command('angle:'+angle)
     await frame()
     ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,new Uint8Array(4))
     return [count,Math.round(performance.now()-start),state.elapsed,canvas.width,canvas.height,save?canvas.toDataURL().split(',')[1]:null]
   }
  }""",args.baseline)
  if args.suite=='caps':p.evaluate('async()=>{await traceParents();window.tracing=true}')
  actors={'sippy':'cast-sippy','roma':'cast-roma','hummin':'cast-hummin'}
  if tier=='low' and args.suite=='views':
   actors.update(campus='uni-0',equip='shots-1',village='cast-porter')
  for hero,key in actors.items():
   if args.actors and hero not in args.actors:continue
   loaded=False
   def record(screen,mode='split',angle='front',steps=0,repeat=1):
    global loaded
    name=f'{tier}-{screen}-{hero}-{mode}-{angle}'
    path=out/f'{name}.png'
    if args.resume and path.exists() and Image.open(path).getbbox():return
    if not loaded:
     p.evaluate('id=>load(id)',key)
     loaded=True
    samples=[]
    for i in range(repeat):
     calls,ms,time,w,h,data=p.evaluate('args=>sample(args)',[mode,angle,args.suite!='phone' and i==0,steps])
     assert calls>0 and (not steps or time>0),(hero,mode,angle,time)
     samples.append(ms)
    if data:
     png=base64.b64decode(data)
     if not Image.open(io.BytesIO(png)).getbbox():
      # A resize may discard a drawing buffer. Repaint the same pose.
      calls,ms,time,w,h,data=p.evaluate('args=>sample(args)',[mode,angle,True,0])
      png=base64.b64decode(data)
      samples=[ms]
     assert Image.open(io.BytesIO(png)).getbbox(),name
     path.write_bytes(png)
    if args.suite=='caps':
     groups=p.evaluate('parentsByDraw')
     assert sum(groups.values())==calls
     (out/f'{name}.json').write_text(json.dumps(groups,indent=2))
    print(json.dumps(dict(view=name,draws=calls,ms=samples,median=statistics.median(samples),size=[w,h],elapsed=time)),flush=True)
   if args.suite=='phone':
    p.set_viewport_size(dict(width=390,height=844))
    for mode in ['original','upgrade','split']:
     record('phone',mode,repeat=5)
     record('moving',mode,steps=1,repeat=5)
    continue
   for screen,w,h in [('desktop',1440,900),('phone',390,844),('tablet',768,1024)]:
    if screen=='tablet' and (tier!='low' or args.suite=='caps'):continue
    p.set_viewport_size(dict(width=w,height=h))
    if args.suite=='views' and screen!='tablet' and tier=='low':
     for mode in ['original','upgrade']:record(screen,mode)
    for angle in (['front','quarter','right'] if tier=='low' and args.suite=='views' and hero in ['sippy','roma','hummin'] else ['front']):
     record(screen,angle=angle)
   if args.suite=='caps':
    record('advance',steps=1)
   if args.suite=='views' and hero in ['sippy','roma','hummin']:
    p.set_viewport_size(dict(width=1440,height=900))
    record('motion',angle='quarter',steps=42)
  assert not errors,errors
  p.close()
 b.close()
