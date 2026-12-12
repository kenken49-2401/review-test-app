"""Local browser test with empty history and no connected accounts."""
import os, sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1]
assert url.startswith(('http://127.0.0.1:', 'http://localhost:'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
    for width, mode in [(360, 'dark'), (1280, 'light')]:
        p = browser.new_page(viewport=dict(width=width, height=780), color_scheme=mode)
        p.set_default_timeout(8000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        p.locator('#nav-stats').click()
        p.locator('#subject-select').select_option('chemistry')
        p.locator('.daily select').select_option('chemistry')
        p.locator('.score-group > summary').filter(has_text='東進 一問一答').click()
        p.locator('.score-section > summary').filter(has_text='プラスチック').click()
        item = p.locator('.score-launch').nth(16)
        item.press('Enter')
        p.get_by_role('button', name='進捗に戻る').click()
        expect(item).to_be_focused()
        expect(item).to_contain_text('未回答')
        item.click()
        p.get_by_role('button', name='解答を表示').click()
        p.get_by_role('button', name='正解として記録', exact=True).click()
        p.get_by_role('button', name='進捗に戻る').click()
        expect(item).to_be_focused()
        expect(item).to_contain_text('100%（1/1）')
        expect(p.locator('.daily select')).to_have_value('chemistry')
        expect(p.locator('.day-metrics strong').first).to_have_text('1問')
        scope = p.locator('.score-fields select').last
        scope.select_option('s-class-261212-recall-ih')
        pick = p.locator('.score-launch').first
        pick.click()
        expect(p.locator('button.choice')).to_have_count(4)
        p.get_by_role('button', name='分からない').click()
        p.get_by_role('button', name='進捗に戻る').click()
        expect(pick).to_be_focused()
        expect(pick).to_contain_text('0%（0/1）')
        expect(scope).to_have_value('s-class-261212-recall-ih')
        expect(p.locator('.day-metrics strong').first).to_have_text('2問')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
        print('PASS', width, mode, flush=True)
        p.close()
    browser.close()
