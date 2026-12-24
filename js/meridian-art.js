/* One harbour, seen from street level or the windows of three offices.
   Cache architecture and the sky. All motion uses the shared game clock. */
window.MeridianArt=(function(){
  'use strict';
  const ink='#0a1129',navy='#182747',slate='#344977',metal='#7187ab',white='#fff5dc',
    gold='#ffcd68',aqua='#6cf4e0',rose='#ff817c',ice='#95dfff',iris='#ae93ff';
  const themes=[
    ['#1a579c','#5caedd','#ffd495','#fffbe1','#5475a0'],
    ['#261f5d','#a05091','#ff9f74','#ffecae','#673e78'],
    ['#060f30','#2b3679','#b06597','#caefff','#272853'],
    ['#0e1c3f','#365378','#9bb3bf','#ccdeee','#2d4861']
  ];
  function paint(g){
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
    const dot=(c,x,y)=>r(c,x,y,1,1);
    function disc(c,x,y,d){
      for(let j=-d;j<=d;j++){const w=Math.floor(Math.sqrt(d*d-j*j));r(c,x-w,y+j,w*2+1,1);}
    }
    function glow(c,x,y,d){
      const z=g.createRadialGradient(x,y,0,x,y,d);
      z.addColorStop(0,c+'99');z.addColorStop(1,c+'00');r(z,x-d,y-d,d*2,d*2);
    }
    return {r,dot,disc,glow};
  }
  function view(game,i){
    const s=game.cross,a=s.active?.i===i?s.active:null,ops=game.harbour.ops;
    const row=Crosscurrent.recent(s).find(h=>h.i===i);
    const weather=a?3:ops.theme==='night'?2:ops.theme==='dusk'?1:
      [1,2,0,1,0][(ops.turn+Crosscurrent.recent(s).length)%5];
    return {i,weather,storm:!!a,held:!!a&&!Crosscurrent.initial(a)[2],done:!!row};
  }
  function backdrop(v){
    const cv=document.createElement('canvas');cv.width=240;cv.height=128;
    const g=cv.getContext('2d'),{r,dot,disc,glow}=paint(g);
    const [sky,mid,edge,sun,far]=themes[v.weather],rng=new Eng.World(320+v.i);
    const grad=g.createLinearGradient(0,0,0,69);
    grad.addColorStop(0,sky);grad.addColorStop(.6,mid);grad.addColorStop(1,edge);r(grad,0,0,240,128);
    for(let j=0;j<(v.weather===2?78:20);j++)dot(white,rng.int(0,239),rng.int(0,36));
    const sx=[66,175,82,160][v.i],sy=v.weather===1?36:22;
    glow(sun,sx,sy,40);disc(sun,sx,sy,13);
    if(v.weather===2)disc('#222f69',sx-5,sy-3,11);
    for(let j=0;j<26;j++){
      const x=rng.int(-30,236),y=rng.int(16,48);
      r('#ffe3e459',x,y,rng.int(15,37),1);r('#ffe3e433',x+6,y-2,13,2);
    }
    if(v.storm)for(let j=0;j<30;j++){
      const x=rng.int(-20,245),y=rng.int(-4,10);
      disc('#213755',x,y,rng.int(8,18));r('#456482',x-14,y+13,24,1);
    }
    if(v.i===1)for(const [x,y,d] of [[20,24,70],[76,36,66],[138,14,90],[214,28,70]]){
      for(let j=-d;j<=d;j++){
        const top=y+Math.floor(Math.abs(j)*.86+Math.sin(j*.3)*2);
        r(j<0?far:slate,x+j,top,1,Math.max(1,95-top));
        if(top<y+21)r(j<0?white:ice,x+j,top,1,Math.max(1,9-Math.abs(j)%7));
      }
    }
    for(let j=0;j<43;j++){
      const x=j*6-7,y=rng.int(40,64);
      r(far,x,y,8,90-y);r('#ffc09c78',x,y,1,41);
      if(j%3===0)r(far,x+2,y-5,4,6);
      for(let k=0;k<6;k++)r(rng.int(0,2)?'#ffc88799':metal,x+3,y+3+4*k,2,1);
    }
    // Suspension bridge, steel trusses and a double row of cable lights.
    for(const x of [18,122,226]){
      r(ink,x,26,5,55);r(slate,x+1,28,2,50);r(rose,x+1,24,2,2);
      for(let j=0;j<104;j++){
        const y=28+Math.round(25*Math.sin(Math.PI*j/104));
        r(navy,x+j,y,1,2);
        if(!(j%7)){r(slate,x+j,y,1,58-y);dot(gold,x+j,y);}
      }
    }
    r(navy,0,58,240,5);r(gold,0,58,240,1);
    for(let j=0;j<20;j++)r(slate,12*j,64,7,2);
    function block(x,y,w,c){
      r(ink,x,y,w,86-y);r(c,x+1,y+2,w-2,82-y);r(navy,x+w-6,y+1,5,84-y);
      r(ink,x-2,y,w+4,2);r(metal,x,y,w-1,1);
      for(let u=x+3;u<x+w-7;u+=5)for(let z=y+5;z<82;z+=6){
        r(ink,u,z,3,4);r(rng.int(0,2)?(v.weather===0?ice:gold):slate,u,z,2,3);
      }
    }
    function tree(x,y){
      r(ink,x-1,y-9,3,10);
      for(let k=0;k<3;k++){
        disc('#0c3546',x,y-7-4*k,6-k);disc('#176065',x-1,y-8-4*k,4-k);
        r('#45ac85',x-3,y-10-4*k,3,1);
      }
    }
    if(v.i===0){
      block(1,48,43,'#376795');block(7,37,30,'#466593');
      block(169,57,46,slate);
      for(let j=0;j<6;j++)r(j%2?'#db515a':white,215+j,75-8*j,18-2*j,8);
      r(ink,217,27,14,3);r(gold,220,20,8,7);r(ink,218,18,13,3);r(ink,222,14,5,4);
      glow(gold,224,23,13);
    }else if(v.i===1){
      block(74,54,92,'#676293');
      for(let j=0;j<12;j++)r(j%2?'#bca5b4':'#f6cdab',67+j*4,52-2*j,106-j*8,2);
      for(let j=0;j<7;j++){r(metal,78+13*j,56,8,28);r(white,78+13*j,56,3,28);}
      r(gold,115,41,10,6);r(ink,111,81,17,5);
      [5,21,37,44,58,178,186,204,215,235].forEach(x=>tree(x,84));
    }else if(v.i===2){
      for(const x of [25,177,199]){
        r(ink,x,29,12,55);r('#ba5358',x+1,30,8,48);
        for(let k=0;k<3;k++)r('#ffd5a0',x+1,35+8*k,8,3);
        r(ink,x-1,28,14,3);
      }
      for(let j=0;j<5;j++){
        const x=6+j*47;block(x,64,46,'#8e4552');
        for(let u=0;u<43;u++)r(navy,x+u,63-Math.floor(u/3),1,2+Math.floor(u/3));
        r(gold,x+8,74,28,2);
      }
    }else{
      [0,37,84,176,208].forEach((x,j)=>block(x,[35,20,44,31,52][j],32,j%2?'#67468e':slate));
      for(let j=0;j<44;j++){
        const w=Math.floor(j/4);r(ink,137-w,14+j,2,1);r(ink,138+w,14+j,2,1);
        if(j%6===0)r(iris,137-w,14+j,2*w+2,1);
      }
      r(ink,137,7,3,55);r(rose,137,7,3,3);glow(rose,138,8,10);
      block(110,54,58,'#644776');
    }
    r(ink,0,84,240,44);r(metal,0,84,240,2);
    return cv;
  }
  function street(g,v,t){
    const {r,dot,disc,glow}=paint(g),tick=Math.floor(t/72);
    const tone=[gold,aqua,rose,iris][v.i];
    if(v.i===2)for(const x of [25,177,199])for(let j=0;j<3;j++){
      const d=(tick+j*10)%31;disc('#c3cce04a',x+6+d/2,26-d,2+Math.floor(d/6));
    }
    if(v.i===3&&!v.held)for(let j=0;j<3;j++){
      const d=(tick+j*10)%30;
      for(let k=-4;k<=4;k++)for(const dir of [-1,1])dot(iris,138+dir*(d-Math.abs(k)),8+k*2);
    }
    if(v.i===0){
      r('#164267',0,87,240,41);
      for(let j=0;j<122;j++){
        const x=(j*89+tick%10)%240,y=87+j*29%41;
        r(Math.abs(x-65)<10?'#edab87':'#387698',x,y,2+j%8,1);
      }
      const x=v.held?88:(tick+91)%344-64,y=76+Math.round(Math.sin(t/510));
      r(ink,x,y+6,70,10);r(white,x+1,y+5,69,7);r(rose,x+2,y+10,66,3);
      r(ink,x+5,y-5,53,11);r(white,x+6,y-4,51,9);
      r(ink,x+21,y-12,23,8);r(white,x+22,y-11,21,7);r(navy,x+24,y-9,17,3);
      r(ink,x+11,y-14,6,10);r(rose,x+11,y-12,6,4);
      for(let j=0;j<8;j++)r('#28527a',x+9+6*j,y-2,4,5);
      r(ice,x-4,y+16,68,1);if(!v.held)r(white,x-12,y+18,28,1);
    }else{
      r(slate,0,88,240,14);
      for(let j=0;j<14;j++)r(white,j*18,96,9,1);
      const x=v.held?112:((tick*2+117)%300)-42;
      r(ink,x,81,39,13);r(tone,x+1,82,37,9);
      for(let j=0;j<6;j++)r(navy,x+3+6*j,83,4,5);
      for(const u of [6,30]){disc(ink,x+u,93,3);dot(metal,x+u,93);}
      if(v.i===2)for(let j=0;j<9;j++)r('#c88356',((v.held?0:tick)+j*28)%253-12,96,10,6);
    }
    if(v.storm)for(let j=0;j<83;j++){
      const y=(tick*4+j*67)%107;r('#c8eafa8f',(275+j*37-y*.25)%240,y,1,3);
    }
    else for(let j=0;j<3;j++){
      const x=(tick+j*10+63)%284-20,y=17+j*4;
      dot(white,x,y);dot(white,x-1,y-1);dot(white,x+1,y-1);
    }
    if(!v.held)glow(tone,185,68,13);
  }
  function person(g,x,y,colour,t){
    const {r}=paint(g),step=Math.round(Math.sin(t/165));
    r(ink,x-3,y-16,7,7);r('#ebac87',x-2,y-14,5,4);r(colour,x-3,y-10,7,7);
    r(ink,x-3+step,y-3,3,4);r(ink,x+1-step,y-3,3,4);
  }
  function animate(cv,v,draw){
    const g=cv.getContext('2d'),bg=backdrop(v);
    g.imageSmoothingEnabled=false;
    let last=-1;
    return (_,t)=>{
      const tick=Math.floor(t/72);if(tick===last)return;last=tick;
      g.drawImage(bg,0,0);street(g,v,t);draw(g,t,tick);
    };
  }
  function site(cv,game,i){
    const v=view(game,i);
    return animate(cv,v,(g,t,tick)=>{
      const {r,glow}=paint(g);
      r(ink,0,102,240,42);r(slate,0,105,240,39);r(gold,0,106,240,1);
      for(let j=0;j<21;j++)r(navy,j*12,109,1,35);
      for(const y of [115,127,141])r(navy,0,y,240,1);
      const sign=v.held?['06:10','OLD','HOLD','REPEAT'][i]:['06:40','TODAY','SORT','LIVE'][i];
      r(ink,20,79,5,29);r(ink,69,79,5,29);r(ink,6,63,82,25);
      r(v.held?rose:aqua,8,65,78,2);
      Px.text(g,sign,47,72,v.held?gold:aqua,'c');
      for(let k=0;k<(v.held?7:3);k++)person(g,v.held?13+10*k:(tick+40*k)%105,114+k%2*4,[rose,ice,iris,gold][k%4],t+k*106);
      r(ink,92,134,75,4);g.save();g.translate(101,88);
      OperatorArt.sprite(g,game.operator.look,game.operator.level,t,true,v.done?'cheer':'inspect');g.restore();
      const crew=game.highrise.team;
      if(crew.length){
        const member=Highrise.crew[crew[i%crew.length]];
        g.save();g.translate(185,84);OperatorArt.sprite(g,member.look,0,t+510,false,'assist');g.restore();
      }
      r(ink,172,119,58,16);r(metal,174,121,54,9);
      for(let j=0;j<4;j++)r(v.held?rose:aqua,179+11*j,124,7,2);
      glow(v.held?rose:aqua,202,125,12);
    });
  }
  function office(cv,game,done){
    const s=game.cross,level=game.harbour.ops.office,v=view(game,s.area),shop=game.shop;
    const colours=['#7c4c43','#235666','#463667'],trim=[gold,aqua,iris][level];
    const crew=game.highrise.team.map(n=>Highrise.crew[n].look);
    return animate(cv,v,(g,t,tick)=>{
      const {r,dot,glow}=paint(g),side=[47,24,4][level],top=[21,12,5][level],floor=[83,89,96][level];
      r(colours[level],0,0,240,top);r(colours[level],0,0,side,floor);r(colours[level],240-side,0,side,floor);
      for(const x of [side,236-side,80,156]){
        r(ink,x,top,4,floor-top);r(metal,x+1,top,1,floor-top);
      }
      r(ink,0,top,240,3);r(trim,0,top+2,240,1);
      if(level===1)for(let j=0;j<15;j++)r('#31516d',0,5*j,21,1);
      if(level===2)for(let j=0;j<9;j++)r('#c8eafa42',30+19*j,12,1,53);
      r(ink,39,3,162,11);
      done.forEach((lit,j)=>r(lit?trim:'#32455f',43+6*j,6,4,5));
      r(ink,0,floor-3,240,147-floor);r(trim,0,floor-2,240,1);
      r(colours[level],0,floor+3,240,141-floor);
      for(let y=floor+5;y<144;y+=9)r('#0c143442',0,y,240,2);
      if(shop.rug||level){r(ink,60,121,120,20);r(level?slate:'#8d3b55',62,123,116,16);r(trim,65,135,110,2);}
      if(shop.neon||level===2){
        r(ink,2,19,49,17);glow(trim,25,26,22);Px.text(g,'HEXWARD',27,24,white,'c');
      }
      if(shop.wall||level){
        r(ink,188,19,48,27);r(navy,190,21,44,23);
        for(let j=0;j<10;j++){const h=8+Math.floor(6*Math.sin(t/650+j));r(j%2?trim:ice,192+j*4,42-h,3,h);}
      }
      if(shop.books)for(let j=0;j<2;j++)Px.sprite(g,'books',4+j*16,41);
      if(shop.plant||level)Px.sprite(g,'plant',50,69);
      if(shop.coffee)Px.sprite(g,'cafe',199,72);
      if(shop.arcade){r(ink,215,49,22,39);r(iris,216,50,20,36);Px.sprite(g,'tv',218,52);r(ink,219,73,14,4);}
      if(shop.rack||level===2)for(let j=0;j<3;j++)Px.sprite(g,'server',3,59+j*15);
      if(shop.cluster)Px.sprite(g,'db',22,58);
      function desk(x,y,face,k){
        if(face){
          g.save();g.translate(x-21,y-38);OperatorArt.sprite(g,face,0,t+451*k,false,'assist');g.restore();
        }
        r(ink,x-22,y,45,17);r(slate,x-20,y+3,41,11);r(trim,x-21,y+1,43,2);
        r(ink,x-17,y-10,29,11);r(navy,x-16,y-9,27,8);
        for(let j=0;j<3;j++)r(j===1?gold:trim,x-14,y-8+j*3,6+(tick+j*5)%17,1);
      }
      const places=[[52,92],[184,95],[213,118]];
      places.forEach(([x,y],k)=>{if(crew[k]||k<level)desk(x,y,crew[k],k);});
      for(let j=0;j<(shop.staff||0);j++){
        const x=6+j*19;Px.sprite(g,'user',x,111+(tick+j)%2);r(ink,x-2,126,20,9);r(trim,x,128,13,1);
      }
      r(ink,91,133,65,4);
      g.save();g.translate(98,87);OperatorArt.sprite(g,game.operator.look,game.operator.level,t,true,v.storm?'inspect':crew.length?'assist':'');g.restore();
      if(shop.cat){
        r(ink,164,130,17,8);r(ink,175,125,8,9);r(ink,177,123,2,4);r(ink,182,123,2,5);
        r(ink,162,127+tick%3,3,8);dot(gold,177,128);dot(gold,181,128);
      }
      if(shop.fast){r(trim,86,117,5,12);r(ink,87,119,3,5);}
    });
  }
  return {site,office,view,person,backdrop,street,paint};
})();
