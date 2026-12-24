/* Undercurrent · 240 × 144. The game clock freezes the whole scene in
   reduced motion. All scene layers share the same integer pixel grid. */
window.IntelArt = function(canvas,r,operator){
  'use strict';
  const x=canvas.getContext('2d'), bg=document.createElement('canvas');
  bg.width=240;bg.height=144;
  let g=bg.getContext('2d');
  const ink='#070f24', shell='#192d4c', rim='#3f5c79', blue='#79dfff', mint='#70ffe0',
    pink='#fe90cc', sun='#ffcd72', foam='#e5fffd', lamp=r.signed?mint:r.linked?blue:sun;
  const rect=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(u),Math.floor(v),w,h);};
  const dot=(c,u,v)=>rect(c,u,v,1,1);
  const glow=(c,u,v,d)=>{
    const rad=g.createRadialGradient(u,v,0,u,v,d);
    rad.addColorStop(0,c+'78');rad.addColorStop(1,c+'00');rect(rad,u-d,v-d,d*2,d*2);
  };
  const rng=new Eng.World(723+r.i);
  const water=g.createLinearGradient(0,0,0,107);
  (r.signed?['#9affec','#1ebecc','#1578aa','#192e69','#12173b']:
    ['#59def2','#1f88b1','#13568d','#152958','#10132c']).forEach((c,j)=>water.addColorStop(j/4,c));
  rect(water,0,0,240,144);
  for(let j=0;j<220;j++)rect('#b5fff85e',rng.int(0,235),rng.int(0,15),rng.int(1,9),1);
  for(let j=0;j<110;j++){
    for(const u of [58,77,82,146,183,192])rect('#aafffa12',u-j*.49,j,u%5?4:13,1);
    if(j<75)rect('#baffff0a',146-j*.48,j,21,1);
  }
  for(let j=0;j<200;j++)dot('#92ece978',rng.int(0,239),rng.int(10,100));
  for(let u=0;u<240;u++){
    const d=Math.round(78+9*Math.sin(u/16)+rng.int(0,3));
    rect('#143760',u,d,1,109-d);
    rect('#0d2043',u,d+9,1,110-d);
  }
  // Branching coral and luminous polyps on the shelf.
  for(let j=0;j<44;j++){
    const u=rng.int(21,218),len=rng.int(5,22),c=rng.pick(['#0a1b38','#196083','#196083','#3e4687']);
    for(let k=0;k<len;k++)rect(c,u+Math.sin(k/4)*2,99-k,2,1);
    for(const s of [-1,1]){
      rect(c,u+s*3-2,101-len,6,2);rect(c,u+s*5,96-len,2,6);
      dot(j%2?mint:pink,u+s*5,95-len);
    }
  }
  g=x;
  function whale(t){
    const phase=t/840;
    g.save();g.translate(121+Math.round(9*Math.cos(t/3500)),42+Math.round(2*Math.sin(phase)));
    // Downturned snout, broad back and a taper into the moving fluke.
    const h=Math.round(Math.sin(phase)*4);
    for(let j=0;j<21;j++){
      const a=Math.abs(j-10);
      rect('#0c2957',44+j,-10+h+Math.floor(j/3),1,Math.max(1,13-a));
      if(j<16)rect('#4e92b2',44+j,-10+h+Math.floor(j/3),1,1);
    }
    for(let j=0;j<13;j++)rect('#102b57',7+j,-13-Math.floor(j/3),1,9);
    for(let j=0;j<99;j++){
      const u=j-45;
      const n=Math.max(0,(j-39)/60);
      const size=j<39?Math.sqrt(1-((j-39)/40)**2):1-n*.94;
      const top=Math.floor(-14*size+Math.sin(j/12)*1.7+h*n);
      const bottom=Math.floor(15*size+(j<36?2:0)+h*n);
      rect('#0a224a',u,top,1,bottom-top+1);
      rect('#183764',u,top+1,1,Math.max(1,Math.floor((bottom-top)*.49)));
      rect('#4385a5',u,top,1,1);
      if(j<68){
        const chin=Math.floor(bottom-(j<32?j*.22+2:(69-j)*.25));
        rect('#8dbfd2',u,chin,1,bottom-chin);
        if(j%4===0)rect('#5296af',u,chin,1,bottom-chin);
        if(j<17)dot('#05182f',u,chin-2);
      }
    }
    for(let j=0;j<25;j++){
      const v=Math.floor(7+j*.56+Math.sin(phase)*j/6);
      rect('#0a2146',-11+j,v,1,9-Math.floor(j/3));
      dot('#66a8bb',-11+j,v+8-Math.floor(j/3));
    }
    rect(ink,-29,3,4,3);dot(foam,-28,3);
    for(let j=0;j<15;j++)dot('#72a8bb',-28+(j*7)%47,-5+(j*11)%6);
    g.restore();
  }
  function jelly(u,y,c,t){
    const v=Math.round(y+Math.sin(t/800+u)*3);
    glow(c,u,v,14);
    for(let j=-7;j<=7;j++){
      const h=Math.round(Math.sqrt(49-j*j));
      rect(c+'ad',u+j,v-h,1,h+1);dot(foam,u+j,v-h);
      if(j%3===0){
        const len=11+Math.round(4*Math.cos(j+u));
        for(let k=0;k<len;k++)dot(c,u+j+Math.sin(t/420+k/3+j)*1.3,v+k);
      }
    }
    rect(foam,u-6,v,13,1);rect('#ffffffac',u-3,v-4,2,3);
  }
  function deck(t){
    for(let v=0;v<109;v++){
      const w=Math.floor(12+Math.max(0,30-v)*1.15+Math.max(0,v-75)*.7);
      for(const side of [0,1]){
        const u=side?240-w:0;
        rect(ink,u,v,w,1);rect(shell,side?u+3:0,v,w-3,1);
        rect(rim,side?u+4:w-6,v,2,1);
        if(v%14<2)rect(blue,side?u+6:w-9,v,2,1);
      }
    }
    rect(ink,0,0,240,5);rect(rim,0,5,240,1);
    for(let j=0;j<5;j++)rect(j<=r.i?lamp:rim,97+j*10,1,7,2);
    rect(ink,0,97,240,47);rect(rim,0,99,240,2);rect(shell,0,102,240,22);
    rect('#263a58',0,122,240,13);
    for(let u=0;u<240;u+=14)rect(rim,u,139,10,2);
    for(const u of [5,173]){
      rect(ink,u,86,62,43);rect(shell,u+2,88,58,32);rect(rim,u+4,90,54,25);rect('#07192e',u+5,91,52,23);
      for(let j=0;j<12;j++)rect(j%3?rim:lamp,u+6+4*j,118,3,2);
      for(let j=0;j<4;j++)rect(j%2?pink:blue,u+13+j*9,123,6,2);
    }
    const sweep=t/570;
    for(const d of [4,8,10])for(let k=0;k<55;k++)dot('#33717d',36+Math.cos(k)*d,103+Math.sin(k)*d);
    for(let k=0;k<11;k++)dot(mint,36+k*Math.cos(sweep),103+k*Math.sin(sweep));
    for(let j=0;j<r.pins.length;j++)rect(sun,29+j*11,99+j*7,2,2);
    for(let j=0;j<24;j++){
      const height=Math.round(3+Math.sin(j*.45+sweep)*2+Math.abs(Math.sin(j*.85-sweep))*5);
      rect(j%5?lamp:foam,181+2*j,103-height,1,height*2);
    }
    for(const u of [76,154]){rect(rim,u,102,10,14);rect(lamp,u+2,104,6,9);glow(lamp,u+5,109,12);}
    rect(ink,84,120,73,6);rect(lamp,90,122,60,1);
    g.save();g.translate(100,74);OperatorArt.sprite(g,operator.look,operator.level,t);g.restore();
    rect(ink,84,128,72,16);Px.text(g,r.signed?'FILED':r.linked?'LINKED':'LISTEN',120,131,lamp,'c');
  }
  let tick=-1;
  return (_,t)=>{
    const n=Math.floor(t/80);
    if(tick===n)return;
    tick=n;g.drawImage(bg,0,0);whale(t);
    for(let j=0;j<12;j++){
      const u=(j*17+Math.floor(t/118))%260-10, v=61+(j*23)%16;
      rect('#07294a',u,v,5,2);rect('#07294a',u-2,v-1,2,4);dot(blue,u+4,v);
    }
    for(let j=0;j<24;j++){
      const u=19+(j*61)%202+Math.sin(t/540+j)*1.7,v=100-(j*47+Math.floor(t/95))%100;
      rect('#adffff96',u,v,2,1);dot('#adffff90',u-1,v+1);
    }
    jelly(44,49,pink,t);jelly(198,32,mint,t);
    if(r.signed)jelly(177,61,pink,t);
    deck(t);
  };
};
