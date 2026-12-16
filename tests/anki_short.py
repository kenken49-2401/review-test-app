"""Exercise the actual Atlas integration with a temporary synthetic encrypted snapshot.
Run with the Atlas checkout's tests directory in PYTHONPATH.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from browser_anki_quiz import fixture, pages_site, PASSWORD, QuietHandler


with TemporaryDirectory() as temp, sync_playwright() as pw:
    root = Path(temp)
    (root / 'review-test-app').symlink_to(Path(__file__).resolve().parents[1], target_is_directory=True)
    pages_site.build_site(pages_site.prepare_snapshot(fixture()), PASSWORD, root / 'anki-synchronizer')
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
        for width, mode in [(360, 'dark'), (1280, 'light')]:
            page = browser.new_page(viewport=dict(width=width, height=780), color_scheme=mode)
            page.route('https://**', lambda r: r.abort())
            page.set_default_timeout(10000)
            requests = []
            def snapshot(route):
                requests.append(route.request.url)
                if width == 1280 and len(requests) == 1:
                    route.abort()
                else:
                    route.continue_()
            page.route('**/snapshot.enc.json', snapshot)
            with page.expect_request('**/snapshot.enc.json'):
                page.goto(f'http://127.0.0.1:{server.server_port}/review-test-app/')
            expect(page.locator('#subject-select')).to_be_visible()
            expect(page.locator('input[type=password]:visible')).to_have_count(0)
            page.get_by_role('link', name='Ankiのデッキ').click()
            page.get_by_label('Anki Atlasの閲覧パスワード').fill(PASSWORD)
            page.get_by_role('button', name='Ankiに接続').click()
            field = page.locator('.anki-quiz-card input[type=text]')
            expect(field).to_be_visible()
            assert len(requests) == (1 if width == 360 else 2)
            page.get_by_role('button', name='Ankiデータを更新').click()
            expect(field).to_be_visible()
            assert len(requests) == (2 if width == 360 else 3)
            field.fill('SYNTHETIC_<b>解答</b>')
            assert field.evaluate('i=>getComputedStyle(i).fontSize') == '16px'
            field.press('Enter')
            expect(field).to_have_value('SYNTHETIC_<b>解答</b>')
            expect(field).to_have_attribute('readonly', '')
            expect(page.locator('math mfrac')).to_be_visible()
            assert not page.evaluate('window.syntheticRan')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.get_by_role('button', name='不正解', exact=True).click()
            expect(field).to_have_value('')
            expect(page.get_by_text('Reverse question', exact=True)).to_be_visible()
            page.get_by_role('button', name='答えを見る', exact=True).click()
            expect(field).to_have_value('')
            page.get_by_role('button', name='正解', exact=True).click()
            expect(page.get_by_text('Cloze […]', exact=True)).to_be_visible()
            assert 'SYNTHETIC_' not in page.evaluate('JSON.stringify(localStorage)+JSON.stringify(sessionStorage)')
            page.get_by_role('button', name='Ankiからログアウト').click()
            expect(page.locator('.anki-quiz-card input[type=text]')).to_have_count(0)
            print('PASS Anki', width, mode, flush=True)
            page.close()
        browser.close()
        server.shutdown()
