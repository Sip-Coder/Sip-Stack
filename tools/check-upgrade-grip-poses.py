"""Seat each shared grip's fingertips on its prop and reject clipping.

The library is pure data plus a fit step, so this check runs in Node as
well as in the studio page. Tolerance is 0.10 in (2.5 mm).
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
        print(page.evaluate("""async () => {
          const T=await import('three'),{revision}=await import('../upgrades/revision.js');
          const {dispose}=await import('./models.js');
          const report={};
          const v=new T.Vector3(),matrix=new T.Matrix4(),up=new T.Vector3();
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
                  const gaps=[Infinity,Infinity,Infinity];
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
                      // Use the original nail-side bands for thumb, index,
                      // and middle, independent of their posed positions.
                      const z=p.getZ(i),digit=z>.0195?0:z>.0065?1:z>-.0065?2:-1;
                      if(digit>=0&&p.getY(i)<-.038)gaps[digit]=Math.min(gaps[digit],scale*gap);
                    }
                  }
                  measure(hand,false);
                  const fore=prop.parent.parent;
                  for(const child of fore.children)if(child!==prop.parent)
                    child.traverseVisible(n=>{if(n.isMesh)measure(n,true)});
                  const maxGap=Math.max(...gaps.slice(0,name==='pen'?3:2));
                  check(maxGap<.0025,'floating cluster '+gaps);
                  check(penetration<.001,'penetration '+penetration+' at '+deepest);
                  check(forearm>=0,'forearm overlap '+forearm);
                  const stats=report[name]??={gap:0,penetration:0};
                  stats.gap=Math.max(stats.gap,maxGap);
                  stats.penetration=Math.max(stats.penetration,penetration);
                }
              }
            }
            dispose(root);
          }
          return report;
        }"""))
        browser.close()
