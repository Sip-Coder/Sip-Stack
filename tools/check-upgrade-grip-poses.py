"""Seat each shared grip's fingertips on its prop and reject clipping.

The library is pure data plus a fit step, so this check runs in Node as
well as in the studio page. Live distal limits are 1 mm on heroes and
0.5 mm on campus. All measurements use the deformed skin.
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('url', nargs='?', help='Docs server for live contact tests')
args = parser.parse_args()

script = r"""
import {fitGrip, tipReport, GRIP_IDS, gripPose, COUPLING} from './docs/upgrades/grip-poses.js';
const ids = ['wine-glass-stem','mug-handle','pen-tripod','bottle-wrap','bottle-pour','phone-one-hand','spoon-stir','bottle-neck-carry'];
if (GRIP_IDS.join() !== ids.join()) throw Error('grip set changed');
const reports = [];
for (const id of ids) {
  const pose = fitGrip(id);
  const report = tipReport(pose, 0.0025);
  const fingers = pose.fingers;
  const power = id.startsWith('bottle') || id === 'phone-one-hand' || id === 'mug-handle';
  const cascade = !power || (fingers.little.mcp >= fingers.ring.mcp - 1
    && fingers.ring.mcp >= fingers.middle.mcp - 1
    && fingers.middle.mcp >= fingers.index.mcp - 1);
  const coupled = Math.abs(fingers.ring.mcp - gripPose(id).fingers.ring.mcp) < 1e-6;
  if (!report.ok) throw Error(id + ' contact ' + JSON.stringify(report.rows));
  if (!cascade) throw Error(id + ' missing cascade');
  if (!pose.thumb.rotation) throw Error(id + ' thumb does not rotate at the CMC');
  if (pose.clipped) throw Error(id + ' clips the prop');
  reports.push({id, gaps: report.rows.map(r => [r.digit, +r.gap.toFixed(5)]),
    thumb: pose.thumb.rotation, cascade, coupled, coupling: COUPLING.ringFromMiddle});
}
console.log(JSON.stringify(reports));
"""
node = subprocess.run(
    ['node', '--input-type=module', '-e', script],
    cwd=ROOT, capture_output=True, text=True)
if node.returncode:
    sys.stderr.write(node.stderr)
    sys.exit(node.returncode)
print(node.stdout.strip())
rows = json.loads(node.stdout)
assert len(rows) == 8
print('grip poses seated', len(rows))

if args.url:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(reduced_motion='reduce')
        page.goto(args.url.rstrip('/') + '/people/')
        page.wait_for_selector('article')
        report = page.evaluate("""async () => {
          const T=await import('three'),{revision}=await import('../upgrades/revision.js');
          const {dispose}=await import('./models.js');
          const report={};
          const v=new T.Vector3(),matrix=new T.Matrix4(),up=new T.Vector3();
          const labels=new WeakMap();
          function classify(hand){
            if(labels.has(hand))return labels.get(hand);
            // Classify the bind surface by closest scanned section before
            // applying any curl. Only the terminal two sections count as tips.
            const paths=hand.userData.sections;
            const groups=paths.map(path=>path.map(()=>[]));
            const p=hand.geometry.attributes.position;
            for(let i=0;i<p.count;i++){
              const x=p.getX(i)*1e4,y=p.getY(i)*1e4,z=p.getZ(i)*1e4;
              let dist=Infinity,slot;
              for(const [d,path] of paths.entries())for(const [j,a] of path.entries()){
                const r=(x-a[0])**2+(y-a[1])**2+(z-a[2])**2;
                if(r<dist){dist=r;slot=groups[d][j]}
              }
              slot.push(i);
            }
            const tags=[];
            groups.forEach((path,d)=>path.forEach((indices,j)=>indices.forEach(i=>tags[i]=[d,j])));
            const result={paths,groups,tags};
            labels.set(hand,result);
            return result;
          }
          for(const [id,names] of [['sippy',['pen','wine glass']],['roma',['bottle','mug']]]){
            const row=cast.find(r=>r.image.endsWith('/cast-'+id+'.webp'));
            const root=await revision(row,new AbortController().signal);
            const step=dt=>{root.userData.animate(0,dt);root.updateMatrixWorld(true)};
            const props=names.map(name=>root.getObjectByName('Grip '+name));
            if(props.some(p=>!p||p.visible))throw Error('Unexpected Sequence hold '+id);
            for(const action of ['Idle','Walk','Idle','Emote']){
              root.userData.selectAction(action);
              for(const dt of [.0167,.25,.55]){
                step(dt);
                for(const [k,prop] of props.entries()){
                  const name=names[k],hand=root.getObjectByName(k?'Right hand':'Left hand');
                  const check=(ok,msg)=>{if(!ok)throw Error(id+' '+name+' '+msg)};
                  check(prop.visible===(action==='Idle'),'visibility '+action);
                  if(!prop.visible){
                    check(hand.morphTargetInfluences.at(-1)===0,'stale grip curl');
                    continue;
                  }
                  check(up.set(0,1,0).transformDirection(prop.matrixWorld).y>.98,'tilt');
                  const body=prop.children[0],tube=prop.getObjectByName('Mug handle');
                  const profile=body.geometry.parameters.points;
                  const axis=tube?.geometry.parameters.path.getPoints(200).map(v=>v.applyMatrix4(tube.matrix));
                  const radial=body.geometry.parameters.radiusTop;
                  const radius=tube?tube.geometry.parameters.radius:radial;
                  const inverse=prop.matrixWorld.clone().invert();
                  const {paths,groups,tags}=classify(hand);
                  const p=hand.geometry.attributes.position;
                  // Recover the rigid link direction from the rotation of
                  // its skin in the bend plane. No pose parameters are read.
                  function direction(d,j,lo,hi){
                    const samples=groups[d][j].map(i=>{
                      hand.getVertexPosition(i,v);
                      return [p.getX(i),p.getY(i),v.x,v.y];
                    });
                    check(samples.length>=3,'missing link '+d+' '+j);
                    const avg=samples[0].map((_,i)=>samples.reduce((s,a)=>s+a[i],0)/samples.length);
                    let cross=0,dot=0;
                    for(const a of samples){
                      const [x,y,u,w]=a.map((n,i)=>n-avg[i]);
                      cross+=x*w-y*u;dot+=x*u+y*w;
                    }
                    const start=paths[d][lo],end=paths[d][hi];
                    return (k?1:-1)*(Math.atan2(cross,dot)+Math.atan2(end[0]-start[0],start[1]-end[1]))*180/Math.PI;
                  }
                  const curls=[1,2,3,4].map(d=>{
                    const m=direction(d,2,0,4);
                    return [m,direction(d,5,4,6)-m];
                  });
                  const gaps=paths.map(()=>Infinity),middle=gaps.slice();
                  let top=0,inside=0,near=Infinity,far=-Infinity;

                  const scale=prop.getWorldScale(new T.Vector3()).x;
                  let penetration=0,forearm=Infinity,deepest;
                  function measure(mesh,arm){
                    const p=mesh.geometry.attributes.position;
                    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
                    for(let i=0;i<p.count;i++){
                      mesh.getVertexPosition(i,v).applyMatrix4(matrix);
                      const r=Math.hypot(v.x-body.position.x,v.z);
                      let gap=Infinity;
                      if(profile){
                        // Outer wall of the revolved vessel. Stop before
                        // the inside wall on the return from the rim.
                        for(let j=1;j<profile.length;j++){
                          const a=profile[j-1],b=profile[j];
                          if(b.y<=a.y||v.y<a.y||v.y>b.y)continue;
                          gap=r-T.MathUtils.lerp(a.x,b.x,(v.y-a.y)/(b.y-a.y));
                          break;
                        }
                      }else if(Math.abs(v.y)<=body.geometry.parameters.height/2)gap=r-radius;
                      const shell=gap;
                      if(tube){
                        gap=Infinity;
                        for(const c of axis)gap=Math.min(gap,c.distanceTo(v)-radius);
                      }
                      const separation=scale*Math.min(shell,gap);
                      if(arm){forearm=Math.min(forearm,separation);continue}
                      if(-separation>penetration){penetration=-separation;deepest=[...v.toArray(),gap,shell]}
                      const [d,j]=tags[i];
                      if(j>=7){
                        gaps[d]=Math.min(gaps[d],scale*gap);
                        if(tube && !d && v.y>.052 && gap*scale<.001)top++;
                        if(tube && d===1 && v.x>.005 && v.x<.05 && Math.abs(v.y)<.036){
                          if(Math.abs(v.z)<.004)inside++;
                          near=Math.min(near,v.z);
                          far=Math.max(far,v.z);
                        }
                      }
                      if(d ? j===4||j===5 : j===3||j===4)middle[d]=Math.min(middle[d],scale*gap);
                    }
                  }
                  measure(hand,false);
                  // Catch stretched web triangles even when all pads touch.
                  const index=hand.geometry.index,other=new T.Vector3();
                  let edge=0;
                  for(let i=0;i<index.count;i+=3){
                    for(let j=0;j<3;j++){
                      hand.getVertexPosition(index.getX(i+j),v);
                      hand.getVertexPosition(index.getX(i+(j+1)%3),other);
                      edge=Math.max(edge,v.distanceTo(other));
                    }
                  }
                  check(edge<.007,'stretched skin edge '+edge);
                  const fore=prop.parent.parent;
                  for(const child of fore.children)if(child!==prop.parent)
                    child.traverseVisible(n=>{if(n.isMesh)measure(n,true)});
                  const maxGap=Math.max(...gaps.slice(0,name==='bottle'?5:3));
                  check(maxGap<.001,'floating distal pad '+gaps);
                  if(name==='wine glass')for(const [mcp,pip] of curls.slice(2))
                    check(mcp>=50&&mcp<=70&&pip>=50&&pip<=70,'lower finger curl '+curls);
                  if(name==='bottle'){
                    check(Math.max(...middle.slice(1))<.001,'neck wrap '+middle);
                    for(const [mcp,pip] of curls)
                      check(mcp>=60&&mcp<=80&&pip>=70&&pip<=90,'bottle curl '+curls);
                  }
                  if(name==='mug'){
                    check(inside>0&&near<0&&far>0&&top>0,'missing hook or thumb rest '+[inside,top]);
                    check(curls[0][1]>=70&&curls[0][1]<=90,'index hook '+curls[0]);
                  }
                  if(name==='pen')check(middle[0]<.001,'unsupported thumb web '+middle[0]);
                  check(penetration<.001,'penetration '+penetration+' at '+deepest);
                  check(forearm>=0,'forearm overlap '+forearm);
                  const stats=report[name]??={distalMM:[],middleMM:[],penetrationMM:0,curls,inside,top,edge};
                  for(const [i,gap] of gaps.slice(0,name==='bottle'?5:3).entries())
                    stats.distalMM[i]=Math.max(stats.distalMM[i]??0,gap*1000);
                  if(name==='bottle')stats.middleMM=middle.slice(1).map((d,i)=>Math.max(stats.middleMM[i]??0,d*1000));
                  if(name==='pen')stats.webMM=Math.max(stats.webMM??0,middle[0]*1000);
                  stats.penetrationMM=Math.max(stats.penetrationMM,penetration*1000);
                }
              }
            }
            dispose(root);
          }
          const {TourPeople}=await import('../campus/people.js?v=carry1');
          // Match #440 on the loaded tool strips. A welded first ring
          // shares three vertices with its neighbour. Follow the curved
          // centreline to the pad and subtract the mean adjacent web depth.
          function visibleReach(local,aliased,hand){
            const finger=(d,k,j)=>local(437+144*d+9*k+j);
            const paths=Array.from({length:4},(_,d)=>Array.from({length:16},(_,k)=>{
              const centre=new T.Vector3();
              for(let j=0;j<9;j++){
                const shared=aliased&&!k&&d&&j>=1&&j<=3;
                centre.add(shared?finger(d-1,k,9-j):finger(d,k,j));
              }
              return centre.divideScalar(9);
            }));
            const webs=paths.slice(1).map((right,d)=>{
              const midpoint=k=>paths[d][k].clone().lerp(right[k],.5);
              const start=midpoint(0),axis=midpoint(2).sub(start).normalize();
              if(aliased||hand.sewn)
                return finger(d,0,hand.sewn&&hand.side<0?2:7).sub(start).dot(axis);
              // Separate strips meet the palm at its two nearest rim vertices.
              const rim=Array.from({length:23},(_,j)=>local(436-j));
              rim.sort((a,b)=>a.distanceToSquared(start)-b.distanceToSquared(start));
              return Math.max(0,rim[0].lerp(rim[1],.5).sub(start).dot(axis));
            });
            const lengths=paths.map((path,d)=>path.slice(1).reduce((sum,v,k)=>
              sum+v.distanceTo(path[k]),0)-((webs[d]??webs[2])+(webs[d-1]??webs[0]))/2);
            return lengths.map(x=>x/lengths[1]);
          }
          const rigs=new WeakMap();
          for(const key of ['createCrew','createVisitor','fromMesh']){
            const build=TourPeople[key];
            TourPeople[key]=(...args)=>{
              const rig=build(...args);
              rigs.set(rig.positions,rig);
              return rig;
            };
          }
          for(const base of [27,168])for(const role of [40,0,73]){
            const row=cast[base+role],root=await revision(row,new AbortController().signal);
            const phone=role===73,wine=role===40;
            const names=wine?['Sample A','Sample B']:[phone?'Mobile':'Beech spoon'];
            let body;
            // Tess and her cashier share a scene. Only the shopper owns the phone.
            const owner=phone?root.children[0]:root;
            owner.traverse(n=>{if(rigs.has(n.geometry?.attributes.position?.array))body=n});
            const rig=rigs.get(body.geometry.attributes.position.array);
            const seconds=wine?11.82/.91:phone?8.91:6.9;
            const samples=new Map();
            const frames=Array.from({length:25},(_,i)=>i);
            for(const k of [...frames,...frames.reverse()]){
              root.userData.animate(seconds*k/24,0);
              root.updateMatrixWorld(true);
              for(const [side,name] of names.entries()){
                const prop=owner.getObjectByName(name);
                const hand=rig.groups.find(g=>g.name==='Hand '+(side?'L':'R'));
                matrix.copy(prop.matrixWorld).invert().multiply(body.matrixWorld);
                const key=row.tab+' '+row.name+' '+name;
                const stats=report[key]??={distalMM:[0,0,0,0,0],penetrationMM:0,opposition:180};
                const local=i=>new T.Vector3().fromArray(rig.positions,3*(hand.vert+i)).applyMatrix4(matrix);
                const gap=q=>phone?Math.max(Math.abs(q.x)-.037,Math.abs(q.y-.045)-.0765,Math.abs(q.z)-.006):
                  Math.hypot(q.x,q.z)-(wine?.0056:.015);
                const tips=[];
                for(let f=0;f<5;f++){
                  const start=437+144*f;
                  let best=Infinity;
                  const centre=new T.Vector3();
                  for(let i=0;i<144;i++){
                    const q=local(start+i),d=gap(q);
                    if(i>=135)centre.addScaledVector(q,1/9);
                    if(!phone&&Math.abs(q.y)>(wine?.055:.065))continue;
                    if(i>=99)best=Math.min(best,d);
                    stats.penetrationMM=Math.max(stats.penetrationMM,-1000*d);
                  }
                  if(!Number.isFinite(best))throw Error(key+' missing distal pad '+f);
                  stats.distalMM[f]=Math.max(stats.distalMM[f],1000*best);
                  tips.push(centre);
                }
                const radial=t=>t.clone().setY(0).normalize();
                const angle=radial(tips[0]).angleTo(radial(tips[4]))*180/Math.PI;
                const check=(ok,why)=>{if(!ok)throw Error(key+' frame '+k+' '+why)};
                const aliased=body.geometry.attributes.stitch.getW(hand.vert+446)<-10000;
                const ratios=visibleReach(local,aliased,hand);
                const error=Math.max(...ratios.map((r,d)=>Math.abs(r-[.88,1,.94,.72][d])));
                check(error<=.02,'mean-web ratios '+ratios);
                if(stats.maxRatioError===undefined||error>stats.maxRatioError){
                  stats.maxRatioError=error;
                  stats.worstRatios=ratios;
                }
                stats.opposition=Math.min(stats.opposition,angle);
                check(Math.max(...stats.distalMM)<.5,'distal gap mm '+stats.distalMM);
                check(stats.penetrationMM<.1,'penetration mm '+stats.penetrationMM);
                if(phone){
                  check(tips.slice(0,4).every(t=>t.z>.006)&&tips[4].z<-.006,'case wrap');
                }else if(wine){
                  check(angle>110,'thumb and index on same side');
                  check(tips[2].y<tips[1].y-.015&&tips[3].y<tips[2].y-.015,'lower pair');
                }else{
                  const base=local(437);
                  check(tips[0].y-base.y>.025&&tips[4].y>.045,'missing axial guide');
                  check(angle>110,'missing opposition');
                }
                const tag=key+k;
                if(samples.has(tag)&&tips.some((t,i)=>t.distanceTo(samples.get(tag)[i])>1e-5))
                  throw Error(key+' reverse seek');
                samples.set(tag,tips);
              }
            }
            dispose(root);
          }
          return report;
        }""")
        print(json.dumps(report, indent=2, allow_nan=False))
        browser.close()
