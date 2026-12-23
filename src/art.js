/* 原始图集以源像素裁切。画布绘制和菜单图标共用同一张坐标表。 */
(() => {
  'use strict';
  const images={};
  const atlases={
    cast:[
      [6,12,349,351],[384,0,353,362],[737,24,334,339],[1086,9,362,356],
      [22,381,308,308],[337,414,402,239],[740,371,334,333],[1076,372,372,332],
      [8,707,345,356],[353,719,381,350],[735,717,360,343],[1097,708,351,371]
    ],
    rage:[
      [30,3,480,479],[545,29,446,458],[1033,0,491,485],
      [0,505,508,514],[509,511,513,510],[1023,491,512,532]
    ],
    attack:[
      [19,51,406,351],[446,99,443,303],[912,0,385,420],[1335,19,439,404],
      [20,437,398,434],[452,444,412,424],[879,499,454,350],[1336,456,438,406]
    ],
    stride:[
      [9,2,345,339],[367,2,342,339],[725,1,342,341],[1090,5,351,339],
      [9,357,354,350],[384,357,339,350],[725,357,350,351],[1077,357,370,351],
      [8,727,347,339],[382,727,313,339],[722,727,336,339],[1079,727,363,339]
    ],
    props:[
      [0,0,364,404],[359,21,367,376],[720,7,366,400],
      [20,465,319,271],[390,424,303,312],[732,422,349,332],
      [16,761,325,317],[362,761,350,317],[721,773,361,296],
      [27,1123,292,314],[397,1105,283,335],[765,1092,284,348]
    ],
    seals:[
      [49,41,435,435],[550,39,435,435],[1052,40,435,435],
      [49,553,435,435],[550,551,435,435],[1052,552,435,435]
    ],
    boons:[
      [41,53,252,250],[345,43,248,258],[628,26,293,284],[945,44,292,264],
      [16,335,289,267],[323,333,285,274],[618,347,311,244],[944,327,301,280],
      [9,635,286,261],[303,647,312,244],[618,626,310,261],[952,619,268,288],
      [11,920,300,295],[322,914,293,299],[620,938,303,253],[925,910,326,332]
    ],
    items:[
      [15,7,220,240],[263,23,229,219],[509,1,239,247],[767,4,240,239],[1011,5,243,245],
      [7,260,239,233],[252,249,246,253],[529,251,209,249],[756,246,234,249],[998,249,256,249],
      [0,501,251,245],[258,503,251,237],[510,508,233,234],[761,508,237,240],[1007,503,244,247],
      [9,752,232,236],[307,750,161,239],[503,768,237,211],[756,748,244,247],[1009,746,245,250],
      [19,1000,211,251],[269,1001,208,247],[501,1016,239,219],[761,995,229,259],[1000,1002,254,240]
    ]
  };
  function loadArt(){
    return Promise.all(['cast','stride','attack','rage','items','boons','seals','props','moss','frost','kiln','market','spring','vault','title'].map(name=>new Promise((ok,fail)=>{
      const img=images[name]=new Image();
      img.onload=ok;img.onerror=()=>fail(new Error('无法加载 assets/'+name+'.png'));
      img.src=LD.asset(name+'.png');
    })));
  }
  // 几个相邻轮廓在原图集上不是直线，额外裁掉旁边的武器尖角。
  const masks={
    cast8:[[0,0],[376,0],[376,119],[341,187],[337,355],[0,355]],
    cast9:[[59,0],[381,0],[381,350],[0,350],[0,170],[43,112]],
    props0:[[0,0],[364,0],[348,150],[364,245],[364,404],[0,404]],
    props1:[[0,0],[367,0],[367,215],[345,275],[345,376],[26,376],[19,224],[0,170]],
    props2:[[16,0],[366,0],[366,400],[0,400],[0,241],[32,143]]
  };
  function sprite(c,sheet,id,x,y,size,face=1,rot=0,scaleY=1){
    const img=images[sheet],rect=atlases[sheet][id];
    if(!img?.naturalWidth||!rect)return;
    const [sx,sy,sw,sh]=rect,scale=size/Math.max(sw,sh),w=Math.round(sw*scale),h=Math.round(sh*scale*scaleY);
    c.save();c.translate(Math.round(x),Math.round(y));
    if(rot)c.rotate(rot);
    if(face<0)c.scale(-1,1);
    const mask=masks[sheet+id];
    if(mask){
      c.beginPath();for(const [u,v] of mask)c.lineTo((u/sw-.5)*w,(v/sh-.5)*h);
      c.closePath();c.clip();
    }
    c.drawImage(img,sx,sy,sw,sh,-Math.round(w/2),-Math.round(h/2),w,h);c.restore();
  }
  const art=(sheet,id,size=48,cls='')=>'<canvas width="'+size+'" height="'+size+'" class="art '+cls+'" data-sheet="'+sheet+'" data-icon="'+id+'" aria-hidden="true"></canvas>';
  const icon=(id,size=48,cls='')=>art('items',id,size,cls);
  function fillArt(root=document){
    for(const canvas of root.querySelectorAll('[data-sheet]')){
      const c=canvas.getContext('2d'),s=canvas.width;
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      c.clearRect(0,0,s,s);sprite(c,canvas.dataset.sheet,+canvas.dataset.icon,s/2,s/2,s);
    }
  }
  const symbols={
    play:'M6 3v18l15-9z',back:'M10 4L2 12l8 8v-5h12V9H10z',
    close:'M4 1 12 9 20 1 23 4 15 12 23 20 20 23 12 15 4 23 1 20 9 12 1 4z',
    pause:'M4 3h6v18H4zM14 3h6v18h-6z',
    full:'M2 2h8v3H5v5H2zM14 2h8v8h-3V5h-5zM19 14h3v8h-8v-3h5zM2 14h3v5h5v3H2z',
    small:'M2 7h5V2h3v8H2zM14 2h3v5h5v3h-8zM14 14h8v3h-5v5h-3zM2 14h8v8H7v-5H2z',
    speaker:'M1 9h5l6-6v18l-6-6H1zM14 8h2v2h1v4h-1v2h-2zM17 4h2v2h2v3h1v6h-1v3h-2v2h-2v-3h1v-2h1V9h-1V7h-1z',
    mute:'M1 9h5l6-6v18l-6-6H1zM15 7l3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3-3-3z',
    bag:'M8 2h8v3h4v3h2v13h-2v1H4v-1H2V8h2V5h4zm2 2v2h4V4zm-4 7v2h5v3h2v-3h5v-2z',
    check:'M1 12l3-3 5 5L20 3l3 3L9 20z',
    arrow:'M5 2h5l10 10-10 10H5l10-10z',
    map:'M1 5l7-3 8 3 7-3v17l-7 3-8-3-7 3zm6 0L4 7v11l3-1zm3 0v12l5 2V7zm8 2v12l3-2V6z',
    book:'M1 3h7l4 2 4-2h7v17h-7l-4 2-4-2H1zm3 3v11h4l3 1V8L8 6zm10 2v10l3-1h3V6h-3z',
    plus:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
    star:'M10 0h4v5h2v3h3v2h5v4h-5v2h-3v3h-2v5h-4v-5H8v-3H5v-2H0v-4h5V8h3V5h2z',
    help:'M5 2h14v2h2v7h-2v2h-4v2h-5v-4h2V9h4V6H8v3H3V4h2zm5 16h5v4h-5z'
  };
  const svg=(name,w=22)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="'+symbols[name]+'"/></svg>';
  Object.assign(LD,{images,sprite,art,icon,fillArt,loadArt,svg});
})();
