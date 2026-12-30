"""Check both explorers' hand connectivity and finger clearance through the morph."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const report={};

      function components(edges,indices) {
        let count=0;
        while(indices.size) {
          count++;
          const stack=[indices.values().next().value];
          while(stack.length) {
            const i=stack.pop();
            if(indices.delete(i))stack.push(...edges[i]);
          }
        }
        return count;
      }

      // Test edge/triangle crossings in hand space. The grid avoids testing
      // every pair of triangles and excludes the shared edges of neighbours.
      function crossing(mesh) {
        const g=mesh.geometry, a=g.index.array;
        const points=Array.from({length:g.attributes.position.count},
          (_,i)=>mesh.getVertexPosition(i,new T.Vector3()).multiplyScalar(10000));
        const grid=new Map(),ray=new T.Ray(),v=new T.Vector3(),hit=new T.Vector3();
        function pierces([x,y,z],i,j) {
          const length=v.subVectors(points[j],points[i]).length();
          ray.set(points[i],v.normalize());
          if(!ray.intersectTriangle(points[x],points[y],points[z],false,hit))return false;
          const t=hit.distanceTo(points[i])/length;
          return t>1e-6 && t<1-1e-6;
        }
        for(let k=0;k<a.length;k+=3) {
          const tri=[a[k],a[k+1],a[k+2]];
          const box=new T.Box3().setFromPoints(tri.map(i=>points[i]));
          const min=box.min.divideScalar(40).floor(),max=box.max.divideScalar(40).floor();
          for(let x=min.x;x<=max.x;x++)for(let y=min.y;y<=max.y;y++)for(let z=min.z;z<=max.z;z++) {
            const key=x*100000+y*300+z;
            if(!grid.has(key))grid.set(key,[]);
            const cell=grid.get(key);
            for(const other of cell) {
              if(other.some(i=>tri.includes(i)))continue;
              for(let j=0;j<3;j++) {
                const next=(j+1)%3;
                if(pierces(other,tri[j],tri[next]) || pierces(tri,other[j],other[next]))return true;
              }
            }
            cell.push(tri);
          }
        }
        return false;
      }

      for(const row of cast.filter(r=>r.tab==='Heroes'&&['Sippy','Roma'].includes(r.name))) {
        const actor=await revision(row,new AbortController().signal);
        for(const name of ['Left hand','Right hand']) {
          const mesh=actor.getObjectByName(name),g=mesh.geometry, label=row.name+' '+name;
          const check=(ok,reason)=>{if(!ok)throw Error(label+' '+reason)};
          check(g===mesh.userData.mobileGeometry && g===mesh.userData.highGeometry,'detail tiers differ');
          const {position:p,nailBed:n}=g.attributes,a=g.index.array;
          const edges=new Map(),nails=new Set(),adj=Array.from({length:p.count},()=>[]);
          for(let k=0;k<a.length;k++) {
            const u=a[k],v=a[k%3===2?k-2:k+1],key=Math.min(u,v)*p.count+Math.max(u,v);
            edges.set(key,(edges.get(key)||0)+1);
            adj[u].push(v);
            if(n.getZ(u)>.35 && Math.max(Math.abs(n.getX(u)),Math.abs(n.getY(u)))<1.3)nails.add(u);
          }
          for(const [key,count] of edges) {
            if(count===1)check(Math.abs(p.getY(key%p.count)-.008)<1e-7,'opening outside wrist');
            else check(count===2,'non-manifold edge');
          }
          check(components(adj,new Set(adj.keys()))===1,'detached geometry');
          check(p.count-edges.size+a.length/3===1,'bridge between digits');
          check(components(adj,nails)===5,'nail bed count');
          const left=name==='Left hand';
          const weights=left?[0,.16,.34,.5,.68,.9,1]:
            [0,.2,.4,.6,.8,1,[.27,.15,.1],[.4,.58,.53],[.76,.92,.83],[.89,.78,.67]];
          for(const w of weights) {
            if(left) mesh.morphTargetInfluences[0]=w;
            else {
              // Probe the unequal curls as well as both endpoints.
              const arc=u=>[4*u*(1-u),u*(2*u-1)];
              const [inner,outer,thumb]=Array.isArray(w)?w:[w,w,w];
              mesh.morphTargetInfluences.splice(0,5,...arc(inner),...arc(outer),thumb);
            }
            check(!crossing(mesh),'self-intersection at '+w);
          }
          report[label]=weights.length;
        }
        dispose(actor);
      }
      if(Object.keys(report).length!==4)throw Error('Expected four hero hands');
      return report;
    }"""))
    browser.close()
