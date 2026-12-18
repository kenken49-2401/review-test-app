"""Real practice rows through the mobile entry, with only a three-question fixture served."""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json
root=Path(__file__).resolve().parents[1]
pack=json.loads((root/'politics-economics-choice-practice.json').read_text())
variants=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants']
allq=[q for s in pack['sections'] for q in s['questions']]
variantid='s-center-seikei-2018-main-q12-tf-4'
old=next(q for q in allq if q['id']==variantid)
alt=variants[variantid]
group=[q for q in allq if q['choicePractice']['id']=='s-center-seikei-2018-main-q4']
table=next(q for q in allq if q['id']=='s-center-seikei-2018-main-q27-tf-1')
sample={'sections':[{'id':'real-sample','title':'政経検証','collection':'センター試験 テーマ別・選択肢別','questions':[old,*group,table]}]}
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
  Thread(target=server.serve_forever,daemon=True).start()
  with sync_playwright() as p:
   browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
   page.set_default_timeout(9000)
   page.add_init_script("Math.random=()=>0.1")
   page.route(re.compile(r'/politics-economics(?:-applied)?\.json(?:\?|$)'),lambda r:r.fulfill(json={'sections':[{'id':'retired','title':'retired','collection':'12月4日 写真教材','questions':[]}]}))
   page.route(re.compile(r'/politics-economics-choice-practice\.json(?:\?|$)'),lambda r:r.fulfill(json=sample))
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('#subject-select').select_option('politics-economics')
   b=lambda n:page.get_by_role('button',name=n,exact=True)
   b('練習を始める').click()
   expect(page.locator('.prompt')).to_contain_text(alt['prompt'])
   page.reload(); expect(page.locator('.prompt')).to_contain_text(alt['prompt'])
   page.locator('.choice').nth(1-alt['answer']).click()
   expect(page.locator('.choice-review-refs')).to_be_visible()
   expect(page.locator('.explanation')).to_contain_text(alt['explanation'])
   b('次の問題').click()
   expect(page.locator('.match-part')).to_have_count(3)
   expect(b('採点する')).to_be_disabled()
   for i,value in enumerate(['教書での政策伝達','内閣不信任決議','緩やか']):
    page.locator('.match-part').nth(i).get_by_text(value,exact=True).click()
   b('採点する').click();expect(page.locator('.feedback')).to_contain_text('不正解')
   expect(page.locator('.matching-feedback li')).to_have_count(3)
   b('次の問題').click()
   expect(page.locator('.seikei-mt table')).to_be_visible()
   expect(page.locator('.seikei-mt table tbody tr')).to_have_count(4)
   b('問題を飛ばす').click()
   expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
   page.locator('#nav-stats').click();page.reload()
   page.locator('summary').get_by_text('過去の演習結果',exact=True).click()
   page.get_by_role('button',name=re.compile('3問正解')).click()
   expect(page.get_by_text('0 / 3問正解 · 未回答 1問')).to_be_visible()
   b('誤答を順に見る（2問）').click(); expect(page.locator('.prompt')).to_contain_text(alt['prompt'])
   b('次の誤答へ').click();expect(page.locator('.matching-feedback li')).to_have_count(3)
   assert not errors, errors
   browser.close()
 print('seikei recovery mobile integration test pass')
