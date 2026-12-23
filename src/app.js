/* 独立网页入口：局内循环、界面导航、本地存档与输入。 */
(() => {
  'use strict';
  const {Run,Painter,Sound,html,icon,fillArt,coverMotion,clamp}=LD;
  const el=id=>document.getElementById(id);
  const root=el('game'),stage=el('stage'),screen=el('screen'),scene=el('scene'),arena=el('arena'),touch=el('touch');
  const sparks=el('embers').getContext('2d');
  const storageKey='dengyuan.v1.';
  const keys=new Set(),mouse=new Set(),held=new Map();
  const vector={x:0,y:0};
  let aim=null,queuedDash=false,quickShot=null,stickId=null,portrait=false,scale=1;
  let scrollDrag=null,scrolled=false;
  let noticeTimer,ready=false,acc=0,dirty=false,lastFrame=0,lastSave=0,lastSpark=0;
  let canSave=true;
  const store={
    get(name,fallback){
      try{
        const value=localStorage.getItem(storageKey+name);
        return value?JSON.parse(value):fallback;
      }catch{return fallback}
    },
    set(name,obj){
      try{
        if(obj===null)localStorage.removeItem(storageKey+name);
        else localStorage.setItem(storageKey+name,typeof obj==='string'?obj:JSON.stringify(obj));
      }catch{
        if(canSave)notice('浏览器未允许本地存储。关闭页面后进度无法保留。',6000);
        canSave=false;
      }
    }
  };
  const initial={music:41,sfx:65,mute:false,numbers:true,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,
    touch:matchMedia('(pointer:coarse)').matches,hero:0,diff:1};
  const opt=LD.progress.preferences(initial,store.get('settings',{}));
  const meta=LD.progress.journal(store.get('journal',{}));
  const ui={view:'title',ret:'title',hero:opt.hero,diff:opt.diff,seed:'',tab:0,index:0,slot:0,focusBoon:'',opt,meta,run:null,saved:null,canSave:true};
  const sound=new Sound(opt),painter=new Painter(arena);
  const noKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'];
  const active=()=>ui.view==='play'&&ui.run?.active;
  function notice(message,duration=2000){
    clearTimeout(noticeTimer);el('notice').textContent=message;
    noticeTimer=setTimeout(()=>{el('notice').textContent=''},duration);
  }
  function restore(){
    try{
      const raw=localStorage.getItem(storageKey+'run');
      if(raw)ui.saved=Run.restore(raw);
    }catch{
      notice('没有读到有效存档，仍可开始新冒险。',4500);
    }
  }
  function flush(){
    const r=ui.run;
    if(!r)return;
    const s=r.records||(r.records={});
    for(const [id,count] of Object.entries(r.marks)){
      meta.marks[id]=(meta.marks[id]||0)+Math.max(0,count-(s[id]||0));s[id]=count;
    }
    meta.best=Math.max(meta.best,r.lvl);
    for(const id of r.found)if(!meta.found.includes(id))meta.found.push(id);
    for(const key of Object.keys(r.boons))if(!meta.blessings.includes(key))meta.blessings.push(key);
    if(r.status!=='playing'&&!r.recorded){
      r.recorded=true;
      if(r.status==='won'){meta.wins++;if(!meta.fast||r.clock<meta.fast)meta.fast=r.clock}
    }
    if(r.status==='playing'){ui.saved=r;store.set('run',r.snapshot())}
    else{ui.saved=null;store.set('run',null)}
    store.set('journal',meta);
    dirty=false;lastSave=r.clock;
  }
  function downloadProgress(){
    if(ui.run)flush();
    const json=LD.progress.pack(ui.saved,meta);
    const file=new Blob([json],{type:'application/json;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);
    a.download='灯渊-'+(ui.saved?.seed||'图鉴')+'-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  el('backup-file').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';
    if(!f||ui.run||ui.view!=='settings')return;
    try{
      if(f.size>2000000)throw Error('Oversize');
      const bundle=LD.progress.unpack(await f.text());
      if(ui.run||ui.view!=='settings')return;
      ui.incoming=bundle;show('importSave');
    }catch{notice('未能读取这份灯渊备份。原进度已保留。',4500)}
  });
  function applyProgress(){
    if(ui.run||ui.view!=='importSave'||!ui.incoming)return;
    ui.saved=ui.incoming.run;
    Object.assign(meta,ui.incoming.journal);
    ui.incoming=null;
    store.set('run',ui.saved?.snapshot()||null);store.set('journal',meta);
    show('title');notice(canSave?'进度已导入':'已载入，浏览器未允许保存在本机',3500);
  }
  function resize(){
    const w=innerWidth,h=innerHeight;
    portrait=h>w;
    root.classList.toggle('portrait-screen',portrait);
    const W=portrait?h:w,H=portrait?w:h;
    scale=Math.min(W/1280,H/720);
    root.style.width=W+'px';root.style.height=H+'px';
    root.style.transformOrigin='top left';
    root.style.transform=portrait?'translateX('+w+'px) rotate(90deg)':'none';
    root.style.setProperty('--scale',scale);
    const width=Math.max(W,H*16/9);
    for(const element of [el('cover'),el('embers')]){
      element.style.width=width+'px';element.style.height=(width*9/16)+'px';
    }
    const offset=(W-1280*scale)/2;
    const shift=(W-width)/2;
    const title=screen.querySelector('.title-menu');
    if(title){
      const ideal=width*.165+shift;
      const center=clamp(ideal,221*scale,W*.31);
      title.style.marginLeft=Math.max(-offset/scale+14,(center-offset)/scale-206)+'px';
    }
  }
  function coords(e){
    const b=stage.getBoundingClientRect();
    return portrait?{x:(e.clientY-b.top)/scale,y:(b.right-e.clientX)/scale}
      :{x:(e.clientX-b.left)/scale,y:(e.clientY-b.top)/scale};
  }
  function clearInput(){
    keys.clear();mouse.clear();held.clear();queuedDash=false;quickShot=null;scrollDrag=null;
    vector.x=vector.y=0;stickId=null;
    touch.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));
    const nub=touch.querySelector('#stick i');if(nub)nub.style.transform='none';
  }
  function refreshTools(){
    el('tools').innerHTML=ui.view==='title'?html.tools(ui):'';
  }
  function refresh(focus=''){
    const view=ui.view;
    const scroll={};
    if(focus)for(const sel of ['.bag-items','.details','.boon-list','.catalogue']){
      const box=screen.querySelector(sel);if(box)scroll[sel]=box.scrollTop;
    }
    ui.canSave=canSave;
    root.dataset.view=view;
    root.classList.toggle('in-run',!!ui.run);
    root.classList.toggle('victory',view==='result'&&ui.run?.status==='won');
    root.classList.toggle('calm',opt.calm);
    root.classList.toggle('touch',opt.touch);
    screen.innerHTML=html[view]?html[view](ui):'';
    refreshTools();
    if(ready)fillArt(screen);
    for(const [sel,top] of Object.entries(scroll)){
      const box=screen.querySelector(sel);if(box)box.scrollTop=top;
    }
    if(focus)screen.querySelector('[data-cmd="'+focus+'"]')?.focus({preventScroll:true});
    resize();
    if(view==='play'&&ui.run){
      const r=ui.run;
      updateTouch(true);
      if(ready)painter.draw(r,performance.now()/1000,{...opt,hero:r.hero});
    }
  }
  function show(view){
    clearInput();
    if(ui.view==='shop'||ui.view==='bag'||view==='importSave')notice('');
    ui.view=view;
    acc=0;
    if(view!=='play'&&ui.run)flush();
    sound.theme(ui.run?.room.type==='boss'&&!ui.run.cleared&&ui.run.status==='playing',!!ui.run&&view!=='play');
    refresh();
  }
  function start(retry=false){
    if(!ready){notice('正在点灯，请稍候…');return}
    if(!retry&&ui.seed&&(Number(ui.seed)<1||Number(ui.seed)>0xffffffff)){
      if(ui.view==='confirm')show('select');
      notice('种子范围为 1 到 4294967295，留空可随机生成',4000);
      return;
    }
    const seed=retry?ui.run.seed:Number(ui.seed)||Math.floor(Math.random()*4294967294+1);
    ui.run=new Run(ui.hero,seed,ui.diff);
    opt.hero=ui.hero;opt.diff=ui.diff;store.set('settings',opt);
    meta.runs++;lastSave=0;flush();show('play');handleEvents();
  }
  function newGame(){
    if(ui.run&&ui.run.status!=='playing')ui.run=null;
    ui.seed='';show('select');
  }
  function goBack(){
    switch(ui.view){
      case 'title':case 'upgrade':case 'result':return;
      case 'play':show('pause');return;
      case 'settings':case 'help':show(ui.ret);return;
      case 'journal':case 'select':show('title');return;
      case 'confirm':show('select');return;
      case 'importSave':ui.incoming=null;show('settings');return;
      default:show('play');
    }
  }
  function openBag(){
    const r=ui.run;
    ui.slot=r.bag.length?3+r.bag.length:0;
    ui.focusBoon=Object.keys(r.boons)[0]||'';
    show('bag');
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{notice('此窗口不支持全屏，可用浏览器的 F11 键。')}
  }
  function saveOptions(){
    store.set('settings',opt);sound.refresh();root.classList.toggle('calm',opt.calm);
    root.classList.toggle('touch',opt.touch);
  }
  function command(input){
    const [cmd,arg]=input.split(':'),val=+arg,r=ui.run;
    if(cmd!=='mute'&&cmd!=='choose')sound.play('tap');
    switch(cmd){
      case 'download':downloadProgress();break;
      case 'upload':if(!ui.run&&ui.view==='settings')el('backup-file').click();break;
      case 'apply':applyProgress();break;
      case 'new':newGame();break;
      case 'continue':
        if(ui.saved){
          ui.run=ui.saved;lastSave=ui.run.clock;
          ui.hero=ui.run.hero;ui.diff=ui.run.diff;
          ui.run.p.ifr=Math.max(.8,ui.run.p.ifr);
          show(ui.run.choices.length?'upgrade':'play');
        }
        break;
      case 'hero':ui.hero=val;refresh(input);break;
      case 'diff':ui.diff=val;refresh(input);break;
      case 'start':if(ui.saved)show('confirm');else start();break;
      case 'replace':start();break;
      case 'retry':start(true);break;
      case 'pause':if(active())show('pause');break;
      case 'title':flush();ui.run=null;show('title');break;
      case 'help':case 'settings':ui.ret=ui.view;show(cmd);break;
      case 'back':goBack();break;
      case 'journal':ui.tab=0;ui.index=0;show('journal');break;
      case 'entry':ui.index=val;refresh(input);break;
      case 'tab':ui.tab=val;ui.index=0;refresh(input);break;
      case 'toggle':opt[arg]=!opt[arg];saveOptions();refresh(input);break;
      case 'mute':opt.mute=!opt.mute;saveOptions();refreshTools();break;
      case 'fullscreen':fullscreen();break;
      case 'slot':ui.slot=val;refresh(input);break;
      case 'wear':{
        const g=r.bag[ui.slot-4];if(!g)break;
        r.wear(ui.slot-4);ui.slot=LD.GEAR[g.id].slot;flush();refresh('slot:'+ui.slot);
        notice('已装备  '+LD.GEAR[g.id].name);break;
      }
      case 'sell':r.sell(ui.slot-4);ui.slot=r.bag.length?Math.min(ui.slot,r.bag.length+3):0;flush();refresh('slot:'+ui.slot);break;
      case 'boon':ui.focusBoon=arg;refresh(input);break;
      case 'bag':if(active())openBag();break;
      case 'map':if(active())show('map');break;
      case 'travel':if(r.travel(val))show('play');break;
      case 'buy':
        if(r.buy(val)){
          const message=r.hint.text;
          r.hint=null;flush();refresh(input);notice(message);
        }break;
      case 'forge':
        if(ui.view==='bag'&&r.forge(ui.slot)){
          const g=r.equip[ui.slot];
          refresh('slot:'+ui.slot);
          notice(LD.GEAR[g.id].name+' 已锻造成'+LD.QUALITIES[g.tier]);
        }break;
      case 'choose':
        if(ui.view==='upgrade'&&r.choices[val]){
          r.choose(val);if(!r.choices.length)show('play');else refresh();
        }break;
      case 'reroll':r.offer(true);refresh();break;
      case 'use':if(active())r.interact();break;
      case 'potion':if(active())r.potion();break;
    }
    handleEvents();
  }
  function handleEvents(){
    const run=ui.run;
    if(!run||!run.events.length)return;
    for(const e of run.events.splice(0)){
      switch(e.type){
        case 'sound':sound.play(e.name);break;
        case 'shake':if(!opt.calm)painter.shake=e.strength;break;
        case 'choice':if(ui.view!=='upgrade')show('upgrade');break;
        case 'room':
          aim=null;sound.theme(run.room.type==='boss'&&!run.cleared);break;
        case 'shop':show('shop');break;
        case 'clear':sound.theme(false);break;
        case 'finish':sound.play(e.status==='won'?'rise':'roar');show('result');break;
        case 'save':case 'gear':dirty=true;break;
      }
    }
    if(dirty)flush();
  }
  function updateTouch(force=false){
    const r=ui.run;
    if(!opt.touch||!r)return;
    if(force){
      touch.querySelector('.t-hit').innerHTML=icon(r.equip[0].id,78);
      touch.querySelector('.t-cast').innerHTML=icon(r.equip[1].id,66);
      fillArt(touch);
    }
    const use=touch.querySelector('.t-use');
    use.hidden=!r.nearby();
    touch.querySelector('.t-heal b').textContent=r.pots;
    touch.querySelector('.t-cast').classList.toggle('recovering',r.p.mp<r.manaCost);
    touch.querySelector('.t-hit').classList.toggle('charged',r.charged===0);
    touch.querySelector('.t-cast').classList.toggle('charged',r.charged===1);
    touch.querySelector('.t-step').classList.toggle('recovering',r.p.dashCD>0);
  }
  function input(){
    const down=k=>Number(keys.has(k)),hold=[...held.values()],tap=quickShot;
    const mx=clamp(down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft')+vector.x,-1,1);
    const my=clamp(down('KeyS')+down('ArrowDown')-down('KeyW')-down('ArrowUp')+vector.y,-1,1);
    const k1=keys.has('KeyJ')||hold.includes('physical'),k2=keys.has('KeyK')||hold.includes('magic');
    const result={mx,my,aim,auto:k1||k2||tap?.auto,
      physical:k1||mouse.has(0)||tap?.name==='physical',
      magic:k2||mouse.has(2)||tap?.name==='magic',
      dash:queuedDash};
    queuedDash=false;quickShot=null;return result;
  }
  function stickMove(e){
    const stick=el('stick'),b=stick.getBoundingClientRect();
    let x=e.clientX-(b.left+b.right)/2,y=e.clientY-(b.top+b.bottom)/2;
    if(portrait)[x,y]=[y,-x];
    const r=Math.max(54*scale,Math.hypot(x,y));
    vector.x=x/r;vector.y=y/r;
    stick.firstElementChild.style.transform='translate('+vector.x*54+'px,'+vector.y*54+'px)';
  }
  document.addEventListener('pointerdown',e=>{
    sound.unlock();
    scrolled=false;
    if(!active()){
      // 竖屏战场旋转了 90 度，系统的纵向滚动手势不会随之旋转。
      if(portrait&&e.pointerType==='touch'&&['bag','journal'].includes(ui.view)){
        let list=e.target.closest('.bag-items,.details,.boon-list,.catalogue');
        if(list&&list.scrollHeight<=list.clientHeight)list=list.parentElement.closest('.details');
        if(list&&list.scrollHeight>list.clientHeight)
          scrollDrag={list,id:e.pointerId,x:e.clientX,top:list.scrollTop};
      }
      return;
    }
    const action=e.target.closest('[data-hold]')?.dataset.hold;
    if(action){
      held.set(e.pointerId,action);
      e.target.closest('button').classList.add('down');
      if(action==='dash')queuedDash=true;else quickShot={name:action,auto:true};
      return;
    }
    if(e.target.closest('#stick')){
      stickId=e.pointerId;stickMove(e);return;
    }
    if(e.target!==arena)return;
    if(e.pointerType==='touch'&&opt.touch)return;
    if(e.button===0||e.button===2){
      aim=coords(e);mouse.add(e.button);quickShot={name:e.button===0?'physical':'magic'};
    }
  });
  document.addEventListener('pointermove',e=>{
    if(scrollDrag?.id===e.pointerId){
      const {list,x,top}=scrollDrag,dx=e.clientX-x;
      if(scrolled||Math.abs(dx)>5){
        if(!scrolled)list.setPointerCapture(e.pointerId);
        scrolled=true;list.scrollTop=top+dx/scale;
      }
      return;
    }
    if(e.pointerId===stickId){stickMove(e);return}
    if(active()&&e.pointerType!=='touch'&&e.target===arena)aim=coords(e);
  });
  function release(e){
    if(scrollDrag?.id===e.pointerId)scrollDrag=null;
    if(e.pointerId===stickId){
      stickId=null;vector.x=vector.y=0;el('stick').firstElementChild.style.transform='none';
    }
    const action=held.get(e.pointerId);
    if(action){touch.querySelector('[data-hold="'+action+'"]')?.classList.remove('down');held.delete(e.pointerId)}
    mouse.delete(e.button);
  }
  for(const event of ['pointerup','pointercancel'])document.addEventListener(event,release);
  document.addEventListener('mouseup',e=>mouse.delete(e.button));
  document.addEventListener('mousedown',e=>{
    if(active()&&e.target===arena&&(e.button===0||e.button===2))mouse.add(e.button);
  });
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('click',e=>{
    if(scrolled&&e.detail){scrolled=false;return}
    const button=e.target.closest('button[data-cmd]');
    if(button&&!button.disabled)command(button.dataset.cmd);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='seed'){
      el.value=el.value.replace(/\D/g,'').slice(0,10);
      ui.seed=el.value;return;
    }
    const k=el.dataset.range;
    if(k){opt[k]=+el.value;document.getElementById('v-'+k).textContent=el.value;saveOptions()}
  });
  document.addEventListener('change',e=>{if(e.target.dataset.range==='sfx')sound.play('coin')});
  function moveFocus(code){
    const btns=Array.from(screen.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetWidth>0);
    const first=screen.querySelector('.primary:not(:disabled),.choice,.hero-card.active,.tab.active')||btns[0];
    if(!first)return;
    const curr=btns.includes(document.activeElement)?document.activeElement:first;
    const idx=btns.indexOf(curr),sign=code==='ArrowUp'||code==='ArrowLeft'?-1:1;
    let next;
    if(ui.view==='title'||ui.view==='pause')next=btns[(idx+sign+btns.length)%btns.length];
    else{
      const v=code==='ArrowUp'||code==='ArrowDown';
      const b=curr.getBoundingClientRect();
      let least=Infinity;
      for(const other of btns){
        if(curr===other)continue;
        const rect=other.getBoundingClientRect();
        const dx=rect.left+rect.width/2-b.left-b.width/2,dy=rect.top+rect.height/2-b.top-b.height/2;
        const [x,y]=portrait?[dy,-dx]:[dx,dy];
        const f=sign*(v?y:x),lateral=Math.abs(v?x:y);
        if(f<3)continue;
        const score=f+lateral*2.4;
        if(score<least){least=score;next=other}
      }
      if(!next)next=first;
    }
    next.focus();
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    sound.unlock();
    const code=e.code;
    if(e.target.id==='seed'&&code!=='Escape'){
      if(code==='Enter'||code==='NumpadEnter')command('start');
      return;
    }
    if(code==='Escape'){
      e.preventDefault();if(!e.repeat)goBack();return;
    }
    if(code==='KeyF'&&!e.repeat){fullscreen();return}
    if(code==='KeyH'&&!e.repeat&&['title','pause','play','select'].includes(ui.view)){command('help');return}
    if(active()){
      if(noKeys.includes(code))e.preventDefault();
      keys.add(code);
      if(e.repeat)return;
      switch(code){
        case 'Space':case 'ShiftLeft':case 'ShiftRight':queuedDash=true;break;
        case 'KeyK':case 'KeyJ':quickShot={name:code==='KeyJ'?'physical':'magic',auto:true};break;
        case 'KeyE':command('use');break;
        case 'KeyQ':command('potion');break;
        case 'KeyI':case 'KeyB':case 'Tab':command('bag');break;
        case 'KeyM':command('map');break;
        case 'KeyP':command('pause');break;
      }
      return;
    }
    if(ui.view==='bag'&&['KeyB','KeyI','Tab'].includes(code)||ui.view==='map'&&code==='KeyM'||ui.view==='pause'&&code==='KeyP'){
      e.preventDefault();if(!e.repeat)goBack();return;
    }
    if(['upgrade','select'].includes(ui.view)&&/^Digit[1-3]$/.test(code)){
      if(!e.repeat){
        const selecting=ui.view==='select';
        command((selecting?'hero:':'choose:')+(Number(code.at(-1))-1));
        if(selecting)screen.querySelector('[data-cmd="start"]')?.focus({preventScroll:true});
      }
      return;
    }
    if(e.target.type==='range')return;
    if(code.startsWith('Arrow')){e.preventDefault();moveFocus(code);return}
    if(['Enter','NumpadEnter','Space'].includes(code)){
      e.preventDefault();if(e.repeat)return;
      const focused=document.activeElement?.closest('button');
      if(focused&&focused.offsetWidth)focused.click();
      else(screen.querySelector('.primary:not(:disabled)')||screen.querySelector('.choice')||screen.querySelector('.close'))?.click();
    }
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  function suspend(){
    clearInput();if(active()&&!ui.run.waiting)show('pause');else flush();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();else lastFrame=0;
    sound.refresh();
  });
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',flush);
  window.addEventListener('resize',resize);
  document.addEventListener('fullscreenchange',()=>{resize();refreshTools();if(ui.view==='settings')refresh()});
  function loop(now){
    const dt=lastFrame?Math.min((now-lastFrame)/1000,.12):0;lastFrame=now;
    const r=ui.run;
    if(ready&&active()){
      acc+=dt;
      while(acc>=1/60&&active()){
        acc-=1/60;r.step(1/60,input());handleEvents();
      }
      if(r.clock-lastSave>4)flush();
      painter.draw(r,now/1000,{...opt,hero:r.hero});
      updateTouch();
    }else if(!r&&now-lastSpark>1000/30&&(!opt.calm||lastSpark===0)){
      coverMotion(sparks,now/1000,opt.calm);lastSpark=now;
    }
    requestAnimationFrame(loop);
  }
  el('hud').innerHTML=html.hudTools();
  touch.innerHTML=html.touchControls();
  restore();refresh();
  LD.loadArt().then(()=>{
    ready=true;fillArt();
    if(ui.run)painter.draw(ui.run,performance.now()/1000,{...opt,hero:ui.run.hero});
  }).catch(e=>notice(e.message+'，请确认 assets 文件夹与游戏入口在同一目录。',90000));
  requestAnimationFrame(loop);
})();
