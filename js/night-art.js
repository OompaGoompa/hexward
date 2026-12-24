/* Nightfall · the recovery tower looks out across five waterfront sites.
   The sky and buildings are cached. Only the clock drives motion. */
window.NightArt = function(cv,rows,h,operator){
  'use strict';
  const back=document.createElement('canvas'),rng=new Eng.World(1505);
  back.width=240;back.height=136;
  let g=back.getContext('2d');
  const ink='#080f28',navy='#172346',teal='#52ffe3',plum='#403567',coral='#ff836d',
    violet='#8f7cf8',pink='#ff81b6',gold='#ffd489',white='#fff3db',blue='#65bcff';
  const rect=(c,x,y,w,l)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,l);};
  const dot=(c,x,y)=>rect(c,x,y,1,1);
  function light(c,x,y,d){
    const grad=g.createRadialGradient(x,y,0,x,y,d);
    grad.addColorStop(0,c+'aa');grad.addColorStop(1,c+'00');rect(grad,x-d,y-d,d*2,d*2);
  }
  const complete=rows.every(a=>a.at),day=h%24===12;
  const sky=g.createLinearGradient(0,0,0,70);
  (complete?['#42468e','#dd77a2','#ffb479','#ffedb3']:day?
    ['#225694','#69ade4','#9fe6ff','#ffc7aa']:['#101238','#352979','#954aaa','#ff827b']).forEach((c,i)=>sky.addColorStop(i/3,c));
  rect(sky,0,0,240,80);
  for(let j=0;j<74;j++){
    const u=rng.int(0,239),v=rng.int(0,35);
    dot(white,u,v);
    if(j%14===0){rect('#fee6ff8c',u-1,v,3,1);rect('#fee6ff8c',u,v-1,1,3);}
  }
  const sun=day||complete?gold:'#aebaff';
  light(sun,169,24,32);
  for(let i=-13;i<=13;i++){
    const dx=Math.floor(Math.sqrt(170-i*i));
    rect(white,169-dx,24+i,dx*2+1,1);
  }
  if(!day&&!complete)for(const [x,y,w] of [[163,21,4],[161,23,4],[176,26,3],[172,30,6],[164,15,3]])rect('#e6cfde',x,y,w,2);
  for(let j=0;j<26;j++){
    const x=rng.int(-20,235),y=rng.int(28,47);
    rect('#ffd2ef66',x,y,rng.int(9,33),1);rect('#ffd2ef44',x+6,y-2,rng.int(4,13),2);
  }
  for(let j=0;j<46;j++){
    const x=j*6,y=rng.int(42,65);
    rect(plum,x,y,6,78-y);rect('#ffa2a3',x,y,1,78-y);
    for(let v=y+3;v<68;v+=3)rect('#f594b3',x+2,v,2,1);
  }
  const symbols=[['00100','01110','11011','01110','00100','00110','00100'],
    ['00000','00100','00100','11111','00100','00100','00000'],
    ['00100','00100','01110','10001','11111','01110','10001'],
    ['00001','01010','00100','11111','11111','01110','00000'],
    ['00100','01110','11111','00000','10101','10101','11111']];
  const tones=[teal,pink,blue,gold,'#c69aff'];
  rows.forEach(({at,phase},i)=>{
    const x=25+i*47,y=[32,46,39,50,31][i],c=at?tones[i]:phase?gold:coral;
    rect(ink,x-17,y+8,34,72-y);rect(navy,x-16,y+9,31,70-y);
    rect(ink,x-13,y,26,79-y);rect('#283668',x-12,y+1,24,76-y);
    rect(navy,x+5,y+1,7,76-y);rect(ink,x-6,y-4,12,5);rect(ink,x-1,y-12,2,9);
    rect(c,x-1,y-12,2,2);rect(c,x-11,y+1,22,1);
    for(let v=y+5;v<74;v+=5)for(let j=0;j<5;j++){
      rect(at&&rng.int(0,4)?(j%2?tones[i]:white):'#10183a',x-10+4*j,v,2,3);
    }
    if(at)light(tones[i],x,y+8,23);
    rect(ink,x-7,y+2,14,18);
    symbols[i].forEach((line,k)=>[...line].forEach((b,m)=>{if(b==='1')rect(c,x-5+2*m,y+4+2*k,2,2);}));
    rect(ink,x-18,75,37,5);rect(c,x-14,76,28,1);
  });
  rect('#172455',0,80,240,21);
  for(let j=0;j<175;j++)rect('#435683',rng.int(0,237),rng.int(80,99),rng.int(1,6),1);
  g=cv.getContext('2d');
  let prev=-1;
  return (_,t)=>{
    const tick=Math.floor(t/75);if(tick===prev)return;prev=tick;
    g.drawImage(back,0,0);
    rows.forEach((a,i)=>{
      const c=a.at?tones[i]:a.phase?gold:coral;
      for(let k=0;k<7;k++)rect(c+'a8',20+i*47+Math.sin(t/620+k)*6,80+k*2,11-k,1);
    });
    // Twin navigation lights and a moving island ferry.
    const u=(Math.floor(t/96)+13)%292-36;
    rect(ink,u,88,34,4);rect(white,u+4,84,23,4);rect(coral,u+1,89,33,1);
    rect(ink,u+10,81,12,3);rect(gold,u+12,82,8,1);rect(ink,u+12,78,1,3);
    for(let j=0;j<5;j++)rect(navy,u+6+j*4,85,2,2);
    rect(white,u-4,92,31,1);rect(blue,u-12,94,26,1);
    const p=(Math.floor(t/49)+68)%320-40;
    rect(ink,p,18,12,3);rect(ink,p+2,15,2,4);rect(ink,p+4,21,5,1);
    rect(white,p+8,18,3,1);rect(coral,p,16,2,1);
    for(let j=0;j<9;j++)rect('#eac3ff6a',p-4*j-4,19,3,1);
    // Tower frame, amber desk lighting and a rotating radar sweep.
    rect(ink,0,0,240,4);rect(plum,0,4,240,2);
    for(let j=0;j<18;j++)rect(j%3?navy:blue,5+j*14,2,6,1);
    for(const x of [0,47,94,141,188,235]){
      rect(ink,x,0,5,102);rect('#304073',x+1,4,1,95);rect('#4e528e',x,7,3,2);
    }
    rect(ink,0,97,240,39);rect(plum,0,99,240,2);rect(navy,0,115,240,21);
    for(let j=-5;j<=5;j++)for(let k=0;k<20;k++)rect(ink,120+j*(22+k*.5),116+k,2,1);
    rect('#494170',0,126,240,1);rect(ink,92,129,58,4);
    for(const x of [4,159]){
      rect(ink,x,89,77,39);rect('#354677',x+2,91,73,24);rect('#0a1b38',x+4,93,69,20);
      rect(plum,x+2,116,73,2);rect(ink,x,119,77,3);rect(violet,x+5,119,67,1);
      for(let j=0;j<11;j++)rect(j%2?navy:'#405076',x+6+6*j,123,4,2);
    }
    for(let j=0;j<72;j++){
      const a=j*Math.PI/36;
      dot('#2e967f',24+9*Math.cos(a),103+9*Math.sin(a));
      dot('#2e967f',24+5*Math.cos(a),103+5*Math.sin(a));
    }
    for(let j=0;j<11;j++)dot(teal,24+j*Math.cos(t/810),103+j*Math.sin(t/810));
    for(let j=0;j<5;j++){
      const c=rows[j].at?teal:rows[j].phase?gold:coral;
      rect(c,41,95+j*4,4,2);rect(c,48,95+j*4,12+(j*7)%12,1);
      rect(c,167+j*13,96,10,7);rect(ink,168+j*13,97,8,5);
      rect(c,169+j*13,105,6,2);rect('#276181',167+j*13,109,10,1);
    }
    g.save();g.translate(100,84);OperatorArt.sprite(g,operator.look,operator.level,t);g.restore();
    rect(teal,91,133,58,1);
  };
};
