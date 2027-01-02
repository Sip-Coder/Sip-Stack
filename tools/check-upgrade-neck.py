"""Exercise the four-frame chain and render 4x studio geometry probes."""
import argparse
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--output',type=Path,default=Path('neck-review'))
parser.add_argument('--geometry-only',action='store_true')
args=parser.parse_args()
args.output.mkdir(parents=True,exist_ok=True)
probe="""async ({id,render})=>{
 const T=await import('three'),{revision}=await import('../upgrades/revision.js');
 const {dispose}=await import('./models.js');
 const {solveNeck,neckFrame}=await import('../upgrades/neck-flex.js');
 const V=T.Vector3,Q=T.Quaternion,rad=Math.PI/180;
 for(const direction of [-1,1]){
   const pose=solveNeck(direction*2,direction*2,direction*2,direction);
   if(Math.abs(pose.yaw/rad-direction*70)>1e-6||
      Math.abs(pose.pitch/rad-(direction>0?45:-55))>1e-6||
      Math.abs(pose.roll/rad-direction*35)>1e-6||
      pose.frames[3].forward!==direction*.15)throw Error('comfort limit');
 }
 for(const [axis,key,weights] of [[0,'y',[.1,.25,.60,1]],[1,'x',[.1,.45,.65,1]],
   [1,'x',[.1,.40,.60,1]],[2,'z',[.1,.4,.7,1]]]){
   const angles=[0,0,0],input=axis===1&&weights[1]===.40?-.5:.5;
   angles[axis]=input;
   const pose=solveNeck(...angles);
   pose.frames.forEach(({rotation},j)=>{
     const angle=new T.Euler().setFromQuaternion(rotation,'YXZ')[key];
     if(Math.abs(angle-input*weights[j])>1e-6)throw Error('frame weights');
   });
 }
 const row=cast.find(r=>r.image==='portraits/shots-'+id+'.webp');
 const root=await revision(row,new AbortController().signal);
 const neck=root.getObjectByName('Flexible neck');
 if(!neck)throw Error('unmatched skin '+row.name);
 const chest=neck.parent,head=root.skeleton.bones[root.userData.equipPanels.y];
 const {position:p,normal:n}=neck.geometry.attributes;
 const a=new V(),b=new V(),c=new V(),d=new V();
 const poses=[[0,0,0],[70,0,0],[-70,0,0],[0,45,0],[0,-45,0],[0,0,35],[0,0,-35]];
 let gaps=0,twist=0,normal=0,step=0,minWidth=1,slope=0,replay=0;
 const scene=new T.Scene();
 scene.background=new T.Color(0x243545);
 scene.add(root,new T.HemisphereLight(0xffffff,0xab9183,1.6));
 const light=new T.DirectionalLight(0xffffff,2);
 scene.add(light);
 const camera=new T.OrthographicCamera(-.16,.16,.16,-.16,id===36?.82:.01,4);
 const size=96*4;
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 sheet.width=3*size;sheet.height=poses.length*size;
 const renderer=render?(window.neckRenderer??=new T.WebGLRenderer({antialias:true})):null;
 renderer?.setSize(size,size);
 const sample=t=>{root.userData.animate(t);root.updateMatrixWorld(true);return p.array.slice()};
 const rest=sample(0);
 for(const time of [.5,1,.5,0,0]){
   const now=sample(time);
   if(!time)for(let k=0;k<rest.length;k++)replay=Math.max(replay,Math.abs(rest[k]-now[k]));
 }
 for(const [j,angles] of poses.entries()){
   const drive=solveNeck(...angles.map(x=>x*rad));
   const q=new Q(),prev=new Q();
   for(let k=0;k<16;k++){
     neckFrame(q,drive,k/15);
     if(k)twist=Math.max(twist,prev.angleTo(q)/rad);
     prev.copy(q);
   }
   sample(0);
   // Pivot every facial panel at the same atlas point. Rotating only
   // the skull bone tears the independently skinned cheeks and lids.
   const atlas=new V(0,.082,-.014).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
   const delta=new Q().multiplyQuaternions(chest.quaternion,drive.frames[3].rotation)
     .multiply(head.quaternion.clone().invert());
   const first=root.userData.equipPanels.y;
   for(const bone of root.skeleton.bones.slice(first,first+4)){
     bone.position.sub(atlas).applyQuaternion(delta).add(atlas);
     bone.quaternion.premultiply(delta);
   }
   window.updateNeck();
   root.updateMatrixWorld(true);
   for(let i=0;i<p.count;i++){
     const r=Math.floor(i/36);
     if(r===7)minWidth=Math.min(minWidth,a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,252+(i+18)%36)));
     if(!r)continue;
     step=Math.max(step,a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,i-36)));
     if(r<15){
       c.fromBufferAttribute(p,i+36).sub(a);
       slope=Math.max(slope,c.angleTo(a.sub(b))/rad);
     }
     normal=Math.max(normal,a.fromBufferAttribute(n,i).angleTo(b.fromBufferAttribute(n,i-36))/rad);
   }
   if(!render)continue;
   const target=neck.localToWorld(d.fromBufferAttribute(p,252).lerp(a.fromBufferAttribute(p,270),.5));
   const frame=chest.getWorldQuaternion(q);
   for(const [k,dir] of [[0,0,1],[1,0,0],[0,0,-1]].entries()){
     camera.position.copy(target).add(a.set(...dir).applyQuaternion(frame));
     camera.up.set(0,1,0).applyQuaternion(frame);
     camera.lookAt(target);
     light.position.copy(camera.position).add(b.set(.3,.4,0));
     renderer.render(scene,camera);
     ctx.drawImage(renderer.domElement,k*size,j*size);
     // Follow the projected centreline through the two sockets. A hole
     // shows the clear colour even if every individual ring is smooth.
     const bg=[36,53,69];
     const pixels=ctx.getImageData(k*size,j*size,size,size).data;
     for(let h=0;h<16;h++){
       a.fromBufferAttribute(p,36*h).lerp(b.fromBufferAttribute(p,36*h+18),.5);
       neck.localToWorld(a).project(camera);
       const offset=4*(Math.floor((1-a.y)*size/2)*size+Math.floor((1+a.x)*size/2));
       if(bg.every((v,i)=>Math.abs(pixels[offset+i]-v)<=1))gaps++;
     }
   }
 }
 const url=render?sheet.toDataURL('image/webp',.9).split(',')[1]:null;
 dispose(root);
 return {name:row.name,twist,normal,step:step/.0254,minWidth:minWidth/.0254,slope,replay,gaps,url};
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion='reduce')
    def expose(route):
        response=route.fetch()
        body=response.text().replace('return update;', 'window.updateNeck=update; return update;')
        route.fulfill(response=response,body=body)
    page.route('**/equip-neck.js',expose)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    failures=[]
    print('actor | twist deg | normal deg | step in | minimum diameter in | slope deg | replay | gaps | status')
    for ident in [4,36,28]:
        result=page.evaluate(probe,dict(id=ident,render=not args.geometry_only))
        if data:=result.pop('url'):
            (args.output/f'{ident}.webp').write_bytes(base64.b64decode(data))
        name=result.pop('name')
        passed=(result['twist']<20 and result['normal']<50 and result['step']<.95
                and result['minWidth']>3.4 and result['slope']<55 and result['replay']<1e-6 and not result['gaps'])
        print(name,*[round(v,4) for v in result.values()],'PASS' if passed else 'FAIL',sep=' | ',flush=True)
        if not passed:
            failures.append(name)
    browser.close()
    if failures:
        raise SystemExit('Check '+', '.join(failures))
