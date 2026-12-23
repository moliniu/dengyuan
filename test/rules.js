'use strict';
const assert=require('node:assert/strict');
const {play}=require('./playthrough');
const {Run,Random,makeMap,GEAR,gear,BOONS,dist,DIRS}=LD;
function test(label,fn){fn();console.log('PASS',label)}
function ready(h=0){return new Run(h,20261223,1)}
function arena(id=5){
  const r=ready();r.mobs=[];r.room.blocks=[];r.waiting=false;
  r.p.x=500;r.p.y=360;r.p.aim=0;
  const e=r.spawn(id,582,360);
  return [r,e];
}

test('6000 connected maps, reciprocal doors, elite protects every boss',()=>{
  const layouts=new Set();
  for(let seed=1;seed<=2000;seed++)for(let floor=0;floor<3;floor++){
    const map=makeMap(seed,floor);assert.equal(map.length,10+floor);
    const found=new Set([0]);
    for(const i of found)map[i].links.forEach((j,d)=>{
      if(j<0)return;
      assert.equal(map[j].links[(d+2)%4],i);
      assert.equal(map[i].x+DIRS[d].dx,map[j].x);
      assert.equal(map[i].y+DIRS[d].dy,map[j].y);found.add(j);
    });
    assert.equal(found.size,map.length);
    for(const type of ['elite','boss','shrine','shop','treasure'])assert.equal(map.filter(r=>r.type===type).length,1);
    const door=map.find(n=>n.type==='boss').links.filter(j=>j>=0);
    assert.equal(door.length,1);assert.equal(map[door[0]].type,'elite');
    assert.ok(!map[0].links.includes(door[0]));
    layouts.add(map.map(n=>n.x+','+n.y).join(';'));
  }
  assert.ok(layouts.size>3000);
  assert.deepEqual(makeMap(2026,1),makeMap(2026,1));
});
test('first encounter remains safe until input, then gates lock during combat',()=>{
  const r=ready();for(let i=0;i<180;i++)r.step(1/60);
  assert.equal(r.clock,0);assert.equal(r.p.hp,r.stats.maxHp);
  r.step(1/60,{mx:1});assert.ok(!r.waiting);
  for(let i=0;i<4;i++)assert.ok(!r.go(i));
});
test('all 12 weapons deal damage using their actual attack geometry',()=>{
  for(let i=0;i<12;i++){
    const [r,e]=arena();
    r.equip[GEAR[i].slot]=gear(i);r.recalc();
    const mode=GEAR[i].slot;r.p.mp-=20;
    const before=r.p.mp;r.useWeapon(mode,e);
    for(let n=0;n<50;n++){r.tickShots(1/60);r.tickZones(1/60)}
    assert.ok(e.hp<e.max,GEAR[i].name+' missed');
    assert.ok(mode?r.p.mp<before:r.p.mp>before,GEAR[i].name+' mana');
  }
});
test('parry, invulnerability, mana exhaustion, physical / magic detonation',()=>{
  const [r,e]=arena();r.p.mp=0;
  r.useWeapon(1,e);assert.equal(r.shots.length,0);
  r.shoot(e,Math.PI,200,550,-1,'orb',12);
  r.useWeapon(0,e);r.tickShots(1/60);assert.equal(r.shots.length,0);
  r.hit(e,6,1);assert.equal(r.fusions,1);
  r.step(1/60,{mx:1,dash:true});const hp=r.p.hp;r.hurt(17);assert.equal(r.p.hp,hp);
  r.p.ifr=0;r.p.dash=0;r.hurt(17);assert.equal(r.p.hp,hp-17);
});
test('XP, rerolls without repeat, gear switch, dismantle, healing, room interaction',()=>{
  const [r,e]=arena();r.addXp(r.need);r.offer();assert.equal(r.lvl,2);
  const previous=r.choices;r.offer(true);assert.ok(!previous.some(q=>r.choices.includes(q)));
  r.choose(0);assert.equal(Object.keys(r.boons).length,1);
  const old=r.power(0);r.loot(gear(3,2));assert.ok(r.wear(0));assert.ok(r.power(0)>old);
  const money=r.coins;assert.ok(r.sell(0));assert.ok(r.coins>money);
  r.hurt(20);r.potion();assert.equal(r.p.hp,r.stats.maxHp);
  r.enter(r.map.find(n=>n.type==='shop').id,-1);
  r.p.x=625;r.coins=100;assert.ok(r.buy(1));assert.ok(!r.buy(1));
  r.enter(r.map.find(n=>n.type==='treasure').id,-1);r.p.x=639;r.interact();const earned=r.coins;
  r.interact();assert.equal(r.coins,earned);
  r.enter(r.map.find(n=>n.type==='shrine').id,-1);r.p.x=632;r.p.hp=10;r.interact();
  assert.ok(r.p.hp>10&&r.room.opened);
});
test('all boons and equipment, one-use revive, fatal damage resets on new run',()=>{
  const r=ready();
  for(let i=12;i<20;i++){r.equip[GEAR[i].slot]=gear(i,3);r.recalc();assert.ok(Number.isFinite(r.stats.speed+r.stats.cost+r.stats.armor+r.stats.fuse))}
  for(const b of BOONS){r.choices=[b.key];r.pending=1;r.choose(0);assert.equal(r.boon(b.key),1)}
  r.p.ifr=0;r.hurt(9999);assert.equal(r.status,'playing');assert.ok(r.reborn);
  r.p.ifr=0;r.hurt(9999,'testing');assert.equal(r.status,'lost');
  const fresh=ready();assert.equal(fresh.lvl,1);assert.equal(fresh.bag.length,0);assert.deepEqual(fresh.boons,{});
});
test('replay after saving a live fight, including exact RNG state',()=>{
  const r=ready(1);r.step(1/60,{magic:true,auto:true});
  const restored=Run.restore(r.snapshot());
  for(let i=0;i<400;i++)for(const run of [r,restored]){
    if(run.choices.length)run.choose(0);
    run.step(1/60,{my:Math.sin(i/20),physical:true,magic:i%40===1,auto:true});
  }
  assert.equal(restored.snapshot(),r.snapshot());
  assert.throws(()=>Run.restore('{"version":1}'));
});
test('floor seals hurt inside, miss outside, and reverse on dash in all three biomes',()=>{
  for(let floor=0;floor<3;floor++){
    const d=LD.SEALS[floor];
    const create=()=>{
      const [r,e]=arena(5);
      r.floor=floor;r.p.ifr=0;r.p.mp=1;
      e.x=706;e.y=360;e.cd=99;e.speed=0;
      r.seals=[{x:500,y:360,remaining:-1,spent:false}];
      return [r,e];
    };
    for(const delta of [-1,1]){
      const [r]=create(),before=r.p.hp;
      r.tickSeals(.2);
      assert.ok(r.seals[0].remaining>0);
      const round=Run.restore(r.snapshot());
      round.p.x+=d.radius+delta;
      for(let i=0;i<110;i++)round.tickSeals(1/60);
      assert.equal(round.p.hp,delta===-1?before-11-3*floor:before);
      assert.ok(round.seals[0].spent);
      round.p.x=500;round.p.dash=.1;round.tickSeals(.2);
      assert.equal(round.counters,0);
    }
    const [r,e]=create();
    const hp=r.p.hp;
    r.step(1/60,{mx:1,dash:true});
    assert.equal(r.counters,1);assert.equal(r.p.hp,hp);assert.ok(r.seals[0].spent);
    if(floor===0)assert.ok(r.p.mp>25&&e.hp<e.max);
    if(floor===1)assert.ok(e.stun>1.9&&e.hp<e.max);
    if(floor===2){
      assert.ok(r.zones.some(o=>o.style==='meteor'));
      for(let i=0;i<36;i++)r.tickZones(1/60);
      assert.ok(e.hp<e.max);
    }
  }
  for(let seed=1;seed<=160;seed++)for(let floor=0;floor<3;floor++){
    for(const room of makeMap(seed,floor)){
      const p={x:640,y:204};
      room.blocks=LD.makeBlocks(room,floor);
      const seals=LD.makeSeals(room,p,[]);
      assert.equal(seals.length,room.type==='elite'?2:room.type==='fight'?1:0);
      for(const q of seals){
        assert.ok(dist(q,p)>=245);
        assert.ok(room.blocks.every(b=>dist(b,q)>=b.r+70));
      }
    }
  }
});
test('forge availability, preview, cost, cap, persistence and talent recalculation',()=>{
  const r=ready();
  r.coins=999;assert.ok(!r.forge(0));assert.ok(!r.forge(2));
  r.room.clear=true;
  for(let i=0;i<3;i++){
    r.floor=i;
    const info=r.forgeInfo(0),prev=r.power(0),projected=r.weaponStats(info.next).power,before=r.coins;
    assert.ok(info.available);assert.ok(r.forge(0));
    assert.equal(r.coins,before-info.price);assert.ok(r.power(0)>prev);
    assert.equal(r.power(0),projected);assert.equal(r.equip[0].tier,i+1);
    assert.ok(!r.forge(0));assert.equal(Run.restore(r.snapshot()).power(0),projected);
  }
  assert.equal(r.forgeInfo(0),null);
  const arrow=r.weaponStats(gear(2,0)).power;
  r.loot(gear(2));r.wear(0);assert.equal(arrow,20);assert.equal(r.power(0),arrow);
  r.coins=0;assert.ok(!r.forge(1));
  for(const [index,b] of BOONS.entries()){
    assert.equal(b.icon,index);assert.ok(Number.isFinite(b.limit));assert.match(b.color,/^#[0-9a-f]{6}$/i);
  }
});
test('fourth consecutive strike or cast, switching schools, zero-mana cast, and restore',()=>{
  const [r,e]=arena();e.hp=e.max=10000;
  // 无普通暴击时，只第四击打出暴击。该机制在清空连击后重新计数。
  r.stats.crit=0;
  const amounts=[];
  for(let i=0;i<4;i++){
    const old=e.hp;r.useWeapon(0,e);amounts.push(old-e.hp);
    if(i===2)assert.equal(r.charged,0);
  }
  assert.deepEqual(amounts,[30,30,41,55]);assert.equal(r.charged,-1);
  r.p.mp=r.stats.cost*3;
  for(let i=0;i<3;i++)r.useWeapon(1,e);
  assert.equal(r.charged,1);assert.equal(r.manaCost,0);assert.equal(r.p.mp,0);
  const saved=Run.restore(r.snapshot());
  saved.useWeapon(1,e);
  assert.equal(saved.p.castCount,4);assert.equal(saved.p.mp,0);assert.equal(saved.charged,-1);
  saved.useWeapon(1,e);assert.equal(saved.p.castCount,4);
  r.useWeapon(0,e);assert.equal(r.p.streak,1);assert.ok(r.manaCost>0);
});
test('boss zones are announced before impact, fixed after placement and absent in easy mode',()=>{
  const [r,e]=arena(8);
  r.p.ifr=0;r.diff=0;r.brand(e,1.4);assert.equal(r.zones.length,0);
  r.diff=1;r.brand(e,1.4);assert.equal(r.zones.length,1);
  const z=r.zones[0],hp=r.p.hp;
  r.tickZones(1.31);assert.equal(r.p.hp,hp);
  r.p.x=z.x+z.r+1;r.tickZones(.06);assert.equal(r.p.hp,hp);
  r.p.x=z.x+z.r-1;r.tickZones(.06);assert.ok(r.p.hp<hp);
  r.tickZones(3);assert.equal(r.zones.length,0);
});
test('portable progress preserves journal and rejects incomplete or malformed input',()=>{
  const r=ready();r.loot(gear(12,3));r.p.shield=9;
  const m=LD.progress.journal(null);m.best=3;m.runs=1;
  const raw=LD.progress.pack(r,m);
  const result=LD.progress.unpack(raw);
  assert.equal(r.snapshot(),result.run.snapshot());assert.deepEqual(result.journal,m);
  for(const key of ['mobs','p','map','rng','marks','bag','choices','zones','shots','equip']){
    const bad=JSON.parse(raw);delete bad.run[key];
    assert.throws(()=>LD.progress.unpack(JSON.stringify(bad)));
  }
  const config=LD.progress.preferences({music:43,sfx:60,hero:0,diff:1,mute:false},
    {music:150,sfx:-5,diff:13,hero:null,mute:'false'});
  assert.deepEqual(config,{music:100,sfx:0,hero:0,diff:1,mute:false});
});
test('objective follows the boss and its last surviving guard',()=>{
  const r=ready();r.enter(r.map.find(n=>n.type==='boss').id,-1);
  assert.ok(r.objective().includes(LD.MOBS[8].name));
  r.mobs=[];r.spawn(0,300,340);assert.equal(r.objective(),'清除剩余的增援');
  r.mobs=[];r.clearRoom();assert.ok(r.objective().includes('传送门'));
});
test('three complete journeys via normal combat inputs and room exits',()=>{
  for(let hero=0;hero<3;hero++){
    const summary=play(hero,1624);
    assert.equal(summary.result,'won');assert.equal(summary.floor,3);assert.ok(summary.kills>=60&&summary.burn>0);
  }
});
