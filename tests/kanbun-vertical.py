"""Browser fixture, deliberately not teaching material or an original extract."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
site=Path(__file__).resolve().parents[1]
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(site)))
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
    for width,height in [(375,667),(1024,768)]:
        page=br.new_page(viewport={'width':width,'height':height})
        page.route('**/fixture.html',lambda rt:rt.fulfill(content_type='text/html',body='<meta charset=utf-8><body></body>'))
        page.goto(f'http://127.0.0.1:{s.server_port}/fixture.html')
        page.evaluate("""async () => {
          document.body.innerHTML='<h2 class="prompt"></h2><h2 class="plain">通常問題</h2>';
          let l=document.createElement('link');l.rel='stylesheet';l.href='./style.css';document.head.append(l);await new Promise(r=>l.onload=r);
          const {renderKanbunPrompt:show}=await import('./kanbun-prompt.mjs');
          const question={prompt:'甲乙丙丁'.repeat(11),kanbunNotation:{targets:[1,2],marks:{0:'三',2:'一レ',5:'四'}}};
          const h=document.querySelector('h2');
          if(!show(h,question)||show(document.querySelector('.plain'),{prompt:'通常問題'}))throw Error('render guard');
          if(h.querySelectorAll('strong').length!==2||h.querySelectorAll('small').length!==3)throw Error('marks lost');
          const r=e=>e.getBoundingClientRect(), c=h.querySelectorAll('.kanbun-cell');
          if(r(c[0]).y>=r(c[1]).y||r(c[0]).x<=r(c[c.length-1]).x)throw Error('vertical flow');
          const p=r(c[0].querySelector('small')),g=r(c[0]);
          if(p.x>g.x+g.width/2||p.bottom<g.y+g.height/2)throw Error('kaeriten placement');
          if(getComputedStyle(c[1],'::after').borderRightStyle!=='solid')throw Error('target underline');
          if(document.documentElement.scrollWidth>innerWidth)throw Error('viewport overflow');
        }""")
        page.close()
    page=br.new_page(viewport={'width':375,'height':667})
    page.set_default_timeout(12000)
    fixture={'sections':[{'id':'kanbun-fixture-section','title':'検証用の設問','collection':'写真例文（検証）','questions':[{'id':'kanbun-fixture-q','kind':'exam-written','language':'ja','number':1,'instruction':'検証用','prompt':'甲乙丙丁','sampleAnswer':'検証用解答','kanbunNotation':{'targets':[2],'marks':{'0':'二','1':'一レ'}}}]}]}
    page.route('**/kanbun-photo-practice.json*',lambda rt:rt.fulfill(json=fixture))
    page.goto(f'http://127.0.0.1:{s.server_port}/#home',wait_until='domcontentloaded')
    page.locator('#subject-select').select_option('kanbun')
    page.locator('.section-group>summary').filter(has_text='写真例文（検証）').wait_for()
    assert not any('漢文・古典原文の短文練習' in t for t in page.locator('.section-group>summary').all_text_contents())
    page.locator('.section-group').evaluate_all("a=>a.forEach(e=>e.open=true)")
    page.locator('.section-link').filter(has_text='検証用の設問').click()
    page.get_by_role('button',name='すべて（1問）',exact=True).click()
    assert page.locator('.quiz-page strong.kanbun-cell').inner_text()=='丙'
    assert page.locator('.quiz-page .kanbun-point').all_text_contents()==['二','一レ']
    page.close()
    br.close()
s.shutdown()
print('Passed: vertical layout, kaeriten, target marks, fallback, and page width at 375 and 1024 px.')
