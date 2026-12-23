'use strict';
/* 固定随机种子，比较同一套走位在三种难度下的表现。失败与无法推进分开统计。 */
const {play}=require('./playthrough');
const summaries=[];
for(const diff of [0,1,2])for(const style of ['both','physical','magic']){
  let wins=0,losses=0,total=0,blocked=0;
  for(let i=0;i<12;i++)try{
    const result=play(i%3,1200+i,diff,style);
    if(result.result==='won'){total+=result.seconds;wins++}
    else if(result.result==='lost')losses++;
    else throw Error('incomplete run');
  }catch(e){
    console.error('seed',1200+i,diff,style,e.message.slice(0,200));
    blocked++;
  }
  summaries.push({diff,style,wins,losses,blocked,meanSeconds:wins?Math.round(total/wins):null});
}
console.table(summaries);
if(summaries.some(row=>row.blocked))process.exitCode=1;
