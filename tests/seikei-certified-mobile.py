"""Test the real bank, including alternate-only amendments and split originals."""
from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os
import json
root=Path(__file__).resolve().parents[1]
solo='s-center-seikei-2011-main-q31-tf-2'
split='s-center-seikei-2012-follow-q11-matching-part-1'
key='review-test-app:politics-choice:run:v1'
alts=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants']
def run(p,url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
    page.set_default_timeout(12000)
    b=lambda text:page.get_by_role('button',name=text,exact=True)
    page.goto(url+'#home');page.locator('#subject-select').select_option('politics-economics')
    draft=dict(title='検証',picks=[[solo,None],[solo,alts[solo]['prompt']],[split,None]],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId='verified-batch4',subject='politics-economics')
    page.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,draft]);page.goto(url+'#quiz');page.reload(wait_until='domcontentloaded')
    card=page.locator('.quiz-card')
    def lesson(text):
        expect(card.locator('.seikei-principle')).to_contain_text(text)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    expect(card.locator('.prompt')).to_have_text('GNIは534兆円である')
    expect(card.locator('.seikei-principle')).to_have_count(0)
    b('○ 正しい').click();expect(card).to_contain_text('海外純所得18')
    expect(card.locator('.seikei-principle')).to_have_count(0)
    b('次の問題').click();expect(card.locator('.seikei-principle')).to_have_count(0)
    b('× 誤り').click();expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    lesson('27−9');b('次の問題').click()
    expect(card.locator('.seikei-principle')).to_have_count(0)
    b('家計').click();expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
    lesson('何を渡した対価か')
    b('結果を見る').click();expect(page.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    page.route('**/seikei-principles.json*',lambda req:req.fulfill(status=404))
    page.goto(url+'#round/verified-batch4/1');page.reload(wait_until='domcontentloaded')
    expect(page.locator('.seikei-principle')).to_contain_text('27−9')
    page.goto(url+'#round/verified-batch4/0')
    expect(page.locator('.seikei-principle')).to_have_count(0)
    expect(page.locator('#app')).to_contain_text('海外純所得18')
    browser.close()
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:run(p,f'http://127.0.0.1:{server.server_port}/')
    print('375px: actual alternate-only note hidden until marking, base explanation untouched, split form preserved in older archived result.')
