"""Mobile entry with the full real bank and synthetic local history; no credentials or production writes."""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os,re
import json
root=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("localStorage.setItem('review-test-app:history:v1',JSON.stringify({'s-center-seikei-2018-follow-q3-tf-1':{attempts:2,correct:1,lastCorrect:true,lastAt:17}}))")
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  page.locator('#subject-select').select_option('politics-economics')
  page.locator('#nav-stats').click()
  group=page.locator('.score-group').filter(has=page.locator('summary strong',has_text='センター試験 テーマ別・選択肢別')).first
  group.locator(':scope > summary').click()
  sec=group.locator('.score-section').filter(has=page.locator('summary h2',has_text='第17節')).first
  sec.locator(':scope > summary').click()
  btn=sec.locator('button.score-launch').filter(has_text='特別法').first
  expect(btn).to_contain_text('重要度 S');expect(btn).to_contain_text('1/2');btn.click()
  expect(page.locator('.quiz-card')).to_contain_text('重要度 S')
  page.locator('.choice').first.click()
  src=page.get_by_text('同じ論点で出題された原題・記述（4件）',exact=True);src.click();parent=src.locator('..')
  for year in ['2010','2014','2016','2018']:expect(parent).to_contain_text(year+'年度')
  assert parent.locator('a').count()==4
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('390px full live app entry: rank, alias history, 4 year source links; no JS errors')
  browser.close()
