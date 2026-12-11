"""Run against a local checkout: python tests/catalog_progress.py http://127.0.0.1:8000/."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = sys.argv[1]
STORAGE_KEY = "review-test-app:history:v1"
bank = json.loads((ROOT / "politics-economics.json").read_text())
sections = [s for s in bank["sections"] if s.get("collection") == "教科書"]
chapter = [s for s in sections if s["title"].startswith("民主政治とはなにか？｜")]
first, second = chapter[:2]
repeated, wrong, later_wrong = first["questions"][:3]
first["questions"].append(repeated)
second["questions"].append(repeated)
history = {
    repeated["id"]: {"attempts": 8, "correct": 8, "lastCorrect": True},
    wrong["id"]: {"attempts": 3, "correct": 0, "lastCorrect": False},
    later_wrong["id"]: {"attempts": 2, "correct": 1, "lastCorrect": False},
}


def verify_progress(locator, items):
    ids = {q["id"] for section in items for q in section["questions"]}
    correct = sum(history.get(q, {}).get("correct", 0) > 0 for q in ids)
    expect(locator).to_have_text(f"正解済み {correct} / {len(ids)} 問")
    bar = locator.get_by_role("progressbar")
    expect(bar).to_have_attribute("max", str(len(ids)))
    expect(bar).to_have_attribute("value", str(correct))
    assert bar.evaluate("(bar) => bar.clientWidth > 0 && bar.clientHeight === 4")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"]
    )
    for width in (360, 1440):
        for scheme in ("light", "dark"):
            page = browser.new_page(viewport={"width": width, "height": 900}, color_scheme=scheme)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            payload = json.dumps(json.dumps(history))
            page.add_init_script(f'localStorage.setItem("{STORAGE_KEY}", {payload});')
            page.route("**/politics-economics.json?*", lambda route: route.fulfill(json=bank))
            page.goto(URL)
            page.locator("#subject-select").select_option("politics-economics")

            textbook = page.locator(".section-group").filter(has=page.locator("summary", has_text="教科書")).first
            head = textbook.locator(":scope > summary")
            head.click()
            topic = textbook.locator(".section-topic").filter(has_text="民主政治とはなにか？")
            topic_head = topic.locator(":scope > summary")
            expect(topic_head).to_contain_text("第1章")
            expect(topic_head.locator(".printed-section-numbers")).to_have_text("4-1・4-2・4-3")
            verify_progress(head.locator(".catalog-progress"), sections)
            verify_progress(topic_head.locator(".catalog-progress"), chapter)
            topic_head.click()
            titles = topic.locator(".section-title strong")
            assert titles.all_text_contents() == [s["title"].split("｜", 1)[1] for s in chapter]
            verify_progress(topic.locator(".section-link").first.locator(".catalog-progress"), [first])
            verify_progress(topic.locator(".section-link").nth(1).locator(".catalog-progress"), [second])

            page.locator(".practice-scope > summary").click()
            tree = page.locator(".practice-scope")
            tree.get_by_role("button", name="教科書を展開", exact=True).click()
            tree.get_by_role("button", name="第1章　民主政治とはなにか？を展開", exact=True).click()
            scope_row = tree.locator(".scope-choice").filter(has_text="4-1 民主政治の歴史と原理")
            verify_progress(scope_row.locator(".catalog-progress"), [first])
            tree.get_by_role("button", name="選択をクリア").click()
            scope_row.locator("input").check()
            page.get_by_label("出題条件").select_option("missed")
            expect(page.get_by_role("button", name="練習を始める")).to_be_enabled()
            verify_progress(topic_head.locator(".catalog-progress"), chapter)
            topic_head.click()
            expect(titles.first).to_be_hidden()
            topic_head.click()
            expect(titles.first).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
            panel_scheme = textbook.evaluate("element => getComputedStyle(element).colorScheme")
            assert panel_scheme == scheme
            assert page.evaluate(f'JSON.parse(localStorage.getItem("{STORAGE_KEY}"))') == history

            page.locator("#subject-select").select_option("public-studies")
            public_book = page.locator(".section-group").first
            expect(public_book.locator(".section-title strong").first).to_have_text("1 人は一人では生きられない")
            expect(public_book.locator(".section-topic").filter(has_text="Seminar")
                   .locator(":scope > summary .printed-section-numbers")).to_have_count(0)
            assert not errors, errors
            page.close()
    browser.close()
print("PASS: unique-question counts, printed numbering, practice filters, light/dark at 360 and 1440 px")
