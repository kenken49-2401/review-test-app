"""Run locally against the app URL. Use an isolated context for each layout."""
import os
import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
    for width, mode, draw in [(360,'dark',0.2), (1280,'light',0.8)]:
        p = browser.new_page(viewport=dict(width=width, height=760), color_scheme=mode)
        p.set_default_timeout(8000)
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('chemistry')
        group = p.locator('.section-group').filter(has_text='暗記・想起マスターリスト')
        if not group.evaluate('e=>e.open'):
            group.locator(':scope > summary').click()
        topic = group.locator('.section-topic').filter(has_text='リンの化合物 想起リスト')
        if not topic.evaluate('e=>e.open'):
            topic.locator('summary').first.click()
        topic.locator('.section-link').filter(has_text='リンの化合物 想起リスト').first.click()
        p.evaluate('r => { Math.random = () => r; }', draw)
        p.get_by_role('button', name='すべて（12問）').click()
        choices = p.locator('button.choice')
        for i in range(12):
            if i in [2, 4, 8, 10, 11]:
                expect(choices).to_have_count(2)
                choices.filter(has_text='誤り' if draw < .55 else '正しい').click()
            else:
                expect(choices).to_have_count(4)
                if i == 0:
                    order = choices.all_text_contents()
                    choices.filter(has_text='酸化を防ぐ・亜リン酸').click()
                else:
                    key = {1:'P₄O₁₀・強い吸湿性', 3:'H₃PO₄ 4 mol', 5:'2 mol・3価', 6:'+5・3価', 7:'リン肥料・Ca(H₂PO₄)₂', 9:'DNAとRNA・リン酸部分'}
                    choices.filter(has_text=key[i]).click()
            expect(p.locator('.feedback')).to_have_attribute('data-result', 'wrong' if i == 0 else 'correct')
            track = p.locator('.quiz-track')
            expect(track).to_have_attribute('aria-valuenow', str(i + 1))
            if i == 2:
                flag = p.locator('.review-toggle')
                flag.click()
                assert track.evaluate('e => [...e.children].map(x => x.className)') == ['wrong','correct','review','pending']
                assert track.evaluate('e => new Set([...e.children].map(x => getComputedStyle(x).backgroundColor)).size') == 4
                expect(p.locator('.quiz-legend span')).to_have_text(['正解 1','不正解 1','要復習 1'])
                flag.click()
                expect(p.locator('.quiz-legend span')).to_have_text(['正解 2','不正解 1','要復習 0'])
                flag.click()
            if i == 3:
                expect(track.locator('.review')).to_have_count(1)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
            p.get_by_role('button', name='結果を見る' if i == 11 else '次の問題').click()
        p.get_by_role('button', name='誤答を順に見る（1問）').click()
        assert choices.all_text_contents() == order
        expect(p.locator('.is-correct')).to_contain_text('吸湿を防ぐ・リン酸')
        print('PASS', width, mode, '4 choices, true/false, scoring, review', flush=True)
        p.close()
    browser.close()
