import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os
bank=json.loads((root/'politics-economics.json').read_text())
cases=[
 ('s-workbook-261204-theme-35-q3','価格が均衡価格まで上昇','超過供給','×'),
 ('s-workbook-261204-theme-36-q10','収穫が増えるのは外部経済','第三者に便益','○'),
 ('s-workbook-261204-theme-39-q7','貸し渋り','融資を控える','○'),
 ('s-workbook-261204-theme-40-q10','海外から受け取る利子や配当','第一次所得','○'),
 ('s-workbook-261204-theme-47-q11','1994年に65歳以上','正しくは高齢社会','×'),
 ('s-workbook-261204-theme-37-q11','基準割引率および基準貸付利率','借入需要は減る','×'),
 ('s-workbook-261204-theme-50-q5','1961年にベルリンの壁','直接戦闘には至らず','×'),
 ('s-workbook-261204-theme-51-q3','自由に争えた議席','下院全体で自由選挙を行ったわけではない','○'),
 ('s-workbook-261204-theme-27-q8','1990年代のうちに自民党の派閥','2024年にも自民党は','×'),
 ('s-photoquiz-261207-8279-q4','GNIから固定資本減耗','NNI（国民純所得）','解答を表示'),
]
def run(p,url):
  browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
  pg=browser.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
  pg.set_default_timeout(12000)
  pg.route('**/politics-economics-applied.json*',lambda req:req.fulfill(json={'sections':[]}))
  pg.route('**/politics-economics-dec18-check.json*',lambda req:req.fulfill(json={'sections':[]}))
  pg.route('**/politics-economics-choice-practice.json*',lambda req:req.fulfill(json={'sections':[]}))
  btn=lambda name:pg.get_by_role('button',name=name,exact=True)
  card=pg.locator('.quiz-card')
  for idx,(id,prompt,rationale,answer) in enumerate(cases):
    print(id,flush=True)
    if idx:pg.unroute('**/politics-economics.json*')
    section=next(s for s in bank['sections'] if any(q['id']==id for q in s['questions']))
    q=next(q for q in section['questions'] if q['id']==id)
    pg.route('**/politics-economics.json*',lambda req:req.fulfill(json={'sections':[{**section,'questions':[q]}]}))
    pg.goto(url+'#home');pg.reload(wait_until='domcontentloaded')
    pg.locator('#subject-select').select_option('politics-economics')
    btn('練習を始める').click()
    expect(card.locator('.prompt')).to_contain_text(prompt)
    expect(card.get_by_text(rationale,exact=False).last).not_to_be_visible()
    btn(answer).click();expect(card.get_by_text(rationale,exact=False).last).to_be_visible()
    if answer in ('○','×'):expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    else:
      b=card.get_by_role('button',name='正解として記録',exact=True);expect(b).to_be_visible()
      b.click();expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
  pg.evaluate("""async q=>{const {saveRound}=await import('./round-archive.mjs?v=2');
      await saveRound({id:'preserve-old-nnp',endedAt:Date.now(),subject:'politics-economics',title:'旧版の検証',total:1,correct:1,attempted:1,duration:5},
      [{question:q,outcome:true,response:true,review:false,solveMs:5000}]);}""",q)
  pg.goto(url+'#round/preserve-old-nnp/0');pg.reload(wait_until='domcontentloaded')
  expect(pg.get_by_role('heading',name='模範解答').locator('+ p')).to_have_text('NNP（国民純生産）')
  legacy=next(q for s in bank['sections'] for q in s['questions'] if q['id']=='s-workbook-261204-theme-37-q11')
  pg.evaluate("""async q=>{const {saveRound}=await import('./round-archive.mjs?v=2');
      await saveRound({id:'preserve-old-rate',endedAt:Date.now(),subject:'politics-economics',title:'旧版の検証',total:1,correct:1,attempted:1,duration:5},
      [{question:q,outcome:true,response:1,review:false,solveMs:5000}]);}""",legacy)
  pg.goto(url+'#round/preserve-old-rate/0');pg.reload(wait_until='domcontentloaded')
  expect(pg.get_by_text(legacy['prompt'],exact=True)).to_be_visible()
  expect(pg.get_by_text('量が増大すること',exact=False).last).to_be_visible()
  expect(pg.get_by_text('借入需要は減る',exact=False)).to_have_count(0)
  browser.close()
if __name__=='__main__':
  with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:run(p,f'http://127.0.0.1:{server.server_port}/')
  print('375px: nine source-backed workbook corrections, NNI sample, frozen old workbook and NNP snapshots.')
