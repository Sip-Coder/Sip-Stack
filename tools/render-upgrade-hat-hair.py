"""Render hat review plates at native browser size with the studio materials."""
import argparse
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
parser.add_argument('--output', type=Path, default=Path('docs/upgrades/review/p1-fibres'))
parser.add_argument('--device', choices=['desktop', 'tablet', 'phone'])
parser.add_argument('--only', nargs='+', help='Portrait IDs, for example uni-46 pedia_uni-46')
parser.add_argument('--gl', action='store_true', help='Use desktop OpenGL on a configured X display')
parser.add_argument('--detail', choices=['zoom','opposite'], help='Full viewport close-up or opposite temple')
args = parser.parse_args()
args.output.mkdir(exist_ok=True, parents=True)
HATS = [0, 1, 5, 6, 11, 15, 16, 20, 24, 26, 30, 31, 34, 35, 38, 41, 42, 43, 44, 46, 47, 49, 51, 52, 53, 55, 56, 57, 59, 61, 62, 66, 74, 75, 76, 77, 81, 82, 89, 90]
RENDER = r"""async ({i,w,h,detail})=>{
const T=await import('three'),{revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js'),{createSurface}=await import('../upgrades/surface.js');
const renderer=window.captureRenderer??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(w,h);
const row=cast[i],signal=new AbortController().signal;
const root=await revision(row,signal);
const studio=await createSurface(root,row,signal);studio.apply({});
const scene=new T.Scene();scene.background=new T.Color(0x667884);scene.add(root);
const V=T.Vector3,up=new V(0,1,0),target=new V(),q=new T.Quaternion();
root.userData.animate?.(0,0);root.updateMatrixWorld(true);
let mesh;root.traverse(o=>{if(!mesh&&o.geometry?.attributes.locks&&o.userData.hatHair)mesh=o;});
if(['Uni','Sip Academy','ISG'].includes(row.tab)){
 const pos=mesh.geometry.attributes.position,wi=Math.max(...mesh.geometry.index.array.slice(1,3)),ring=wi*(wi===72?24:30);
 const pt=k=>new V().fromBufferAttribute(pos,ring+k).applyMatrix4(mesh.matrixWorld);
 const r=pt(Math.round(wi/4)),l=pt(Math.round(wi/4)+wi/2);target.lerpVectors(r,l,.5);
 const x=l.sub(r).normalize(),z=target.clone().sub(pt(0)),y=z.cross(x).normalize();
 q.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
}else{
 const head=root.userData.equipPanels ? root.skeleton.bones[root.userData.equipPanels.y]:row.tab==='Village'?root.getObjectByName('Swept hair')?.parent:root.getObjectByName('head');
 if(head){head.getWorldQuaternion(q);head.localToWorld(target.set(0,row.tab==='Heroes'?.09:.124,0))}else{target.set(0,1.62,0)}
}
up.applyQuaternion(q);target.addScaledVector(up,.04);
const sun=new T.DirectionalLight(0xfff4e4,2),fill=new T.DirectionalLight(0xe5f2ff,1.2);
scene.add(sun,fill,new T.HemisphereLight(0xffffff,0xc5a391,1.65));
sun.position.set(2,3,4).applyQuaternion(q);fill.position.set(-2,2,-3).applyQuaternion(q);
// Isolate the selected wearer from partners, scenery and distant props.
function isolate(body,head){
 const geo=body.geometry,idx=geo.index.array,keep=[];
 const bone=body.skeleton.bones.indexOf(head);
 if(bone<0)throw Error('missing head joint');
 const ids=geo.attributes.skinIndex;
 for(let j=0;j<idx.length;j+=3){
   if(ids.getX(idx[j])===bone||ids.getX(idx[j+1])===bone||ids.getX(idx[j+2])===bone)
     keep.push(idx[j],idx[j+1],idx[j+2]);
 }
 geo.setIndex(keep);
 root.traverse(o=>{
   if(!o.isMesh||o===body)return;
   let a=o.parent;
   while(a&&a!==head)a=a.parent;
   if(!a&&!['Combed strands','Cap binding','Facial contours'].includes(o.name))o.visible=false;
 });
}
if(row.tab==='Village'){
 isolate(root.getObjectByName('Worker LOD 0'),root.getObjectByName('Swept hair').parent);
}else if(root.userData.equipPanels){
 isolate(root,root.skeleton.bones[root.userData.equipPanels.y]);
}else if(mesh){
 const geo=mesh.geometry;
 // At steep angles the open base of some extended necks faces the
 // camera. Stop at the jaw on these studies, as on the worker plates.
 const crop=[34,35,38,41,43,44,52,55,56,57,62,66,74,89].includes(Number(row.image.split('-').pop().split('.')[0]));
 const end=mesh.userData.reviewEnd[crop?'from':'to']/3;
 if(!end)throw Error('missing portrait group');
 const idx=geo.index.array,keep=[];
 for(let j=0;j<idx.length;j+=3){
   if(idx[j]<end&&idx[j+1]<end&&idx[j+2]<end)keep.push(idx[j],idx[j+1],idx[j+2]);
 }
 geo.setIndex(keep);
 root.traverse(o=>{
   if(!o.isMesh||o===mesh||(o.geometry.type==='LatheGeometry'&&o.geometry.attributes.position.count===935))return;
   let a=o.parent;
   while(a&&a!==mesh)a=a.parent;
   if(!a)o.visible=false;
 });
}
const cols=detail?1:w>h?3:2,rows=detail?1:6/cols,ww=Math.floor(w/cols),hh=Math.floor(h/rows);
const special=detail==="opposite"?[1,0,0]:row.name==='Tomas'?[.18,.35,-1]:row.name==='Max'?[-1,0,0]:row.name==='Jo'?[1,0,.12]:[.87,-.68,.65];
const vectors=[[0,0,1],[.86,.05,1],[1,0,0],[0,0,-1],[.48,-.78,1],special];
const scale=row.tab==='Village'?root.getObjectByName('Swept hair').getWorldScale(new V()).y:1;
renderer.setScissorTest(true);
for(let k=detail?5:0;k<6;k++){
 const span=(k===5?.088:mesh?.userData.hatHair.kind==='toque'?.228:.19)*scale,x=span*Math.max(1,ww/hh),y=span*Math.max(1,hh/ww);
 const camera=new T.OrthographicCamera(-x,x,y,-y,.01,5);
 const focus=target.clone();
 if(k===5)focus.add(new V(0,row.name==='Tomas'?.045:-.018,row.name==='Tomas'?-.055:.015).multiplyScalar(scale).applyQuaternion(q));
 camera.position.copy(focus).add(new V(...vectors[k]).applyQuaternion(q).normalize().multiplyScalar(2));camera.up.copy(up);camera.lookAt(focus);
 const left=k%cols*ww,bot=detail?0:h-(1+Math.floor(k/cols))*hh;
 renderer.setViewport(left,bot,ww,hh);renderer.setScissor(left,bot,ww,hh);
 renderer.render(scene,camera);
}
const gl=renderer.getContext();
const programs=renderer.info.programs.filter(p=>gl.getShaderSource(p.fragmentShader)?.includes('hairMask')).length;
const img=renderer.domElement.toDataURL('image/webp',.91).split(',')[1];
window.prior?.();window.prior=()=>{studio.dispose?.();dispose(root)};return {img,programs};
}"""

