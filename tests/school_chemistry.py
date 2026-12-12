import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

assert sys.argv[1].startswith(('http://127.0.0.1:', 'http://localhost:'))
data=json.loads((Path(__file__).resolve().parents[1]/'chemistry.json').read_text())
variants=data['practiceVariants']
bank={q['id']:q for s in data['sections'] for q in s['questions']}
for key,v in variants.items():
    assert v['answer']!=bank[key]['answer']
    assert v['prompt']!=bank[key]['prompt'] and v['explanation']
    assert 'という記述には誤りがある' not in v['prompt'] and '引用部分' not in v['explanation']
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox'])
    for width,mode in [(360,'dark'),(1280,'light')]:
        p=browser.new_page(viewport=dict(width=width,height=800),color_scheme=mode)
        p.set_default_timeout(8000)
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('chemistry')
        units=p.evaluate("async()=> (await import('./school-chemistry.mjs?v=1')).schoolChemistry")
        ids=set()
        for unit in units:
            for q in unit['questions']:
                assert q['id'] not in bank and q['id'] not in ids
                ids.add(q['id'])
                assert len(set(q['choices']))==4 and q['explanation'] and q['difficulty'] in [1,2,3]
        assert len(ids)==36
        def start(group,title):
            g=p.locator('.section-group').filter(has_text=group)
            if not g.evaluate('e=>e.open'):g.locator('summary').first.click()
            t=g.locator('.section-topic').filter(has_text=title).first
            if not t.evaluate('e=>e.open'):t.locator('summary').first.click()
            t.locator('.section-link').filter(has_text=title).first.click()
            p.get_by_role('button',name='すべて（').first.click()
        start('学校の化学','可塑剤とプラスチック')
        for i,q in enumerate(units[0]['questions']):
            if i:p.get_by_role('button',name='次の問題').click()
            p.get_by_role('button',name=q['choices'][0],exact=True).click()
            expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
            expect(p.locator('.explanation').last).to_contain_text(q['explanation'])
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.goto(sys.argv[1]+'#home')
        p.evaluate('()=>{Math.random=()=>0.1}')
        start('2020年度 センター試験','2020年度 センター試験・理論')
        for k in ['s-chem2020-d1-q2-o'+str(i) for i in range(1,5)]:
            v=variants[k]
            expect(p.locator('.prompt')).to_have_text(v['prompt'])
            p.locator('button.choice').nth(v['answer']).click()
            expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
            p.get_by_role('button',name='次の問題').click()
        print('PASS',width,mode,flush=True)
        p.close()
    browser.close()
