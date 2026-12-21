"""Run source corrections via the ordinary mobile quiz against checked-in test assets."""
from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os
import json
root=Path(__file__).resolve().parents[1]
assets=Path(os.environ.get('QUIZ_ASSETS',root))
bank=json.loads((root/'politics-economics.json').read_text())
key='review-test-app:politics-choice:run:v1'
q27='s-center-seikei-2011-main-q27-tf-3'
old_variant=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants'][q27]
released=(
 ('2019-main-q14','8,000万円',4),('2019-main-q18','ア→イ→ウ',6),
 ('2019-main-q34','ラムサール条約',4),('2010-main-q25','政府から企業',6),
 ('2020-main-q23','12.1％から2017年3月末の6.2％',4),('2010-main-q13','パグウォッシュ会議',4))
excluded=('2012-main-q37','2020-follow-q15')
questions={q['id'].removeprefix('s-center-seikei-'):q for s in bank['sections'] for q in s['questions']}
def run(p,url):
    b=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
    pg.set_default_timeout(12000)
    pg.on('pageerror',lambda e:print('pageerror:',str(e),flush=True))
    def image(req):
        path=assets/req.request.url.split('/exam-booklets/')[-1]
        if not path.is_file():path=assets/'exam-booklets'/req.request.url.split('/exam-booklets/')[-1]
        req.fulfill(path=path) if path.is_file() else req.fulfill(status=404)
    pg.route('**/exam-booklets/**/*.webp',image)
    pg.goto(url+'#home');pg.locator('#subject-select').select_option('politics-economics')
    btn=lambda s:pg.get_by_role('button',name=s,exact=True)
    card=pg.locator('.quiz-card')
    old=questions['2019-main-q14']
    pg.evaluate("""async qs=>{const {saveRound}=await import('./round-archive.mjs?v=2');await saveRound(
        {id:'old-source',endedAt:Date.now(),subject:'politics-economics',title:'旧問題',total:3,correct:1,attempted:3,duration:4},
        qs.map((q,i)=>({question:q,outcome:i===0,response:i===0?q.answer:8,solveMs:2000})));}""",[old,*(questions[k] for k in excluded)])
    pg.goto(url+'#round/old-source/0')
    expect(pg.get_by_text(old['answerNote']['summary'],exact=True)).to_be_visible()
    expect(pg.get_by_text('⑨',exact=True)).to_be_visible()
    pg.goto(url+'#round/old-source/1')
    expect(pg.get_by_text('当時の解答',exact=True)).to_be_visible()
    pg.goto(url+'#round/old-source')
    expect(pg.get_by_role('button',name='誤答を再練習',exact=True)).to_have_count(0)
    picks=dict(title='旧反転から再開',picks=[[q27,old_variant['prompt']],[q27,old_variant['prompt']]],pos=0,answers=[[0,1]],outcomes=[[0,True]],drafts=[],times=[],elapsed=0,roundId='corrected-graph',subject='politics-economics')
    pg.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,picks]);pg.goto(url+'#quiz');pg.reload(wait_until='domcontentloaded')
    expect(card.locator('.prompt')).to_contain_text('売上の小さい方')
    btn('次の問題').click()
    expect(card.locator('.prompt')).to_contain_text('資本金の小さい方')
    expect(card).not_to_contain_text('横軸は売上順ではなく')
    expect(card.locator('.seikei-source-figure img')).to_be_visible()
    assert card.locator('.seikei-source-figure img').evaluate('img=>img.complete&&img.naturalWidth>0')
    btn('× 誤り').click()
    expect(card).to_contain_text('横軸は売上順ではなく')
    expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    btn('結果を見る').click();expect(pg.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    pg.goto(url+'#round/corrected-graph/0');expect(pg.locator('.prompt')).to_contain_text('売上の小さい方')
    pg.close()
    for i,(short,reason,number) in enumerate(released):
        pg=b.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
        pg.set_default_timeout(15000)
        pg.route('**/exam-booklets/**/*.webp',image)
        card=pg.locator('.quiz-card')
        for addon in ['politics-economics-applied.json','politics-economics-dec18-check.json','politics-economics-choice-practice.json']:
            pg.route('**/'+addon+'*',lambda req:req.fulfill(json={'sections':[]}))
        q=questions[short]
        qs=[q]+([questions[id] for id in excluded] if not i else [])
        pg.route('**/politics-economics.json*',lambda req:req.fulfill(json={'sections':[{'id':'one','title':'原題','collection':'センター試験 本試験','questions':qs}],'booklets':bank['booklets']}))
        pg.goto(url+'#home',wait_until='domcontentloaded')
        pg.locator('#subject-select').select_option('politics-economics')
        btn('練習を始める').click()
        expect(card.locator('.prompt')).to_have_text(q['prompt'])
        expect(card.locator('button.choice')).to_have_count(number)
        expect(card).not_to_contain_text(reason)
        img=card.locator('.booklet-page');expect(img).to_be_visible()
        assert img.evaluate('img=>img.complete&&img.naturalWidth>0')
        assert img.get_attribute('src').endswith(f"/{q['booklet']['id']}/{q['booklet']['page']}.webp")
        btn(q['choices'][q['answer']]).click()
        expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
        expect(card).to_contain_text(reason)
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if not i:
            expect(btn('結果を見る')).to_be_visible()
            pg.locator('#nav-stats').click();pg.get_by_text('アーカイブ済みの教材',exact=True).click()
            expect(pg.get_by_text('出題休止（制度変更）',exact=True)).to_be_visible()
        pg.close()
    b.close()
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:run(p,f'http://127.0.0.1:{server.server_port}/')
    print('375px: actual 2011 graph/2019 booklet image, corrected six sources, archived opt-out and old snapshots.')
