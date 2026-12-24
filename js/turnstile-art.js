/* The ferry terminal at festival time. Static layers are cached. The
   shared clock provides a stable frame when reduced motion is enabled. */
window.TurnstileArt = function(canvas,r,count,operator){
  'use strict';
  const ctx=canvas.getContext('2d'),bg=document.createElement('canvas');
  bg.width=240;bg.height=144;
  let x=bg.getContext('2d');
  const ink='#0c1029', navy='#24284d', steel='#5b5684',cream='#fff4c9',gold='#ffbd52',
    coral='#ff657b',pink='#ff9adc',blue='#6aceff',mint='#67f7d1',lamp=r.shipped?mint:gold;
  const rect=(c,u,v,w,h)=>{x.fillStyle=c;x.fillRect(Math.floor(u),Math.floor(v),w,h);};
  const dot=(c,u,v)=>rect(c,u,v,1,1);
  function light(c,u,v,d){
    const g=x.createRadialGradient(u,v,0,u,v,d);
    g.addColorStop(0,c+'8c');g.addColorStop(1,c+'00');rect(g,u-d,v-d,d*2,d*2);
  }
  function line(c,u,v,a,b,w=1){
    const steps=Math.ceil(Math.max(Math.abs(a-u),Math.abs(b-v)))||1;
    for(let j=0;j<=steps;j++)rect(c,u+(a-u)*j/steps,v+(b-v)*j/steps,w,w);
  }
  const rng=new Eng.World(1106),sky=x.createLinearGradient(0,0,0,75);
  (r.shipped?['#121638','#282578','#6858a1','#cf5288','#ff9368']:['#241745','#553685','#c7538a','#ff8566','#ffdb8c'])
    .forEach((c,k)=>sky.addColorStop(k/4,c));
  rect(sky,0,0,240,80);
  for(let n=0;n<77;n++)dot('#fff6efaa',rng.int(0,239),rng.int(0,48));
  light(gold,74,33,25);
  for(let j=-13;j<=13;j++){
    const w=Math.floor(Math.sqrt(170-j*j));
    rect(j<4?cream:'#ffcf8a',74-w,33+j,w*2,1);
  }
  for(let j=0;j<24;j++){
    const u=rng.int(0,210),v=rng.int(31,55);
    rect('#ffd5b560',u,v,rng.int(6,37),1);rect('#ff9c9760',u+6,v+1,12,1);
  }
  for(let k=0;k<2;k++)for(let u=0;u<240;){
    const w=rng.int(5,14),v=rng.int(44,65)+k*7+(u>120?9:0);
    rect(k?navy:'#59396a',u,v,w,79-v);rect(k?ink:'#413261',u,v,3,79-v);
    if(u<61||u>208){rect(navy,u+2,v-4,w-3,5);rect(ink,u+3,v-10,1,10);dot(coral,u+3,v-11);}
    for(let a=u+3;a<u+w-1;a+=3)for(let b=v+2;b<73;b+=4)if(rng.int(0,2))rect(rng.pick([gold,pink,blue]),a,b,2,1);
    u+=w+1;
  }
  rect(ink,0,74,240,26);rect('#3c366a',0,78,240,23);
  for(let u=0;u<240;u+=5)rect(u%3?gold:mint,u,75,2,1);
  x=ctx;
  function wheel(t){
    const u=163,v=39;const angle=t/11500;
    for(const s of [-1,1]){
      line(ink,u,v,u+s*15,75,3);line(pink,u+1,v+1,u+s*15+1,75);
    }
    for(let j=0;j<180;j++){
      const a=j*Math.PI/90,c=Math.cos(a),s=Math.sin(a);
      for(const d of [28,31])rect(navy,u+c*d,v+s*d,2,2);
      if(j%2===0)dot(j%6?cream:pink,u+c*31,v+s*31);
      if(j%4===0)dot(blue,u+c*28,v+s*28);
    }
    for(let j=0;j<12;j++){
      const a=angle+Math.PI*j/6,c=Math.cos(a),s=Math.sin(a);
      line('#38244f',u,v,u+29*c,v+29*s);
      for(let d=6;d<27;d+=4)dot(j%2?cream:mint,u+c*d,v+s*d);
      const a1=u+c*30,b1=v+s*30;
      const tint=[mint,coral,gold,blue][j%4];
      rect(ink,a1-3,b1,7,6);rect(tint,a1-3,b1,7,1);
      rect(cream,a1-2,b1+2,5,2);rect(ink,a1,b1+2,1,2);rect(tint,a1-2,b1+4,5,2);
      if(r.shipped)light(tint,Math.floor(a1),Math.floor(b1)+2,6);
    }
    rect(ink,u-4,v-4,10,10);rect(gold,u-3,v-3,8,8);rect(cream,u-1,v-1,4,4);
  }
  function bay(t){
    for(let j=0;j<160;j++){
      const u=(j*47+Math.floor(t/170)*(j%3+1))%240,v=78+(j*13)%20;
      rect((u>140&&u<183?[pink,blue,cream]:[gold,'#bd77bf',blue])[j%3]+'93',u,v,1+j%6,1);
    }
    const u=240-Math.floor(t/160+147)%287, v=83+Math.round(Math.sin(t/480));
    rect(ink,u,v,42,6);rect(cream,u+2,v-6,34,7);rect(coral,u+2,v-1,34,2);
    rect(navy,u+9,v-11,15,5);rect(cream,u+7,v-12,18,1);rect(ink,u+18,v-17,1,6);
    for(let k=0;k<7;k++)rect(navy,u+4+k*4,v-5,3,3);
    rect(gold,u+10,v-10,11,2);rect(blue,u+4,v+6,44,1);
  }
  function burst(t,u,v,c){
    const p=(t%3100)/3100;
    if(p>.88)return;
    const rad=Math.round(21*Math.sqrt(p));
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8;
      for(let j=0;j<4;j++){
        const d=rad-j-(k%2)*3;
        dot(j===0?cream:c,u+Math.cos(a)*d,v+Math.sin(a)*d+8*p*p);
      }
    }
  }
  function kiosk(u,t){
    rect(ink,u,73,46,55);rect(navy,u+2,75,42,50);rect(steel,u+5,77,36,27);
    rect(ink,u+7,79,32,23);rect('#112943',u+9,81,28,18);
    for(let j=0;j<9;j++){
      rect(ink,u-1+5*j,69,5,9);rect(j%2?cream:coral,u-1+5*j,68,5,7);
      rect(j%2?'#e8a56e':'#bd3c6a',u+5*j,75,4,2);
    }
    for(let j=0;j<5;j++)rect(j<count?mint:steel,u+11+j*5,95,3,2);
    Px.text(x,r.shipped?'GO':'WAIT',u+23,84,lamp,'c');
    rect(ink,u+8,106,30,10);rect(lamp,u+10,108,26,2);rect(steel,u+11,113,23,1);
    rect(ink,u+6,120,34,2);light(lamp,u+22,109,11);
    for(let j=0;j<4;j++)dot(j===Math.floor(t/300)%4?cream:steel,u+16+j*4,118);
  }
  function deck(t){
    rect(ink,0,97,240,47);rect(steel,0,99,240,2);rect('#33304e',0,103,240,35);
    for(let k=-4;k<=4;k++)line(navy,120+k*15,103,120+k*32,138);
    for(const y of [107,115,125,136])rect(navy,0,y,240,2);
    for(const s of [-1,1]){
      const u=120+s*49;
      rect(ink,u-7,83,14,39);rect(steel,u-5,87,10,31);
      rect(ink,u-4,92,8,21);rect(lamp,u-3,85,6,5);light(lamp,u,88,8);
      for(let j=0;j<5;j++){
        const a=r.shipped?u-2:u-s*(5+j*5)-2,b=r.shipped?76-j*5:99;
        rect(ink,a-1,b-1,7,7);rect(j%2?cream:coral,a,b,5,5);
      }
    }
    kiosk(6,t);kiosk(188,t);
    rect(ink,92,122,56,6);rect(lamp,97,124,46,1);
    x.save();x.translate(100,77);OperatorArt.sprite(x,operator.look,operator.level,t);x.restore();
    for(let j=0;j<5;j++){rect(ink,90+j*13,132,10,6);rect(j<count?mint:steel,91+j*13,133,8,3);}
    for(let u=0;u<240;u++){
      const y=Math.round(3+9*Math.abs(Math.sin(u*Math.PI/60)));
      dot(ink,u,y);
      if(u%10===5){
        const c=[pink,gold,blue,mint][Math.floor(u/10)%4];
        rect(ink,u-1,y,3,5);rect(c,u-1,y+2,3,3);dot(cream,u,y+3);light(c,u,y+3,6);
      }
    }
  }
  let previous=-1;
  return (_,t)=>{
    const tick=Math.floor(t/75);if(previous===tick)return;previous=tick;
    x.drawImage(bg,0,0);
    if(r.shipped){burst(t,108,26,pink);burst(t+1700,34,22,blue);}
    wheel(t);bay(t);deck(t);
  };
};
