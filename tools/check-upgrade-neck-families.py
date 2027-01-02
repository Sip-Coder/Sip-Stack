"""4x geometric stress sheets for studio necks. No change to authored motion."""
import argparse
import base64
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('indices', type=int, nargs='*')
parser.add_argument('--output', type=Path, default=Path('neck-families'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

# Inject test transforms at the posed skin sockets, before the normal solve.
# Portrait accessories are omitted from the campus geometry isolation view.
campus = """
    if(window.stress){
      const desired=low.clone().multiply(window.stress);
      const rotate=desired.clone().multiply(high.clone().invert());
      for(let i=0;i<neck.from;i+=3){
        temp.fromArray(p,i).sub(skull).applyQuaternion(rotate).add(skull).toArray(p,i);
        temp.fromArray(n,i).applyQuaternion(rotate).toArray(n,i);
      }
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
  const {dispose}=await import('./models.js');
  const row=cast[id],root=await revision(row,new AbortController().signal);
  const V=T.Vector3,Q=T.Quaternion,rad=Math.PI/180;
  const scene=new T.Scene(),light=new T.DirectionalLight(0xffffff,1.9);
  scene.add(root,light,new T.HemisphereLight(0xffffff,0xcdb69f,1.6));
  scene.background=new T.Color(0x243545);
  const camera=new T.OrthographicCamera(-.15,.15,.15,-.15,.01,4);
  const renderer=window.renderer??=new T.WebGLRenderer({antialias:true});
  const side=384,sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  sheet.width=3*side;sheet.height=7*side;
  renderer.setSize(side,side);
  const portrait=root.getObjectByName('Flexible neck')?.parent;
  if(portrait)for(const child of portrait.children)child.visible=child.name==='Flexible neck';
  const worker=root.getObjectByName('Throat skin');
  const hero=root.getObjectByName('Subcutaneous torso and neck');
  const poses=[[0,0,0],[70,0,0],[-70,0,0],[0,45,0],[0,-45,0],[0,0,35],[0,0,-35]];
  let holes=0;
  for(const [j,[yaw,pitch,roll]] of poses.entries()){
    const q=new Q().setFromEuler(new T.Euler(pitch*rad,yaw*rad,roll*rad,'YXZ'));
    window.stress=q;
    window.socket=null;
    root.userData.animate(j*.000001);
    root.updateMatrixWorld(true);
    const base=new V(),top=new V(),orientation=new Q();
    if(worker||hero){
      const bones=(worker||hero).skeleton.bones;
      const get=name=>bones.find(b=>b.name===name);
      const chest=get('chest'),head=get('head');
      chest.getWorldQuaternion(orientation);
      if(worker){
        get('neck').quaternion.identity().slerp(q,.3);
        get('atlas').quaternion.identity().slerp(q,.3);
        head.quaternion.identity().slerp(q,.4);
      }else head.quaternion.copy(q);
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
    const center=base.clone().lerp(top,.5);
    for(const [k,d] of [[0,0,1],[1,0,0],[0,0,-1]].entries()){
      camera.position.copy(center).add(new V(...d).applyQuaternion(orientation));
      camera.up.set(0,1,0).applyQuaternion(orientation);
      camera.lookAt(center);
      light.position.copy(camera.position).add(new V(.4,.6,0));
      renderer.render(scene,camera);
      ctx.drawImage(renderer.domElement,k*side,j*side);
      const data=ctx.getImageData(k*side,j*side,side,side).data;
      for(let r=1;r<16;r++){
        const v=new V().lerpVectors(base,top,r/16).project(camera);
        const index=4*(Math.floor((1-v.y)*side/2)*side+Math.floor((1+v.x)*side/2));
        if([36,53,69].every((c,h)=>Math.abs(data[index+h]-c)<=1))holes++;
      }
    }
  }
  window.stress=null;
  dispose(root);
  return {holes,url:sheet.toDataURL('image/webp',.90).split(',')[1]};
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.route('**/nape.js', inject)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    failed = []
    for index in args.indices or [74, 138, 215, 17, 6, 0, 1]:
        result = page.evaluate(probe, index)
        (args.output / f'{index}.webp').write_bytes(base64.b64decode(result['url']))
        print(index, 'centreline gaps', result['holes'], flush=True)
        if result['holes']:
            failed.append(index)
    browser.close()
    if failed:
        raise SystemExit(f'Inspect {failed}')
