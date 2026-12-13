import os, sys
from playwright.sync_api import sync_playwright, expect

assert sys.argv[1].startswith(('http://127.0.0.1:', 'http://localhost:'))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
    for width, mode in [(360,'dark'), (1280,'light')]:
        p = browser.new_page(viewport=dict(width=width,height=800), color_scheme=mode)
        p.set_default_timeout(8000)
        p.goto(sys.argv[1])
        sets = p.evaluate("async () => (await import('./affixes.mjs?v=1')).affixSets")
        assert len(sets) == 5
        assert len({q['id'] for s in sets for q in s['questions']}) == 100
        for s in sets:
            qs = s['questions']
            assert len(qs)==20 and [sum(q['answer']==i for q in qs) for i in range(4)]==[5]*4
            for q in qs:
                assert '['+q['prompt']+']' in q['example']
                assert q['choices'][q['answer']] in q['explanation'] and 'undefined' not in q['explanation']
        for index in (0,4):
            g = p.locator('.section-group').filter(has_text='難単語の品詞判定')
            if not g.evaluate('e=>e.open'):g.locator('summary').first.click()
            expect(g.locator('.section-link')).to_have_count(5)
            g.locator('.section-link').nth(index).click()
            p.get_by_role('button',name='すべて（20問）').click()
            for i,q in enumerate(sets[index]['questions']):
                if i:p.get_by_role('button',name='次の問題').click()
                expect(p.locator('.prompt')).to_have_text(q['prompt'])
                if not index:p.get_by_text('例文を見る',exact=True).click()
                expect(p.locator('.quiz-card p[lang=en] strong')).to_have_text(q['prompt'])
                p.locator('button.choice').nth((q['answer']+int(i==1))%4).click()
                expect(p.locator('.feedback')).to_have_attribute('data-result','wrong' if i==1 else 'correct')
                expect(p.locator('.explanation').last).to_contain_text(q['explanation'])
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            p.get_by_role('button',name='結果を見る').click()
            expect(p.locator('.quiz-result-row')).to_have_count(20)
            p.get_by_role('button',name='問題一覧に戻る').click()
        print('PASS', width,mode,flush=True)
        p.close()
    browser.close()
