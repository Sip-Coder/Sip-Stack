"""Check rigid knuckles and moving garment contact in both Heroes playback modes."""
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
    print(page.evaluate("""async ()=>{
          const T=await import('three')
          const {loadAvatar}=await import('../characters/avatar-builder.js')
          const {createActor}=await import('../characters/rig.js')
          const {createController,FIXED_DT:dt}=await import('../characters/motion.js')
          const {setModelDetail}=await import('../characters/model-tier.js')
          const {heroStudy}=await import('../upgrades/hero.js')
          const {fitHumminAnatomy}=await import('../upgrades/hero-anatomy.js')
          const name='hummin'
          const rig=createActor(name,1.85)
          const build=await loadAvatar(name,'high')
          rig.studio=true
          const pose=build(rig)
          setModelDetail(rig.root,'high')
          fitHumminAnatomy(rig)
          const ctrl=createController(rig)
          await rig.loadSecondary()
          const enhance=heroStudy(rig)
          const input={x:0,z:0,emote:false,run:false,roll:false,jump:false}
          function step(f,sequence){
           input.run=sequence&&f>=210&&f<360
           input.z=+(sequence&&f<360)
           input.jump=sequence&&f===390
           input.roll=sequence&&f===506
           input.emote=f===(sequence?635:5)
           const frame=ctrl.step(dt,input)
           enhance(frame,f*dt)
           pose(frame)
           ctrl.finishPose()
           rig.root.updateWorldMatrix(true,true)
           return frame
          }

          // Verify the axial envelope before treating the stem as a cylinder.
          function checkGrip(){
            const api=rig.root.userData.humminHands;
            api.setPose('glass');
            rig.root.updateMatrixWorld(true);
            const hand=rig.root.getObjectByName('Hummin robot hand R');
            const glass=hand.getObjectByName('Hummin review wine glass');
            const inv=glass.matrixWorld.clone().invert(), zero=new T.Vector3();
            const tri=new T.Triangle(), point=new T.Vector3();
            let min=Infinity, extent=0;
            for(const child of hand.children){
              if(child===glass)continue;
              let gap=Infinity;
              child.traverse(o=>{
                if(!o.isMesh)return;
                const m=inv.clone().multiply(o.matrixWorld);
                const g=o.geometry, index=g.index, pos=g.attributes.position;
                for(let i=0;i<(index?.count??pos.count);){
                  for(const v of [tri.a,tri.b,tri.c]){
                    v.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(m);
                    extent=Math.max(extent,Math.abs(v.y)/rig.height);
                    v.y=0;i++;
                  }
                  if(tri.getArea()>1e-16)gap=Math.min(gap,tri.closestPointToPoint(zero,point).length()/rig.height-.003);
                }
              });
              min=Math.min(min,gap);
            }
            api.setPose('curl');
            if(!(extent<.056 && min>=0 && min<.002))throw Error(JSON.stringify({extent,min}));
            return {extent,min};
          }
          const grip=checkGrip();
          const surfaces=rig.garments.surfaces;
          const bib=surfaces.bib[0].parent;
          const glove=[]; rig.root.getObjectByName('humminHandMountR').traverseVisible(o=>{if(o.isMesh)glove.push(o)});
          const read=(m)=>m.geometry.attributes.position;
          const worn=[];
          bib.traverse(n=>{if(n.isMesh&&n.visible) worn.push(n)});
          for(const id of ['strapR','chassis','scarf'])worn.push(...surfaces[id]);
          const v=new T.Vector3(), mat=new T.Matrix4(),inv=new T.Matrix4();
          // Compare the inward face of the glove with the outermost stitched
          // surface at 3 samples per rig millimetre along each chest axis.
          const N=650,scale=3000;
          const cloth=new Float32Array(N*N),which=new Int16Array(N*N),bare=new Float32Array(N*N);
          function raster(list,depth,front) {
            depth.fill(front?-1:1);
            for(const [piece,m] of list.entries()){
              if(!m.visible)continue;
              const pos=read(m),ids=m.geometry.index,verts=new Float32Array(pos.count*3);
              mat.multiplyMatrices(inv,m.matrixWorld);
              for(let k=0;k<pos.count;k++){
                v.fromBufferAttribute(pos,k).applyMatrix4(mat);
                verts[3*k]=scale*(v.x+.13);
                verts[3*k+1]=scale*(v.y+.079);
                verts[3*k+2]=v.z;
              }
              for(let j=0;j<(ids?.count??pos.count);j+=3) {
                const a=3*(ids?.getX(j)??j),b=3*(ids?.getX(j+1)??j+1),c=3*(ids?.getX(j+2)??j+2);
                const x=verts[a],y=verts[a+1],ux=verts[b]-x,uy=verts[b+1]-y,vx=verts[c]-x,vy=verts[c+1]-y;
                const det=ux*vy-vx*uy;
                if(Math.abs(det)<.000001)continue;
                const x0=Math.max(0,Math.ceil(x+Math.min(0,ux,vx))), x1=Math.min(N-1,Math.floor(x+Math.max(0,ux,vx)));
                const y0=Math.max(0,Math.ceil(y+Math.min(0,uy,vy))), y1=Math.min(N-1,Math.floor(y+Math.max(0,uy,vy)));
                for(let i=x0;i<=x1;i++)for(let k=y0;k<=y1;k++){
                  const u=((i-x)*vy-(k-y)*vx)/det, t=((k-y)*ux-(i-x)*uy)/det;
                  if(u<0||t<0||u+t>1)continue;
                  const z=verts[a+2]*(1-u-t)+verts[b+2]*u+verts[c+2]*t,l=i+k*N;
                  if(front ? z>depth[l] : z<depth[l]) {
                    depth[l]=z;if(front)which[l]=piece;
                  }
                }
              }
            }
          }
          function scan(){
            inv.copy(rig.chest.matrixWorld).invert();
            raster(worn,cloth,true);raster(glove,bare,false);
            let min=1,i=-1,overlap=0;
            for(let k=0;k<N*N;k++) {
              const d=bare[k]-cloth[k];
              if(d<min){min=d;i=k}
              if(d<0)overlap++;
            }
            if(overlap)throw Error(worn[which[i]].name+' contact '+min*1000+' mm');
            return min*1000;
          }

          const plates=[];
          const first=new T.Vector3(),end=new T.Vector3();
          for(const side of ['handL','handR']){
            const ids=new Set();
            for(const mesh of surfaces[side])for(const item of mesh.userData.digits||[]){
              const {offset:a,count,finger,joint}=item,b=a+Math.floor(count*.51);
              const attr=read(mesh);
              first.fromBufferAttribute(attr,a);
              end.fromBufferAttribute(attr,b);
              ids.add(2*finger+joint);
              plates.push({attr,a,b,length:first.distanceTo(end),side,finger,joint,origin:first.clone()});
            }
            if(ids.size!==10)throw Error('missing hinge '+side);
          }
          function check(sequence){
            ctrl.reset(0,0);
            const travel=[0,0,0,0,0];
            let handGap=0,mountGap=0,samples=0;
            let min=Infinity,max=0,contact=0,drift=0,compression=0;
            const badge=bib.getObjectByName('Embroidered grape bib');
            const start=badge.position.z;
            for(let f=0;f<(sequence?810:150);f++){
              const frame=step(f,sequence);
              if(frame.emote<0)continue;
              const socket=rig.humminWristR;
              const wrist=socket.getWorldPosition(new T.Vector3());
              const hand=rig.handR.getWorldPosition(new T.Vector3());
              const mount=rig.root.getObjectByName('humminHandMountR').getWorldPosition(new T.Vector3());
              handGap=Math.max(handGap,wrist.distanceTo(hand));
              mountGap=Math.max(mountGap,wrist.distanceTo(mount));
              samples++;
              for(const part of plates){
                const {attr,a,b,origin,side,finger,joint,length}=part;
                first.fromBufferAttribute(attr,a);
                end.fromBufferAttribute(attr,b);
                drift=Math.max(drift,Math.abs(first.distanceTo(end)-length));
                if(side==='handL'&&joint===1)
                  travel[finger]=Math.max(travel[finger],first.distanceTo(origin)*1000);
              }
              if(frame.emote>.35&&frame.emote<.82){
                const distance=scan();
                min=Math.min(min,distance);
                if(frame.emote>=.43&&frame.emote<=.69){
                  contact++;
                  max=Math.max(max,distance);
                }
                compression=Math.max(compression,(start-badge.position.z)*1000);
              }
            }
            if(!(samples>=125 && handGap<1e-7 && mountGap<1e-7))
              throw Error('detached wrist '+JSON.stringify({sequence,samples,handGap,mountGap}));
            if(contact<30||min<0||max>1.25||compression<1||badge.position.z!==start)
              throw Error('bow '+JSON.stringify({sequence,min,max,contact,compression}));
            if(Math.min(...travel)<2||drift>1e-6)throw Error('hinges '+JSON.stringify({travel,drift}));
            return {sequence,samples,handGap,mountGap,min,max,contact,compression,travel,drift};
          }
          return [grip,check(false),check(true)];
        }"""))
    browser.close()
