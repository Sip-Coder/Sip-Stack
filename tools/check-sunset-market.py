#!/usr/bin/env python3
"""Visit all Terrace Market stalls, follow the milk order and work a restaurant shift.

    CHROME=/usr/bin/chromium python3 -B tools/check-sunset-market.py

Use the same walking and projection probes as the exploration and academy
suites. The academy suite covers all retail destinations including cider.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def load(name):
    spec = spec_from_file_location(name, Path(__file__).with_name(name + ".py"))
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


valley = load("check-campus-explore").valley
academies = load("check-academies")
valley.PROBE += academies.PROBE


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", valley.serve)
    page.set_default_timeout(6000)
    find = page.locator

    def start(button):
        page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
        find(button).tap(timeout=60000)
        find("#entry").wait_for(state="detached", timeout=60000)
        assert not errors, errors

    def walk(*points):
        page.evaluate("points=>tour.followPath(points)", [{"x": x, "z": z} for x, z in points])

    def arrive(stage):
        page.evaluate("id=>academyTest.arrive(id)", stage)
        assert find(f'#walks [data-stage="{stage}"]').is_visible(), stage
        assert not errors, errors

    def seen():
        return page.evaluate("academyTest.savedStudy().seen.milk")

    # The guide must visit every named lesson at a valid position. Test
    # both order quantities so incoming stock and case size matter.
    def shift():
        find("#terrace-plan").tap()
        for group, count in [("restaurant", 16), ("market", 6)]:
            guide = find("#terrace-guide")
            assert guide.locator("[aria-pressed=true]").get_attribute("data-group") == group
            entries = guide.locator("[data-stop] span").evaluate_all(
                "items=>items.map(item=>item.firstChild.textContent)")
            assert len(set(entries)) == len(entries) == count, entries
            guide.locator("[data-start]").tap()
            for title in entries:
                assert find("#specimen-name").inner_text() == title, title
                assert page.evaluate("tour.status().id") == "culture"
                activity = find("#shop-activity")
                if title == "Write a purchase order":
                    for cases in ["1 case", "3 cases"]:
                        if cases == "3 cases":
                            activity.get_by_role("button", name="Try Saturday’s order").tap()
                        activity.get_by_role("button", name=cases, exact=True).tap()
                        assert "Correct" in activity.get_by_role("status").inner_text()
                elif group == "restaurant":
                    activity.locator("button").first.tap()
                    assert activity.get_by_role("status").inner_text().strip(), title
                else:
                    assert activity.locator(".market-options button").count() >= 2
                find("#terrace-next [data-next]").tap()
        assert find("#discovery").is_hidden() and find("#terrace-guide").is_hidden()
        assert len(page.evaluate("academyTest.state.terraceVisits")) == 22
        print("Visited all sixteen shift stations and six market stops", flush=True)

    start("#start")
    find("#vista").tap()
    find("#travel").select_option(value="Terrace Market")
    find("#interact").tap()
    status = page.evaluate("tour.status()")
    assert status["id"] == "culture" and status["player"]["x"] > 10, status

    # Both parts of the building must be connected on foot. Traverse the
    # arcade in both directions and call on the makers at their counters.
    walk((18, 6), (0, 6), (18, 6))
    goods = set()
    stalls = ("Orchard press", "The dairy", "Roast & leaf", "Tea cultures", "Spring & soda", "Guaraná")
    for i, title in enumerate(stalls):
        z = 2.7 - 4 * (i // 2)
        walk((18, z), (19.5 if i % 2 else 16.5, z))
        target = page.evaluate("title=>tour.aim(title)", title)
        if i % 2:
            page.touchscreen.tap(target["x"], target["y"])
        else:
            find("#interact").tap()
        assert find("#specimen-name").inner_text() == title
        tabs = find(".market-options button")
        goods.update(tabs.all_text_contents())
        recommendations = set()
        for tab in tabs.all():
            tab.tap()
            assert tab.get_attribute("aria-pressed") == "true"
            recommendations.add(find(".market-trade > p").first.inner_text())
        assert len(recommendations) == tabs.count() >= 2
        if i < 2:
            tabs.first.tap()
            find(".market-actions button").first.tap()
        page.keyboard.press("Escape")
        walk((18, z))
    products = page.evaluate("async()=>(await import('/campus/products.js')).products")
    for key, info in products.items():
        assert (info["product"] in goods) == (key not in academies.BOTTLE_SHOP), key
    assert {"Berry smoothie", "Milk kefir"} <= goods
    print("Crossed the dining arcade and compared drinks with six vendors", flush=True)

    # A new session should restore the exact room, position and basket.
    before = page.evaluate("tour.status()")
    start("#resume-walk")
    after = page.evaluate("tour.status()")
    assert after["id"] == "culture" and after["player"] == before["player"], (before, after)
    walk((18, 2.7), (19.5, 2.7))
    find("#interact").tap()
    find(".market-actions button").last.tap()
    receipt = find(".market-trade")
    assert receipt.locator("li").count() == 2
    receipt.get_by_role("button", name="Remove one Orange juice").tap()
    assert receipt.locator("li").count() == 1
    receipt.get_by_role("button", name="Check out").tap()
    assert "1 item" in receipt.get_by_role("status").inner_text()
    page.keyboard.press("Escape")
    print("Restored a two-vendor basket, removed one item and checked out", flush=True)

    # A preview goes to this door, but must never give credit for the sale.
    find("#vista").tap()
    find("#travel").select_option(value="Compass Court")
    find("#academies").tap()
    find('#walks [data-academy="milk"]').tap()
    find('#walks [data-stop="trade-retail"]').tap()
    page.evaluate("academyTest.arrive('trade-retail')")
    find("#interact").tap()
    assert find("#walks h2").inner_text() == "Terrace Market"
    find("#walks [data-shop]").tap()
    preview = page.evaluate("tour.status()")
    assert preview["id"] == "culture" and preview["player"]["x"] > 10 and seen() == []

    # Start at the farm, follow the distributor's order to the dairy,
    # browse the stall and resume restaurant service after another reload.
    find("#academies").tap()
    find('#walks [data-academy="milk"]').tap()
    find('#walks [data-run="milk"]').tap()
    route = page.evaluate("academyTest.routes.milk")
    for n, stage in enumerate(route, 1):
        arrive(stage)
        assert seen() == route[:n]
        if stage == "trade-retail":
            assert find("#walks h2").inner_text() == "Market · The dairy"
            page.evaluate("academyTest.checkView()")
            find("#walks [data-shop]").tap()
            find("#interact").tap()
            assert find('.market-options [aria-pressed="true"]').inner_text() == "Whole milk"
            page.keyboard.press("Escape")
            start("#resume-walk")
            assert seen() == route[:n]
            assert find("#directions").get_attribute("aria-label") == "Visit restaurant"
            find("#directions").tap()
        elif stage == "trade-sommelier":
            find("#walks [data-restaurant]").tap()
            assert find("#terrace-guide").is_visible()
            assert page.evaluate("tour.status().id") == "culture"
            find("#terrace-guide [data-dismiss]").tap()
            assert find("#directions").get_attribute("aria-label") == "Finish field check"
            find("#directions").tap()
        else:
            find("#walks [data-next]").tap()
    find('#walks [data-answer="correct"]').tap()
    assert page.evaluate("academyTest.savedStudy().complete") == ["milk"]
    assert not errors, errors
    print("Followed the dairy order through the market, restaurant and field check", flush=True)

    page.keyboard.press("Escape")
    find("#vista").tap()
    find("#travel").select_option(value="Sunset Terrace")
    find("#interact").tap()
    shift()

    # From the last stall, use the shortcuts to the outdoor café, then
    # follow the physical route to the guest at the striped parasol.
    find("#terrace-plan").tap()
    find("#terrace-guide [data-patio]").tap()
    assert not page.evaluate("tour.status().id")
    assert find("#specimen-name").inner_text() == "Nina’s café"
    drinks = find(".patio-list button")
    assert {"Orange juice", "Whole milk", "Espresso", "Black tea", "Kombucha", "Berry smoothie"} <= set(
        drinks.all_text_contents())
    activity = find("#shop-activity")
    activity.get_by_role("button", name="Berry smoothie").tap()
    assert "yogurt" in activity.get_by_role("status").inner_text()
    find(".patio-send").tap()
    assert "Berry smoothie sent to table 4" in activity.get_by_role("status").inner_text()
    page.keyboard.press("Escape")
    page.evaluate("tour.seek('Table 4')")
    page.evaluate("tour.aim('Table 4')")
    find("#interact").tap()
    assert "berry smoothie" in activity.get_by_role("status").inner_text()
    activity.get_by_role("button", name="Pause and verify").tap()
    assert "Correct" in activity.get_by_role("status").inner_text()
    print("Ordered at Nina’s café and checked the guest’s allergy at table 4", flush=True)
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
                                     args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas",
                                           "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True))
        finally:
            browser.close()
