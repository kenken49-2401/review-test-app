from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os,re
import json
root=Path(__file__).resolve().parents[1]; source='s-center-seikei-2015-main-q10'
bank=json.loads((root/'politics-economics-choice-practice.json').read_text())
sample={'sections':[{'id':'match-sample','title':'政治参加','collection':'センター試験 テーマ別・選択肢別','questions':[q for s in bank['sections'] for q in s['questions'] if q['choicePractice']['id']==source]}]}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  for correct in (False,True):
   page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark')
   page.set_default_timeout(12000)
   page.route(re.compile(r'/politics-economics(?:-applied)?\.json(?:\?|$)'),lambda r:r.fulfill(json={'sections':[{'id':'retired','title':'retired','collection':'12月4日 写真教材','questions':[]}]}))
   page.route(re.compile(r'/politics-economics-dec18-check\.json'),lambda r:r.fulfill(json={'sections':[]}))
   page.route(re.compile(r'/politics-economics-choice-practice\.json(?:\?|$)'),lambda r:r.fulfill(json=sample))
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('#subject-select').select_option('politics-economics')
   b=lambda n:page.get_by_role('button',name=n,exact=True)
   b('練習を始める').click()
   expect(page.locator('.match-part')).to_have_count(3)
   for i,v in enumerate(['条件に当てはまらない' if correct else '条件を満たす','条件を満たす','条件を満たす']):
    page.locator('.match-part').nth(i).get_by_text(v,exact=True).click()
   b('採点する').click()
   expect(page.locator('.feedback')).to_have_attribute('data-result','correct' if correct else 'wrong')
   if not correct:
    expect(page.locator('.feedback')).to_contain_text('A：条件に当てはまらない')
   expect(page.locator('.explanation')).not_to_contain_text('すべて符合する')
   expect(page.locator('.matching-feedback li')).to_have_count(3)
   expect(page.locator('.matching-feedback li').nth(0)).to_contain_text('間接民主制')
   expect(page.locator('.choice-review-refs')).to_be_visible()
   b('結果を見る').click()
   expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
   if not correct:
    page.locator('#nav-stats').click();page.reload()
    page.locator('summary').get_by_text('過去の演習結果',exact=True).click()
    page.get_by_role('button',name=re.compile('1問正解')).click()
    b('誤答を順に見る（1問）').click()
    expect(page.locator('.matching-feedback li')).to_have_count(3)
    expect(page.locator('body')).not_to_contain_text('すべて符合する')
   page.close()
  browser.close()
print('matching live and archived: correct/wrong and per-field reasons passed')
