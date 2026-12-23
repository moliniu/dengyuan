"""Edge 的多指触控、长背包和浏览器禁止存储时的降级。只针对本地游戏。"""
from smoke import *

def simultaneous(b,w,h):
    p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    game(p)
    button(p,'new').tap()
    button(p,'hero:2').tap()
    button(p,'start').tap()
    p.wait_for_selector('#stick')
    session=p.context.new_cdp_session(p)
    def center(selector,i):
        box=p.locator(selector).bounding_box()
        return {'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':i}
    def touch(kind,*points):
        session.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':list(points)})
    axis='x' if w>h else 'y'
    stick,cast,hit=center('#stick',1),center('.t-cast',2),center('.t-hit',3)
    touch('Start',stick)
    stick[axis]+=30
    touch('Move',stick)
    touch('Start',stick,cast)
    p.wait_for_timeout(210)
    touch('Start',stick,cast,hit)
    p.wait_for_timeout(320)
    touch('End')
    button(p,'pause').tap()
    data=state(p)
    assert data['p']['x']>563 and data['p']['castCount']>0,data['p']
    button(p,'title').tap()
    # 长列表只测试已有 UI 的滚动和触摸，不依赖随机获得装备。
    p.evaluate("""() => {
       const r=new LD.Run(0,312,1);
       for(let i=0;i<31;i++)r.bag.push(LD.gear(i%20,1));
       for(const b of LD.BOONS)r.boons[b.key]=1;
       localStorage.setItem('dengyuan.v1.run',r.snapshot());
    }""")
    p.reload()
    p.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
    button(p,'continue').tap()
    button(p,'bag').tap()
    p.wait_for_timeout(290)
    assert p.locator('.bag-item').count()==31 and p.locator('.chip').count()==16
    for selector in ['.bag-items','.boon-list']:
        p.locator(selector).evaluate('e=>e.scrollTop=0')
        a=center(selector,1)
        dy='y' if w>h else 'x'
        for i in range(6):
            touch('Start' if i==0 else 'Move',a)
            a[dy]+=(-1 if w>h else 1)*13
            p.wait_for_timeout(28)
        touch('End')
        p.wait_for_timeout(280)
        print(w,selector,p.locator(selector).evaluate('e=>[e.scrollTop,e.scrollHeight,e.clientHeight]'))
        assert p.locator(selector).evaluate('e=>e.scrollTop>0 && e.scrollHeight>e.clientHeight')
    button(p,'back').tap()
    assert not errors,errors
    p.close()

def no_storage(b):
    p=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage blocked in test')}})""")
    game(p)
    click(p,'new');click(p,'start')
    p.keyboard.down('k');p.wait_for_timeout(350);p.keyboard.up('k')
    p.keyboard.press('Escape')
    assert button(p,'title').inner_text()=='回到标题'
    click(p,'title');click(p,'continue')
    assert p.locator('[data-view=play]').count() and not errors,errors
    p.close()

def invalid_save(b):
    p=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.add_init_script("""if(!localStorage.getItem('tested')) {
      localStorage.setItem('dengyuan.v1.settings','{"music":500,"hero":9,"diff":30}');
      localStorage.setItem('dengyuan.v1.run','{"version":1}');
      localStorage.setItem('dengyuan.v1.journal','{"found":false}');
      localStorage.setItem('tested','1');
    }""")
    game(p)
    assert button(p,'continue').count()==0
    click(p,'journal');click(p,'back');click(p,'new');click(p,'start')
    assert state(p)['hero']==0 and state(p)['diff']==1 and not errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',headless=True)
        no_storage(b)
        invalid_save(b)
        print('PASS unavailable storage and malformed settings')
        for w,h in [(844,390),(390,844)]:
            simultaneous(b,w,h)
            print('PASS',w,h,'touch move and shoot, bag scrolling')
        b.close()
