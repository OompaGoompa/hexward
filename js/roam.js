/* A street and two rooms per district. Movement, touch routing and tests
   all use the same collision map. Every alert is reproducible from the save. */
window.Roam=(function(){
  'use strict';
  const sites=ROAM_SITES,cases=ROAM_CASES;
  const freshRun=()=>({round:0,steps:0,clues:0,linked:false,closed:false,gear:false,walked:0,call:0});
  const fresh=()=>({seed:1+Math.floor(Math.random()*999999),area:0,room:0,x:7,y:11,runs:sites.map(freshRun)});
  const local=s=>s.runs[s.area],has=(s,i)=>s.runs[i].gear,count=s=>s.runs.filter(a=>a.gear).length;
  const total=s=>s.runs.filter(a=>a.closed||a.round).length;
  const calls=s=>s.runs.filter(a=>a.call===3).length;
  const training=s=>total(s)||calls(s)?['Free Roam · '+total(s)+'/4 patrols · '+count(s)+'/4 tools · '+calls(s)+'/4 calls']:[];
  function callAt(s){return new Eng.World(s.seed+53*s.area).int(6,12);}
  function answer(g,stage,n){
    const a=local(g.roam);
    if(a.call!==stage||![1,2].includes(stage)||n!==0)return false;
    if(++a.call===3)g.credits+=75;
    return true;
  }
  const valid=i=>Number.isInteger(i)&&i>=0&&i<4;
  const directions=[[0,-1],[1,0],[0,1],[-1,0]];
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  function packet(s){
    const i=s.area,a=local(s),c=sites[i],rng=new Eng.World(s.seed+821*i+3097*a.round);
    const kind=(new Eng.World(s.seed).shuffle([0,1,2,3])[i]+a.round)%4;
    const threshold=rng.int(2,5),tag='PM-'+rng.int(1100,9890),site=c.area;
    const other=sites[(i+1+rng.int(0,2))%4].area;
    const hour=rng.int(9,17),time=h=>String(h).padStart(2,'0')+':00';
    const observed=time(hour),start=time(hour-2),end=time(hour+2);
    const row=(n,serial,area,until)=>({id:'L'+n,serial,area,start,end:until});
    const num=rng.int(101,877),serial=j=>'PM-'+(+tag.slice(3)+j);
    const rows=rng.shuffle([row(num,kind===3?serial(3):tag,kind===2?other:site,kind===1?observed:end),
      row(num+1,serial(1),site,end),row(num+2,serial(2),other,observed)]);
    const ticket='T-'+rng.int(100,999),bay=c.shop+' '+rng.int(1,6);
    return {kind,threshold,site,ticket,bay,tag,observed,rows,match:kind===3?'none':'L'+num,
      actions:rng.shuffle([0,1,2,3])};
  }
  const awake=s=>local(s).steps>=packet(s).threshold;
  function dispatch(s){local(s).steps=packet(s).threshold;}
  function points(s){
    const c=sites[s.area];
    if(s.room)return [
      {id:'desk',x:s.room===1?4:10,y:6,label:s.room===1?'Read tag':'Read register'},
      {id:'exit',x:7,y:12,label:'Exit'}];
    return [
      {id:'shop',x:2,y:5,label:c.shop},
      {id:'records',x:12,y:5,label:'Loans'},
      {id:'talk',x:[7,6,8,7][s.area],y:8,label:c.name},
      {id:'crate',x:12,y:10,label:'Locker'},
      {id:'tram',x:2,y:11,label:'Tram'}];
  }
  function props(s){
    if(s.room)return [[2,8,'plant'],[12,8,'plant'],[6,6,'rack'],[8,6,'rack'],[s.room===1?10:4,6,'rack']];
    return [[[4,8],[10,8]],[[3,8],[9,9]],[[5,9],[11,7]],[[4,7],[10,9]]][s.area]
      .map(([x,y])=>[x,y,s.area===2?'rack':'tree']);
  }
  function open(s,x,y){
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=15||y>12)return false;
    if(s.room?(x<1||x>13||y<6||y===12):(y<6&&!(y>=4&&x>=6&&x<=8)))return false;
    return !points(s).some(p=>p.x===x&&p.y===y)&&!props(s).some(([u,v])=>x===u&&y===v);
  }
  function route(s,target,adjacent=true){
    const queue=[{x:s.x,y:s.y,path:[]}],seen=new Set([s.y*15+s.x]);
    for(const p of queue){
      if(distance(p,target)===(adjacent?1:0))return p.path;
      directions.forEach(([dx,dy],d)=>{
        const x=p.x+dx,y=p.y+dy,k=y*15+x;
        if(seen.has(k)||!open(s,x,y))return;
        seen.add(k);queue.push({x,y,path:p.path.concat(d)});
      });
    }
    return null;
  }
  function move(s,d){
    if(!valid(d))return false;
    const [dx,dy]=directions[d];
    if(!open(s,s.x+dx,s.y+dy))return false;
    s.x+=dx;s.y+=dy;const a=local(s);
    if(!awake(s))a.steps++;
    if(!a.call&&++a.walked>=callAt(s))a.call=1;
    return true;
  }
  const near=(s,id)=>points(s).some(p=>p.id===id&&distance(p,s)===1);
  function enter(s,id){
    if(!near(s,id)||!['exit','shop','records'].includes(id))return false;
    if(id==='exit'){s.x=s.room===1?2:12;s.y=7;s.room=0;}
    else{s.room=id==='shop'?1:2;s.x=7;s.y=10;}
    return true;
  }
  function travel(s,i){
    if(!valid(i)||i===s.area||(!has(s,1)&&!near(s,'tram')))return false;
    s.area=i;s.room=0;s.x=2;s.y=10;return true;
  }
  function collect(s,id){
    const a=local(s);
    if(!awake(s)||a.closed)return false;
    if(id==='talk'&&(near(s,id)||has(s,3)))a.clues|=1;
    else if(id==='desk'&&near(s,id))a.clues|=1<<s.room;
    else return false;
    return true;
  }
  function link(s,id){
    const a=local(s);
    if(a.clues!==7||a.linked||id!==packet(s).match)return false;
    a.linked=true;return true;
  }
  function resolve(g,n){
    const s=g.roam,a=local(s);
    if(!a.linked||a.closed||n!==packet(s).kind)return false;
    a.closed=true;if(!a.round)g.credits+=300;
    return true;
  }
  function loot(s){
    if(!near(s,'crate')||!local(s).closed||has(s,s.area))return false;
    local(s).gear=true;return true;
  }
  function replay(s){
    const a=local(s);
    if(!a.closed||!a.gear)return false;
    s.runs[s.area]={...freshRun(),round:a.round+1,gear:true,walked:a.walked,call:a.call};return true;
  }
  function goal(s){
    const a=local(s);
    if(!awake(s))return '';
    if(s.room&&!(a.clues&(1<<s.room)))return 'desk';
    const id=a.closed?(a.gear?'tram':'crate'):!(a.clues&1)?'talk':!(a.clues&2)?'shop':!(a.clues&4)?'records':'file';
    if(!s.room||id==='file')return id;
    return (id==='shop'&&s.room===1)||(id==='records'&&s.room===2)?'desk':'exit';
  }
  function normalize(raw){
    const s=fresh();
    if(!raw)return s;
    if(Number.isInteger(raw.seed)&&raw.seed>0&&raw.seed<=999999)s.seed=raw.seed;
    s.runs.forEach((a,i)=>{
      const r=raw.runs?.[i];if(!r)return;
      s.area=i;
      if(Number.isInteger(r.walked)&&r.walked>0)a.walked=Math.min(r.walked,callAt(s));
      if(a.walked===callAt(s))a.call=[2,3].includes(r.call)?r.call:1;
      if(Number.isInteger(r.round)&&r.round>0&&r.round<=1000000)a.round=r.round;
      if(Number.isInteger(r.steps)&&r.steps>=0)a.steps=Math.min(r.steps,packet(s).threshold);
      if(awake(s)&&Number.isInteger(r.clues)&&r.clues>=0&&r.clues<=7)a.clues=r.clues;
      a.linked=a.clues===7&&r.linked===true;
      a.closed=a.linked&&r.closed===true;
      a.gear=a.round>0||(a.closed&&r.gear===true);
    });
    s.area=valid(raw.area)?raw.area:0;
    if([1,2].includes(raw.room))s.room=raw.room;
    if(open(s,raw.x,raw.y)){s.x=raw.x;s.y=raw.y;}
    return s;
  }
  return {sites,cases,fresh,normalize,local,has,count,total,calls,answer,training,packet,awake,dispatch,points,props,open,route,
    directions,distance,move,near,enter,travel,collect,link,resolve,loot,replay,goal};
})();
