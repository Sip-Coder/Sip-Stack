"""Verify the two studio campuses against a server rooted at docs/."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    results = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const {identity} = await import('../campus/identity.js');
      const {cup,offset,angle,seat,conversation} = await import('../upgrades/campus-conversation.js');
      // Retain the groups for the two live buffers without adding any
      // debug state to the gallery. Uni builds the bind mesh here and
      // Academy decompresses its own archived version.
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const rigs=new WeakMap();
      for (const key of ['createCrew','fromMesh']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const roster = await (await fetch('./campus-data/roster.json')).json();
      const T = await import('three');
      const rows = cast.filter(r => ['Uni','Sip Academy'].includes(r.tab) && r.kind==='Human');
      const a = new T.Vector3(), b = new T.Vector3();
      let saucer=Infinity,handle=Infinity;
      let lidGap=0,lipGap=0,withFibres=0;
      let reviewed=0, paired=0, boot=Infinity, rim=Infinity, soles=Infinity;
      let bend=0, radius=Infinity, speed=0, table=Infinity;
      let support=0, drift=0, reachAcross=Infinity, neckTravel=Infinity, coverage=1;
      const tableZ=offset/Math.sin(angle);
      function wristProbe(body,guest) {
        const pos=body.geometry.attributes.position;
        const {indices,groups}=rigs.get(pos.array);
        // The bare arm on the right ends before any wristwatch rings.
        const arm=groups.find(g=>g.name==='Forearm R');
        const circumference=g=>Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
        const rows=(arm.to/3-arm.vert)/circumference(arm);
        // Sample centroids and radii of real skinned cross sections,
        // including the blend between forearm and hand. A folded hand
        // or a collapsed wrist must fail even if its target was reached.
        function ring(group,t,rows) {
          const n=circumference(group), start=group.vert+Math.round(t*(rows-1))*n;
          return section(start,n);
        }
        function section(start,n) {
          const center=new T.Vector3();
          return (joint=false) => {
            center.set(0,0,0);
            for(let i=0;i<n;i++) center.add(a.fromBufferAttribute(pos,start+i));
            center.divideScalar(n);
            if(joint) for(let i=0;i<n;i++)
              radius=Math.min(radius,a.fromBufferAttribute(pos,start+i).distanceTo(center));
            return center;
          };
        }
        const neck=groups.find(g=>g.name==='Neck');
        let back=Infinity,front=-Infinity;
        const hands=groups.filter(g=>g.wrist);
        if(hands.length!==2) throw Error('missing hand landmarks');
        const arms=hands.map(g=>{
          const fore=groups.find(f=>f.name.startsWith('Forearm') && f.side===g.side);
          const forearm=ring(fore,.49,rows), wrist=ring(fore,.82,rows);
          // Upper palm ring just below the shared knuckle web.
          const knuckles=section(g.vert+142,20), previous=new T.Vector3();
          const planted=new T.Vector3();
          let fixed=false, touched=0, raised=0, settled=0;
          return frame=>{
            const joint=wrist(true), palm=knuckles();
            const low=forearm();
            a.subVectors(joint,low);
            b.subVectors(palm,joint);
            bend=Math.max(bend,a.angleTo(b)*180/Math.PI);
            if(frame) speed=Math.max(speed,12*palm.distanceTo(previous));
            previous.copy(palm);
            // The planted hand supports the listening pose. Include the
            // rolling forearm when checking clearance from the table rim.
            let lowPoint=Infinity;
            for (const limb of [fore,g]) for(let i=limb.vert;i<limb.to/3;i++){
              const x=pos.getX(i),z=pos.getZ(i);
              if(x*x+(z-tableZ)**2<.336**2) {
                const gap=pos.getY(i)-.737;
                table=Math.min(table,gap);
                if(limb===g) lowPoint=Math.min(lowPoint,gap);
              }
              if(limb===g) {
                a.fromBufferAttribute(pos,i).applyMatrix4(body.matrixWorld);
                reachAcross=Math.min(reachAcross,guest?a.x:-a.x);
              }
            }
            // Check lateral travel of the same knuckle through each hold,
            // allowing the fingertip in contact to change as the hand turns.
            const contact=Math.abs(lowPoint)<.0003;
            if(contact) {
              touched++;
              // Require broad support through actual distal pads on the
              // table. A little finger alone can pass the low-point test.
              let pads=0;
              for(let f=0;f<4;f++){
                const first=g.vert+209+96*f;
                let gap=Infinity;
                for(let i=first+8*8;i<first+8*12;i++){
                  const x=pos.getX(i),z=pos.getZ(i);
                  if(x*x+(z-tableZ)**2<.328**2)gap=Math.min(gap,pos.getY(i)-.737);
                }
                if(gap<.005)pads++;
              }
              if(pads>=2)settled++;
              if(!fixed) planted.copy(palm);
              drift=Math.max(drift,Math.hypot(palm.x-planted.x,palm.z-planted.z));
            }
            fixed=contact;
            if(lowPoint>.035) raised++;
            if(frame===287) {
              coverage=Math.min(coverage,touched/288);
              if(settled<.8*touched)throw Error('insufficient fingertip support '+settled+'/'+touched);
              if(raised<5) throw Error('hand stayed locked to table');
            }
            return contact;
          };
        });
        return frame=>{
          let depth=0;
          for(let i=neck.vert;i<neck.to/3;i++) depth+=pos.getZ(i);
          depth/=neck.to/3-neck.vert;
          back=Math.min(back,depth);
          front=Math.max(front,depth);
          if(frame===287) neckTravel=Math.min(neckTravel,front-back);
          const [left,right]=arms.map(probe=>probe(frame));
          if (left||right) support++;
        };
      }
      // Reconstruct rays from the two pupil offsets sent to the shader.
      // Use rigid diameters of the posed forehead to measure skull attitude
      // independently of the eye-aim controller. Exclude covered pupils.
      function eyeProbe(body,member) {
        const {position,stitch}=body.geometry.attributes;
        const {slant,length}=identity(member.identity);
        const inner=-.12-.5*slant, zero=inner*(inner<0?length:1)-.046;
        const starts=[];
        for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2 && stitch.getZ(i-1)!==-2) starts.push(i);
        if(starts.length!==2) throw Error("Missing eye patch");
        const forehead=42*72;
        const point=i=>new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(body.matrixWorld);
        return ()=>{
          const forward=point(forehead+36).sub(point(forehead)).normalize();
          const right=point(forehead+54).sub(point(forehead+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          const cupTop=new T.Vector3(0,.829,cup).applyMatrix4(body.matrixWorld);
          const pupils=starts.map(i=>{
            const top=point(i+12+275),bottom=point(i+12);
            const x=-stitch.getX(i+12)/10000, y=zero-stitch.getY(i)/10000;
            return {open:top.distanceTo(bottom)>.004,
              center:top.lerp(bottom,.5),
              ray:forward.clone().addScaledVector(right,x).addScaledVector(up,y).normalize()};
          });
          return {pupils,cupTop,forward,mid:pupils[0].center.clone().lerp(pupils[1].center,.5)};
        };
      }
      const observations=[];
      for(const row of rows) {
        const id = Number(row.image.split('-').pop().split('.')[0]);
        const root = await revision(row,new AbortController().signal);
        function check(ok,message) {
          if (!ok) throw Error(row.image+' '+row.name+' '+message);
        }
        try {
          const bodies = [];
          root.traverse(n => { if (n.geometry?.attributes.locks) bodies.push(n); });
          const pair = roster[id].spec.seated;
          const checkout=[70,71,72,73,80,81].includes(id);
          check(bodies.length===(pair || checkout ? 2 : 1),'unexpected actor count');
          if(checkout)check(root.children[0].userData.atCounter.partner!==id && root.userData.duetSide===-1,'unexpected counter partner');
          const {stitch,position} = bodies[0].geometry.attributes;
          const eyes=[],lips=[[],[]],locks=bodies[0].geometry.attributes.locks;
          for(let i=0;i<stitch.count;i++){
            if(stitch.getZ(i)===-2) eyes.push(i);
            if(Math.abs(locks.getZ(i)+.23)<.001)lips[0].push(i);
            if(Math.abs(locks.getZ(i)+.4)<.001)lips[1].push(i);
          }
          const lids=bodies[0].getObjectByName('Upper and lower lids').geometry.attributes;
          const mouth=bodies[0].getObjectByName('Mouth lining').geometry.attributes;
          const strands=bodies[0].getObjectByName('Swept fibres')?.geometry.attributes;
          const fringe=bodies[0].getObjectByName('Lashes and brow fibres');
          check(lids.position.count===800&&lips[0].length===lips[1].length&&fringe,'missing details');
          if(strands)withFibres++;
          const columns=mouth.position.count/5;
          const gap=(stream,j,k)=>a.fromBufferAttribute(stream,j).distanceTo(b.fromBufferAttribute(position,k));
          check(eyes.length===600,'missing eye patches');
          function snapshot(t) {
            root.userData.animate(t);
            for(let k=0;k<4;k++)for(let u=0;u<25;u++){
              const edge=eyes[300*Math.floor(k/2)+(k%2)*275+u];
              lidGap=Math.max(lidGap,gap(lids.position,(25*k+u)*8,edge));
            }
            for(let k=0;k<2;k++)for(let u=0;u<columns;u+=2){
              lipGap=Math.max(lipGap,gap(mouth.position,4*k*columns+u,lips[k][u/2]));
            }
            check(lidGap<.00004&&lipGap<.000001,'detached lids or lip lining');
            for(const item of [lids,mouth,strands]){
              if(!item)continue;
              check(item.position.array.every(Number.isFinite),'invalid portrait surface');
              if(item.normal)check(item.normal.array.every(Number.isFinite),'invalid portrait normal');
            }
            return [0,300].flatMap(start=>{
              const vertex=eyes[start+12];
              a.fromBufferAttribute(position,vertex);
              b.fromBufferAttribute(position,vertex+275);
              const pupil=vertex+125;
              return [a.distanceTo(b),stitch.getX(pupil),stitch.getY(pupil)];
            });
          }
          // Check the actual upper/lower lid spacing through the downstroke,
          // closure and reopening. Compare iris UVs again on a reverse seek.
          const blink=identity(roster[id].identity).blink;
          const period=10.18+.149*(id%9);
          // Matteo's first blink coincides with the inhale. Check the
          // sustained narrowing, the blink inside it and the full return.
          // Then probe the independent blink while he faces the shopper.
          const at=beat=>2*period+(beat-blink-.73*id)%period;
          if(id===94){
            const first=at(1.30);
            const open=snapshot(first-.8),scent=snapshot(first-.13);
            const closed=snapshot(first),hold=snapshot(first+.21),release=snapshot(first+.98);
            for(const i of [0,3]){
              check(open[i]>.004&&release[i]>.004,'eyes stuck after smelling coffee');
              check(scent[i]<.003&&hold[i]<.003&&hold[i]>.0006,'missing aroma response');
              check(closed[i]<.0003,'missed blink during inhale');
            }
          }
          const t=at(id===94?4.19+.104*(id%12):1.30);
          const before=snapshot(t-.13), half=snapshot(t-.053), shut=snapshot(t), after=snapshot(t+.21);
          for (const i of [0,3]) {
            check(before[i]>.004 && after[i]>.004,'lid failed to reopen');
            check(shut[i]<.0003 && half[i]>shut[i] && half[i]<before[i],'blink did not close');
            check(before[i+1]!==after[i+1] || before[i+2]!==after[i+2],'fixed pupil');
          }
          check(snapshot(t-.13).every((x,i)=>x===before[i]),'gaze changed after seek');
          reviewed++;
          if (!pair || root.userData.duetSide>0) continue;
          // Sample the complete exchange on each campus. Project the real
          // shoe vertices into a shared frame and look for crossed feet.
          const mouths=bodies.map(body=>body.getObjectByName('Mouth lining').geometry.attributes.position);
          const place=seat(id);
          const watchers=bodies.map((body,k)=>eyeProbe(body,roster[k?place.partner:id]));
          const study={id,partner:place.partner,tab:row.tab,face:[],cup:[],angularSpeed:0,nods:[0,0]};
          const lastWords=[-100,-100], pitching=[false,false];
          let last;
          const talks=[0,0], wrists=bodies.map(wristProbe);
          // Two complete exchanges, including the wrap and a different
          // second handover. Check both participants on every frame.
          for(let frame=0;frame<288;frame++){
            root.userData.animate(frame/12);
            root.updateMatrixWorld(true);
            const heads=watchers.map(w=>w());
            for (const [k,head] of heads.entries()) {
              const side=k?1:-1;
              const cue=conversation({side,table:place.table},frame/12);
              const other=heads[1-k];
              const deg=180/Math.PI;
              for(const {center,ray,open} of head.pupils) {
                if(!open) continue;
                if(cue.glance<.01) study.face.push(ray.angleTo(other.mid.clone().sub(center))*deg);
                if(cue.glance>.99) study.cup.push(ray.angleTo(head.cupTop.clone().sub(center))*deg);
              }
              // A listener must actually dip the head while the other
              // person speaks or in the short pause that follows.
              const lowering=last && last[k].forward.y-head.forward.y>.009;
              const reacting=cue.nod>.28 && cue.glance<.01 && cue.voice===0;
              if(reacting && lowering && !pitching[k] && frame-lastWords[1-k]<=9) {
                study.nods[k]++;
                pitching[k]=true;
              }
              if(!reacting) pitching[k]=false;
              if(last) study.angularSpeed=Math.max(study.angularSpeed,head.forward.angleTo(last[k].forward)*deg*12);
            }
            last=heads;
            let speaking=0;
            for (const [k,body] of bodies.entries()) {
              wrists[k](frame);
              const mouth=mouths[k], col=mouth.count/5, mid=Math.floor(col/2);
              a.fromBufferAttribute(mouth,mid);
              b.fromBufferAttribute(mouth,4*col+mid);
              const opening=a.distanceTo(b);
              check(opening<.011,'jaw opened outside speech range');
              if (opening>.002) {talks[k]++;speaking++;lastWords[k]=frame;}
              const p=body.geometry.attributes.position;
              for(let i=0;i<p.count;i++){
                const y=p.getY(i),z=p.getZ(i);
                if(y>.69 && y<.93 && z>.27) {
                  const x=p.getX(i), radial=Math.hypot(x,z-cup);
                  rim=Math.min(rim,Math.max(radial-.042,Math.abs(y-.787)-.044));
                  // Conservative bounds around the two extra contact surfaces.
                  saucer=Math.min(saucer,Math.max(radial-.069,Math.abs(y-.745)-.0055));
                  handle=Math.min(handle,Math.max(Math.abs(x-.0485)-.0205,Math.abs(z-cup)-.005,Math.abs(y-.7865)-.0335));
                } else if (!frame && y<.119) {
                  a.fromBufferAttribute(p,i).applyMatrix4(body.matrixWorld);
                  soles=Math.min(soles,k ? a.x : -a.x);
                  boot=Math.min(boot,Math.hypot(a.x,a.z-offset/Math.tan(angle))-(y<.036?.109:.024));
                }
              }
            }
            check(speaking<=1,'talking over partner');
          }
          check(talks.every(n=>n>12),'missing a response');
          check(boot>.005 && soles>.005 && rim>.005,'intersected a guest, cup or table');
          check(saucer>.001 && handle>.001,'hit saucer or cup handle');
          check(bend<15 && radius>.015,'folded or pinched wrist');
          check(speed>0 && speed<1,'implausible hand motion');
          check(table>-.0001,'hand or forearm below the table');
          check(reachAcross>.005,'hands crossed the table centre');
          check(support===(paired+1)*576,'both hands hovering');
          check(coverage>.52 && drift<.003,'resting hand slid off its support');
          check(neckTravel>.025,'rigid seated posture');
          for (const key of ['face','cup']) {
            const data=study[key].sort((a,b)=>a-b);
            check(data.length>(key==='face'?700:30),'missing '+key+' fixation');
            const percentile=f=>data[Math.round(f*(data.length-1))];
            check(percentile(.95)<2.5 && percentile(1)<5,'missed '+key+' fixation');
            study[key]={count:data.length,median:percentile(.5),p95:percentile(.95),peak:percentile(1)};
          }
          check(study.angularSpeed<200,'head turn snapped');
          check(study.nods.every(count=>count>=2),'missing measured listener response');
          observations.push(study);
          paired++;
        } finally { dispose(root); }
      }
      return {reviewed,paired,lidGap,lipGap,withFibres,observations,wristBendDeg:bend,wristRadius:radius,palmSpeed:speed,table,soleGap:2*soles,tableBase:boot,cup:rim,handle,saucer,support,drift,reachAcross,coverage,neckTravel};
    }""")
    print(results)
    assert results['reviewed'] == 210 and results['paired'] == 8
    browser.close()
