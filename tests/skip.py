"""Exercise the ordinary quiz entry point with synthetic questions and no real history."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright
import os
import re

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

def test(page, url):
    page.route(re.compile(r'/physics\.json(?:\?|$)'), lambda r:r.fulfill(json={
        'sections':[{'id':'s1','title':'Synthetic','questions':[
            {'id':f'fake-{i}','kind':'multiple','prompt':f'Question {i}', 'choices':['Yes','No'],'answer':0}
            for i in range(2)]}]}))
    writes = []
    page.on('request', lambda r: writes.append(r.url) if r.method in ('POST','PUT','PATCH') else None)
    page.goto(url)
    page.locator('#subject-select').select_option('physics')
    btn = lambda x:page.get_by_role('button',name=x,exact=True)
    btn('練習を始める').click()
    before = page.evaluate("localStorage.getItem('review-test-app:history:v1')")
    first = page.locator('.prompt').inner_text()
    btn('問題を飛ばす').click()
    second = page.locator('.prompt').inner_text()
    assert first != second
    btn('前の問題').click()
    expect(page.locator('.prompt')).to_have_text(first)
    btn('問題を飛ばす').click()
    btn('問題を飛ばす').click()
    expect(page.get_by_text('0 / 0問正解 · 未回答 2問')).to_be_visible()
    expect(btn('未回答の2問を練習')).to_be_visible()
    assert page.evaluate("localStorage.getItem('review-test-app:history:v1')") == before
    btn('1問目の問題を見る').click()
    expect(page.locator('.prompt')).to_have_text(first)
    page.locator('button.choice').first.click()
    btn('結果一覧に戻る').click()
    expect(page.get_by_text('1 / 1問正解 · 未回答 1問')).to_be_visible()
    btn('未回答の1問を練習').click()
    expect(page.locator('.prompt')).to_have_text(second)
    btn('分からない').click()
    btn('結果を見る').click()
    expect(page.locator('.quiz-result-row')).to_contain_text('× 不正解')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not writes, writes
    # A diagram is a single grouped worksheet: skip the whole worksheet, then reopen it.
    page.route(re.compile(r'/physics\.json(?:\?|$)'), lambda r:r.fulfill(json={
        'sections':[{'id':'diagram-demo','title':'Synthetic diagram','questions':[
            {'id':f'diag-{i}', 'number':i+1, 'diagram':'face','kind':'multiple',
             'prompt':'Face','choices':['Eye','Ear'],'answer':i} for i in range(2)]}]}))
    page.goto(url + '#home')
    page.reload()
    page.locator('#subject-select').select_option('physics')
    btn('練習を始める').click()
    expect(page.locator('.diagram-rows select')).to_have_count(2)
    history = page.evaluate("localStorage.getItem('review-test-app:history:v1')")
    btn('問題を飛ばす').click()
    expect(page.get_by_text('0 / 0問正解 · 未回答 2問')).to_be_visible()
    assert page.evaluate("localStorage.getItem('review-test-app:history:v1')") == history
    btn('2問目の問題を見る').click()
    page.locator('.diagram-rows select').nth(0).select_option('0')
    page.locator('.diagram-rows select').nth(1).select_option('1')
    btn('答え合わせ').click()
    btn('結果一覧に戻る').click()
    expect(page.get_by_text('2 / 2問正解')).to_be_visible()
    assert not writes, writes

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path(__file__).resolve().parents[1])) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get('QUIZ_CHROMIUM'),args=['--no-sandbox'])
            page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
            page.set_default_timeout(6000)
            test(page,f'http://127.0.0.1:{server.server_port}/')
            browser.close()
    print('ordinary quiz skip: mobile pass')
