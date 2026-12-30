"""Check both moving trouser patterns, the inseam and pocket bindings."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    page.on("console", lambda m: print(m.text, flush=True) if m.type == "log" else None)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js');
      const T=await import('three'),vec=()=>new T.Vector3();
      const ray=new T.Ray(),hit=vec();
      function cuts(a,b){
        for(let i=0;i<3;i++){
          ray.origin.copy(a[i]);
          ray.direction.subVectors(a[(i+1)%3],a[i]);
          const length=ray.direction.length();
          ray.direction.normalize();
          if(!ray.intersectTriangle(...b,false,hit))continue;
          const d=hit.distanceTo(ray.origin);
          if(d>1e-6&&d<length-1e-6)return true;
        }
        return false;
      }
      function checkCrossings(tris){
        let count=0;
        for(const t of tris)t.box.setFromPoints(t.p);
        tris.sort((a,b)=>a.box.min.x-b.box.min.x);
        for(let i=0;i<tris.length;i++){
          const a=tris[i];
          for(let j=i+1;j<tris.length;j++){
            const b=tris[j];
            if(b.box.min.x>a.box.max.x)break;
            if(!a.box.intersectsBox(b.box)||a.p.some(v=>b.p.includes(v)))continue;
            if(cuts(a.p,b.p)||cuts(b.p,a.p))count++;
          }
        }
        return count;
      }
      for(const name of ['Sippy','Roma']){
        const row=cast.find(r=>r.tab==='Heroes'&&r.name===name);
        const actor=await revision(row,new AbortController().signal);
        const get=id=>actor.getObjectByName(id),roma=name==='Roma';
        const seat=get('Joined trouser seat');
        const waist=get(roma?'Roma fitted trouser rise and belt':'sippy-trouser-rise');
        const g=seat.geometry,I=g.index.array;
        for(const side of ['L','R']){
          const pocket=get(roma?'Roma pocket '+(side==='L'?1:-1):'Sippy gusseted cargo pocket '+side);
          if(!pocket.material.map||pocket.geometry.groups.length||!pocket.geometry.attributes.uv)
            throw Error(name+' missing continuous pocket trim');
        }
        if(roma&&(!waist.material.map||!get('Belt buckle tongue')))throw Error('Missing leather trim');
        const points=Array.from({length:g.attributes.position.count},vec);
        const triangles=[],edges=new Map();
        const require=(ok,label)=>{if(!ok)throw Error(name+' '+label)};
        for(let i=0;i<I.length;i+=3){
          const ids=[I[i],I[i+1],I[i+2]];
          triangles.push({p:ids.map(j=>points[j]),box:new T.Box3()});
          for(let j=0;j<3;j++){
            const a=ids[j],b=ids[(j+1)%3];
            const k=a*points.length+b,back=b*points.length+a;
            require(!edges.has(k),'repeated edge');
            if(edges.has(back))edges.delete(back);
            else edges.set(k,a);
          }
        }
        // The only boundaries should be two complete leg rings and the
        // lower edge of the waistband. Fit them by position, not index order.
        const hem=roma?null:get('sippy-hoodie');
        const lip=Array.from({length:84},vec);
        if(hem){
          // The two visible bands along Sippy’s lower hem must clear
          // the moving thigh panel, including the front three-quarter view.
          const J=hem.geometry.index.array;
          for(let i=0;i<J.length;i+=3){
            const ids=[J[i],J[i+1],J[i+2]];
            if(ids.every(j=>j<lip.length))
              triangles.push({p:ids.map(j=>lip[j]),box:new T.Box3()});
          }
        }
        const rings=[],n=roma?24:28;
        for(const side of [1,-1]){
          const leg=get(roma?'Roma tailored explorer clothes':'sippy-trousers-'+(side>0?'L':'R'));
          const start=roma?(side>0?3679:2279):644;
          for(let i=0;i<n;i++)rings.push({mesh:leg,i:start+i});
        }
        for(let i=0;i<(roma?32:28);i++)rings.push({mesh:waist,i:(roma?330:196)+i});
        require(rings.length===edges.size,'unexpected boundary');
        for(const {mesh,i} of rings)require(mesh.geometry.index.array.includes(i),'detached fabric edge');
        const V=vec(),A=vec(),B=vec();
        const world=(m,i,out)=>m.getVertexPosition(i,out).applyMatrix4(m.matrixWorld);
        let ready=false;
        for(const mode of actor.userData.actions){
          actor.userData.selectAction(mode);
          const frames=mode==='Sequence'?810:150;
          let crossings=0,worst=0,area=1,at=0;
          for(let f=0;f<frames;f++){
            if(f)actor.userData.animate(f/60,1/60);
            if(f%5&&!(hem&&(mode==='Run'||mode==='Roll')))continue;
            actor.updateMatrixWorld(true);
            for(const [i,v] of points.entries())world(seat,i,v);
            if(hem)for(const [i,v] of lip.entries())world(hem,i,v);
            for(const r of rings){
              world(r.mesh,r.i,V);
              if(!ready)r.p=[...edges.values()].map(i=>points[i]).reduce((a,b)=>
                a.distanceToSquared(V)<b.distanceToSquared(V)?a:b);
              worst=Math.max(worst,V.distanceTo(r.p));
            }
            ready=true;
            for(const {p:[a,b,c]} of triangles){
              area=Math.min(area,A.subVectors(b,a).cross(B.subVectors(c,a)).length()*.5);
            }
            const contact=checkCrossings(triangles);
            if(contact>crossings){crossings=contact;at=f;}
          }
          console.log(name,mode,JSON.stringify({gapMM:worst*1000,areaMM2:area*1e6,crossings,at}));
          require(worst<1e-6&&area>1e-12&&!crossings,'bad moving seam at '+mode+' frame '+at);
        }
        dispose(actor);
      }
    }""")
    browser.close()
