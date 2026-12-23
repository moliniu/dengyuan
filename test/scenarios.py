"""从可复验的关卡存档分别检验交易、换装、死亡和触控。不会打开用户的浏览器资料。"""
from smoke import *

def fixture(b,raw):
    p=b.new_page(viewport={'width':1280,'height':720})
    game(p)
    p.evaluate("""()=>{const r=new LD.Run(2,923,1);
        %s
        localStorage.setItem('dengyuan.v1.run',r.snapshot())
    }"""%raw)
    p.reload()
    p.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
    click(p,'continue')
    return p

def shop(b):
    p=fixture(b,"""
      r.room.clear=true;
      r.enter(r.map.find(n=>n.type==='shop').id,-1);
      r.coins=350;r.p.x=544;
      r.boons={edge:1,precision:3,speed:1,wellspring:1,echo:1,fuse:1,step:1};
    """)
    shot(p,'merchant')
    p.keyboard.press('e')
    shot(p,'shop')
    for i in [1,2,3,4,0]:
        click(p,'buy:'+str(i))
    after=state(p)
    print('shop after',after['bag'],after['equip'],after['coins'],after['pots'])
    assert len(after['bag'])==2 and after['pots']==3 and after['coins']<350
    assert button(p,'buy:1').is_disabled()
    assert '赤露瓶' in p.inner_text('#notice')
    p.keyboard.press('Escape')
    click(p,'bag')
    shot(p,'compare')
    g=after['bag'][1]
    click(p,'wear')
    assert state(p)['equip'][1]==g
    click(p,'slot:0')
    assert '威力 24' in p.inner_text('.attrib')
    shot(p,'forge')
    click(p,'forge')
    assert state(p)['equip'][0]['tier']==1
    assert state(p)['coins']==after['coins']-54
    assert '下一层可锻造' in p.inner_text('.anvil')
    assert '威力 31' in p.inner_text('.attrib')
    click(p,'slot:4')
    click(p,'sell')
    assert len(state(p)['bag'])==1
    p.keyboard.press('Escape')
    click(p,'map')
    shot(p,'map-travel')
    click(p,'travel:0')
    assert state(p)['index']==0
    p.keyboard.press('Escape')
    click(p,'title');click(p,'new');click(p,'start')
    shot(p,'replace')
    click(p,'back')
    click(p,'back')
    click(p,'continue')
    assert state(p)['equip'][1]==g and state(p)['equip'][0]['tier']==1
    p.close()

def side_rooms(b):
    for room in ['shrine','treasure']:
        p=fixture(b, """
          r.room.clear=true;
          r.enter(r.map.find(n=>n.type==='%s').id,-1);
          r.p.x=744;r.p.hp=30;r.p.mp=5;
        """%room)
        shot(p,room)
        before=state(p)
        p.keyboard.press('e')
        after=state(p)
        assert after['map'][after['index']]['opened']
        if room=='shrine':
            assert after['p']['hp']==84 and after['p']['mp']==82 and after['pots']==3
        else:
            assert after['coins']==before['coins']+15 and len(after['found'])==3
        p.keyboard.press('e')
        p.keyboard.press('Escape')
        assert state(p)['coins']==after['coins'] and state(p)['pots']==after['pots']
        p.reload()
        p.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
        click(p,'continue')
        shot(p,room+'-used')
        p.keyboard.press('e')
        p.keyboard.press('Escape')
        saved=state(p)
        assert saved['coins']==after['coins'] and saved['pots']==after['pots']
        assert saved['bag']==after['bag'] and saved['equip']==after['equip']
        assert saved['map'][saved['index']]['opened']
        p.close()

