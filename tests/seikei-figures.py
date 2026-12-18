from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json
root=Path(__file__).resolve().parents[1]
spec=json.loads((root/'seikei-figure-data.mjs').read_text()[15:].rstrip().rstrip(';'))
source='s-center-seikei-2019-follow-q16'
bank=json.loads((root/'politics-economics-choice-practice.json').read_text())
sample={'sections':[{'id':'graph-sample','title':'選挙','collection':'センター試験 テーマ別・選択肢別','questions':[q for s in bank['sections'] for q in s['questions'] if q['choicePractice']['id']==source]}]}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':375,'height':844},is_mobile=True,has_touch=True)
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  results=page.evaluate('''async()=>{ const {renderChoiceMaterial}=await import('./seikei-material-tables.mjs?v=4'); const f=(await import('./seikei-figure-data.mjs?v=1')).default; const list=document.createElement('div');list.style.cssText='width:310px;position:relative';document.body.replaceChildren(list);const result=[];for(const id of Object.keys(f)){const node=renderChoiceMaterial({id,context:'解答を先に表示してはいけない'});list.replaceChildren(node);const img=node.querySelector('img');await img.decode();const frame=img.parentElement, rect=frame.getBoundingClientRect();const box=img.getBoundingClientRect();if(node.textContent.includes('解答を先に表示してはいけない')||rect.width>310.5||rect.height<50||box.left>rect.left+1||box.right<rect.right-1||box.top>rect.top+1||box.bottom<rect.bottom-1||img.naturalWidth!==f[id].size[0])throw Error(id);result.push(id);}return result;}''')
  assert len(results)==len(spec),results
  page.close()
  for width in (320,390):
   for reverse,answers in ((False,[1,1,0,1]),(True,[0,0,1,0])):
    page=browser.new_page(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,color_scheme='dark')
    page.set_default_timeout(15000)
    page.add_init_script(f"Math.random=()=>{0.1 if reverse else 0.9}")
    page.route(re.compile(r'/politics-economics(?:-applied)?\.json(?:\?|$)'),lambda r:r.fulfill(json={'sections':[{'id':'retired','title':'retired','collection':'12月4日 写真教材','questions':[]}]}))
    page.route(re.compile(r'/politics-economics-choice-practice\.json(?:\?|$)'),lambda r:r.fulfill(json=sample))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.locator('#subject-select').select_option('politics-economics')
    b=lambda name:page.get_by_role('button',name=name,exact=True)
    b('練習を始める').click()
    for i,answer in enumerate(answers):
     if i==1:page.reload()
     figure=page.locator('.seikei-source-figure')
     expect(figure).to_be_visible()
     figure.locator('img').evaluate('(img)=>img.decode()')
     assert figure.bounding_box()['width']<=width
     expect(figure).not_to_contain_text(re.compile('初めて40％|初めて50％|1998年|約75％|約67％'))
     expect(page.locator('.choice')).to_have_count(2)
     if width==390 and i==1 and reverse:page.screenshot(path='/tmp/seikei-q16-mobile.png',full_page=True)
     page.locator('.choice').nth(answer).click()
     expect(page.locator('.feedback')).to_contain_text('正解')
     expect(page.locator('.choice-review-refs')).to_be_visible()
     expect(page.locator('.choice-review-refs')).to_contain_text('関連箇所')
     if i<3:b('次の問題').click()
    page.close()
  browser.close()
print(f'{len(spec)} figures verified; q16 both variants passed 320px/390px with reload.')
