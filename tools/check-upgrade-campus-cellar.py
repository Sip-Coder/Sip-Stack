"""Check the work surfaces and gestures in both editions of the campus cellar."""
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
      const T=await import('three'), {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {identity}=await import('../campus/identity.js');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const {min,max,hypot,abs}=Math, deg=180/Math.PI, vec=(...v)=>new T.Vector3(...v);
      const data=[];
      let mesh;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>mesh=build(...args);
      }
      const studies={38:[4.94,.021,.021],39:[7.87,.019,.018],41:[9.44,.034,.034],49:[11.26,.024,.024]};
      for(const [index,row] of cast.entries()) {
        if(!['Uni','Sip Academy'].includes(row.tab)||row.kind!=='Human')continue;
        const id=Number(row.image.split('-').pop().split('.')[0]);
        if(!studies[id])continue;
        const [length,...radii]=studies[id],a=await revision(row,new AbortController().signal);
        const {groups,positions,indices:I}=mesh;
        const tool=name=>a.getObjectByName(name);
        const joint=name=>groups.find(g=>g.name===name);
        const point=i=>vec().fromArray(positions,3*i);
        const mat=new T.Matrix4(),v=vec();
        const arms=['R','L'].map((side,j)=>{
          const hand=joint('Hand '+side),fore=joint('Forearm '+side);
          const sleeve=joint('Sleeve '+side);
          const width=max(I[fore.start+1],I[fore.start+2])-I[fore.start];
          let rows=1;
          while(I[fore.start+rows*width*6]===fore.vert+width*rows)rows++;
          function ring(fraction){
            const row=Math.round(fraction*rows);
            const pt=vec();
            for(let i=0;i<width;i++) pt.add(v.fromArray(positions,3*(fore.vert+row*width+i)));
            return pt.multiplyScalar(1/width);
          }
          const grip=tool(j?'Left grip':'Right grip');
          return {hand,sleeve,ring,grip,r:radii[j]};
        });
        const frameCount=Math.ceil(length*16),dt=length/frameCount;
        let body;
        a.traverse(n=>{if(n.geometry?.attributes.position?.array===positions)body=n});
        const {stitch}=body.geometry.attributes;
        const st=g=>stitch.getZ(g);
        const eyes=[];
        for(let i=1;i<stitch.count;i++) if(st(i)===-2&&st(i-1)!==-2)eyes.push(i);
        if(eyes.length!==2)throw Error('Missing pupil');
        const persona=identity(roster[id].identity),lower=-.12-.5*persona.slant;
        const zero=lower*(lower<0?persona.length:1)-.046;
        const face=joint('Portrait');
        let worstTime,lastArm,prev,prevEye,bend=0,speed=0,head=0,eyeSpeed=0,worst=0,minGrip=1,near=1,stretch=0;
        let flex=0,fold=1;
        let deviation=0,gaze=0,looks=0,flow=0,fill=0,closed=0,blank=1,travel=0,shift=0;
        const first=[],last=[],glass=[1,1],read=[1,1],travelByHand=[0,0];
        for(let frame=0;frame<=frameCount;frame++){
          const t=frame*dt;
          a.userData.animate(t,dt);a.updateMatrixWorld(true);
          const q=42*72,forward=point(q+36).sub(point(q)).normalize();
          const right=point(q+54).sub(point(q+18)).normalize(),up=forward.clone().cross(right).normalize();
          if(prev)head=max(head,prev.angleTo(forward)*deg/dt);
          prev=forward;
          const eyeLine=point(eyes[0]+12).lerp(point(eyes[1]+12),.5);
          let target;
          if(id===38) {
            const screw=tool('Press screw');
            const move=screw.position.y-.016*screw.rotation.y/(2*Math.PI);
            deviation=max(deviation,abs(move-1.091));
            travel=max(travel,abs(screw.rotation.y));
            if(t<1.53||t>3.93) target=tool('Guide').getWorldPosition(vec()).add(vec(0,.044,0));
          }
          if(id===39){
            const stream=tool('Red wine');
            if(stream.visible){
              const pour=tool('Spout'),end=vec();
              const rim=pour.geometry.attributes.position;
              for(let j=1;j<=16;j++)end.add(v.fromBufferAttribute(rim,rim.count-1-j));
              end.multiplyScalar(1/16).applyMatrix4(pour.matrixWorld);
              deviation=max(deviation,end.distanceTo(vec(0,.5,0).applyMatrix4(stream.matrixWorld)));
              const hit=vec(0,-.5,0).applyMatrix4(stream.matrixWorld);
              blank=min(blank,.055-hypot(hit.x,hit.z-.502)-stream.scale.x);
              flow++;
              if(t>3.22)target=hit;
            }
          }
          for(const [j,{hand,sleeve,ring,grip,r}] of arms.entries()) {
            mat.copy(grip.matrixWorld).invert();
            const centre=grip.getWorldPosition(vec()),elbow=ring(3/11),wrist=ring(9/11);
            const cuff=vec();
            let count=0;
            for(let i=sleeve.from+3*6*21;i<sleeve.from+3*9*21;i+=3) {
              cuff.add(v.fromArray(positions,i));count++;
            }
            cuff.divideScalar(count);
            flex=max(flex,180-cuff.clone().sub(elbow).angleTo(wrist.clone().sub(elbow))*deg);
            // Follow each skin ring around the actual elbow, excluding
            // the pole hidden in the upper arm and the watch below it.
            for(let h=1;h<=7;h++){
              const sec=ring(h/18);
              for(let i=0;i<15;i++){
                const d=point(joint('Forearm '+(j?'L':'R')).vert+15*h+i).distanceTo(sec);
                fold=min(fold,d);
              }
            }
            if(last[j])speed=max(speed,last[j].distanceTo(wrist)/dt);
            last[j]=wrist.clone();
            first[j]??=wrist.clone();
            travelByHand[j]=max(travelByHand[j],first[j].distanceTo(wrist));
            stretch=max(stretch,abs(elbow.distanceTo(wrist)-.264));
            const angle=elbow.clone().sub(wrist).angleTo(wrist.clone().sub(centre))*deg;
            if(angle>bend){bend=angle;worstTime=t;lastArm=j;}
            const dist=Array(6).fill(1),palm=hand.to/3-472;
            for(let k=hand.vert;k<hand.to/3;k++){
              v.fromArray(positions,3*k).applyMatrix4(mat);
              const pad=k<palm?0:1+Math.floor((k-palm)/96);
              const d=hypot(v.x,v.z)-r;
              if(abs(v.y)<.046)dist[pad]=min(dist[pad],d);
            }
            minGrip=min(minGrip,...dist);worst=max(worst,...dist.slice(1));
            if(id===41||id===49) {
              const rim=vec(0,id===49?.119:.157,0).applyMatrix4(grip.matrixWorld);
              if(id===41&&centre.y>1.39) {
                read[j]=min(read[j],abs(rim.y-eyeLine.y));
                if(t<4.72||t>7.16)target=rim;
                fill++;
              }
              if(id===49&&centre.y>1.38){
                let d=1;
                for(let i=face.from;i<face.to;i+=3) {
                  v.fromArray(positions,i).applyMatrix4(mat);
                  d=min(d,hypot(v.y-.119,hypot(v.x,v.z)-.027)-.0012);
                }
                glass[j]=min(glass[j],d);
                near=min(near,d);
                if(point(eyes[0]+12).distanceTo(point(eyes[0]+287))<.001)closed++;
              }
            }
          }
          for(const [j,i] of eyes.entries()){
            const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
              .addScaledVector(up,zero-stitch.getY(i)/10000).normalize();
            if(j===0){
              if(prevEye)eyeSpeed=max(eyeSpeed,prevEye.angleTo(ray)*deg/dt);
              prevEye=ray;
            }
            const top=point(i+287),bot=point(i+12);
            if(target&&top.distanceTo(bot)>.0039){
              gaze=max(gaze,ray.angleTo(target.clone().sub(top.lerp(bot,.5)))*deg);
              looks++;
            }
          }
        }
        const pose=positions.slice();
        a.userData.animate(.22,dt);a.userData.animate(length,dt);
        let drift=0;
        for(let i=0;i<pose.length;i++)drift=max(drift,abs(positions[i]-pose[i]));
        data.push({drift,index,id,flex,fold,worstTime,lastArm,frameCount,bend,stretch,speed,minGrip,worst,head,eyeSpeed,looks,gaze,flow,
          deviation,blank,near,glass,closed,read,fill,travel,travelByHand,action:a.userData.upgradeAction});
        dispose(a);
      }
      return data;
    }""")
    browser.close()
    assert len(results) == 8
    for row in results:
        print(row['index'], {k:round(v,5) if type(v)==float else v for k,v in row.items()})
        assert row['action'] and row['drift'] < 1e-5
        assert row['flex'] < 145 and row['fold'] > .011
        assert row['bend'] < 26 and row['stretch'] < .003
        assert -.00021 < row['minGrip'] <= row['worst'] < .0002
        assert 0 < row['speed'] < .4 and 0 < row['head'] < 62 and 0 < row['eyeSpeed'] < 80
        if row['id'] != 49:
            assert row['looks'] > 40 and row['gaze'] < 1.2
        if row['id'] == 38:
            assert row['travel'] > .42 and row['deviation'] < .0001
            assert min(row['travelByHand']) > .15
        if row['id'] == 39:
            assert row['flow'] > 30 and row['blank'] > .03 and row['deviation'] < .0001
        if row['id'] == 41:
            assert row['fill'] > 30 and max(row['read']) < .012
        if row['id'] == 49:
            assert row['closed'] >= 34 and row['near'] > .016 and max(row['glass']) < .026
