/* 地图连接、布景和碰撞共用同一个坐标系。 */
(() => {
  'use strict';
  const {Random,DIRS,WALL,dist,clamp,MOBS,FLOORS}=LD;
  function makeMap(seed,floor){
    const rng=new Random(seed+Math.imul(floor+1,0x7f4a7c15));
    // 在 5×5 上先长出一棵树，保证从起点到首领间至少隔着一间战室和执灯者。
    const nodes=[];
    const free=(x,y)=>Math.abs(x)<=2&&Math.abs(y)<=2&&!nodes.some(n=>n.x===x&&n.y===y);
    function link(i,j,k){
      nodes[i].links[k]=j;
      nodes[j].links[(k+2)%4]=i;
    }
    function add(parent,k){
      const a=nodes[parent], d=DIRS[k], id=nodes.length;
      const node={id,x:a?a.x+d.dx:0,y:a?a.y+d.dy:0,links:[-1,-1,-1,-1],
        type:id?'fight':'start',seed:rng.int(0x7fffffff),seen:!id,visited:false,clear:false,
        opened:false,blocks:[],drops:[],stock:[]};
      nodes.push(node);
      if(a)link(parent,id,k);
      return node;
    }
    const directions=rng.shuffle([0,1,2,3]);
    add(-1,0);
    add(0,directions[0]);add(0,directions[1]);
    // 正路末端只经执灯者抵达，支路允许回环。
    let head=1, prev=directions[0];
    const spine=[0,1];
    for(let i=0;i<3;i++){
      const a=nodes[head];
      const options=directions.filter(k=>free(a.x+DIRS[k].dx,a.y+DIRS[k].dy));
      if(!options.length)break;
      const k=options.includes(prev)&&rng.next()<.5?prev:rng.pick(options);
      head=add(head,k).id;spine.push(head);prev=k;
    }
    const boss=nodes[spine.at(-1)], elite=nodes[spine.at(-2)];
    boss.type='boss';elite.type='elite';
    while(nodes.length<10+floor){
      const open=[];
      for(const a of nodes){
        if(a===boss||a===elite)continue;
        DIRS.forEach((d,k)=>{if(free(a.x+d.dx,a.y+d.dy))open.push([a.id,k])});
      }
      if(!open.length)break;
      const [parent,k]=rng.pick(open);
      add(parent,k);
    }
    for(const a of nodes)for(const b of nodes){
      if(a.id>=b.id||a===boss||b===boss||a.links.includes(b.id))continue;
      if((a===elite||b===elite)&&(a.id===0||b.id===0))continue;
      const k=DIRS.findIndex(d=>a.x+d.dx===b.x&&a.y+d.dy===b.y);
      if(k!==-1&&rng.next()<.45)link(a.id,b.id,k);
    }
    const side=rng.shuffle(nodes.filter(n=>!spine.includes(n.id)));
    for(const kind of ['shop','treasure','shrine']){
      const a=side.pop();
      a.type=kind;
    }
    return nodes;
  }
  function makeBlocks(room,floor){
    const rng=new Random(room.seed), b=[];
    function place(x,y,id){
      const solid=id<9;
      b.push({x,y,r:solid?34:24,id,hp:solid?-1:id===9?32:14,max:solid?-1:id===9?32:14,flash:0});
    }
    if(room.type==='boss')return b;
    // 交易、补给和开箱时留出站位，玩家不会挡住商人或穿过宝箱。
    if(['shop','shrine','treasure'].includes(room.type)){
      b.push({x:640,y:378,r:room.type==='treasure'?49:64,id:-1,hp:-1,max:-1,flash:0});
      for(const x of [167,1113]){
        if(room.type!=='shrine')place(x,202,9);
        place(x,550,10);
      }
      return b;
    }
    // 主路和四个入口保持净空。
    const layout=room.type==='start'?0:rng.int(6);
    const pairs=[
      [[368,231],[913,231],[368,523],[913,523]],
      [[480,260],[800,485],[270,482],[1010,256]],
      [[465,470],[815,470],[465,280],[815,280]],
      [[277,260],[1003,260],[489,501],[790,501]],
      [[340,510],[936,231],[460,216],[825,510]],
      [[390,383],[890,383],[252,222],[1028,535]]
    ][layout];
    const flip=rng.int(2);
    pairs.forEach(([x,y])=>{
      place(flip?1280-x:x,y,6+floor);
    });
    const points=rng.shuffle([[169,208],[1105,215],[202,551],[1110,544],[540,202],[739,530],[434,554],[820,220],
      [284,492],[992,492],[210,263],[482,265],[792,274],[357,530],[924,534]]);
    for(const [x,y] of points){
      if(b.length>=(room.type==='start'?8:10))break;
      if(b.every(o=>dist(o,{x,y})>92))place(x,y,rng.pick(room.type==='start'?[9,10]:[9,10,10,11]));
    }
    return b;
  }
  // 地印只在战室和精英房出现，独立取随机数，避开入口、柱子与出生点。
  function makeSeals(room,player,enemies){
    if(room.clear||!['fight','elite'].includes(room.type))return [];
    const rng=new Random(room.seed^0x3f7734af),sites=[];
    for(let x=245;x<=1045;x+=98)for(let y=214;y<=536;y+=79){
      const q={x:x+rng.int(23)-10,y:y+rng.int(23)-10};
      if(dist(q,player)<245||room.blocks.some(b=>dist(q,b)<b.r+70))continue;
      const far=Math.min(...enemies.map(e=>dist(e,q)));
      const weight=rng.next()*117+Math.min(90,far)-dist(q,{x:640,y:370})*.1;
      sites.push({q,weight});
    }
    const seals=[];
    for(const {q} of sites.sort((a,b)=>b.weight-a.weight)){
      if(seals.some(b=>dist(q,b)<365))continue;
      seals.push({...q,remaining:-1,spent:false});
      if(seals.length===(room.type==='elite'?2:1))break;
    }
    return seals;
  }
  function encounter(room,floor,player){
    if(room.clear||!['start','fight','boss','elite'].includes(room.type))return [];
    const rng=new Random(room.seed+234);
    if(room.type==='boss'){
      return [{id:FLOORS[floor].boss,x:player.x>805?424:player.x<475?856:640,y:player.y<325?480:285}];
    }
    const elite=room.type==='elite', start=room.type==='start';
    if(start&&floor===0)return [{id:0,x:777,y:261},{id:1,x:966,y:392},{id:0,x:738,y:514}];
    const pools=[[0,0,1,1,2,2,4,5],[1,2,4,4,5,7,7,6],[2,3,3,4,5,6,6,7]];
    const count=(start?3:elite?4:4+rng.int(2))+floor;
    const mob=[];
    for(let i=0;i<count;i++){
      const champion=i===0&&elite;
      const id=champion?[5,7,6][floor]:rng.pick(pools[floor]);
      let spot=null, clearance=-Infinity;
      for(let j=0;j<70;j++){
        const x=160+rng.int(952),y=196+rng.int(365),p={x,y};
        const gap=Math.min(dist(p,player)-245,...room.blocks.map(o=>dist(o,p)-o.r-60),...mob.map(o=>dist(o,p)-123));
        if(gap>clearance){spot=p;clearance=gap}
        if(gap>0)break;
      }
      mob.push({id,...spot,elite:champion});
    }
    return mob;
  }
  function clampEntity(o){
    o.x=clamp(o.x,WALL.l+o.r,WALL.r-o.r);
    o.y=clamp(o.y,WALL.t+o.r,WALL.b-o.r);
  }
  function move(o,dx,dy,blocks,fly=false){
    o.x+=dx;o.y+=dy;
    clampEntity(o);
    if(fly)return;
    for(const b of blocks){
      if(b.hp===0)continue;
      const r=o.r+b.r,x=o.x-b.x,y=o.y-b.y;
      if(x*x+y*y>=r*r)continue;
      const len=Math.hypot(x,y);
      if(len<.001){o.x=b.x+r;continue}
      o.x=b.x+x/len*r;o.y=b.y+y/len*r;
    }
    clampEntity(o);
  }
  // 到线段的距离用于直线攻击、穿刺和障碍物视线检查。
  function lineDistance(p,a,b){
    const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
    return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);
  }
  function canWalk(a,b,blocks,r=0){
    return !blocks.some(o=>o.hp!==0&&lineDistance(o,a,b)<o.r+r-.2);
  }
  // 视线受阻时在疏网格上找一条能容下当前怪物的短路。
  // 每次只取最远可直达拐点，避免逐个格子生硬拐弯。
  function detour(e,p,blocks){
    // 最外一圈采样点贴近可行走边界，窄通道不会因网格取整消失。
    const pad=e.r+2,x0=WALL.l+pad,y0=WALL.t+pad;
    const width=WALL.r-pad-x0,height=WALL.b-pad-y0;
    const cols=1+Math.ceil(width/32),rows=1+Math.ceil(height/32);
    const sx=width/(cols-1),sy=height/(rows-1);
    const queue=[],seen=new Set();
    let best=null,bestD=Infinity;
    const enqueue=(i,j,parent)=>{
      if(i<0||j<0||i>=cols||j>=rows)return;
      const id=i+j*cols;
      if(seen.has(id))return;
      const q={x:x0+i*sx,y:y0+j*sy,i,j,parent};
      if(!canWalk(parent||e,q,blocks,e.r))return;
      seen.add(id);queue.push(q);
    };
    const col=Math.round((e.x-x0)/sx),row=Math.round((e.y-y0)/sy);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)enqueue(col+i,row+j,null);
    for(const node of queue){
      const d=dist(p,node);
      if(d<bestD){bestD=d;best=node}
      if(d<69&&canWalk(node,p,blocks,Math.min(10,e.r))){best=node;break}
      for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]])
        enqueue(node.i+i,node.j+j,node);
    }
    while(best&&!canWalk(e,best,blocks,e.r))best=best.parent;
    return best&&dist(e,best)>4?{x:best.x,y:best.y}:null;
  }
  function nearest(origin,list,test=()=>true,range=Infinity){
    let found=null,best=range;
    for(const o of list){
      if(!test(o))continue;
      const d=dist(o,origin);
      if(d<best){best=d;found=o}
    }
    return found;
  }
  Object.assign(LD,{makeMap,makeBlocks,makeSeals,encounter,move,clampEntity,lineDistance,canWalk,detour,nearest});
})();
