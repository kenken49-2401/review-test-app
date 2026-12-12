"""Run with a local server URL. Set SHOTS to an output directory for screenshots."""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
bank = json.loads((root / 'politics-economics.json').read_text())
chapter = [s for s in bank['sections'] if s['title'].startswith('民主政治とはなにか？｜')]
for i, section in enumerate(chapter):
    section['questions'] = [
        dict(id=f'fake-{i}-{j}', number=j+1, applied=True, kind='multiple', language='ja',
             prompt=f'練習用の問題 {i+1}－{j+1}', choices=['はい', 'いいえ'],
             answer=0, explanation='練習用の解説です。') for j in range(3)
    ]

for section in chapter:
    q = section['questions'][1]
    q.pop('choices')
    q.pop('answer')
    q.update(kind='exam-written', answerFields=[dict(label='左', answer='A'), dict(label='右', answer='B')])


def exercise(page, width, scheme):
    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def shot(name):
        if os.getenv('SHOTS') and width == 360:
            page.screenshot(path=f"{os.environ['SHOTS']}/{scheme}/{name}.png")
        assert page.evaluate('document.documentElement.scrollWidth <= screen.width')

    page.route('**/politics-economics.json?*', lambda route: route.fulfill(json=bank))
    history_seed = {
        'fake-0-0': dict(attempts=2, correct=1, lastCorrect=True),
        'fake-1-0': dict(attempts=1, correct=0, lastCorrect=False),
    }
    payload = json.dumps(json.dumps(history_seed))
    page.add_init_script(f'localStorage.setItem("review-test-app:history:v1", {payload})')
    page.goto(sys.argv[1])
    picker = page.get_by_label('配色')
    expect(picker).to_have_value('auto')
    opposite = 'light' if scheme == 'dark' else 'dark'
    picker.select_option(opposite)
    expect(page.locator('body')).to_have_css('color-scheme', opposite)
    page.reload()
    expect(picker).to_have_value(opposite)
    expect(page.locator('body')).to_have_css('color-scheme', opposite)
    picker.select_option('auto')
    expect(page.locator('body')).to_have_css('color-scheme', scheme)
    page.emulate_media(color_scheme=opposite)
    expect(page.locator('body')).to_have_css('color-scheme', opposite)
    page.emulate_media(color_scheme=scheme)
    page.locator('#subject-select').select_option('politics-economics')
    scope = page.locator('.practice-scope > summary')
    scope.click()
    button('選択をクリア').click()
    button('教科書を展開').click()
    group = button('第1章　民主政治とはなにか？を展開')
    group.click()
    row = page.locator('.scope-head').filter(has_text='民主政治とはなにか？').first
    row.locator('input').press('Space')
    start = button('練習を始める')
    row.evaluate("el => el.scrollIntoView({block:'center'})")
    print(width, scheme, 'start y', start.bounding_box()['y'], flush=True)
    for selector in ('body', '.practice-scope', '.practice-actions', '.filter-chip', '#subject-select'):
        expect(page.locator(selector).first).to_have_css('color-scheme', scheme)
    surfaces = page.locator('.practice-actions, .practice-actions .secondary, #subject-select, .scope-actions button')
    assert len(set(surfaces.evaluate_all('els => els.map(el => getComputedStyle(el).backgroundColor)'))) == 1
    shot('selection')
    expect(start).to_be_in_viewport(ratio=1)
    assert start.bounding_box()['y'] + start.bounding_box()['height'] <= 760
    expect(page.locator('.practice-target strong')).to_have_text('9問')
    expect(row.locator('.catalog-progress')).to_have_text('正解済み 1 / 9 問')
    scope.press('Enter')
    expect(scope).to_contain_text('3セクション')
    for condition, count in [('missed', 1), ('ever-missed', 2), ('all', 9)]:
        page.get_by_label('出題条件').select_option(condition)
        expect(page.locator('.practice-target strong')).to_have_text(f'{count}問')
    shot('collapsed')
    start.tap() if width < 500 else start.press('Enter')
    for i in range(9):
        if i in (1, 4, 7):
            fields = page.locator('.exam-fields input[type=text]')
            expect(fields).to_have_count(2)
            expect(fields.first).to_have_css('font-size', '16px')
            fields.first.fill('A')
            fields.last.fill('X' if i == 7 else 'B')
            picker.select_option(opposite)
            expect(fields.first).to_have_value('A')
            picker.select_option('auto')
            fields.last.press('Enter')
            expect(page.locator('.feedback')).to_have_attribute('data-result', 'wrong' if i == 7 else 'correct')
        else:
            page.locator('button.choice').nth(int(i == 6)).click()
        button('結果を見る' if i == 8 else '次の問題').click()
    expect(button('間違えた2問を練習')).to_be_visible()
    shot('results')
    print('review shortcut y', button('誤答を順に見る（2問）').bounding_box()['y'], flush=True)
    history = page.evaluate('JSON.stringify(localStorage)')
    link = button('誤答を順に見る（2問）')
    expect(link).to_be_in_viewport(ratio=1)
    link.tap() if width < 500 else link.press('Enter')
    expect(page.locator('.prompt')).to_contain_text('3－1')
    expect(page.locator('.explanation')).to_contain_text('練習用の解説')
    shot('review')
    button('次の誤答へ').press('Enter')
    expect(page.locator('.prompt')).to_contain_text('3－2')
    expect(button('次の誤答へ')).to_have_count(0)
    button('結果一覧に戻る').press('Enter')
    expect(page.locator('#result-review-7')).to_be_focused()
    assert page.evaluate('JSON.stringify(localStorage)') == history


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    for width in (360, 390, 1280):
        for scheme in ('light', 'dark'):
            page = browser.new_page(viewport=dict(width=width, height=760), color_scheme=scheme,
                                    has_touch=width < 500, is_mobile=width < 500)
            page.set_default_timeout(4000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            exercise(page, width, scheme)
            assert not errors, errors
            page.close()
    browser.close()
print('PASS: scope, filters, grading, review navigation and unchanged history')
