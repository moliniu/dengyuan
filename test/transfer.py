"""测试目录版和单文件版之间迁移。浏览器上下文彼此隔离，备份只使用测试生成的下载。"""
from smoke import *

def import_file(p,raw):
    with p.expect_file_chooser() as choosing:
        click(p,'upload')
    choosing.value.set_files({'name':'灯渊测试.json','mimeType':'application/json','buffer':raw})

def run():
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='msedge',headless=True)
        initial=b.new_context(accept_downloads=True,viewport={'width':1280,'height':720})
        src=initial.new_page()
        src.on('pageerror',lambda e:errors.append(str(e)))
        os.environ['GAME_HTML']='index.html'
        game(src)
        click(src,'new')
        click(src,'hero:1')
        src.fill('#seed','6201')
        click(src,'start')
        src.keyboard.down('k')
        src.wait_for_timeout(380)
        src.keyboard.up('k')
        src.keyboard.press('Escape')
        click(src,'settings')
        with src.expect_download() as downloading:
            click(src,'download')
        data=Path(downloading.value.path()).read_bytes()
        packed=json.loads(data)
        assert packed['journal']['runs']==1 and packed['run']['p']['castCount']>0
        assert packed['run']==state(src)
        initial.close()
        dest=b.new_context(viewport={'width':1280,'height':720},offline=True)
        p=dest.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        req=[]
        p.on('request',lambda r:req.append(r.url[:180]))
        os.environ['GAME_HTML']='灯渊.html'
        game(p)
        click(p,'new')
        p.fill('#seed','53')
        click(p,'start')
        p.keyboard.press('Escape')
        click(p,'title');click(p,'settings')
        before=state(p)
        assert before['seed']==53
        invalid=json.loads(data)
        invalid['run']['bag']=[{'id':88,'tier':-1}]
        import_file(p,json.dumps(invalid).encode('utf-8'))
        p.wait_for_selector('#notice:not(:empty)')
        assert state(p)==before
        import_file(p,data)
        p.wait_for_selector('[data-view=importSave]')
        shot(p,'confirm-import')
        click(p,'back')
        assert state(p)==before
        import_file(p,data)
        p.wait_for_selector('[data-view=importSave]')
        click(p,'apply')
        assert state(p)==packed['run']
        p.reload(timeout=30000)
        p.wait_for_function('Object.values(LD.images).every(i=>i.complete&&i.naturalWidth)')
        click(p,'continue')
        p.keyboard.press('Escape')
        saved=state(p)
        assert saved['seed']==6201 and saved['hero']==1 and saved['p']['castCount']>=1
        assert p.evaluate("Object.keys(LD.images).length===15")
        unexpected=[u for u in req if not u.startswith(('blob:','data:')) and not u.endswith('.html')]
        print('requests',len(req),'unexpected',unexpected,'export',len(data),'bytes','seed',saved['seed'])
        assert not unexpected and not errors,(unexpected,errors)
        dest.close()
        b.close()
        print('PASS offline single HTML, backup, invalid input, cancellation, import and reload')
if __name__=='__main__':run()
