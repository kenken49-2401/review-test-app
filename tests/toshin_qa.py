"""Pass a local app URL as the argument. Uses a fresh browser context."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
sections = json.loads((root / 'chemistry-toshin-qa.json').read_text())['sections']
questions = [q for s in sections for q in s['questions']]
assert len({s['id'] for s in sections}) == len(sections)
assert len({q['id'] for q in questions}) == len({q['prompt'] for q in questions}) == len(questions)
assert all(q['difficulty'] in [1, 2, 3] and q['sampleAnswer'] and q['explanation'] for q in questions)
assert all(s['collection'] == '東進 一問一答' and s['questions'] for s in sections)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    for width, theme in [(360, 'dark'), (1280, 'light')]:
        p = browser.new_page(viewport=dict(width=width, height=800), color_scheme=theme)
        p.set_default_timeout(8000)
        errors = []
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('chemistry')
        p.locator('.practice-scope > summary').click()
        p.get_by_role('button', name='選択をクリア').click()
        p.locator('.scope-head').filter(has_text='東進 一問一答').locator('input').check()
        for value in [0, 1, 2, 3]:
            p.locator('#chemistry-level').select_option(str(value))
            qs = [q for q in questions if not value or q['difficulty'] == value]
            expect(p.locator('.practice-target strong')).to_have_text(f'{len(qs)}問')
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.get_by_role('button', name='練習を始める').click()
        expect(p.locator('.prompt')).to_have_text(qs[0]['prompt'])
        expect(p.locator('.difficulty')).to_have_text('★3')
        p.locator('.exam-fields input').fill('テスト')
        p.locator('.exam-fields input').press('Enter')
        expect(p.locator('.sample-answer')).to_have_text(qs[0]['sampleAnswer'])
        expect(p.locator('.explanation').first).to_contain_text(qs[0]['explanation'])
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.get_by_role('button', name='不正解として記録', exact=True).click()
        expect(p.locator('.feedback')).to_have_attribute('data-result', 'wrong')
        p.get_by_role('button', name='次の問題').click()
        p.get_by_role('button', name='解答を表示').click()
        p.get_by_role('button', name='正解として記録', exact=True).click()
        expect(p.locator('.feedback')).to_have_attribute('data-result', 'correct')
        assert not errors, errors
        print('PASS', width, theme, len(questions), 'questions, level filter, explanation and self grading', flush=True)
        p.close()
    browser.close()
