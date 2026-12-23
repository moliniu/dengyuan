'use strict';
/* 只用普通输入打怪和选择升级。通关测试可用 go 略过已清房间内的步行，战斗中不改写属性。 */
for(const file of ['data','world','progress','game','combat','enemies'])require('../src/'+file+'.js');
const {Run,dist,angle,nearest,GEAR}=LD;
const assert=require('node:assert/strict');

function pathTo(run,id){
  const q=[[run.index,[]]],seen=new Set([run.index]);
  for(const [current,path] of q){
    if(id===current)return path;
    run.map[current].links.forEach((n,i)=>{
      if(n<0||seen.has(n))return;
      seen.add(n);q.push([n,path.concat(i)]);
    });
  }
  throw Error('Incomplete floor '+run.seed);
}
function chooseUpgrade(run){
  const prefs=['rebound','leech','shatter','echo','heart','ward','arc','precision','edge','speed','fuse','wellspring'];
  const best=prefs.find(k=>run.choices.includes(k));
  run.choose(best?run.choices.indexOf(best):0);
}
function fight(run,style='both'){
  if(!run.mobs.length)return {};
  const p=run.p,e=nearest(p,run.mobs),d=dist(p,e),a=angle(p,e),ranged=!GEAR[run.equip[0].id].melee;
  const prefer=ranged?276:87;
  const dx=p.x-640,dy=p.y-372;
  let mx=Math.cos(a)*Math.sign(d-prefer)*Math.min(1,Math.abs(d-prefer)/95)+Math.cos(a+Math.PI/2)*.58;
  let my=Math.sin(a)*Math.sign(d-prefer)*Math.min(1,Math.abs(d-prefer)/95)+Math.sin(a+Math.PI/2)*.58;
  if(Math.abs(dx)>405)mx-=dx/400;
  if(Math.abs(dy)>160)my-=dy/170;
  const danger=run.shots.some(o=>o.kind<0&&dist(p,o)<62)||run.zones.some(o=>o.source&&o.life<.12&&dist(p,o)<o.r+5)||
    run.mobs.some(o=>o.state==='wind'&&o.timer<.1&&dist(o,p)<(o.radius||50)+17);
  if(p.hp<run.stats.maxHp*.4&&run.pots>0)run.potion();
  return {mx,my,auto:true,physical:style!=='magic',magic:style!=='physical',dash:danger};
}
function play(hero,seed,diff=1,style='both',log=false,plan={}){
  const run=new Run(hero,seed,diff);
  const fights=[];
  let frame=0;
  const step=(inp)=>{
    run.step(1/60,inp);
    if(run.status==='playing'&&(run.choices.length||frame++%137===0)){
      const snapshot=run.snapshot();
      assert.equal(Run.restore(snapshot).snapshot(),snapshot,'reloading mid-fight must preserve simulation');
    }
    while(run.choices.length)(plan.choose||chooseUpgrade)(run,style);
    run.events.length=0;
    assert.ok(Number.isFinite(run.p.hp)&&Number.isFinite(run.p.x)&&Number.isFinite(run.p.mp));
  };
  while(run.status==='playing'&&run.clock<900){
    const began=run.clock,room=run.room,combat=!run.cleared;
    while(run.status==='playing'&&!run.cleared&&run.clock-began<90)step((plan.fight||fight)(run,style));
    if(!run.cleared&&run.status==='playing'){
      throw Error('stuck '+JSON.stringify({hero,seed,style,index:run.index,p:run.p,mobs:run.mobs.map(m=>[m.id,m.x,m.y,m.hp])}));
    }
    if(combat){
      fights.push(+(run.clock-began).toFixed(1));
      if(log)console.log(run.floor+1,room.type,run.kills,'kills',fights.at(-1)+'s',run.p.hp+' hp',run.lvl+' lvl');
    }
    if(run.status!=='playing')break;
    for(let t=0;t<35;t++)step({});
    assert.ok(run.cleared);
    for(let i=0;i<run.bag.length;i++){
      const g=run.bag[i];
      if(g.id===run.equip[GEAR[g.id].slot]?.id&&run.equip[GEAR[g.id].slot].tier<g.tier)run.wear(i);
    }
    if(plan.rest)plan.rest(run,style);
    if(room.type==='boss'){
      const feature=run.feature();
      for(let j=0;j<520&&run.nearby()?.kind!=='portal';j++){
        const a=angle(run.p,feature);step({mx:Math.cos(a),my:Math.sin(a)});
      }
      assert.equal(run.nearby()?.kind,'portal');
      run.interact();continue;
    }
    const path=pathTo(run,run.map.find(o=>o.type==='boss').id);
    assert.ok(run.go(path[0]));
  }
  return {hero,seed,diff,style,result:run.status,floor:run.floor+1,fights:fights.join(' '),hp:run.p.hp,level:run.lvl,
    seconds:Math.round(run.clock),kills:run.kills,burn:run.fusions,cause:run.cause};
}
if(require.main===module){
  const n=Number(process.argv[2]||1),all=[];
  for(let s=0;s<n;s++)for(let h=0;h<3;h++)all.push(play(h,1624+s,Number(process.argv[3]||1),process.argv[4]||'both',n===1));
  console.table(all);
}
module.exports={play,fight,chooseUpgrade,pathTo};
