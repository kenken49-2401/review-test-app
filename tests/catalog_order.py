"""Run against a served checkout or deployed Pages: python tests/catalog_order.py URL."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = sys.argv[1].split("#")[0]

def textbook_titles(subject):
    bank = json.loads((ROOT / f"{subject}.json").read_text())
    return [s["title"].split("｜", 1)[-1].strip() for s in bank["sections"] if s.get("collection") == "教科書"]

def labels(page, selector):
    return page.locator(selector).evaluate_all("(nodes) => nodes.map(node => node.firstChild.textContent.trim())")

groups = ".section-group"
tree = ".practice-scope > .scope-list > .scope-group"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
    for viewport in ({"width":390,"height":844}, {"width":1440,"height":900}):
        p = browser.new_page(viewport=viewport)
        errors = []
        p.on("pageerror", lambda error: errors.append(str(error)))
        p.goto(URL + "#home")
        p.wait_for_selector("#subject-select")
        for subject in ("politics-economics","public-studies","english","chemistry","physics","mathematics"):
            p.locator("#subject-select").select_option(subject)
            home = labels(p, f"{groups} > summary")
            scope = labels(p, f"{tree} > .scope-head label span")
            assert home and home == scope, (subject, home, scope)
            if subject in ("politics-economics","public-studies"):
                assert home[0] == "教科書"
                assert "集中講義　一問一答" in home and not any("写真教材" in name for name in home)
                first = p.locator(groups).first
                expected = textbook_titles(subject)
                assert first.locator(".section-title strong").all_text_contents() == expected
                assert p.locator(tree).first.locator("li:not(.scope-group) label span").all_text_contents() == expected
                first.locator("summary").first.click()
                chapter = first.locator(".section-topic").first
                chapter.locator("summary").click()
                assert chapter.get_by_role("button", name=expected[0], exact=False).is_visible()
                p.locator(".practice-scope > summary").click()
                p.locator(tree).first.locator(".scope-chevron").first.click()
                p.locator(tree).first.locator(".scope-chevron").nth(1).click()
                p.get_by_role("button", name="選択をクリア").click()
                p.locator(tree).first.locator("li:not(.scope-group) input").first.check()
                assert p.get_by_role("button", name="練習を始める").is_enabled()
                p.locator("#nav-stats").click()
                p.wait_for_selector(".stats-list")
                assert p.locator(".stats-list h2").all_text_contents()[:len(expected)] == expected
                p.locator("#nav-home").click()
                p.wait_for_selector(".section-group")
            if subject in ("politics-economics","physics"):
                # Find the combined collection by its direct heading, not the leaf titles.
                index = home.index("センター試験")
                assert labels(p.locator(groups).nth(index), ".section-topic > summary") == ["本試験","追・再試験"]
            if subject == "chemistry":
                assert labels(p.locator(groups).first, ".section-topic > summary")[:3] == ["理論","無機","有機"]
            if subject == "mathematics":
                assert home[:2] == ["共通テスト 数学Ⅰ・A","共通テスト 数学Ⅱ・B・C"]
        assert not errors, errors
        assert p.locator("script[type=module][src^='./app.js?v=']").count() == 1
        p.close()
    browser.close()
print("PASS: six subjects; identical heading order; printed-page order, selection and stats on mobile and desktop")
