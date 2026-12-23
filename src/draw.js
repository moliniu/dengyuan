/* 固定 1280×720 战场，世界位置、预警和实际碰撞使用同一套坐标。 */
(() => {
  'use strict';
  const {images,sprite,ROOMS,DIRS,WALL,GEAR,MOBS,HEROES,TAU,PHYS,MAGIC,FIRE,HEAL,VIOLET,clamp,dist,angle,shift}=LD;
  const WHITE='#fff7dd',INK='#080e1c',GOLD='#f9cf83',RED='#ff674c';
  const font='"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif';
  const fixed='Consolas,"Courier New",monospace';
  function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function label(c,str,x,y,size,color=WHITE,align='center',number=false,stroke=4){
    c.font='bold '+size+'px '+(number?fixed:font);
    c.textAlign=align;c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle='#060c18';
    if(stroke)c.strokeText(str,Math.round(x),Math.round(y));
    c.fillStyle=color;c.fillText(str,Math.round(x),Math.round(y));
  }
  function disc(c,x,y,r,fill,stroke,width=2,ry=r){
    c.beginPath();c.ellipse(x,y,Math.max(.1,r),Math.max(.1,ry),0,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function seg(c,a,b,width,color){
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  const glows=new Map();
  function glow(c,x,y,r,color,alpha=.45){
    let g=glows.get(color);
    if(!g){
      g=document.createElement('canvas');g.width=g.height=128;
      const ctx=g.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
      grad.addColorStop(0,color);grad.addColorStop(.34,color+'7a');grad.addColorStop(1,color+'00');
      ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);glows.set(color,g);
    }
    c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';c.drawImage(g,x-r,y-r,r*2,r*2);c.restore();
  }
  function star(c,x,y,r,color){
    rect(c,x-r,y-1,2*r+1,2,color);rect(c,x-1,y-r,2,2*r+1,color);rect(c,x-2,y-2,4,4,color);
  }
  function box(c,x,y,w,h,fill,border='#987044',cut=6){
    const shape=(i,k,color)=>{
      const xx=x+i,yy=y+i,a=w-2*i,b=h-2*i;
      rect(c,xx+k,yy,a-2*k,b,color);rect(c,xx,yy+k,a,b-2*k,color);
      rect(c,xx+k/2,yy+k/2,a-k,b-k,color);
    };
    shape(0,cut,INK);shape(2,cut-1,border);shape(4,Math.max(0,cut-2),fill);
  }
  function diamond(c,x,y,r,fill,border){
    c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(c,-r,-r,r*2,r*2,fill);
    if(border){c.strokeStyle=border;c.lineWidth=2;c.strokeRect(-r,-r,r*2,r*2)}
    c.restore();
  }
  function ground(c,x,y,r){disc(c,x,y,r,'#050a169c',null,0,r*.39)}
  function ring(c,p,r,color,progress=1,width=3,angle=-Math.PI/2){
    c.beginPath();c.arc(p.x,p.y,Math.max(0,r),angle,angle+TAU*progress);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function warning(c,p,r,amount,color=RED){
    disc(c,p.x,p.y,r,'#cc382c43',color,2);
    ring(c,p,r*amount,'#ffb280',1,3);
    for(let i=0;i<4;i++){
      const v=shift(p,i*Math.PI*.5,r-1),w=shift(p,i*Math.PI*.5,r-10);
      seg(c,v,w,3,'#fff0ce');
    }
  }
  const restful={
    shop:{image:'market',lamp:'#ffa52f',mote:'#fff18a',wall:['#2a191b','#452523','#794032']},
    shrine:{image:'spring',lamp:'#69fdf3',mote:'#ffb2d5',wall:['#0e2837','#154056','#386173']},
    treasure:{image:'vault',lamp:'#ff9c2d',mote:'#ffdd7e',wall:['#181426','#2e233c','#574060']}
  };
  function paintGates(c,r,t){
    DIRS.forEach((dir,k)=>{
      const id=r.room.links[k],open=r.canGo(k),next=r.map[id];
      const pos=[[640,70],[1241,357],[640,686],[38,357]][k];
      const [x,y]=pos,side=k%2===1;
      if(!open){
        const w=side?44:80,h=side?60:k===2?68:64,left=x-w/2,top=y-h/2;
        const [bg,fill,edge]=restful[r.room.type]?.wall||
          (r.floor===2?['#3a2028','#2e2631','#49363b']:['#142235','#1c2c41','#334360']);
        if(!next){
          rect(c,left,top,w,h,bg);
          for(let i=0;i<4;i++)for(let j=-1;j<3;j++){
            const xx=left+(j+(i%2)*.5)*w/2,cl=Math.max(left,xx);
            const ww=Math.min(left+w,xx+w/2)-cl;
            if(ww<=0)continue;
            rect(c,cl,top+i*h/4,ww-2,h/4-2,fill);
            rect(c,cl,top+i*h/4,ww-2,2,edge);
          }
          diamond(c,x,y,10,'#1e2838','#485169');diamond(c,x,y,4,'#635648');
        }else{
          rect(c,left,top,w,h,'#120d17');
          for(let j=0;j<w;j+=13){
            rect(c,left+j,top,6,h,'#495064');rect(c,left+j,top,2,h,'#818799');
          }
          for(let i=0;i<2;i++){
            rect(c,left,top+14+i*(h-32),w,6,'#2e3144');
            rect(c,left,top+14+i*(h-32),w,2,'#717386');
          }
          const shade=next.type==='boss'?'#ff6550':'#af7454';
          diamond(c,x,y,13,INK,shade);diamond(c,x,y,6,shade);
          glow(c,x,y,37,shade,.31);
        }
        return;
      }
      const color=next.clear?'#8bceca':ROOMS[next.type][2];
      glow(c,x,y,68,color,.45+.12*Math.sin(t*3));
      const xx=x-dir.dx*(21+4*Math.sin(t*4)),yy=y-dir.dy*(21+4*Math.sin(t*4));
      c.save();c.translate(xx,yy);c.rotate(k*Math.PI/2);
      for(const offset of [0,9]){
        c.beginPath();c.moveTo(-11,offset+4);c.lineTo(0,offset-4);c.lineTo(11,offset+4);
        c.strokeStyle='#090e20';c.lineWidth=7;c.stroke();c.lineWidth=4;c.strokeStyle=color;c.stroke();
      }
      c.restore();
      const tx=dir.x-dir.dx*47,ty=dir.y-dir.dy*(side?0:27);
      if(dist(r.p,dir)>97){
        const str=(next.clear?'✓ ':'')+ROOMS[next.type][0];
        label(c,str,tx,ty,17,color);
      }
    });
  }
  function paintLights(c,r,t,still){
    const theme=restful[r.room.type];
    const lights=theme?.image==='spring'?[[45,209],[541,49],[739,49],[1235,209],[122,670],[1158,670]]:
      theme?.image==='market'?[[87,74],[539,51],[741,51],[1193,74],[79,623],[1201,623]]:[[85,60],[541,47],[739,47],[1195,60],[79,637],[1203,637]];
    for(const [i,[x,y]] of lights.entries()){
      const col=theme?.lamp||(r.floor===1?(i%2?'#af68f4':'#4ebcff'):'#ff932b');
      glow(c,x,y,82+Math.sin(i*4+t*6)*7,col,.23+Math.sin(t*11+i)*.066);
      if(!still)for(let j=0;j<4;j++){
        const z=(j*.25+t*.62+i*.18)%1;
        rect(c,x+Math.sin(z*8+i)*7,y-z*41,2,3,z<.46?WHITE:col);
      }
    }
    if(still)return;
    for(let i=0;i<37;i++){
      const x=79+((i*857.19+21*Math.sin(t*.24+i))%1112+1112)%1112,
        y=theme?.image==='spring'?110+(47*i+t*(10+i%11))%506:632-(47*i+t*(6+i%8))%506, a=.47+Math.sin(t*2+i*37)*.37;
      c.globalAlpha=a*(r.floor===2?.95:.72);
      const color=theme?.mote||[i%2?'#d3fc65':'#6aeeb8','#9deaff','#ffab3b'][r.floor];
      if(i%4===0)glow(c,x,y,11,color,.57);
      if(theme?.image==='spring'&&i%3===0){
        c.save();c.translate(x,y);c.rotate(t*2+i);rect(c,-3,-1,5,3,color);rect(c,1,-3,3,3,'#ffe4f5');c.restore();
      }else rect(c,x,y,2+i%2,2+i%2,color);
    }c.globalAlpha=1;
  }
  function paintFeature(c,f,r,t){
    const {x,y}=f,up=Math.sin(t*2.8);
    if(f.kind==='portal'){
      const color=r.floor===2?PHYS:MAGIC;
      glow(c,x,y,166,color,.34);disc(c,x,y+15,76,'#09193199',color,4,36);
      c.save();c.translate(x,y+15);c.scale(1,.48);
      ring(c,{x:0,y:0},61,color,1,2);
      for(let i=0;i<6;i++)diamond(c,Math.cos(t+i*TAU/6)*67,Math.sin(t+i*TAU/6)*67,5,color);
      c.restore();sprite(c,'items',23,x,y-25+up*7,82);
      for(let i=0;i<18;i++)rect(c,x+Math.sin(1721*i)*63,y+22-(i*22+t*48)%134,3,5,color);
      return;
    }
    if(!f.used){
      const col=f.kind==='shrine'?'#63ffe4':PHYS;
      glow(c,x,y,160,col,.17);
      for(let i=0;i<12;i++){
        const z=(t*.33+i*.321)%1;
        const dx=Math.cos(i*1.93+t*.46)*81;
        c.globalAlpha=Math.sin(z*Math.PI)*.88;
        if(i%3)rect(c,x+dx,y+20-z*104,3,4,col);
        else star(c,x+dx,y+20-z*104,4,col);
      }
      c.globalAlpha=1;
    }
    ground(c,x,y+21,56);
    if(f.kind==='shop'){
      sprite(c,'cast',3,x,y-20+up*2,123);
      sprite(c,'items',20,x-57,y+10,39);sprite(c,'items',22,x+49,y+20,32);
    }else{
      if(f.kind==='shrine'){
        if(!f.used)glow(c,x,y,134,'#51e6ed',.48);
        if(f.used)c.filter='saturate(.24) brightness(.75)';
        sprite(c,'props',5,x,y-8,136);c.filter='none';
      }else{
        if(!f.used)glow(c,x,y,108,PHYS,.35);
        sprite(c,'props',f.used?4:3,x,y-9,107);
      }
    }
    if(!f.used&&dist(f,r.p)>116){
      label(c,f.name,x,y-115,20,WHITE);
      diamond(c,x,y-93+up*4,5,GOLD,'#fff3b6');
    }
  }
  function paintSeals(c,r,t){
    const d=LD.SEALS[r.floor];
    for(const tile of r.seals){
      const {x,y,remaining,spent}=tile,armed=!spent&&remaining>=0;
      c.save();
      if(spent)c.globalAlpha=.29;
      else glow(c,x,y,84,d.color,armed?.6:.14);
      if(armed){
        const progress=clamp(1-remaining/d.charge,0,1);
        warning(c,tile,d.radius,progress);
        for(let i=0;i<8;i++){
          const a=i*TAU/8+t*.8;
          diamond(c,x+Math.cos(a)*d.radius,y+Math.sin(a)*d.radius,4,d.color,INK);
        }
      }
      sprite(c,'seals',r.floor+(armed?3:0),x,y,armed?67:61);
      if(!spent)ring(c,tile,36,d.color,.78,1.5,t*1.4);
      if(armed)label(c,'闪避反制',x,y<250?y+d.radius+14:y-d.radius-14,16,'#ffe49e');
      c.restore();
    }
  }
  function paintBrand(c,z,t){
    const {x,y,r,kind}=z;
    if(z.life>z.linger){
      warning(c,z,r,(z.max-z.life)/z.lead);
      label(c,['荆棘','冰刺','熔火'][kind]+' · 离开红圈',x,clamp(y+83,140,615),16,'#ffd2b9');
      return;
    }
    c.save();
    c.globalAlpha=Math.min(1,.25+z.life*2);
    disc(c,x,y,r,'#57172e9f',RED,4);
    ring(c,z,r-6,'#ff975c',1,2);
    const color=z.color;
    // 地面的碎片全部画在危险区内，边缘始终保留一条连续的红线。
    for(let i=0;i<29;i++){
      const dist=r*(.1+.68*Math.sqrt((i+.5)/29)),a=i*2.4;
      const px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist;
      const h=9+3*(i%3)+6*Math.sin(i*12.9+t*6);
      c.beginPath();c.moveTo(px-7,py+4);c.lineTo(px+4,py-h);c.lineTo(px+7,py+4);c.closePath();
      c.fillStyle=kind===0?'#4f3118':kind===1?'#3a589a':'#ce3c28';c.fill();
      seg(c,{x:px-4,y:py+3},{x:px+3,y:py-h},2,color);
    }
    c.restore();
  }
  function paintAlerts(c,r,t){
    for(const z of r.zones){
      const a=1-z.life/z.max;
      if(z.style==='brand')paintBrand(c,z,t);
      else if(z.style==='vortex'){
        glow(c,z.x,z.y,z.r*1.35,'#8f43e0',.35);
        disc(c,z.x,z.y,z.r,'#3e137b61','#be80ff86',2);
        for(let j=0;j<7;j++){
          const rr=z.r*(.22+(j%4)*.19);
          ring(c,z,rr,j%2?VIOLET:'#906bff',.37,3,j*2.1-t*6);
        }
        disc(c,z.x,z.y,24,'#160825',VIOLET,3);
      }else if(z.style==='meteor'){
        disc(c,z.x,z.y,z.r,'#ffa05e33',PHYS,2);
        ring(c,z,z.r*(1-a),PHYS);sprite(c,'items',9,z.x+165*(1-a),z.y-315*(1-a),67);
      }else warning(c,z,z.r,a);
    }
    if(r.nextWave>0)for(const pos of r.portals){
      glow(c,pos.x,pos.y,65,VIOLET,.5);ring(c,pos,33,VIOLET,1-r.nextWave/1.4);
    }
    for(const e of r.mobs){
      if(e.state!=='wind'&&e.state!=='air')continue;
      const v=1-e.timer/e.period;
      if(e.state==='air'||e.move==='jump'||e.move==='leap'){
        warning(c,e.dest,e.radius,e.state==='air'?1:v);continue;
      }
      if(e.length>0){
        const end=shift(e,e.a,e.length);
        c.save();c.beginPath();c.rect(WALL.l,WALL.t,WALL.r-WALL.l,WALL.b-WALL.t);c.clip();
        seg(c,e,end,e.width*2,'#e7313145');
        for(const i of [1,-1])seg(c,shift(e,e.a+i*1.571,e.width),shift(end,e.a+i*1.571,e.width),2,RED);
        seg(c,e,shift(e,e.a,e.length*v),4,'#ffb086');
        c.restore();
      }else if(e.radius>0){
        if(e.arc){
          c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,e.radius,e.a-e.arc,e.a+e.arc);c.closePath();
          c.fillStyle='#ff43385c';c.fill();c.strokeStyle=RED;c.lineWidth=2;c.stroke();
          ring(c,e,e.radius*v,'#ffb27c',e.arc/Math.PI,3,e.a-e.arc);
        }else warning(c,e,e.radius,v);
      }else{
        ring(c,e,e.r+12,'#ff9f85',v,4);glow(c,e.x,e.y,e.r*2.2,RED,.55*v);
      }
    }
  }
  function paintBlock(c,b){
    if(!b.hp||b.id===-1)return;
    ground(c,b.x,b.y+b.r*.65,b.r*1.24);
    if(b.flash>0)c.filter='brightness(1.8)';
    sprite(c,'props',b.id,b.x,b.y-b.r*.42,b.id<9?95:63);
    if(b.flash>0)c.filter='none';
    if(b.hp>0&&b.hp<b.max){rect(c,b.x-19,b.y-52,38,5,INK);rect(c,b.x-18,b.y-51,36*b.hp/b.max,3,PHYS)}
  }
  function paintMob(c,e,t){
    const d=MOBS[e.id],sz=d.size*(e.elite?1.34:1),air=e.state==='air',wind=e.state==='wind';
    const bob=e.fly?Math.sin(4*t+e.uid)*5-6:e.state==='seek'?Math.sin(e.walk)*2:0;
    const jump=air?Math.sin(e.timer/e.period*Math.PI)*57:0;
    const y=e.y-sz*.2+bob-jump;
    ground(c,e.x,e.y+e.r*.7,e.r*1.24);
    if(e.elite||e.boss)glow(c,e.x,e.y,sz*.77,e.elite?VIOLET:e.phase?RED:FIRE,.22);
    if(e.slow>0)disc(c,e.x,e.y+e.r*.69,e.r*1.35,'#60daff41',MAGIC,2,e.r*.46);
    const squash=wind?.93+.04*Math.sin(t*16):1;
    if(e.flash>0)c.filter='brightness(2.15) saturate(.55)';
    const pose=!d.boss&&(wind||air||e.state==='rush'||(e.id===1&&Math.sin(t*18)>0));
    if(d.boss){
      const frame=e.phase?e.id-5:e.id-8;
      sprite(c,wind||e.phase?'rage':'props',frame,e.x,y,sz*(e.phase?1.08:1),e.face,wind?Math.sin(t*36)*.012:0,squash);
    }else sprite(c,pose?'attack':'cast',pose?e.id:e.id+4,e.x,y,sz,e.face,wind?Math.sin(t*60)*.022:0,squash);
    if(e.flash>0)c.filter='none';
    const top=y-sz*.51-8;
    if(!e.boss&&(e.hp<e.max||e.elite)){
      const w=e.elite?83:48;
      rect(c,e.x-w/2-1,top-1,w+2,7,INK);rect(c,e.x-w/2,top,w,5,'#402a40');rect(c,e.x-w/2,top,w*e.hp/e.max,5,e.elite?VIOLET:RED);
    }
    if(e.stun>0){
      c.save();c.globalAlpha=.33;
      disc(c,e.x,y,sz*.54,'#71d9fa','#e6fcff',4);
      c.restore();sprite(c,'boons',13,e.x-e.r*.85,y-sz*.21,29);
    }
    if(e.elite)label(c,'执灯者',e.x,top-14,16,VIOLET);
    if(e.markTime>0){
      const col=e.mark===0?PHYS:MAGIC;
      diamond(c,e.x+e.r+5,y-sz*.28,6,col,INK);
    }
    if(wind)label(c,'!',e.x,top-(e.elite?40:13),28,'#ffb379','center',true,5);
  }
  function paintPlayer(c,r,t){
    const p=r.p,walk=Math.hypot(p.vx,p.vy)>12,up=walk?Math.sin(p.walk)*3:Math.sin(t*2.7)*1.5;
    const x=p.x,y=p.y-17+up,a=p.aim,face=p.face,id=r.equip[0].id,g=GEAR[id];
    glow(c,x,y+10,90,'#ffba55',.16);
    ground(c,x,p.y+16,32);
    disc(c,x,p.y+15,30,null,r.p.guaranteed?'#ffb75b':'#ffebb7bb',2,11);
    if(p.shield)ring(c,{x,y},46,MAGIC,.88,2,t);
    if(p.channel>0){
      glow(c,x,y,94,MAGIC,.33);ring(c,{x,y},47,'#162745',1,6);
      ring(c,{x,y},47,MAGIC,p.channel/.87,4);
      label(c,'凝神',x,y-61,17,MAGIC);
    }
    if(p.ifr>0&&p.hit>0)c.globalAlpha=.55+.28*Math.sin(45*t);
    const attacking=p.attack>0&&p.mode===0;
    const handAngle=attacking&&g.melee?a+(p.swing*(.5-p.attack/.19))*(id===4?0:2.25):a;
    const wh=shift({x,y:y+12},handAngle,attacking?(id===4?73:53):33);
    const drawWeapon=()=>{
      if(p.mode===1&&p.attack>0){
        glow(c,wh.x,wh.y,44,MAGIC,.69);sprite(c,'items',r.equip[1].id,wh.x,wh.y,38);return;
      }
      const slant=[.77,.15,0,.82,.82,.74][id];
      const rot=attacking?handAngle+slant:g.melee?face===1?-.17:Math.PI*.65:a+slant;
      const sx=attacking||!g.melee?wh.x:x+face*30,sy=attacking||!g.melee?wh.y:y+14;
      sprite(c,'items',id,sx,sy,attacking?56:41,1,rot);
    };
    const behind=Math.sin(a)<-.3&&(!g.melee||attacking);
    if(behind)drawWeapon();
    if(walk||p.attack>.07||p.dash){
      const frame=p.attack>.07||p.dash?3:[0,1,2,1][Math.floor(p.walk*.86)%4];
      const offset=frame===3?6:12;
      sprite(c,'stride',r.hero*4+frame,x-offset*face,y+(frame===3?3:0),85,face);
    }else sprite(c,'cast',r.hero,x-(r.hero===0?face*6:0),y,83,face);
    if(!behind)drawWeapon();
    c.globalAlpha=1;
    const lamp={x:x-face*41,y:y-26+Math.sin(t*3.2)*5};
    glow(c,lamp.x,lamp.y,44,'#ffa13c',.53);sprite(c,'items',23,lamp.x,lamp.y,26);
    if(!r.cleared&&r.waiting){
      const s=6+Math.sin(t*4)*3;
      label(c,'你',x,y-70-s,17,PHYS);diamond(c,x,y-53-s,5,PHYS,INK);
    }
  }
  function paintShot(c,b,t){
    const {x,y,color}=b,hostile=b.kind<0;
    const tail=shift(b,b.a+Math.PI,hostile?21:36);
    if(b.style!=='wheel'){
      seg(c,b,tail,b.r*.93,color+'78');glow(c,x,y,b.r*3.2,color,.47);
    }
    if(hostile){
      disc(c,x,y,b.r+2,'#49162f','#240d25',2);disc(c,x,y,b.r,RED,'#ff9991',1.5);
      disc(c,x,y,b.r*.59,'#fff4dd');
    }else if(b.style==='wave'){
      c.beginPath();c.arc(x,y,24,b.a-1.44,b.a+1.44);c.strokeStyle=WHITE;c.lineWidth=7;c.stroke();
    }else if(b.style==='arrow'||b.style==='bolt'){
      seg(c,tail,b,4,'#773e20');seg(c,tail,b,2,GOLD);
      for(const dir of [2.63,-2.63])seg(c,b,shift(b,b.a+dir,12),4,WHITE);
    }else if(b.style==='ice'){
      c.save();c.translate(x,y);c.rotate(b.a);c.scale(1.74,.74);diamond(c,0,0,9,MAGIC,WHITE);c.restore();
    }else if(b.style==='wheel')sprite(c,'items',1,x,y,47,1,t*17);
    else sprite(c,'items',6,x,y,42,1,b.a+2.37);
  }
  function paintEffect(c,e,settings){
    const v=1-e.life/e.total,a=e.a||0;
    const {x,y,color}=e;
    c.save();c.globalAlpha=clamp((1-v)*2.28,0,1);
    switch(e.kind){
      case 'damage':{
        if(!settings.numbers&&!e.burn)break;
        const big=e.critical||e.burn;
        const str=(e.burn?'燃灯 ':'')+(settings.numbers?e.amount+(e.critical?'!':''):'');
        const px=clamp(x+e.side*v*19,70,1210);
        const py=Math.max(107,y-v*54-e.offset);
        label(c,str,px,py,big?21:18,color,'center',!e.burn,4);
        break;
      }
      case 'text':
        if(settings.numbers||!/^([暴击 ]*\d+|−\d+|\+\d+)$/.test(e.text)){
          label(c,e.text,clamp(x+(e.lane%2?18:-8),50,1230),Math.max(108,y-42-v*73-e.offset),e.large?25:19,color,'center',false,e.large?5:4);
        }
        break;
      case 'burst':
        for(let i=0;i<(settings.calm?e.n*.42:e.n);i++){
          const dir=i*2.39996+e.phase,len=e.r*(.41+.59*(i*17%19)/19)*(1-(1-v)**3),s=(1-v)*(i%3+3);
          const px=x+Math.cos(dir)*len,py=y+Math.sin(dir)*len+v*v*19;
          rect(c,px,py,s,s,i%3?color:WHITE);
        }break;
      case 'blast':
        disc(c,x,y,e.r*(1-(1-v)**3),color+'26',color,Math.max(1,5*(1-v)));
        glow(c,x,y,e.r*1.35,color,.45*(1-v));break;
      case 'ghost':
        c.globalAlpha=(1-v)*.36;sprite(c,'stride',settings.hero*4+3,x,y-17,81,e.face);break;
      case 'fall':
        c.globalAlpha=.52*(1-v);
        sprite(c,e.id>=8?'props':'cast',e.id>=8?e.id-8:e.id+4,x,y-18,MOBS[e.id].size,e.face,v*.38,1-v*.8);break;
      case 'slash':{
        const h=e.half,r=e.reach*(.88+v*.12),k=e.reverse;
        c.translate(x,y);c.rotate(a);c.scale(1,k);
        c.beginPath();c.arc(0,0,r,-h,h);c.arc(0,0,r*(.52+.45*v),h,-h,true);
        c.closePath();c.fillStyle=color+'50';c.fill();
        c.beginPath();c.arc(0,0,r,-h+v*h*.7,h);
        c.lineWidth=Math.max(1,10*(1-v));c.strokeStyle=color;c.stroke();
        c.lineWidth=2;c.strokeStyle='#ffffff';c.stroke();break;
      }
      case 'thrust':{
        const end=shift(e,a,e.reach+8);seg(c,e,end,22,'#ffbd626a');seg(c,e,end,5,WHITE);star(c,end.x,end.y,11,PHYS);break;
      }
      case 'beam':
        seg(c,e,e.to,37,'#ffc63655');seg(c,e,e.to,17,'#ffcf62');seg(c,e,e.to,8,WHITE);break;
      case 'spark':{
        const dx=e.to.x-x,dy=e.to.y-y,n=Math.max(2,Math.floor(Math.hypot(dx,dy)/23));
        let prev=e;
        for(let i=1;i<=n;i++){
          const u=i/n,w=i===n?0:Math.sin(i*457+Math.floor(v*5))*14;
          const next={x:x+dx*u+w,y:y+dy*u+w*.91};
          seg(c,prev,next,12,'#a761ed99');seg(c,prev,next,4,'#f4e5ff');prev=next;
        }break;
      }
    }
    c.restore();
  }
  function meter(c,x,y,w,h,value,max,color,shade,text){
    rect(c,x-2,y-2,w+4,h+4,INK);rect(c,x,y,w,h,'#242b3c');
    const len=Math.round(w*clamp(value/max,0,1));
    rect(c,x,y,len,h,shade);rect(c,x,y,len,h*.72,color);rect(c,x,y,len,2,'#ffffff64');
    if(h>=12){
      for(let i=1;i<10;i++)rect(c,x+w*i/10,y,1,h,'#09172f4d');
    }
    if(text)label(c,text,x+w/2,y+h/2+1,15,WHITE,'center',true,3);
  }
  function mini(c,r){
    const cells=r.map.filter(o=>o.seen),ox=1111,oy=55;
    const minX=Math.min(...cells.map(o=>o.x)),maxX=Math.max(...cells.map(o=>o.x));
    const minY=Math.min(...cells.map(o=>o.y)),maxY=Math.max(...cells.map(o=>o.y));
    const s=Math.min(24,160/(maxX-minX+1),92/(maxY-minY+1));
    const pt=o=>({x:Math.round(ox+s*(o.x-(maxX+minX)/2)),y:Math.round(oy+s*(o.y-(maxY+minY)/2))});
    for(const o of cells){
      for(const k of o.links)if(k>o.id&&r.map[k].seen)seg(c,pt(o),pt(r.map[k]),4,'#988d79');
    }
    for(const o of cells){
      const p=pt(o),here=o.id===r.index;
      const w=Math.round(s*.72),h=Math.round(w*.8);
      const col=here?WHITE:o.clear?'#64c9b5':ROOMS[o.type][2];
      rect(c,p.x-w/2-2,p.y-h/2-2,w+4,h+4,INK);rect(c,p.x-w/2,p.y-h/2,w,h,col);
      rect(c,p.x-w/2+2,p.y-h/2+2,w-4,h-4,here?'#ffb334':o.clear?'#2a6e69':'#25283e');
      if(here)diamond(c,p.x,p.y,3,WHITE);
      else if(o.type!=='fight'&&o.type!=='start')diamond(c,p.x,p.y,2,col);
    }
  }
  function hud(c,r,t,settings){
    const p=r.p,stats=r.stats;
    // 生命、法力、经验。
    box(c,17,15,292,79,'#101a2d','#8f785a',9);
    box(c,12,10,80,86,'#222d44','#d9aa63',10);
    sprite(c,'cast',r.hero,51,46,59);
    box(c,20,72,64,26,'#342735','#c79152',5);
    label(c,'Lv.'+r.lvl,52,86,17,GOLD,'center',true,2);
    const max=stats.maxHp;
    meter(c,101,25,197,21,p.hp,max,'#ea5152','#a72e47',p.hp+' / '+max);
    meter(c,101,52,197,17,p.mp,stats.maxMp,'#459fef','#2c58ae',Math.floor(p.mp)+' / '+stats.maxMp);
    meter(c,101,77,197,7,r.xp,r.need,'#ffd368','#cc8340');
    if(p.shield>0)label(c,'盾 '+p.shield,200,110,17,MAGIC);
    sprite(c,'items',22,337,39,29);label(c,r.coins,359,40,22,PHYS,'left',true);
    if(r.key){sprite(c,'items',23,337,77,31);label(c,'灯芯',357,77,17,GOLD,'left')}
    const boss=r.mobs.find(o=>o.boss);
    if(boss){
      label(c,MOBS[boss.id].name+(boss.phase?' · 狂怒':''),640,27,24,WHITE);
      box(c,411,44,458,30,'#331e28','#c3915b',7);
      meter(c,420,51,440,16,boss.hp,boss.max,'#eb514e','#aa1937',Math.ceil(Math.max(0,boss.hp))+' / '+boss.max);
    }else{
      const banner=c.createLinearGradient(467,0,813,0);
      banner.addColorStop(0,'#060c1900');banner.addColorStop(.25,'#060c19be');banner.addColorStop(.75,'#060c19be');banner.addColorStop(1,'#060c1900');
      rect(c,467,0,346,68,banner);
      label(c,'第'+['一','二','三'][r.floor]+'层  ·  '+r.level.name,640,23,22,WHITE);
      label(c,r.objective(),640,51,16,GOLD);
    }
    if(!settings.touch){
      mini(c,r);
      const list=[r.equip[0].id,r.equip[1].id,24,20];
      for(let i=0;i<4;i++){
        const x=20+i*81,y=648,cd=[p.cd[0],p.cd[1],p.dashCD,0][i],cost=[...stats.cd,stats.dash,1][i];
        const dim=(i===1&&p.mp<r.manaCost)||(i===3&&!r.pots);
        const border=[PHYS,MAGIC,'#b8c9ed','#f58079'][i];
        box(c,x,y,65,62,'#152134',dim?'#424858':border,7);
        if(dim)c.globalAlpha=.37;
        sprite(c,'items',list[i],x+32,y+29,43);
        c.globalAlpha=1;
        if(cd>0){
          const height=52*Math.min(1,cd/cost);rect(c,x+5,y+57-height,55,height,'#030614b0');
          if(i===2)label(c,cd.toFixed(1),x+32,y+28,18,WHITE,'center',true);
        }
        if(i===p.mode&&p.streak){
          for(let j=0;j<3;j++){
            rect(c,x+8+j*17,y+5,15,5,INK);
            rect(c,x+9+j*17,y+6,13,3,j<p.streak?border:'#435066');
          }
          if(r.charged===i)label(c,i?'免耗':'必暴',x+32,y-11,16,border);
        }
        if(i===3)label(c,r.pots,x+54,y+16,20,WHITE,'center',true);
        const str=['J','K','空格','Q'][i],w=i===2?43:25;
        box(c,x+65-w+4,y+40,w,25,'#101421','#716b63',4);
        label(c,str,x+69-w/2,y+53,15,WHITE,'center',i!==2,2);
      }
      const left=GEAR[r.equip[0].id].name,right=GEAR[r.equip[1].id].name;
      label(c,left,353,665,17,PHYS,'left');label(c,right+(r.charged===1?'  免耗':'  '+stats.cost+' 蓝'),353,691,16,MAGIC,'left');
      label(c,'经验 '+r.xp+' / '+r.need,916,682,16,'#dac593','right');
    }
    const near=r.nearby(),f=r.feature();
    if(near){
      const str=settings.touch?near.name:'E   '+near.name;
      const x=near.kind==='door'?clamp(p.x,179,1102):f.x;
      const y=near.kind==='door'?(p.y<213?p.y+74:p.y-107):Math.min(f.y-118,p.y-99);
      const w=str.length*19+35;
      box(c,x-w/2,y-20,w,40,'#0e1a2a','#dda558',7);
      label(c,str,x,y+1,18,WHITE);
    }
    if(r.waiting){
      const text=settings.touch?'左侧滑动移动，按住右侧技能攻击':'WASD 移动     左键 / J  物理     右键 / K  法术     空格 闪避';
      const w=settings.touch?425:599;
      box(c,640-w/2,561,w,48,'#10192b','#92734c',8);
      label(c,text,640,585,18,WHITE);
    }else if(r.hint){
      const str=r.hint.text,w=clamp(str.length*18+54,160,690);
      const y=r.cleared?(p.y>490?148:575):p.y<222?600:105;
      c.globalAlpha=clamp(r.hint.ttl*3,0,1);
      box(c,640-w/2,y-20,w,41,'#0b1726','#856a4d',6);
      label(c,str,640,y+1,18,r.hint.color);
      c.globalAlpha=1;
    }else if(r.cleared&&!near&&!settings.touch&&r.index===0&&r.floor===0&&r.roomTime<26){
      label(c,'走到发光的门前穿过房间   ·   M 查看地图',640,575,17,WHITE);
    }
    if(p.hit>0&&!settings.calm){
      c.globalAlpha=p.hit*1.4;c.strokeStyle='#ff4f4b';c.lineWidth=24;c.strokeRect(0,0,1280,720);c.globalAlpha=1;
    }
  }
  class Painter{
    constructor(canvas){
      this.c=canvas.getContext('2d',{alpha:false});
      this.shake=0;this.base=Object.create(null);
    }
    room(r){
      const name=restful[r.room.type]?.image||r.level.image;
      if(this.base[name])return this.base[name];
      const b=document.createElement('canvas');b.width=1280;b.height=720;
      const c=b.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      c.drawImage(images[name],0,0,1280,720);
      const v=c.createRadialGradient(640,374,125,640,374,680);
      v.addColorStop(0,'#00052200');v.addColorStop(.67,'#0307170d');v.addColorStop(1,'#02041461');
      c.fillStyle=v;c.fillRect(0,0,1280,720);
      this.base[name]=b;return b;
    }
    draw(r,time,opt){
      const c=this.c,t=opt.calm?0:time;
      c.save();
      if(this.shake>.2&&!opt.calm){
        c.translate(Math.round(Math.sin(t*263)*this.shake),Math.round(Math.cos(t*194)*this.shake));this.shake*=.81;
      }
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
      c.drawImage(this.room(r),0,0);
      paintLights(c,r,t,opt.calm);paintGates(c,r,t);paintSeals(c,r,t);
      const f=r.feature();if(f)paintFeature(c,f,r,t);
      for(const d of r.room.drops){
        const y=d.y+Math.cos(t*5+d.x)*3;
        glow(c,d.x,y,31,d.kind==='coin'?PHYS:d.kind==='hp'?HEAL:MAGIC,.38);
        sprite(c,'items',d.kind==='coin'?22:d.kind==='hp'?20:21,d.x,y,25);
      }
      paintAlerts(c,r,t);
      const sorted=[...r.blocks,...r.mobs,r.p].sort((a,b)=>a.y-b.y);
      for(const o of sorted){
        if(o===r.p)paintPlayer(c,r,t);
        else if(o.uid)paintMob(c,o,t);
        else paintBlock(c,o);
      }
      for(const b of r.shots)paintShot(c,b,t);
      for(const e of r.fx)paintEffect(c,e,opt);
      c.restore();hud(c,r,t,opt);
    }
  }
  function coverMotion(c,t,calm){
    c.clearRect(0,0,1360,765);
    glow(c,873,434,107,'#ff913a',.34+.07*Math.cos(t*6));
    if(calm)return;
    for(let i=0;i<94;i++){
      const px=(75+i*488.954+Math.sin(t*.66+i)*21)%1370;
      const py=765-(t*(8+(i%6)*5)+i*109.73)%779;
      const s=1+Math.floor(i%4*.88),color=i%9?'#ffad38':'#91fff5';
      c.globalAlpha=(.44+.4*Math.sin(i*893.7+t*(.6+i%3)))*(px>680?1:.65);
      glow(c,px,py,5+s*2,color,.62);rect(c,px,py,s,s*1.4,color);
      if(i%13===0)star(c,px,py,3,color);
    }
    c.globalAlpha=1;
  }
  Object.assign(LD,{Painter,coverMotion});
})();
