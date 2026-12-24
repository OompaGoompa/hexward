/* Summit Rail at first light. The shared clock holds every animated layer
   still in reduced motion. The mountains and village are painted once. */
window.ColdArt = function(canvas,r,count,operator){
  'use strict';
  const ctx=canvas.getContext('2d'),bg=document.createElement('canvas');
  bg.width=240;bg.height=144;
  let g=bg.getContext('2d');
  const rng=new Eng.World(918),ink='#0c1935',roof='#1f3458',blue='#4674a1',ice='#afd6f1',
    snow='#fff9f2',sun='#ffcd78',red='#e53749',wine='#912344',peach='#ffc6af',mint='#89ffde';
  const rect=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(u),Math.floor(v),w,h);};
  const dot=(c,u,v)=>rect(c,u,v,1,1);
  function light(c,u,v,d){
    const grad=g.createRadialGradient(u,v,0,u,v,d);
    grad.addColorStop(0,c+'8c');grad.addColorStop(1,c+'00');rect(grad,u-d,v-d,d*2,d*2);
  }
  const sky=g.createLinearGradient(0,0,0,71);
  (r.filed?['#475b9b','#fd95a2','#ffcc90','#fff4ce']:['#182d63','#5965a3','#ea99ac','#ffd4ad'])
    .forEach((c,n)=>sky.addColorStop(n/3,c));
  rect(sky,0,0,240,144);
  for(let i=0;i<45;i++)dot('#f8faffb0',rng.int(0,239),rng.int(0,33));
  light(sun,148,27,35);
  for(let y=-11;y<=11;y++){
    const d=Math.floor(Math.sqrt(122-y*y));rect(snow,148-d,27+y,2*d+1,1);
  }
  for(let j=0;j<20;j++)rect('#ffced74d',rng.int(0,222),rng.int(19,46),rng.int(8,35),1);
  // Snow breaks into steep, shaded ridges.
  function peak(cx,cy,w,height,shadow,shine){
    for(let j=-w;j<=w;j++){
      const d=Math.abs(j)/w;
      const top=cy+Math.floor(d*height+Math.sin(j*.5)*1.5+Math.cos(j*.19)*1.7);
      const lit=j>0;
      rect(lit?blue:shadow,cx+j,top,1,Math.max(1,78-top));
      const fall=Math.max(0,Math.floor(2+(1-d)*13+Math.sin(j*.35)*4+(j%4)));
      rect(lit?shine:ice,cx+j,top,1,fall);
      if(lit&&j%7<3)rect(shadow,cx+j,top+fall,1,Math.floor((1-d)*16));
      if(j<0&&j%9===0)rect(blue,cx+j,top+fall,1,8);
    }
  }
  peak(119,37,35,24,'#716496',peach);peak(26,22,53,47,'#505182',snow);
  peak(83,12,59,55,'#344577',r.filed?peach:snow);peak(192,21,54,48,'#435385',snow);
  function fir(u,v,h){
    rect(ink,u-1,v-h,2,h);
    for(let j=0;j<4;j++){
      const d=Math.floor(h*(.085+j*.03)),t=v-h+j*Math.floor(h/6);
      for(let k=0;k<=d;k++){
        rect(k<=d*.38?ice:roof,u-k,t+k,2*k+1,2);
        if(k===d)rect(ink,u-k,t+k+1,2*k+1,1);
      }
      rect(snow,u-1,t,3,2);
    }
  }
  for(let j=0;j<64;j++)fir(rng.int(0,239),rng.int(65,73),rng.int(9,22));
  rect(ice,0,68,240,42);
  for(const [u,v] of [[9,50],[52,55],[128,56],[176,55],[217,46]]){
    rect(ink,u,v,24,19);rect('#71344a',u+2,v+1,20,15);
    rect(ink,u+16,v-10,4,11);
    for(let j=0;j<10;j++){
      rect(roof,u+10-j*1.5,v-8+j,4+j*3,2);
      if(j<7)rect(snow,u+10-j*1.5,v-8+j,4+j*3,1);
    }
    for(let j=0;j<4;j++)rect(sun,u+3+j*5,v+4,3,6);
  }
  fir(35,76,37);fir(210,76,32);
  rect(roof,0,97,240,10);rect(ink,0,99,240,3);
  for(let j=0;j<30;j++)rect(ice,j*8,102,5,1);
  g=ctx;
  function carriage(u,t,front){
    for(const x of [u+9,u+54]){
      rect(ink,x,91,15,7);rect(blue,x+2,94,3,2);rect(blue,x+10,94,3,2);
    }
    rect(ink,u,66,76,28);rect(roof,u+1,64,73,4);rect(snow,u+2,63,69,2);
    rect(red,u+1,68,74,23);rect(wine,u+1,88,74,4);rect(cream,u+1,83,74,3);
    rect(ink,u+3,70,69,12);
    for(let j=0;j<(front?5:7);j++){
      const v=u+5+9*j;
      rect('#f69353',v,71,7,9);rect('#ffe397',v,72,7,5);
      if(j%2){rect(roof,v+3,75,3,3);rect(roof,v+2,78,5,2);}
      rect(cream,v+1,72,1,4);
    }
    rect(wine,u+1,69,3,20);
    if(!front)return;
    rect(wine,u+48,69,9,21);rect(ice,u+50,72,5,7);rect(cream,u+49,83,7,2);
    rect(blue,u+59,71,13,9);
    for(let j=0;j<6;j++)rect(ice,u+60+j,77-j,3,1);
    for(let j=0;j<8;j++)rect(j<6?red:wine,u+75,73+j*2,j+1,2);
    rect(ink,u+72,90,12,4);rect(cream,u+75,84,5,3);light(sun,u+78,85,12);
    rect(roof,u+10,60,22,4);rect(ink,u+14,59,14,2);
    for(let j=0;j<6;j++){
      rect(ink,u+19+j,58-j,2,1);rect(ink,u+19+j,48+j,2,1);
    }
    rect(ink,u+14,47,13,2);
    for(let k=0;k<11;k++)rect('#fff8e16e',u+81+k,84-Math.floor(k/4),1,2+Math.floor(k/2));
  }
  const cream='#ffefd0';
  function platform(t){
    rect('#677ea9',0,104,240,40);rect(snow,0,104,240,4);
    for(let j=-5;j<=5;j++)for(let k=0;k<34;k++)dot(roof,120+j*(18+k*.55),108+k);
    for(const v of [114,125,140])rect(blue,0,v,240,1);
    for(let j=0;j<24;j++)rect(sun,j*10,109,7,2);
    for(const u of [12,226]){
      rect(ink,u-2,33,5,90);rect(blue,u-1,39,1,81);rect(ink,u-5,116,11,8);
      rect(ink,u-6,29,13,17);rect(sun,u-4,31,9,12);rect(cream,u-3,32,6,8);
      rect(ink,u-8,28,17,3);rect(snow,u-7,26,15,2);rect(snow,u-4,24,9,3);
      light(sun,u,36,19);
    }
    // A snow-covered station board tracks the filed cases.
    rect(ink,25,95,4,30);rect(ink,73,95,4,30);rect(ink,20,87,62,24);
    rect(roof,22,89,58,20);rect(snow,20,86,62,3);rect(ice,24,88,21,2);
    Px.text(g,r.filed?'FILED':'SUMMIT',51,92,r.filed?mint:cream,'c');
    for(let j=0;j<4;j++)rect(j<count?mint:blue,31+11*j,104,8,2);
    for(const [u,v] of [[168,106],[183,101]]){
      rect(ink,u,v,21,19);rect('#934445',u+1,v+1,19,16);
      rect(snow,u,v-1,21,3);rect(sun,u+4,v+3,2,14);rect(sun,u+15,v+3,2,14);
      rect(ink,u+7,v+6,7,4);rect(cream,u+8,v+7,5,2);
    }
    rect(roof,99,128,43,3);
    g.save();g.translate(100,82);OperatorArt.sprite(g,operator.look,operator.level,t);g.restore();
    for(let j=0;j<65;j++)rect(j%3?ice:snow,j*41%240,137+(j*17)%6,7,3);
  }
  let prev=-1;
  return (_,t)=>{
    const tick=Math.floor(t/75);if(prev===tick)return;prev=tick;
    g.drawImage(bg,0,0);rect(ink,0,47,240,1);
    const u=r.filed?Math.floor((t/70+187)%410)-82:110;
    for(let j=4;j>=0;j--)carriage(u-j*77,t,j===0);
    platform(t);
    for(let j=0;j<132;j++){
      const v=(j*31+Math.floor(t/(33+j%5*12)))%146;
      const u=(j*83+Math.floor(v/3+Math.sin(j+t/960)*4))%240;
      rect(j%5?'#ecfbff99':snow,u,v,j%5?1:2,1);
    }
  };
};
