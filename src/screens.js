/* 菜单使用原生按钮，鼠标、触摸和键盘触发相同的操作。 */
(() => {
  'use strict';
  const {art,icon,svg,clock,HEROES,GEAR,MOBS,BOONS,SLOTS,QUALITIES,RARITY,ROOMS,DIFFICULTIES,gearBonus,basePower}=LD;
  const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const btn=(cmd,txt,cls='',off=false,extra='')=>`<button type="button" data-cmd="${cmd}" class="${cls}" ${off?'disabled':''} ${extra}>${txt}</button>`;
  const tool=(cmd,key,txt)=>btn(cmd,svg(key,23),'tool',false,`title="${txt}" aria-label="${txt}"`);
  const title=t=>`<h2><i></i>${t}<i></i></h2>`;
  const crest=()=>`<div class="crest"><i></i>${svg('star',15)}<i></i></div>`;
  const corners='<b class="corner tl"></b><b class="corner tr"></b><b class="corner bl"></b><b class="corner br"></b>';
  const back=()=>btn('back',svg('close',18),'tool close',false,'aria-label="返回" title="返回 (Esc)"');
  const panel=(cls,body,canClose=true)=>`<article class="frame ${cls}">${corners}${canClose?back():''}${body}</article>`;
  const gold=n=>`<span class="coins">${icon(22,27)}${n}</span>`;
  const key=s=>`<kbd>${s}</kbd>`;
  const stat=(name,v)=>`<span>${name}<b>${v}</b></span>`;
  const equipName=g=>`<b style="color:${RARITY[g.tier]}">${GEAR[g.id].name}</b>`;
  function primary(cmd,name,cls=''){
    return btn(cmd,`<i class="arrowL"></i><span>${name}</span><i class="arrowR"></i>`,'primary '+cls);
  }
  function home(u){
    const continued=!!u.saved;
    return `<section class="title-menu ${continued?'has-save':''}" aria-label="灯渊 主菜单">
      <h1><img src="${LD.asset('title.png')}" alt="灯渊" draggable="false"></h1>
      ${crest()}
      <nav>
        ${primary(continued?'continue':'new',continued?'继续冒险':'开始冒险','menu-item')}
        ${continued?btn('new','新的冒险','menu-item secondary'):''}
        ${btn('journal','冒险图鉴','menu-item secondary')}
        ${btn('settings','游戏设置','menu-item secondary')}
      </nav>
    </section>`;
  }
  function tools(u){
    return tool('help','help','操作指南')+tool('mute',u.opt.mute?'mute':'speaker',u.opt.mute?'开启声音':'静音')+
      tool('fullscreen',document.fullscreenElement?'small':'full',document.fullscreenElement?'退出全屏':'全屏');
  }
  function select(u){
    return panel('select',`${title('选择旅人')}
      <div class="heroes">${HEROES.map((h,i)=>{
        const active=i===u.hero;
        return btn('hero:'+i,`<div style="--accent:${h.color}" class="portrait">
          <div class="sprite-pool">${art('cast',h.icon,144)}</div>
          <h3>${h.name} <small>${h.job}</small></h3>
          <div class="hero-bars"><span>生命 ${h.hp}</span><span>法力 ${h.mp}</span></div>
          <div class="kit">${h.kit.map(id=>`<span>${icon(id,34)}${GEAR[id].name}</span>`).join('')}</div>
          <p><strong>${h.talent}</strong>　${h.passive}</p>
          ${active?`<span class="selected">${svg('check',17)}</span>`:''}
        </div>`,'hero-card '+(active?'active':''),false,`aria-pressed="${active}"`);
      }).join('')}</div>
      <div class="difficulty"><span>难度</span>${DIFFICULTIES.map((d,i)=>btn('diff:'+i,d.name,u.diff===i?'tab active':'tab')).join('')}
        <em>${DIFFICULTIES[u.diff].desc}</em></div>
      <div class="bottom">${btn('help',svg('book',20)+' 操作指南','minor')}
        ${primary('start','提灯出发')}
        <label class="seed">种子<input id="seed" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="10" autocomplete="off" placeholder="随机" value="${esc(u.seed)}" aria-label="地图种子，留空随机"></label>
      </div>`);
  }
  function pause(u){
    const r=u.run;
    return panel('pause small',`${title('暂停冒险')}
      <p class="subtitle">${r.level.name}　·　${clock(r.clock)}</p>
      <p class="flavor">${HEROES[r.hero].story}</p>
      <nav>${primary('back','继续游戏')}${btn('help','操作指南','secondary')}
        ${btn('settings','游戏设置','secondary')}
        ${btn('title',u.canSave?'保存并回到标题':'回到标题','secondary')}
      </nav><p class="fine">本局种子　${r.seed}</p>`,false);
  }
  function settings(u){
    const slider=(id,name)=>`<label class="setting"><span>${name}</span><input type="range" min="0" max="100" data-range="${id}" aria-label="${name}" value="${u.opt[id]}"><b id="v-${id}">${u.opt[id]}</b></label>`;
    const toggle=(id,name)=>btn('toggle:'+id,`<span>${name}</span><b class="switch ${u.opt[id]?'on':''}">${u.opt[id]?'开':'关'}</b>`,'setting',false,`aria-pressed="${u.opt[id]}"`);
    return panel('preferences',`${title('游戏设置')}
      <div class="setting-list">
      ${slider('music','背景音乐')}${slider('sfx','战斗音效')}
      ${toggle('mute','静音')}${toggle('numbers','伤害数字')}${toggle('calm','减少动效与震动')}${toggle('touch','触屏操作')}
      </div>
      <div class="backup-actions">
        ${btn('download','导出进度','minor',!u.saved&&!u.meta.runs)}
        ${u.run?'<small>回到标题后可以导入</small>':btn('upload','导入进度','minor')}
      </div>
      <div class="line-actions">${btn('fullscreen',svg(document.fullscreenElement?'small':'full',19)+(document.fullscreenElement?' 退出全屏':' 全屏显示'),'minor') }${primary('back','完成')}</div>`);
  }
  function importSave(u){
    const {run:r,journal:m}=u.incoming;
    return panel('small confirm',`${title('导入进度')}
      <p>${r?HEROES[r.hero].name+'　·　'+r.level.name+'　·　等级 '+r.lvl:'仅有图鉴和战绩，没有进行中的冒险'}<br>启程 ${m.runs} 次　·　通关 ${m.wins} 次</p>
      <p class="warn">导入会替换当前的冒险、图鉴和战绩。</p>
      <div class="line-actions">${primary('back','保留原进度')}${btn('apply','确认导入','secondary')}</div>`);
  }
  function help(u){
    const bindings=[['WASD / 方向键','移动，走向发光的门即可穿过'],['左键 / J','物理攻击，命中回复法力'],['右键 / K','施放法术，消耗法力'],['空格 / Shift','闪避，短时间内免伤'],['E','开箱、交易、喝泉水、传送'],['Q','喝药，恢复 45% 生命'],['B / Tab','更换装备，清房后可锻造'],['M','楼层地图与快速传送'],['Esc / P','暂停或返回']];
    return panel('guide',`${title('操作指南')}
      <div class="columns"><div class="bindings">${bindings.map(([k,v])=>`<div>${key(k)}<span>${v}</span></div>`).join('')}</div>
      <div class="hints">
        <h3>${icon(23,36)} 以刃养灯</h3>
        <p>物理与法术在 2.6 秒内击中同一敌人，会引发「燃灯」爆炸。连用同类攻击，第四次物理必暴或法术免耗。</p>
        <h3>${icon(0,35)} 瞄准与闪避</h3>
        <p>鼠标瞄准，按住 J 和 K 可锁敌交替攻击。缺蓝时按住 K 回蓝。近战可击落飞弹，红圈要走开。${u.opt.touch?'触屏用左侧摇杆移动，右侧按住图标攻击。':'设置可开启触控。'}</p>
        <h3>${art('props',3,38)} 如何下楼</h3>
        <p>清房后看地图找执灯者，击败它和守卫夺回灯芯。打倒首领，在中央传送。闪避穿过发亮的地印可以反制机关。</p>
      </div></div>
      <div class="line-actions">${primary('back','知道了')}</div>`);
  }
  function confirm(u){
    const r=u.saved;
    return panel('small confirm',`${title('重新出发')}
      <p>${HEROES[r.hero].name} 的旅程还没有结束。<br>${r.level.name}　·　等级 ${r.lvl}　·　${clock(r.clock)}</p>
      <p class="warn">新冒险会替换这一局的存档。</p>
      <div class="line-actions">${btn('back','保留存档','secondary')}${primary('replace','开始新冒险')}</div>`);
  }
  function upgrade(u){
    const r=u.run;
    return panel('upgrade',`${title('灯火升阶')}
      <p class="subtitle">等级 ${r.lvl}　·　选择一项祝福</p>
      <div class="choices">${r.choices.map((k,i)=>{
        const b=BOONS.find(v=>v.key===k);
        return btn('choose:'+i,`<div class="boon" style="--accent:${b.color}">
          <div class="sprite-pool">${art('boons',b.icon,99)}</div>
          <h3>${b.name}</h3><span class="muted">${b.limit===1?'独有祝福':'第 '+(r.boon(b.key)+1)+' 阶'}</span>
          <p>${b.desc}</p><kbd>${i+1}</kbd>
        </div>`,'choice');
      }).join('')}</div>
      <div class="line-actions">${btn('reroll','换一批　'+r.rerolls+' 次','secondary',!r.rerolls)}</div>`,false);
  }
  function effective(g,r){
    if(GEAR[g.id].slot>1)return gearBonus(g);
    const w=r.weaponStats(g);
    return '威力 '+w.power+'　间隔 '+Number(w.cd.toFixed(2))+' 秒'+(w.cost?'　法力 '+w.cost:'');
  }
  function forge(r,slot){
    const info=r.forgeInfo(slot);
    if(!info)return '<div class="max-tier">传世 · 已达到最高品质</div>';
    const {next,price,available,locked}=info;
    const detail=GEAR[next.id].slot<2?'威力 '+r.power(slot)+' → '+r.weaponStats(next).power:gearBonus(next);
    return `<div class="anvil"><div><b style="color:${RARITY[next.tier]}">锻造至${QUALITIES[next.tier]}</b>
      <small>${detail}</small></div>${locked?'<small>'+locked+'</small>':btn('forge',gold(price)+' 锻造','secondary',!available)}</div>`;
  }
  function compare(g,r){
    return `<div class="gear-info">${icon(g.id,65)}<div>${equipName(g)} <small>${QUALITIES[g.tier]} · ${SLOTS[GEAR[g.id].slot]}</small>
      <div class="attrib">${effective(g,r)}</div></div></div>
      <p>${GEAR[g.id].desc}</p>`;
  }
  function inventory(u){
    const r=u.run,s=r.stats;
    const active=u.slot<4?r.equip[u.slot]:r.bag[u.slot-4],other=active&&u.slot>=4?r.equip[GEAR[active.id].slot]:null;
    const bonuses=BOONS.filter(b=>r.boon(b.key));
    return panel('inventory',`${title('行囊')}
      <div class="inventory-grid"><div class="equipment">
        <h3>${art('cast',r.hero,54)}${HEROES[r.hero].name} <small>等级 ${r.lvl}　·　${HEROES[r.hero].job}</small> ${gold(r.coins)}</h3>
        <div class="stat-list">${stat('物理威力',r.power(0))}${stat('法术威力',r.power(1))}${stat('暴击率',Math.round(s.crit*100)+'%')}${stat('减伤',Math.round(s.armor*100)+'%')}${stat('每秒回蓝',s.regen)}${stat('燃灯威力',s.fuse)}</div>
        <div class="worn">${r.equip.map((g,i)=>btn('slot:'+i,`<i>${g?icon(g.id,49):svg('plus',22)}</i><span>${SLOTS[i]}<br>${g?equipName(g):'<b class="muted">未装备</b>'}</span>`,'equip-slot '+(u.slot===i?'active':''))).join('')}</div>
        <div class="bag-title">备用装备 <small>${r.bag.length} 件</small></div>
        <div class="bag-items">${r.bag.length?r.bag.map((g,i)=>btn('slot:'+(i+4),icon(g.id,44),'bag-item '+(u.slot===i+4?'active':''),false,`title="${GEAR[g.id].name}" aria-label="${GEAR[g.id].name}" style="--quality:${RARITY[g.tier]}"`)).join(''):'<p class="muted">清房、开宝箱或向蛙商购买装备。</p>'}</div>
      </div>
      <div class="details ${other?'comparing':''}">${active?`<small>${u.slot<4?'已装备':'换上后'}</small>${compare(active,r)}
        ${u.slot<4?forge(r,u.slot):''}
        ${other?`<hr><small>当前穿戴</small>${compare(other,r)}`:''}
        ${u.slot>=4?`<div class="line-actions">${primary('wear','换上')}${btn('sell','拆解　+'+gold(8+active.tier*5),'secondary')}</div>`:''}`:
        '<p class="muted">这个位置还空着。取得第一件对应装备时就会自动穿戴。</p>'}
      <hr><small>本局祝福　${bonuses.length} 种</small>
      <div class="boon-list">${bonuses.length?bonuses.map(b=>btn('boon:'+b.key,art('boons',b.icon,25)+b.name+' ×'+r.boon(b.key),'chip '+(u.focusBoon===b.key?'active':''),false,`title="${b.desc}"`)).join(''):'<p class="muted">升级时可以选择祝福。</p>'}</div>
      <p class="boon-note">${bonuses.find(b=>b.key===u.focusBoon)?.desc||''}</p>
      ${!other?`<div class="talent"><strong>${HEROES[r.hero].talent}</strong>　${HEROES[r.hero].passive}</div>`:''}
      </div></div>`);
  }
  function shop(u){
    const r=u.run;
    return panel('shop',`${title('蛙商的货摊')}
      <div class="seller">${art('cast',3,96)}<span>「钱在井底只是块铁。趁热换件好东西吧。」</span>${gold(r.coins)}</div>
      <div class="stock">${r.room.stock.map((o,i)=>{
        const g=o.gear,name=g?equipName(g):'<b>赤露瓶</b>';
        const full=o.potion&&r.pots>=5;
        return `<div class="product ${o.sold?'sold':''}">${icon(o.potion?20:g.id,54)}
          <div>${name} <small>${g?QUALITIES[g.tier]+' · '+SLOTS[GEAR[g.id].slot]:'药水　'+r.pots+' / 5'}</small><p>${g?effective(g,r)+'　'+GEAR[g.id].desc:'恢复 45% 生命。最多携带五瓶。'}</p></div>
          ${btn('buy:'+i,o.sold?'已售出':full?'已满':gold(o.price)+' 购买','secondary',o.sold||o.price>r.coins||full)}</div>`;
      }).join('')}</div>`);
  }
  function map(u){
    const r=u.run,nodes=r.map;
    const cx=(Math.min(...nodes.map(o=>o.x))+Math.max(...nodes.map(o=>o.x)))/2;
    const cy=(Math.min(...nodes.map(o=>o.y))+Math.max(...nodes.map(o=>o.y)))/2;
    const pos=o=>({x:(o.x-cx)*127+346,y:(o.y-cy)*86+228});
    let lines='';
    for(const o of nodes)for(const i of o.links)if(i>o.id){
      const a=pos(o),b=pos(nodes[i]);
      lines+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${o.clear&&nodes[i].clear?'#64bda6':'#46516b'}" stroke-width="6" />`;
    }
    return panel('world-map',`${title('第'+['一','二','三'][r.floor]+'层 · '+r.level.name)}
      <div class="map-layout">
        <div class="network"><svg width="692" height="456" aria-hidden="true">${lines}</svg>
        ${nodes.map(o=>{
          const {x,y}=pos(o),here=o.id===r.index,known=o.seen||['elite','boss'].includes(o.type);
          const color=here?'#ffd779':o.clear?'#7ad2ba':known?ROOMS[o.type][2]:'#7b889c';
          return btn('travel:'+o.id,`<b>${known?ROOMS[o.type][0]:'未知'}</b>${here?'<em>所在位置</em>':o.clear?svg('check',13):''}`,'node '+(here?'here':''),!o.clear||here||!r.cleared,`style="--accent:${color};top:${y}px;left:${x}px"`);
        }).join('')}</div>
        <div class="map-notes">${icon(23,75)}<h3>${r.objective()}</h3>
          <p>${r.room.type==='boss'&&r.cleared?r.level.note:r.key?'灯芯已点亮。前往首领房，或再搜集一些补给。':'击败执灯者和它的守卫，夺取灯芯后才能进入首领房。'}</p>
          <p class="green">${r.cleared?'点击打勾的房间，可直接传送。':'战斗中无法传送。'}</p>
          <small>已探索 ${nodes.filter(o=>o.visited).length} / ${nodes.length}　种子 ${r.seed}</small>
          <div class="seal-info">${art('seals',r.floor+3,44)}<b style="color:${LD.SEALS[r.floor].color}">${LD.SEALS[r.floor].name}</b></div>
          <p class="seal-text">靠近会引爆。闪避穿过可${LD.SEALS[r.floor].text}</p>
        </div>
      </div>`);
  }
  function journal(u){
    const m=u.meta,tab=u.tab;
    const list=[MOBS,GEAR,BOONS][tab],i=u.index,o=list[i];
    const occurred=(it,k)=>tab===0?(m.marks[k]||0)>0:tab===1?m.found.includes(k):m.blessings.includes(it.key);
    const pic=(it,k,sz)=>tab===0?art(k<8?'cast':'props',k<8?k+4:k-8,sz):tab===1?icon(k,sz):art('boons',it.icon,sz);
    const count=list.filter(occurred).length;
    const sub=tab===0?(o.boss?'楼层首领':'地牢怪物'):tab===1?SLOTS[o.slot]+' · '+(o.slot===0?'物理':o.slot===1?'法术':'穿戴'):(o.limit===1?'独有祝福':'最多叠加 '+o.limit+' 阶');
    return panel('journal',`${title('冒险图鉴')}
      <div class="tab-line">${['怪物','装备','祝福'].map((v,k)=>btn('tab:'+k,v,'tab '+(tab===k?'active':''))).join('')}<span>已收录 ${count} / ${list.length}</span></div>
      <div class="entries">
        <div class="catalogue">${list.map((it,k)=>btn('entry:'+k,pic(it,k,56)+`<span>${it.name}</span>${occurred(it,k)?'<i></i>':''}`,'entry '+(i===k?'active':''))).join('')}</div>
        <div class="entry-info"><div class="sprite-pool">${pic(o,i,134)}</div><h3>${o.name}</h3><small>${sub}</small>
        <p>${o.bio||o.desc}</p>
        <em>${tab===0?'累计击败 '+(m.marks[i]||0)+' 次':tab===1?gearBonus({id:i,tier:0}):occurred(o,i)?'已获得过这项祝福':'尚未获得'}</em></div>
      </div>
      <div class="history">${stat('启程',m.runs)}${stat('通关',m.wins)}${stat('击败',Object.values(m.marks).reduce((a,b)=>a+b,0))}${stat('最高等级',m.best)}${stat('最快通关',m.fast?clock(m.fast):'—')}</div>`);
  }
  function victory(r){
    const memory=[
      '「看，回家的那条路，亮了。」',
      '「原来塔底的星星，是千家万户的灯。」',
      '「这回，咱们去城里买一袋糖炒栗子。」'
    ];
    const kit=r.equip.filter(Boolean).map(g=>`<span style="color:${RARITY[g.tier]}">${icon(g.id,41)}${GEAR[g.id].name}</span>`).join('');
    return `<div class="dawn" aria-hidden="true"><img alt="" src="${LD.asset('dawn.png')}">${Array.from({length:14},(_,i)=>`<i style="left:${43+i*4}%;animation-delay:-${i*3.3}s;animation-duration:${12+i%4*3}s"></i>`).join('')}</div>`+
      panel('result won',`${title('归途已明')}
      <div class="homecoming">${art('cast',r.hero,76)}<div><h3>${HEROES[r.hero].name}</h3>
      <small>${DIFFICULTIES[r.diff].name}　·　种子 ${r.seed}</small></div></div>
      <p>${memory[r.hero]}</p>
      <div class="history">${stat('等级',r.lvl)}${stat('击败',r.kills)}${stat('清房',r.roomsDone)}${stat('燃灯',r.fusions)}${stat('反制',r.counters)}${stat('用时',clock(r.clock))}</div>
      <div class="final-kit">${kit}</div>
      <div class="line-actions">${primary('new','再来一局')}${btn('title','回到标题','secondary')}${btn('retry','重试同一种子','secondary')}</div>`,false);
  }
  function result(u){
    const r=u.run;
    if(r.status==='won')return victory(r);
    return panel('result',`${title('灯火熄灭')}
      <div class="final-art">${art('cast',r.hero,114)}</div>
      <p>止步于${r.level.name}。最后一击来自${esc(r.cause)}。</p>
      <div class="history">${stat('等级',r.lvl)}${stat('击败',r.kills)}${stat('清房',r.roomsDone)}${stat('燃灯',r.fusions)}${stat('反制',r.counters)}${stat('用时',clock(r.clock))}</div>
      <div class="fine">${DIFFICULTIES[r.diff].name}　·　${HEROES[r.hero].name}　·　种子 ${r.seed}</div>
      <div class="line-actions">${btn('title','回到标题','secondary')}${primary('new','再来一局')}${btn('retry','重试同一种子','secondary')}</div>`,false);
  }
  function hudTools(){
    return `<div class="pause-hit">${tool('pause','pause','暂停 (Esc)')}</div>
      <div class="dock">
        ${btn('bag',svg('bag')+'背包 '+key('B'),'dock-btn')}
        ${btn('map',svg('map')+'地图 '+key('M'),'dock-btn')}
      </div><button data-cmd="map" class="mini-hit" title="查看地图 (M)" aria-label="查看地图"></button>`;
  }
  function touchControls(){
    return `<div id="stick"><i></i></div>
      <button class="t-btn t-hit" data-hold="physical" aria-label="物理攻击"></button>
      <button class="t-btn t-cast" data-hold="magic" aria-label="法术攻击"></button>
      <button class="t-btn t-step" data-hold="dash" aria-label="闪避">${icon(24,51)}</button>
      <button class="t-btn t-heal" data-cmd="potion" aria-label="喝药">${icon(20,45)}<b></b></button>
      <button class="t-btn t-use" data-cmd="use">互动</button>`;
  }
  LD.html={title:home,select,pause,settings,help,confirm,importSave,upgrade,bag:inventory,shop,map,journal,result,tools,hudTools,touchControls};
})();
