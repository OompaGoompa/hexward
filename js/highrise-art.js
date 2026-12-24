/* Highrise · the team moves up the harbour tower. Each promotion
   lowers the skyline and brings the office closer to sunrise. */
window.HighriseArt = function(cv,s,operator){
  'use strict';
  const H=Highrise,level=H.count(s),bg=document.createElement('canvas');
  bg.width=240;bg.height=136;
  let g=bg.getContext('2d');
  const rng=new Eng.World(617),ink='#0c1231',slate='#253461',glass='#4966a8',gold='#ffcf69',
    pink='#ff81a0',cream='#fff6ce',mint='#78ffdb',azure='#7dd6ff',purple='#9570ff';
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h);};
  const dot=(c,x,y)=>rect(c,x,y,1,1);
  function glow(c,x,y,d){
    const grad=g.createRadialGradient(x,y,0,x,y,d);
    grad.addColorStop(0,c+'a6');grad.addColorStop(1,c+'00');rect(grad,x-d,y-d,d*2,d*2);
  }
  const palettes=[['#141850','#503f91','#de699f'],['#251963','#954bbb','#ff9298'],
    ['#42348a','#df6499','#ffc982'],['#4957bb','#f38a94','#ffdd8d'],['#396ec4','#fcadb6','#fff2b9']];
  const sky=g.createLinearGradient(0,0,0,75);
  palettes[level].forEach((c,j)=>sky.addColorStop(j/2,c));
  rect(sky,0,0,240,136);
  for(let j=0;j<110-level*20;j++)dot(cream,rng.int(0,239),rng.int(4,46));
  const sy=47-level*5;
  glow(gold,120,sy,50);
  for(let j=-16;j<=16;j++){
    const dx=Math.floor(Math.sqrt(257-j*j));
    if(j<4||j%3)rect(j>4?gold:cream,120-dx,sy+j,dx*2,1);
  }
  for(let j=0;j<31;j++){
    const x=rng.int(-14,228),y=rng.int(25,67);
    rect('#ffd5c778',x,y,rng.int(9,43),1);rect('#ffebcf50',x+6,y-2,rng.int(5,23),2);
  }
  for(let k=0;k<2;k++)for(let j=0;j<29;j++){
    const x=j*9-4,y=rng.int(37,65)+level*4+k*9+Math.floor((120-Math.abs(x-120))/8);
    const c=k?slate:'#625796';
    rect(c,x,y,10,100-y);rect(k?glass:'#ffb297',x,y,1,100-y);
    rect(c,x+2,y-3,6,3);
    if(!(j%4)){rect(c,x+5,y-13,1,11);dot(pink,x+5,y-13);}
    for(let v=y+3;v<90;v+=4)for(let z=0;z<2;z++)if(rng.int(0,3))rect(z?gold:azure,x+2+4*z,v,2,1);
  }
  // A pair of terraced towers and the elevated guideway.
  for(const x of [12,205]){
    const y=27+level*6;
    rect(ink,x,y,23,86-y);rect(slate,x+2,y+2,19,83-y);
    rect(ink,x+6,y-5,12,6);rect(ink,x+11,y-18,2,15);rect(mint,x+11,y-18,2,2);
    for(let v=y+4;v<78;v+=6){
      rect(ink,x-2,v,27,3);rect(v%4?purple:mint,x-1,v,25,1);
    }
  }
  rect(ink,0,73,240,5);rect(purple,0,73,240,1);rect(slate,0,78,240,3);
  rect(ink,0,88,240,48);rect(slate,0,92,240,44);
  for(let j=-6;j<=6;j++)for(let v=0;v<44;v++)rect(ink,120+j*(22+v*.64),92+v,2,1);
  for(const v of [94,99,107,118,133])rect(ink,0,v,240,1);
  function fern(x,y){
    rect(ink,x-7,y,15,12);rect('#dd604f',x-6,y+1,13,9);rect(gold,x-7,y,15,2);
    for(let j=0;j<8;j++){
      const a=j*0.83;
      for(let v=0;v<15;v++)rect(j%2?'#18aa99':mint,x+v*Math.sin(a)*.65,y-v*(.7+.35*Math.cos(a)),3,2);
    }
  }
  function desk(x,n){
    const c=s.team[n]!==undefined?[azure,pink,mint][s.team[n]]:glass;
    rect(ink,x-20,92,40,20);rect('#455593',x-20,94,40,5);
    rect(c,x-19,94,38,1);rect(slate,x-18,101,36,9);
    rect(ink,x-14,82,28,11);rect('#183056',x-13,83,26,9);
    for(let j=0;j<3;j++)rect(c,x-11,84+3*j,6+5*j,1);
  }
  g=cv.getContext('2d');
  let prev=-1;
  return (_,t)=>{
    const tick=Math.floor(t/75);if(prev===tick)return;prev=tick;
    g.drawImage(bg,0,0);
    const u=295-Math.floor(t/47+level*29)%406;
    for(let k=0;k<3;k++){
      const x=u+k*34;
      rect(ink,x,63,33,10);rect(cream,x+1,64,31,7);rect(pink,x,70,33,2);
      for(let z=0;z<5;z++)rect(slate,x+2+z*6,65,5,4);
    }
    // Floating courier airship.
    const ship=(Math.floor(t/124)+50)%324-26,bob=19+Math.floor(2*Math.sin(t/900));
    rect(ink,ship-13,bob-4,28,9);rect(ink,ship-9,bob-6,20,13);
    rect(pink,ship-12,bob-3,26,7);rect(gold,ship-8,bob-5,18,6);
    rect(cream,ship-5,bob-4,12,1);rect(ink,ship-6,bob+6,13,4);
    rect(azure,ship-3,bob+7,8,2);rect(ink,ship-14,bob-6,3,12);
    for(const x of [0,44,91,144,191,235]){
      rect(ink,x,0,5,91);rect(glass,x+1,4,1,82);
    }
    rect(ink,0,0,240,7);rect(glass,0,7,240,1);
    for(let j=0;j<4;j++){
      const x=83+j*20;
      rect(j<level?gold:glass,x,2,14,3);
      if(j<level)glow(gold,x+7,4,10);
    }
    for(const [j,x] of [48,192,161].entries()){
      if(s.team[j]!==undefined){
        g.save();g.translate(x-20,59);OperatorArt.sprite(g,H.crew[s.team[j]].look,0,t+530*j);g.restore();
      }
      desk(x,j);
    }
    fern(11,96);fern(228,96);
    // Brass lift doors and a backlit platform beneath the operator.
    rect(ink,75,84,15,35);rect(glass,76,85,13,33);
    for(let j=0;j<5;j++)rect(j<=level?gold:slate,79,110-5*j,7,3);
    rect(ink,88,118,65,12);rect('#a85b54',90,123,61,6);rect(gold,90,123,61,2);
    rect(ink,98,120,44,3);
    g.save();g.translate(100,75);OperatorArt.sprite(g,operator.look,operator.level,t);g.restore();
    if(level===4)for(let j=0;j<28;j++){
      const v=(tick+j*37)%130;
      rect([gold,mint,pink][j%3],(j*47+Math.sin(v/9)*5+240)%240,v,2,2);
    }
  };
};
