"""Test both published CPI and 3C phrasings and the frozen round summary on mobile."""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os
import json
root=Path(__file__).resolve().parents[1]
cases=(('s-center-seikei-2012-follow-q19-tf-2','消費者物価指数は、家計','企業物価指数（CGPI、旧・卸売物価指数）','企業向けサービス価格指数'),('s-center-seikei-2018-main-q14-tf-2','三種の神器','3C（新・三種の神器）','白黒テレビ・洗濯機・冷蔵庫'))
variants=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants']
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  url=f'http://127.0.0.1:{server.server_port}/'
  for qid,base,term,comparison in cases:
   for i,picked in enumerate((None,variants[qid]['prompt'])):
    page=browser.new_page(viewport={'width':375,'height':844},is_mobile=True,has_touch=True)
    page.goto(url)
    page.locator('#subject-select').select_option('politics-economics')
    draft=dict(title='物価指数の確認',picks=[[qid,picked]],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId=f'cpi-check-{i}',subject='politics-economics')
    page.evaluate('(d)=>sessionStorage.setItem("review-test-app:politics-choice:run:v1",JSON.stringify(d))',draft)
    page.goto(url+'#quiz');page.reload(wait_until='domcontentloaded')
    expect(page.locator('.prompt')).to_contain_text(picked or base)
    assert page.get_by_text(term,exact=False).count()==0
    page.locator('.choice').nth(i).click()
    expect(page.locator('.feedback')).to_have_attribute('data-result','correct')
    expect(page.locator('.seikei-principle')).to_contain_text(term)
    expect(page.locator('.seikei-principle')).to_contain_text(comparison)
    if qid.endswith('q14-tf-2'):
     expect(page.locator('.seikei-principle')).to_contain_text('マイカーでの外出も身近になった1960年代後半の暮らし')
    assert page.evaluate('document.documentElement.scrollWidth<=375')
    page.get_by_role('button',name='結果を見る',exact=True).click()
    expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    page.goto(url+f'#round/cpi-check-{i}/0')
    expect(page.locator('.seikei-principle')).to_contain_text(term)
    page.close()
  browser.close()
print('375px: CPI and 3C contrasts after grading both variants and in saved results.')
