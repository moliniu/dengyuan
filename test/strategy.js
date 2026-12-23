'use strict';
/* 与 balance 比较：使用金币、看预警、优先选择适合武器类别的祝福。 */
const {play,fight}=require('./playthrough');
const {angle,dist,nearest}=LD;
const plan={
  choose(r,style){
    const school=style==='magic'?['echo','arc','wellspring']:['edge','speed','wind'];
    const goals=['rebound','shatter',...school,'precision','heart','ward','leech','step'];
    const best=goals.find(k=>r.choices.includes(k));
    if(!best&&r.rerolls){r.offer(true);return}
    r.choose(best?r.choices.indexOf(best):0);
  },
  rest(r,style){
    const slot=style==='magic'?1:0;
    while(r.forgeInfo(slot)?.available)r.forge(slot);
  },
  fight(r,style){
    const input=fight(r,style);
    const p=r.p;
    const z=nearest(p,r.zones,o=>o.style==='brand'&&dist(p,o)<o.r+62);
    if(z){
      const a=angle(z,p),escape=dist(z,p)<z.r;
      const x=Math.cos(a),y=Math.sin(a);
      const sign=(p.y-370)*x-(p.x-640)*y>0?-1:1;
      const side=escape?.6:1;
      input.mx=x*(escape?1:.2)-y*side*sign;
      input.my=y*(escape?1:.2)+x*side*sign;
      if(escape&&z.life-z.linger<.3)input.dash=true;
    }
    return input;
  }
};
const summary=[];
for(const style of ['physical','magic'])for(const diff of [1,2]){
  let wins=0,losses=0,blocked=0;
  for(let seed=1200;seed<1212;seed++)try{
    const game=play(seed%3,seed,diff,style,false,plan);
    if(game.result==='won')wins++;else losses++;
  }catch(e){blocked++;console.warn(seed,style,e.message.slice(0,140))}
  summary.push({style,diff,wins,losses,blocked});
}
console.table(summary);
if(summary.some(o=>o.blocked))process.exitCode=1;
