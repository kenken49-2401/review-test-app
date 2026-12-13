import os, sys
from playwright.sync_api import sync_playwright, expect
assert sys.argv[1].startswith(('http://127.0.0.1:', 'http://localhost:'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox'])
    for width,mode,draw in [(360,'dark',0.1),(1280,'light',0.9)]:
        p=browser.new_page(viewport=dict(width=width,height=800),color_scheme=mode)
        p.set_default_timeout(9000)
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('chemistry')
        g=p.locator('.section-group').filter(has_text='2017年度 センター試験')
        if not g.evaluate('e=>e.open'):g.locator('summary').first.click()
        t=g.locator('.section-topic').filter(has_text='2017年度 センター試験・無機')
        if not t.evaluate('e=>e.open'):t.locator('summary').first.click()
        t.locator('.section-link').filter(has_text='2017年度 センター試験・無機').first.click()
        p.evaluate('x=>{Math.random=()=>x}',draw)
        p.get_by_role('button',name='すべて（').first.click()
        for i in range(4):
            p.locator('button.choice').first.click()
            p.get_by_role('button',name='次の問題').click()
        expect(p.locator('.prompt')).to_contain_text('緑青')
        expect(p.locator('.explanation')).to_be_hidden()
        p.locator('button.choice').first.click()
        expect(p.locator('.feedback')).to_have_attribute('data-result','wrong' if draw<0.55 else 'correct')
        for term in ['Cu₂(OH)₂CO₃','CuCO₃·Cu(OH)₂','黒色のCuO']:
            expect(p.locator('.explanation')).to_contain_text(term)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print('PASS copper',width,flush=True)
        p.close()
    browser.close()
