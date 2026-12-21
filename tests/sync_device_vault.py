"""Trusted-device connection lifecycle, through the quiz entry UI with fake GitHub."""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os
import re

SESSION_KEY = 'review-test-app:github-session:v1'
TOKEN = 'github_pat_fake_test_not_a_credential'
KEY = 'A' * 43
PATH = 'https://api.github.com/repos/kenken49-2401/review-test-app/contents/history.json'
CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS'}

def test(browser, url):
    context = browser.new_context()
    page = context.new_page()
    page.goto(url + '#stats')
    raw = page.evaluate('''async (key) => {
        const { encryptHistory } = await import('./github-sync.mjs');
        return btoa(JSON.stringify(await encryptHistory({
          version: 1, paper: { id: 'p', results: {} }, devices: {}
        }, key)));
    }''', KEY)
    github_calls = []
    def github(route):
        path = route.request.url
        assert route.request.method in ('OPTIONS', 'GET')
        if route.request.method == 'OPTIONS':
            route.fulfill(status=204, headers=CORS)
        elif path == PATH + '?ref=study-history':
            assert route.request.headers.get('authorization') == 'Bearer ' + TOKEN
            github_calls.append(path)
            route.fulfill(json={'sha': 'fake', 'content': raw}, headers=CORS)
        else:
            route.fulfill(status=404, json={}, headers=CORS)
    context.route('https://api.github.com/**', github)
    context.route('https://raw.githubusercontent.com/**', lambda r: r.abort())

    def section(tab, connected):
        title = 'GitHub同期 · ' + ('接続中' if connected else '未接続（この端末のみ）')
        summary = tab.locator('summary').get_by_text(title, exact=True)
        expect(summary).to_be_visible(timeout=12000)
        if not summary.evaluate('(e) => e.parentElement.open'):
            summary.click()

    def connect(tab, remember):
        section(tab, False)
        tab.get_by_label('GitHubアクセストークン').fill(TOKEN)
        tab.get_by_label('成績の復号キー').fill(KEY)
        checkbox = tab.get_by_label('自分専用の端末に接続を保存する')
        expect(checkbox).not_to_be_checked()
        if remember:
            checkbox.check()
        tab.get_by_role('button', name='接続して同期').click()
        section(tab, True)
        expect(tab.locator('#sync-status')).to_have_text('GitHubに同期しました。')

    def new_tab():
        tab = context.new_page()
        tab.goto(url + '#stats')
        return tab

    connect(page, False)
    tab = new_tab()
    section(tab, False)  # A tab-only connection does not silently become durable.
    assert tab.evaluate('(k) => sessionStorage.getItem(k)', SESSION_KEY) is None
    page.get_by_role('button', name='接続を解除').click()
    connect(tab, True)
    assert tab.evaluate('(k) => sessionStorage.getItem(k)', SESSION_KEY) is None
    assert TOKEN not in tab.evaluate('JSON.stringify(localStorage)')
    assert KEY not in tab.evaluate('JSON.stringify(localStorage)')
    assert tab.evaluate('''async () => {
      const db = await new Promise((ok, fail) => {
        const r = indexedDB.open('review-test-app:sync-vault:v1', 1);
        r.onsuccess = () => ok(r.result); r.onerror = fail;
      });
      return new Promise((ok, fail) => {
        const r = db.transaction('connection').objectStore('connection').get('device');
        r.onsuccess = () => ok(r.result.key.extractable === false && r.result.ciphertext instanceof ArrayBuffer &&
                            !('token' in r.result) && !('recoveryKey' in r.result));
        r.onerror = fail;
      });
    }''')
    restored = new_tab()
    section(restored, True)
    expect(restored.locator('#sync-status')).to_have_text('GitHubに同期しました。')
    restored.get_by_role('button', name='接続を解除').click()
    section(tab, False)   # Another already-open connected tab must be revoked.
    tab.reload()
    section(tab, False)   # The stale page must not resurrect its prior vault record.
    fresh = new_tab()
    section(fresh, False)
    assert len(github_calls) >= 3

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=Path(__file__).resolve().parents[1])) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM', None), args=['--no-sandbox'])
            test(browser, f'http://127.0.0.1:{server.server_port}/')
            print('Trusted-device sync connection passed')
