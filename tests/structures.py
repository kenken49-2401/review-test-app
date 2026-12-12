"""Exercise the actual editor, deriving a sequence of clicks for every target."""
import os
import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    for width, scheme in [(360,'light'), (1280,'dark')]:
        p = browser.new_page(viewport=dict(width=width,height=800),color_scheme=scheme)
        p.set_default_timeout(5000)
        p.on('pageerror',lambda e: print('ERROR',e,flush=True))
        p.goto(sys.argv[1])
        def click(name):
            p.get_by_role('button',name=name,exact=True).click()
        p.locator('#nav-structure').click()
        expect(p.locator('#nav-notes')).to_have_count(0)
        click('まとめて練習')
        qs = p.evaluate("async () => (await import('./structure-sets.mjs')).default.flatMap(s=>s.questions)")
        for index,q in enumerate(qs):
            expect(p.locator('.prompt')).to_have_text(q['prompt'])
            print(width,q['id'],flush=True)
            g=q['structure']
            edges=g['bonds']
            order=[]
            if len(edges)==len(g['atoms']):
                a,b,_=edges[-1]
                def path(i, seen):
                    if i == a: return seen+[i]
                    for x,y,_ in edges[:-1]:
                        if i not in (x,y): continue
                        j = x if i == y else y
                        if j not in seen:
                            route = path(j,seen+[i])
                            if route: return route
                order=path(b,[])
                aromatic=sum(n==2 for i,j,n in edges if i in order and j in order)==3
                click('ベンゼン環' if aromatic else f'{len(order)}員環')
                if not aromatic:
                    for i,j,n in edges:
                        if i in order and j in order and n==2:
                            p.locator('.mol-bond').nth(order.index(i)).click()
            else:
                click('＋ '+g['atoms'][0][0])
                order=[0]
            if index==0:
                click('戻す')
                p.locator('.mol-bond').first.click()
                if os.getenv('SHOTS'): p.screenshot(path=os.getenv('SHOTS')+f'/{width}.png')
            while len(order)<len(g['atoms']):
                i,j,n=next((i,j,n) for i,j,n in edges if (i in order)!=(j in order))
                if j in order: i,j=j,i
                p.locator('.mol-atom').nth(order.index(i)).click()
                click('＋ '+g['atoms'][j][0])
                order.append(j)
                for _ in range(n-1): p.locator('.mol-bond').last.click()
            click('構造を採点')
            expect(p.locator('.feedback')).to_have_attribute('data-result','correct')
            expect(p.locator('.explanation')).to_contain_text(q['compound'])
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),q['id']
            click('結果を見る' if index==len(qs)-1 else '次の問題')
        expect(p.get_by_text('30 / 30問正解',exact=True)).to_be_visible()
        click('構造決定に戻る')
        expect(p.get_by_text('正解済み 30 / 30 問',exact=True)).to_be_visible()
        p.locator('.catalog-group summary').first.click()
        p.locator('.section-link').first.click()
        click('分からない')
        click('結果を見る')
        click('誤答を順に見る（1問）')
        expect(p.locator('.feedback')).to_have_attribute('data-result','wrong')
        print('PASS',width,scheme,'all 30 drawings, grading, progress and review',flush=True)
        p.close()
    browser.close()
