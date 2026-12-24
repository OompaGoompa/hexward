window.Cloud = (function () {
  'use strict';
  const {roles,paths,actions,base,flights}=CLOUD_LABS;
  const bucket='hexward-skyport-lab', root='arn:aws:s3:::'+bucket+'/';
  const principal=role=>'arn:aws:iam::123456789012:role/'+role;
  const roll=()=>1+Math.floor(Math.random()*999999);
  const start=(i,seed=roll())=>({i,seed,picks:flights[i].slots.map(s=>s.choices[0]),
    pinned:false,miss:false,wrong:false,tested:false,signed:false});
  const fresh=()=>({runs:flights.map((_,i)=>start(i)),best:flights.map(()=>0)});
  const available=(s,i)=>Number.isInteger(i) && !!flights[i] && (!i || s.best[i-1]>0);
  const count=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((a,b)=>a+b,0);
  const training=s=>count(s)?[`Cloudline · ${count(s)}/4 flights · ${stars(s)}/12 stars`]:[];
  function rules(r) {
    const all=base.map(row=>row.slice());
    if(r.i===0) all[3][4]='off';
    if(r.i===3) all.push(['Bucket','Pilot','Allow','GetObject','archive']);
    flights[r.i].slots.forEach(({index},j)=>all[index][4]=r.picks[j]);
    return all;
  }
  // Restricted same-account model. No user-supplied policies are executed.
  function policy(r) {
    const doc=()=>({Version:'2012-10-17',Statement:[]});
    const result={Pilot:doc(),Weather:doc(),Clerk:doc(),Bucket:doc()};
    for(const [type,role,Effect,action,path] of rules(r)){
      if(path==='off')continue;
      const statement={Effect,Action:'s3:'+action,Resource:root+(path==='*'?'':path+'/')+'*'};
      if(type==='Bucket') statement.Principal={AWS:principal(role)};
      result[type==='Bucket'?'Bucket':role].Statement.push(statement);
    }
    return result;
  }
  function decide(docs,{role,action,key}) {
    const allow=[],deny=[];
    for(const source of [role,'Bucket']) for(const s of docs[source].Statement) {
      if(source==='Bucket' && s.Principal.AWS!==principal(role))continue;
      if(s.Action==='s3:'+action && (root+key).startsWith(s.Resource.slice(0,-1)))
        (s.Effect==='Deny'?deny:allow).push(source);
    }
    return {allowed:!!allow.length && !deny.length,
      reason:deny.length?'Explicit deny · '+deny.join(' + '):allow.length?'Allow · '+allow.join(' + '):'No matching allow'};
  }
  const request=(r,j,a,p)=>({role:roles[j],action:actions[a],key:paths[p]+'/'+(p===1?'crew-':'map-')+(100+r.seed%900)+(p===1?'.csv':'.png')});
  function checks(r) {
    const docs=policy(r), rows=[];
    for(let j=0;j<roles.length;j++)for(let a=0;a<actions.length;a++)for(let p=0;p<paths.length;p++){
      const req=request(r,j,a,p), expected=j===0?a===0&&p===0:j===1?a===1&&p===0:a===0&&p===1;
      rows.push({...req,expected,...decide(docs,req)});
    }
    return rows;
  }
  function findings(r) {
    const problems=checks(r).filter(x=>x.allowed!==x.expected).map(x=>x.role+' '+x.action+' '+x.key);
    const bucketRules=policy(r).Bucket.Statement;
    if(flights[r.i].guard && !bucketRules.some(s=>s.Effect==='Deny' && s.Resource===root+'crew/*'))
      problems.push('Keep the explicit Pilot crew block');
    if(r.i===3 && bucketRules.some(s=>s.Effect==='Allow'))problems.push('Remove the old bucket grant');
    return problems;
  }
  // The opening events are immutable even when the player edits a policy.
  function events(r) {
    const rng=new Eng.World(r.seed), docs=policy(start(r.i,r.seed)), focus=flights[r.i].focus;
    const pool=[[0,0,0],[0,0,1],[1,1,0],[0,0,2],[2,0,1],[1,0,0],[2,1,1],[1,1,2]];
    const other=pool.filter(row=>row.join()!==focus.join());
    const rows=rng.shuffle([focus,...rng.shuffle(other).slice(0,4)]);
    return rows.map((args,n)=>{
      const req=request(r,...args), allowed=decide(docs,req).allowed;
      return {eventTime:`2026-03-0${r.i+1}T06:${10+n*6+rng.int(0,4)}:00Z`,role:req.role,eventName:req.action,
        requestParameters:{bucketName:bucket,key:req.key},...(allowed?{}:{errorCode:'AccessDenied'})};
    });
  }
  const target=r=>request(r,...flights[r.i].focus);
  function match(r,e) {
    const t=target(r);
    return !!e && e.role===t.role && e.eventName===t.action && e.requestParameters.key===t.key;
  }
  function pin(r,n) {
    if(r.pinned || r.signed || !Number.isInteger(n) || n<0 || n>=5)return false;
    if(!match(r,events(r)[n])){r.miss=true;return false;}
    r.pinned=true;return true;
  }
  function set(r,j,value) {
    if(!r.pinned || r.signed || !Number.isInteger(j) || !flights[r.i].slots[j]?.choices.includes(value))return false;
    if(value!==r.picks[j]){r.picks[j]=value;r.tested=false;}
    return true;
  }
  function test(r) {
    if(!r.pinned || r.signed)return false;
    r.tested=true;return !findings(r).length;
  }
  function sign(g,i,choice) {
    const s=g.cloud;
    if(!available(s,i)||![0,1,2].includes(choice))return null;
    const r=s.runs[i];
    if(!r.pinned||r.signed||!r.tested||findings(r).length)return null;
    if(choice!==0){r.wrong=true;return {ok:false};}
    const score=1+Number(!r.miss)+Number(!r.wrong), pay=s.best[i]?0:flights[i].pay;
    s.best[i]=Math.max(score,s.best[i]);r.signed=true;g.credits+=pay;
    return {ok:true,score,pay};
  }
  function replay(s,i) {
    if(!available(s,i)||!s.runs[i].signed)return false;
    s.runs[i]=start(i,s.runs[i].seed%999999+1);return true;
  }
  function normalize(raw) {
    const s=fresh();
    flights.forEach((f,i)=>{
      const old=raw?.runs?.[i];
      if(!Number.isInteger(old?.seed)||old.seed<1||old.seed>999999)return;
      const r=s.runs[i]=start(i,old.seed);
      if(!available(s,i))return;
      if([1,2,3].includes(raw.best?.[i]))s.best[i]=raw.best[i];
      r.miss=old.miss===true;
      if(old.pinned!==true)return;
      r.pinned=true;
      const valid=f.slots.every((slot,j)=>slot.choices.includes(old.picks?.[j]));
      if(valid) f.slots.forEach((slot,j)=>set(r,j,old.picks[j]));
      r.tested=valid && old.tested===true;
      r.wrong=old.wrong===true;
      r.signed=old.signed===true && r.tested && !!s.best[i] && !findings(r).length;
    });
    return s;
  }
  return {flights,roles,bucket,root,principal,start,fresh,available,count,stars,training,rules,policy,decide,checks,
    findings,events,target,match,pin,set,test,sign,replay,normalize};
})();
