"""Play the chef's entire casebook using the real route planner and controls."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

valley = runpy.run_path(str(Path(__file__).with_name("check-valley.py")))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", valley["serve"])
    page.goto(valley["URL"],wait_until="domcontentloaded")
    page.locator("#start").tap(timeout=60000)
    page.locator("#entry").wait_for(state="detached",timeout=60000)
    page.set_default_timeout(5000)
    page.locator("#vista").tap()
    page.locator("#travel").select_option(value="Stall")
    page.locator("#interact").tap()
    page.locator('#story [data-action=classics]').tap()
    assert page.locator('.case-board button').count()==30
    page.locator('[data-action="case-0"]').tap()
    page.locator('[data-action=source]').tap()
    page.evaluate("valleyTest.arrive()")
    page.get_by_role("button",name="Bourbon",exact=True).tap()
    page.reload(wait_until="domcontentloaded")
    page.locator("#resume-walk").tap(timeout=60000)
    page.locator("#entry").wait_for(state="detached",timeout=60000)
    page.locator("#chef-cases").tap()
    assert "1 / 5" in page.locator(".case-slip small").text_content()
    page.locator('[data-action=classics]').tap()
    for i in range(60):
        print(page.evaluate("""async i=>{
          const recipe=(await import('./classics.js')).cases[i];
          const click=key=>{
            const b=document.querySelector('#story [data-action="'+key+'"]');
            if(!b)throw Error(key+' missing at '+document.querySelector('#story-heading').textContent);
            b.click();
          };
          if(i===30)click('collection-1');
          click('case-'+i);
          for(const item of [...recipe.items.slice(i===0?1:0),['stall',recipe.name]]){
            click('source');
            if(item[0]==='accessories'){
              if(document.querySelector('#shop-plan').hidden)throw Error('Outside shop');
              document.querySelector('#chef-cases').click();
            }else if(!document.querySelector('#story').open)valleyTest.arrive();
            const options=[...document.querySelectorAll('#story [data-action^="sample-"]')];
            if(options.length!==3)throw Error('No samples at '+item[0]+' '+JSON.stringify(valleyTest.read().player));
            options.find(b=>b.innerText!==item[1]).click();
            if(!document.querySelector('#case-feedback').textContent)throw Error('No retry');
            options.find(b=>b.innerText===item[1]).click();
          }
          if(document.querySelector('#story-heading').innerText!==recipe.name)throw Error(recipe.name);
          click('classics');
          return recipe.name;
        }""",i),flush=True)
    page.reload(wait_until="domcontentloaded")
    page.locator("#resume-walk").tap(timeout=60000)
    page.locator("#entry").wait_for(state="detached",timeout=60000)
    page.locator("#journal").tap()
    page.locator('#story [data-action=classics]').tap()
    assert page.locator('.case-board b').all_text_contents()==['✓']*30
    page.locator('[data-action=collection-1]').tap()
    assert page.locator('.case-board b').all_text_contents()==['✓']*30
    assert not errors,errors
    page.keyboard.press("Escape")
    page.locator("#interact").tap()
    page.locator('[data-action=accept]').tap()
    assert page.locator('[data-action=classics]').is_visible()
    print("All 60 recipes restored and original mystery accepted")
    browser.close()
