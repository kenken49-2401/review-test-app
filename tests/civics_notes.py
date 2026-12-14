import os, sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox'])
    for width, mode in [(360,'dark'),(1280,'light')]:
        p = b.new_page(viewport=dict(width=width,height=800),color_scheme=mode)
        p.route('**/snapshot.enc.json',lambda route:route.abort())
        p.set_default_timeout(8000)
        for title, term in [('事例から見分ける：憲法と人権','信号の設置'),('国家・民主主義・政治思想','対外的な独立性'),('地方自治のしくみ','通学路の安全対策')]:
            p.goto(sys.argv[1])
            p.locator('#subject-select').select_option('politics-economics')
            link = p.locator('.section-link').filter(has_text=title).first
            for selector in ['.section-group','.section-topic']:
                group = p.locator(selector).filter(has=p.locator('.section-link').filter(has_text=title)).first
                if group.count() and not group.evaluate('e=>e.open'):
                    group.locator(':scope > summary').click()
            link.click()
            p.get_by_role('button',name='すべて（').first.click()
            expect(p.locator('.explanation:visible')).to_have_count(0)
            if term=='信号の設置':
                p.locator('button.choice').filter(has_text='国家賠償').click()
                expect(p.locator('.feedback')).to_have_attribute('data-result','wrong')
                expect(p.locator('.explanation')).to_contain_text('選択肢の見分け方')
            else:
                p.get_by_role('button',name='解答を表示').click()
            expect(p.locator('.explanation:visible')).to_contain_text(term)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print('PASS',width,title,flush=True)
        p.close()
    b.close()
