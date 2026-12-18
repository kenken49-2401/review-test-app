from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os
import json
root=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  seed=json.dumps({'s-center-seikei-2020-main-q1':{'attempts':4,'correct':2,'lastCorrect':False,'review':{'marked':True}}})
  page.add_init_script("localStorage.setItem('review-test-app:history:v1',"+json.dumps(seed)+")")
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  page.locator('#subject-select').select_option('politics-economics')
  names=page.locator('.section-group>summary').all_text_contents()
  assert any(x.startswith('センター試験 テーマ別・選択肢別') for x in names), names
  assert not any(x.startswith('センター試験 テーマ別') and not x.startswith('センター試験 テーマ別・選択肢別') for x in names), names
  assert any(x.startswith('センター試験') and not x.startswith('センター試験 テーマ別') for x in names),names
  assert page.evaluate("localStorage.getItem('review-test-app:history:v1')")==seed
  page.locator('.practice-scope>summary').click()
  assert 'センター試験 テーマ別' not in page.locator('.practice-scope .scope-choice>span').all_text_contents()
  assert 'センター試験 テーマ別・選択肢別' in page.locator('.practice-scope .scope-choice>span').all_text_contents()
  browser.close()
print('archive legacy seikei themes mobile pass')
