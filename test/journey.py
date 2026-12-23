"""实机端到端。观察器只记录运行中的对象，不修改数值、冷却或坐标，按键由 Edge 接收。"""
from smoke import *
from math import cos, sin, hypot, atan2, pi

READ = """() => {
  const r=window.observed;
  const view=document.getElementById('game').dataset.view;
  if(!r)return {view};
  const p=r.p,e=LD.nearest(p,r.mobs,q=>LD.canWalk(p,q,r.blocks,3))||LD.nearest(p,r.mobs);
  const danger=r.shots.some(b=>b.kind<0&&LD.dist(p,b)<81)||r.zones.some(z=>z.source&&z.life<.24&&LD.dist(p,z)<z.r+12)
    ||r.mobs.some(o=>o.state==='wind'&&o.timer<.17&&LD.dist(p,o)<(o.radius||59)+17);
  const feature=r.feature(),target=r.room.type==='boss'&&r.cleared?'portal':null;
  const q=[[r.index,[]]],seen=new Set([r.index]);
  let goal=r.map.find(o=>o.type==='boss').id;
  if(r.floor===0){
    const bonus=r.map.find(o=>o.type==='treasure');
    if(!bonus.opened)goal=bonus.id;
  }
  let direction=-1;
  for(const [k,ds] of q){
    if(k===goal){direction=ds[0]??-1;break}
    r.map[k].links.forEach((n,d)=>{
      if(n>=0&&!seen.has(n)){seen.add(n);q.push([n,ds.concat(d)])}
    });
  }
  const dest=direction>=0?LD.DIRS[direction]:feature;
  let way=dest;
  if(r.cleared&&dest&&direction>=0&&!LD.canWalk(p,dest,r.blocks,p.r)){
    const options=[];
    for(let x=110;x<1200;x+=60)for(let y=153;y<613;y+=56){
      const spot={x,y};
      if(LD.dist(p,spot)>20&&LD.canWalk(p,spot,r.blocks,p.r)&&LD.canWalk(spot,dest,r.blocks,p.r+4))
        options.push([LD.dist(p,spot)+LD.dist(spot,dest),spot]);
    }
    options.sort((a,b)=>a[0]-b[0]);way=options[0]?.[1]||LD.detour(p,dest,r.blocks)||{x:643,y:380};
  }
  return {view,status:r.status,f:r.floor,i:r.index,n:r.mobs.length,room:r.room.type,steps:r.roomsDone,seed:r.seed,
    x:p.x,y:p.y,ex:e?.x,ey:e?.y,hp:p.hp,max:r.stats.maxHp,danger,level:r.lvl,kills:r.kills,money:r.coins,
    tick:r.clock,boss:r.mobs.find(e=>e.boss)?.hp,age:r.roomTime,counters:r.counters,
    hazard:r.zones.some(z=>z.style==='brand'&&z.life>1.65&&z.life<2.55),wx:way?.x,wy:way?.y,dir:direction,
    clear:r.cleared,near:r.nearby()?.kind,key:r.key,choices:r.choices,dash:p.dashCD,pots:r.pots}
}"""
def travel():
    started=time.monotonic()
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='msedge',headless=True)
        p=browser.new_page(viewport={'width':1280,'height':720})
        p.on('pageerror',lambda e:errors.append(str(e)))
        game(p)
        p.evaluate("""()=>{ const original=LD.Run.prototype.step;
          LD.Run.prototype.step=function(...args){window.observed=this;return original.apply(this,args)}
        }""")
        click(p,'new')
        hero=int(sys.argv[1]) if len(sys.argv)>1 else 1
        click(p,'hero:'+str(hero))
        click(p,'diff:'+os.getenv('DIFFICULTY','1'))
        p.fill('#seed',sys.argv[2] if len(sys.argv)>2 else '1624')
        click(p,'start')
        current=set()
        transitions=0
        def press(desired):
            nonlocal current
            for k in current-desired: p.keyboard.up(k)
            for k in desired-current:p.keyboard.down(k)
            current=desired
        last=None
        captures=set()
        while time.monotonic()-started<630:
            if errors:raise AssertionError(errors)
            s=p.evaluate(READ)
            view=s['view']
            if view=='result':
                press(set());shot(p,'end-'+s['status'])
                print('result',s)
                assert s['status']=='won' and s['f']==2 and state(p) is None
                break
            if view=='upgrade':
                press(set())
                opts=s['choices']
                pref=['rebound','shatter','echo','leech','heart','ward','arc','wellspring','precision','fuse','edge']
                choice=next((i for b in pref for i,v in enumerate(opts) if b==v),0)
                p.keyboard.press(str(choice+1));p.wait_for_timeout(55);continue
            if view=='pause':
                p.keyboard.press('Escape');continue
            if view!='play' or 'f' not in s:
                p.wait_for_timeout(40);continue
            idx=(s['f'],s['i'])
            if idx!=last:
                transitions+=1
                assert transitions<75,s
                print('floor',s['f']+1,s['room'],s['i'],'hp',s['hp'],'kills',s['kills'],'time',round(s['tick'],1))
                last=idx
            if s['age']>72:
                shot(p,'blocked');raise AssertionError(s)
            screen_id=s['room']+'-'+str(s['f'])
            if s['room']=='boss' and s.get('boss') and s['boss']<[1480,2200,3500][s['f']]:
                screen_id='phase-'+str(s['f'])
            if s['hazard']:
                screen_id='hazard-'+str(s['f'])
            if screen_id not in captures and (s['room'] in ['treasure','elite','boss'] or s['f']>0 and s['room']=='start') and s['age']>.8:
                captures.add(screen_id)
                if not os.getenv('SKIP_SHOTS'):
                    p.screenshot(path=out/(screen_id+'.png'))
                print('snapshot',screen_id)
            x,y=s['x'],s['y']
            desired=set()
            if s['clear']:
                if s['near'] and ((s['near']=='door' and s['dir']>=0 and
                     (abs(x-s['wx'])<100 and abs(y-s['wy'])<100)) or (s['dir']==-1 and s['near']!='door')):
                    press(set());p.keyboard.press('e');p.wait_for_timeout(120);continue
                dx=s['wx']-x;dy=s['wy']-y
                if abs(dx)>12:desired.add('d' if dx>0 else 'a')
                if abs(dy)>12:desired.add('s' if dy>0 else 'w')
                if not desired and s['dir']>=0:
                    # 只要还没靠近门，就别停在拐点上等。
                    if abs(dx)>abs(dy):desired.add('d' if dx>0 else 'a')
                    else:desired.add('s' if dy>0 else 'w')
            elif s.get('ex') is not None:
                dx=s['ex']-x;dy=s['ey']-y;d=hypot(dx,dy)
                a=atan2(dy,dx);fac=max(-1,min(1,(d-(82 if hero==0 else 252))/105))
                xx=cos(a)*fac-.58*sin(a);yy=sin(a)*fac+.58*cos(a)
                if abs(x-640)>398:xx-=(x-640)/360
                if abs(y-378)>161:yy-=(y-378)/142
                if abs(xx)>.27:desired.add('d' if xx>0 else 'a')
                if abs(yy)>.27:desired.add('s' if yy>0 else 'w')
                desired.update({'j','k'})
                if s['danger'] and not s['dash']:p.keyboard.press('Space')
                if s['hp']<s['max']*.4 and s['pots']:p.keyboard.press('q')
            press(desired)
            p.wait_for_timeout(52)
        else:raise TimeoutError(s)
        assert not errors,errors
        browser.close()
if __name__=='__main__':travel()
