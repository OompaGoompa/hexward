/* Cloudline · rooftop flight deck. The skyline is painted once per scene.
   The shared game clock freezes all motion for reduced-motion players. */
window.CloudArt = function(canvas,run,operator) {
  'use strict';
  const x=canvas.getContext('2d'), bg=document.createElement('canvas');
  bg.width=240;bg.height=144;
  let ctx=bg.getContext('2d');
  const ink='#0b1026', navy='#172443', steel='#34486c', ice='#caefff', gold='#ffd179',
    peach='#ff826e', mint='#69ffe2', mauve='#ad87f2', snow='#fff6ed';
  const box=(c,l,t,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(l),Math.floor(t),w,h);};
  const dot=(c,l,t)=>box(c,l,t,1,1);
  const text=(s,l,t,c)=>Px.text(ctx,s,l,t,c,'c');
  const glow=(c,l,t,n)=>{
    const g=ctx.createRadialGradient(l,t,0,l,t,n);
    g.addColorStop(0,c+'80');g.addColorStop(1,c+'00');box(g,l-n,t-n,n*2,n*2);
  };
  const done=run.signed, clear=run.tested && !Cloud.findings(run).length;
  const light=done?mint:clear?ice:gold;
  const rng=new Eng.World(446);
  const sky=ctx.createLinearGradient(0,0,0,92);
  (done?['#0d1846','#225682','#4ac5c2','#ffe9a2','#ff9980']:
    ['#160f3c','#373479','#974d94','#ff8b88','#ffcb86']).forEach((c,j)=>sky.addColorStop(j/4,c));
  box(sky,0,0,240,104);
  for(let j=0;j<100;j++)dot(ice+'a0',rng.int(0,239),rng.int(0,53));
  // Moon with a stepped shadow.
  glow(ice,194,28,27);
  for(let d=-13;d<=13;d++){
    const half=Math.floor(Math.sqrt(169-d*d));
    const cut=Math.abs(d+4)>12?0:Math.floor(Math.sqrt(144-(d+4)**2));
    box(snow,194-half,28+d,Math.min(2*half+1,half+7-cut),1);
  }
  for(let j=0;j<22;j++){
    const u=rng.int(-16,235),v=rng.int(36,75);
    box('#ffdbbc50',u,v,rng.int(8,32),1);box('#ffe4bf40',u+8,v-1,10,1);
  }
  for(let k=0;k<2;k++)for(let u=0;u<240;u++){
    const wave=(u+31*k)%80, ridge=Math.abs(wave-40);
    const y=Math.floor(52+k*17+ridge*.74+Math.sin(u*.37)*2+Math.sin(u*.83));
    box(k?'#3f3a70':'#78619b',u,y,1,106-y);
    const tint=wave<40;
    if(tint)box(k?'#645388':'#ad80ad',u,y,1,Math.min(106-y,Math.floor(4+wave*.35)));
    if(ridge<15)box(tint?'#ffd4bd':'#b7b6da',u,y,1,Math.floor((16-ridge)*.32)+u%3);
  }
  // City spires, landing lights and the two levels of rooftop railing.
  for(let k=0;k<2;k++)for(let u=-1;u<240;){
    const width=rng.int(6,14), y=rng.int(72,97)+k*7;
    box(k?navy:'#43436a',u,y,width,110-y);box(k?ink:'#313560',u+width-3,y,3,110-y);
    if(width>9){box(navy,u+3,y-5,3,5);box(ink,u+4,y-12,1,9);dot(peach,u+4,y-12);}
    for(let v=y+3;v<103;v+=4)for(let h=1;h<width-3;h+=3)
      if(rng.int(0,2))box((k?mint:gold)+'bf',u+h,v,2,1);
    u+=width+1;
  }
  for(const y of [93,101]){box(ink,0,y,240,3);box(steel,0,y,240,1);}
  for(let u=0;u<240;u+=24)box(ink,u,93,3,18);
  box(ink,0,109,240,35);box(steel,0,110,240,21);
  for(let v=0;v<24;v++){
    for(let u=-4;u<=4;u++)box(navy,120+u*(26+v*.8),110+v,2,1);
  }
  for(const y of [112,119,129,137]){box(navy,0,y,240,2);box('#51618a',0,y+2,240,1);}
  for(let j=0;j<16;j++)box(steel,j*16,140,11,2);
  ctx=x;
  function ship(t) {
    const u=56+Math.round(Math.sin(t/5100)*21),v=25+Math.round(Math.sin(t/750)*2);
    ctx.save();ctx.translate(u,v);
    // Rudders, gondola, struts and the striped gas envelope.
    for(let j=0;j<=14;j++){
      const h=15-Math.floor(j/2);
      box(ink,-5+j,-h,1,2*h+1);
      if(j>0)box(j<4?peach:steel,-5+j,1-h,1,2*h-1);
      if(j>0&&j<8)box(ice,-5+j,2-h,1,2);
    }
    box(ink,20,7,2,10);box(ink,45,7,2,10);
    box(ink,17,14,34,7);box(ink,20,20,26,2);box(steel,19,15,30,4);
    for(let j=0;j<6;j++)box(j<2?gold:ice,22+j*4,16,3,2);
    box(peach,14,16,4,2);box(light,47,20,2,1);
    for(let j=0;j<=68;j++){
      const h=Math.floor(13*Math.sqrt(1-((j-34)/34)**2));
      box(ink,j,-h,1,h*2+1);
      if(h<2)continue;
      const band=j<8||j>58||j>=16&&j<20;
      box(band?'#923955':'#535788',j,1-h,1,2*h-1);
      box(band?'#f26659':'#b9cde6',j,1-h,1,h+2);
      box(band?'#ffaf6e':'#fff0d8',j,1-h,1,Math.ceil(h*.54));
      if(j%14===1)box(ink+'44',j,1-h,1,h*2-1);
    }
    box(ink,29,-4,20,7);box('#294467',30,-3,18,5);
    for(let j=0;j<4;j++)box(j<=run.i?light:steel,31+j*4,-2,3,3);
    glow(light,68,1,6);dot(snow,68,1);
    box(ink,-9,-1,9,3);box(ice,-10,-2-Math.floor(t/110)%4,1,5+2*(Math.floor(t/110)%4));
    ctx.restore();
  }
  function beacon(u,t) {
    box(ink,u-13,82,26,34);box(steel,u-11,84,22,28);box(navy,u-8,86,16,24);
    for(let j=0;j<5;j++)box(j<=run.i?light:steel,u-5,89+4*j,10,2);
    box(ink,u-5,64,10,18);box(steel,u-3,67,6,14);
    box(light,u-2,64,4,10);glow(light,u,68,10);
    for(let k=0;k<3;k++) {
      const y=58-(Math.floor(t/140)+k*6)%18;
      box(light+'ba',u-1,y,3,2);
    }
  }
  let tick=-1;
  return (_,t)=>{
    const n=Math.floor(t/80);
    if(tick===n)return;
    tick=n;ctx.drawImage(bg,0,0);
    // Ribbons of northern light. The flight clearance changes their colour.
    for(let u=95;u<240;u++){
      const y=Math.floor(16+11*Math.sin(u*.045+t/2100)+Math.sin(u*.112+t/3200)*4);
      const c=done?mint:mauve;
      box(c+'20',u,y-17,1,18);box(c+'35',u,y-6,1,7);box(c+'56',u,y,1,1);
    }
    ship(t);
    const star=(Math.floor(t/110)+156)%264;
    for(let j=0;j<8;j++)dot(j===0?snow:'#ffeda097',star-j,43+Math.floor((star-j)/9));
    beacon(16,t);beacon(224,t);
    box(ink,69,118,102,11);box(steel,73,120,94,6);box(navy,83,120,74,4);
    for(const u of [73,154]){box(light,u,123,13,2);glow(light,u+6,124,7);}
    ctx.save();ctx.translate(100,76);OperatorArt.sprite(ctx,operator.look,operator.level,t);ctx.restore();
    box(ink,87,130,66,14);box(light,89,132,2,8);box(light,149,132,2,8);
    text(done?'IN FLIGHT':clear?'CLEARED':'HOLD',120,132,light);
  };
};
