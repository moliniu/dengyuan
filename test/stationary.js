'use strict';
/* 验证原地双攻是否足以跳过首领招式。只在清房后略过走到出口的过程。 */
const {chooseUpgrade,pathTo}=require('./playthrough');
function still(seed,h,diff){
  const s=new LD.Run(h,seed,diff);
  let loops=0;
  while(s.status==='playing'&&loops<36000){
    s.step(1/60,{physical:true,magic:true,auto:true});s.events.length=0;loops++;
    while(s.choices.length)chooseUpgrade(s);
    if(s.cleared&&s.doorLock<=0){
      if(s.room.type==='boss'){
        s.p.x=640;s.p.y=378;s.interact();
      }else s.go(pathTo(s,s.map.find(o=>o.type==='boss').id)[0]);
    }
  }
  return s.status==='lost'?s.floor+1:s.status==='won'?'won':'timeout';
}
const examples=[1624,6789,1201,1202,15];
console.log('Last floor or won',examples);
for(const diff of [0,1,2])for(let h=0;h<3;h++){
  console.log('difficulty',diff,'hero',h,examples.map(seed=>still(seed,h,diff)));
}
