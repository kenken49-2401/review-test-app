from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re
import json
root=Path(__file__).resolve().parents[1]
key='review-test-app:politics-choice:run:v1'
prefix='s-center-seikei-2019-follow-q14-tf-'
pack=json.loads((root/'politics-economics-choice-variants.json').read_text())['variants']

def run(p,url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    pg=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark')
    pg.set_default_timeout(12000)
    pg.goto(url+'#home',wait_until='domcontentloaded')
    pg.locator('#subject-select').select_option('politics-economics')
    ids=[prefix+str(i) for i in (3,3,4,4)]
    picks=[[q,pack[q]['prompt'] if i%2==0 else None] for i,q in enumerate(ids)]
    saved=dict(title='単一判定の公開検証',picks=picks,pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId='single-judgment-test',subject='politics-economics')
    pg.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,saved])
    pg.goto(url+'#quiz');pg.reload(wait_until='domcontentloaded')
    card=pg.locator('.quiz-card')
    b=lambda name:pg.get_by_role('button',name=name,exact=True)
    assert pg.locator('html').get_attribute('data-theme')=='dark'
    for i,right in enumerate(['○ 正しい','× 誤り','× 誤り','○ 正しい']):
        expect(card.locator('.prompt')).to_contain_text('従来製品の品質向上だけ' if i==0 else '品質向上だけ' if i==1 else '別の成長事業' if i==3 else '従来製品の品質改善だけ')
        expect(card).not_to_contain_text('原題の前提を補足で見る')
        expect(card).not_to_contain_text('再構築の例になっているか')
        assert pg.evaluate('document.documentElement.scrollWidth===innerWidth')
        expect(card.locator('.seikei-diversification-contrast')).to_have_count(0)
        if i%2==0:
            expect(card).not_to_contain_text('A社は既存の基幹事業')
        else:
            expect(card).to_contain_text('A社は既存の基幹事業')
        b(right).click()
        expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
        expect(card.locator('.seikei-diversification-contrast')).to_contain_text('別の事業を新設')
        if i==0:
            pg.reload(wait_until='domcontentloaded')
            expect(card.locator('.prompt')).to_have_text(pack[ids[0]]['prompt'])
            expect(card.locator('.feedback')).to_have_attribute('data-result','correct')
            expect(card.locator('.seikei-diversification-contrast')).to_be_visible()
        if i+1<4: b('次の問題').click()
    b('結果を見る').click()
    expect(pg.get_by_text('成績に保存済み（この端末）')).to_be_visible()
    pg.locator('#nav-stats').click()
    pg.get_by_text('過去の演習結果',exact=True).click()
    pg.get_by_role('button',name=re.compile('4問正解')).click()
    b('問題を見る').first.click()
    expect(pg.locator('.prompt')).to_have_text(pack[ids[0]]['prompt'])
    expect(pg.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text('○ 正しい')
    expect(pg.locator('.seikei-diversification-contrast')).to_be_visible()
    expect(pg.locator('#app')).not_to_contain_text('原題の前提を補足で見る')
    browser.close()

if __name__=='__main__':
    with sync_playwright() as p:
        if (url:=os.environ.get('QUIZ_URL')):
            run(p,url)
        else:
            with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                run(p,f'http://127.0.0.1:{server.server_port}/')
    print('390px dark: business-case original and reverse grading, resume, saved result, and feedback-only contrast passed')
