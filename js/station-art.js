/* Beacon Station · 240 × 144. All geometry is on the pixel grid. The
   shared animation loop supplies a fixed timestamp for reduced motion. */
window.StationArt = function (canvas,run,operator) {
  'use strict';
  const ctx=canvas.getContext('2d'), S=Station;
  const ink='#080f21', steel='#294565', edge='#567293', frost='#d1ecff', mint='#65f2cd',
    amber='#ffc061', coral='#ff7368', sky='#65caff', violet='#a9a3ff';
  const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h);};
  const text=(s,x,y,c)=>Px.text(ctx,s,x,y,c,'c');
  const dot=(c,x,y)=>rect(c,x,y,1,1);
  function glow(c,x,y,r) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c+'88');g.addColorStop(.5,c+'26');g.addColorStop(1,c+'00');
    rect(g,x-r,y-r,r*2,r*2);
  }
  const stamp=run.i, dawn=run.signed, storm=stamp===4 && !dawn;
  // The sky gradually brightens through the early shifts. A signed
  // handoff reveals the warm side of the bay.
  const colors=dawn?['#49346f','#955996','#f58786','#ffc17f','#ffdf95']:
    storm?['#121933','#263065','#354c7a','#607c9f','#91aec1']:
    stamp<2?['#10153a','#232657','#3b3985','#7658ae','#f37f92']:
    ['#282456','#55347c','#994b95','#fc8188','#ffba7c'];
  function harbour(t) {
    ctx.save();ctx.beginPath();ctx.rect(35,7,170,91);ctx.clip();
    for(let y=0;y<55;y++) {
      const n=Math.min(4,Math.floor(y/11));
      rect(colors[n],35,7+y,170,1);
      if(n && y%11<3) for(let x=35+y%2;x<205;x+=2) dot(colors[n-1],x,7+y);
    }
    if (!storm) {
      const x=dawn?141:162, y=dawn?49:32;
      glow('#ffc389',x,y,24);
      for(let j=-8;j<=8;j++) {
        const w=Math.floor(Math.sqrt(72-j*j));
        rect(dawn && j>2?'#ffd890':'#fff2bd',x-w,y+j,2*w+1,1);
      }
      for(let n=0;n<22;n++) dot(n%2?'#fbdbdf':'#899aca',61+n*29%119,14+n*n*5%32);
    }
    for(let n=0;n<18;n++) {
      const x=25+(n*77+Math.floor(t/(n%2?420:260)))%182, y=24+(n*31)%32;
      rect(storm?'#27386199':'#fbaac059',x,y,8+n%19,2);
      rect(storm?'#27386199':'#ffb8ae66',x-5,y+2,18+n%19,1);
    }
    // City silhouettes, cranes and breakwater.
    for(let j=0;j<30;j++){
      const x=39+j*6, h=4+((j*17)%13);
      rect('#463e7088',x,70-h,6,h);
      if(j%4===0) rect('#43365d',x+3,65-h,1,8);
      rect('#232e54',x,75-h,5,h);
      for(let n=0;n<3;n++) if((j+n)%3) rect(n%2?amber:'#f99a73',x+1+n%2*2,76-h+n*2,1,1);
    }
    rect('#122b4a',34,68,176,28);
    for(let y=68;y<96;y++) {
      const c=y<73?'#425a7c':y<84?'#254768':'#173756';
      rect(c,35,y,170,1);
      for(let n=0;n<8;n++){
        const x=36+(n*67+y*47+Math.floor(t/(80+y%5*30)))%161;
        rect(Math.abs(x-139)<10 && dawn?'#ffbd89':n%2?'#79c1cd88':'#0c224e88',x,y,2+(n+y)%6,1);
      }
    }
    const sweep=Math.sin(t/1700)*88;
    for(let j=0;j<Math.abs(sweep);j++){
      const h=1+Math.floor(j/14);
      rect('#fff4a92e',78+Math.sign(sweep)*j,42-h,1,h*2);
    }
    rect('#101e39',61,67,34,3);rect('#18334f',65,64,26,4);
    rect('#14233c',72,48,12,17);rect(frost,74,47,8,17);rect('#889db1',79,47,3,17);
    for(const y of [50,58]) rect('#c25458',74,y,8,4);
    rect(ink,70,46,16,2);rect('#243050',72,38,12,8);rect(amber,74,40,8,5);
    rect('#ffe8aa',76,41,4,3);rect('#cc5266',71,37,14,2);rect('#b54861',74,35,8,2);
    rect(ink,77,31,2,4);dot(coral,77,30);glow('#ffd583',78,42,12);
    for(let j=0;j<8;j++) rect('#ffbd8688',75+Math.sin(t/280+j)*3,70+j*2,3+j%5,1);
    const fx=210-((60+Math.floor(t/125))%186), fy=78+Math.round(Math.sin(t/620));
    rect('#8cbbd7',fx+16,fy+4,19,1);rect('#b1dfed',fx-4,fy+3,13,1);
    rect(ink,fx,fy,31,3);rect('#ed7864',fx+3,fy+2,25,2);rect(frost,fx+4,fy-4,24,4);
    for(let n=0;n<7;n++)rect('#235066',fx+6+n*3,fy-3,2,2);
    rect(frost,fx+9,fy-7,9,3);rect('#192945',fx+11,fy-6,6,2);rect(amber,fx+18,fy-10,2,6);
    if(!dawn) for(let j=0;j<(storm?105:28);j++) {
      const y=(j*17+Math.floor(t/(storm?8:16)))%90+8, x=40+((j*67+Math.floor(y/3))%160);
      rect('#bcdbff55',x,y,1,2);if(storm)rect('#bcdbff44',x-1,y-2,1,2);
    }
    for(const x of [58,93,150,178]){rect(ink,x,9,3,90);rect('#405474',x,9,1,90);}
    rect('#ace5ff66',51,88,135,1);rect('#172741',45,90,160,7);rect(edge,45,90,160,1);
    ctx.restore();
  }
  function floor() {
    rect('#102038',0,96,240,48);
    for(let j=0;j<48;j++){
      rect(j<14?'#162941':j<31?'#20364e':'#263d55',0,96+j,240,1);
      for(let k=-6;k<=6;k++) rect('#0b1930',120+k*(15+j*.57),96+j,1,1);
      rect('#0c1627',63-j*.7,96+j,2,1);rect('#0c1627',175+j*.7,96+j,2,1);
    }
    for(const y of [99,105,115,129,143]){rect(ink,0,y,240,1);rect('#3d5469',0,y+1,240,1);}
    for(let i=0;i<8;i++) for (const x of [61-i*4,176+i*4]) rect(i%2?amber:ink,x,98+i*6,4,4);
    rect('#0a1426',83,129,74,5);rect('#173349',78,124,84,6);rect('#43617a',82,123,76,2);
    rect('#122237',88,123,64,5);rect(mint,95,130,50,1);
    rect('#091323',104,122,32,3);
  }
  function rack(k,t) {
    const left=k?186:4, color=k?violet:sky;
    const state=S.state(run,k);
    const lamp=state==='Online'?mint:state==='Running'?sky:run.on[k]?amber:coral;
    const r=(c,x,y,w,h)=>rect(c,x+left,y,w,h);
    r('#060e1e',-3,16,56,102);r('#0d1323',-4,114,58,6);
    r(steel,0,18,50,96);r(edge,1,18,48,2);
    r('#0b1629',3,21,44,89);r(color,4,21,42,1);
    r('#182b48',5,23,40,11);text(k?'WIN 02':'LNX 01',left+25,25,color);
    for(let j=0;j<6;j++) {
      const y=36+j*10;
      r('#263953',5,y,40,9);r('#4b6881',5,y,40,1);r('#14243a',6,y+2,38,6);
      r('#091629',8,y+3,12,4);r('#091629',21,y+3,12,4);
      for(let a=0;a<5;a++){
        r('#38556c',9+a*2,y+4,1,2);r('#38556c',22+a*2,y+4,1,2);
      }
      const flicker=(Math.floor(t/370)+j*13+k)%5;
      r(flicker?lamp:'#324157',35,y+3,3,3);r(flicker===2?amber:color,40,y+3,2,3);
    }
    r('#0c2036',5,97,40,11);r(lamp,8,100,6,5);
    for(let j=0;j<9;j++) r(j<6?lamp:'#3b5169',17+j*3,101,2,3);
    r(lamp,1,39,1,62);r(lamp,48,39,1,62);
    for(let j=0;j<4;j++)r('#16243c',7+j*10,111,6,2);
    for(let j=0;j<15;j++)r(lamp+'22',9+j*2,120,j%3+1,5+j%4*3);
    glow(lamp,left+11,102,10);
  }
  function consoleDesk() {
    for(const n of [0,1]) {
      const x=n?153:62;
      rect(ink,x-2,88,28,20);rect(steel,x,89,24,15);
      rect('#051d2c',x+2,91,20,11);rect(edge,x+10,106,4,6);rect(ink,x+4,111,16,2);
      const ok=S.ready(run,n);
      for(let j=0;j<4;j++)rect(ok?mint:amber,x+4,93+j*2,(j*7)%13+3,1);
      rect(edge,x-3,105,30,2);
    }
  }
  function frame(t) {
    rect(ink,0,0,240,144);harbour(t);floor();
    rect('#142239',0,0,240,11);rect(edge,0,8,240,1);
    for(let j=0;j<24;j++)rect('#334966',j*10,0,6,4);
    for(const x of [20,170]){rect('#080f20',x,5,49,7);rect('#a1ddff',x+2,8,45,2);glow(sky,x+24,9,15);}
    for(let j=0;j<3;j++)for(let n=0;n<47;n++)for(const sign of [-1,1])
      dot([coral,sky,amber][j],120+sign*(47+n),11+j*2+Math.floor(Math.sin(n/15)*6));
    rect(ink,96,9,3,8);rect(ink,141,9,3,8);
    rect(ink,83,13,74,18);rect(steel,84,14,72,16);rect('#081427',86,16,68,12);
    const good=S.screen(run)===run.sailing;
    text(S.screen(run),120,18,good?mint:amber);rect(good?mint:amber,90,20,2,3);rect(good?mint:amber,148,20,2,3);
    rack(0,t);rack(1,t);consoleDesk();
    ctx.save();ctx.translate(100,76);OperatorArt.sprite(ctx,operator.look,operator.level,t);ctx.restore();
  }
  let previous=-1, lamps='';
  return function (_,time) {
    const tick=Math.floor(time/75);
    const status=S.state(run,0)+S.state(run,1)+S.screen(run);
    if (tick!==previous || lamps!==status) {frame(time);previous=tick;lamps=status;}
  };
};
