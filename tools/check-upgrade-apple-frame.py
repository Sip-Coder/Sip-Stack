"""Check the rendered apple silhouette against each camera's clip rectangle."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()


def instrument(route):
    response = route.fetch()
    text = response.text()
    marker = 'const renderer = new T.WebGLRenderer'
    assert text.count(marker) == 1
    route.fulfill(response=response, body=text.replace(marker, 'const renderer = window.meter = new T.WebGLRenderer'))


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.route('**/upgrades/studio.js*', lambda route: route.fulfill(body='', content_type='text/javascript'))
    page.route('**/upgrades/stage.js*', instrument)
    page.goto(args.url.rstrip('/') + '/upgrades/')
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {createStage}=await import('../upgrades/stage.js');
      const host=document.querySelector('#stage');
      host.parentNode.style.cssText='width:660px;height:370px;position:fixed;inset:0;z-index:50';
      const studio=createStage(host,()=>{});
      const draw=meter.render.bind(meter), v=new T.Vector3();
      let peak=0, poses=0;
      meter.render=(scene,camera)=>{
        draw(scene,camera);
        let apple;
        scene.traverseVisible(n=>{if(n.name==='Apple peel')apple=n});
        if(!apple)return;
        const p=apple.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(apple.matrixWorld).project(camera);
          peak=Math.max(peak,Math.abs(v.x),Math.abs(v.y));
        }
        poses++;
      };
      const paint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      for(const tab of ['Uni','Sip Academy']){
        const row=cast.find(r=>r.tab===tab&&r.image.endsWith('uni-6.webp'));
        await studio.load(row,'hands');
        for(const mode of ['split','original','upgrade','split']){
          studio.configure({mode});
          for(const angle of ['quarter','left','front','above','right','below','back']){
            for(let j=0;j<12;j++)studio.command('advance');
            studio.command('angle:'+angle);
            await paint();
          }
        }
      }
      if(poses<42||!(peak<.96))throw Error(JSON.stringify({poses,peak}));
      return {poses,peak};
    }"""))
    browser.close()
