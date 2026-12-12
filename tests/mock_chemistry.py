"""Run on a local server with python tests/mock_chemistry.py URL."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
sections = json.loads((root / 'chemistry-toshin.json').read_text())['sections']
questions = [q for s in sections for q in s['questions']]
existing = json.loads((root / 'chemistry.json').read_text())['sections']
ids = {q['id'] for q in questions}
assert len(ids) == len(questions) == 32
assert ids.isdisjoint(q['id'] for s in existing for q in s['questions'])
assert len({s['id'] for s in sections + existing}) == len({s['id'] for s in existing}) + 8
assert sum(q['kind'] == 'true-false' for q in questions) == 16
for q in questions:
    assert len(set(q['choices'])) == len(q['choices']) in (2, 4)
    assert 0 <= q['answer'] < len(q['choices'])
    assert q['reference']['url'].startswith('https://') and q['explanation']

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    for width, theme in [(360, 'dark'), (1280, 'light')]:
        p = browser.new_page(viewport=dict(width=width, height=800), color_scheme=theme)
        p.set_default_timeout(6000)
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('chemistry')
        p.locator('.practice-scope > summary').click()
        p.get_by_role('button', name='選択をクリア').click()
        p.locator('.scope-head').filter(has_text=sections[0]['collection']).locator('input').check()
        expect(p.locator('.practice-target strong')).to_have_text('32問')
        p.get_by_role('button', name='練習を始める').click()
        first_prompt = p.locator('.prompt').inner_text()
        for i, q in enumerate(questions):
            if q['kind'] == 'true-false' and p.locator('.prompt').inner_text() != q['prompt']:
                alternate = p.evaluate("""async q => {
                    const { prepareInorganic } = await import('./inorganic.mjs?v=1');
                    prepareInorganic(q);
                    return q.practiceVariant;
                }""", q)
                assert alternate and alternate['answer'] != q['answer']
                q = {**q, **alternate}
            expect(p.locator('.prompt')).to_have_text(q['prompt'])
            choices = p.locator('button.choice')
            expect(choices).to_have_count(len(q['choices']))
            wrong = i == 0
            choices.nth((q['answer'] + wrong) % len(q['choices'])).click()
            expect(p.locator('.feedback')).to_have_attribute('data-result', 'wrong' if wrong else 'correct')
            expect(p.locator('.explanation')).to_contain_text(q['explanation'])
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), q['id']
            p.get_by_role('button', name='結果を見る' if i == 31 else '次の問題').click()
        p.get_by_role('button', name='誤答を順に見る（1問）').click()
        expect(p.locator('.prompt')).to_have_text(first_prompt)
        p.close()
        print('PASS', width, theme, '32 questions, scoring, explanations and review', flush=True)
    browser.close()
