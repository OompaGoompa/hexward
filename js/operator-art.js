/* Original 40 × 48 operator sprite. The same layers draw the fitting room,
   profile and miniature working at the first desk in HQ. */
window.OperatorArt = (function () {
  'use strict';
  const skin=[
    ['#633b37','#8a4f42','#ae6450'],['#884d36','#b16748','#cb805e'],['#af6742','#da8958','#f4ac72'],
    ['#c47b52','#f3a96c','#ffd494'],['#d98975','#ffb69a','#ffd5b6'],['#dda184','#ffcdac','#ffead3'],
    ['#3a2330','#613731','#924f40'],['#e1ac98','#ffdfca','#fff1df']
  ];
  const hair=[
    ['#1b1c37','#303253','#545786'],['#462839','#794038','#ac6452'],['#883a2f','#d16038','#ff9e54'],
    ['#667699','#b2c6dd','#f6f0e4'],['#144065','#147d99','#51ded9'],['#712658','#bc4479','#ff8fa6']
  ];
  const suits=[
    ['#104957','#168784','#64f7cd'],['#892e43','#dc4843','#ffa855'],['#452f75','#8456cd','#e1abff'],
    ['#1d3d87','#347adb','#84dfff'],['#9f5629','#ec982d','#fff087'],['#35618c','#b26ee2','#75ffda'],
    ['#842c48','#f58749','#fff691'],['#542472','#d74694','#ffdb86']
  ];
  const ink='#090f23', boot='#202c47', trim='#465a78', pale='#f0f7ff';
  function sprite(x,look,level,time,buddy=true,action='') {
    const [shadow,face,light]=skin[look.skin], [root,base,shine]=hair[look.hair];
    const [dark,cloth,glow]=suits[look.dye], j=look.jacket, a=look.gear;
    const r=(c,l,t,w,h)=>{x.fillStyle=c;x.fillRect(l,t,w,h);};
    const pair=(c,l,t,w,h)=>{r(c,l,t,w,h);r(c,40-l-w,t,w,h);};
    const eyesClosed=time%4100<130;
    // Work boots and trouser pockets.
    for(const side of [-1,1]){
      const lift=action==='walk'?Math.max(0,Math.round(4*side*Math.sin(time/60))):0;
      x.save();if(side>0){x.translate(40,0);x.scale(-1,1);}
      x.translate(-lift/2,-lift);
      r(ink,10,34,10,12);r(ink,8,42,11,5);r(boot,11,35,7,7);
      r(trim,11,36,3,4);r(boot,9,43,9,3);r(glow,10,44,4,1);r(ink,10,41,9,1);
      x.restore();
    }
    x.save();x.translate(0,Math.round(Math.sin(time/540)*.65));
    if (level) {
      r(ink,4,21,8,14);r(trim,5,22,6,10);r(ink,6,18,2,7);
      if (level>=2) {r(ink,4,14,2,10);r(glow,4,14,2,2);r(glow,6,18,2,2);}
      if (level===3) {r(ink,28,20,7,12);r(glow,31,21,3,6);r(ink,32,15,2,6);r(glow,32,14,2,2);}
    }
    // Jacket, cuffs, belt and a clipped badge.
    r(ink,10,23,20,14);r(ink,8,25,24,9);pair(ink,6,27,6,10);
    pair(face,7,33,4,3);pair(shadow,7,35,4,1);pair(cloth,7,28,5,5);pair(dark,8,26,4,4);
    pair(glow,7,31,4,1);r(j===1?boot:dark,11,25,18,10);
    r(j===1?trim:cloth,12,25,15,9);r(ink,17,25,6,7);
    r(trim,18,26,4,4);r(glow,19,30,1,5);r(ink,10,35,20,2);r(pale,18,35,4,1);
    if (j===0) {pair(dark,9,24,6,3);pair(glow,11,25,5,2);pair(pale,15,27,1,4);}
    if (j===1) {pair(cloth,7,27,5,6);pair(glow,7,30,4,2);pair(glow,11,33,6,1);r(cloth,19,25,2,10);}
    if (j===2) {pair(ink,8,35,7,7);pair(dark,9,35,5,6);pair(cloth,10,26,4,14);pair(glow,13,27,1,13);}
    if (j===3) {pair(pale,7,29,4,2);r(glow,11,30,18,2);r(ink,12,32,5,2);pair(glow,9,24,6,3);}
    if (j===4) {r(boot,11,25,18,10);pair(glow,8,26,6,3);pair(trim,12,29,5,4);r(glow,18,29,4,2);pair(ink,10,33,6,4);}
    if (j===5) {
      // Flight harness, gold wing pins and twin fins on the back.
      for(let k=0;k<7;k++)pair(ink,k,16+k,2,10);
      for(let k=0;k<6;k++){
        pair(k<2?'#ffbd59':pale,1+k,18+k,1,7);
        pair(k<2?'#de6943':glow,1+k,22+k,1,3);
      }
      pair(pale,9,25,6,3);pair(dark,12,28,4,7);pair('#ffc568',13,28,2,7);
      pair(ink,10,33,6,2);pair(glow,7,30,4,2);r('#ffc568',17,34,6,2);
    }
    if(j===6) {
      // Thick quilted parka with a snowy collar and reflective cuffs.
      pair(ink,7,33,7,8);r(dark,10,33,20,7);r(cloth,11,33,18,6);
      for(const y of [30,33,36])pair(dark,11,y,8,1);
      pair('#95c8ea',7,25,9,4);pair(pale,7,24,7,3);pair(pale,12,25,5,4);
      pair(glow,7,31,4,2);pair(ink,12,35,4,3);pair('#b7ebff',12,35,4,1);
      r(ink,19,27,2,13);r('#ffe698',19,29,2,2);
    }
    if(j===7){
      // Split tails, gold shoulder boards and a pair of lapels.
      const brass='#ffbd54';
      pair(ink,6,32,10,12);pair(dark,7,33,8,10);
      pair(cloth,8,28,7,13);pair(brass,7,40,8,2);pair(ink,10,29,6,10);
      pair(brass,8,25,8,3);pair(pale,9,25,6,1);
      pair(ink,9,28,3,6);pair(brass,7,32,4,1);
      for(let n=0;n<5;n++)pair(glow,12+n,26+n,3,2);
      pair(brass,15,32,2,2);pair(brass,15,36,2,2);
      r(ink,19,27,2,9);r(brass,19,27,2,3);
    }
    if(j===8){
      pair('#ff8c49',6,26,6,5);pair(pale,6,29,6,2);
      for(let k=0;k<14;k++)r(ink,12+k,24+Math.floor(.72*k),2,4);
      r(ink,22,31,12,11);r('#bb4435',23,32,10,8);r('#ffad56',23,32,10,4);
      r(pale,26,34,4,3);r(glow,11,33,6,2);
    }
    if(j===9){
      r(boot,11,26,18,9);pair(dark,8,23,7,5);pair(glow,8,24,6,2);
      pair(ink,7,28,5,4);pair(glow,7,29,4,1);
      for(let i=0;i<6;i++)pair(i===Math.floor(time/170)%6?pale:glow,12+i,27+i,3,2);
      r(cloth,18,32,4,3);
    }
    if(j!==8&&j!==9){r(ink,23,29,4,5);r(pale,24,30,2,3);r(glow,24,31,2,1);}
    for(let k=0;k<level;k++) r(glow,8,28+k*2,3,1);
    // Head silhouette and face.
    if(look.cut===4) {pair(ink,7,10,7,21);pair(root,8,12,5,18);pair(base,9,15,2,11);}
    r(ink,11,6,18,18);r(ink,8,10,24,11);r(ink,13,22,14,3);
    r(shadow,10,9,20,11);r(shadow,12,14,16,9);r(face,12,10,16,11);r(face,14,20,12,2);
    pair(face,9,16,2,3);r(light,12,14,1,5);r(light,19,18,2,1);r(shadow,18,21,4,1);
    pair(root,14,13,4,1);pair(ink,15,15,2,eyesClosed?1:3);
    if(!eyesClosed) pair(pale,15,15,1,1);
    pair(shadow,12,18,2,1);
    const tuft=(l,t,w,h)=>{r(ink,l-1,t,w+2,h);r(ink,l,t-1,w,h+2);r(base,l,t,w,h);r(root,l,t+h-2,w,2);r(shine,l+1,t+1,Math.max(1,w-3),1);};
    if(look.cut===3) {tuft(12,6,16,4);pair(root,10,9,2,6);}
    else {
      tuft(11,6,18,6);pair(root,10,10,2,6);
      if(look.cut===0) {tuft(9,8,6,6);tuft(13,5,9,6);tuft(19,4,8,6);tuft(24,7,6,5);r(base,15,9,9,2);}
      if(look.cut===1) {for(const [l,t] of [[8,9],[10,5],[14,4],[19,5],[23,4],[26,8],[15,8],[21,8]]) tuft(l,t,5,5);}
      if(look.cut===2) {tuft(17,1,9,5);r(glow,17,5,7,1);tuft(10,8,5,6);tuft(24,7,6,5);}
      if(look.cut===4) {tuft(11,6,8,6);tuft(21,6,8,6);pair(base,10,11,2,12);}
      if(look.cut===5) {for(let k=0;k<5;k++) tuft(10+k*4,5+k%2,4,6+k%3);pair(root,9,11,3,12);pair(glow,9,20,3,2);}
    }
    if(a===1) {r(ink,12,14,16,1);pair(ink,12,15,6,4);pair('#27516c',13,15,4,3);pair('#9deafa',13,15,1,2);}
    if(a===2) {pair(ink,7,12,4,8);pair(trim,8,13,2,6);pair(glow,8,14,2,3);r(ink,28,19,3,2);r(ink,25,20,4,1);r(glow,24,20,2,1);}
    if(a===3) {r(ink,10,13,20,6);r(dark,11,14,18,4);r(glow,12,14,16,2);r(pale,14,14,4,1);r(glow,20,16,4,1);}
    if(a===4) {r(ink,21,13,10,6);r('#9b6831',22,14,8,4);r('#ffdc62',22,14,4,4);r(ink,23,15,2,2);r('#ffdc62',26,15,5,2);r(pale,22,14,1,1);}
    if(a===5) {r(ink,10,4,20,5);r('#ed9828',11,5,18,3);for(let k=0;k<3;k++){r(ink,10+k*8,1,4,6);r('#ffe577',11+k*8,2,2,5);}r(glow,19,5,2,2);}
    if(a===6) {
      r(ink,7,13,26,3);pair(ink,9,15,11,5);pair(ink,11,20,7,1);
      for(let n=0;n<4;n++)pair(['#ff77ce','#c87aff','#6779ec','#4be4f7'][n],10,15+n,9,1);
      r(ink,19,16,2,4);pair(pale,11,15,2,2);pair(pale,13,17,1,1);
      const glint=Math.floor(time/210)%22;
      if(glint<7)pair(pale,12+glint,15,1,1);
    }
    if(a===7){
      r(ink,7,12,26,9);r('#125887',9,13,22,7);r('#3ac8dd',10,14,20,5);
      for(let j=0;j<20;j++)r(pale,10+j,16+Math.round(Math.sin(time/340+j*.51)),1,1);
      pair('#ffd476',7,14,3,5);pair(ink,8,15,1,3);r('#b6fffe',12,14,4,1);
    }
    if(a===8){
      r(ink,7,12,26,8);r('#8c67e3',8,13,24,6);r('#10204b',10,13,20,5);
      for(let i=0;i<3;i++) {
        r('#7cfff3',15-i,14+i,2,1);r('#ffbaff',23+i,14+i,2,1);
      }
      if(time%1100<700)r('#ffda83',18,17,4,1);
      pair(pale,8,14,1,2);
    }
    // Work poses use the same sleeves and skin tones as the wardrobe.
    if(action==='inspect'){
      const lift=Math.round(Math.sin(time/390));
      r(ink,7,29,12,7);r(cloth,8,30,9,5);r(face,13,30,5,4);
      r(ink,15,26+lift,13,10);r(trim,16,27+lift,11,8);r('#10314e',17,28+lift,9,6);
      r(glow,18,29+lift,5,1);r(glow,18,31+lift,7,1);r(face,27,32+lift,4,3);
    }else if(action==='assist'||action==='cheer'){
      const y=action==='cheer'?21:27,hand=y+Math.round(Math.sin(time/225)*2);
      r(ink,3,y,9,9);r(cloth,4,y+1,7,6);r(ink,1,hand-3,7,8);r(face,2,hand-2,5,6);r(glow,3,hand+3,5,2);
      if(action==='assist'){r(ink,0,hand-4,7,6);r('#d2ffff',1,hand-3,5,4);r('#2763ae',1,hand-2,4,1);}
    }
    if (buddy && look.buddy) {
      x.translate(0,Math.round(Math.sin(time/300)*1.5));
      const k=look.buddy;
      r(ink,37,19,13,8);r(ink,39,17,9,12);r(k===2?'#fa9859':pale,38,19,11,7);r(boot,39,20,9,5);
      if(k===2) {r('#fa9859',38,16,3,4);r('#fa9859',46,16,3,4);}
      if(k===1) {r(ink,34,21,3,4);r(glow,34,20,3,2);r(ink,50,21,3,4);r(glow,50,20,3,2);}
      if(k===3) {r(ink,43,14,1,5);r(glow,42,13,3,2);r('#b09bff',40,17,7,2);}
      r(glow,40,21,2,2);r(glow,45,21,2,2);r(glow,41,28,5,1);
      if(k===8){
        // Pip carries a miniature terminal with a blinking cursor.
        const mint='#6fffe5',gold='#ffcd62',flap=Math.round(Math.sin(time/145)*2);
        for(const s of [-1,1]){
          const u=s<0?33:49;
          r(ink,u,17+flap,6,8);r(gold,u+1,18+flap,4,4);r(pale,u+1,18+flap,3,1);
        }
        r(ink,35,16,17,12);r(ink,37,14,13,16);r(mint,36,17,15,10);r(mint,38,15,11,14);
        r('#196779',38,26,11,2);r(ink,37,18,13,8);r(pale,38,16,5,1);
        for(let i=0;i<5;i++)r(mint,39+2-Math.abs(2-i),19+i,2,1);
        if(time%1000<650)r(gold,44,23,4,1);
        r(ink,42,11,3,5);r(gold,42,11,3,3);
      }
      if(k===7){
        const flap=Math.round(4*Math.sin(time/135));
        for(const d of [-1,1]){
          for(let j=0;j<10;j++){
            const u=44+d*(6+j),v=19+Math.round((flap-3)*j/9);
            r(ink,u,v,1,11-Math.floor(j/2));r('#9555df',u,v+1,1,7-Math.floor(j/2));
            r('#edafff',u,v+1,1,1);
          }
          const u=43+d*5;
          r(ink,u-1,11,4,9);r('#fe86ce',u,13,2,6);
        }
        r(ink,36,16,16,12);r('#462c81',38,17,12,10);r(ink,38,19,12,6);
        for(const u of [39,46]){r('#61ffff',u,20,3,2);r(pale,u+1,24,1,2);}
        r(ink,40,27,8,4);r('#ffba57',43,27,2,3);
      }
      if(k===6){
        const ember='#ff7144', amber='#ffce67',up=Math.sin(time/165)>0;
        r(ink,36,15,16,13);r(ink,38,13,12,17);
        pairWing(36,-1);pairWing(50,1);
        function pairWing(u,dir){
          for(let j=0;j<4;j++){
            const v=21+(up?-1:1)*j;
            r(ink,u+j*dir,v,2,6);r(ember,u+j*dir,v+1,2,3);r(amber,u+j*dir,v+4,2,1);
          }
        }
        r(ember,38,15,12,11);r(amber,40,24,8,5);
        for(const u of [38,45]){
          r(ink,u,18,5,6);r(pale,u,18,5,4);r(ink,u+2,19,2,3);
          r(ink,u,13,5,2);r(amber,u,15,4,2);r(ember,u+1,26,3,2);
        }
        r(ink,43,21,2,4);r('#ffbd40',43,21,2,2);r(glow,42,26,4,1);
      }
      if(k===5) {
        const rose='#ff8fce',violet='#b278ed';
        r(ink,36,16,15,11);r(ink,38,14,11,4);r(ink,40,13,7,2);
        r(rose,38,17,11,7);r(violet,37,21,13,4);r(rose,39,15,9,4);r(pale,40,16,4,1);
        r(ink,40,19,2,3);r(ink,45,19,2,3);r(pale,37,24,13,1);
        for(let j=0;j<5;j++){
          const u=37+3*j,h=3+(j%2)*2;
          r(ink,u,25,2,h+1);r(j%2?glow:rose,u,25,1,h);
          r(pale,u+Math.round(Math.sin(time/260+j)),25+h,1,1);
        }
      }
      if(k===4) {
        const rust='#ba4839', orange='#ff9044', cream='#ffedc3';
        const tip=Math.sin(time/420)>0?0:1;
        r(ink,46,24,7,6);r(orange,47,25,5,4);r(cream,50,23+tip,3,4);
        r(ink,38,14,3,6);r(ink,46,14,3,6);
        r(orange,38,16,3,4);r(orange,46,16,3,4);r(rust,39,17,1,2);r(rust,47,17,1,2);
        r(orange,38,19,11,6);r(cream,38,23,11,2);r(cream,40,25,7,2);
        r(ink,40,21,2,2);r(ink,45,21,2,2);r(ink,43,24,1,1);
        r(cream,43,19,1,3);r(glow,41,27,5,2);
      }
    }
    x.restore();
  }
  function draw(cv,look,level,time) {
    const x=cv.getContext('2d'), w=cv.width, h=cv.height, center=w/2, big=w>80;
    const glow=suits[look.dye][2];
    x.clearRect(0,0,w,h);
    if(big) {
      const r=(c,l,t,a,b)=>{x.fillStyle=c;x.fillRect(l,t,a,b);};
      r('#0d1931',0,0,w,h);
      for(let j=0;j<8;j++) r(['#101e3b','#132546','#14284c','#1f3459','#274067','#334b74','#465784','#5c6590'][j],0,4+j*5,w,5);
      for(let j=0;j<25;j++) r(j%3?glow:pale,j*43%w,2+(j*j*3)%26,1,1);
      r('#ffe4ab',83,8,7,7);r('#ffe4ab',82,9,9,5);r('#132546',81,7,7,6);
      for(let j=0;j<Math.ceil(w/7);j++) {
        const top=17+j*17%22;
        r('#0c1b32',7*j,top,8,45-top);
        for(let m=0;m<6;m++) if((j+m)%3)r(m%2?'#346a86':'#e5a667',7*j+1+3*(m%2),top+2+Math.floor(m/2)*3,2,1);
      }
      r('#0b1930',0,44,w,18);
      for(let j=0;j<w/10;j++)r('#1c364a',j*10,44,1,18);
      [45,49,55].forEach(y=>r('#1c364a',0,y,w,1));
      r('#162f49',center-24,51,48,5);r(glow,center-20,56,40,1);r(glow,center-23,52,46,1);
      r('#050e22',center-13,51,26,3);
      for(let j=0;j<3;j++) r(glow,5,7+j*3,3+j*2,1);
    }
    x.save();x.translate(center-20,big?5:2);sprite(x,look,level,time,w>40);x.restore();
  }
  return {draw,sprite,swatches:{skin:skin.map(x=>x[1]),hair:hair.map(x=>x[1]),dye:suits.map(x=>x[2])}};
})();
