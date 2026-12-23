from smoke import game,button,shot
from playwright.sync_api import sync_playwright
sample="""() => {
  let rows=[document.documentElement,document.body,...['game','stage','screen'].map(x=>document.getElementById(x)),document.querySelector('.frame')];
  const v=visualViewport;
  return [[innerWidth,innerHeight,scrollX,scrollY,v.scale,v.offsetLeft,v.offsetTop],...rows.filter(r=>r).map(e=>{let b=e.getBoundingClientRect();return [e.id||e.className||e.nodeName, e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop,Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]})]
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True)
    for w,h in [(844,390),(390,844)]:
        p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
        game(p)
        print('open',p.evaluate(sample))
        for cmd in ['new','hero:2','diff:0','start','bag','slot:2','back','pause','settings','toggle:calm']:
            button(p,cmd).tap()
            p.wait_for_timeout(330)
            print(w,cmd,p.evaluate(sample))
        p.close()
    b.close()
