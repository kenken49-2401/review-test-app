from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json

root = Path(__file__).resolve().parents[1]
source = 's-center-seikei-2019-main-q30'
bank = json.loads((root/'politics-economics-choice-practice.json').read_text())
sample = {'sections':[{'id':'chart-sample','title':'財政','collection':'センター試験 テーマ別・選択肢別','questions':[q for s in bank['sections'] for q in s['questions'] if q['choicePractice']['id']==source]}]}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  for reverse, answers in ((False,[1,1,0]),(True,[0,0,1])):
   page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
   page.set_default_timeout(10000)
   page.add_init_script(f"Math.random=()=>{0.1 if reverse else 0.9}")
   page.route(re.compile(r'/politics-economics(?:-applied)?\.json(?:\?|$)'),lambda r:r.fulfill(json={'sections':[{'id':'retired','title':'retired','collection':'12月4日 写真教材','questions':[]}]}))
   page.route(re.compile(r'/politics-economics-choice-practice\.json(?:\?|$)'),lambda r:r.fulfill(json=sample))
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('#subject-select').select_option('politics-economics')
   b=lambda name:page.get_by_role('button',name=name,exact=True)
   b('練習を始める').click()
   for i,(answer,feedback) in enumerate(zip(answers,['建設国債','1990年度','2009年度'])):
    if i==1: page.reload()
    chart=page.locator('.seikei-fiscal-chart')
    expect(chart).to_be_visible()
    assert chart.locator('img').evaluate('(img)=>img.complete && img.naturalWidth>0')
    assert chart.bounding_box()['width']<=390
    expect(page.locator('.quiz-card')).not_to_contain_text(re.compile('1990年度|2009年度|毎年度プラス|1997年から'))
    expect(page.locator('.choice')).to_have_count(2)
    page.locator('.choice').nth(answer).click()
    expect(page.locator('.quiz-card')).to_contain_text(feedback)
    expect(page.locator('.feedback')).to_contain_text('正解')
    if i<2:b('次の問題').click()
   saved=page.evaluate("JSON.parse(localStorage.getItem('review-test-app:history:v1'))")
   assert set(saved)=={f'{source}-matching-statement-{i}' for i in (1,2,3)}
   page.close()
  browser.close()
print('fiscal chart mobile test passed for all six variants')
