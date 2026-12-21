from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json
root=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':375,'height':844},is_mobile=True,has_touch=True)
  url=f'http://127.0.0.1:{server.server_port}/'
  page.goto(url)
  page.locator('#subject-select').select_option('politics-economics')
  draft=dict(title='図の候補の確認',picks=[['s-center-seikei-2013-follow-q1-tf-1',None]],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId='graph-check',subject='politics-economics')
  page.evaluate('(d)=>sessionStorage.setItem("review-test-app:politics-choice:run:v1",JSON.stringify(d))',draft)
  page.goto(url+'#quiz');page.reload(wait_until='domcontentloaded')
  candidates=page.locator('.seikei-graph-candidates')
  expect(candidates).to_be_visible()
  assert candidates.locator('li').all_text_contents()==['民間消費','民間投資','政府支出','財貨・サービスの純輸出（輸出額－輸入額）']
  assert page.locator('.seikei-graph-solution').count()==0
  assert page.evaluate('document.documentElement.scrollWidth<=375')
  page.locator('.choice').first.click()
  key=page.locator('.seikei-graph-solution')
  expect(key).to_be_visible()
  assert key.locator('li').all_text_contents()==['A：政府支出','B：財貨・サービスの純輸出','C：民間投資','D：民間消費']
  browser.close()
print('375px: four candidates before grading, full mapping after.')
