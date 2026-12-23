/* 音乐和音效均为 Sound 素材。短效果从本地内嵌片段解码，file:// 直接可用。 */
(() => {
  'use strict';
  const effects={
    swing:['swing',.55],hit:['hit',.32],hurt:['hurt',.48],dash:['dash',.55],coin:['coin',.35],
    roar:['roar',.72],break:['break',.36],pick:['pick',.48],rise:['rise',.49],clang:['clang',.27],
    magic:['magic',.35],boom:['boom',.38],bow:['dash',.39,1.25],ice:['clang',.33,1.2],
    zap:['magic',.37,1.32],chest:['break',.36,1.35],clear:['pick',.58],tap:['coin',.23,1.22]
  };
  class Sound {
    constructor(settings){
      this.settings=settings;this.buffers={};this.recent={};this.unlocked=false;
      this.tracks={};
      for(const name of ['music','boss']){
        const song=this.tracks[name]=new Audio();
        song.preload='none';song.loop=true;song.src=LD.asset(name+'.wav');
      }
      this.current='music';this.dim=false;
    }
    unlock(){
      if(!this.unlocked){
        this.unlocked=true;
        try{
          const ctx=this.ctx=new AudioContext();
          this.master=ctx.createGain();this.master.connect(ctx.destination);
          for(const [name,b64] of Object.entries(LD.clips||{})){
            const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
            ctx.decodeAudioData(bytes.buffer).then(b=>this.buffers[name]=b).catch(()=>{});
          }
        }catch{this.ctx=null}
      }
      if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});
      this.refresh();
    }
    refresh(){
      const opt=this.settings,quiet=opt.mute||document.hidden;
      if(this.master)this.master.gain.value=quiet?0:opt.sfx/100;
      for(const [name,track] of Object.entries(this.tracks)){
        track.volume=quiet?0:opt.music/100*(this.dim?.24:.47);
        if(quiet||name!==this.current||!opt.music)track.pause();
        else if(track.paused&&this.unlocked)track.play().catch(()=>{});
      }
    }
    theme(boss,dim=false){
      const next=boss?'boss':'music';
      if(this.current!==next&&boss)this.tracks.boss.currentTime=0;
      this.dim=dim;this.current=next;this.refresh();
    }
    play(name){
      const ctx=this.ctx;
      if(!ctx||!this.settings.sfx||this.settings.mute||!effects[name])return;
      const [key,gain,speed=1]=effects[name];if(!this.buffers[key])return;
      const t=ctx.currentTime,limit=key==='boom'?.22:key==='hit'?.09:.07;
      if((this.recent[key]??-1)+limit>t)return;
      this.recent[key]=t;
      const source=ctx.createBufferSource(),level=ctx.createGain();
      source.buffer=this.buffers[key];source.playbackRate.value=speed;level.gain.value=gain;
      source.connect(level);level.connect(this.master);source.start();
    }
  }
  LD.Sound=Sound;
})();
