"""Two independent browser profiles and a fake GitHub transport, never real credentials."""
import base64
import hashlib
import json
import re
from urllib.parse import urlparse
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os

GITHUB = 'https://api.github.com/repos/kenken49-2401/review-test-app/'
KEY = base64.urlsafe_b64encode(b'r'*32).decode().rstrip('=')
DUMMY_TOKEN = 'github_pat_synthetic_test_only'

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path(__file__).resolve().parents[1])) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
            files, writes = {}, []
            def handle(route):
                url = urlparse(route.request.url).path.split('/review-test-app/',1)[1]
                if url.startswith('git/blobs/'):
                    sha = url.rsplit('/',1)[1]
                    return route.fulfill(json=next(item for item in files.values() if item['sha']==sha))
                path = url.removeprefix('contents/')
                previous = files.get(path)
                if route.request.method == 'GET':
                    if not previous: return route.fulfill(status=404,json={})
                    if path.startswith('practice-rounds/') and path != 'practice-rounds/index.json':
                        return route.fulfill(json=dict(previous,content='',encoding='none'))
                    return route.fulfill(json=previous)
                body = route.request.post_data_json
                if body.get('sha') != (previous or {}).get('sha'):
                    return route.fulfill(status=409,json={})
                raw = base64.b64decode(body['content'])
                assert set(json.loads(raw)) == {'version','nonce','data'}, raw
                writes.append(path)
                files[path] = {'sha':hashlib.sha1(raw).hexdigest(),'encoding':'base64','content':body['content']}
                return route.fulfill(status=200,json={})
            bank = {'sections':[{'id':'test','title':'合成の検証範囲','questions':[
                {'id':'archive-sync-1','kind':'multiple','prompt':'合成の設問','choices':['架空の正答','架空の誤答'],'answer':0}]}]}
            def device():
                context = browser.new_context(viewport={'width':390,'height':844})
                context.route(GITHUB+'**',handle)
                context.route(re.compile(r'/physics\.json(?:\?|$)'),lambda r:r.fulfill(json=bank))
                page = context.new_page()
                page.set_default_timeout(15000)
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                return page
            a = device()
            initial = a.evaluate("""async key => {
                const {encryptHistory} = await import('./github-sync.mjs?v=8');
                return await encryptHistory({version:1,paper:{id:'synthetic',results:{}},devices:{}},key);
            }""",KEY)
            raw = json.dumps(initial).encode()
            files['history.json']={'sha':hashlib.sha1(raw).hexdigest(),'encoding':'base64','content':base64.b64encode(raw).decode()}
            def btn(page,label): return page.get_by_role('button',name=label,exact=True)
            def connect(page):
                page.locator('#nav-stats').click()
                page.locator('summary').get_by_text(re.compile('GitHub同期')).click()
                page.get_by_label('GitHubアクセストークン').fill(DUMMY_TOKEN)
                page.get_by_label('成績の復号キー').fill(KEY)
                btn(page,'接続して同期').click()
                expect(page.locator('#sync-status')).to_have_text('GitHubに同期しました。')
            def archives(page):
                page.locator('summary').get_by_text('過去の演習結果',exact=True).click()
            def enable(page):
                page.get_by_role('checkbox',name='過去の演習結果も同期する（解答・下書きを含む）').check()
                expect(page.get_by_text('演習結果を同期しました。')).to_be_visible()
            a.locator('#subject-select').select_option('physics')
            btn(a,'練習を始める').click()
            a.locator('.choice').nth(1).click()
            btn(a,'結果を見る').click()
            expect(a.get_by_text('成績に保存済み（この端末）')).to_be_visible()
            connect(a)
            assert not any(path.startswith('practice-rounds/') for path in writes)
            archives(a)
            enable(a)
            assert sum(path.startswith('practice-rounds/') for path in writes) == 2

            b = device()
            connect(b)
            archives(b)
            expect(b.get_by_text('保存された演習はまだありません。')).to_be_visible()
            enable(b)
            row = b.get_by_role('button',name=re.compile('1問正解'))
            row.click()
            btn(b,'誤答を順に見る（1問）').click()
            expect(b.locator('h2.prompt')).to_have_text('合成の設問')
            expect(b.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text('架空の誤答')
            expect(b.get_by_role('heading',name='模範解答').locator('+ p')).to_have_text('架空の正答')
            assert sum(path.startswith('practice-rounds/') for path in writes) == 2
            browser.close()
    print('Two browser profiles: opt-in only, encrypted upload, large-file read path, historical answer, no duplicate archive writes')
