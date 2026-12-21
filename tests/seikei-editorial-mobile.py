"""The compiled bank reaches the normal mobile quiz and leaves old records intact."""
from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os
import json
root=Path(__file__).resolve().parents[1]
bank=json.loads((root/'politics-economics.json').read_text())
workbook_id='s-workbook-261204-theme-20-q11'
work_section=next(s for s in bank['sections'] if any(q['id']==workbook_id for q in s['questions']))
work_q=next(q for q in work_section['questions'] if q['id']==workbook_id)
key='review-test-app:politics-choice:run:v1'
old='ソ連のゴルバチョフは、米国との対立の中で平和共存を掲げた。'
fix_id='s-center-seikei-2010-main-q11-tf-3'
prior_id='s-center-seikei-2017-follow-q27-tf-3'
card_old={'id':fix_id,'prompt':old,'choices':['○ 正しい','× 誤り'],'answer':1,'explanation':'保存当時の説明をここで保持。'}
def run(p,url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
    page.set_default_timeout(12000)
    b=lambda s:page.get_by_role('button',name=s,exact=True)
    page.goto(url+'#home')
    page.locator('#subject-select').select_option('politics-economics')
    page.evaluate("""async q=>{const {saveRound}=await import('./round-archive.mjs?v=2');
          await saveRound({id:'old-fixed',endedAt:Date.now(),subject:'politics-economics',title:'旧版の検証',total:1,correct:1,attempted:1,duration:5},
          [{question:q,outcome:true,response:1,review:false,solveMs:5000}]);}""",card_old)
    page.goto(url+'#round/old-fixed/0')
    expect(page.locator('.prompt')).to_have_text(old)
    expect(page.locator('#app')).to_contain_text('保存当時の説明をここで保持。')
    def start():
        draft=dict(title='検証',picks=[[fix_id,old],[fix_id,old],[prior_id,None]],pos=0,answers=[[0,1]],outcomes=[[0,True]],drafts=[],times=[],elapsed=0,roundId='editorial-new',subject='politics-economics')
        page.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,draft])
        page.goto(url+'#quiz');page.reload(wait_until='domcontentloaded')
    card=page.locator('.quiz-card')
    start()
    expect(card.locator('.prompt')).to_have_text(old)
    expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    b('次の問題').click()
    expect(card.locator('.prompt')).to_contain_text('1956年2月のソ連共産党第20回大会')
    expect(card).not_to_contain_text('この大会で平和共存を掲げたのはフルシチョフ')
    b('× 誤り').click()
    expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    expect(card).to_contain_text('この大会で平和共存を掲げたのはフルシチョフ')
    b('次の問題').click()
    b('× 誤り').click()
    expect(card.locator('.seikei-principle')).to_contain_text('この説明に近いのは国民純福祉')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    b('結果を見る').click()
    expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    page.goto(url+'#round/editorial-new/0')
    expect(page.locator('.prompt')).to_have_text(old)
    page.goto(url+'#round/editorial-new/1')
    expect(page.locator('.prompt')).to_contain_text('1956年2月')
    page.goto(url+'#round/old-fixed/0');page.reload(wait_until='domcontentloaded')
    expect(page.locator('.prompt')).to_have_text(old)
    expect(page.locator('#app')).to_contain_text('保存当時の説明をここで保持。')
    page.route('**/politics-economics.json*',lambda req:req.fulfill(json={'sections':[{**work_section,'questions':[work_q]}]}))
    for name in ['politics-economics-applied.json','politics-economics-dec18-check.json','politics-economics-choice-practice.json']:
        page.route('**/'+name+'*',lambda req:req.fulfill(json={'sections':[]}))
    page.goto(url+'#home');page.reload(wait_until='domcontentloaded')
    page.locator('#subject-select').select_option('politics-economics')
    b('練習を始める').click()
    expect(card.locator('.prompt')).to_contain_text('2,000人以上の有権者の署名')
    b('○').click()
    expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    expect(card).to_contain_text('50分の1')
    for suffix,feedback in [('35-q6','労働供給曲線が左に動き'),('47-q2','大陸欧州型は保険料の比重が高い')]:
        qid='s-workbook-261204-theme-'+suffix
        section=next(s for s in bank['sections'] if any(q['id']==qid for q in s['questions']))
        question=next(q for q in section['questions'] if q['id']==qid)
        page.unroute('**/politics-economics.json*')
        page.route('**/politics-economics.json*',lambda req:req.fulfill(json={'sections':[{**section,'questions':[question]}]}))
        page.goto(url+'#home');page.reload(wait_until='domcontentloaded')
        page.locator('#subject-select').select_option('politics-economics')
        b('練習を始める').click()
        if suffix=='35-q6':expect(card.locator('.prompt')).to_contain_text('時間あたりの賃金')
        b('×').click()
        expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
        expect(card).to_contain_text(feedback)
    if 's-center-seikei-2010-main-q1' in json.loads((root/'seikei-principles.json').read_text())['items']:
        qid='s-center-seikei-2010-main-q1'
        section=next(s for s in bank['sections'] if any(q['id']==qid for q in s['questions']))
        question=next(q for q in section['questions'] if q['id']==qid)
        page.unroute('**/politics-economics.json*')
        page.route('**/politics-economics.json*',lambda req:req.fulfill(json={'sections':[{**section,'questions':[question]}],'booklets':bank['booklets']}))
        page.goto(url+'#home');page.reload(wait_until='domcontentloaded')
        page.locator('#subject-select').select_option('politics-economics')
        b('練習を始める').click()
        expect(card.locator('.seikei-principle')).to_have_count(0)
        b(question['choices'][question['answer']]).click()
        expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
        expect(card.locator('.seikei-principle')).to_contain_text('横軸は自治体自身の税収')
    browser.close()
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:run(p,f'http://127.0.0.1:{server.server_port}/')
    print('375px dark: new/old in-flight forms, immutable prior archive, prior NNW data, actual workbook prompt and original feedback.')
