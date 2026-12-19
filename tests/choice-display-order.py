"""Mobile quiz entry with the real 2019 supplementary economics family.

Set QUIZ_URL to test the published website, including the unchanged actual
question bank. No authenticated/synced state is read or created.
"""
from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json

root=Path(__file__).resolve().parents[1]
target='s-center-seikei-2019-follow-q1-matching-part-2'
test_id='s-center-seikei-2019-follow-q1-matching-part-1'
key='review-test-app:politics-choice:run:v1'

def run(p, url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    for symbol, expected, answer_index in [('イ','wrong',0),('ア','correct',2)]:
        ctxt=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        pg=ctxt.new_page()
        pg.set_default_timeout(15000)
        errors=[]; pg.on('pageerror',lambda e:errors.append(str(e)))
        made_writes=[]; pg.on('request',lambda r:made_writes.append(r.url) if r.method in ('PUT','POST','PATCH') else None)
        b=lambda name:pg.get_by_role('button',name=name,exact=True)
        pg.goto(url+'#home',wait_until='domcontentloaded')
        pg.locator('#subject-select').select_option('politics-economics')
        if symbol=='ア':
            pg.evaluate("""(id) => localStorage.setItem('review-test-app:answer-overrides:v1', JSON.stringify({[id]:{type:'choice',answer:2}}))""",target)
        saved=dict(title='表示と採点の検証',picks=[[target,None],[test_id,None]],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId='label-test',subject='politics-economics')
        pg.evaluate('(data)=>sessionStorage.setItem(data[0],JSON.stringify(data[1]))',[key,saved])
        pg.goto(url+'#quiz'); pg.reload(wait_until='domcontentloaded')
        expect(pg.locator('.prompt')).to_contain_text('経済思想家Bの著書はどれか')
        expect(pg.locator('.quiz-card')).to_contain_text('資本論')
        expect(pg.locator('.choices .choice')).to_have_text(['ア','イ','ウ'])
        b(symbol).click()
        expect(pg.locator('.feedback')).to_have_attribute('data-result',expected)
        expect(pg.locator('.choices .choice.is-correct')).to_have_text('ア')
        assert pg.evaluate('(k)=>JSON.parse(sessionStorage.getItem(k)).answers[0][1]',key)==answer_index
        pg.reload(wait_until='domcontentloaded')
        expect(pg.locator('.feedback')).to_have_attribute('data-result',expected)
        expect(pg.locator('.choices .choice.is-correct')).to_have_text('ア')
        assert pg.evaluate('document.documentElement.scrollWidth===innerWidth')
        if symbol=='イ':
            b('解答を編集').click()
            select=pg.get_by_role('dialog',name='解答を編集').locator('select')
            assert select.locator('option').evaluate_all('(os)=>os.map(o=>[o.text,o.value])')==[['ア','2'],['イ','0'],['ウ','1']]
            b('キャンセル').click()
        b('次の問題').click(); b('ウ').click(); b('結果を見る').click()
        expect(pg.get_by_text('成績に保存済み（この端末）')).to_be_visible()
        pg.locator('#nav-stats').click(); pg.reload(wait_until='domcontentloaded')
        pg.locator('summary').get_by_text('過去の演習結果',exact=True).click()
        pg.get_by_role('button',name=re.compile('2問正解')).click()
        b('問題を見る').first.click()
        expect(pg.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text(symbol)
        expect(pg.get_by_role('heading',name='模範解答').locator('+ p')).to_have_text('ア')
        assert not made_writes,made_writes
        assert not errors,errors
        ctxt.close()
    pg=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    examples=[(['C','A','B'],['A','B','C'],1),(['③','①','②'],['①','②','③'],1),
        (['rice','wheat','corn'],['rice','wheat','corn'],2),
        (['○ 正しい','× 誤り'],['○ 正しい','× 誤り'],1)]
    fixture={'sections':[{'id':'order-test','title':'表示検証','questions':[
        dict(id=f'test-choice-order-{i}',kind='multiple',prompt='検証 '+str(i),choices=choices,answer=answer)
        for i,(choices,_,answer) in enumerate(examples)
    ]}]}
    pg.route(re.compile(r'/physics\.json(?:\?|$)'),lambda r:r.fulfill(json=fixture))
    pg.goto(url+'#home',wait_until='domcontentloaded')
    pg.locator('#subject-select').select_option('physics')
    pg.get_by_role('button',name='練習を始める',exact=True).click()
    for i,(choices,visible,answer) in enumerate(examples):
        expect(pg.locator('.choices .choice > span:last-child')).to_have_text(visible)
        pg.locator('.choices .choice').nth(visible.index(choices[answer])).click()
        expect(pg.locator('.feedback')).to_have_attribute('data-result','correct')
        if i+1<len(examples): pg.get_by_role('button',name='次の問題',exact=True).click()
    browser.close()

if __name__=='__main__':
    with sync_playwright() as p:
        if (url:=os.environ.get('QUIZ_URL')):
            run(p,url)
        else:
            with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                run(p,f'http://127.0.0.1:{server.server_port}/')
    print('390px: actual economist B choice ordering, original-index grading, reload, edit values, archived response and no remote writes')
