"""在隔离的 Edge 配置中通过 file:// 测试，无网络依赖。"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, json, time

root = Path(__file__).resolve().parent.parent
out = root / 'test' / 'shots' / os.getenv('GAME_SHOTS','')
out.mkdir(exist_ok=True)
def game(page):
    page.set_default_timeout(6500)
    page.on('pageerror',lambda e: print('ERROR',e))
    page.on('console',lambda m: print('console',m.type,m.text) if m.type in ('warning','error') else None)
    page.goto((root / os.getenv('GAME_HTML','index.html')).as_uri(),timeout=30000)
    page.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
    page.wait_for_timeout(420)
def shot(page,name):
    page.wait_for_timeout(260)
    page.screenshot(path=out / (name+'.png'),animations='disabled',timeout=15000)
    print(name,page.locator('#game').get_attribute('data-view'))
def button(page,cmd):
    return page.locator('[data-cmd="'+cmd+'"]').filter(visible=True).first
def click(page,cmd):
    button(page,cmd).click()
    page.wait_for_timeout(55)
def state(page):
    return page.evaluate("JSON.parse(localStorage.getItem('dengyuan.v1.run'))")
def smoke():
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('TEST_BROWSER','msedge'),headless=True)
        page=browser.new_page(viewport={'width':1280,'height':720})
        page.on('pageerror',lambda e:errors.append(str(e)))
        game(page)
        shot(page,'title')
        click(page,'new')
        shot(page,'select')
        click(page,'help')
        shot(page,'help')
        page.keyboard.press('Escape')
        page.fill('#seed','1624')
        click(page,'start')
        shot(page,'room')
        page.keyboard.press('b')
        shot(page,'bag')
        click(page,'back')
        page.keyboard.press('m')
        shot(page,'map')
        page.keyboard.press('Escape')
        page.keyboard.down('k')
        page.keyboard.down('j')
        page.keyboard.down('d')
        page.wait_for_timeout(510)
        page.keyboard.up('d')
        shot(page,'attack')
        page.wait_for_selector('[data-view=upgrade]',timeout=12000)
        page.keyboard.up('j');page.keyboard.up('k')
        shot(page,'upgrade')
        click(page,'choose:0')
        page.wait_for_timeout(950)
        shot(page,'cleared')
        page.keyboard.press('Escape')
        shot(page,'pause')
        print('first room',[(k,state(page)[k]) for k in ['kills','coins','lvl','boons','fusions','clock']])
        click(page,'settings')
        shot(page,'settings')
        click(page,'back')
        click(page,'title')
        shot(page,'continue')
        click(page,'journal')
        shot(page,'journal')
        click(page,'tab:1')
        shot(page,'gear')
        click(page,'tab:2')
        click(page,'entry:15')
        shot(page,'blessings')
        click(page,'back')
        page.reload()
        page.wait_for_timeout(500)
        click(page,'continue')
        shot(page,'reload')
        assert state(page)['lvl']==2
        assert not errors,errors
        browser.close()
if __name__=='__main__': smoke()
