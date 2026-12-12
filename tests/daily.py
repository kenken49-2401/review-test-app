"""Run with a local server and fresh browser contexts only."""
import os, sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1]
assert url.startswith(('http://localhost:', 'http://127.0.0.1:'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    for width, mode in [(360, 'dark'), (1280, 'light')]:
        p = browser.new_page(viewport=dict(width=width, height=830), color_scheme=mode, timezone_id='Asia/Tokyo')
        p.set_default_timeout(7000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        p.locator('#nav-stats').click()
        expect(p.locator('.day-metrics strong')).to_have_text(['0問','—','—'])
        p.locator('#nav-home').click()
        p.locator('#subject-select').select_option('chemistry')
        g = p.locator('.section-group').filter(has_text='東進 一問一答')
        if not g.evaluate('e=>e.open'):
            g.locator(':scope > summary').click()
        t = g.locator('.section-topic').filter(has_text='プラスチック')
        if not t.evaluate('e=>e.open'):
            t.locator('summary').first.click()
        t.locator('.section-link').filter(has_text='プラスチック').click()
        p.locator('.section-levels button').nth(1).click()
        p.locator('.prompt').wait_for()
        p.evaluate("""() => {
          let now = performance.now();
          performance.now = () => now;
          window.advance = ms => now += ms;
          window.advance(2000);
          document.hasFocus = () => false;
          window.dispatchEvent(new Event('blur'));
          window.advance(30000);
          document.hasFocus = () => true;
          window.dispatchEvent(new Event('focus'));
        }""")
        p.get_by_role('button',name='解答を表示').click()
        p.evaluate('advance(30000)')
        p.get_by_role('button',name='正解として記録',exact=True).click()
        p.evaluate('advance(10000)')
        p.get_by_role('button',name='次の問題').click()
        p.evaluate('advance(3000)')
        p.get_by_role('button',name='分からない').click()
        p.locator('#nav-stats').click()
        p.reload()
        expect(p.locator('.day-metrics strong')).to_have_text(['2問','5秒','50%'])
        p.locator('.daily select').select_option('english')
        expect(p.locator('.day-metrics strong')).to_have_text(['0問','—','—'])
        p.locator('.daily select').select_option('chemistry')
        p.locator('.day-bar').nth(5).click()
        expect(p.locator('.day-metrics strong')).to_have_text(['0問','—','—'])
        p.get_by_role('button', name='今日', exact=True).click()
        expect(p.locator('.day-metrics strong')).to_have_text(['2問','5秒','50%'])
        p.get_by_role('button', name='前の7日間').click()
        expect(p.locator('.day-metrics strong')).to_have_text(['0問','—','—'])
        p.get_by_role('button', name='次の7日間').click()
        expect(p.locator('.day-metrics strong')).to_have_text(['2問','5秒','50%'])
        if os.getenv('SHOTS'):
            p.screenshot(path=os.environ['SHOTS']+'/stats-'+str(width)+'.png')
        p.locator('#subject-select').select_option('chemistry')
        p.locator('.score-group > summary').filter(has_text='東進 一問一答').press('Enter')
        p.locator('.score-section > summary').filter(has_text='プラスチック').click()
        expect(p.locator('.score-section[open] li')).to_have_count(48)
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        print('PASS', width, mode, flush=True)
        p.close()
    browser.close()
