"""Check both explorers' hand connectivity, finger clearance and gesture timing."""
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
        const groups=[];
        while(indices.size) {
          const group=[];
          const stack=[indices.values().next().value];
          while(stack.length) {
            const i=stack.pop();
            if(!indices.delete(i))continue;
            group.push(i);
            stack.push(...edges[i]);
          }
          groups.push(group);
        }
        return groups;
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

      // Project the actual beads and skinned sleeve onto the forearm
      // axis. A positive separation keeps the cuff clear as the hand turns.
      function braceletGap(actor) {
        const beads=actor.getObjectByName('Roma handL'),arm=actor.getObjectByName('forearmL');
        const shirt=actor.getObjectByName('Roma tailored explorer clothes');
        const {skinIndex}=shirt.geometry.attributes;
        const sleeve=Array.from({length:skinIndex.count},(_,i)=>i)
          .filter(i=>shirt.skeleton.bones[skinIndex.getX(i)].name===arm.name);
        const v=new T.Vector3(),matrix=new T.Matrix4();
        return ()=>{
          actor.updateMatrixWorld(true);
          matrix.copy(arm.matrixWorld).invert().multiply(shirt.matrixWorld);
          let edge=Infinity,top=-Infinity;
          for(const i of sleeve)edge=Math.min(edge,shirt.getVertexPosition(i,v).applyMatrix4(matrix).y);
          matrix.copy(arm.matrixWorld).invert().multiply(beads.matrixWorld);
          for(let i=0;i<beads.geometry.attributes.position.count;i++)
            top=Math.max(top,beads.getVertexPosition(i,v).applyMatrix4(matrix).y);
          return (edge-top)*arm.getWorldScale(v).y*1000;
        };
      }

      // Sweep the posed triangles from the tips towards the wrist.
      // Nails identify the components. The skin supplies both endpoints.
      function visibleReach(mesh,adj,beds,left,check) {
        mesh.morphTargetInfluences.fill(0);
        if(!left)mesh.morphTargetInfluences.splice(0,5,0,1,0,1,1);
        const points=adj.map((_,i)=>mesh.getVertexPosition(i,new T.Vector3()));
        const ids=beds.map(b=>b.reduce((a,i)=>points[i].y<points[a].y?i:a))
          .sort((i,j)=>points[i].z-points[j].z).slice(0,4).reverse();
        const parent=adj.map(()=>-1),web=[],tips=[];
        function find(i){while(parent[i]!==i)i=parent[i];return i}
        for(const i of adj.map((_,i)=>i).sort((i,j)=>points[i].y-points[j].y)){
          parent[i]=i;
          for(const j of adj[i])if(parent[j]>=0){
            const a=find(i),b=find(j);
            if(points[a].y<points[b].y)parent[b]=a;else parent[a]=b;
          }
          // A fold ends where the two distal islands first join.
          for(let d=0;d<3;d++){
            const a=ids[d],b=ids[d+1];
            if(!web[d]&&parent[a]>=0&&parent[b]>=0&&find(a)===find(b))web[d]=-points[i].y;
          }
          for(const [d,k] of ids.entries())if(parent[k]>=0&&!web[d]&&!web[d-1])tips[d]=-points[find(k)].y;
        }
        const lengths=tips.map((t,d)=>t-((web[d]??web[d-1])+(web[d-1]??web[d]))/2);
        const ratios=lengths.map(v=>v/lengths[1]);
        check(web.length===3 && ratios.length===4 && ratios.every((x,i)=>
          Math.abs(x-[.88,1,.94,.72][i])<=.02),'web-to-tip ratios '+ratios);
        const wrist=points.reduce((y,v)=>Math.max(y,v.y),0);
        const arc=((web[0]+web[1])/2-web[2])/(tips[1]+wrist);
        check(arc>=.07 && arc<=.08,'visible arc '+arc+' wrist '+wrist);
        return {web,tips,ratios,arc};
      }

      function gesture(actor,mesh,beds,check,roma) {
        // In wrist space the nails run from little finger to thumb along +Z.
        // Follow a distal vertex on each nail, independent of the morph layout.
        const p=mesh.geometry.attributes.position;
        const tips=beds.map(bed=>bed.reduce((a,b)=>p.getY(a)<p.getY(b)?a:b))
          .sort((a,b)=>p.getZ(a)-p.getZ(b));
        const paths=[tips[3],tips[0]].map(i=>({i,points:[]}));
        const gap=roma && braceletGap(actor);
        let clearance=Infinity;
        actor.userData.selectAction('Emote');
        for(let f=0;f<150;f++) {
          if(f)actor.userData.animate(f/60,1/60);
          if(gap)clearance=Math.min(clearance,gap());
          for(const {i,points} of paths)points.push(mesh.getVertexPosition(i,new T.Vector3()));
          if(f===30 || f===103)check(!crossing(mesh),'gesture crossing at tick '+f);
        }
        // Normalise each tip to its own excursion. A shorter arc alone
        // must not count as a delay in opening or settling.
        const [index,little]=paths.map(({points})=>{
          const travel=points.map(v=>v.distanceTo(points[0]));
          const peak=Math.max(...travel),at=travel.indexOf(peak);
          check(peak>.001 && at>10 && at<95,'missing gesture motion');
          const open=travel.findIndex(x=>x>=peak/2);
          const settle=travel.findIndex((x,f)=>f>at && x<=(peak+travel.at(-1))/2);
          check(settle>open,'finger did not relax');
          return {open,settle};
        });
        const lead=little.open-index.open,trail=index.settle-little.settle;
        check(lead>=2 && lead<=8 && trail>=2 && trail<=8,
          'finger timing '+JSON.stringify({index,little}));
        if(gap)check(clearance>0 && clearance<6,'bracelet to cuff gap (mm) '+clearance);
        return gap?{index,little,clearance}:{index,little};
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
          check(components(adj,new Set(adj.keys())).length===1,'detached geometry');
          check(p.count-edges.size+a.length/3===1,'bridge between digits');
          const beds=components(adj,nails);
          check(beds.length===5,'nail bed count');
          const left=name==='Left hand';
          const weights=left?[0,.16,.34,.5,.68,.9,1]:
            [0,.2,.4,.6,.8,1,[.27,.15,.1],[.4,.58,.53],[.76,.92,.83],[.89,.78,.67]];
          for(const w of weights) {
            if(left) {
              mesh.morphTargetInfluences.fill(0);
              mesh.morphTargetInfluences[0]=w;
            } else {
              // Probe the unequal curls as well as both endpoints.
              const arc=u=>[4*u*(1-u),u*(2*u-1)];
              const [inner,outer,thumb]=Array.isArray(w)?w:[w,w,w];
              mesh.morphTargetInfluences.splice(0,5,...arc(inner),...arc(outer),thumb);
            }
            check(!crossing(mesh),'self-intersection at '+w);
          }
          report[label]={shapes:weights.length,...visibleReach(mesh,adj,beds,left,check)};
          if(!left){
            mesh.morphTargetInfluences.splice(0,5,0,1,0,1,1);
            const pads=beds.map(bed=>{
              const points=bed.map(i=>mesh.getVertexPosition(i,new T.Vector3()));
              return {z:points.reduce((sum,v)=>sum+v.z,0)/points.length,
                      reach:Math.max(...points.map(v=>-v.y))};
            }).sort((a,b)=>a.z-b.z);
            const reach=pads.slice(0,4).map(v=>v.reach);
            const [little,ring,middle,index]=reach;
            check(middle-ring>.003 && ring-index>.001 && index-little>.005,
              "closed nail heights "+reach);
            report[label].curl=reach;
          }
          if(left)report[label].gesture=gesture(actor,mesh,beds,check,row.name==='Roma');
        }
        dispose(actor);
      }
      if(Object.keys(report).length!==4)throw Error('Expected four hero hands');
      return report;
    }"""))
    browser.close()
