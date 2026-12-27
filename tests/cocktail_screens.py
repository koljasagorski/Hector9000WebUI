"""Visual snapshots of the WebUI simulator. Never connect to a real machine."""
from playwright.sync_api import sync_playwright


def photo(page, name):
    page.screenshot(path="screens/" + name + ".png")


def order(page, mode):
    page.goto("http://127.0.0.1:8765/Main.html?testing=" + mode)
    page.evaluate("""() => {
        if (!testing) throw Error("Simulator required");
        GUEST.tapMs = 0;
        simulateTick = 500;
        guestAnswer(true);
        guestAnswer(true);
        openDrinkModal(document.querySelector('.button[d_name="Tequila Sunrise"]'));
    }""")
    page.wait_for_function("document.querySelectorAll('#taste meter').length === 5")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1400)
    if mode == "blue":
        photo(page, "Hector-Geschmacksprofil")
    page.locator("#DM_zubereiten").click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1024, "height": 600}, locale="de-DE")
    page.on("pageerror", lambda e: print(e))
    order(page, "blue")
    page.wait_for_function("live && live.phase === 'pour' && live.step === 3 && live.items[2].got === 9")
    page.wait_for_timeout(375)
    photo(page, "Hector-Ausschank")
    page.locator("#bluescreen").wait_for(state="visible")
    page.wait_for_timeout(2150)
    photo(page, "Hector-Bluescreen")
    order(page, "")
    page.wait_for_function("live && live.state === 'done'")
    page.wait_for_timeout(800)
    photo(page, "Hector-Glas")
    browser.close()
