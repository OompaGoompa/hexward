/* Street-level pixel map. Coordinates are the feet of a character.
   Keep walls, equipment and walking paths on the same 16px grid. */
window.RoamArt=(function(){
  'use strict';
  const R=Roam,M=MeridianArt,ink='#091329',navy='#162747',steel='#486385',ice='#acf1ff',
    white='#fff1cc',mint='#68ffe2',gold='#ffd16a',pink='#ff7970',violet='#cda1ff';
  const feet=p=>[p.x*16+8,p.y*16+15];
  const look=i=>({cut:0,gear:1,jacket:[3,2,1,0][i],buddy:0,...R.sites[i]});
  function scene(cv,game){
    const s=game.roam,i=s.area,c=R.sites[i],inside=s.room,accent=[mint,violet,gold,pink][i];
    const v=M.view(game,i),bg=M.backdrop(v),g=cv.getContext('2d'),{r,dot,disc,glow}=M.paint(g);
    const points=R.points(s),objects=R.props(s);
    g.imageSmoothingEnabled=false;
    const face=document.createElement('canvas');face.width=66;face.height=52;
    function person(x,y,player,t,walk,left){
      const ctx=face.getContext('2d');ctx.clearRect(0,0,66,52);
      OperatorArt.sprite(ctx,player?game.operator.look:look(i),player?game.operator.level:0,t,player,walk?'walk':'');
      r(ink,x-8,y-1,16,3);r(player?mint:accent,x-6,y+1,12,1);
      g.save();g.translate(x,y-24);if(left)g.scale(-1,1);
      g.drawImage(face,-10,0,33,26);g.restore();
    }
    function tag(text,x,y,col){
      const w=text.length*6+6;
      r(ink,x-w/2,y,w,12);r(col,x-w/2,y,w,1);Px.text(g,text,x,y+3,col,'c');
    }
    function building(x,loans,t){
      const colour=loans?'#42548a':['#207884','#755689','#b15a49','#834769'][i],light=loans?ice:accent;
      const y=loans?38:43;
      r(ink,x+2,y,76,97-y);r(colour,x+4,y,72,92-y);
      r(ink,x,y-3,80,5);r(light,x+1,y-3,78,1);
      for(let k=0;k<5;k++){
        const u=x+7+14*k;r(navy,u,y+5,10,10);r(k===2?gold:ice,u+1,y+6,7,7);
        r(colour,u+4,y+5,1,10);r(ink,u,y+9,10,1);
      }
      if(loans){
        r(ink,x+35,17,10,19);r(steel,x+37,20,6,14);
        for(let k=0;k<5;k++){r(ink,x+37-k*4,23+k*2,6+k*8,2);r(light,x+37-k*4,22+k*2,6+k*8,1);}
        dot(gold,x+40,16);glow(gold,x+40,16,7);
      }else if(i===1){
        for(let k=0;k<15;k++)r(k%2?white:'#cf9a81',x+38-k*2,25+k,4+k*4,1);
      }else if(i===2){
        for(let k=0;k<3;k++)for(let j=0;j<5;j++)r(j%2?white:'#c65548',x+9+20*k,17+j*5,10,5);
      }else{
        r(ink,x+38,16,2,25);r(light,x+40,17,19,8);r(ink,x+40,21,12,1);
        if(i===3)glow(pink,x+39,16,12);
      }
      r(navy,x+6,60,68,31);
      for(const u of [x+8,x+55]){
        r(ink,u,70,17,19);r('#23638a',u+1,71,15,16);r(light,u+1,71,15,3);
        r(steel,u+1,78,15,2);r(navy,u+7,74,2,14);r(white,u+4,80,2,4);
      }
      for(let k=0;k<12;k++)r(k%2?colour:light,x+4+k*6,62,6,6);
      tag(loans?'LOANS':c.shop.toUpperCase(),x+40,52,white);
      r(ink,x+28,69,24,27);r('#2b4559',x+30,72,20,21);r(ink,x+32,73,16,20);
      r(light,x+35,74,10,2);r(light,x+31,92,18,2);r(steel,x+26,95,28,2);
      glow(light,x+40,91,13);
    }
    function outside(t,tick){
      g.drawImage(bg,0,0);M.street(g,v,t);
      r(ink,0,64,240,144);
      for(let y=4;y<13;y++)for(let x=0;x<15;x++){
        const u=16*x,b=16*y;
        r((x+y)%2?'#3c5275':'#364d70',u,b,16,16);
        r('#526789',u,b,15,1);r('#2c4264',u,b+1,1,15);
        if((x*5+y)%7===0)r('#7392ab',u+5,b+12,7,1);
      }
      r('#192c49',0,148,240,26);
      for(let k=0;k<15;k++){
        r('#3e5980',16*k,149,15,24);r('#7b8eac',16*k,149,15,1);
        r(ice,16*k+4,160,8,1);
      }
      for(const u of [31,191])for(let k=0;k<6;k++)r('#a4b6c6',u,150+k*4,18,2);
      r(navy,0,199,240,9);r(steel,0,200,240,1);r(accent,0,205,240,1);
      for(let k=0;k<16;k++)r(ink,k*16,201,3,6);
      for(const x of [87,152]){
        r(ink,x-1,58,3,50);r(ink,x-4,55,9,11);r(gold,x-2,57,5,7);glow(gold,x,61,16);
      }
      building(0,false,t);building(160,true,t);
      for(let k=0;k<10;k++)r(k%2?accent:gold,81+k*8,42+Math.round(5*Math.sin(k*.35)),3,4);
      for(let k=0;k<9;k++)r('#acc2ef44',(k*79+31)%220,100+(k*51)%96,6+(tick+k)%6,1);
    }
    function interior(t,tick){
      const trim=inside===2?ice:accent;
      r(navy,0,0,240,208);
      for(let j=0;j<15;j++){
        r('#324969',j*16,0,15,96);
        for(let y=6;y<12;y++)r((y+j)%2?'#293f5c':'#304864',16*j,16*y,15,15);
      }
      r(trim,0,9,240,2);r(ink,0,90,240,6);r(trim,0,91,240,1);
      g.drawImage(bg,40,0,160,62,40,19,160,62);
      for(let j=0;j<5;j++)r(navy,40+39*j,19,4,63);
      r(ink,39,78,162,5);tag(inside===2?'LOAN OFFICE':c.room.toUpperCase(),120,5,trim);
      for(const x of [6,204]){
        r(ink,x,18,30,66);
        for(let j=0;j<7;j++){
          r(steel,x+2,21+j*9,26,7);
          for(let k=0;k<4;k++)r((k+j*3+tick)%12?navy:trim,x+4+k*6,22+j*9,4,4);
        }
      }
      if(inside===1){
        if(i===1){glow(white,120,52,30);disc(white,120,52,18);disc('#caaf99',113,47,5);disc('#caaf99',126,59,4);}
        if(i===2)for(let j=0;j<4;j++){const x=48+(tick+j*35)%135;r('#7a392b',x,60,17,18);r(gold,x+2,61,14,15);r(white,x+7,61,3,8);}
        if(i===3){r(ink,62,32,116,37);for(let k=0;k<27;k++){const h=Math.round(Math.abs(13*Math.sin(t/220+k*.7)));r(accent,67+k*4,50-h,2,1+2*h);}}
        if(i===0){r(ink,83,34,74,34);tag('GULL POINT',120,37,ice);Px.text(g,v.held?'06:10':'06:40',120,54,gold,'c');}
      }else{
        for(let k=0;k<7;k++){
          const x=52+20*k;r(ink,x,38,18,42);
          for(let j=0;j<4;j++){r(steel,x+1,40+10*j,16,8);r(white,x+6,42+10*j,6,2);}
        }
      }
      r(ink,0,192,240,16);r(trim,0,192,240,1);
      for(const x of [0,224])r(ink,x,96,16,96);
      r(navy,69,131,102,46);r(trim,72,134,96,1);r(trim,72,173,96,1);
      for(let j=0;j<4;j++)r(trim,118-2*j,147+j*3,4+4*j,2);
    }
    function object(x,y,type){
      r(ink,x-9,y-2,18,4);
      if(type==='rack'){Px.sprite(g,'server',x-8,y-16);return;}
      r(ink,x-3,y-18,6,18);r('#c28361',x-2,y-16,2,15);
      for(let j=0;j<3;j++){
        disc('#082937',x,y-12-j*6,10-j*2);disc('#187064',x,y-14-j*6,9-j*2);
        r('#61cca0',x-5+j,y-19-j*5,6-j,2);
      }
    }
    function drawPoint(p,t){
      const [x,y]=feet(p);
      if(p.id==='talk')person(x,y,false,t,false,false);
      if(p.id==='crate'){
        const taken=R.has(s,i);r(ink,x-10,y-15,20,16);r(taken?steel:'#cf753d',x-8,y-13,16,12);
        r(taken?ice:gold,x-8,y-12,16,4);r(ink,x-8,y-8,16,2);r(white,x-2,y-9,4,5);
        if(!taken)glow(gold,x,y-10,14);
      }
      if(p.id==='tram'){r(ink,x-2,y-20,4,22);r(ink,x-9,y-22,18,14);Px.text(g,'T',x,y-19,ice,'c');r(ice,x-6,y-8,12,1);}
      if(p.id==='desk'){r(ink,x-16,y-9,32,10);r(steel,x-15,y-8,30,7);Px.sprite(g,'pc',x-8,y-24);tag(inside===1?'TAG':'FILES',x,y-38,gold);}
      if(p.id==='exit')tag('EXIT',x,y-13,gold);
    }
    return (t,pos,goal,path)=>{
      const tick=Math.floor(t/90);
      if(inside)interior(t,tick);else outside(t,tick);
      let {x,y}=s;
      for(const d of path){x+=R.directions[d][0];y+=R.directions[d][1];r(mint,x*16+7,y*16+11,3,2);}
      const drawables=objects.map(([x,y,type])=>({x,y,type})).concat(points,[pos]);
      for(const p of drawables.sort((a,b)=>a.y-b.y)){
        const [u,b]=feet(p).map(Math.round);
        if(p===pos)person(u,b,true,t,pos.walk,pos.left);
        else if(p.type)object(u,b,p.type);
        else drawPoint(p,t);
      }
      for(const p of points){
        const [u,b]=feet(p),focus=p.id===goal;
        if(p.id==='talk')tag(c.name.toUpperCase(),u,b-39,white);
        if(focus||p.id==='talk'&&!goal){
          const h=b-({talk:51,desk:51,exit:34,tram:36,crate:30}[p.id]||23)+Math.round(Math.sin(t/180)*2);
          const col=focus?gold:mint;
          glow(col,u,h,11);
          for(let j=0;j<5;j++){r(ink,u-6+j,h+j,13-2*j,3);r(col,u-5+j,h+j,11-2*j,2);}
        }
      }
      if(!inside&&v.storm)for(let j=0;j<63;j++)r('#c8eafa88',j*53%240,(j*31+tick*5)%208,1,4);
    };
  }
  return {scene,look};
})();
