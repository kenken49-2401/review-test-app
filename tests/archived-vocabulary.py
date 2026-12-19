from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os, re

root = Path(__file__).resolve().parents[1]

def verify(p, url):
    browser = p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(12000)
    writes = []
    errors = []
    page.on('request', lambda r:writes.append(r.url) if r.method in ('POST','PUT','PATCH') else None)
    page.on('pageerror', lambda e:errors.append(str(e)))
    # Synthetic prior answer to a real question, with prior attempts and an
    # active review flag. No real user credentials or history are involved.
    page.add_init_script("""{
        const day = new Date();
        const p = n => String(n).padStart(2,'0');
        const date = [day.getFullYear(),p(day.getMonth()+1),p(day.getDate())].join('-');
        localStorage.setItem('review-test-app:history:v1', JSON.stringify({
            's-tekki-check-1-translation': {attempts:3, correct:1, lastCorrect:false,
            review:{marked:true}, days:{[date]:[3,1,6000]}}
        }));
    }""")
    page.goto(url+'#home',wait_until='domcontentloaded')
    english = page.locator('#subject-select')
    expect(english).to_have_value('english')
    home = page.locator('.section-group>summary')
    assert any(s.startswith('鉄壁') for s in home.all_text_contents())
    assert not any('鉄壁 確認テスト' in s for s in home.all_text_contents())
    page.locator('.practice-scope>summary').click()
    names=page.locator('.practice-scope .scope-choice>span').all_text_contents()
    assert '鉄壁' in names and '鉄壁 確認テスト' not in names
    archived,live,original_history=page.evaluate("""async () => {
        const {vocabularyTests} = await import('./vocabulary-tests.mjs?v=2');
        const book = await (await fetch('./questions.json?v=10')).json();
        const {saveRound} = await import('./round-archive.mjs?v=1');
        if (vocabularyTests.length!==50 || new Set(vocabularyTests.flatMap(s=>s.questions.map(q=>q.id))).size!==1000)
            throw Error('archived bank lost questions');
        const q = vocabularyTests[0].questions[0];
        const current = book.sections.find(s=>s.id==='s1').questions[0];
        const first = {question:q, section:'Chapter 1', response:false,draft:'旧解答',outcome:false,review:true};
        const latest={question:current, section:'鉄壁', response:-1,outcome:false};
        const meta={endedAt:Date.now(),subject:'english',title:'鉄壁 確認テスト・検証',correct:0,duration:14};
        await saveRound({...meta,id:'archive-tekki-unit',total:1,attempted:1},[first]);
        await saveRound({...meta,id:'archive-tekki-mixed',total:2,attempted:2},[first,latest]);
        return [q,current,localStorage.getItem('review-test-app:history:v1')];
    }""")
    page.locator('#nav-stats').click()
    page.locator('.daily select').select_option('english')
    expect(page.locator('.daily .day-metrics strong').first).to_have_text('1問')
    expect(page.locator('.daily .day-metrics')).to_contain_text('33%')
    assert '鉄壁 確認テスト' not in page.locator('.score-progress').inner_text()
    page.get_by_text('アーカイブ済みの教材',exact=True).click()
    stats_group=page.locator('.score-group').filter(has_text='鉄壁 確認テスト')
    stats_group.locator('summary').first.click()
    stats_group.get_by_role('heading',name='Chapter 1',exact=True).click()
    expect(stats_group.get_by_text('33%（1/3）')).to_be_visible()
    expect(stats_group.get_by_role('button',name='解く')).to_have_count(0)
    page.get_by_text('過去の演習結果',exact=True).click()
    page.get_by_role('button',name=re.compile(r'0 . 1問正解')).click()
    b=lambda name:page.get_by_role('button',name=name,exact=True)
    expect(b('誤答を再練習')).to_have_count(0)
    b('誤答を順に見る（1問）').click()
    expect(page.locator('.prompt')).to_have_text(archived['prompt'])
    expect(page.get_by_role('heading',name='当時の解答').locator('+ p')).to_have_text('旧解答')
    b('成績に戻る').click()
    page.get_by_role('button',name=re.compile(r'0 . 2問正解')).click()
    b('誤答を再練習').click()
    assert page.locator('.quiz-card').inner_text().count(archived['prompt'])==0
    expect(page.locator('.quiz-card')).to_contain_text('1 / 1問')
    assert original_history == page.evaluate("localStorage.getItem('review-test-app:history:v1')")
    assert not writes,writes
    assert not errors,errors
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    browser.close()

if __name__=='__main__':
    with sync_playwright() as p:
        if (url:=os.environ.get('QUIZ_URL')):
            verify(p,url)
        else:
            with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                verify(p,f'http://127.0.0.1:{server.server_port}/')
    print('390px: only confirmation tests archived, 50 chapters/1,000 questions intact, normal Iron Wall and read-only histories retained, active-only retry')
