'use strict';
/* 从每间房的每一个有效门厅，按人物实际半径检查到其他门厅的步行路线。
   木箱、花瓶和爆桶保持完整，不能假设玩家已经把障碍清理掉。 */
require('./playthrough');
const assert=require('node:assert/strict');
const {makeMap,makeBlocks,DIRS,WALL,dist,canWalk}=LD;
const radius=17;
const directions=[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1]];
let count=0,paths=0;
function route(start,end,blocks){
  if(canWalk(start,end,blocks,radius))return true;
  const size=27;
  const todo=[start],seen=new Set;
  for(const prev of todo){
    if(canWalk(prev,end,blocks,radius))return true;
    for(const [dx,dy] of directions){
      const x=prev.x+dx*size,y=prev.y+dy*size;
      if(x<WALL.l+radius||x>WALL.r-radius||y<WALL.t+radius||y>WALL.b-radius)continue;
      const key=x*2000+y;
      if(seen.has(key))continue;
      const p={x,y};
      if(!canWalk(prev,p,blocks,radius))continue;
      seen.add(key);todo.push(p);
    }
    if(todo.length>2000)throw Error('Geometry search exceeded room bounds');
  }
  return false;
}
for(let seed=1;seed<=200;seed++)for(let floor=0;floor<3;floor++){
  for(const room of makeMap(seed,floor)){
    const blocks=makeBlocks(room,floor);
    const targets=[{x:516,y:378}];
    room.links.forEach((linked,d)=>{
      if(linked<0)return;
      const door=DIRS[d];
      const entry={x:door.x-door.dx*111,y:door.y-door.dy*99};
      const edge={x:door.x-door.dx*19,y:door.y-door.dy*19};
      assert.ok(canWalk(entry,edge,blocks,radius),'obstructed doorway');
      targets.push(entry);
    });
    if(['treasure','shop','shrine'].includes(room.type))targets.push({x:545,y:378});
    for(const t of targets){
      assert.ok(blocks.every(b=>dist(b,t)>=radius+b.r),'blocked teleport or entry');
      assert.ok(route(targets[0],t,blocks),'room '+room.id+' seed '+seed+' floor '+floor);
      paths++;
    }
    count++;
  }
}
console.log('PASS',count,'rooms,',paths,'walking checks with solid breakables');
