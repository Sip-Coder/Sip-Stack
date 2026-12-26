#!/usr/bin/env python3
"""Check Songs of the Valley and the independent campus ambience mix.

    CHROME=/usr/bin/chromium python3 tools/check-campus-audio.py

Three-second excerpts accelerate the first nine transitions, including wrap.
All tracks are decoded by real Web Audio. Set AUDIO_FIXTURE=1 to substitute
the first MP3 for missing recordings while working on new tracks.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("campus", Path(__file__).with_name("check-campus.py"))
campus = module_from_spec(spec)
spec.loader.exec_module(campus)

# The shared harness omits the render loop. Advance the actual film camera
# after each seek, and sample the mix at that location on the live audio clock.
campus.PROBE += """
  campusTest.cues = () => {
    state.quest.served=false; audio.refresh();
    window.voices=[];
    audio.pop();
    const pop=voices.length;
    state.quest.served=true; audio.refresh();
    const quest=voices.length-pop;
    state.quest.served=false; audio.refresh();
    const routed=voices.every(bus=>bus.output===fieldBus);
    window.cueBus=voices[0];
    window.voices=null;
    return [pop,quest,routed];
  };
  campusTest.filmFrame = () => {
    if (!state.film) throw Error('Campus film is closed');
    film.frame(performance.now());
    audio.refresh();
  };
