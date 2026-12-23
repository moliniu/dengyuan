/* 从目录版生成一个可双击的 HTML。脚本和图片保持原样，音乐使用原始 WAV。 */
import {readFileSync,readdirSync,writeFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(resolve(root,path),'utf8');
const base64=name=>readFileSync(resolve(root,'assets',name)).toString('base64');
const unpack=function(){
  const files=Object.create(null);
  // 分块解码，避免所有图片生成两份巨大的字符串。
  function add(name,data){
    const chunks=[];
    for(let j=0;j<data.length;j+=262144){
      const raw=atob(data.slice(j,j+262144));
      const chunk=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)chunk[i]=raw.charCodeAt(i);
      chunks.push(chunk);
    }
    const type=name.endsWith('.png')?'image/png':'audio/wav';
    files[name]=URL.createObjectURL(new Blob(chunks,{type}));
  }
  LD.asset=name=>{
    if(!files[name])throw Error('缺少游戏资源 '+name);
    return files[name];
  };
  /* EMBED */
  const icon=document.createElement('link');icon.rel='icon';
  icon.href=LD.asset('title.png');document.head.append(icon);
};
const files=readdirSync(resolve(root,'assets')).filter(n=>n.endsWith('.png')&&n!=='cover.png'||['music.wav','boss.wav'].includes(n)).sort();
const payload=files.map(n=>'add('+JSON.stringify(n)+',"'+base64(n)+'");').join('\n');
const assets='('+unpack.toString().replace('/* EMBED */',()=>payload)+')();';
const script=js=>'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
let html=read('index.html')
  .replace(/^ +<link rel="(?:icon|preload)"[^>]+>\r?\n/gm,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
  .replace('src="assets/cover.png"',()=>'src="data:image/png;base64,'+base64('cover.png')+'"')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>script(read(path))+(path==='src/data.js'?script(assets):''));
assert.ok(!html.includes('/* EMBED */')&&html.includes('add("title.png"'));
assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"|src="assets\//i);
const out=resolve(root,'灯渊.html');
writeFileSync(out,html,'utf8');
console.log(out,(statSync(out).size/1048576).toFixed(1),'MiB',files.length+1,'media files and inline effects');
