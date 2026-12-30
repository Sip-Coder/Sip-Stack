"""Check service tools, planted strides, grips and reading targets in both editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument("ids",nargs="*",type=int)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result=page.evaluate("""async ids => {
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      let legs;
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const spec=key==='fromMesh' ? args[0].spec : args[0];
          spec.inspectStride=feet=>{legs=feet};
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const V=()=>new T.Vector3(),deg=180/Math.PI;
      function clearance(position,{groups,indices}){
        const apron=groups.find(g=>g.name==='Work shirt apron');
        const pants=groups.filter(g=>g.trouser);
        const n=140,w=1/210;
        const face=new Float32Array(n*n), thigh=new Float32Array(n*n);
        // Rasterize both surfaces in the same local XY plane. Only count
        // actual overlapping triangles, not the blank space beside the hem.
        function draw(g,depth){
          for(let i=g.start;i<g.end;i+=3){
            const a=indices[i],b=indices[i+1],c=indices[i+2];
            const ax=position.getX(a)/w+n/2,ay=(position.getY(a)-.61)/w,az=position.getZ(a);
            if(ay<8||ay>94||az<-.02)continue;
            const bx=position.getX(b)/w+n/2,by=(position.getY(b)-.61)/w,bz=position.getZ(b);
            const cx=position.getX(c)/w+n/2,cy=(position.getY(c)-.61)/w,cz=position.getZ(c);
            const low=Math.max(0,Math.ceil(Math.min(ay,by,cy))),high=Math.min(n-1,Math.max(ay,by,cy));
            const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(n-1,Math.max(ax,bx,cx));
            const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
            if(Math.abs(det)<1e-7)continue;
            for(let y=low;y<=high;y++)for(let x=left;x<=right;x++){
              const a=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det;
              const b=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
              if(a>=0&&b>=0&&a+b<=1){
                const j=x+y*n;
                depth[j]=Math.max(depth[j],az*a+bz*b+cz*(1-a-b));
              }
            }
          }
        }
        return ()=>{
          face.fill(-1);thigh.fill(-1);
          draw(apron,face);
          for(const g of pants)draw(g,thigh);
          let gap=1,hits=0;
          for(let i=0;i<n*n;i++){
            if(face[i]===-1||thigh[i]===-1)continue;
            hits++;
            gap=Math.min(gap,face[i]-thigh[i]);
          }
          if(hits<2600)throw Error('missing apron or trousers');
          return gap;
        };
      }
      const report=[];
      for(const offset of [27,168]) for(const id of [87,88,89,90,104]){
        if(ids.length&&!ids.includes(offset+id))continue;
        const row=cast[offset+id];
        const source=await model(row,new AbortController().signal);
        source.userData.animate(.95);
        let original;
        source.traverse(n=>{if(rigs.has(n.geometry?.attributes.position?.array))original=n});
        const before=original.geometry.attributes.position.array.slice();
        const root=await revision(row,new AbortController().signal);
        const check=(ok,why)=>{if(!ok)throw Error(row.name+' '+why)};
        let body;
        root.traverse(n=>{if(n.geometry?.attributes.locks)body=n});
        const {position,stitch}=body.geometry.attributes;
        const {groups}=rigs.get(position.array);
        const point=i=>V().fromBufferAttribute(position,i);
        const {slant,length}=identity(roster[id].identity);
        const inner=-.12-.5*slant, zero=inner*(inner<0?length:1)-.046;
        const indices=[];
        for(let i=0;i<stitch.count;i++)if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)indices.push(i);

        const server=id===87||id===104,chef=id===89,bar=id===88;
        const {period,width,radius}=body.userData.terrace;
        const apronDepth=server&&clearance(position,rigs.get(position.array));
        let cloth=1;
        const tool=root.getObjectByName(server?'Serving tray':chef?'Plating tweezers':bar?'Cobbler shaker':'Receiving tablet');
        check(tool&&root.userData.upgradeAction,'missing action or tool');
        const base=root.getObjectByName('Service pedestal');
        const food=root.getObjectByName('Garnish');
        const tips=tool.children.filter(o=>o.name==='Tine');
        check(!source.getObjectByName(tool.name),'upgraded prop in source');
        check(indices.length===2,'eyes');
        const hands=groups.filter(g=>g.center&&g.to-g.from===3*(437+5*144));
        check(hands.length===(chef?1:2),'hand rings');
        const arms=hands.map(hand=>({hand,fore:groups.find(g=>g.side===hand.side&&g.name.startsWith('Forearm'))}));
        const average=(first,n)=>{
          const p=V();
          for(let k=0;k<n;k++)p.add(point(first+k));
          return p.divideScalar(n);
        };
        const fps=20,count=Math.ceil(period*fps)+5;
        let speed=0,head=0,wrist=0,clear=1,height=0,drift=0,separation=1,held=0,settle=0;
        let gap=0,overlap=0,miss=0,hits=0,touch=0,slip=0,swings=0,last=0,prior;
        let bendTime=0,glanceTime=0,legError=0,foot=0,sight=1,maxTilt=0,through=0;
        const prev={};
        const shoes=groups.filter(g=>g.shoe);
        const reads=[0,0,0,0],steps={1:0,'-1':0};
        const inv=new T.Matrix4(),forward=V(),previous=V(),aim=V(),q=V();
        for(let j=0;j<count;j++){
          const t=j/fps,u=t%period/period;
          root.userData.animate(t);
          tool.updateMatrix(); inv.copy(tool.matrix).invert();
          const room=tool.parent.position.z;
          const k=42*72;
          forward.copy(point(k+36)).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize(),up=forward.clone().cross(right).normalize();
          if(j)head=Math.max(head,forward.angleTo(previous)*deg*fps);
          previous.copy(forward);
          let read=false,seal=false;
          if(server){
            check(legs,'missing foot solution');
            cloth=Math.min(cloth,apronDepth());
            for(const shoe of shoes) {
              const side=shoe.side;
              const {x,z,ay,az,kx,ky,kz,hx,hy,hz,sn,cs,planted}=legs[side];
              const heel=V().set(x,ay,az),knee=V().set(kx,ky,kz),hip=V().set(hx,hy,hz);
              legError=Math.max(legError,Math.abs(knee.distanceTo(hip)-38.32),Math.abs(knee.distanceTo(heel)-38.32));
              const anchor=V().set(x*.01,0,room+(z-(sn<0?-6.37:18.31)*(1-cs))*.01);
              let y=1;
              for(let k=shoe.vert;k<shoe.to/3;k++)y=Math.min(y,position.getY(k));
              foot=Math.max(foot,y);
              const old=prev[side];
              if(old?.planted&&planted)slip=Math.max(slip,anchor.distanceTo(old.anchor));
              if(old?.planted&&!planted)steps[side]++;
              prev[side]={anchor,planted};
            }
            const d=tool.position.y-.107-base.position.y;
            const tilt=V().set(0,1,0).applyQuaternion(tool.quaternion).angleTo(V().set(0,1,0));
            maxTilt=Math.max(maxTilt,tilt*deg);
            through=Math.max(through,.201*Math.sin(tilt)-d);
            height=Math.max(height,d);
            if(u>.394&&u<.6) {
              drift=Math.max(drift,Math.hypot(tool.position.x,d,room+tool.position.z-base.position.z));
              settle++;
            }
            const frame=tool.position.clone();
            frame.z+=room;
            if(prior)speed=Math.max(speed,frame.distanceTo(prior)*fps);
            prior=frame;
            read=u>.351&&u<.387||u>.483&&u<.5;
            aim.set(u<.39?-.099:.099,id===87?-.008:.01,0).applyMatrix4(tool.matrix);
          }else if(chef){
            const h=food.position.y-1.047;
            height=Math.max(height,h);
            check(h>-.00001&&tips.length===2,'plate or forceps');
            for(const tip of tips){
              const end=V().set(0,-.095,0).applyQuaternion(tip.quaternion).add(tip.position).applyMatrix4(tool.matrix);
              const d=end.distanceTo(food.position)-.0107;
              if(h>.00001){held++;touch=Math.max(touch,Math.abs(d));}
              if(h<.00001&&d>.032)settle++;
            }
            if(h<.00001)drift=Math.max(drift,Math.abs(Math.abs(food.position.x)-.083));
            read=true;
            aim.copy(food.position);aim.y+=.011;
          }else if(bar){
            height=Math.max(height,tool.position.y-1.193);
            const x=tool.position.x;
            if(last*x<0&&u>.20&&u<.71)swings++;
            last=x;
            read=u<.12||u>.788;
            aim.set(0,.15,0).applyMatrix4(tool.matrix);
          }else{
            height=Math.max(height,tool.position.y-1.13);
            seal=u>.108&&u<.159||u>.783&&u<.8;
            const line=(u>.329&&u<.355)?0:(u>.428&&u<.46)?1:(u>.518&&u<.545)?2:(u>.607&&u<.637)?3:-1;
            read=seal||line>=0;
            if(line>=0)reads[line]++;
            if(seal)aim.set(.066,1.017,.612);
            else aim.set(.051-.093*T.MathUtils.smoothstep(u,.335,.594),.041-.029*line,-.0098).applyMatrix4(tool.matrix);
          }
          for(const arm of arms){
            const {hand,fore}=arm,side=hand.side;
            const joint=average(fore.vert+15*15,15),elbow=average(fore.vert+9*15,15);
            const palm=average(hand.vert+23*12,23);
            const angle=joint.clone().sub(elbow).angleTo(palm.clone().sub(joint))*deg;
            if(angle>wrist){wrist=angle;bendTime=side*t;}
            palm.z+=room;
            if(arm.prev)speed=Math.max(speed,arm.prev.distanceTo(palm)*fps);
            arm.prev=palm;
            const distances=[1,1,1,1,1],finger=[];
            const x=server?side*width:chef||bar?0:side*.163;
            for(let i=hand.vert;i<hand.to/3;i++){
              q.fromBufferAttribute(position,i).applyMatrix4(inv);
              const d=Math.hypot(q.x-x,q.z)-radius*.01;
              overlap=Math.max(overlap,-d);
              if(server)clear=Math.min(clear,side*q.x-.204,q.y+.086);
              if(bar)clear=Math.min(clear,side*q.y);
              const f=Math.floor((i-hand.vert-437)/144);
              if(f>=0)distances[f]=Math.min(distances[f],d);
            }
            for(let f=0;f<5;f++){
              const tip=average(hand.vert+437+f*144+135,9);
              for(const other of finger)separation=Math.min(separation,tip.distanceTo(other));
              finger.push(tip);
            }
            if(chef){
              // The precision grip only closes index and thumb. Compare
              // their distal surfaces with the two moving buttons.
              for(const [f,name,side] of [[0,'Index pad',-1],[4,'Thumb pad',1]]){
                const pad=tool.getObjectByName(name);
                q.copy(pad.position);q.x+=side*pad.scale.x;
                q.applyQuaternion(pad.parent.quaternion).applyMatrix4(tool.matrix);
                gap=Math.max(gap,q.distanceTo(point(hand.vert+437+144*f+12*9)));
              }
            }else gap=Math.max(gap,...distances);
          }
          if(read)for(const i of indices) {
            const a=point(i+287),b=point(i+12);
            if(a.distanceTo(b)<.004)continue;
            if(seal){
              const origin=a.clone().lerp(b,.5).applyMatrix4(inv);
              const delta=aim.clone().applyMatrix4(inv).sub(origin);
              const f=-origin.z/delta.z;
              if(f>0&&f<1){
                const hit=origin.addScaledVector(delta,f);
                sight=Math.min(sight,Math.max(Math.abs(hit.x)-.122,Math.abs(hit.y)-.115));
              }
            }
            const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
              .addScaledVector(up,zero-stitch.getY(i)/10000);
            const error=aim.clone().sub(a.lerp(b,.5)).angleTo(ray)*deg;
            if(error>miss){miss=error;glanceTime=t;}
            hits++;
          }
        }
        // Seek on both sides of the loop seam, including a direct return
        // from an unrelated phase. The trajectory must not depend on history.
        const sample=()=>{
          const hand=point(hands[0].vert+637);
          hand.z+=tool.parent.position.z;
          return [hand,point(42*72),tool.position.clone()];
        };
        root.userData.animate(period-.0001);const beforeWrap=sample();
        root.userData.animate(period+.0001);const afterWrap=sample();
        root.userData.animate(period*.57);root.userData.animate(period-.0001);const replay=sample();
        for(let i=0;i<3;i++){
          check(beforeWrap[i].distanceTo(afterWrap[i])<.00033,'loop seam');
          check(beforeWrap[i].distanceTo(replay[i])<.00001,'seeking');
        }
        source.userData.animate(.95);
        const same=original.geometry.attributes.position.array;
        check(before.every((x,i)=>same[i]===x),'original changed');
        const metrics={id:offset+id,count,wrist,speed,head,miss,glanceTime,bendTime,hits,clear,
          height,drift,separation,held,settle,gap,overlap,touch,swings,legError,slip,foot,maxTilt,through,sight,cloth};
        const detail=JSON.stringify(metrics);
        check(hits>10&&miss<3.45&&head<96,'attention '+detail);
        check(wrist<28&&speed<(bar?1.14:.69)&&separation>.014,'motion '+detail);
        check(gap<.00018&&overlap<.00017&&drift<.00001&&height>.092,'contacts '+detail);
        if(server){
          check(steps[-1]===2&&steps[1]===2&&slip<.00001&&legError<.00001&&foot>.031,'steps '+detail);
          check(cloth>.003,'apron '+detail);
          check(through<.0001&&settle>24&&clear>.019&&maxTilt<.41,'tray '+detail);
        }else if(chef){
          check(held>180&&settle>44&&touch<.00025,'tongs '+detail);
        }else if(bar){
          check(swings>12&&clear>.032,'shaker '+detail);
        }else{
          check(sight>.035&&Math.min(...reads)>2,'manifest '+detail);
        }
        report.push(Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,+v.toPrecision(4)])));
        dispose(root);dispose(source);
      }
      return report;
    }""",args.ids)
    assert len(result)==(len(args.ids) or 10)
    for study in result:
        print(study)
    browser.close()
