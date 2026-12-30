"""Check the tour beard and moustache bindings against moving skin edges."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='URL of served docs directory')
args = parser.parse_args()

test = """async () => {
  const T=await import('three'),{revision}=await import('../upgrades/revision.js');
  const {dispose}=await import('./models.js'),{hairTier}=await import('../upgrades/hair-fibre.js');
  const cuts={
    astra01:'both',astra03:'both',astra04:'lip',astra07:'jaw',astra09:'jaw',astra10:'both',
    isg04:'both',isg06:'both',isg09:'jaw',isg18:'both',isg22:'lip',
    isg26:'jaw',isg31:'both',isg32:'lip',isg34:'jaw'
  };
  const frames=[.03,.28,.81,1.54,2.05,2.84,3.41,4.38,5.74,6.4,7.36,8.21,9.2,5.74,.03];
  const out={tier:hairTier(),people:0,controls:0,frames:0,roots:0,slip:0,span:0,replay:0,gradient:0};
  // Recover the observed edge from the first rendered frame. The hair
  // generator supplies neither the anchor index nor the weight.
  const v=()=>new T.Vector3(),a=v(),b=v(),c=v(),p=v(),q=v(),root=v();
  const centre=(strip,j,point)=>point.fromBufferAttribute(strip,j)
    .lerp(q.fromBufferAttribute(strip,j+1),.5);
  function edges(geo) {
    const list=new Set(),index=geo.index.array;
    for(let i=0;i<index.length;i+=3)for(let j=0;j<3;j++){
      const x=index[i+j],y=index[i+(j+1)%3],k=Math.min(x,y);
      if(k>=36*94||Math.abs(k%94-47)>=30)continue;
      if(Math.abs(x-y)===1)list.add(k);
      if(Math.abs(x-y)===93)list.add(-(k+93));
    }
    return Array.from(list);
  }
  function closest(skin,edges,j,end){
    let best=Infinity,match;
    for(const key of edges){
      const k=Math.abs(key),next=key<0?k-93:k+1;
      a.fromBufferAttribute(skin,k);
      if(a.distanceToSquared(root)>.0001)continue;
      b.fromBufferAttribute(skin,next).sub(a);
      const u=T.MathUtils.clamp(c.subVectors(root,a).dot(b)/(b.lengthSq()||1),0,1);
      const d=a.addScaledVector(b,u).distanceToSquared(root);
      if(d<best){best=d;match={k,next,u,j,end}}
    }
    if(best>1e-12)throw Error('Unattached root '+j+' at '+1000*Math.sqrt(best)+' mm');
    return match;
  }
  function gradient(colour){
    // Largest average sRGB channel change across adjoining cheek rows.
    const sample=(v,i)=>v.fromBufferAttribute(colour,i).convertLinearToSRGB();
    const from=new T.Color(),to=new T.Color();
    let peak=0;
    for(const side of [-1,1])for(let x=12;x<=20;x++)for(let y=16;y<29;y++){
      const k=94*y+47+side*x;
      sample(from,k);sample(to,k+94);
      const d=Math.abs(from.r-to.r)+Math.abs(from.g-to.g)+Math.abs(from.b-to.b);
      peak=Math.max(peak,255*d/3);
    }
    return peak;
  }
  for(const row of cast){
    const key=row.image.split('tours-')[1]?.slice(0,-5);
    if(!(row.tab==='ISG'||(row.kind==='Human'&&key?.startsWith('astra'))))continue;
    const actor=await revision(row,new AbortController().signal);
    const check=(ok,why)=>{if(!ok)throw Error(key+' '+why)};
    try {
      actor.userData.animate(frames[0]);
      const head=actor.getObjectByName('Estate portrait')||actor;
      const hair=head.getObjectByName('Combed strands');
      if(!cuts[key]){check(!hair,'growth on clean face');out.controls++;continue}
      check(hair?.parent===head,'missing whiskers');
      const {position:skin,color}=head.geometry.attributes;
      const {position:strip,strandRoot,normal}=hair.geometry.attributes;
      const sites=edges(head.geometry),links=[],original=strip.array.slice();
      let lip=0,left=0,right=0;
      for(let j=0;j<strip.count;){
        let end=j;
        while(end+2<strip.count&&strandRoot.getX(end+2)>0)end+=2;
        check(end>j&&strandRoot.getX(end)===1,'invalid taper');
        centre(strip,j,root);
        const link=closest(skin,sites,j,end);
        const x=link.k%94-47+link.u,y=Math.floor(link.k/94);
        if(Math.abs(x)<3.8&&y>=19&&y<=22)lip++;
        if(x>13)right++;
        if(x< -13)left++;
        links.push(link);
        j=end+2;
      }
      check(cuts[key]==='jaw'?lip===0:lip>85,'moustache coverage '+lip);
      check(cuts[key]==='lip'?left+right===0:Math.min(left,right)>35,'jaw coverage');
      check(strip.count<(out.tier==='low'?11500:17000),'strand budget');
      out.roots+=links.length;
      out.people++;
      out.gradient=Math.max(out.gradient,gradient(color));
      for(const t of frames){
        actor.userData.animate(t);
        check(strip.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),'invalid strands');
        for(const {k,next,u,j,end} of links){
          centre(strip,j,root);
          p.fromBufferAttribute(skin,k).lerp(b.fromBufferAttribute(skin,next),u);
          out.slip=Math.max(out.slip,1000*root.distanceTo(p));
          out.span=Math.max(out.span,1000*root.distanceTo(centre(strip,end,p)));
        }
        if(t===frames[0])for(let j=0;j<original.length;j++)
          out.replay=Math.max(out.replay,1000*Math.abs(strip.array[j]-original[j]));
        out.frames++;
      }
    } finally {dispose(actor)}
  }
  return out;
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    for coarse in (False, True):
        page = browser.new_page(reduced_motion='reduce', has_touch=coarse)
        page.add_init_script('Object.defineProperty(navigator,"deviceMemory",{value:8})')
        page.goto(args.url.rstrip('/') + '/people/')
        page.wait_for_selector("article")
        result = page.evaluate(test)
        print(result, flush=True)
        assert result['tier'] == ('low' if coarse else 'high')
        assert result['people'] == 15 and result['controls'] == 31 and result['frames'] == 225
        assert result['slip'] < .002 and result['replay'] < .002
        assert result['span'] < 24 and result['gradient'] < 30
        page.close()
    browser.close()
