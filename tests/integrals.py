import os,sys,json,base64
from playwright.sync_api import sync_playwright,expect
assert sys.argv[1].startswith(('http://127.0.0.1:', 'http://localhost:'))
pages=json.load(open('integral-pages.json'))
assert len(pages)==100
for pair in pages:
    assert len(pair)==2
    for width,code in pair:
        assert int.from_bytes(base64.b64decode(code)[16:20],'big')==width
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ['CHROMIUM'], args=['--no-sandbox'])
    for width,mode in [(360,'dark'),(1280,'light')]:
        p=b.new_page(viewport=dict(width=width,height=800),color_scheme=mode)
        p.set_default_timeout(9000)
        p.on('pageerror',lambda err:print(err,flush=True))
        p.goto(sys.argv[1])
        p.locator('#subject-select').select_option('mathematics')
        def click(name): p.get_by_role('button',name=name,exact=True).click()
        def resume():
            click('中断して保存')
            btn=p.get_by_role('button',name='積分を再開')
            expect(btn).to_be_visible()
            p.reload()
            btn.click()
        click('積分100問を始める')
        field=p.locator('.exam-fields input')
        field.fill('x')
        click('²')
        expect(field).to_have_value('x²')
        click('解答を表示')
        expect(p.locator('.integral-image')).to_have_count(2)
        click('正解として記録')
        click('次の問題')
        click('√()')
        click('x')
        resume()
        expect(field).to_have_value('√(x)')
        click('前の問題')
        expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
        expect(p.get_by_role('button',name='正解として記録',exact=True)).to_have_count(0)
        click('次の問題')
        click('解答を表示')
        resume()
        expect(field).to_be_disabled()
        click('不正解として記録')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate('JSON.parse(localStorage["integral100-draft-v1"]).answers.length')==2
        print('PASS integral',width,flush=True)
        p.close()
    b.close()
