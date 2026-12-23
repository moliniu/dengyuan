/* 敌人依次索敌、蓄力、出招、收招。预警与命中读取相同的范围与方向。 */
(() => {
  'use strict';
  const {Run,MOBS,TAU,MAGIC,PHYS,FIRE,VIOLET,WALL,angle,delta,dist,shift,clamp,move,canWalk,detour}=LD;
  const RED='#ff6557';
  const ranges=[260,367,79,455,530,104,465,600,1e4,1e4,1e4];
  const attacks=['jump','rush','cut','flame','chant','stomp','rush','frost'];
  const patterns=[
    ['roots','stones','leap','stomp'],
    ['wings','blizzard','frostDash','ring'],
    ['cleave','flameDash','eruption','inferno','flameDash']
  ];
  function chase(e,p,blocks,a,d,speed,dt){
    let dir=a;
    if(!e.fly&&speed>0&&d>e.r+p.r+8&&!canWalk(e,p,blocks,e.r)){
      e.repath=(e.repath||0)-dt;
      if(!e.way||e.repath<=0||dist(e,e.way)<9){
        e.way=detour(e,p,blocks);e.repath=.63;
      }
      if(e.way)dir=angle(e,e.way);
    }else e.way=null;
    e.vx=Math.cos(dir)*speed;e.vy=Math.sin(dir)*speed;
    move(e,e.vx*dt,e.vy*dt,blocks,e.fly);
  }
  Object.assign(Run.prototype,{
    fan(e,a,n,spread,speed,color=RED){
      for(let j=0;j<n;j++){
        const da=n===1?0:spread>=TAU-.01?j*TAU/n:spread*(j/(n-1)-.5);
        this.shoot(e,a+da,speed,1450,-1,'orb',e.damage,{color,r:e.boss?10:8,source:MOBS[e.id].name});
      }
    },
    // 首领把地面标记在施放瞬间的位置。读条结束后仍能绕开，后续伤害不追人。
    brand(e,dt){
      if(this.diff===0)return;
      e.brandCD=(e.brandCD??1.25)-dt;
      if(e.brandCD>0)return;
      const f=this.floor,lead=1.33,linger=2.9;
      e.brandCD=(e.phase?4.9:5.7)-this.diff*.3;
      this.zone('brand',this.p,89+9*f,lead+linger,e.damage+14+f*3,['#a5e86f',MAGIC,FIRE][f],
        {source:MOBS[e.id].name,lead,linger,kind:f});
    },
    windup(e){
      const p=this.p,id=e.id;
      e.state='wind';e.a=angle(e,p);
      const pattern=patterns[id-8];
      e.move=pattern?pattern[e.turn%pattern.length]:attacks[id];
      e.turn++;e.radius=0;e.length=0;e.arc=0;
      let time=.53;
      switch(e.move){
        case 'jump':case 'leap':{
          const big=id===8;
          time=big?.85:.48;e.radius=big?110:46;
          e.dest=shift(e,e.a,Math.min(dist(e,p),big?605:219));
          e.dest.x=clamp(e.dest.x,WALL.l+e.r,WALL.r-e.r);
          e.dest.y=clamp(e.dest.y,WALL.t+e.r,WALL.b-e.r);
          break;
        }
        case 'rush':case 'frostDash':case 'flameDash':
          time=id===1?.39:e.boss?.83:.73;
          e.length=id===1?313:e.boss?641:455;e.width=e.r+8;break;
        case 'cut':case 'cleave':
          time=e.boss?.78:.5;e.radius=e.boss?231:91;e.arc=e.boss?1.87:1.2;break;
        case 'stomp':
          time=.76;e.radius=e.boss?173:118;break;
        case 'blizzard':case 'eruption':case 'roots':time=.48;break;
        case 'wings':case 'stones':case 'ring':case 'inferno':time=.73;break;
        case 'frost':time=.34;break;
      }
      if(e.phase)time*=.88;
      e.period=e.timer=time;
      e.vx=e.vy=0;
    },
    recover(e,duration){
      e.state='rest';e.timer=duration;e.vx=e.vy=0;
      e.cd=(e.boss?.9:e.id===1?.93:1.07)+this.rng.next()*.43;
      if(e.elite||e.phase)e.cd*=.75;
    },
    perform(e){
      const p=this.p,a=e.a,source=MOBS[e.id].name,hard=e.phase;
      const volley=(count,num,spread,v,color,delay,spin)=>{
        this.fan(e,a,num,spread,v,color);
        for(let i=1;i<count;i++)this.later.push({type:'volley',delay:i*delay,uid:e.uid,a:a+spin*i,n:num,spread,speed:v,color});
      };
      switch(e.move){
        case 'jump':case 'leap':
          e.state='air';e.timer=e.period=e.boss?.36:.23;e.start={x:e.x,y:e.y};return;
        case 'rush':case 'frostDash':case 'flameDash':
          e.state='rush';e.timer=e.period=e.length/(e.boss?741:e.id===1?545:618);
          e.trail=.07;return;
        case 'cut':case 'cleave':
          this.effect('slash',e,.21,{a,half:e.arc,reach:e.radius,color:RED,reverse:1});
          if(dist(e,p)<e.radius+p.r&&Math.abs(delta(angle(e,p),a))<=e.arc+.1)this.hurt(e.damage,source);
          if(e.boss)this.fan(e,a,hard?9:6,2.51,235,FIRE);
          break;
        case 'stomp':
          this.effect('blast',e,.31,{r:e.radius,color:RED});
          if(dist(p,e)<e.radius+9)this.hurt(e.damage,source);
          this.fan(e,a,e.boss?(hard?16:12):6,TAU,197,PHYS);break;
        case 'flame':
          volley(3,1,0,293,FIRE,.172,.062);break;
        case 'chant':
          this.fan(e,a,5,1.32,235,VIOLET);break;
        case 'frost':
          this.zone('ice',p,68,.77,e.damage,MAGIC,{source});break;
        case 'roots':case 'blizzard':case 'eruption':{
          const color=e.id===8?PHYS:e.id===9?MAGIC:FIRE;
          const count=e.id===8?3:e.id===9?5:6;
          for(let i=0;i<count+hard;i++)this.later.push({type:'strike',style:e.move,delay:.01+i*.31,follow:true,r:79,warn:.78,damage:e.damage,source,color});
          if(e.id===10)this.fan(e,a,10,TAU,165,FIRE);
          break;
        }
        case 'stones':volley(hard?3:2,hard?14:11,TAU,191,PHYS,.48,.27);break;
        case 'wings':volley(hard?5:4,7,1.92,286,MAGIC,.25,-.14);break;
        case 'ring':volley(hard?3:2,hard?18:14,TAU,208,VIOLET,.61,.19);break;
        case 'inferno':volley(hard?5:4,hard?14:11,TAU,214,FIRE,.39,.157);break;
      }
      if(e.elite)this.fan(e,a+.4,8,TAU,177,VIOLET);
      this.recover(e,e.boss?.62:.44);
    },
    think(dt){
      const p=this.p,blocks=this.blocks;
      for(const e of this.mobs){
        if(e.hp<=0)continue;
        for(const k of ['slow','flash','stun','markTime','fuseCD'])e[k]=Math.max(0,e[k]-dt);
        if(!e.markTime)e.mark=-1;
        if(e.stun>0)continue;
        if(e.boss)this.brand(e,dt);
        if(e.boss&&e.hp<=e.max*.5&&!e.phase){
          e.phase=1;this.burst(e,FIRE,137,43);this.sound('roar');
          this.tell('狂怒 · 增援出现','#ff9770',1.65);
          const add=[0,1,3][e.id-8];
          for(const x of [255,1025]){
            const spawn=this.spawn(add,x,p.y>370?220:527);
            spawn.cd=1;this.effect('blast',spawn,.45,{color:VIOLET,r:53});
          }
        }
        if(Math.abs(e.kx)+Math.abs(e.ky)>1){
          move(e,e.kx*dt,e.ky*dt,blocks,e.fly);e.kx*=.85;e.ky*=.85;
        }
        const d=dist(e,p),a=angle(e,p);
        if(e.state==='air'){
          e.timer-=dt;
          const t=clamp(1-e.timer/e.period,0,1);
          e.x=e.start.x+(e.dest.x-e.start.x)*t;e.y=e.start.y+(e.dest.y-e.start.y)*t;
          if(e.timer<=0){
            if(dist(e,p)<e.radius+8)this.hurt(e.damage,MOBS[e.id].name);
            this.effect('blast',e,.25,{r:e.radius,color:e.boss?PHYS:'#a1ea68'});
            if(e.boss||e.elite)this.fan(e,a,10,TAU,225,PHYS);
            move(e,0,0,blocks,e.fly);this.recover(e,.54);
          }
          continue;
        }
        if(e.state==='rush'){
          e.timer-=dt;e.trail-=dt;
          const step=dt*e.length/e.period;
          const old={x:e.x,y:e.y};
          move(e,Math.cos(e.a)*step,Math.sin(e.a)*step,blocks,e.fly);
          if(dist(e,p)<e.r+p.r+6)this.hurt(e.damage,MOBS[e.id].name);
          if(e.boss&&e.trail<=0){
            e.trail=.132;
            this.fan(e,e.a+Math.PI*.5,2,Math.PI,183,e.id===9?MAGIC:FIRE);
          }
          if(e.timer<=0||dist(e,old)<step*.5){
            if(e.boss||e.elite)this.fan(e,a,9,TAU,202,e.id===9?MAGIC:FIRE);
            this.burst(e,PHYS);this.recover(e,.72);
          }
          continue;
        }
        if(e.state==='wind'){
          if((e.timer-=dt)<=0)this.perform(e);
          continue;
        }
        if(e.state==='rest'){
          if((e.timer-=dt)<=0)e.state='seek';
          continue;
        }
        e.face=p.x>=e.x?1:-1;
        e.cd=Math.max(0,e.cd-dt);
        const room=canWalk(e,p,blocks,Math.min(10,e.r));
        if(e.cd<=0&&d<ranges[e.id]&&(room||e.fly||e.boss||e.id===0)){
          this.windup(e);continue;
        }
        const swift=e.speed*(e.slow?(e.boss?.77:.5):1)*(e.phase?1.23:1);
        let dir=a,speed=swift;
        if([3,4,7,9].includes(e.id)&&(room||e.fly)){
          if(d<202)dir+=Math.PI*.81*e.orbit;
          else if(d<345)dir+=Math.PI*.47*e.orbit;
        }else if(e.id===1&&d<355)dir+=e.orbit*1.1;
        else if(d<e.r+p.r+6)speed=0;
        e.walk+=dt*9;
        chase(e,p,blocks,dir,d,speed,dt);
      }
      // 防止多个近战单位挤在同一落点。闪避时可以穿过敌人。
      for(let i=0;i<this.mobs.length;i++){
        const e=this.mobs[i];
        if(e.hp<=0||e.state==='air'||e.state==='rush')continue;
        for(let j=i+1;j<this.mobs.length;j++){
          const b=this.mobs[j],overlap=e.r+b.r+5-dist(e,b);
          if(overlap<=0||b.hp<=0||b.state==='air'||b.state==='rush')continue;
          const dir=angle(e,b),dx=Math.cos(dir)*overlap*.52,dy=Math.sin(dir)*overlap*.52;
          if(!e.boss&&e.state!=='wind')move(e,-dx,-dy,blocks,e.fly);
          if(!b.boss&&b.state!=='wind')move(b,dx,dy,blocks,b.fly);
        }
        const overlap=p.r+e.r-4-dist(p,e);
        if(!p.dash&&overlap>0){
          const dir=angle(e,p),dx=Math.cos(dir)*overlap,dy=Math.sin(dir)*overlap;
          if(e.boss||e.state==='wind')move(p,dx,dy,blocks);
          else move(e,-dx,-dy,blocks,e.fly);
        }
      }
    }
  });
})();
