window.Intel = (function(){
  'use strict';
  const {marks,routes,cases,drill}=INTEL_LABS;
  const roll=()=>1+Math.floor(Math.random()*999999);
  const start=(i,seed=roll())=>({i,seed,pins:[],linked:false,action:null,audience:null,miss:false,revised:false,signed:false});
  const fresh=()=>({runs:cases.map((_,i)=>start(i)),best:cases.map(()=>0)});
  const available=(s,i)=>Number.isInteger(i)&&!!cases[i]&&(!i||s.best[i-1]>0);
  const count=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((a,b)=>a+b,0);
  const training=s=>count(s)?[`Undercurrent · ${count(s)}/5 reports · ${stars(s)}/15 stars`]:[];
  const spec=r=>r.i===4&&r.seed%2?{...cases[4],...drill}:cases[r.i];
  function packet(r){
    const c=spec(r), rng=new Eng.World(r.seed), id=rng.int(11,84);
    const device='Bay-'+id, other='Bay-'+(id+1);
    const indicator=c.ip?'192.0.2.'+id:rng.pick(['swell','kelp','spray','bight'])+'-'+id+'.example';
    const similar=c.ip?'192.0.2.'+(id+1):'old.'+indicator;
    const day=Date.UTC(2026,3,12+r.i,20+r.i,40);
    const stamp=m=>new Date(day+m*60000).toISOString().replace('.000','');
    const t=rng.int(12,23), delay=rng.int(2,5);
    const report={source:c.source,confidence:c.trust,handling:'TLP:'+c.mark,indicator,device,
      issued:stamp(-120),expires:stamp(c.expired?0:120),watchStart:stamp(0),watchEnd:stamp(40),brief:c.report};
    const row=(minute,host,source,value,summary)=>({at:stamp(minute),device:host,source,value,summary});
    const rows=[
      row(t,device,c.sensor,indicator,c.event),
      row(t+delay,device,c.context,null,c.note),
      row(t-9,device,c.sensor,similar,'Earlier service check'),
      row(t+1,other,c.sensor,indicator,'Separate device under review'),
      row(t+3,other,'Change desk',null,'Routine exercise on this device'),
      row(t-rng.int(1,4),device,'Support',null,'Earlier transfer ticket closed'),
      row(t+1,device,c.sensor,null,'Repeat notice from the same sensor'),
      row(t+8,device,'Support',null,'Operator starts a new shift'),
      row(-6,device,c.sensor,indicator,'Previous watch already reviewed')
    ];
    const events=rng.shuffle(rows).map((e,n)=>({id:'E'+(n+1),...e})).sort((a,b)=>a.at.localeCompare(b.at));
    return {report,events};
  }
  // Scope the observation first. Expiry is an assessment clue, deliberately
  // separate from the local watch window. A pair is a lead, not a verdict.
  function correlate({report:q,events},minutes=5){
    const pairs=[];
    for(const a of events){
      if(a.device!==q.device || a.value!==q.indicator || a.at<q.watchStart || a.at>=q.watchEnd)continue;
      for(const b of events){
        const delay=(Date.parse(b.at)-Date.parse(a.at))/60000;
        if(b.device===a.device && b.value===null && b.source!==a.source && b.at<q.watchEnd && delay>0 && delay<=minutes)
          pairs.push({ids:[a.id,b.id],minutes:delay,expired:a.at>=q.expires});
      }
    }
    return pairs;
  }
  const correct=r=>r.pins.length===2 && correlate(packet(r)).some(p=>p.ids.every(id=>r.pins.includes(id)));
  function pin(r,id){
    if(r.linked || r.signed || !packet(r).events.some(e=>e.id===id))return false;
    const idx=r.pins.indexOf(id);
    if(idx>=0)r.pins.splice(idx,1);
    else if(r.pins.length<2)r.pins.push(id);
    else return false;
    return true;
  }
  function link(r){
    if(r.signed||r.linked||r.pins.length!==2)return false;
    if(!correct(r)){r.miss=true;return false;}
    r.linked=true;return true;
  }
  function choose(r,key,n){
    if(!r.linked||r.signed||!Number.isInteger(n)||n<0)return false;
    if(key==='action'&&n<3)r.action=n;
    else if(key==='audience'&&n<routes.length)r.audience=n;
    else return false;
    return true;
  }
  const audience=r=>routes.indexOf(marks[spec(r).mark].audience);
  function sign(g,i){
    const s=g.intel;
    if(!available(s,i))return null;
    const r=s.runs[i];
    if(!r.linked||!correct(r)||r.signed||r.action===null||r.audience===null)return null;
    const assessment=r.action===0, sharing=r.audience===audience(r);
    if(!assessment||!sharing){r.revised=true;return {ok:false,assessment,sharing};}
    const pay=s.best[i]?0:cases[i].pay, score=1+Number(!r.miss)+Number(!r.revised);
    r.signed=true;s.best[i]=Math.max(score,s.best[i]);g.credits+=pay;
    return {ok:true,score,pay};
  }
  function replay(s,i){
    if(!available(s,i)||!s.runs[i].signed)return false;
    const seed=s.runs[i].seed;
    s.runs[i]=start(i,seed===999999?2:seed+1);return true;
  }
  function normalize(raw){
    const s=fresh();
    cases.forEach((_,i)=>{
      const old=raw?.runs?.[i];
      if(!Number.isInteger(old?.seed)||old.seed<1||old.seed>999999)return;
      const r=s.runs[i]=start(i,old.seed);
      if(!available(s,i))return;
      if([1,2,3].includes(raw.best?.[i]))s.best[i]=raw.best[i];
      if(Array.isArray(old.pins))for(const id of old.pins.slice(0,2))pin(r,id);
      r.miss=old.miss===true;
      if(old.linked!==true||!correct(r))return;
      r.linked=true;r.revised=old.revised===true;
      choose(r,'action',old.action);choose(r,'audience',old.audience);
      r.signed=old.signed===true&&!!s.best[i]&&r.action===0&&r.audience===audience(r);
    });
    return s;
  }
  return {marks,routes,cases,start,fresh,available,count,stars,training,spec,packet,correlate,correct,pin,link,choose,audience,sign,replay,normalize};
})();
