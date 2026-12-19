from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re

root=Path(__file__).resolve().parents[1]
key='review-test-app:politics-choice:run:v1'
tri='s-center-seikei-2012-follow-q11-matching-part-'
order=[tri+str(i) for i in range(1,5)]+[
    's-center-seikei-2010-main-q25-matching-part-1',
    's-center-seikei-2020-main-q21-matching-part-1',
    's-center-seikei-2020-follow-q34-matching-part-1',
    's-center-seikei-2017-main-q3-matching-part-1',
    's-center-seikei-2019-main-q30-matching-statement-1',
]

def run(p,url):
    browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark')
    page.set_default_timeout(12000)
    errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
    writes=[];page.on('request',lambda req:writes.append(req.url) if req.method in ('POST','PUT','PATCH') else None)
    page.goto(url+'#home',wait_until='domcontentloaded')
    page.locator('#subject-select').select_option('politics-economics')
    saved=dict(title='資料図公開検証',picks=[[i,None] for i in order],pos=0,answers=[],outcomes=[],drafts=[],times=[],elapsed=0,roundId='a-flow-smoke',subject='politics-economics')
    page.evaluate('(x)=>sessionStorage.setItem(x[0],JSON.stringify(x[1]))',[key,saved])
    page.goto(url+'#quiz');page.reload(wait_until='domcontentloaded')
    b=lambda n:page.get_by_role('button',name=n,exact=True)
    q=page.locator('.quiz-card')
    s=q.locator('figure.seikei-flow svg')
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    shadow=[]
    for i,answer in enumerate(['家計','企業',re.compile('^ア：'),re.compile('^ウ：')]):
        expect(q.locator('figcaption')).to_have_text('経済主体間の取引')
        expect(s).to_have_attribute('aria-label',re.compile('AはXからY、Bは政府からY'))
        expect(s.locator('text')).to_have_text(['政府','X','Y','A','B'])
        expect(s.locator('path[marker-end]')).to_have_count(6)
        assert q.locator('figure.seikei-flow').inner_text().count('商品・サービスの代金を払い')==0
        shadow.append(page.evaluate("document.documentElement.scrollWidth===innerWidth"))
        assert s.evaluate("(e)=>e.getBoundingClientRect().width>280 && getComputedStyle(e).backgroundColor==='rgb(20, 25, 31)'")
        if i==0:
            expect(q.locator('.prompt')).to_contain_text('Xはどの経済主体か')
            expect(q.locator('.feedback')).not_to_be_visible()
            expect(q.locator('.explanation')).not_to_be_visible()
        if folder:=os.environ.get('QUIZ_SCREENSHOTS'):
            q.screenshot(path=str(Path(folder)/f'seikei-2012-flow-{i+1}.png'))
        if i>=2:
            expect(q.locator('.choices .choice')).to_have_text([
                'ア：商品・サービスの代金を払い、労働力・土地・資本を提供する。',
                'イ：納税し、労働力を提供する。',
                'ウ：商品・サービスの代金を払い、補助金を交付する。'])
        pick=page.get_by_role('button',name=answer,exact=isinstance(answer,str))
        pick.click();expect(q.locator('.feedback')).to_have_attribute('data-result','correct')
        if i==0: expect(q.locator('.explanation')).to_contain_text('家計')
        b('次の問題').click()
    assert all(shadow)
    expect(q.locator('figcaption')).to_have_text('三つの経済主体とお金の流れ')
    expect(s).to_have_attribute('aria-label',re.compile('Aは企業からX、BはYからX、CはYから企業'))
    b('分からない').click(); b('次の問題').click()
    expect(q.locator('figcaption')).to_have_text('二国間貿易の決済')
    expect(s.locator('path[marker-end]')).to_have_count(8)
    expect(q.get_by_text(re.compile('銀行間の代金は'))).to_be_visible()
    if folder:=os.environ.get('QUIZ_SCREENSHOTS'):
        q.screenshot(path=str(Path(folder)/'seikei-2020-flow-banks.png'))
    b('分からない').click(); b('次の問題').click()
    expect(q.locator('figcaption')).to_have_text('製品が販売されるまでの流れ')
    expect(s.locator('text')).to_have_text(['A','製造','B','販売'])
    b('分からない').click(); b('次の問題').click()
    expect(q.locator('figure.seikei-source-figure:not(.seikei-flow) img')).to_be_visible()
    b('分からない').click(); b('次の問題').click()
    expect(q.locator('figure.seikei-fiscal-chart img')).to_be_visible()
    assert not writes,writes
    assert not errors,errors
    browser.close()

if __name__=='__main__':
    with sync_playwright() as p:
        if (url:=os.environ.get('QUIZ_URL')):
            run(p,url)
        else:
            with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                run(p,f'http://127.0.0.1:{server.server_port}/')
    print('390px dark: 4 shared flow diagrams, same correct answers, legible kana choices, existing figures retained')
