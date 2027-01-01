"""Render paused Hero portraits again and replay Hummin's visor on the same rig."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 391, 'height': 312}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const {createStage} = await import('../upgrades/stage.js');
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;inset:0;background:#314951';
      document.body.replaceChildren(host);
      const stage = createStage(host, state => { window.paused = !state.playing; });
      // People lighting deliberately uses a single pass. An extra contact
      // draw could hide a transform that is only applied after the first.
      stage.configure({mode:'upgrade',light:'gallery'});
      window.portrait = async (id) => {
        stage.configure({speed:1});
        await stage.load(cast[id]);
        stage.command('portrait');
        stage.command('step');
      };
      window.redraw = () => stage.configure({speed:0.5});
      window.advance = () => {
        for (let k=0; k<12; k++) stage.command('step');
      };
      window.settle = async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        if (!window.paused) throw Error('The portrait should be paused');
      };
      window.cleanup = () => stage.destroy();
    }""")

    def capture(action):
        page.evaluate(action)
        page.evaluate('settle()')
        return page.screenshot()

    for i, name in enumerate(['Sippy', 'Roma', 'Hummin']):
        first = capture(f'portrait({i})')
        second = capture('redraw()')
        assert first == second, f'{name} changed on a paused redraw'
        assert capture('advance()') != first, f'{name} did not move when stepped'
        print(name, 'paused portrait matched and frame step moved', flush=True)
    page.evaluate('cleanup()')

    # Compare the authored visor expression and the animated head over
    # two replays, including all three blinks in twelve seconds.
    page.emulate_media(reduced_motion='no-preference')
    print(page.evaluate("""async () => {
      const {loadAvatar} = await import('../characters/avatar-builder.js');
      const {createActor} = await import('../characters/rig.js');
      const {createController, FIXED_DT:dt} = await import('../characters/motion.js');
      const {setModelDetail} = await import('../characters/model-tier.js');
      const {heroStudy} = await import('../upgrades/hero.js');
      const {breath} = await import('../upgrades/hero-life.js');
      // Check rising midpoints of the actual shaped chest signal. Its
      // rate is 13.2 ± 1.9 cycles/minute. Allow one tick of quantisation.
      const cycles = [];
      for (const id of [1,2]) {
        let prev = breath(0,id), last = null, count = 0, min = Infinity, max = 0;
        for (let i=1;i<=1800*60;i++) {
          const value = breath(i/60,id);
          if (!(value>=0 && value<=1)) throw Error('Invalid chest displacement');
          if (prev<.5 && value>=.5) {
            if (last!==null) {
              const period = (i-last)/60;
              min = Math.min(min,period);
              max = Math.max(max,period);
              count++;
            }
            last = i;
          }
          prev = value;
        }
        if (count<330 || min<60/15.1-1/60 || max>60/11.3+1/60)
          throw Error('Breathing interval outside designed range '+id);
        cycles.push({id,count,min,max});
      }
      const rig = createActor('hummin',1.85);
      const build = await loadAvatar('hummin','high');
      rig.studio = true;
      const pose = build(rig);
      setModelDetail(rig.root,'high');
      const ctrl = createController(rig);
      await rig.loadSecondary();
      const enhance = heroStudy(rig);
      const input = {x:0,z:0,emote:false,run:false,roll:false,jump:false};
      const screen={uniforms:{},vertexShader:'',fragmentShader:''};
      rig.head.traverse(n=>{
        if(n.material?.userData.blueprintId==='visor')n.material.onBeforeCompile(screen);
      });
      const {expression}=screen.uniforms;
      if(!expression||screen.uniforms.visorGaze) throw Error('Expected the authored visor');
      function idle() {
        ctrl.reset(0,0);
        const trace = [];
        for (let i=0;i<720;i++) {
          const frame = ctrl.step(dt,input);
          enhance(frame,i*dt);
          pose(frame);
          ctrl.finishPose();
          trace.push([expression.value.x,rig.head.rotation.y,rig.head.rotation.x]);
        }
        return trace;
      }
      const a = idle(), b = idle();
      let peak = 0;
      for (let i=0;i<a.length;i++) for (let j=0;j<a[i].length;j++)
        peak = Math.max(peak,Math.abs(a[i][j]-b[i][j]));
      if (!(peak<1e-6) || !a.some(v=>v[0]>.95) || !a.some(v=>v[0]<.1))
        throw Error('Hummin visor replay, maximum difference '+peak);
      return {samples:a.length,peak,cycles};
    }"""))
    assert not errors, errors
    browser.close()
