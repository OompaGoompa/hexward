window.Underground=(function(){
  'use strict';
  const {teams,rounds,decor}=UNDERGROUND_LEAGUE;
  const windows=[2,5,10];
  const draft=()=>({rule:[0,0,0,0,0],tested:false,locked:false});
  const fresh=()=>({season:1,partner:-1,final:-1,results:[],best:[0,0,0],room:[0,0,0],
    endings:0,desk:draft()});
  const rep=s=>s.best.reduce((a,b)=>a+b,0);
  const cleared=s=>s.best.filter(Boolean).length;
  const training=s=>rep(s)?['Underground · '+cleared(s)+'/3 rounds · '+rep(s)+'/90 reputation']:[];
  const slot=s=>s.results.length;
  const stage=s=>[0,s.partner<0?-1:s.partner+1,s.final<0?-1:s.final+3][slot(s)]??-1;
  const active=s=>stage(s)>=0;
  const options=c=>[[c.unit,c.group],['All copies','Unique IDs'],windows.map(n=>n+' min'),['2','3','4'],['All runs','Live only']];
  const sizes=[2,2,3,3,2],valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
  const validRule=r=>Array.isArray(r)&&r.length===5&&sizes.every((m,i)=>valid(r[i],m));
  const policy=c=>[c.by,1,windows.indexOf(c.minutes),c.limit-2,1];
  function choose(s,n){
    if(!valid(n,2)||active(s))return false;
    if(slot(s)===1)s.partner=n;
    else if(slot(s)===2)s.final=n;
    else return false;
    return true;
  }
  function tune(s,j,n){
    if(!active(s)||s.desk.locked||!valid(j,5)||!valid(n,sizes[j]))return false;
    if(s.desk.rule[j]!==n){s.desk.rule[j]=n;s.desk.tested=false;}
    return true;
  }
  // Rows in one trace belong to one exercise. A retry retains both the
  // original minute and event ID. Never merge events from different traces.
  function build(index,season,mode){
    const c=rounds[index],rng=new Eng.World(647*season+91*index+mode*37);
    const m=c.minutes,k=c.limit;
    function trace(kind){
      const at=rng.int(1,34),base=rng.int(110,879),u=rng.int(1,6),group=rng.pick(['A','B','C']);
      const rows=[];
      function add(offset,unit=u,zone=group,live=true){
        rows.push({minute:at+offset,id:'E'+(base+rows.length),unit:c.unit+' '+unit,group:c.group+' '+zone,live});
      }
      for(let j=0;j<k-1;j++)add(j);
      switch(kind){
        case 'copy': rows.push({...rows[0]});break;
        case 'exercise': add(2,u,group,false);break;
        case 'split': add(2,u+1);break;
        case 'other': add(2,u+1,'D');break;
        case 'late': add(m+1);break;
        case 'boundary': add(m);break;
        case 'burst': add(2);add(2);break;
        case 'rolling':
          add(m+2);for(let j=1;j<k;j++)add(m+2+j);
          rows.push({...rows[0]});add(m+1,u,group,false);
          add(m+5,u+2,'D');if(rng.int(0,1))add(m+6);break;
      }
      return rows.sort((a,b)=>a.minute-b.minute);
    }
    const kinds=[['copy','burst','exercise','split'],['late','burst','split','exercise','other','boundary','copy','rolling'],['rolling']][mode];
    return rng.shuffle(kinds).map((kind,n)=>({name:['Lab ','Heat ','Replay '][mode]+(n+1),rows:trace(kind)}));
  }
  function alarm(rows,rule){
    const [by,unique,window,threshold,live]=rule,seen=new Set(),queues=new Map();
    for(const e of rows){
      if(live&&!e.live||unique&&seen.has(e.id))continue;
      seen.add(e.id);
      const key=by?e.group:e.unit;
      const times=(queues.get(key)||[]).filter(t=>e.minute-t<=windows[window]);
      times.push(e.minute);queues.set(key,times);
      if(times.length>=threshold+2)return e.minute;
    }
    return null;
  }
  function grade(traces,c,rule){
    let missed=0,extra=0,hits=0;
    const list=traces.map(t=>{
      const want=alarm(t.rows,policy(c)),got=alarm(t.rows,rule);
      if(want!==null){if(got===null)missed++;else hits++;}
      else if(got!==null)extra++;
      return {want,got};
    });
    return {missed,extra,hits,points:Math.max(0,100-15*missed-10*extra),list};
  }
  function race(index,season,rule){
    const c=rounds[index],traces=build(index,season,1),fast=policy(c),quiet=policy(c);
    fast[1]=0;quiet[3]++;
    const entries=[rule,fast,quiet].map(r=>grade(traces,c,r));
    const [player,...others]=entries,win=others.every(e=>e.points<player.points);
    const gain=10+(player.points>=80?10:0)+(win?10:0);
    return {entries,traces,gain,win};
  }
  function test(s){
    if(!active(s)||s.desk.locked)return false;
    s.desk.tested=true;return true;
  }
  function lock(s){
    if(!active(s)||s.desk.locked||!s.desk.tested)return false;
    s.desk.locked=true;return true;
  }
  function finish(g,minute){
    const s=g.under,i=stage(s),n=slot(s);
    if(!active(s)||!s.desk.locked)return null;
    const c=rounds[i],e=build(i,s.season,2)[0];
    if(alarm(e.rows,policy(c))!==minute)return null;
    const {gain}=race(i,s.season,s.desk.rule),pay=s.best[n]?0:400;
    const delta=Math.max(0,gain-s.best[n]);
    s.best[n]+=delta;s.results.push(s.desk.rule.slice());s.desk=draft();g.credits+=pay;
    if(slot(s)===3)s.endings|=1<<(2*s.partner+s.final);
    return {pay,delta};
  }
  function board(s){
    const totals=[0,0,0];
    s.results.forEach((rule,n)=>race([0,s.partner+1,s.final+3][n],s.season,rule).entries.forEach((e,i)=>totals[i]+=e.points));
    return totals;
  }
  // Rebuild a finished round from its committed rule. Never reopen its
  // controls or mutate the current heat when studying previous results.
  function archive(s,n){
    if(!valid(n,slot(s)))return null;
    return {...s,results:s.results.slice(0,n),desk:{rule:s.results[n].slice(),tested:true,locked:true}};
  }
  function style(s,j,n){
    if(!valid(j,3)||!valid(n,3)||n===2&&rep(s)<decor[j].gate)return false;
    s.room[j]=n;return true;
  }
  function again(s){
    if(slot(s)!==3)return false;
    s.season++;s.partner=s.final=-1;s.results=[];s.desk=draft();return true;
  }
  function normalize(raw){
    const s=fresh();
    if(!raw)return s;
    if(Number.isInteger(raw.season)&&valid(raw.season-1,1000000))s.season=raw.season;
    if(s.season>1&&Array.isArray(raw.best)&&raw.best.length===3&&raw.best.every(n=>[10,20,30].includes(n))){
      s.best=raw.best.slice();
      if(valid(raw.endings,16))s.endings=raw.endings;
    }else s.season=1;
    for(let j=0;j<3;j++){
      if(j===1)choose(s,raw.partner);
      if(j===2)choose(s,raw.final);
      const r=raw.results?.[j];if(!active(s)||!validRule(r))break;
      s.best[j]=Math.max(s.best[j],race(stage(s),s.season,r).gain);s.results.push(r.slice());
    }
    if(slot(s)===3)s.endings|=1<<(2*s.partner+s.final);
    if(active(s)&&validRule(raw.desk?.rule)){
      s.desk.rule=raw.desk.rule.slice();
      if(raw.desk.tested===true)test(s);
      if(raw.desk.locked===true)lock(s);
    }
    for(let j=0;j<3;j++)style(s,j,raw.room?.[j]);
    return s;
  }
  return {teams,rounds,decor,windows,fresh,rep,cleared,training,slot,stage,active,options,policy,choose,tune,build,
    alarm,grade,race,test,lock,finish,board,archive,style,again,normalize};
})();
