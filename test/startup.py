"""本机离线加载的基本检查，记录浏览器事件时间与游戏素材可用时间。"""
from smoke import root
from playwright.sync_api import sync_playwright
from time import monotonic

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',headless=True)
    print('Edge',b.version)
    for path in ['index.html','灯渊.html']:
        p=b.new_page(viewport={'width':1280,'height':720},offline=True)
        start=monotonic()
        p.goto((root/path).as_uri(),timeout=60000)
        p.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
        seconds=monotonic()-start
        n=p.evaluate("performance.getEntriesByType('navigation')[0].toJSON()")
        print(path,'seconds',round(seconds,2),'interactive ms',round(n['domInteractive']),'DOM ms',round(n['domContentLoadedEventEnd']),'load ms',round(n['loadEventEnd']))
        assert p.evaluate("""async()=>{
            const img=new Image();img.src=LD.asset('dawn.png');await img.decode();
            return img.naturalWidth>1000&&document.querySelector('h1>img').naturalWidth>0&&document.getElementById('cover').complete
        }""")
        p.close()
    b.close()
