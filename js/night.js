/* Nightfall · only the crew orders and decisions are persisted.
   Rebuild the city, evidence and bulletin history from valid orders. */
window.Night = (function(){
  'use strict';
  const sites=NIGHT_LABS,fee=1350;
  const fresh=(alt=false)=>({alt,best:0,watches:[],queue:[],pending:false,sourceMiss:false,noticeMiss:false});
  const urgent=s=>s.alt?3:2;
  const target=(s,i)=>sites[i].target||(i===urgent(s)?48:60);
  const slot=(s,i)=>((s.alt?1:0)+[1,0,0,1,0][i])%2;
  const fault=(s,i)=>(i+1+Number(s.alt))%3;
  const reason=(s,i)=>['The owner has not approved this restore point.',
    'The bytes differ from the archive reference.','The last test restore failed.'][fault(s,i)];
  function sources(s,i){
    const checks=['approved','digest matches','drill passed'];
    const failed=['approval missing','digest mismatch','drill failed'];
    return ['Vault A','Vault B'].map((label,n)=>label+' · '+checks.map((test,j)=>
      n!==slot(s,i)&&j===fault(s,i)?failed[j]:test).join(', '));
  }
  const day=h=>'Day '+(1+Math.floor(h/24))+' · '+(h%24?'12':'00')+':00 UTC';
  const iso=h=>new Date(Date.UTC(2026,9,12,h)).toISOString().replace('.000','');
  const hours=s=>12*s.watches.length;
  const needs=i=>i>0&&i<4;
  function read(s){
    const rows=sites.map((site,i)=>({...site,i,target:target(s,i),phase:0,at:null}));
    const log=s.watches.map((orders,w)=>{
      const h=12*(w+1);
      const work=orders.map(([i,n],crew)=>{
        const a=rows[i],before=a.phase;
        let result,detail;
        if(before===0){
          a.phase=1;result='staged';detail=sources(s,i)[n]+'. Isolated restore complete.';
        }else if(before===1&&i===urgent(s)){
          a.phase=2;result='held';detail=a.fault+' Keep the fallback running.';
        }else{
          a.phase=3;a.at=h;result='open';detail=(before===2?'Ledger reconciled. ':'')+a.test;
        }
        return {i,crew:crew?'B':'A',name:a.name,result,detail};
      });
      const open=rows.filter(a=>a.at),closed=rows.filter(a=>!a.at).sort((a,b)=>a.target-b.target);
      const focus=work.find(x=>x.result==='held')||work.find(x=>x.result==='open')||work[0];
      const next=focus.result==='open'?closed[0]:rows[focus.i];
      const update=next?((focus.i===next.i?'':next.name+' unavailable. ')+next.fallback+' Next update by '+day(h+12)+'.'):'All five services passed owner checks. Monitoring continues.';
      const status=focus.name+({staged:' remains offline for testing.',held:' failed its check and remains offline.',open:' has reopened.'})[focus.result];
      return {h,work,notice:status+' '+update,open:open.length,focus,status};
    });
    const restored=rows.filter(a=>a.at).length,met=rows.filter(a=>a.at&&a.at<=a.target).length;
    const done=restored===sites.length&&!s.pending;
    return {rows,log,restored,met,done,score:done?1+met+Number(!s.sourceMiss)+Number(!s.noticeMiss):0};
  }
  function blocked(rows,i){
    const a=rows[i];
    if(a.at)return 'Owner verified';
    return a.phase&&needs(i)&&!rows[0].at?'Waiting for city sign-in at shift start':'';
  }
  function assign(s,i,n){
    if(s.pending||!Number.isInteger(i)||!sites[i]||s.queue.length>=2||s.queue.some(o=>o[0]===i))return false;
    const {rows}=read(s);
    if(blocked(rows,i))return false;
    if(rows[i].phase===0){
      if(n!==0&&n!==1)return false;
      if(n!==slot(s,i)){s.sourceMiss=true;return 'reject';}
    }else if(n!==-1)return false;
    s.queue.push([i,n]);return true;
  }
  function remove(s,i){
    const n=s.queue.findIndex(o=>o[0]===i);
    if(n<0||s.pending)return false;
    s.queue.splice(n,1);return true;
  }
  function dispatch(s){
    if(!s.queue.length||s.pending)return false;
    s.watches.push(s.queue);s.queue=[];s.pending=true;return true;
  }
  function choices(s){
    if(!s.pending)return [];
    const {focus:f,notice,status,h}=read(s).log.at(-1);
    const wrong=f.result==='open'?f.name+' is still offline.':f.name+' is open for normal use.';
    const claims=[
      'We have confirmed the cause and closed the investigation.',
      'We guarantee there will be no further interruptions.',
      'We have ruled out all data exposure.',
      'Every pending paper entry across the city has been reconciled.'
    ];
    const claim=claims[(s.watches.length-1)%claims.length];
    const list=[
      {text:notice},
      {text:wrong+' '+sites[f.i].fallback+' We will post again by '+day(h+12)+'.',
        why:f.result==='open'?'The owner confirmed recovery. Update the service status.':'The owner has not confirmed recovery. A staged or held copy stays offline.'},
      {text:status+' '+claim,why:[
        'The cause is under investigation. Check what the team has actually confirmed.',
        'A successful test cannot guarantee future availability.',
        'Recovery checks test service function. The investigation into data exposure is separate.',
        'An owner only signs off on their own service. Other paper records need separate checks.'
      ][(s.watches.length-1)%claims.length]}
    ];
    return new Eng.World(71+s.watches.length+(s.alt?21:0)).shuffle(list);
  }
  function publish(g,n){
    const s=g.night,choice=Number.isInteger(n)&&choices(s)[n];
    if(!choice)return null;
    if(choice.why){s.noticeMiss=true;return {why:choice.why};}
    s.pending=false;
    const {score}=read(s),pay=score&&!s.best?fee:0;
    if(score){s.best=Math.max(s.best,score);g.credits+=pay;}
    return {score,pay};
  }
  function replay(g){
    const s=g.night;
    if(!read(s).done)return false;
    g.night={...fresh(!s.alt),best:s.best};return true;
  }
  function normalize(raw){
    const s=fresh(raw?.alt===true);
    if(!Array.isArray(raw?.watches))return s;
    if(Number.isInteger(raw.best)&&raw.best>=1&&raw.best<=8)s.best=raw.best;
    s.sourceMiss=raw.sourceMiss===true;s.noticeMiss=raw.noticeMiss===true;
    function load(orders){
      if(!Array.isArray(orders)||orders.length>2)return false;
      for(const o of orders)if(!Array.isArray(o)||assign(s,o[0],o[1])!==true){s.queue=[];return false;}
      return true;
    }
    for(const orders of raw.watches.slice(0,11)){
      if(!load(orders)||!dispatch(s))return s;
      s.pending=false;
    }
    s.pending=!!s.watches.length&&(raw.pending===true||(!s.best&&read(s).done));
    if(!s.pending)load(raw.queue);
    return s;
  }
  const training=s=>s.best?[`Nightfall · 5/5 services · ${s.best}/8 stars`]:[];
  return {sites,fee,fresh,read,day,iso,hours,sources,reason,needs,blocked,assign,remove,dispatch,choices,publish,replay,normalize,training,urgent};
})();
