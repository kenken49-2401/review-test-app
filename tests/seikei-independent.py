from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json
root=Path(__file__).resolve().parents[1]
allq=[q for s in json.loads((root/'politics-economics-choice-practice.json').read_text())['sections'] for q in s['questions']]
group=[q for q in allq if q['choicePractice']['id']=='s-center-seikei-2020-follow-q4']
table=[q for q in allq if q['choicePractice']['id']=='s-center-seikei-2020-main-q16']
sample={'sections':[{'id':'real-sample','title':'政経検証','collection':'センター試験 テーマ別・選択肢別','questions':group+table}]}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  page.set_default_timeout(10000)
  page.add_init_script("Math.random=()=>0.9")
  page.route(re.compile(r'/politics-economics(?:-applied)?\.json(?:\?|$)'),lambda r:r.fulfill(json={'sections':[{'id':'retired','title':'retired','collection':'12月4日 写真教材','questions':[]}]}))
  page.route(re.compile(r'/politics-economics-choice-practice\.json(?:\?|$)'),lambda r:r.fulfill(json=sample))
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  page.locator('#subject-select').select_option('politics-economics')
  b=lambda n:page.get_by_role('button',name=n,exact=True)
  b('練習を始める').click()
  expect(page.locator('.prompt')).to_contain_text('女性を含む満20歳')
  expect(page.locator('.choice')).to_have_count(2)
  expect(page.locator('.quiz-card')).not_to_contain_text('2015年の法改正')
  page.locator('.choice').nth(0).click()
  expect(page.locator('.feedback')).to_contain_text('正解')
  b('次の問題').click()
  expect(page.locator('.prompt')).to_contain_text('公務員を選ぶ')
  page.reload();expect(page.locator('.prompt')).to_contain_text('公務員を選ぶ')
  page.locator('.choice').nth(1).click()
  expect(page.locator('.feedback')).to_contain_text('不正解')
  b('次の問題').click()
  expect(page.locator('.prompt')).to_contain_text('2015年の法改正')
  page.locator('.choice').nth(1).click()
  saved=page.evaluate("JSON.parse(localStorage.getItem('review-test-app:history:v1'))")
  for i in (1,2,3):assert 's-center-seikei-2020-follow-q4-matching-statement-'+str(i) in saved
  assert 's-center-seikei-2020-follow-q4-matching' not in saved
  b('次の問題').click()
  expect(page.locator('.seikei-mt table tbody tr')).to_have_count(7)
  expect(page.locator('.prompt')).to_contain_text('国民総生産を計算')
  expect(page.locator('.quiz-card')).not_to_contain_text('国内総生産の方が国民総生産より小さい')
  browser.close()
print('independent statements mobile test passed')
