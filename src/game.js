/* 可保存的单局状态。模拟不读取浏览器时钟或 DOM，便于在固定输入下复现。 */
(() => {
  'use strict';
  const {Random,clamp,dist,GEAR,MOBS,FLOORS,HEROES,BOONS,DIRS,ROOMS,PHYS,MAGIC,HEAL,FIRE,VIOLET,
    makeMap,makeBlocks,encounter,gear,basePower,nearest,move,RARITY}=LD;
  const atCenter={x:640,y:378};
  const DIFFICULTIES=[
    {name:'微光',health:.84,harm:.62,speed:.86,pots:3,desc:'敌人较慢，受到的伤害降低 38%'},
    {name:'长夜',health:1,harm:1,speed:1,pots:2,desc:'标准难度，带两瓶药出发'},
    {name:'烬灭',health:1.28,harm:1.32,speed:1.13,pots:1,desc:'敌人更快、更强，只带一瓶药'}
  ];
  class Run {
    constructor(hero=0,seed=Date.now(),diff=1){
      this.version=1;
      this.hero=hero;this.seed=seed>>>0||1;this.diff=diff;
      this.rng=new Random(this.seed^0x2116aca);
      this.clock=0;this.wave=0;this.nextWave=0;this.uid=0;this.roomTime=0;this.kills=0;this.roomsDone=0;
      this.hits=0;this.fusions=0;this.counters=0;this.sealIntro=-1;this.marks={};this.found=[];this.cause='';this.status='playing';
      this.coins=12;this.pots=DIFFICULTIES[diff].pots;
      this.lvl=1;this.xp=0;this.need=23;this.pending=0;this.choices=[];this.boons={};
      this.rerolls=2;this.bag=[];this.equip=HEROES[hero].kit.map(i=>gear(i)).concat(null,null);
      this.found.push(...HEROES[hero].kit);
      this.fx=[];this.events=[];this.hint=null;
      this.p={...atCenter,r:17,hp:HEROES[hero].hp,mp:HEROES[hero].mp,shield:0,face:1,aim:0,
        vx:0,vy:0,walk:0,ifr:0,dash:0,dashCD:0,dashA:0,guaranteed:false,hit:0,cd:[0,0],attack:0,mode:0,
        combo:0,comboLife:0,castCount:0,streak:0,lowMana:0,parry:0,swing:1,actionLock:0,manaLock:0,channel:0};
      this.recalc();this.nextFloor(0);
    }
    get room(){return this.map[this.index]}
    get level(){return FLOORS[this.floor]}
    get difficulty(){return DIFFICULTIES[this.diff]}
    get blocks(){return this.room.blocks}
    get cleared(){return this.room.clear}
    get charged(){return this.p.streak===3?this.p.mode:-1}
    get manaCost(){return this.charged===1?0:this.stats.cost}
    get active(){return this.status==='playing'&&!this.choices.length}
    boon(k){return this.boons[k]||0}
    worn(id){const g=this.equip[GEAR[id].slot];return g?.id===id?1+g.tier:0}
    // 背包、货摊、锻造预览和实际结算都从这里取值，预览时不动角色状态。
    weaponStats(g){
      const d=GEAR[g.id],progress=1+.047*(this.lvl-1),amulet=this.worn(19);
      const mult=d.slot===0
        ?progress*(1+.22*this.boon('edge')+(this.hero===0&&d.melee?.2:0))
        :progress*(1+.24*this.boon('arc')+(this.hero===1?.2:0)+.05*amulet);
      return {
        mult,power:Math.round(basePower(g)*mult),
        cd:d.cd/(d.slot===0?1+.18*this.boon('speed'):1),
        cost:d.slot===0?0:Math.max(1,Math.round(d.cost*(amulet?.90-.05*amulet:1)))
      };
    }
    recalc(){
      const h=HEROES[this.hero],b=k=>this.boon(k),w=i=>this.worn(i),p=this.p;
      const left=this.weaponStats(this.equip[0]),right=this.weaponStats(this.equip[1]);
      this.stats={
        maxHp:h.hp+25*b('heart')+(w(15)?14+9*w(15):0),
        maxMp:h.mp+18*b('wellspring')+(w(14)?16+9*w(14):0),
        speed:h.speed*(1+.08*b('step')+(w(13)?.06+.04*w(13):0)),
        regen:4+(this.hero===1?4:0)+3*b('wellspring')+(w(14)?2+w(14):0),
        phys:left.mult,magic:right.mult,power:[left.power,right.power],
        crit:.09+.10*b('precision')+(w(16)?.06+.04*w(16):0),
        armor:Math.min(.65,.09*b('ward')+(w(12)?.1+.05*w(12):0)),
        cost:right.cost,cd:[left.cd,right.cd],
        dash:1.1*(1-.12*b('step'))*(w(13)?.92-.04*w(13):1),
        fuse:Math.round((22+this.lvl*3)*(1+.5*b('fuse')+(w(18)?.35+.2*w(18):0))),
        fuseR:104+24*b('fuse')+(w(18)?40:0)
      };
      p.hp=Math.min(p.hp,this.stats.maxHp);p.mp=Math.min(p.mp,this.stats.maxMp);
    }
    power(i){return this.stats.power[i]}
    emit(type,data={}){this.events.push({type,...data})}
    sound(name){this.emit('sound',{name})}
    tell(text,color='#fff2ce',ttl=2){this.hint={text,color,ttl}}
    effect(kind,o,duration,data={}){
      if(this.fx.length>=220)this.fx.shift();
      this.fx.push({kind,x:o.x,y:o.y,life:duration,total:duration,...data});
    }
    text(o,text,color,large=false){
      const neighbors=this.fx.filter(e=>e.kind==='text'&&e.life>.24&&Math.abs(e.x-o.x)<72&&Math.abs(e.y-o.y)<83);
      const lane=[0,1,2,3,4].find(n=>!neighbors.some(e=>e.lane===n))??0;
      this.effect('text',o,.78,{text,color,large,lane,offset:lane*23});
    }
    damageNumber(e,amount,critical,color){
      // 一次散射、同帧连锁和燃灯合并为一笔，始终给敌人的起手动作留出空间。
      let old=this.fx.find(f=>f.kind==='damage'&&f.target===e.uid&&f.total-f.life<.155);
      if(old){
        old.amount+=amount;old.critical||=critical;
        if(critical)old.color=color;
        return old;
      }
      const side=e.x>1100?-1:e.x<186?1:e.x>=this.p.x?1:-1;
      const pos={x:e.x+side*(e.boss?131:e.elite?56:21),y:Math.max(157,e.y-(e.boss?67:e.elite?81:65))};
      for(const f of this.fx){
        if(f.kind!=='damage'||f.target!==e.uid||f.life<.1)continue;
        f.offset+=16;f.life=Math.min(f.life,.35);
      }
      this.effect('damage',pos,.61,{amount,critical,color,target:e.uid,side,offset:0,burn:false});
      return this.fx.at(-1);
    }
    burst(o,color,r=36,n=12){this.effect('burst',o,.39,{color,r,n,phase:this.clock*47})}
    nextFloor(n){
      this.floor=n;this.key=false;this.map=makeMap(this.seed,n);
      if(n>0){
        this.p.hp=Math.min(this.stats.maxHp,this.p.hp+Math.round(this.stats.maxHp*.32));
        this.p.mp=this.stats.maxMp;this.pots=Math.min(5,this.pots+1);
        this.rerolls++;
      }
      this.enter(0,-1);
    }
    enter(index,from){
      this.index=index;this.wave=1;this.nextWave=0;this.roomTime=0;this.fx=[];this.shots=[];this.zones=[];this.later=[];
      this.hint=null;this.doorLock=.38;this.exitTimer=0;this.sinceGold=0;
      const r=this.room, p=this.p;
      const first=!r.visited;
      r.visited=true;r.seen=true;
      for(const i of r.links)if(i>=0)this.map[i].seen=true;
      if(first){
        r.blocks=makeBlocks(r,this.floor);
        if(r.type==='shop')this.stockShop();
      }
      const entry=from<0?{x:516,y:378}:{
        x:DIRS[from].x-DIRS[from].dx*111,y:DIRS[from].y-DIRS[from].dy*99};
      Object.assign(p,entry,{vx:0,vy:0,attack:0,dash:0,ifr:.65,hit:0,shield:0,parry:0,combo:0,comboLife:0,streak:0,
        face:from===1?-1:1,aim:from===1?Math.PI:0});
      move(p,0,0,this.blocks);
      this.mobs=[];
      for(const e of encounter(r,this.floor,p))this.spawn(e.id,e.x,e.y,e.elite);
      r.clear=!this.mobs.length;
      this.seals=LD.makeSeals(r,p,this.mobs);
      if(this.seals.length&&this.sealIntro!==this.floor){
        const info=LD.SEALS[this.floor];
        this.tell(info.name+'靠近就会引爆，闪避穿过可'+info.effect,info.color,4);
        this.sealIntro=this.floor;
      }
      this.waiting=this.floor===0&&index===0&&first;
      if(!r.clear&&this.worn(17))p.shield=9+6*this.worn(17);
      if(r.clear&&first)this.roomsDone++;
      if(first&&r.type==='elite')this.tell('击败执灯者，夺取灯芯',VIOLET,2.5);
      if(first&&r.type==='boss')this.sound('roar');
      this.emit('room',{first});this.emit('save');
    }
    spawn(id,x,y,elite=false){
      const d=MOBS[id], difficulty=this.difficulty;
      const healthScale=d.boss?[4.2,4.6,5.2][this.floor]:[2.28,3.55,5.1][this.floor];
      const hp=Math.ceil(d.hp*healthScale*difficulty.health*(elite?2.5:1));
      const e={id,uid:++this.uid,x,y,r:d.r*(elite?1.26:1),hp,max:hp,
        speed:d.speed*difficulty.speed*(1+this.floor*.055),damage:Math.round(d.damage*(d.boss?1:1+this.floor*.14)*(elite?1.25:1)),
        boss:d.boss,elite,fly:[1,7,9].includes(id),face:x<this.p.x?1:-1,walk:0,vx:0,vy:0,kx:0,ky:0,
        state:'seek',cd:.45+this.rng.next()*.6,timer:0,period:0,turn:0,a:0,phase:0,
        flash:0,slow:0,stun:0,mark:-1,markTime:0,fuseCD:0,orbit:this.rng.pick([-1,1]),born:this.clock};
      move(e,0,0,this.blocks,e.fly);
      this.mobs.push(e);
      return e;
    }
    doorIndex(near=88){
      let k=-1,best=near;
      DIRS.forEach((d,i)=>{
        const distance=dist(this.p,d);
        if(this.room.links[i]>=0&&distance<best){k=i;best=distance}
      });
      return k;
    }
    canGo(i){return this.cleared&&i>=0&&this.room.links[i]>=0&&(this.map[this.room.links[i]].type!=='boss'||this.key)}
    go(i){
      if(!this.active||!this.canGo(i)||this.doorLock>0)return false;
      this.collectAll();this.enter(this.room.links[i],(i+2)%4);
      return true;
    }
    travel(index){
      if(!this.cleared||!this.active||index===this.index||!this.map[index]?.clear||!this.map[index].visited)return false;
      this.collectAll();this.enter(index,-1);return true;
    }
    objective(){
      if(this.room.type==='boss'&&this.cleared)return this.floor===2?'点燃归途之灯':'踏入传送门';
      if(this.room.type==='boss')return this.mobs.some(e=>e.boss)?'击败'+MOBS[this.level.boss].name:'清除剩余的增援';
      if(this.room.type==='elite'&&!this.key)return this.wave>1?'击退守卫，夺取灯芯':'夺取灯芯';
      return this.key?'前往首领房':'寻找执灯者';
    }
    feature(){
      const r=this.room;
      if(r.type==='shop')return {...atCenter,kind:'shop',name:'与蛙商交易'};
      if(r.type==='treasure')return {...atCenter,kind:'treasure',name:'开启宝箱',used:r.opened};
      if(r.type==='shrine')return {...atCenter,kind:'shrine',name:'饮用灵泉',used:r.opened};
      if(r.type==='boss'&&r.clear)return {...atCenter,kind:'portal',name:this.floor<2?'前往'+FLOORS[this.floor+1].name:'点亮归途'};
      return null;
    }
    nearby(){
      const f=this.feature();
      if(f&&!f.used&&dist(f,this.p)<116)return f;
      const d=this.doorIndex(73);
      if(d>=0&&this.canGo(d))return {kind:'door',name:'进入'+ROOMS[this.map[this.room.links[d]].type][0],d};
      return null;
    }
    interact(){
      if(!this.active)return;
      const f=this.nearby(),r=this.room;
      if(!f){
        if(!r.clear)this.tell('清除敌人，门就会打开');
        else this.tell(this.feature()&&!this.feature().used?'走近房间中央再互动':'走到亮起的门前即可通过');
        return;
      }
      if(f.kind==='door'){this.go(f.d);return}
      if(f.kind==='shop'){this.emit('shop');return}
      if(f.kind==='portal'){
        if(this.floor===2)this.finish('won');
        else this.nextFloor(this.floor+1);
        return;
      }
      if(f.kind==='shrine'){
        if(this.p.hp>=this.stats.maxHp&&this.p.mp>=this.stats.maxMp&&this.pots>=5){this.tell('已经补给充足');return}
        this.heal(Math.round(this.stats.maxHp*.5));
        this.p.mp=this.stats.maxMp;this.pots=Math.min(5,this.pots+1);
        this.tell('灵泉涌动 · 回复半数生命、全部法力并补充一瓶药',HEAL,3);
        this.burst(f,HEAL,120,36);this.sound('rise');
      }else{
        this.coins+=15;this.loot(this.randomGear(1+this.floor,true));
        this.burst(f,PHYS,116,36);this.sound('chest');
      }
      r.opened=true;this.emit('save');
    }
    heal(n){
      const add=Math.min(this.stats.maxHp-this.p.hp,n);
      if(add>0){this.p.hp+=add;this.text(this.p,'+'+add,HEAL)}
    }
    potion(){
      if(!this.active)return false;
      if(this.pots<=0){this.tell('药瓶已空，去蛙商或灵泉补充');return false}
      if(this.p.hp>=this.stats.maxHp){this.tell('生命已满',HEAL);return false}
      this.pots--;this.heal(Math.ceil(this.stats.maxHp*.45));this.burst(this.p,HEAL,75);this.sound('pick');return true;
    }
    randomGear(tier,unique=false,slot=-1){
      const ids=GEAR.filter(g=>slot===-1||g.slot===slot).map(g=>g.id);
      const unseen=ids.filter(i=>!this.found.includes(i));
      const choices=ids.filter(id=>this.equip.every(g=>g?.id!==id));
      return gear(this.rng.pick(unique&&unseen.length?unseen:choices.length?choices:ids),clamp(tier,0,3));
    }
    stockShop(){
      const grade=this.floor+1;
      this.room.stock=[{potion:true,price:16},...[0,1,2,3].map(slot=>({
        gear:this.randomGear(grade,true,slot),price:(slot>=2?28:35)+grade*9,sold:false
      }))];
    }
    buy(index){
      if(!this.active||this.room.type!=='shop'||this.nearby()?.kind!=='shop')return false;
      const item=this.room.stock[index];
      if(!item||item.sold||item.price>this.coins||(item.potion&&this.pots>=5))return false;
      this.coins-=item.price;
      if(item.potion){this.pots++;this.tell('已补充赤露瓶　'+this.pots+' / 5',HEAL)}
      else{item.sold=true;this.loot(item.gear)}
      this.sound('coin');this.emit('save');return true;
    }
    loot(g){
      const d=GEAR[g.id];
      if(!this.found.includes(g.id))this.found.push(g.id);
      const auto=!this.equip[d.slot];
      if(auto){this.equip[d.slot]=g;this.recalc()}
      else this.bag.push(g);
      this.tell((auto?'已穿戴  ':'获得  ')+d.name+(auto?'':'  ·  已收入背包'),RARITY[g.tier],2.8);
      this.emit('gear',{id:g.id});this.emit('save');
    }
    wear(index){
      const g=this.bag[index];
      if(!g||!this.active)return false;
      const slot=GEAR[g.id].slot,old=this.equip[slot];
      this.equip[slot]=g;
      if(old)this.bag[index]=old;
      else this.bag.splice(index,1);
      if(old?.id===17)this.p.shield=0;
      this.p.combo=0;if(slot<2)this.p.streak=0;
      this.recalc();this.sound('chest');this.emit('save');return true;
    }
    forgeInfo(slot){
      const g=this.equip[slot];
      if(!g||g.tier>=3)return null;
      const next=gear(g.id,g.tier+1),price=[54,92,138][g.tier];
      const locked=!this.cleared?'清房后可锻造':g.tier>this.floor?'下一层可锻造':'';
      return {next,price,locked,available:this.active&&!locked&&this.coins>=price};
    }
    forge(slot){
      const info=this.forgeInfo(slot);
      if(!info?.available)return false;
      this.coins-=info.price;this.equip[slot]=info.next;
      this.recalc();this.sound('clang');this.sound('rise');this.emit('save');
      return true;
    }
    sell(index){
      const g=this.bag[index];if(!this.active||!g)return false;
      this.coins+=8+g.tier*5;this.bag.splice(index,1);this.sound('coin');this.emit('save');return true;
    }
    addXp(value){
      this.xp+=value;
      while(this.xp>=this.need){
        this.xp-=this.need;this.lvl++;this.pending++;this.need=27+this.lvl*9;
        this.recalc();this.heal(6);this.p.mp=Math.min(this.stats.maxMp,this.p.mp+12);
      }
    }
    offer(reroll=false){
      if(this.pending<1||this.status!=='playing')return;
      if(reroll){if(this.rerolls<=0)return;this.rerolls--}
      const eligible=BOONS.filter(b=>this.boon(b.key)<b.limit).map(b=>b.key);
      const list=this.rng.shuffle(eligible),fresh=list.filter(k=>!this.choices.includes(k));
      this.choices=(fresh.length>=3?fresh:list).slice(0,3);
      if(!this.choices.length){this.pending=0;return}
      this.sound('rise');this.emit('choice');this.emit('save');
    }
    choose(i){
      const k=this.choices[i];if(!k||this.status!=='playing')return;
      this.boons[k]=this.boon(k)+1;this.pending--;this.choices=[];this.recalc();
      if(k==='heart')this.heal(35);
      if(k==='wellspring')this.p.mp=this.stats.maxMp;
      this.p.ifr=Math.max(this.p.ifr,.55);
      this.burst(this.p,PHYS,85,27);this.sound('pick');
      if(this.pending)this.offer();
      this.emit('save');
    }
    finish(status){
      if(this.status!=='playing')return;
      this.status=status;this.choices=[];this.emit('finish',{status});
    }
    snapshot(){
      const {fx,events,stats,hint,...data}=this;
      return JSON.stringify(data);
    }
    static restore(raw){
      const data=LD.progress.validateRun(LD.progress.parse(raw));
      const run=Object.assign(Object.create(Run.prototype),data,{fx:[],events:[],hint:null,rng:new Random(data.rng.state)});
      run.recalc();return run;
    }
  }
  Object.assign(LD,{Run,DIFFICULTIES});
})();
