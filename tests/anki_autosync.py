"""Cross-app Anki smoke test with a synthetic encrypted Pages snapshot."""
import json
import os
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from browser_anki_quiz import fixture, pages_site, PASSWORD, QuietHandler
from pages_crypto import decrypt

with TemporaryDirectory() as temp, sync_playwright() as pw:
    root = Path(temp)
    (root / 'review-test-app').symlink_to(Path(__file__).resolve().parents[1], target_is_directory=True)
    pages_site.build_site(pages_site.prepare_snapshot(fixture()), PASSWORD, root / 'anki-synchronizer')
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}'
        browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
        context = browser.new_context(viewport={'width': 360, 'height': 800}, is_mobile=True, has_touch=True)
        posts = []
        def api(route):
            headers = {'access-control-allow-origin':'*','access-control-allow-methods':'GET, POST, OPTIONS',
                       'access-control-allow-headers':'authorization, content-type, x-github-api-version, accept'}
            req = route.request
            if req.method == 'OPTIONS':
                route.fulfill(status=204, headers=headers)
            elif req.url.endswith('/user') and req.method == 'GET':
                route.fulfill(status=200, headers=headers, json={'login':'kenken49-2401'})
            elif req.method == 'GET' and '/issues' in req.url:
                route.fulfill(status=200, headers=headers, json=[])
            elif req.method == 'POST' and req.url.endswith('/issues'):
                body = json.loads(req.post_data)['body']
                assert all(word not in body for word in ('SYNTHETIC_CARD', 'UNSAVED_DRAFT', 'card_id'))
                posts.append(decrypt(json.loads(body.splitlines()[2]), PASSWORD))
                route.fulfill(status=201, headers=headers, json={'number':len(posts)})
            else:
                raise AssertionError(f'unexpected request {req.method} {req.url}')
        context.route('https://**', lambda r: r.abort())
        context.route('https://api.github.com/**', api)
        page = context.new_page()
        page.set_default_timeout(10000)
        page.goto(url + '/review-test-app/#stats-anki')
        page.get_by_label('Anki Atlasの閲覧パスワード').fill(PASSWORD)
        page.get_by_role('button', name='Ankiに接続').click()
        page.get_by_text('Ankiへの送信設定', exact=True).click()
        page.get_by_label('GitHubトークン', exact=False).fill('github_pat_synthetic_test_1234567890')
        page.get_by_role('button', name='送信設定を保存').click()
        expect(page.get_by_text('採点を確定したカードだけAnkiへ送ります。')).to_be_visible()
        page.get_by_role('link', name='Ankiのデッキ').click()
        answer = page.locator('.anki-quiz-card input[type=text]')
        expect(answer).to_be_visible()
        answer.fill('UNSAVED_DRAFT')
        answer.press('Enter')
        expect(page.locator('math mfrac')).to_be_visible()
        assert not posts
        page.get_by_role('button', name='次のカード', exact=True).click()
        expect(page.get_by_text('Reverse question', exact=True)).to_be_visible()
        assert not posts
        context.set_offline(True)
        answer.press('Enter')
        page.get_by_role('button', name='正解', exact=True).click()
        expect(page.get_by_text('Cloze […]', exact=True)).to_be_visible()
        expect(page.locator('.anki-quiz-grade-status')).to_contain_text('送信待ち')
        assert not posts
        with page.expect_response(lambda r: r.request.method == 'POST' and r.url.endswith('/issues')):
            context.set_offline(False)
        assert len(posts) == 1, posts
        assert posts[0]['card_id'] == 102 and posts[0]['rating'] == 'good', posts
        expect(page.locator('.anki-quiz-grade-status')).to_contain_text('送信受付')
        context.set_offline(True)
        answer.press('Enter')
        page.get_by_role('button', name='不正解', exact=True).click()
        expect(page.locator('.anki-quiz-grade-status')).to_contain_text('送信待ち')
        assert len(posts) == 1
        page.close()
        context.set_offline(False)
        page = context.new_page()
        page.goto(url + '/anki-synchronizer/#quiz')
        page.locator('#password').fill(PASSWORD)
        with page.expect_response(lambda r: r.request.method == 'POST' and r.url.endswith('/issues')):
            page.locator('#login-form button[type=submit]').click()
        expect(page.get_by_role('heading', name='演習モード')).to_be_visible()
        expect(page.locator('.anki-quiz-card input[type=text]')).to_be_visible()
        assert page.evaluate('innerWidth === 360 && document.documentElement.scrollWidth === innerWidth')
        assert page.locator('.anki-quiz-card input[type=text]').evaluate('(el)=>getComputedStyle(el).fontSize') == '16px'
        assert len(posts) == 2 and posts[1]['card_id'] == 103 and posts[1]['rating'] == 'again', posts
        page.reload()
        expect(page.locator('.anki-quiz-card input[type=text]')).to_be_visible()
        expect(page.locator('.anki-quiz-grade-status')).to_contain_text('送信受付')
        assert len(posts) == 2, posts
        print('PASS: Quiz direct flow, reveal/skip no sends, offline queue, online flush, Atlas reopen queue, no duplicate and 360px')
        browser.close()
        server.shutdown()