"""

PROBE = """
window.heard = [];
window.finishedSongs = 0;
window.clocks = [];
window.shorten = 0;
window.looped = 0;
window.panTargets = new Set();
window.AudioContext = class extends AudioContext {
  constructor() {
    super();
    clocks.push(this);
    if (!navigator.userActivation.isActive) throw Error("no launch gesture");
  }
  async decodeAudioData(data) {
    const decoded = await super.decodeAudioData(data);
    if (window.hold) await new Promise(resolve => window.release = resolve);
    // Keep start(), duration, gain ramps and ended events on one real
    // clock. Truncating start() alone would bypass advance scheduling.
    if (heard.length < shorten) {
      const clip = this.createBuffer(decoded.numberOfChannels, this.sampleRate*3, this.sampleRate);
      for (let i=0;i<clip.numberOfChannels;i++)
        clip.copyToChannel(decoded.getChannelData(i).subarray(0,clip.length),i);
      return clip;
    }
    return decoded;
  }
  createGain() {
    const gain = super.createGain(), connect = gain.connect.bind(gain);
    gain.connect = dest => { gain.output = dest; return connect(dest); };
    return gain;
  }
  createStereoPanner() {
    const pan = super.createStereoPanner(), connect = pan.connect.bind(pan);
    pan.connect = dest => { pan.output = dest; panTargets.add(dest); return connect(dest); };
    return pan;
  }
  createOscillator() {
    const node=super.createOscillator(), connect=node.connect.bind(node);
    node.connect = envelope => {
      // Follow the direct or panned voice to its fader.
      const output=envelope.output;
      const bus=output.pan ? output.output : output;
      if (window.voices) voices.push(bus);
      if (node.frequency.value < 500) {
        window.bassNotes=(window.bassNotes||0)+1;
        window.bassBus=bus;
      }
      return connect(envelope);
    };
    return node;
  }
  createBufferSource() {
    const node = super.createBufferSource(), start = node.start.bind(node);
    const connect = node.connect.bind(node);
    node.connect = dest => { node.output = dest; return connect(dest); };
    node.start = (...args) => {
      if (node.loop) looped++;
      if (!node.buffer.duration) throw Error("empty recording");
      if (node.buffer.duration < 2) return start(...args); // Brief leaf rustles.
      node.addEventListener("ended", () => finishedSongs++);
      window.previousLevel = window.trackLevel;
      window.trackLevel = node.output;
      heard.push({start:args[0]??this.currentTime, duration:node.buffer.duration});
      return start(...args);
    };
    return node;
  }
};
"""


def run(page):
    requests, errors, broken = [], [], set()

    def serve(route):
        path = Path(urlsplit(route.request.url).path)
        if path.suffix == ".mp3":
            requests.append(path.name)
            if path.name in broken:
                return route.fulfill(status=404)
            root = campus.DOCS / "campus"
            if os.getenv("AUDIO_FIXTURE") == "1" and not (root / path.name).exists():
                return route.fulfill(path=root / names[0])
        return campus.serve(route)

    page.route("**/*", serve)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(PROBE)
    page.set_default_timeout(30000)
    find = page.locator
    wait = page.wait_for_function

    def gate():
        if page.url == campus.URL:
            assert page.evaluate("looped===0"), "Unexpected looping audio source"
        page.goto(campus.URL, wait_until="domcontentloaded")
        find("#start:enabled").wait_for()
        assert find("#entry input").evaluate_all("inputs=>inputs.map(i=>i.id)") == ["entry-quiet"]
        assert page.evaluate("!clocks.length && !heard.length")
        assert not requests

    def check_sound(enabled):
        assert find("#master-sound").is_checked() == enabled
        assert find("#sound").get_attribute("aria-pressed") == str(enabled).lower()
        assert page.evaluate("campusTest.state.sound") == enabled
        assert page.evaluate("JSON.parse(localStorage.getItem('sip-equip.uni.v1')).sound") == enabled

    def mix(music, ambient):
        # Follow the real signal paths. During album playback the birds and
        # bells feed a common gain via stereo panners, separate from the song.
        wait("""([song,field]) => {
          const bus = window.fieldBus ||= [...panTargets].find(node =>
            node.gain && Math.abs(node.gain.value - field) < .005);
          return bus && Math.abs(bus.gain.value - field) < .005 &&
            Math.abs(trackLevel.output.gain.value - song) < .005;
        }""", arg=[.31 * music / 100, ambient / 100])
        assert page.evaluate("[campusTest.state.musicVolume, campusTest.state.ambientVolume]") == [music, ambient]
        assert find("#music-volume").input_value() == str(music)
        assert find("#ambient-volume").input_value() == str(ambient)
        assert page.evaluate("looped===0")

    gate()
    names = find("#track option").evaluate_all("options=>options.map(x=>x.dataset.track)")
    assert len(set(names)) == len(names) == 9 and names[0] == "Viaduct-Reel.mp3"
    page.evaluate("shorten=9")
    find("#start").tap()
    wait("heard.length===2")
    assert page.evaluate("finishedSongs===0 && heard[1].start > clocks[0].currentTime")
    assert find("#track").evaluate("e=>e.selectedIndex") == 0
    assert page.evaluate("localStorage.getItem('sip-equip.uni.album.v1')") == "1"
    wait("""() => {
      const a=previousLevel.gain.value, b=trackLevel.gain.value;
      return a>.4 && b>.4 && Math.abs(a*a + b*b - 1)<.01;
    }""")
    wait("heard.length===10 && finishedSongs===9", timeout=45000)
    assert page.evaluate("""heard.slice(1).every(({start},i) => {
        const overlap=heard[i].start + heard[i].duration - start;
        return overlap>.5 && overlap<=1.01;
    })"""), page.evaluate("heard")
    assert find("#track").evaluate("e=>e.selectedIndex") == 0
    assert requests == names + [names[0]], requests
    assert page.evaluate("clocks.length===1 && clocks[0].state==='running'")
    check_sound(True)
    print("Silent gate, gesture launch, nine overlapping songs and album wrap passed", flush=True)

    wait("trackLevel.output.gain.value > .19")
    find("#journal").tap()
    wait("trackLevel.output.gain.value < .105")
    page.keyboard.press("Escape")
    wait("trackLevel.output.gain.value > .19")
    print("Reading volume reduction and restoration passed", flush=True)

    find("#options").tap()
    mix(65, 60)
    find("#ambient-volume").fill("0")
    mix(65, 0)
    assert page.evaluate("campusTest.cues()") == [0, 0, True]
    find("#ambient-volume").fill("28")
    mix(65, 28)
    find("#music-volume").fill("0")
    mix(0, 28)
    find("#music-volume").fill("42")
    mix(42, 28)
    print("Independent ambience and music gains, separate mutes and no loops passed", flush=True)
    find("#resume").tap()
    find("#journal").tap()
    wait("Math.abs(fieldBus.gain.value - .28 * .48) < .005")
    assert page.evaluate("campusTest.cues()") == [4, 12, True]
    page.keyboard.press("Escape")
    find("#options").tap()
    mix(42, 28)
    print("Arrival and quest sounds follow the ambience slider and reading level", flush=True)
    # A slow download or decode must leave the current recording audible.
    page.evaluate("window.hold=true")
    find("#next-track").tap()
    wait("typeof window.release==='function'")
    now = page.evaluate("clocks[0].currentTime")
    wait("t=>clocks[0].currentTime>t+.35", arg=now)
    assert page.evaluate("heard.length===10 && finishedSongs===9 && trackLevel.gain.value>.99")
    page.evaluate("window.hold=false; window.release(); delete window.release")
    wait("heard.length===11")
    wait("previousLevel.gain.value>.3 && trackLevel.gain.value>.3")
    assert requests[-1] == names[1]
    broken.add(names[5])
    find("#track").select_option(index=5)
    wait("heard.length===12")
    assert requests[-2:] == names[5:7]
    assert find("#track").evaluate("e=>e.selectedIndex") == 6
    assert find("#track-number").inner_text() == "7 / 9"
    broken.clear()
    print("Continuous playback during decode, Next, direct selection and missing song passed", flush=True)

    n = len(requests)
    find("#quiet").check()
    wait("""trackLevel.output.gain.value < .001 && cueBus.gain.value < .001 &&
         Math.abs(fieldBus.gain.value - .28 * .35) < .005""")
    check_sound(True)
    assert page.evaluate("campusTest.cues()") == [0, 0, True]
    assert len(requests) == n and find("#track").evaluate("e=>e.selectedIndex") == 6
    find("#quiet").uncheck()
    wait("heard.length===13")
    assert requests[n:] == [names[6]]
    mix(42, 28)
    print("Quiet mode holds the song choice, skips cues and softens ambience", flush=True)

    requests.clear()
    gate()
    find("#resume-walk").tap()
    wait("heard.length===1")
    check_sound(True)
    assert requests == [names[7]]
    page.evaluate("clocks[0].suspend()")
    find("#options").tap()
    wait("clocks[0].state==='running'")
    mix(42, 28)
    print("Music and ambience levels restored after reload and Resume", flush=True)

    def shot(seconds, title, music, ambient):
        find("#seek").fill(str(seconds))
        page.evaluate("campusTest.filmFrame()")
        assert find("#shot").inner_text() == title
        now = page.evaluate("clocks[0].currentTime")
        wait("t => clocks[0].currentTime > t + .2", arg=now)
        assert page.evaluate("clocks.length===1 && heard.length===1 && !finishedSongs")
        assert requests == [names[7]]
        mix(music, ambient)

    find("#resume").tap()
    find("#cinema").tap()
    shot(15, "A bend in the river", 42, 28)
    shot(21, "Headwaters", 42, 28)
    find("#options").tap()
    assert find("#walk-settings").is_hidden() and find("#resume").inner_text() == "Back to film"
    page.evaluate("campusTest.filmFrame()")
    find("#music-volume").fill("35")
    mix(35, 28)
    find("#ambient-volume").fill("17")
    mix(35, 17)
    find("#resume").tap()
    page.evaluate("campusTest.filmFrame()")
    assert find("#film").is_visible() and find("#seek").input_value() == "21"
    shot(33, "Headwaters crossing", 35, 17)
    shot(123, "The valley at dusk", 35, 17)
    find("#end-film").tap()
    assert not page.evaluate("campusTest.state.film")
    find("#options").tap()
    assert find("#walk-settings").is_visible() and find("#resume").inner_text() == "Resume walk"
    mix(35, 17)
    assert page.evaluate("heard.length===1 && !finishedSongs")
    print("Film seeks, continuous song, independent film levels and return to walk passed", flush=True)

    page.evaluate("window.hold=true")
    find("#next-track").tap()
    wait("typeof window.release==='function'")
    find("#resume").tap()
    find("#cinema").tap()
    find("#sound").tap()
    wait("clocks[0].state==='closed'")
    check_sound(False)
    page.evaluate("window.release()")
    assert page.evaluate("campusTest.state.film && heard.length===1 && campusTest.state.music==='highland'")
    find("#end-film").tap()
    print("Saved album position, mobile resume and film mute during decode passed", flush=True)

    requests.clear()
    gate()
    find("#resume-walk").tap()
    find("#entry").wait_for(state="detached")
    assert page.evaluate("!clocks.length") and not requests
    check_sound(False)
    broken.update(names)
    find("#options").tap()
    find("#master-sound").tap()
    wait("campusTest.state.music==='piano'")
    check_sound(True)
    assert len(requests) == len(set(requests)) == 9
    assert page.evaluate("!heard.length")
    assert find("#album").is_hidden()
    find("#music").select_option("ambience")
    assert find("#music-volume").is_disabled()
    assert find("#ambient-volume").is_enabled()
    assert page.evaluate("looped===0")
    assert not errors, errors
    print("Muted Resume, bounded failures, piano fallback and ambience passed", flush=True)

    find("#master-sound").tap()
    wait("clocks[0].state==='closed'")
    check_sound(False)
    requests.clear()
    gate()
    find("#start").tap()
    find("#start-over").tap()
    find("#entry").wait_for(state="detached")
    check_sound(False)
    assert page.evaluate("!clocks.length") and not requests
    find("#sound").tap()
    wait("clocks.length===1 && clocks[0].state==='running'")
    check_sound(True)
    assert not errors, errors
    print("Settings mute survived a new walk and the speaker restored sound", flush=True)

    find("#options").tap()
    find("#music").select_option("piano")
    find("#resume").tap()
    find("#cinema").tap()
    find("#seek").fill("123")
    page.evaluate("campusTest.filmFrame()")
    wait("window.bassBus && bassBus.gain.value > .1")
    notes = page.evaluate("bassNotes")
    find("#seek").fill("15")
    page.evaluate("campusTest.filmFrame()")
    wait("n=>bassNotes>n", arg=notes)
    find("#end-film").tap()
    find("#options").tap()
    find("#quiet").check()
    wait("bassBus.gain.value < .001")
    check_sound(True)
    assert page.evaluate("campusTest.state.music==='piano'")
    assert not errors, errors
    print("Piano resumes after seeking back from the finale and fades in quiet mode", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas",
                  "--disable-dev-shm-usage", "--autoplay-policy=user-gesture-required"])
        try:
            run(browser.new_page(has_touch=True, is_mobile=True,
                                 viewport={"width": 384, "height": 854}))
        finally:
            browser.close()
