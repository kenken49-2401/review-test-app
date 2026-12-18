from skip import Quiet, partial, ThreadingHTTPServer, Path, Thread, expect, sync_playwright, os
import json
root=Path(__file__).resolve().parents[1]
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
  Thread(target=server.serve_forever,daemon=True).start()
  with sync_playwright() as p:
   browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark')
   page.set_default_timeout(15000)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   history={'s-center-seikei-2011-main-q13-tf-2':{'attempts':1,'correct':1,'lastCorrect':True}}
   page.add_init_script("localStorage.setItem('review-test-app:history:v1',"+json.dumps(json.dumps(history))+");")
   page.goto(f'http://127.0.0.1:{server.server_port}/')
   page.locator('#subject-select').select_option('politics-economics')
   page.locator('.practice-scope > summary').click()
   tree=page.locator('.practice-scope')
   tree.get_by_role('button',name='センター試験 テーマ別・選択肢別を展開',exact=True).click()
   tree.get_by_role('button',name='国内政治・法を展開',exact=True).click()
   foreign=tree.locator('.scope-choice').filter(has_text='外国の政治制度・各国比較')
   party=tree.locator('.scope-choice').filter(has_text='日本の政党史・政権交代')
   expect(foreign.locator('.catalog-progress')).to_have_text('正解済み 0 / 45 問')
   expect(party.locator('.catalog-progress')).to_have_text('正解済み 1 / 31 問')
   tree.get_by_role('button',name='選択をクリア').click()
   foreign.locator('input').check()
   expect(page.locator('.practice-target')).to_contain_text('45問')
   party.locator('input').check()
   expect(page.locator('.practice-target')).to_contain_text('76問')
   foreign.locator('input').uncheck()
   expect(page.locator('.practice-target')).to_contain_text('31問')
   page.get_by_role('button',name='練習を始める',exact=True).click()
   expect(page.locator('.prompt')).to_be_visible()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert not errors, errors
   browser.close()
 print('mobile topic selection, history progress, practice start: pass')
