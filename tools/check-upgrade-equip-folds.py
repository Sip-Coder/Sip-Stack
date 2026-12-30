"""Inspect real long-sleeve panels from the upper arm through the elbow and cuff."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const staff=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const metrics={staff:staff.length,panels:0,poses:0,oldCrossed:0,deepest:0,clearance:1,
        oldCuff:0,cuff:0,minFacing:1,crease:1,step:0,loop:0,book:1};
      const v=new T.Vector3(),a=v.clone(),b=v.clone(),u=v.clone(),t=v.clone();
      const ring=()=>Array.from({length:12},()=>v.clone());
      const grid=()=>Array.from({length:12},ring),pos=grid(),norm=grid();
      // Source indices in order along the arm from shoulder to wrist.
      const pair=[0,1,4,6,8,10,12,14,16,18,20,22];
      const upper=pair.map((i,k)=>i+(k<2?2:1));
      const cuts=[36,24,upper,pair,264,252,240,228,216,204,upper.map(i=>i+180),pair.map(i=>i+180)];
      for(const row of staff) {
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide ? root.children[0] : root;
          const {z:left,w:right}=actor.userData.equipPanels;
          const {duration,animate}=root.userData;
          const {position:p,normal:n,restPosition:r,skinIndex}=actor.geometry.attributes;
          const bones=actor.skeleton.bones;
          const check=(ok,text)=>{if(!ok)throw Error(row.image+' '+text)};
          const sleeves=[];
          for(let i=0;i<r.count;i++) {
            const joint=skinIndex.getX(i);
            if((joint===left || joint===right) && r.getY(i)===Math.fround(-.262)
              && r.getY(i+2)===Math.fround(-.24) && skinIndex.getX(i+108)===joint+1) {
              let cuff=i+144;
              while(cuff<i+300 && r.getY(cuff+24)!==Math.fround(-.218))cuff++;
              check(cuff<i+300,'Cuff binding missing');
              sleeves.push({joint,start:i,offset:cuff-144,first:grid(),last:grid()});
              i+=275;
            }
          }
          if(!sleeves.length)continue;
          check(sleeves.length===2,'Long sleeve missing');
          metrics.panels+=2;
          const reading=actor.userData.action==='Follow a line of text';
          const table=new T.Box3(new T.Vector3(-.4105,.747,.3265),new T.Vector3(.4105,.785,.7575));
          const book=new T.Box3(new T.Vector3(-.194,.785,.4015),new T.Vector3(.194,.80565,.6685));
          const tri=new T.Triangle();
          const clear=(p,q,r,base)=>{
            tri.set(p,q,r);
            tri.a.add(base);
            tri.b.add(base);
            tri.c.add(base);
            return !table.intersectsTriangle(tri) && !book.intersectsTriangle(tri);
          };
          const dense=[4,33,34,36,39,54,70,78,110,116].some(i=>row.image.endsWith('/shots-'+i+'.webp'));
          const count=dense?Math.ceil(60*duration):18;
          for(let frame=0;frame<=count;frame++) {
            animate(frame*duration/count);
            metrics.poses++;
            for(const {joint,start,offset,first,last} of sleeves) {
              const top=bones[joint],lower=bones[joint+1];
              t.set(0,-1,0).applyQuaternion(top.quaternion);
              u.set(0,-1,0).applyQuaternion(lower.quaternion);
              metrics.deepest=Math.max(metrics.deepest,t.angleTo(u)*180/Math.PI);
              t.add(u).normalize();
              // At full flexion all sleeve rows outside the central hinge
              // should stay on their own side of the angle bisector.
              let crossed=false;
              for(let k=0;k<12;k++)for(let j=0;j<12;j++) {
                const i=(k<4?start:offset)+(Array.isArray(cuts[k])?cuts[k][j]:cuts[k]+j);
                const bone=bones[skinIndex.getX(i)],point=pos[k][j];
                point.fromBufferAttribute(p,i).multiply(bone.scale).applyQuaternion(bone.quaternion)
                  .add(bone.position).sub(lower.position);
                norm[k][j].fromBufferAttribute(n,i).divide(bone.scale).applyQuaternion(bone.quaternion).normalize();
                if(k!==4) {
                  const side=Math.sign(k-4);
                  metrics.clearance=Math.min(metrics.clearance,side*t.dot(point));
                  v.fromBufferAttribute(r,i).multiply(bone.scale).applyQuaternion(bone.quaternion)
                    .add(bone.position).sub(lower.position);
                  if(side*t.dot(v)<0)crossed=true;
                }
                if(reading) {
                  v.addVectors(point,lower.position);
                  if(Math.abs(v.x)<=.194 && v.z>.4015 && v.z<.6685)metrics.book=Math.min(metrics.book,v.y-.80565);
                }
                if(k===11) {
                  const edge=offset+168+j;
                  metrics.oldCuff=Math.max(metrics.oldCuff,a.fromBufferAttribute(r,i).distanceTo(b.fromBufferAttribute(r,edge)));
                  metrics.cuff=Math.max(metrics.cuff,a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,edge)));
                }
                if(!frame)first[k][j].copy(point);
                if(frame && dense)metrics.step=Math.max(metrics.step,last[k][j].distanceTo(point));
                if(frame===count)metrics.loop=Math.max(metrics.loop,first[k][j].distanceTo(point));
                last[k][j].copy(point);
              }
              if(crossed)metrics.oldCrossed++;
              for(let k=0;k<11;k++)for(let j=0;j<12;j++) {
                const d=(j+1)%12,P=pos[k][j],Q=pos[k][d],R=pos[k+1][j],S=pos[k+1][d];
                if(reading && k>=4)check(clear(P,R,S,lower.position) && clear(P,S,Q,lower.position),
                  'Sleeve through desk or page at '+[frame,joint,k,j].join(','));
                const front=v.crossVectors(a.subVectors(R,P),b.subVectors(S,P)).normalize().dot(norm[k][j]);
                const back=v.crossVectors(a.subVectors(Q,S),b.subVectors(P,S)).normalize().dot(norm[k+1][d]);
                metrics.minFacing=Math.min(metrics.minFacing,front,back);
                if(k>0 && k<8)metrics.crease=Math.min(metrics.crease,t.dot(a.subVectors(R,P)));
              }
            }
          }
          check(metrics.minFacing>.35 && metrics.clearance>.001 && metrics.crease>.002 &&
            metrics.cuff<.000001 && metrics.loop<.00001 && metrics.step<.025,JSON.stringify(metrics));
        }finally{dispose(root)}
      }
      if(staff.length!==125 || metrics.panels!==170 || !metrics.oldCrossed || metrics.oldCuff<.004 ||
        metrics.deepest<140 || metrics.book<0 || metrics.book>.001)throw Error(JSON.stringify(metrics));
      return metrics;
    }"""))
    browser.close()
