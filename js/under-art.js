/* Platform 09, the disused siding beneath Port Meridian. */
window.UnderArt=function(cv,game){
  'use strict';
  const g=cv.getContext('2d'),s=game.under,U=Underground;
  const {r,glow,disc,dot}=MeridianArt.paint(g),dark='#060d20',ink='#11132e',iron='#2a3558',
    edge='#596790',snow='#e8feff',red='#ff607d',gold='#ffcb61',mint='#58f9cd';
  const colours=[['#56eaff','#2685b8','#174067'],['#ffb055','#e75b61','#592544'],['#f18fff','#9344f5','#3c227d']];
  const [light,mid,low]=colours[s.room[0]],wall=s.room[2],desk=s.room[1];
  const text=(msg,x,y,c)=>Px.text(g,msg,x,y,c,'c');
  function line(x,y,u,v,c){
    const n=Math.max(Math.abs(x-u),Math.abs(y-v));
    for(let j=0;j<=n;j++)dot(c,Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n));
  }
  function wallArt(t){
    r(dark,69,26,102,45);r(low,71,28,98,41);
    for(let j=0;j<10;j++)r(iron,74+j*10,28,1,41);
    if(wall===0){
      for(let j=0;j<3;j++){
        const c=[gold,mint,red][j],y=36+j*8,x=86+j*21;
        r(c,74,y,x-74,2);line(x,y,x+10,y+10,c);line(x,y+1,x+10,y+11,c);r(c,x+10,y+10,156-x,2);
        for(const u of [80,151,162]){disc(dark,u,u===80?y:y+10,3);dot(snow,u,u===80?y:y+10);}
      }
    }else if(wall===1){
      disc(gold,140,45,13);glow(red,140,45,22);
      for(let j=0;j<15;j++){
        const x=72+6*j,y=36+(17*j)%20;
        r(dark,x,y,6,68-y);r(mid,x,y,1,68-y);
        for(let u=y+2;u<66;u+=4)r((j+u)%3?light:gold,x+2,u,2,1);
      }
    }else{
      for(let j=0;j<38;j++)dot(snow,72+j*37%96,29+j*23%38);
      for(const d of [-1,1]){
        let x=120,y=57;
        for(const [a,b] of [[10,46],[16,50],[29,36],[42,33],[34,58],[20,55],[0,64]]){
          const u=120+a*d;line(x,y,u,b,light);disc(snow,u,b,1);glow(light,u,b,6);x=u;y=b;
        }
      }
    }
    for(let j=0;j<2;j++)r('#b0ffff25',71,29+(Math.floor(t/95)+j*2)%39,98,1);
  }
  function consoleRack(x,t){
    r(dark,x,56,23,36);r(iron,x+2,57,19,32);
    for(let k=0;k<5;k++){
      r(ink,x+3,59+k*6,17,5);r(k%2?light:mid,x+4,60+k*6,8,1);
      dot((k+Math.floor(t/340))%3?mint:red,x+17,61+k*6);
    }
  }
  function deskArt(t){
    r(dark,73,88,94,26);r(iron,76,91,88,19);r(mid,76,93,88,1);
    for(let j=0;j<9;j++)r(ink,82+j*9,99,6,8);
    r(dark,68,85,104,9);r(light,69,85,102,2);
    for(const x of [78,130]){
      if(desk===2){
        r(iron,x,82,32,3);r(light,x+4,82,24,2);
        for(let j=0;j<12;j++)r('#93fdff35',x+4+j/2,81-j,24-j,1);
        const h=61+Math.round(2*Math.sin(t/450));
        for(const d of [-1,1]){
          for(const y of [h,h+10]){
            line(x+16,y,x+16+12*d,y+5,light);line(x+16+12*d,y+5,x+16,y+10,snow);
          }
          r(light,x+16+d*12,h+5,1,11);
        }
        r(snow,x+16,h+10,1,10);glow(light,x+16,h+10,15);
      }else{
        r(dark,x+12,78,9,7);r(edge,x+7,83,19,2);
        r(dark,x-1,57,35,24);r(iron,x+1,58,31,21);r(ink,x+3,60,27,16);
        if(!desk)for(let k=0;k<4;k++)r(k%2?mint:light,x+5,62+k*3,6+(k*9+x+Math.floor(t/370))%16,1);
        else for(let k=0;k<24;k++){const n=1+Math.floor(6*Math.abs(Math.sin(k*.33+t/340)));r(k%2?light:mint,x+4+k,68-n,1,2*n);}
        dot(mint,x+27,77);glow(light,x+16,68,12);
      }
    }
  }
  let last=-1;
  g.imageSmoothingEnabled=false;
  return (_,t)=>{
    const tick=Math.floor(t/66);if(tick===last)return;last=tick;
    r(dark,0,0,240,144);
    for(let j=0;j<10;j++)r(iron,0,12+j*7,240,1);
    for(let j=0;j<4;j++){
      const x=(tick*2+j*78)%312-76;
      r(iron,x,33,74,39);r(edge,x,36,74,3);r(mid,x,58,74,5);
      for(let q=0;q<5;q++){r(ink,x+4+14*q,41,12,15);r(q%3?light:gold,x+5+14*q,42,10,10);r(iron,x+9+14*q,42,1,10);}
      r(dark,x,67,74,4);
    }
    r(ink,60,11,120,75);wallArt(t);
    r(iron,0,83,240,61);
    for(let j=0;j<22;j++)line(120+(j-11)*9,83,120+(j-11)*21,143,ink);
    for(const y of [86,91,99,111,126,142]){r(ink,0,y,240,2);r(edge,0,y+2,240,1);}
    r(dark,0,78,240,9);r(light,0,79,240,1);
    for(let u=0;u<30;u++)r(gold,8*u,83,5,2);
    for(const d of [-1,1]){
      const x=120+d*64;
      r(dark,x-5,0,11,90);r(iron,x-3,0,7,87);r(mid,x-2,20,4,48);r(light,x-1,21,2,45);
      for(const y of [24,50,64])r(ink,x-4,y,9,3);
      for(let j=0;j<39;j++){
        const u=x+d*j,y=3+Math.floor(j*j/42);
        r(dark,u,y,1,10);r(edge,u,y+3,1,2);r(mid,u,y+7,1,2);
      }
      consoleRack(120+d*107-11,t);
      glow(light,x,44,18);
      for(let k=0;k<6;k++){
        const u=d<0?k*6:211+k*5;r(dark,u,118+k*4,28,5);r(edge,u,118+k*4,28,1);
      }
      line(d<0?0:240,103,d<0?36:204,128,light);
    }
    r(iron,0,4,240,5);r(edge,0,5,240,1);
    for(let j=0;j<12;j++)r(ink,20*j,0,3,14);
    for(const u of [14,178]){r(mid,u,13,48,4);r(light,u+3,14,42,2);glow(light,u+23,16,16);}
    r(dark,74,5,92,21);r(mid,75,6,90,1);r(light,75,23,90,1);text('PLATFORM 09',120,12,snow);
    deskArt(t);
    for(const [x,n] of [[44,0],[196,1]]){
      r(dark,x-16,103,32,4);g.save();g.translate(x-20,59);
      OperatorArt.sprite(g,U.teams[n].look,0,t+400*n,false,s.partner===n?'cheer':'inspect');g.restore();
      r(dark,x-25,108,50,12);text(U.teams[n].name.toUpperCase(),x,110,U.teams[n].colour);
    }
    r(ink,72,120,96,21);r(mid,75,122,90,16);r(low,78,124,84,12);
    r(dark,99,130,42,4);g.save();g.translate(100,85);
    OperatorArt.sprite(g,game.operator.look,game.operator.level,t,true,U.slot(s)===3?'cheer':'');g.restore();
    for(let j=0;j<3;j++){
      const col=s.best[j]===30?gold:s.best[j]?mint:edge;
      r(dark,85+j*26,140,18,4);r(col,87+j*26,141,14,2);
    }
  };
};
