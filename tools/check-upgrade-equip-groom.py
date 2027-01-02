"""Check coverage, binding and repeatability of the Equip studio groom."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      // Check the centre of the fibre base against the source triangle
      // in bind space AND after the head and jaw bones have diverged.
      function contact(root,mesh){
        const beard=root.getObjectByName('Fitted beard');
        const g=beard.geometry,idx=g.index.array,src=mesh.geometry.userData.shellTriangles;
        const {position,follicle}=g.attributes;
        const {position:p,jawMoment,skinIndex}=mesh.geometry.attributes;
        if(!src||src.length!==p.count/3)throw Error('Missing root triangles');
        root.updateMatrixWorld(true);
        const tri=new T.Triangle(),bary=new T.Vector3(),mid=new T.Vector3();
        const v=new T.Vector3(),f=new T.Vector3(),posed=new T.Vector3();
        const delta=new T.Vector4(),other=new T.Vector4(),matrix=new T.Matrix4();
        const smooth=T.MathUtils.smoothstep;
        let worst=0,lip=0,chin=0,jaw=0,cheek=0;
        for(let k=0;k<p.count;k+=3){
          const t=src[k/3],a=idx[t],b=idx[t+1],c=idx[t+2];
          tri.a.fromBufferAttribute(position,a);
          tri.b.fromBufferAttribute(position,b);
          tri.c.fromBufferAttribute(position,c);
          mid.fromBufferAttribute(p,k).lerp(v.fromBufferAttribute(p,k+1),.5);
          tri.closestPointToPoint(mid,v);
          if(!(mid.distanceTo(v)<1e-7))throw Error('Off shell '+k);
          tri.getBarycoord(mid,bary);
          f.setScalar(0);
          posed.setScalar(0);
          for(const [i,w] of [[a,bary.x],[b,bary.y],[c,bary.z]]){
            f.addScaledVector(v.fromBufferAttribute(follicle,i),1000*w);
            posed.addScaledVector(beard.getVertexPosition(i,v),w);
          }
          const x=Math.abs(f.x),y=f.y,z=f.z;
          const trim=50+6.13*Math.exp(-.008*x*x)+37*smooth(x,13,72)+15*smooth(x,57,74);
          const rise=.41*Math.sin(f.x*.27+.17);
          const crown=4.65-Math.abs(y-80.5+.049*x+.0101*x*x-rise)
            -1.78*Math.exp(-.081*x*x)-1.65*smooth(x,18,30);
          const h=Math.min(1,Math.max(0,(78-y)/25));
          const wing=4.35+2.15*h-Math.abs(x-(21.4+10.5*h-.45*Math.sin(y*.21)+rise));
          if(Math.min(crown,30-x,z-72)>0||Math.min(wing,78-y,y-48,z-63)>0)lip++;
          else if(y>19 && y<trim && z>Math.max(-13,(y-65)*.54-11) && (x>23||z>29)){
            if(y<36&&z>42)chin++;
            else if(y<49)jaw++;
            else cheek++;
          }else throw Error('Root outside visible coverage '+[k,x,y,z]);
          mesh.getVertexPosition(k,mid).lerp(mesh.getVertexPosition(k+1,v),.5);
          // Evaluate the same linear skinning correction as the shader.
          const bone=j=>matrix.multiplyMatrices(mesh.skeleton.bones[j].matrixWorld,mesh.skeleton.boneInverses[j]);
          delta.fromBufferAttribute(jawMoment,k).setW(0).applyMatrix4(mesh.bindMatrix);
          other.copy(delta).applyMatrix4(bone(skinIndex.getX(k)));
          delta.applyMatrix4(bone(skinIndex.getY(k))).sub(other).applyMatrix4(mesh.bindMatrixInverse);
          mid.add(v.copy(delta));
          worst=Math.max(worst,mid.distanceTo(posed));
        }
        if(!(worst<1e-6 && Math.min(lip,chin,jaw,cheek)>50))throw Error('Root binding '+[worst,lip,chin,jaw,cheek]);
        return {worst,lip,chin,jaw,cheek};
      }
      const out=[];
      for(const index of [298,308]){
        const root=await revision(cast[index],new AbortController().signal);
        const layers=['Brow fibres'];
        if(index===308){
          layers.push('Cheek fringe');
          const beard=root.getObjectByName('Fitted beard');
          if(!beard?.material.transparent)throw Error('Missing rim coverage');
        }
        for(const name of layers){
          const mesh=root.getObjectByName(name);
          if(!mesh||!mesh.skeleton||mesh.skeleton!==mesh.parent.skeleton)throw Error('Detached '+name);
          const {position:p,skinWeight:w}=mesh.geometry.attributes;
          if(!p.count||p.count%3)throw Error('Empty '+name);
          if(name==='Cheek fringe'){
            // The CPU contact probe assumes that the renderer actually
            // consumes the correction. A removed shader hook must fail.
            const renderer=new T.WebGLRenderer(),gl=renderer.getContext();
            try{
              renderer.setSize(32,32);
              renderer.render(mesh,new T.OrthographicCamera(-1,1,1,-1,.01,20));
              if(!renderer.info.programs.some(({program})=>
                gl.getProgramParameter(program,gl.LINK_STATUS)&&gl.getAttribLocation(program,'jawMoment')>=0
              ))throw Error('Inactive jaw correction');
            }finally{
              renderer.dispose();
              renderer.forceContextLoss();
            }
          }
          let roots,start,travel=0,drift=0,longest=0;
          const a=new T.Vector3(),b=new T.Vector3();
          for(const t of [.5,1,2,3,4,5,6,7,8,9,10,11,.5]){
            root.userData.animate(t,1/60);
            if(name==='Cheek fringe'){
              const sample=contact(root,mesh);
              sample.worst=Math.max(sample.worst,roots?.worst||0);
              roots=sample;
            }else if(p.count<3000)throw Error('Sparse brows');
            if(!start)start=p.array.slice();
            for(let k=0;k<p.count;k+=3){
              const d=a.fromBufferAttribute(p,k).distanceTo(b.fromBufferAttribute(p,k+2));
              if(!(d>0 && d<.009))throw Error('Bad length '+[name,k,d]);
              longest=Math.max(longest,d);
            }
            for(let k=0;k<p.count;k++){
              if(Math.abs(w.getX(k)+w.getY(k)-1)>1e-5)throw Error('Bad weights');
              const delta=a.fromBufferAttribute(p,k).distanceTo(b.fromArray(start,3*k));
              if(t===.5)drift=Math.max(drift,delta);
              travel=Math.max(travel,delta);
            }
          }
          if(!(drift<1e-6 && travel>1e-6))throw Error('Motion '+[name,travel,drift]);
          out.push({index,name,hairs:p.count/3,longest,travel,drift,roots});
        }
        dispose(root);
      }
      return out
    }"""))
    browser.close()
