"""4x geometric stress sheets for studio necks. No change to authored motion."""
import argparse
import base64
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('indices', type=int, nargs='*')
parser.add_argument('--ratios-only',action='store_true')
parser.add_argument('--output', type=Path, default=Path('neck-families'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

# Inject test transforms at the posed skin sockets, before the normal solve.
# Keep the full portrait and torso in the render.
campus = """
    if(window.stress){
      const desired=low.clone().multiply(window.stress);
      const rotate=desired.clone().multiply(high.clone().invert());
      for(let i=0;i<neck.from;i+=3){
        temp.fromArray(p,i).sub(skull).applyQuaternion(rotate).add(skull).toArray(p,i);
        temp.fromArray(n,i).applyQuaternion(rotate).toArray(n,i);
      }
      const shift=new T.Vector3(0,0,window.reach).applyQuaternion(low);
      for(let i=0;i<neck.from;i+=3)temp.fromArray(p,i).add(shift).toArray(p,i);
      skull.add(shift);
      frame.makeRotationFromQuaternion(desired);
      high.copy(desired);
      up.set(0,1,0).applyQuaternion(high);
      front.set(0,0,1).applyQuaternion(high);
      window.socket={mesh,base:base.clone(),top:skull.clone(),rotation:low.clone()};
    }
"""
estate = """
    if(window.stress){
      const socket=frame.clone().premultiply(body);
      const rot=new T.Quaternion().setFromRotationMatrix(socket).normalize();
      const pivot=end.clone().applyMatrix4(head.matrix);
      pivot.add(new T.Vector3(0,0,window.reach).applyQuaternion(rot));
      head.matrix.makeRotationFromQuaternion(rot.clone().multiply(window.stress));
      head.matrix.setPosition(pivot.clone().sub(end.clone().applyMatrix4(head.matrix)));
      head.matrixWorldNeedsUpdate=true;
      window.socket={mesh:head.parent,base:new T.Vector3().setFromMatrixPosition(socket),top:pivot,rotation:rot};
    }
"""


def inject(route):
    response = route.fetch()
    text = response.text()
    for marker, hook in [('skullFrame?.setFromMatrix4(frame);', campus),
                         ('local.copy(head.matrix).invert()', estate)]:
        assert text.count(marker) == 1
        text = text.replace(marker, hook + marker)
    route.fulfill(response=response, body=text)


probe = """async id=>{
  const T=await import('three'),{revision}=await import('../upgrades/revision.js');
  const {solveNeck}=await import('../upgrades/neck-flex.js');
  const {dispose}=await import('./models.js');
  const row=cast[id],root=await revision(row,new AbortController().signal);
  const V=T.Vector3,Q=T.Quaternion,rad=Math.PI/180;
  const scene=new T.Scene(),light=new T.DirectionalLight(0xffffff,1.9);
  scene.add(root,light,new T.HemisphereLight(0xffffff,0xcdb69f,1.6));
  scene.background=new T.Color(0x243545);
  const camera=new T.OrthographicCamera(-.15,.15,.15,-.15,.01,4);
  // Clip foreground vines in the Astra socket study.
  if(row.tab==='Astra'){camera.near=.84;camera.updateProjectionMatrix();}
  const renderer=window.renderer??=new T.WebGLRenderer({antialias:true});
  const side=384,sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  sheet.width=3*side;sheet.height=8*side;
  renderer.setSize(side,side);
  const worker=root.getObjectByName('Throat skin');
  const hero=root.getObjectByName('Subcutaneous torso and neck');
  const poses=[[0,0,0],[70,0,0],[-70,0,0],[0,45,0],[0,-45,0],[0,0,35],[0,0,-35],[0,0,0,.022]];
  let holes=0,error=0,weighted=0,movement=0,seam=0,step=0,line=0,edge=0;
  if(hero){
    const joint=hero.skeleton.bones.findIndex(b=>b.name==='Cervical joint');
    const {skinIndex:ids,skinWeight:w}=hero.geometry.attributes;
    for(let i=0;i<w.count;i++){
      let sum=0;
      for(let k=0;k<4;k++){
        const weight=w.getComponent(i,k);
        sum+=weight;
        if(ids.getComponent(i,k)===joint&&weight>0)weighted++;
      }
      error=Math.max(error,Math.abs(1-sum));
    }
    const cervical=hero.skeleton.bones[joint];
    const rest=cervical.quaternion.clone();
    for(let t=1;t<=12;t++){
      root.userData.animate(t/30,1/30);
      movement=Math.max(movement,rest.angleTo(cervical.quaternion)/rad);
    }
    if(!(movement>.01))throw Error('stationary live joint '+id);
    root.userData.selectAction('Sequence');
    if(!weighted||!(error<1e-5))throw Error('invalid cervical weights');
  }
  const widths=[],times=[];
  window.stress=null;window.reach=0;
  root.userData.animate(0,0);
  renderer.render(scene,camera);
  const gl=renderer.getContext(),pixel=new Uint8Array(4);
  for(const [j,[yaw,pitch,roll,reach=0]] of poses.entries()){
    const q=new Q().setFromEuler(new T.Euler(pitch*rad,yaw*rad,roll*rad,'YXZ'));
    window.stress=q;window.reach=reach;
    window.socket=null;
    const start=performance.now();
    root.userData.animate(j*.000001,0);
    root.updateMatrixWorld(true);
    const base=new V(),top=new V(),orientation=new Q();
    if(worker||hero){
      const bones=(worker||hero).skeleton.bones;
      const get=name=>bones.find(b=>b.name===name);
      const chest=get('chest'),head=get('head');
      chest.getWorldQuaternion(orientation);
      if(reach)head.position.z+=reach;
      if(worker){
        const [,lower,upper,last]=solveNeck(yaw*rad,pitch*rad,roll*rad,reach/.20).frames;
        get('neck').quaternion.copy(lower.rotation);
        get('atlas').quaternion.copy(lower.rotation).invert().multiply(upper.rotation);
        head.quaternion.copy(upper.rotation).invert().multiply(last.rotation);
      }else{
        head.quaternion.copy(q);
        hero.userData.driveNeck();
      }
      root.updateMatrixWorld(true);
      head.getWorldPosition(top);
      base.copy(top).add(new V(0,worker?-.09:-.046,0).applyQuaternion(orientation));
    }else{
      const s=window.socket;
      if(!s)throw Error('missing socket '+id);
      s.mesh.localToWorld(base.copy(s.base));
      s.mesh.localToWorld(top.copy(s.top));
      s.mesh.getWorldQuaternion(orientation).multiply(s.rotation);
    }
    // Compare consecutive stations on the posed socket. The Village sheet
    // includes the UV duplicate. Heroes use connected cervical skin edges.
    const surface=worker||hero||root.getObjectByName('Flexible neck')||root.getObjectByName('Cervical bridge');
    const g=surface.geometry,{position,normal,skinIndex,skinWeight}=g.attributes;
    const pa=new V(),pb=new V(),na=new V(),nb=new V();
    const joint=hero?.skeleton.bones.findIndex(b=>b.name==='Cervical joint');
    function cervical(i){
      for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===joint&&skinWeight.getComponent(i,k)>.1)return true;
      return false;
    }
    function pair(i,l){
      surface.getVertexPosition(i,pa);surface.getVertexPosition(l,pb);
      edge=Math.max(edge,pa.distanceTo(pb)/.0254);
      // Hero triangles span the circumference as well as the height.
      // Measure axial spacing in the chest frame and retain the longest
      // arbitrary edge separately. The other meshes have explicit columns.
      if(hero){
        const axis=new V(0,1,0).applyQuaternion(orientation);
        // Strip presentation scale, as in the other model-space measurements.
        axis.applyQuaternion(surface.getWorldQuaternion(new Q()).invert());
        const delta=pa.sub(pb);
        step=Math.max(step,Math.abs(delta.dot(axis))/.0254);
      }else step=edge;
      seam=Math.max(seam,na.fromBufferAttribute(normal,i).angleTo(nb.fromBufferAttribute(normal,l))/rad);
    }
    if(hero){
      const ix=g.index.array;
      for(let k=0;k<ix.length;k++){
        const a=ix[k],b=ix[k%3===2?k-2:k+1];
        if(cervical(a)&&cervical(b))pair(a,b);
      }
    }else{
      const stride=worker?g.parameters.widthSegments+1:36;
      for(let i=stride;i<position.count;i++)pair(i-stride,i);
    }
    const center=base.clone().lerp(top,.5);
    for(const [k,d] of [[0,0,1],[1,0,0],[0,0,-1]].entries()){
      camera.position.copy(center).add(new V(...d).applyQuaternion(orientation));
      camera.up.set(0,1,0).applyQuaternion(orientation);
      camera.lookAt(center);
      light.position.copy(camera.position).add(new V(.4,.6,0));
      renderer.render(scene,camera);
      if(!k){
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        times.push(performance.now()-start);
      }
      ctx.drawImage(renderer.domElement,k*side,j*side);
      const data=ctx.getImageData(k*side,j*side,side,side).data;
      let width=side;
      for(let r=1;r<16;r++){
        const v=new V().lerpVectors(base,top,r/16).project(camera);
        const index=4*(Math.floor((1-v.y)*side/2)*side+Math.floor((1+v.x)*side/2));
        const bg=x=>[36,53,69].every((c,h)=>Math.abs(data[index+4*x+h]-c)<=1);
        // Scan the continuous silhouette through the socket, including both flanks.
        let reach=0;
        while(reach<side/4&&!bg(reach)&&!bg(-reach))reach++;
        if(reach<6)holes++;
        width=Math.min(width,2*reach);
      }
      // Reject a coherent one-pixel stripe across the middle of the neck.
      // A median across the chord suppresses isolated fibres and jewellery.
      for(let r=2;r<31;r++){
        const v=new V().lerpVectors(base,top,r/32).project(camera);
        const index=4*(Math.floor((1-v.y)*side/2)*side+Math.floor((1+v.x)*side/2));
        const deltas=[];
        for(let dx=-.35*width;dx<=.35*width;dx+=2){
          const o=index+4*Math.round(dx);
          let contrast=0;
          for(let c=o;c<o+3;c++){
            const left=data[c]-data[c-4*side],right=data[c]-data[c+4*side];
            // A narrow line has two opposing edges. A garment boundary has one.
            if(left*right>0)contrast+=Math.min(Math.abs(left),Math.abs(right));
          }
          deltas.push(contrast/3);
        }
        line=Math.max(line,deltas.sort((a,b)=>a-b)[deltas.length>>1]);
      }
      widths.push(width);
      if(!Number.isFinite(width))throw Error('invalid projection');
    }
  }
  window.stress=null;window.reach=0;
  dispose(root);
  const retention=Math.min(...widths.map((w,i)=>w/widths[i%3]));
  return {actor:row.tab+' '+row.name,holes,error,weighted,retention,movement,seam,step,line,edge,
    ratio:widths[0]/widths[1],ms:times.sort((a,b)=>a-b)[3],url:sheet.toDataURL('image/webp',.90).split(',')[1]};
}"""
measure = """async id=>{
  const T=await import('three'),{revision}=await import('../upgrades/revision.js');
  const {dispose}=await import('./models.js');
  const row=cast[id],root=await revision(row,new AbortController().signal);
  root.userData.animate(0,0);
  root.updateMatrixWorld(true);
  const hero=root.getObjectByName('Subcutaneous torso and neck');
  const village=root.getObjectByName('Throat skin');
  const mesh=hero||village||root.getObjectByName('Flexible neck')||root.getObjectByName('Cervical bridge');
  const g=mesh.geometry,{position,skinIndex,skinWeight}=g.attributes;
  const stride=village?g.parameters.widthSegments+1:36;
  const joint=hero?.skeleton.bones.findIndex(b=>b.name==='Cervical joint');
  const mid=Math.floor(position.count/stride/2)*stride;
  const points=[];
  for(let i=0;i<position.count;i++){
    if(hero){
      let weight=0;
      for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===joint)weight+=skinWeight.getComponent(i,k);
      if(weight<.35)continue;
    }else if(i<mid||i>=mid+stride)continue;
    points.push(mesh.getVertexPosition(i,new T.Vector3()));
  }
  const box=new T.Box3().setFromPoints(points),size=box.getSize(new T.Vector3());
  if(!points.length||!(size.x>0&&size.z>0))throw Error('missing midsection '+id);
  dispose(root);
  return [row.tab+' '+row.name,points.length,(size.x/size.z).toFixed(3)];
}"""

with sync_playwright() as pw:
    flags = ['--enable-unsafe-swiftshader']
    native = os.getenv('NECK_GL') == '1'
    if native:
        flags.extend(['--use-angle=gl','--use-gl=angle','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),args=flags,headless=not native)
    failed = []
    if args.ratios_only:
        print('subject | samples | model width/depth')
    else:
        print('device id actor | gaps | rest front/profile | min/rest | weighted | max sum error | median ms | live deg | normal deg | step in | stripe RGB | longest edge in | result')
    for tag,w,h,tier in [('desktop',1440,900,'high'),('tablet',768,1024,'high'),('phone',390,844,'low')]:
        page = browser.new_page(reduced_motion='reduce', viewport=dict(width=w,height=h),
                                is_mobile=tag=='phone',has_touch=tag!='desktop')
        page.route('**/nape.js', inject)
        page.goto(args.url.rstrip('/') + '/people/?tier='+tier)
        page.wait_for_selector('article')
        for index in args.indices or [74, 138, 215, 17, 6, 9, 0, 1]:
            if args.ratios_only:
                print(*page.evaluate(measure,index),sep=' | ',flush=True)
                continue
            r = page.evaluate(probe, index)
            (args.output / f'{tag}-{index}.webp').write_bytes(base64.b64decode(r['url']))
            passed = (not r['holes'] and r['retention'] >= .55 and r['line'] < 32
                      and 0 < r['step'] < 1.5 and r['seam'] < 80 and r['edge'] < 2)
            print(tag,index,r['actor'],'|',r['holes'],'|',round(r['ratio'],3),'|',
                  round(r['retention'],3),'|',r['weighted'],'|',format(r['error'],'.3g'),
                  '|',round(r['ms'],2),'|',round(r['movement'],2),'|',round(r['seam'],2),
                  '|',round(r['step'],3),'|',round(r['line'],2),'|',round(r['edge'],3),'|','PASS' if passed else 'FAIL',flush=True)
            if not passed:
                failed.append((tag,index))
        page.close()
        if args.ratios_only:
            break
    browser.close()
    if failed:
        raise SystemExit(f'Inspect {failed}')
