window.Turnstile = (function(){
  'use strict';
  const {labels,notes,releases}=TURNSTILE_LABS;
  const spec=r=>releases[r.i];
  const size=r=>2**spec(r).fields.length;
  const available=(s,i)=>Number.isInteger(i)&&!!releases[i]&&(!i||s.best[i-1]>0);
  const count=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((a,b)=>a+b,0);
  const training=s=>count(s)?[`Turnstile · ${count(s)}/5 releases · ${stars(s)}/15 stars`]:[];
  function original(r){
    return r.i===4&&r.alternate?'session_ok and crew and assigned and post and csrf_ok':spec(r).old;
  }
  function start(i,alternate=false){
    const r={i,alternate:i===4&&alternate,mask:0,tests:[],ran:false,shipped:false};
    r.mask=size(r)-1;
    r.code=original(r);
    return r;
  }
  const fresh=()=>({runs:releases.map((_,i)=>start(i)),best:releases.map(()=>0)});
  const valid=(r,n)=>Number.isInteger(n)&&n>=0&&n<size(r);
  function sample(r,n){
    return Object.fromEntries(spec(r).fields.map((field,j)=>[field,!!(n&(1<<j))]));
  }
  function edit(r,code){
    if(r.shipped||typeof code!=='string'||code.length>180)return false;
    if(code!==r.code){r.code=code;r.ran=false;}
    return true;
  }
  function select(r,n){
    if(r.shipped||!valid(r,n))return false;
    r.mask=n;return true;
  }
  function record(r,n,allow){
    if(r.shipped||!valid(r,n)||typeof allow!=='boolean')return false;
    const old=r.tests.find(t=>t.n===n);
    if(old)old.allow=allow;
    else if(r.tests.length<8)r.tests.push({n,allow});
    else return false;
    r.ran=false;return true;
  }
  function remove(r,n){
    if(r.shipped||!r.tests.some(t=>t.n===n))return false;
    r.tests=r.tests.filter(t=>t.n!==n);r.ran=false;return true;
  }
  // Use the same interpreter as HexCode with a smaller Boolean vocabulary.
  // The exporter only includes conditions accepted by this grammar.
  function evaluate(r,code){
    const c=spec(r);
    if(typeof code!=='string'||code.length>180||!/^[_a-zA-Z ()]+$/.test(code))
      return {error:'Use the named fields, and, or, not, True, False and parentheses on one line.'};
    const words=[...c.fields,'and','or','not','True','False'];
    const bad=(code.match(/[a-zA-Z_]+/g)||[]).find(w=>!words.includes(w));
    if(bad)return {error:'Unknown word “'+bad+'”. Use the field buttons or check spelling.'};
    const practice=Array.from({length:size(r)},(_,n)=>sample(r,n));
    return Harbour.check({practice,expected:c.expected},code);
  }
  function results(r){
    const current=evaluate(r,r.code);
    if(current.error)return {error:current.error,ready:false};
    const before=evaluate(r,original(r)).rows;
    const tests=r.tests.map(({n,allow})=>{
      const row=current.rows[n];
      return {n,allow,correct:row.expected===allow,actual:row.flagged,old:before[n].flagged};
    });
    const mistakes=tests.filter(t=>!t.correct);
    const caught=tests.some(t=>t.correct&&t.old!==t.allow);
    const both=tests.some(t=>t.correct&&t.allow)&&tests.some(t=>t.correct&&!t.allow);
    const boundary=tests.some(a=>a.correct&&a.allow&&tests.some(b=>{
      const diff=a.n^b.n;
      return b.correct&&!b.allow&&diff!==0&&(diff&(diff-1))===0;
    }));
    const rows=current.rows.map((row,n)=>({...row,n,old:before[n].flagged}));
    return {rows,tests,mistakes,caught,both,boundary,pass:current.pass,
      ready:current.pass&&caught&&!mistakes.length,score:1+Number(both)+Number(boundary)};
  }
  function run(r){
    const out=results(r);
    if(!r.shipped)r.ran=!out.error;
    return out;
  }
  function ship(g,i){
    const s=g.turnstile;
    if(!available(s,i))return null;
    const r=s.runs[i];
    if(r.shipped||!r.ran)return null;
    const {ready,score}=results(r);
    if(!ready)return null;
    const pay=s.best[i]?0:spec(r).pay;
    s.best[i]=Math.max(score,s.best[i]);g.credits+=pay;r.shipped=true;
    return {score,pay};
  }
  function replay(s,i){
    if(!available(s,i)||!s.runs[i].shipped)return false;
    s.runs[i]=start(i,!s.runs[i].alternate);return true;
  }
  function normalize(raw){
    const s=fresh();
    releases.forEach((_,i)=>{
      const old=raw?.runs?.[i];
      if(!old||!available(s,i))return;
      const r=s.runs[i]=start(i,old.alternate===true);
      if([1,2,3].includes(raw.best?.[i]))s.best[i]=raw.best[i];
      edit(r,old.code);select(r,old.mask);
      if(Array.isArray(old.tests))for(const test of old.tests.slice(0,8))record(r,test?.n,test?.allow);
      if(old.ran===true){
        const out=run(r);
        r.shipped=old.shipped===true&&!!s.best[i]&&out.ready&&out.score<=s.best[i];
      }
    });
    return s;
  }
  return {labels,notes,releases,spec,size,available,count,stars,training,original,start,fresh,sample,edit,select,
    record,remove,evaluate,results,run,ship,replay,normalize};
})();
