/* 存档只含游戏进度。不导出声音、分辨率或触摸偏好。 */
(() => {
  'use strict';
  const {HEROES,BOONS,GEAR,MOBS,ROOMS,FLOORS,clamp}=LD;
  const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const whole=(n,max=100000000)=>Number.isInteger(n)&&n>=0&&n<=max;
  const num=x=>Number.isFinite(x)&&Math.abs(x)<1e10;
  const array=(x,max)=>Array.isArray(x)&&x.length<=max;
  const fields=(o,list)=>o&&list.split(' ').every(k=>num(o[k]));
  const point=o=>fields(o,'x y');
  const check=valid=>{if(!valid)throw new Error('Invalid save')};
  const record=o=>isObj(o)&&Object.entries(o).every(([k,n])=>/^\d+$/.test(k)&&MOBS[k]&&whole(n));
  const item=g=>isObj(g)&&whole(g.id,GEAR.length-1)&&whole(g.tier,3);
  const boon=k=>BOONS.find(b=>b.key===k);
  const internal=new Set(('version hero seed diff rng clock wave nextWave uid roomTime kills roomsDone hits fusions counters '+
    'sealIntro marks found cause status coins pots lvl xp need pending choices boons rerolls bag equip p floor key map index shots '+
    'zones later doorLock exitTimer sinceGold mobs seals waiting records portals reborn').split(' '));
  function parse(text){
    check(typeof text==='string'&&text.length<=2000000);
    return JSON.parse(text,(k,v)=>{
      check(!['__proto__','constructor','prototype'].includes(k));
      if(typeof v==='number')check(Number.isFinite(v));
      return v;
    });
  }
  function validateRun(r){
    check(isObj(r)&&Object.keys(r).every(k=>internal.has(k))&&r.version===1&&r.status==='playing');
    check(whole(r.hero,HEROES.length-1)&&whole(r.floor,FLOORS.length-1)&&whole(r.diff,2));
    check(whole(r.seed,0xffffffff)&&r.seed>0&&whole(r.rng?.state,0xffffffff));
    check(fields(r,'clock wave nextWave uid roomTime kills roomsDone hits fusions coins pots lvl xp need pending rerolls doorLock sinceGold'));
    check(r.lvl>=1&&r.need>0&&whole(r.pending,100)&&whole(r.pots,5)&&whole(r.coins));
    check(record(r.marks)&&(!r.records||record(r.records))&&array(r.found,GEAR.length)&&r.found.every(n=>whole(n,GEAR.length-1)));
    check(isObj(r.boons)&&Object.entries(r.boons).every(([k,n])=>boon(k)&&whole(n,boon(k).limit)));
    check(array(r.choices,3)&&r.choices.every(boon)&&(!r.choices.length||r.pending>0));
    check(array(r.bag,256)&&r.bag.every(item));
    check(array(r.equip,4)&&r.equip.length===4&&r.equip.every((g,i)=>i>1&&g===null||item(g)&&GEAR[g.id].slot===i));
    const p=r.p;
    check(fields(p,'x y r hp mp shield face aim vx vy walk ifr dash dashCD dashA hit attack mode combo comboLife castCount lowMana parry swing actionLock manaLock channel'));
    p.streak??=0;
    check(whole(p.streak,3)&&p.hp>0&&array(p.cd,2)&&p.cd.length===2&&p.cd.every(num));
    check(array(r.map,25)&&whole(r.index,r.map.length-1)&&r.map[r.index]?.visited);
    for(const [i,o] of r.map.entries()){
      check(isObj(o)&&o.id===i&&point(o)&&whole(o.seed,0xffffffff)&&Object.hasOwn(ROOMS,o.type));
      check(array(o.links,4)&&o.links.length===4&&o.links.every((j,k)=>j===-1||whole(j,r.map.length-1)&&r.map[j].links[(k+2)%4]===i));
      check(array(o.blocks,48)&&o.blocks.every(b=>fields(b,'x y r id hp max flash')&&(b.id===-1||whole(b.id,11))));
      check(array(o.drops,512)&&o.drops.every(d=>fields(d,'x y age value')&&['hp','mp','coin'].includes(d.kind)));
      check(array(o.stock,8)&&o.stock.every(s=>s&&whole(s.price)&&((s.potion===true)||item(s.gear))));
    }
    check(array(r.mobs,48)&&r.mobs.every(e=>fields(e,'x y r uid hp max speed damage walk vx vy kx ky cd timer period turn a phase flash slow stun markTime fuseCD')&&
      whole(e.id,MOBS.length-1)&&e.hp>0&&e.max>0&&['seek','wind','air','rush','rest'].includes(e.state)&&
      (e.state!=='air'||point(e.dest)&&point(e.start))&&(!['jump','leap'].includes(e.move)||point(e.dest))));
    check(array(r.shots,2048)&&r.shots.every(b=>fields(b,'x y a vx vy r damage life')&&array(b.seen,128)&&typeof b.color==='string'));
    check(array(r.zones,256)&&r.zones.every(z=>fields(z,'x y r life max power')&&typeof z.color==='string'));
    check(array(r.later,256)&&r.later.every(q=>num(q.delay)&&
      (q.type==='echo'?point(q.to)&&whole(q.id,11)&&num(q.a):q.type==='volley'?whole(q.n,48):q.type==='strike'&&num(q.warn))));
    check(!r.nextWave||array(r.portals,16)&&r.portals.every(point));
    r.seals??=[];r.counters??=0;r.sealIntro??=-1;
    check(whole(r.counters)&&array(r.seals,4)&&r.seals.every(s=>fields(s,'x y remaining')));
    return r;
  }
  function preferences(defaults,o){
    const out={...defaults};
    if(!isObj(o))return out;
    for(const k of Object.keys(defaults)){
      if(typeof defaults[k]==='boolean'&&typeof o[k]==='boolean')out[k]=o[k];
      if(['hero','diff'].includes(k)&&whole(o[k],2))out[k]=o[k];
      if(['music','sfx'].includes(k)&&num(o[k]))out[k]=clamp(Math.round(o[k]),0,100);
    }
    return out;
  }
  function journal(m,strict=false){
    const ok=isObj(m)&&['runs','wins','best'].every(k=>whole(m[k]))&&num(m.fast)&&m.fast>=0&&record(m.marks)&&
      array(m.found,GEAR.length)&&m.found.every(id=>whole(id,GEAR.length-1))&&array(m.blessings,BOONS.length)&&m.blessings.every(boon);
    if(strict)check(ok);
    if(!ok)return {runs:0,wins:0,marks:{},found:[],blessings:[],best:0,fast:0};
    const {runs,wins,marks,found,blessings,best,fast}=m;
    return {runs,wins,marks,found:[...new Set(found)],blessings:[...new Set(blessings)],best,fast};
  }
  function pack(run,meta){
    return JSON.stringify({game:'dengyuan',version:1,run:run?parse(run.snapshot()):null,journal:journal(meta,true)});
  }
  function unpack(raw){
    const bundle=parse(raw);
    check(bundle?.game==='dengyuan'&&bundle.version===1);
    const run=bundle.run===null?null:LD.Run.restore(JSON.stringify(bundle.run));
    return {run,journal:journal(bundle.journal,true)};
  }
  LD.progress={parse,validateRun,journal,preferences,pack,unpack};
})();
