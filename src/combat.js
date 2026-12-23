/* 英雄、弹道、伤害和奖励。kind 0 物理、1 法术、2 燃灯或环境、−1 敌弹。 */
(() => {
  'use strict';
  const {Run,MOBS,GEAR,PHYS,MAGIC,FIRE,HEAL,VIOLET,TAU,WALL,DIRS,angle,delta,shift,clamp,dist,nearest,move,lineDistance,canWalk}=LD;
  const WHITE='#fff8ce';
  function inArc(o,p,a,r,half){
    const d=dist(o,p);
    return d<=r+o.r&&(d<o.r+22||Math.abs(delta(angle(p,o),a))<=half+Math.asin(clamp(o.r/d,0,1)));
  }
  const inside=(x,y)=>x>WALL.l&&x<WALL.r&&y>WALL.t&&y<WALL.b;
  const point=o=>({x:o.x,y:o.y});
  Object.assign(Run.prototype,{
    target(input){
      const p=this.p;
      if(input.auto||!input.aim){
        const live=e=>e.hp>0;
        const close=input.physical&&GEAR[this.equip[0].id].melee?nearest(p,this.mobs,live,GEAR[this.equip[0].id].range+24):null;
        const enemy=close||nearest(p,this.mobs,e=>live(e)&&canWalk(p,e,this.blocks,9))||nearest(p,this.mobs,live);
        return enemy||nearest(p,this.blocks,b=>b.hp>0)||shift(p,p.aim,280);
      }
      return input.aim;
    },
    // 固定时间步，切换界面时由调用方清空按键。
    step(dt,input={}){
      if(!this.active)return;
      const p=this.p, mx=input.mx||0,my=input.my||0;
      if(this.waiting&&!(mx||my||input.physical||input.magic||input.dash))return;
      this.waiting=false;this.clock+=dt;this.roomTime+=dt;
      this.doorLock=Math.max(0,this.doorLock-dt);this.sinceGold+=dt;
      if(this.hint&&(this.hint.ttl-=dt)<=0)this.hint=null;
      for(const e of this.fx)e.life-=dt;
      this.fx=this.fx.filter(e=>e.life>0);
      for(const b of this.blocks)b.flash=Math.max(0,b.flash-dt);
      for(const k of ['ifr','dash','dashCD','hit','attack','comboLife','actionLock','manaLock','lowMana','parry'])p[k]=Math.max(0,p[k]-dt);
      p.cd[0]=Math.max(0,p.cd[0]-dt);p.cd[1]=Math.max(0,p.cd[1]-dt);
      p.mp=Math.min(this.stats.maxMp,p.mp+this.stats.regen*(this.cleared?3:1)*dt);
      const norm=Math.hypot(mx,my), to=this.target(input);
      if(dist(to,p)>1)p.aim=angle(p,to);
      if(input.physical||input.magic||input.aim)p.face=Math.cos(p.aim)>=0?1:-1;
      else if(mx)p.face=mx>0?1:-1;
      if(input.dash&&!p.dashCD){
        p.dash=.155;p.dashCD=this.stats.dash;p.ifr=Math.max(p.ifr,.28);
        p.dashA=norm?Math.atan2(my,mx):p.aim;
        if(!this.hero)p.guaranteed=true;
        this.burst(p,MAGIC,56);this.sound('dash');
        if(this.boon('wake'))this.area(p,48*this.boon('wake')*this.stats.magic,1,117,FIRE);
      }
      if(p.dash>0){
        if(!this.fx.some(e=>e.kind==='ghost'&&e.life>.16))this.effect('ghost',p,.19,{face:p.face});
        p.vx=Math.cos(p.dashA)*965;p.vy=Math.sin(p.dashA)*965;
      }else{
        const speed=this.stats.speed*(p.channel>0?.61:1)/Math.max(1,norm);
        p.vx=mx*speed;p.vy=my*speed;
      }
      if(norm)p.walk+=dt*14;
      move(p,p.vx*dt,p.vy*dt,this.blocks);
      // 纯术路线在低蓝时可持续吟唱。闪避或改用物理攻击会中断。
      if(input.magic&&!input.physical&&!p.dash&&(p.channel>0||p.mp<this.manaCost)&&!p.cd[1]){
        p.channel+=dt;
        if(p.channel>=.87){
          const mana=Math.min(this.stats.maxMp-p.mp,Math.ceil(this.stats.maxMp*.45));
          p.channel=0;p.mp+=mana;
          this.text(p,'+'+Math.round(mana)+' 法力',MAGIC);this.sound('pick');this.burst(p,MAGIC,84);
        }
      }else p.channel=0;
      if(p.dash<=0&&p.actionLock<=0&&!p.channel){
        const cast=input.magic&&!p.cd[1]&&p.mp>=this.manaCost;
        if(cast&&(!input.physical||p.mode===0||p.cd[0]>0))this.useWeapon(1,to);
        else if(input.physical&&!p.cd[0])this.useWeapon(0,to);
        else if(cast)this.useWeapon(1,to);
        if(input.magic&&!p.cd[1]&&p.mp<this.manaCost&&!p.lowMana){
          p.lowMana=1.2;if(!input.physical)this.text(p,'法力不足',MAGIC);
        }
      }
      this.tickEvents(dt);
      if(!this.cleared){
        this.tickSeals(dt);
        if(this.status!=='playing')return;
        this.think(dt);
      }
      this.tickShots(dt);this.tickZones(dt);
      if(this.status!=='playing')return;
      this.mobs=this.mobs.filter(e=>e.hp>0);
      if(!this.mobs.length&&!this.room.clear){
        if(this.wave===1&&this.room.type==='elite')this.reinforce(dt);
        else this.clearRoom();
      }
      this.tickDrops(dt);
      if(this.pending&&!this.choices.length){this.offer();return}
      if(this.cleared&&!this.doorLock){
        const k=this.doorIndex(60),dir=DIRS[k];
        if(dir&&mx*dir.dx+my*dir.dy>.4){
          const along=(dir.x-p.x)*dir.dx+(dir.y-p.y)*dir.dy;
          if(along<=p.r+6)this.go(k);
        }
      }
    },
    tickSeals(dt){
      const p=this.p,s=LD.SEALS[this.floor];
      for(const tile of this.seals){
        if(tile.spent)continue;
        const d=dist(p,tile);
        if(tile.remaining<0){
          if(d>s.radius+31)continue;
          tile.remaining=s.charge;this.sound('clang');
        }
        tile.remaining-=dt;
        // 闪避经过亮起的地印就借走它的力量。站着不动则引爆陷阱，敌我均会受伤。
        if(p.dash>0&&d<s.radius){
          tile.spent=true;this.counters++;
          this.text(tile,s.name+' · '+s.effect,s.color,true);
          this.sound('rise');this.burst(tile,s.color,133,33);
          if(this.floor===0){
            p.mp=Math.min(this.stats.maxMp,p.mp+25);
            this.area(tile,68,2,210,s.color);
          }else if(this.floor===1){
            this.shots=this.shots.filter(b=>b.kind>=0||dist(b,tile)>296);
            for(const e of this.mobs)if(dist(tile,e)<269+e.r){
              e.stun=2;e.slow=3;e.kx=0;e.ky=0;
              if(e.state!=='air'){e.state='seek';e.cd=.45}
            }
            this.area(tile,83,2,269,s.color);
          }else{
            this.effect('blast',tile,.26,{color:s.color,r:s.radius});
            const targets=this.mobs.filter(e=>e.hp>0).sort((a,b)=>dist(a,tile)-dist(b,tile));
            for(const [i,o] of targets.slice(0,3).entries())this.zone('meteor',o,140,.33+i*.055,173,FIRE);
          }
        }else if(tile.remaining<=0){
          tile.spent=true;this.sound('boom');
          if(d<s.radius)this.hurt(11+this.floor*3,s.name);
          this.area(tile,41+this.floor*29,2,s.radius,FIRE);
        }
      }
    },
    useWeapon(kind,to){
      const p=this.p,g=GEAR[this.equip[kind].id];
      const cost=this.manaCost,charged=this.charged===kind;
      if(kind&&p.mp<cost)return;
      p.streak=p.mode===kind?(p.streak+1)%4:1;
      if(charged){this.burst(p,kind?MAGIC:PHYS,52,16);this.sound(kind?'pick':'clang')}
      p.cd[kind]=this.stats.cd[kind];p.mode=kind;p.attack=.19;p.actionLock=Math.min(.24,this.stats.cd[kind]*.67);
      const a=p.aim;
      if(!kind){
        let amount=this.power(0);
        const crit=charged||p.guaranteed;p.guaranteed=false;
        if(g.melee){
          p.combo=p.comboLife>0?(p.combo+1)%3:0;p.comboLife=.92;p.swing*=-1;
          const finisher=g.id===0&&p.combo===2;
          const reach=g.range+28*this.boon('wind'),half=g.id===0?1.21:g.id===3?Math.PI:.26;
          p.parry=.135;p.parryA=a;p.parryR=reach;p.parryWidth=half;
          this.effect(g.id===4?'thrust':'slash',p,.175,{a,half,reach,color:finisher?'#ff934c':WHITE,reverse:p.swing});
          if(finisher){
            amount*=1.38;
            this.shoot(p,a,590,308,0,'wave',amount*.74,{pierce:5,r:22,crit,color:PHYS});
          }
          for(const e of this.mobs)if(inArc(e,p,a,reach,half))this.hit(e,amount,0,{push:g.id===3?350:163,crit});
          for(const b of this.blocks)if(inArc(b,p,a,reach,half))this.smash(b,amount);
          this.sound('swing');
        }else{
          const shoot=(dir,k)=>{
            const extra=this.boon('wind');
            if(g.id===1)this.shoot(p,dir,593,g.range,0,'wheel',amount*k,{pierce:14,r:19,crit});
            if(g.id===2)this.shoot(p,dir,855,g.range,0,'arrow',amount*k,{pierce:1+extra,crit,r:8});
            if(g.id===5)for(let j=-2;j<=2;j++)this.shoot(p,dir+j*.155,720,g.range,0,'bolt',amount*k,{pierce:extra,r:7,crit});
          };
          shoot(a,1);
          if(this.hero===2)shoot(a+.062,.55);
          this.sound('bow');
        }
      }else{
        p.mp-=cost;p.castCount++;
        this.cast(g.id,a,point(to),this.power(1));
        if(this.boon('echo')&&p.castCount%4===0)this.later.push({type:'echo',delay:.21,id:g.id,a,to:point(to),power:this.power(1)});
      }
    },
    cast(id,a,to,power){
      const p=this.p,reach=GEAR[id].range,aim=shift(p,a,Math.min(dist(p,to),reach));
      aim.x=clamp(aim.x,WALL.l+12,WALL.r-12);aim.y=clamp(aim.y,WALL.t+12,WALL.b-12);
      if(id===6)this.shoot(p,a,587,reach,1,'fire',power,{r:14,color:FIRE});
      if(id===7||id===11){
        const end=shift(p,a,reach);
        const targets=this.mobs.filter(o=>o.hp>0&&lineDistance(o,p,end)<o.r+(id===7?31:20)).sort((u,v)=>dist(u,p)-dist(v,p));
        if(id===7){
          let last=p,e=targets[0];const seen=[];
          if(!e)this.effect('spark',p,.15,{to:end,color:VIOLET});
          while(e&&seen.length<4){
            this.effect('spark',last,.2,{to:point(e),color:VIOLET});
            this.hit(e,power,1);seen.push(e.uid);
            last=e;e=nearest(last,this.mobs,o=>o.hp>0&&!seen.includes(o.uid),275);
          }
        }else{
          this.effect('beam',p,.225,{to:end,color:WHITE});
          for(const e of targets)this.hit(e,power,1,{push:85});
        }
        for(const b of this.blocks)if(lineDistance(b,p,end)<b.r+20)this.smash(b,power);
      }
      if(id===8)for(let i=-1;i<=1;i++)this.shoot(p,a+.196*i,562,reach,1,'ice',power,{r:11,pierce:1,color:MAGIC});
      if(id===9)this.zone('meteor',aim,124,.49,power,FIRE);
      if(id===10)this.zone('vortex',aim,155,1.65,power,VIOLET,{next:0,ticks:0});
      this.sound(id===8?'ice':id===7?'zap':'magic');
    },
    shoot(origin,a,speed,range,kind,style,damage,more={}){
      const b={...point(origin),a,speed,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,style,damage,
        r:8,max:range/speed,life:range/speed,seen:[],color:kind<0?'#ff544d':kind?MAGIC:PHYS,pierce:0,...more};
      this.shots.push(b);return b;
    },
    zone(style,o,r,time,power,color,more={}){
      this.zones.push({style,...point(o),r,life:time,max:time,power,color,...more});
    },
    tickEvents(dt){
      for(const q of this.later){
        if((q.delay-=dt)>0)continue;
        if(q.type==='echo')this.cast(q.id,q.a,q.to,q.power);
        if(q.type==='strike')this.zone(q.style,q.follow?this.p:q,q.r,q.warn,q.damage,q.color,{source:q.source});
        if(q.type==='volley'){
          const e=this.mobs.find(o=>o.uid===q.uid&&o.hp>0);
          if(e&&!e.stun)this.fan(e,q.a,q.n,q.spread,q.speed,q.color);
        }
      }
      this.later=this.later.filter(q=>q.delay>0);
    },
    tickZones(dt){
      for(const z of this.zones){
        z.life-=dt;
        if(z.style==='brand'){
          if(z.life<=z.linger&&dist(z,this.p)<z.r)this.hurt(z.power,z.source);
        }else if(z.style==='vortex'){
          z.next-=dt;
          for(const e of this.mobs)if(e.hp>0&&dist(e,z)<z.r+57&&!e.boss){
            const a=angle(e,z),s=Math.min(170*dt,dist(e,z));
            move(e,Math.cos(a)*s,Math.sin(a)*s,this.blocks,e.fly);
          }
          if(z.next<=0&&z.ticks<5){
            z.ticks++;z.next+=.35;
            for(const e of this.mobs)if(dist(e,z)<z.r+e.r)this.hit(e,z.power,1);
            for(const b of this.blocks)if(dist(b,z)<z.r+b.r)this.smash(b,z.power);
          }
        }else if(z.life<=0){
          if(z.style==='meteor'){this.area(z,z.power,1,z.r,FIRE);this.sound('boom')}
          else{
            if(dist(z,this.p)<z.r+8)this.hurt(z.power,z.source);
            this.burst(z,z.color,z.r+16,23);
            this.effect('blast',z,.32,{r:z.r,color:z.color});
          }
        }
      }
      this.zones=this.zones.filter(z=>z.life>0);
    },
    tickShots(dt){
      const p=this.p;
      for(const b of this.shots){
        if(b.dead)continue;
        b.life-=dt;
        if(b.homing){
          const target=nearest(b,this.mobs,e=>e.hp>0);
          if(target){
            b.a+=clamp(delta(angle(b,target),b.a),-7*dt,7*dt);
            b.vx=Math.cos(b.a)*b.speed;b.vy=Math.sin(b.a)*b.speed;
          }
        }
        if(b.returning){
          b.a=angle(b,p);b.vx=Math.cos(b.a)*762;b.vy=Math.sin(b.a)*762;
          if(dist(b,p)<25){b.dead=true;continue}
        }
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        const outside=!inside(b.x,b.y)||b.life<=0;
        const obstacle=b.returning?null:this.blocks.find(o=>o.hp!==0&&dist(o,b)<o.r+b.r*.65);
        if(outside||obstacle){
          if(b.style==='wheel'&&!b.returning){
            b.returning=true;b.life=2;b.seen=[];b.x-=b.vx*dt;b.y-=b.vy*dt;
            if(obstacle)this.smash(obstacle,b.damage);
          }else{
            if(b.style==='fire')this.area(b,b.damage,1,92,FIRE);
            else if(obstacle&&b.kind>=0)this.smash(obstacle,b.damage);
            if(obstacle&&b.kind<0&&obstacle.id===11)this.smash(obstacle,20);
            this.burst(b,b.color,19,5);b.dead=true;continue;
          }
        }
        if(b.kind<0){
          if(p.parry>0&&inArc(b,p,p.parryA,p.parryR,p.parryWidth)){
            b.dead=true;this.burst(b,WHITE);this.sound('clang');
          }else if(dist(p,b)<b.r+p.r-4){this.hurt(b.damage,b.source);b.dead=true}
          continue;
        }
        for(const e of this.mobs){
          if(e.hp<=0||b.seen.includes(e.uid)||dist(e,b)>e.r+b.r)continue;
          if(b.style==='fire')this.area(b,b.damage,1,92,FIRE);
          else{
            this.hit(e,b.damage,b.kind,{crit:b.crit,push:b.style==='wave'?171:66});
            if(b.style==='ice')e.slow=2;
          }
          b.seen.push(e.uid);
          if(b.pierce--<=0){b.dead=true;break}
        }
      }
      this.shots=this.shots.filter(b=>!b.dead);
    },
    area(o,power,kind,r,color){
      this.effect('blast',o,.31,{color,r});this.burst(o,color,r,21);
      for(const e of this.mobs)if(e.hp>0&&dist(o,e)<r+e.r)this.hit(e,power,kind,{push:124});
      for(const b of this.blocks)if(dist(o,b)<r+b.r)this.smash(b,power);
    },
    hit(e,power,kind,{crit=false,push=0}={}){
      if(e.hp<=0||this.status!=='playing')return;
      const p=this.p;
      const critical=kind!==2&&(crit||this.rng.next()<this.stats.crit);
      const amount=Math.max(1,Math.round(power*(critical?1.83:1)*(this.boon('shatter')&&e.slow>0?1.25:1)));
      e.hp-=amount;e.flash=.115;this.hits++;
      if(!e.boss&&push){
        const a=angle(p,e);e.kx=Math.cos(a)*push;e.ky=Math.sin(a)*push;
      }
      const color=critical?WHITE:kind===0?PHYS:kind===1?MAGIC:FIRE;
      const number=this.damageNumber(e,amount,critical,color);
      this.burst(e,color,critical?53:30,critical?14:7);
      if(kind===0&&!p.manaLock){p.mp=Math.min(this.stats.maxMp,p.mp+5);p.manaLock=.21}
      if(kind===1&&this.boon('shatter'))e.slow=2;
      if(critical&&this.worn(16))this.heal(2);
      if(critical&&kind===0&&this.boon('chain'))this.shoot(p,angle(p,e),502,800,1,'fire',25*this.stats.magic,{homing:true,color:FIRE,r:12});
      const trigger=kind!==2&&e.mark>=0&&e.mark!==kind&&e.markTime>0&&!e.fuseCD;
      if(kind!==2){e.mark=kind;e.markTime=2.6}
      if(e.hp<=0)this.kill(e);
      if(trigger){
        e.fuseCD=.53;e.mark=-1;e.markTime=0;
        this.fusions++;number.burn=true;number.color=FIRE;
        this.area(e,this.stats.fuse,2,this.stats.fuseR,FIRE);
        this.sound('boom');
      }else this.sound('hit');
    },
    hurt(power,source){
      const p=this.p;
      if(p.ifr>0||p.dash>0||this.status!=='playing')return;
      let amount=Math.max(1,Math.round(power*(1-this.stats.armor)*this.difficulty.harm));
      const shield=Math.min(amount,p.shield);p.shield-=shield;amount-=shield;
      p.hp=Math.max(0,p.hp-amount);p.ifr=.73;p.hit=.26;
      this.sound('hurt');this.emit('shake',{strength:6});
      this.text(p,amount?'−'+amount:'格挡',amount?'#ff8585':MAGIC,true);
      this.burst(p,'#ff5858',57);
      if(!p.hp){
        if(this.boon('rebound')&&!this.reborn){
          this.reborn=true;p.hp=Math.ceil(this.stats.maxHp*.5);p.ifr=2.5;
          this.shots=this.shots.filter(b=>b.kind>=0);this.tell('返照 · 灯火重燃',PHYS);this.sound('rise');
        }else{this.cause=source||'深渊';this.finish('lost')}
      }
    },
    smash(b,amount){
      if(b.hp<=0)return;
      b.hp=Math.max(0,b.hp-Math.ceil(amount));b.flash=.12;
      if(b.hp)return;
      this.burst(b,b.id===10?VIOLET:PHYS,56,14);this.sound('break');
      if(b.id===11){
        this.area(b,88+this.floor*18,2,130,FIRE);this.sound('boom');
        if(dist(b,this.p)<122)this.hurt(13,'爆桶');
      }else{
        this.drop(b,'coin',1+this.rng.int(4));
        const roll=this.rng.next();
        if(roll<.18)this.drop(b,'hp',12);
        else if(roll<.42)this.drop(b,'mp',22);
      }
    },
    kill(e){
      this.kills++;this.marks[e.id]=(this.marks[e.id]||0)+1;
      this.addXp(MOBS[e.id].xp*(e.elite?2:1));
      this.heal(this.boon('leech')*2);
      this.drop(e,'coin',e.boss?34:e.elite?19:3+this.rng.int(4));
      this.burst(e,e.boss?PHYS:'#ffd3a7',e.boss?174:74,e.boss?63:23);
      this.effect('fall',e,.29,{id:e.id,face:e.face});
      if(this.rng.next()<.115&&!e.boss)this.drop(e,'hp',10);
      if(e.boss){this.emit('shake',{strength:10});this.sound('boom')}
    },
    drop(o,kind,value){
      const q=shift(o,this.rng.next()*TAU,14);
      this.room.drops.push({...q,kind,value,age:0});
    },
    take(d){
      if(d.kind==='coin'){this.coins+=d.value;if(this.sinceGold>.15){this.sinceGold=0;this.sound('coin')}}
      if(d.kind==='hp')this.heal(d.value);
      if(d.kind==='mp')this.p.mp=Math.min(this.stats.maxMp,this.p.mp+d.value);
    },
    tickDrops(dt){
      const p=this.p;
      this.room.drops=this.room.drops.filter(d=>{
        d.age+=dt;const len=dist(d,p);
        if(len<32){this.take(d);return false}
        if(d.age>.21&&(this.cleared||len<149)){
          const s=Math.min(1,dt*670/len);
          d.x+=(p.x-d.x)*s;d.y+=(p.y-d.y)*s;
        }
        return true;
      });
    },
    collectAll(){for(const d of this.room.drops)this.take(d);this.room.drops=[]},
    reinforce(dt){
      if(!this.nextWave){
        this.nextWave=1.38;
        this.tell('灯芯开始震颤 · 守卫正在逼近',VIOLET,1.5);
        this.shots=[];this.zones=[];this.later=[];
        const count=2+this.floor;
        this.portals=[];
        const candidates=this.rng.shuffle([{x:160,y:368},{x:1115,y:365},{x:640,y:192},{x:640,y:565},{x:338,y:386},{x:946,y:389}]);
        for(const pos of candidates){
          if(dist(pos,this.p)<205||this.blocks.some(b=>b.hp&&dist(pos,b)<b.r+35))continue;
          this.portals.push(pos);
          if(this.portals.length>=count)break;
        }
      }
      this.nextWave-=dt;
      if(this.nextWave<=0){
        this.wave=2;this.nextWave=0;
        for(const [i,spot] of this.portals.entries()){
          this.spawn([[2,4],[5,1,7],[3,4,2,6]][this.floor][i],spot.x,spot.y);
          this.burst(spot,VIOLET,82);
        }
        this.portals=[];
      }
    },
    clearRoom(){
      this.room.clear=true;this.seals=[];this.roomsDone++;this.doorLock=.42;
      this.shots=[];this.zones=[];this.later=[];this.p.ifr=Math.max(this.p.ifr,.45);
      this.p.mp=Math.min(this.stats.maxMp,this.p.mp+15);
      if(this.worn(15))this.heal(4+2*this.worn(15));
      const type=this.room.type;
      if(type==='elite'){
        this.key=true;this.loot(this.randomGear(1+this.floor,true));
        this.tell('夺回灯芯 · 首领之门已开启',PHYS,3);
      }else if(type==='boss'){
        if(this.floor<2)this.loot(this.randomGear(2+this.floor,true));
        this.tell(this.floor<2?'首领已倒下 · 靠近传送门前往下一层':'最后的灯火 · 到中央点亮归途',PHYS,5);
      }else if(type==='start'||this.rng.next()<.52){
        this.loot(this.randomGear(this.floor+(this.rng.next()<.32?1:0),true,type==='start'?2+this.rng.int(2):-1));
      }else this.tell('战室已清 · 走向亮起的门',HEAL,2.2);
      this.sound('clear');this.emit('clear');this.emit('save');
    }
  });
})();