def endgame(b):
    p=fixture(b,"""
      r.nextFloor(2);
      r.enter(r.map.find(n=>n.type==='boss').id,-1);
      r.mobs=[];r.room.clear=true;r.p.x=642;r.p.y=370;r.seed=4294967295;
      r.loot(LD.gear(13,2));r.loot(LD.gear(19,3));
    """)
    p.keyboard.press('e')
    p.wait_for_selector('[data-view=result] .won')
    assert state(p) is None and p.locator('.final-kit span').count()==4
    shot(p,'ending-layout')
    for w,h in [(1280,720),(1366,768),(1024,768),(844,390),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(180)
        for target in ['.won','.won .line-actions','.won h2','.homecoming']:
            box=p.locator(target).bounding_box()
            assert box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w and box['y']+box['height']<=h,box
    click(p,'retry')
    assert state(p)['seed']==4294967295
    p.close()

def seals(b):
    for floor in range(3):
        p=fixture(b,"""
          r.nextFloor(%d);
          r.enter(r.map.find(n=>n.type==='fight').id,-1);
          r.room.blocks=[];
          r.p.x=543;r.p.y=400;r.p.mp=11;
          r.seals=[{x:620,y:400,remaining:-1,spent:false}];
          r.mobs=[];r.spawn(5,747,400);r.mobs[0].cd=4;
        """%floor)
        shot(p,'seal-'+str(floor))
        p.keyboard.down('d')
        p.keyboard.press('Space')
        p.wait_for_timeout(115)
        p.keyboard.up('d')
        p.keyboard.press('Escape')
        data=state(p)
        assert data['counters']==1 and data['seals'][0]['spent']
        if floor==0:assert data['p']['mp']>35
        if floor==1:assert data['mobs'][0]['stun']>0
        p.close()

def keyboard(b):
    p=b.new_page(viewport={'width':1280,'height':720})
    game(p)
    p.keyboard.press('Enter');p.keyboard.press('2');p.keyboard.press('Enter')
    assert state(p)['hero']==1
    p.keyboard.down('k');p.wait_for_timeout(690);p.keyboard.up('k')
    p.keyboard.press('Escape')
    saved=state(p)
    assert saved['p']['castCount']>0
    click(p,'title');click(p,'new');p.fill('#seed','9999999999');p.keyboard.press('Enter')
    click(p,'replace')
    assert state(p)==saved and p.locator('#seed').is_visible()
    p.close()

def death(b):
    p=fixture(b,"""
      r.enter(r.map.find(n=>n.type==='boss').id,-1);
      r.p.hp=1;
    """)
    p.wait_for_selector('[data-view=result]',timeout=25000)
    shot(p,'lost')
    assert state(p) is None
    click(p,'retry')
    assert state(p)['lvl']==1 and state(p)['seed']==923 and state(p)['hero']==2
    p.close()

def smoke_devices(b):
    p=b.new_page(viewport={'width':1440,'height':900})
    game(p)
    for w,h in [(1440,900),(1024,768),(1920,810),(1024,1024)]:
        p.set_viewport_size({'width':w,'height':h})
        shot(p,'title-'+str(w)+'x'+str(h))
        for selector in ['.menu-item','h1','#tools']:
            r=p.locator(selector).first.bounding_box()
            assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w and r['y']+r['height']<=h,r
    p.set_viewport_size({'width':1152,'height':768})
    p.keyboard.press('Enter')
    p.keyboard.press('2')
    p.keyboard.press('Tab')
    p.locator('#seed').fill('5535')
    p.keyboard.press('Enter')
    p.wait_for_timeout(450)
    shot(p,'mage')
    assert state(p)['hero']==1
    p.mouse.move(712,290)
    p.mouse.down(button='right')
    p.wait_for_timeout(760)
    p.mouse.up(button='right')
    p.keyboard.press('Escape')
    assert state(p)['p']['castCount']>0
    click(p,'settings')
    click(p,'toggle:calm')
    click(p,'toggle:numbers')
    p.keyboard.press('Escape')
    click(p,'back')
    shot(p,'device-resume')
    p.close()
    for w,h in [(844,390),(390,844)]:
        p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
        game(p)
        button(p,'new').tap()
        button(p,'hero:2').tap()
        shot(p,'touch-select-'+str(w))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1')
        for target in ['hero:0','hero:1','hero:2','start']:
            box=button(p,target).bounding_box()
            assert box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w and box['y']+box['height']<=h,box
        button(p,'start').tap()
        p.wait_for_selector('#stick')
        shot(p,'touch-'+str(w))
        p.locator('.t-cast').tap()
        p.wait_for_timeout(300)
        p.locator('.t-hit').tap()
        p.wait_for_timeout(400)
        button(p,'pause').tap()
        print('touch casts',w,state(p)['p']['castCount'])
        assert state(p)['p']['castCount']>0
        p.close()
def settings_and_audio(b):
    p=b.new_page(viewport={'width':1280,'height':720})
    p.add_init_script("""(()=>{
        const original=AudioBufferSourceNode.prototype.start;
        window.audioEvents=0;window.tracks=[];
        AudioBufferSourceNode.prototype.start=function(...args){window.audioEvents++;return original.apply(this,args)};
        const play=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){if(!window.tracks.includes(this))window.tracks.push(this);return play.call(this)}
    })()""")
    game(p)
    click(p,'settings')
    p.wait_for_timeout(1100)
    click(p,'back');click(p,'new')
    values=p.evaluate("()=>[audioEvents,tracks.map(t=>[t.currentTime,t.volume,t.paused])]")
    print('sound',values)
    assert values[0]>0 and values[1][0][0]>0 and values[1][0][2]==False
    click(p,'back');click(p,'mute')
    assert p.evaluate("tracks[0].paused")
    p.reload()
    assert json.loads(p.evaluate("localStorage.getItem('dengyuan.v1.settings')"))['mute']
    p.close()

if __name__=='__main__':
    faults=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',headless=True)
        for task in (shop,side_rooms,settings_and_audio,smoke_devices,death,keyboard,seals,endgame):
            if sys.argv[1:] and task.__name__ not in sys.argv[1:]:continue
            try:task(b)
            except Exception as e:
                print(task.__name__,'FAIL',repr(e));faults.append(task.__name__)
            else:print(task.__name__,'PASS')
        b.close()
    assert not faults,faults
