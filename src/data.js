/* 灯渊 · 规则表。图标编号对应 assets/items.png，单位为像素和秒。 */
(() => {
  'use strict';
  const LD = globalThis.LD = {};
  LD.asset=name=>'assets/'+name;
  const HEROES = [
    {name:'绯灯', job:'狐面刀客', icon:0, color:'#ffad68', hp:126, mp:68, speed:242, kit:[0,6],
     talent:'拨刃', passive:'近战伤害提高 20%，闪避后下一击物理必定暴击。', story:'「我记得回家的路，只是缺了一点光。」'},
    {name:'霜铃', job:'白发术士', icon:1, color:'#dcb1ff', hp:94, mp:112, speed:233, kit:[1,7],
     talent:'星泉', passive:'法术伤害提高 20%，每秒额外回复 4 点法力。', story:'「塔底的星星，从来不会落下。」'},
    {name:'栗尾', job:'山林游侠', icon:2, color:'#b4ed86', hp:108, mp:82, speed:266, kit:[2,8],
     talent:'追风', passive:'物理远程多射一发，额外弹伤害为主弹的 55%。', story:'「宝藏分你一半，栗子得全归我。」'}
  ];
  const FLOORS = [
    {name:'苔灯遗迹', image:'moss', color:'#7effcb', note:'树根下，前人留下的灯依然亮着。', boss:8},
    {name:'寒月藏阁', image:'frost', color:'#91deff', note:'结冰的书页间，藏着那一夜的真相。', boss:9},
    {name:'焚星熔宫', image:'kiln', color:'#ffa261', note:'最后一位守灯人，在火中等你。', boss:10}
  ];
  const SEALS=[
    {name:'藤印',color:'#93f784',radius:88,charge:1.45,text:'抽打周围的敌人，回复 25 点法力。',effect:'回蓝'},
    {name:'霜印',color:'#98edff',radius:99,charge:1.31,text:'震碎敌弹，冻结附近的敌人。',effect:'冰封'},
    {name:'焰印',color:'#ff9f54',radius:111,charge:1.2,text:'向最近的三个敌人各砸下一颗陨星。',effect:'落星'}
  ];
  const MOBS = [
    // 名称、血量、移速、攻击、碰撞半径、绘制大小、经验、图鉴
    ['苔芽团',40,77,9,21,62,8,'跳起前会压低身子。看到落点后横向移动。'],
    ['赤瞳蝠',29,139,8,16,65,7,'绕着你飞，收翼后沿直线扑咬。它能越过障碍。'],
    ['断刃卫',68,100,13,21,73,11,'进入近身范围才挥刀。后撤半步，再趁它收刀还击。'],
    ['炭心鬼',50,85,10,19,67,11,'边跟随边喷火，冲到身边时会接连射出火珠。'],
    ['夜祷师',52,68,11,19,76,13,'害怕被近身，吟唱后会朝你的方向射出散弹。'],
    ['缝石傀',100,69,15,26,87,15,'重击震开一圈碎石。用法术从远处拆掉它。'],
    ['赤甲虫',78,80,14,23,73,14,'蓄力后沿直线冲锋。引它撞墙可以争取时间。'],
    ['冰魄伞',56,85,12,20,72,13,'在你的脚下召唤冰刺。等标记出现再移动。'],
    ['虬根石魈',710,71,16,51,171,42,'躲开落岩，绕过地上残留的荆棘。半血后会唤来苔芽团。'],
    ['霜羽司书',970,85,17,46,185,52,'展开冰翼时从羽箭间隙穿过。绕着冰圈走，等它冲过来再闪避。'],
    ['烬冠将军',1370,93,19,50,184,65,'刀锋划出赤线后冲锋。离开地上的熔火，闪过弹幕再出手。']
  ].map(([name,hp,speed,damage,r,size,xp,bio],id)=>({name,hp,speed,damage,r,size,xp,bio,id,boss:id>=8}));
  const PHYS='#ffcc75', MAGIC='#85deff', FIRE='#ff9754', VIOLET='#d4a2ff', HEAL='#8eeca8';
  const SLOTS=['兵器','法器','护甲','饰物'];
  const QUALITIES=['素品','精良','珍稀','传世'];
  const RARITY=['#e2e8e9','#70e2ac','#be9cff','#ffd075'];
  const GEAR = [
    // 基础伤害是每一枚弹或每一次斩击的威力
    ['赤穗刀','扇形斩击抵消飞弹。连续第三刀附带剑气。',25,.32,0,128],
    ['月牙轮','穿过敌人后飞回，再次切割沿途目标。',17,.55,0,394],
    ['猎风弓','快速射出一支贯穿两名敌人的利箭。',20,.34,0,915],
    ['裂山斧','横扫一整圈，震退敌人并扫落飞弹。',53,.66,0,148],
    ['烛龙枪','长距离刺穿前方一列目标，刺落飞弹。',37,.43,0,217],
    ['雷雀弩','一次打出五枚短弩矢，贴脸时威力惊人。',12,.61,0,440],
    ['狐火','火球命中时炸开，对周围敌人造成伤害。',42,.49,13,825],
    ['霆铃','一道雷光可在四名相邻敌人间跳跃。',31,.43,12,640],
    ['冰棱扇','扇形飞出三枚冰晶，使敌人减速两秒。',18,.53,14,663],
    ['落星印','短暂延迟后，陨星砸向目标区域。',82,.85,22,805],
    ['虚空眼','制造持续吸引敌人的漩涡，分五次造成伤害。',17,1.22,26,652],
    ['白昼镜','贯穿前方所有敌人的光束，可穿透障碍。',38,.38,12,915],
    ['玄铁甲','减轻受到的伤害。'],
    ['鹭羽衣','提高移速，缩短闪避冷却。'],
    ['潮汐袍','增加法力上限和每秒回复。'],
    ['苔木胄','增加生命上限，清除敌人后恢复生命。'],
    ['饮血牙','提高暴击率，暴击时回复 2 点生命。'],
    ['琥珀戒','进入战斗获得护盾，离开房间后消散。'],
    ['双鱼佩','燃灯爆炸范围扩大，额外提高燃灯伤害。'],
    ['藏星符','法术消耗减少，法术伤害提高。']
  ].map(([name,desc,damage,cd,cost,range],id)=>({id,name,desc,damage,cd,cost,range,
    melee:[0,3,4].includes(id),slot:id<6?0:id<12?1:id<16?2:3}));
  const BOONS=[
    ['edge','磨锋',PHYS,'物理伤害提高 22%。',5],
    ['heart','长明',HEAL,'生命上限增加 25，立即恢复 35 点生命。',5],
    ['arc','灵脉',MAGIC,'法术伤害提高 24%。',5],
    ['speed','骤雨',PHYS,'物理攻速提高 18%。',4],
    ['wellspring','涌泉',MAGIC,'法力上限增加 18，每秒额外回蓝 3 点。',4],
    ['precision','见隙','#ff9992','暴击率增加 10 个百分点。',4],
    ['step','行云',HEAL,'移动速度提高 8%，闪避冷却缩短 12%。',3],
    ['fuse','燎原',FIRE,'燃灯伤害提高 50%，爆炸范围扩大 24。',4],
    ['echo','回响',VIOLET,'每 4 次施法，额外释放一次免费的同种法术。',1],
    ['leech','汲取',HEAL,'每击败一名敌人，回复 2 点生命。',2],
    ['wake','留焰',FIRE,'闪避后原地爆燃，造成范围法术伤害。',2],
    ['ward','镇岳','#bad6eb','受到的伤害降低 9%。',3],
    ['chain','灯引',FIRE,'物理暴击时向敌人发射一枚追踪狐火。',1],
    ['shatter','碎霜',MAGIC,'法术命中令目标减速，攻击减速目标时增伤 25%。',1],
    ['wind','刃风',PHYS,'近战范围扩大 28，远程物理攻击多穿透一个目标。',2],
    ['rebound','返照','#ffe37b','首次受到致命伤时，清空敌弹并恢复一半生命。',1]
  ].map(([key,name,color,desc,limit],icon)=>({key,name,icon,color,desc,limit}));
  const ROOMS={
    start:['启程','起','#fff3cb'], fight:['战室','战','#ffb784'], shop:['蛙商','商','#ffdb75'],
    shrine:['灵泉','泉','#81e8d1'], treasure:['宝库','宝','#ffdb75'], elite:['执灯者','精','#e7a2ff'],
    boss:['首领','首','#ff8080']
  };
  const DIRS=[
    {dx:0,dy:-1,x:640,y:110,name:'北'}, {dx:1,dy:0,x:1210,y:360,name:'东'},
    {dx:0,dy:1,x:640,y:637,name:'南'}, {dx:-1,dy:0,x:70,y:360,name:'西'}
  ];
  const WALL={l:68,r:1212,t:110,b:636};
  const TAU=Math.PI*2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const shift=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
  class Random {
    constructor(seed){this.state=(seed>>>0)||1}
    next(){
      let n=this.state;
      n^=n<<13; n^=n>>>17; n^=n<<5;
      this.state=n>>>0;
      return this.state/4294967296;
    }
    int(n){return Math.floor(this.next()*n)}
    pick(list){return list[this.int(list.length)]}
    shuffle(list){
      const a=[...list];
      for(let i=a.length-1;i>0;i--){const j=this.int(i+1); [a[i],a[j]]=[a[j],a[i]]}
      return a;
    }
  }
  function gearBonus(g){
    if(!g)return '';
    const t=g.tier+1;
    switch(g.id){
      case 12:return '减伤 '+(10+t*5)+'%';
      case 13:return '移速 +'+(6+4*t)+'%　闪避冷却 −'+(8+4*t)+'%';
      case 14:return '法力 +'+(16+t*9)+'　回复 +'+(t+2)+'/秒';
      case 15:return '生命 +'+(14+t*9)+'　清房回复 '+(4+t*2);
      case 16:return '暴击率 +'+(6+t*4)+'%';
      case 17:return '护盾 +'+(9+t*6);
      case 18:return '燃灯 +'+(35+t*20)+'%　范围 +40';
      case 19:return '消耗 −'+(10+5*t)+'%　法术 +'+(5*t)+'%';
      default:return '基础威力 '+basePower(g)+'　间隔 '+GEAR[g.id].cd+' 秒'+(GEAR[g.id].cost?'　法力 '+GEAR[g.id].cost:'');
    }
  }
  const basePower=g=>Math.round(GEAR[g.id].damage*(1+g.tier*.24));
  const gear=(id,tier=0)=>({id,tier});
  Object.assign(LD,{HEROES,FLOORS,SEALS,MOBS,PHYS,MAGIC,FIRE,VIOLET,HEAL,SLOTS,QUALITIES,RARITY,GEAR,BOONS,ROOMS,DIRS,WALL,
    TAU,clamp,dist,angle,shift,delta,clock,Random,gearBonus,basePower,gear});
})();
