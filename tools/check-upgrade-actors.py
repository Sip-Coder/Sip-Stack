"""Compare both actors under identical lighting. Serve docs/ at the supplied URL."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('ids', type=int, nargs='*', help='Optional zero-based cast indices')
args = parser.parse_args()
errors = []


def console(msg):
    if msg.type == 'error':
        errors.append(msg.text)
        print(msg.text[:800], flush=True)
    elif msg.text.startswith('Checked '):
        print(msg.text, flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', console)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async (ids) => {
      const {model,dispose}=await import('./models.js'), T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const renderer=new T.WebGLRenderer({alpha:true});
      renderer.setSize(128,128);
      const gl=renderer.getContext(), bytes=new Uint8Array(128*128*4);
      const camera=new T.OrthographicCamera(-1,1,1,-1,.01,200);
      const scene=new T.Scene();
      const sun=new T.DirectionalLight(0xffedda,2.5);
      sun.position.set(-3,4,5);
      scene.add(sun,new T.HemisphereLight(0xfff9ed,0xc8c6bf,1.45));
      function read(root) {
        scene.add(root);
        renderer.render(scene,camera);
        scene.remove(root);
        gl.readPixels(0,0,128,128,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        let hash=0, count=0;
        for(let i=0;i<bytes.length;i+=4){
          if(bytes[i+3]>12) count++;
          hash=Math.imul(hash+bytes[i],31)+bytes[i+1]*3+bytes[i+2]*13|0;
        }
        if(count<5 || gl.getError()) throw Error('Missing pixels or GL error');
        return hash;
      }
      // Hashing a sample detects shared animation, but can skip a corrupt
      // vertex. Check the full active draw range, including indexed meshes.
      function inspect(mesh){
        const {attributes:{position,normal},index,drawRange}=mesh.geometry;
        const capacity=index ? index.count : position?.count;
        const {start,count}=drawRange;
        const end=count===Infinity ? capacity : start+count;
        const fail=message=>{throw Error((mesh.name||mesh.type)+' '+message)};
        if(!position || position.itemSize!==3 || !capacity)fail('missing positions');
        if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>capacity)
          fail('invalid draw range '+[start,count,capacity]);
        if((end-start)%3)fail('incomplete triangle');
        for(let j=start;j<end;j++){
          const k=index ? index.getX(j) : j;
          if(!Number.isInteger(k)||k<0||k>=position.count)fail('bad index '+k);
          if(!Number.isFinite(position.getX(k))||!Number.isFinite(position.getY(k))||
             !Number.isFinite(position.getZ(k)))fail('invalid position '+k);
          if(normal && (!Number.isFinite(normal.getX(k))||!Number.isFinite(normal.getY(k))||
             !Number.isFinite(normal.getZ(k))))fail('invalid normal '+k);
        }
      }
      function shape(root){
        root.updateMatrixWorld(true);
        let sum=0;
        function sample(a){
          for(let i=0;i<a.length;i+=1+Math.floor(a.length/3000)){
            if(!Number.isFinite(a[i])) throw Error('Non-finite transform or geometry');
            sum=(Math.imul(sum,31)+Math.round(a[i]*1e6))|0;
          }
        }
        root.traverseVisible(n=>{
          sample(n.matrixWorld.elements);
          if(n.isMesh) sample(n.geometry.attributes.position.array);
          if(n.isInstancedMesh) sample(n.instanceMatrix.array);
        });
        return sum;
      }
      let checked=0;
      for(const i of ids.length ? ids : cast.keys()){
        const row=cast[i], signal=new AbortController().signal;
        let a,b,s;
        try {
          [a,b]=await Promise.all([model(row,signal),revision(row,signal)]);
          if(a===b || a.userData.action!==b.userData.action) throw Error('Actor or action mismatch');
          s=await createSurface(b,row,signal);
          // Match stage.fit(), including the full wing span at time zero.
          // Flight paths then move their local origin to follow the bird.
          const bounds=new T.Box3();
          a.updateMatrixWorld(true);
          a.traverseVisible(n=>{
            if(!n.isMesh || n.material?.isShaderMaterial) return;
            const item=n.isSkinnedMesh||n.isInstancedMesh?n:n.geometry;
            if(item===n || !item.boundingBox)item.computeBoundingBox();
            bounds.union(item.boundingBox.clone().applyMatrix4(n.matrixWorld));
          });
          const c=bounds.getCenter(new T.Vector3()), r=bounds.getSize(new T.Vector3()).length()*.54;
          camera.left=camera.bottom=-r;
          camera.right=camera.top=r;
          camera.position.set(1.25,row.kind==='Wildlife'?3:.45,7).normalize().multiplyScalar(3*r+1).add(c);
          camera.far=6*r+2;
          camera.lookAt(c);
          camera.updateProjectionMatrix();
          const animated=row.kind!=='Sculpture';
          let changes=false;
          for(const t of [0,.53,1.27]){
            if(animated){
              a.userData.animate(t,1/30);
              const still=shape(a);
              b.userData.animate(t,1/30);
              if(shape(a)!==still) throw Error('Upgrade moved the reference');
              if(shape(b)!==still) changes=true;
            }
          }
          if(animated&&!changes) throw Error('Identical geometry and transforms');
          for(const root of [a,b])root.traverseVisible(n=>{if(n.isMesh)inspect(n)});
          const original=read(a);
          s.apply({detail:1,sheen:1,palette:'original'});
          if(original===read(b))throw Error('Identical render');
          s.restore();
          if(original!==read(a))throw Error('Reference render changed');
          if(++checked%48===0)console.log('Checked '+checked+' pairs');
        }catch(e){console.error(i,row.tab,row.name,e.stack)}
        finally{
          s?.dispose();
          if(a)dispose(a);
          if(b)dispose(b);
        }
      }
      if(!ids.length && checked!==576) throw Error('Incomplete cast '+checked);
      console.log('Checked '+checked+' pairs in total');
      renderer.dispose();
    }""", args.ids)
    browser.close()
assert not errors, errors[:4]
