"""Compare blended face normals with the posed triangles during Village dialogue."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const T=await import('three');
      const {dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      async function checkGlare(root,row,eyes,check){
        // Aim a directional light into each pupil. The narrow highlight from
        // the lens can move across the dark centre, but must not erase it.
        root.userData.animate(2.18,1/60);
        const {createSurface}=await import('../upgrades/surface.js');
        const lab=await createSurface(root,row,new AbortController().signal);
        const gl=new T.WebGLRenderer({antialias:true});
        gl.setSize(80,80);
        const scene=new T.Scene(),lamp=new T.DirectionalLight(0xffeddb,3.05);
        scene.add(lamp,new T.HemisphereLight(0xf2fbff,0xe1ceb3,1.16));
        const camera=new T.OrthographicCamera(-.004,.004,.004,-.004,.01,5);
        const V=()=>new T.Vector3();
        const pixels=new Uint8Array(80*80*4);
        for(const n of eyes){
          const shader={uniforms:{},vertexShader:'',fragmentShader:''};
          n.material.onBeforeCompile(shader);
          const goal=shader.uniforms.fixation.value.clone().multiplyScalar(.001);
          const {position:p,normal:surface}=n.geometry.attributes;
          let idx=0,dist=Infinity;
          for(let i=0;i<p.count;i++){
            const d=Math.hypot(p.getX(i)-goal.x,p.getY(i)-goal.y);
            if(d<dist){idx=i;dist=d}
          }
          const point=V().fromBufferAttribute(p,idx),direction=V().fromBufferAttribute(surface,idx);
          const view=new T.Vector3(-.28,-.26,1).normalize();
          camera.position.copy(point).add(view);
          camera.lookAt(point);
          lamp.position.copy(view).negate().reflect(direction);
          const eye=new T.Mesh(n.geometry,n.material);
          scene.add(eye);
          for(const sheen of [0,1,2]){
            lab.apply({sheen});
            eye.material=n.material;
            gl.render(scene,camera);
            const ctx=gl.getContext();
            ctx.readPixels(0,0,80,80,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels);
            const pupil=[];
            for(let y=25;y<55;y++)for(let x=25;x<55;x++){
              if(Math.hypot(x-39.5,y-39.5)<14)pupil.push(pixels[(y*80+x)*4+1]);
            }
            pupil.sort((a,b)=>a-b);
            const mid=pupil[Math.floor(.5*pupil.length)];
            console.log('Iris · '+goal.x.toFixed(3)+' · sheen '+sheen+' · median '+mid+' · peak '+pupil.at(-1));
            check(mid>0 && mid<155 && pupil.at(-1)>mid,'Blank or washed-out pupil');
            lab.restore();
          }
          scene.remove(eye);
        }
        lab.dispose();
        gl.dispose();
      }
      const villagers=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(villagers.length!==11)throw Error('Check the Village roster');
      for(const row of villagers){
        const root=await revision(row,new AbortController().signal);
        const face=root.getObjectByName('Face skin'),geo=face.geometry;
        const {position,normal}=geo.attributes,delta=geo.morphAttributes;
        function check(ok,message){if(!ok)throw Error(row.name+' · '+message)}
        check(geo.morphTargetsRelative && delta.normal?.length===2,'Missing normal offsets');
        const [jaw,smile]=delta.position,[jawN,smileN]=delta.normal;
        const exact=new T.BufferGeometry();
        exact.setIndex(geo.index.clone());
        const posed=position.clone();
        exact.setAttribute('position',posed);
        const rest=new T.Vector3(),target=new T.Vector3(),blend=new T.Vector3();
        let frozen=0,revised=0,count=0,max=0,peak=0;
        const eyes=face.parent.children.filter(n=>n.name==='Cornea and iris');
        check(eyes.length===2,'Missing eyes');
        // Include deep vowels, near closures, responses and the sip. Compare
        // against area-weighted normals reconstructed from the deformed mesh.
        for(const t of [0,.58,1.16,1.64,2.63,3.02,3.94,4.13,5.05,6.41,7.06,8.1,9.66,10.29,11.1]){
          root.userData.animate(t,1/60);
          const [a,b]=face.morphTargetInfluences;
          peak=Math.max(peak,a);
          for(let i=0;i<posed.array.length;i++)
            posed.array[i]=position.array[i]+a*jaw.array[i]+b*smile.array[i];
          exact.computeVertexNormals();
          for(let i=0;i<position.count;i++){
            const y=position.getY(i),x=Math.abs(position.getX(i));
            if(y<.002 || y>.098 || position.getZ(i)<.02)continue;
            const hollow=posed.getX(i)-position.getX(i);
            check(Math.abs(hollow)<=.00161 && (x>.03 || !hollow),'Sidewall moved lip or exceeded limit');
            rest.fromBufferAttribute(normal,i);
            target.fromBufferAttribute(exact.attributes.normal,i);
            const k=i*3;
            blend.set(rest.x+a*jawN.array[k]+b*smileN.array[k],
                      rest.y+a*jawN.array[k+1]+b*smileN.array[k+1],
                      rest.z+a*jawN.array[k+2]+b*smileN.array[k+2]).normalize();
            const error=blend.angleTo(target)*180/Math.PI;
            max=Math.max(error,max);
            frozen+=rest.angleTo(target)*180/Math.PI;
            revised+=error;
            count++;
          }
        }
        console.log(row.name+' · '+count+' samples, mean angular error '+(frozen/count).toFixed(4)+
          '° to '+(revised/count).toFixed(4)+'°, peak '+max.toFixed(3)+'°, jaw '+peak.toFixed(3));
        check(count>10000 && max<.5 && revised<frozen*.15,'Expression lighting does not follow the moving skin');
        if(row.name==='Oarsman')await checkGlare(root,row,eyes,check);
        exact.dispose();
        dispose(root);
      }
    }""")
    browser.close()
