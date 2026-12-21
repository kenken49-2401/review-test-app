"""Exercise real quiz UI in two independent devices; no actual GitHub traffic.

Run: CHROMIUM=/usr/bin/chromium python tests/score_sync_devices.py
"""
import base64
from functools import partial
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect


ROOT = Path(__file__).resolve().parents[1]
KEY = base64.urlsafe_b64encode(bytes(range(32))).decode().rstrip('=')
TOKEN = 'github_pat_synthetic_two_device_test'
CACHE = 'review-test-app:remote-history:v1'
LOCAL = 'review-test-app:history:v1'
API = 'https://api.github.com/repos/kenken49-2401/review-test-app'
CONNECT = '接続して同期'
DONE = 'GitHubに同期しました。'
ERRORS = []


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class MockGitHub:
    def __init__(self, envelope):
        self.content = base64.b64encode(json.dumps(envelope).encode()).decode()
        self.sha = self.hash()
        self.reject_next_write = False
        self.hold_page = self.parked = None
        self.conflicts = self.blob_reads = self.writes = 0

    def hash(self):
        return hashlib.sha256(self.content.encode()).hexdigest()[:40]

    def handle(self, route):
        request = route.request
        parsed = urlsplit(request.url)
        if parsed.hostname in {'127.0.0.1', 'localhost'}:
            return route.continue_()
        if not request.url.startswith(API + '/'):
            return route.abort()
        assert request.headers['authorization'] == f'Bearer {TOKEN}'
        ready = {'access-control-allow-origin': '*'}
        if parsed.path == urlsplit(API).path + '/contents/history.json':
            if request.method == 'GET':
                assert parsed.query == 'ref=study-history'
                # GitHub Contents API omits inline bytes for files > 1 MiB.
                return route.fulfill(json={'sha': self.sha, 'content': '', 'encoding': 'none'}, headers=ready)
            assert request.method == 'PUT'
            data = request.post_data_json
            assert data['branch'] == 'study-history'
            if self.hold_page is not None and request.frame.page == self.hold_page:
                self.hold_page = None
                self.parked = route
                return
            if self.reject_next_write or data.get('sha') != self.sha:
                self.reject_next_write = False
                self.conflicts += 1
                return route.fulfill(status=409, json={'message': 'Synthetic SHA conflict'}, headers=ready)
            envelope = json.loads(base64.b64decode(data['content']))
            assert set(envelope) == {'version', 'nonce', 'data'}
            self.content = data['content']
            self.sha = self.hash()
            self.writes += 1
            return route.fulfill(json={'content': {'sha': self.sha}}, headers=ready)
        if parsed.path == urlsplit(API).path + '/git/blobs/' + self.sha:
            assert request.method == 'GET'
            self.blob_reads += 1
            return route.fulfill(json={'content': self.content, 'encoding': 'base64'}, headers=ready)
        return route.fulfill(status=404, json={'message': 'not in mock'}, headers=ready)


def open_sync(page):
    sync = page.locator('.score-sync')
    if not sync.evaluate('d => d.open'):
        sync.locator('summary').click()
    return sync


def connect(page):
    sync = open_sync(page)
    sync.get_by_label('GitHubアクセストークン').fill(TOKEN)
    sync.get_by_label('成績の復号キー').fill(KEY)
    sync.get_by_role('button', name=CONNECT).click()
    expect(sync.locator('summary')).to_contain_text('接続中')
    expect(page.locator('#sync-status')).to_have_text(DONE)


def sync_now(page):
    sync = open_sync(page)
    sync.get_by_role('button', name='今すぐ同期').click()
    expect(sync.locator('summary')).to_contain_text('接続中')
    expect(page.locator('#sync-status')).to_have_text(DONE)


def question(page):
    group = page.locator('.score-group').filter(has=page.locator('summary').filter(has_text='東進 一問一答'))
    summary = group.locator(':scope > summary')
    if not group.evaluate('d => d.open'):
        summary.click()
    section = group.locator('.score-section').filter(has=page.locator('summary').filter(has_text='プラスチック'))
    if not section.evaluate('d => d.open'):
        section.locator(':scope > summary').click()
    return section.locator('.score-launch').nth(16)