portraits = args.only or [f'{prefix}-{i}' for prefix in ('uni', 'pedia_uni') for i in HATS] + [
    'cast-harvester', 'cast-cellar-worker', 'cast-oarsman', 'cast-pier-hand', 'shots-0', 'shots-4']
with sync_playwright() as pw:
    flags = ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
    if args.gl:
        flags += ['--use-angle=gl', '--use-gl=angle', '--ignore-gpu-blocklist']
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), headless=not args.gl, args=flags)
    for tag, width, height in [('desktop', 1440, 900), ('tablet', 768, 1024), ('phone', 390, 844)]:
        if args.device and tag != args.device:
            continue
        phone = tag == 'phone'
        page = browser.new_page(viewport=dict(width=width, height=height),
                                reduced_motion='reduce', is_mobile=phone, has_touch=phone)
        tier = 'low' if phone else 'high'
        def expose_head(route):
            source = route.fetch()
            hook = """if (actor.groups) host.body.userData.reviewEnd =
                actor.groups.find(g=>g.name==='Neck');
                return result;"""
            route.fulfill(response=source, body=source.text().replace('return result;', hook))
        page.route('**/hat-hair.js', expose_head)
        page.goto(args.url.rstrip('/') + '/people/?tier=' + tier)
        page.wait_for_selector('article')
        for name in portraits:
            index = page.evaluate("id=>cast.findIndex(r=>r.image==='portraits/'+id+'.webp')", name)
            if index < 0:
                raise ValueError(name)
            result = page.evaluate(RENDER, dict(i=index, w=width, h=height, detail=args.detail))
            if not result['programs']:
                raise RuntimeError(f'{name} missing compiled fibre shader')
            suffix = '-' + args.detail if args.detail else ''
            path = args.output / f'{name}-{tag}{suffix}.webp'
            path.write_bytes(base64.b64decode(result['img']))
            print(path, flush=True)
        page.close()
    browser.close()
