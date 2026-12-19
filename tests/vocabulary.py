import os, re, sys
from playwright.sync_api import sync_playwright, expect
assert sys.argv[1].startswith(('http://127.0.0.1:', 'http://localhost:'))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
    for width, mode in [(360,'dark'), (1280,'light')]:
        p = b.new_page(viewport=dict(width=width,height=800),color_scheme=mode)
        p.set_default_timeout(8000)
        # The confirmation test is archived publicly. Verify the unchanged
        # practice flow with the archive entry lifted in this test tab only.
        def restore_for_test(route):
            response = route.fetch()
            body = response.text()
            setting = "english: new Set(['鉄壁 確認テスト'])"
            assert setting in body
            route.fulfill(response=response, body=body.replace(setting, 'english: new Set()', 1))
        p.route(re.compile(r'/app[.]js[?]'), restore_for_test)
        p.goto(sys.argv[1])
        chapters = p.evaluate("async () => (await import('./vocabulary-tests.mjs?v=2')).vocabularyTests")
        assert len(chapters)==50
        assert len({q['id'] for c in chapters for q in c['questions']})==1000
        for c in chapters:
            qs=c['questions']
            assert [q['number'] for q in qs]==list(range(1,21))
            assert all(q['explanation'] and q['prompt'] for q in qs)
            assert sum(q['kind']=='translation' for q in qs)==8
            assert sum(q['kind']=='phrase' for q in qs)==11
            assert len({q['prompt'] for q in qs})==20
        g = p.locator('.section-group').filter(has_text='鉄壁 確認テスト')
        if not g.evaluate('e=>e.open'): g.locator('summary').first.click()
        expect(g.locator('.section-link')).to_have_count(50)
        g.locator('.section-link').first.click()
        p.get_by_role('button', name='すべて（20問）').click()
        p.locator('.exam-fields input').fill('練習')
        p.get_by_role('button',name='解答を表示').click()
        expect(p.locator('.sample-answer')).to_contain_text('泉')
        p.get_by_role('button',name='正解として記録',exact=True).click()
        p.get_by_role('button',name='次の問題').click()
        p.locator('.exam-fields input').fill('emphasized  the consequences of')
        p.get_by_role('button',name='採点する').click()
        expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
        p.get_by_role('button',name='次の問題').click()
        for phrase in ['The doctors','attempted','to revive','the patient']:
            p.get_by_role('button',name=phrase,exact=True).click()
        p.get_by_role('button',name='採点する').click()
        expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for q in chapters[0]['questions'][3:]:
            p.get_by_role('button',name='次の問題').click()
            if q['kind']=='translation':
                p.get_by_role('button',name='解答を表示').click()
                expect(p.locator('.sample-answer')).to_have_text(q['sampleAnswer'])
                p.get_by_role('button',name='正解として記録',exact=True).click()
            else:
                p.locator('.exam-fields input').fill(q['answerFields'][0]['answer'])
                p.get_by_role('button',name='採点する').click()
            expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.get_by_role('button',name='結果を見る').click()
        expect(p.locator('.quiz-result-row')).to_have_count(20)
        print('PASS vocabulary',width,flush=True)
        p.close()
    b.close()
