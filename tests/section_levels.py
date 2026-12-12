"""Run against a local quiz server with an isolated browser profile."""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
sections = json.loads((root / 'chemistry-toshin-qa.json').read_text())['sections']
assert len(sections) == 39 and len({s['chapter'] for s in sections}) == 6
assert len({q['id'] for s in sections for q in s['questions']}) == 847
assert all(not s['title'].startswith('p.') for s in sections)
section = next(s for s in sections if s['title'].endswith('プラスチック'))
assert len({q['sourcePages'] for q in section['questions']}) == 4
for name in ('検出反応', '酵素'):
    part = next(s for s in sections if s['title'].endswith(name))
    assert any(q['sourcePages'] == 'p.392–393' for q in part['questions'])
live = sys.argv[1].startswith('https:')
with sync_playwright() as pw:
    proxy = os.getenv('HTTPS_PROXY') or os.getenv('https_proxy')
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
        args=['--no-sandbox'], proxy={'server': proxy} if live and proxy else None)
    for width, theme, level in [(360, 'dark', 2), (1280, 'light', 3)]:
        page = browser.new_page(viewport=dict(width=width, height=760), color_scheme=theme)
        page.set_default_timeout(30000 if live else 7000)
        page.goto(sys.argv[1], wait_until='domcontentloaded')
        page.locator('#subject-select').select_option('chemistry')
        group = page.locator('.section-group').filter(has_text=section['collection'])
        if not group.evaluate('e=>e.open'):
            group.locator(':scope > summary').click()
        topic = group.locator('.section-topic').filter(has_text=section['title'])
        if not topic.evaluate('e=>e.open'):
            topic.locator('summary').first.click()
        topic.locator('.section-link').filter(has_text='ゴム').click()
        dialog = page.locator('dialog.section-start')
        buttons = dialog.locator('.section-levels button')
        expect(buttons.nth(2)).to_be_disabled()
        page.keyboard.press('Escape')
        topic.locator('.section-link').filter(has_text=section['title']).click()
        expect(dialog.get_by_role('button', name='すべて（48問）')).to_be_enabled()
        expect(buttons.locator('span')).to_have_text(['31問', '16問', '1問'])
        assert dialog.evaluate('d=>d.scrollWidth <= d.clientWidth')
        buttons.nth(level-1).press('Enter')
        selected = [q for q in section['questions'] if q['difficulty'] == level]
        for i, question in enumerate(selected):
            expect(page.locator('.prompt')).to_have_text(question['prompt'])
            expect(page.locator('.difficulty')).to_have_text('★' + str(level))
            expect(page.get_by_text(question['sourcePages'], exact=False).first).to_be_visible()
            if live:
                break
            page.get_by_role('button', name='解答を表示').click()
            page.get_by_role('button', name='正解として記録', exact=True).click()
            page.get_by_role('button', name='次の問題' if i+1 < len(selected) else '結果を見る').click()
        print('PASS', width, theme, level, flush=True)
        page.close()
    browser.close()