def answer(page, correct):
    question(page).click()
    page.get_by_role('button', name='解答を表示', exact=True).click()
    page.get_by_role('button', name=('正解' if correct else '不正解') + 'として記録', exact=True).click()
    page.get_by_role('button', name='進捗に戻る').click()


def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietServer, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
            signer = browser.new_page()
            signer.route('**/*', lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
            signer.goto(url + 'github-sync.mjs')
            initial = {'version': 1, 'paper': {'id': 'synthetic-paper', 'results': {}}, 'devices': {}}
            envelope = signer.evaluate("async ([history,key]) => (await import('./github-sync.mjs')).encryptHistory(history,key)", [initial, KEY])
            mock = MockGitHub(envelope)
            a = browser.new_context(viewport={'width': 1280, 'height': 900})
            b = browser.new_context(viewport={'width': 375, 'height': 810}, is_mobile=True, has_touch=True)
            # Device B has enough storage for answers but not the offline remote cache.
            b.add_init_script("""const put = Storage.prototype.setItem;
                Storage.prototype.setItem = function(k,v) {
                  if (this === localStorage && k === 'review-test-app:remote-history:v1')
                    throw new DOMException('synthetic full cache', 'QuotaExceededError');
                  return put.call(this,k,v);
                };""")
            pages = []
            for device in (a, b):
                device.route('**/*', mock.handle)
                page = device.new_page()
                page.on('pageerror', lambda e: ERRORS.append(str(e)))
                page.set_default_timeout(15000)
                page.goto(url + '#stats')
                connect(page)
                pages.append(page)
            a_page, b_page = pages
            for page in pages:
                page.locator('#subject-select').select_option('chemistry')
                expect(question(page)).to_contain_text('未回答')
            assert a_page.evaluate("localStorage.getItem('review-test-app:device:v1')") != b_page.evaluate("localStorage.getItem('review-test-app:device:v1')")

            mock.reject_next_write = True
            answer(a_page, True)
            sync_now(a_page)
            expect(question(a_page)).to_contain_text('100%（1/1）')
            sync_now(b_page)
            expect(question(b_page)).to_contain_text('100%（1/1）')
            assert b_page.evaluate('(k) => localStorage.getItem(k)', LOCAL) in (None, '{}')
            assert b_page.evaluate('(k) => localStorage.getItem(k)', CACHE) is None
            assert mock.conflicts == 1

            answer(b_page, False)
            sync_now(b_page)
            expect(question(b_page)).to_contain_text('50%（1/2）')
            sync_now(a_page)
            expect(question(a_page)).to_contain_text('50%（1/2）')
            before = mock.writes
            sync_now(a_page)
            sync_now(b_page)
            expect(question(a_page)).to_contain_text('50%（1/2）')
            expect(question(b_page)).to_contain_text('50%（1/2）')
            assert mock.writes == before == 2
            assert mock.blob_reads >= 7

            # Hold A's write after obtaining its SHA; let B update the same file
            # before releasing A. This tests a real stale SHA, not just an error.
            mock.hold_page = a_page
            with a_page.expect_request(lambda request: request.method == 'PUT' and request.url.endswith('/contents/history.json')):
                answer(a_page, True)
            answer(b_page, True)
            sync_now(b_page)
            assert mock.parked is not None
            parked, mock.parked = mock.parked, None
            mock.handle(parked)
            sync_now(a_page)
            sync_now(b_page)
            expect(question(a_page)).to_contain_text('75%（3/4）')
            expect(question(b_page)).to_contain_text('75%（3/4）')
            assert mock.conflicts == 2
            assert mock.writes == 4
            received = signer.evaluate("""async ([s,key]) =>
                (await import('./github-sync.mjs')).decryptHistory(JSON.parse(atob(s)),key)""", [mock.content, KEY])
            assert received['paper'] == initial['paper']
            assert sorted((len(v), sum(e['correct'] for e in v.values())) for v in received['devices'].values()) == [(1, 1), (1, 2)]
            assert not ERRORS, ERRORS
            print('PASS two-device score sync, 409 retry and concurrent CAS, large GitHub response, cache quota, idempotence, encrypted compatibility')
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
