"""Ordinary mobile quiz and archived results; fake notes only in the intercepted response."""
from skip import Quiet,partial,ThreadingHTTPServer,Path,Thread,expect,sync_playwright,os,re
import json
root=Path(__file__).resolve().parents[1]
qid='s-center-seikei-2019-follow-q14-tf-3'
alt=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants'][qid]['prompt']
key='review-test-app:politics-choice:run:v1'

def run(p,url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':375,'height':812},is_mobile=True,has_touch=True,color_scheme='dark')
    pg=ctx.new_page();pg.set_default_timeout(18000)
    mode=['初版']
    def serve(req):
        if mode[0]=='404':req.fulfill(status=404,body='')
        else:req.fulfill(json={'version':1,'items':{qid:{'aa122fed':mode[0]+'原文の根拠。','aeff6210':mode[0]+'反転の根拠。'}}})
    pg.route('**/seikei-principles.json*',serve)
    pg.goto(url+'#home',wait_until='domcontentloaded')
    pg.locator('#subject-select').select_option('politics-economics')
    card=pg.locator('.quiz-card')
    b=lambda name:pg.get_by_role('button',name=name,exact=True)
    def start(uid):
        saved=dict(title='検証',picks=[[qid,None],[qid,alt]],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId=uid,subject='politics-economics')
        pg.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,saved]);pg.goto(url+'#quiz');pg.reload(wait_until='domcontentloaded')
    def finish():
        b('結果を見る').click();expect(pg.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    start('notes-on')
    for i,right in enumerate(['× 誤り','× 誤り']):
        expect(card.locator('.seikei-principle')).to_have_count(0)
        b(right).click()
        expect(card.locator('.feedback')).to_have_attribute('data-result','correct' if not i else 'wrong')
        expect(card.locator('.seikei-principle')).to_contain_text('初版'+('原文' if not i else '反転')+'の根拠。')
        expect(card.locator('.seikei-diversification-contrast')).to_be_visible()
        assert pg.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if not i:
            mode[0]='一時改訂';pg.reload(wait_until='domcontentloaded');expect(card.locator('.seikei-principle')).to_contain_text('初版原文の根拠。')
            mode[0]='初版';pg.reload(wait_until='domcontentloaded');b('次の問題').click()
    finish()
    mode[0]='新版'
    pg.goto(url+'#round/notes-on/1');pg.reload(wait_until='domcontentloaded')
    expect(pg.locator('.seikei-principle')).to_have_text('なぜそうなる？初版反転の根拠。')
    mode[0]='404'
    ctx=pg.context;newpage=ctx.new_page();pg.close();pg=newpage;pg.route('**/seikei-principles.json*',serve)
    pg.goto(url+'#home',wait_until='domcontentloaded');pg.locator('#subject-select').select_option('politics-economics');card=pg.locator('.quiz-card')
    start('notes-off')
    for i in range(2):
        b('分からない').click()
        expect(card.locator('.feedback')).to_be_visible()
        expect(card.locator('.seikei-principle')).to_have_count(0)
        if not i:b('次の問題').click()
    finish()
    mode[0]='新版'
    pg.goto(url+'#round/notes-off/0');pg.reload(wait_until='domcontentloaded')
    expect(pg.get_by_role('heading',name='当時の解答')).to_be_visible()
    expect(pg.locator('.seikei-principle')).to_have_count(0)
    browser.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:run(p,f'http://127.0.0.1:{server.server_port}/')
    print('375px dark: both polarities, right/wrong, reveal-only, immutable old/missing snapshots, optional pack 404.')
