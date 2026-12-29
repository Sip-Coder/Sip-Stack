"""Check Equip sample levels, wet contact and instrument response against docs/."""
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
    result = page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human' &&
        / · (Intake|Process|Preparation|Quality|Cooper)$/.test(r.location));
      let samples=0, stir=0, probe=0, growers=0, frames=0;
      let dryRadius=0, dryWallClearance=1, maxHarvestTriangles=0;
      let clearance=1, loopError=0, wallGap=0, flatness=0, edgeRise=1, maxTilt=0, depth=1, travel=1;
      const strokes=new Set(), axis=new T.Vector3();
      let minToolGap=1;
      const up=new T.Vector3(), tip=new T.Vector3(), inv=new T.Quaternion();
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        function check(ok,why) {if(!ok) throw Error(row.image+' '+why);}
        try {
          const {animate,duration}=actor.userData;
          const cup=actor.skeleton.bones[0], fluid=actor.getObjectByName('Sample surface');
          if(row.role==='Cooper') {
            check(!fluid,'liquid on dry task');
            continue;
          }
          const vessel=actor.getObjectByName('Glazed cup')||actor.getObjectByName('Sample beaker');
          const shell=vessel.geometry.attributes.position;
          let rim=0,inside=0,top=0;
          for(let j=0;j<shell.count;j++){
            const radius=Math.hypot(shell.getX(j),shell.getZ(j));
            if(Math.abs(shell.getY(j)-.038)<1e-6) inside=radius;
            if(Math.abs(shell.getY(j)-.045)<1e-6) top=radius;
            rim=Math.max(rim,shell.getY(j));
          }
          check(inside>.028&&top>inside,'unexpected inner wall');
          if(row.role==='Grower') {
            check(!fluid,'liquid on dry task');
            growers++;
            const crop=actor.getObjectByName('Harvest sample');
            check(crop?.parent===cup,'harvest detached');
            const {position}=crop.geometry.attributes;
            for(let i=0;i<position.count;i++) {
              const radius=Math.hypot(position.getX(i),position.getZ(i));
              dryRadius=Math.max(dryRadius,radius);
              // Use the inscribed radius of the actual 64-sided profile.
              dryWallClearance=Math.min(dryWallClearance,inside*Math.cos(Math.PI/64)-radius);
              check(position.getY(i)>.012 && position.getY(i)<.07,'invalid harvest level');
            }
            maxHarvestTriangles=Math.max(maxHarvestTriangles,crop.geometry.index.count/3);
            continue;
          }
          samples++;
          check(fluid?.parent===cup,'misplaced surface');
          const meter=actor.getObjectByName('Probe');
          const mixer=actor.getObjectByName('Mixing rod');
          const lamp=meter?.getObjectByName('Operator light');
          const tool=meter||mixer;
          if(meter) probe++;
          if(mixer) stir++;
          // The source has two solid lids, a shallow ceramic cap and a
          // coloured fan. Neither can remain drawable under the new level.
          const index=actor.geometry.index;
          for(let j=0;j<index.count;j+=3) {
            const a=index.getX(j), b=index.getX(j+1), c=index.getX(j+2);
            if(a===b||b===c||a===c) continue;
            check(!(a>=120 && a<132 || a>=84 && a<96 && b>=84 && b<96 && c>=84 && c<96),'source lid visible');
          }
          const pos=fluid.geometry.attributes.position;
          let low=1, high=-1, movement=0, ready=false, active=false;
          if(tool) {
            const handle=tool.geometry.attributes.position;
            let radius=0;
            for(let i=0;i<handle.count;i++) radius=Math.max(radius,Math.hypot(handle.getX(i),handle.getZ(i)));
            check(Math.abs(radius-.017)<1e-6,'changed grip diameter');
          }
          let lastAngle=null, totalAngle=0;
          const framesPerLoop=96;
          for(let frame=0;frame<framesPerLoop;frame++) {
            animate(duration*frame/framesPerLoop);
            frames++;
            inv.copy(cup.quaternion).invert();
            up.set(0,1,0).applyQuaternion(inv).multiply(cup.scale).divideScalar(cup.scale.y);
            maxTilt=Math.max(maxTilt,Math.acos(up.y)*180/Math.PI);
            let min=1,max=-1,edge=0,shoulder=0;
            for(let j=0;j<pos.count;j++) {
              const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
              const h=x*up.x+y*up.y+z*up.z;
              const radial=Math.hypot(x,z);
              const wall=inside+(top-inside)*Math.max(0,y-.038)/.007;
              clearance=Math.min(clearance,rim-y);
              if(j>=pos.count-64) {
                wallGap=Math.max(wallGap,Math.abs(radial-wall));
                edge+=h/64;
              }
              if(j>=pos.count-384 && j<pos.count-320) shoulder+=h/64;
              if(radial<.67*inside) {
                min=Math.min(min,h);
                max=Math.max(max,h);
              }
            }
            edgeRise=Math.min(edgeRise,edge-shoulder);
            if(tool) {
              tip.subVectors(tool.position,cup.position).applyQuaternion(inv).divide(cup.scale);
              axis.set(0,1,0).applyQuaternion(tool.quaternion).applyQuaternion(inv);
              const radial=Math.hypot(tip.x,tip.z);
              if(tip.y>rim) {
                check(axis.y>.99999,'stirring above the cup');
              } else {
                // Project the shaft up to the lip. Check the wider paddle
                // at its two ends and the narrower stem at the rim.
                const margin=(d,r)=>inside-Math.hypot(tip.x+d*axis.x,tip.z+d*axis.z)-r;
                const reach=(rim-tip.y)/axis.y;
                const radius=mixer?.0101:.005;
                const tipEnd=Math.min(reach,mixer?.023:.009);
                minToolGap=Math.min(minToolGap,margin(0,radius),margin(tipEnd,radius),margin(reach,.0042));
                if(mixer && radial>.001) {
                  const angle=Math.atan2(tip.z,tip.x);
                  if(lastAngle!==null) {
                    const turn=angle-lastAngle;
                    totalAngle+=Math.atan2(Math.sin(turn),Math.cos(turn));
                  }
                  lastAngle=angle;
                }
              }
              const delta=pos.getY(0)-tip.y;
              if(Math.hypot(tip.x,tip.z)<inside) low=Math.min(low,-delta);
              high=Math.max(high,tip.y-rim);
              if(meter){
                const light=lamp.material.color;
                if(delta>.025) active ||= light.g>light.r;
                if(delta<-.025) ready ||= light.r>light.g;
              }
              if(Math.abs(delta)<.012 || mixer && delta>.025) movement=Math.max(movement,max-min);
            } else flatness=Math.max(flatness,max-min);
          }
          if(mixer) {
            check(totalAngle>2*Math.PI,'incomplete stirring stroke');
            strokes.add(Math.round(totalAngle/(.5*Math.PI)));
          }
          if(tool){
            check(low<-.029 && high>.03,'tool failed to dip and clear');
            if(meter) check(ready && active,'status light failed to follow immersion');
            depth=Math.min(depth,-low);
            travel=Math.min(travel,movement);
          }
          animate(duration*.4);
          const reference=pos.array.slice();
          animate(0);
          const start=pos.array.slice();
          animate(duration);
          for(let i=0;i<pos.array.length;i++) loopError=Math.max(loopError,Math.abs(start[i]-pos.array[i]));
          animate(duration*.4);
          check(reference.every((v,i)=>v===pos.array[i]),'level changed after seek');
        } finally {dispose(actor);}
      }
      return {samples,strokes:strokes.size,minToolGap,probe,stir,growers,dryRadius,dryWallClearance,maxHarvestTriangles,frames,clearance,loopError,wallGap,edgeRise,flatness,maxTilt,depth,travel};
    }""")
    browser.close()
    print(result)
    assert (result["samples"], result["probe"], result["stir"], result["growers"]) == (51, 15, 15, 9)
    assert result["dryWallClearance"] > .0001 and result["maxHarvestTriangles"] < 14000
    assert result["strokes"] == 4 and result["minToolGap"] > .003
    assert result["clearance"] > .002 and result["wallGap"] < .00005
    assert result["edgeRise"] > .0004 and result["flatness"] < .00005
    assert result["loopError"] < 1e-6
    assert result["travel"] > .0002 and result["maxTilt"] > 4
