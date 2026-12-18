"""Mobile public entry point, mock only the physics bank; historical snapshots must not re-grade."""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path(__file__).resolve().parents[1])) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
            page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
            page.set_default_timeout(6500)
            old=['旧・実際に出題した命題','正解用の別の問題','飛ばす問題']
            bank={'sections':[{'id':'test','title':'検証範囲','questions':[
                {'id':f'permanent-{i}','kind':'multiple','prompt':q, 'choices':['旧正答','旧誤答'],'answer':0,
                 'choicePractice':{'statement':'表示版：'+q, 'context':'そのときの条件'}, 'explanation':'当時の理由'} for i,q in enumerate(old)]}]}
            page.route(re.compile(r'/physics\.json(?:\?|$)'),lambda r:r.fulfill(json=bank))
            posts=[]
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('request',lambda r:posts.append(r.url) if r.method in ('POST','PUT','PATCH') else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            b=lambda n:page.get_by_role('button',name=n,exact=True)
            page.locator('#subject-select').select_option('physics')
            b('練習を始める').click()
            page.locator('.choice').nth(1).click()
            b('次の問題').click()
            page.locator('.choice').first.click()
            b('要復習').click()
            b('次の問題').click()
            b('問題を飛ばす').click()
            expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
            history=page.evaluate("localStorage.getItem('review-test-app:history:v1')")
            page.locator('#nav-stats').click()
            page.reload()
            page.locator('summary').get_by_text('過去の演習結果',exact=True).click()
            page.get_by_role('button',name=re.compile('3問正解')).click()
            expect(page.get_by_text('1 / 3問正解 · 未回答 1問 · 要復習 1問')).to_be_visible()
            # Same IDs now have a different question, order, answer and wording.
            for q in bank['sections'][0]['questions']:
                q.update(prompt='新版',choices=['新A','新B'],answer=1,choicePractice={'statement':'新版','context':'新条件'})
            b('誤答を順に見る（1問）').click()
            page.reload()
            expect(page.locator('h2.prompt')).to_have_text('表示版：'+old[0])
            expect(page.get_by_text('そのときの条件',exact=True)).to_be_visible()
            expect(page.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text('旧誤答')
            expect(page.get_by_role('heading',name='模範解答').locator('+ p')).to_have_text('旧正答')
            b('結果一覧に戻る').click()
            b('問題を見る').nth(2).click()
            expect(page.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text('未回答')
            b('結果一覧に戻る').click()
            assert history == page.evaluate("localStorage.getItem('review-test-app:history:v1')")
            assert not posts,posts
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            b('誤答を再練習').click()
            expect(page.locator('.prompt')).to_have_text('新版')
            page.locator('.choice').nth(1).click()
            b('結果を見る').click()
            expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
            page.locator('#nav-stats').click()
            page.get_by_text('過去の演習結果',exact=True).click()
            expect(page.get_by_role('button',name=re.compile('問正解 ·'))).to_have_count(2)
            browser.close()
    print('Round archive mobile: durable snapshot, mixed results, ID fallback, read-only grading, retry passed')
