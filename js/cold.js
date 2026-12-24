window.Cold = (function(){
  'use strict';
  const {cases,devices}=COLD_LABS;
  const start=(i,seed=1+Math.floor(Math.random()*999999))=>({
    i,seed,compared:false,copy:null,pins:[],linked:false,revised:false,wrong:false,filed:false
  });
  const fresh=()=>({runs:cases.map((_,i)=>start(i)),best:cases.map(()=>0)});
  const available=(s,i)=>Number.isInteger(i)&&!!cases[i]&&(!i||s.best[i-1]>0);
  const count=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((a,b)=>a+b,0);
  const training=s=>count(s)?[`Cold Trace · ${count(s)}/4 evidence files · ${stars(s)}/12 stars`]:[];
  const iso=t=>new Date(t).toISOString().replace('.000','');
  const utc=e=>iso(Date.parse(e.recorded)-e.fastSeconds*1000);
  const timeline=rows=>rows.slice().sort((a,b)=>Date.parse(utc(a))-Date.parse(utc(b)));
  const cache=new WeakMap();
  function packet(r){
    if(cache.has(r))return cache.get(r);
    const rng=new Eng.World(r.seed),i=r.i, serial=rng.int(101,898);
    const ref='SR-'+serial,other='SR-'+(serial+1),inode=rng.int(1040,9900);
    const approved=Eng.sha256('Summit Rail '+serial+' | 06:40\n');
    const earlier=Eng.sha256('Summit Rail '+serial+' | 06:10\n');
    const base=Date.UTC(2026,1,12+i,23,59,35+rng.int(0,8));
    const rows=[];
    function event(sec,device,eventName,job,hash,node,path='/notices/notice.txt',extra={}){
      const {zone,volume}=devices[device];
      const fastSeconds=i>=2&&device==='Station'?60:0;
      const wall=base+(sec+fastSeconds+zone*3600)*1000;
      const recorded=iso(wall).slice(0,19)+(zone===0?'Z':zone<0?'-08:00':'+01:00');
      rows.push({device,recorded,fastSeconds,event:eventName,transfer:job,
        volume,inode:node,path,sha256:hash,...extra});
    }
    if(i===1){
      const meta=(s,mode)=>({mtime:iso(base),ctime:iso(base+s*1000),mode});
      event(0,'Station','Write',ref,approved,inode,'/stage/notice.txt',meta(0,'600'));
      event(25,'Station','Rename',ref,approved,inode,undefined,{...meta(25,'600'),from:'/stage/notice.txt'});
      event(44,'Station','Mode change',ref,approved,inode,undefined,meta(44,'640'));
      event(9,'Spare','Write',other,earlier,inode,'/stage/notice.txt');
      event(17,'Station','Write',other,earlier,inode+1,'/stage/old.txt');
      event(30,'Spare','Rename',other,earlier,inode,undefined,{from:'/stage/notice.txt'});
    }else{
      event(0,'Dispatch',i===3?'Approve':'Send',ref,approved,410);
      event(16,'Station','Receive',ref,approved,inode);
      if(i===3)event(28,'Station','Forward',ref,r.seed%2?approved:earlier,inode+1);
      event(42,'Board','Display',ref,i===3&&!(r.seed%2)?earlier:approved,610);
      event(-35,'Dispatch','Send',other,earlier,409);
      event(-19,'Station','Receive',other,earlier,inode-1);
      event(7,'Board','Display',other,earlier,609);
    }
    // Capture order and source times are immutable. Derived UTC is separate.
    const records=rng.shuffle(rows).map((e,n)=>Object.freeze({id:'R'+(n+1),...e}));
    const data=records.map(e=>JSON.stringify(e)).join('\n')+'\n';
    const short=data.slice(0,-1), master=Eng.sha256(data), copies=rng.shuffle([data,short]);
    const p=Object.freeze({ref,inode,approved,records:Object.freeze(records),data,master,
      copies:Object.freeze(copies),hashes:Object.freeze(copies.map(text=>Eng.sha256(text))),
      caseId:'CT-'+(i+1)+'-'+r.seed,received:iso(base+600000)});
    cache.set(r,p);return p;
  }
  function relevant(r){
    const p=packet(r);
    return timeline(p.records.filter(e=>r.i===0?e.sha256===p.approved:
      r.i===1?e.volume==='RAIL'&&e.inode===p.inode:e.transfer===p.ref));
  }
  const target=r=>r.i===3&&relevant(r).at(-1).sha256===packet(r).approved?1:0;
  const lesson=r=>target(r)===1?
    'The display record matches the approval. The report still deserves follow-up. A device log cannot establish what an individual passenger saw.':cases[r.i].lesson;
  const verified=r=>r.compared&&[0,1].includes(r.copy)&&packet(r).hashes[r.copy]===packet(r).master;
  function compare(r){
    if(r.filed||r.compared)return false;
    r.compared=true;return true;
  }
  function accept(r,k){
    if(!r.compared||r.copy!==null||![0,1].includes(k)||packet(r).hashes[k]!==packet(r).master)return false;
    r.copy=k;return true;
  }
  function pin(r,id){
    if(!verified(r)||r.linked||!packet(r).records.some(e=>e.id===id))return false;
    const k=r.pins.indexOf(id);
    if(k>=0)r.pins.splice(k,1);
    else if(r.pins.length<relevant(r).length)r.pins.push(id);
    else return false;
    return true;
  }
  function check(r){
    if(!verified(r)||r.linked)return null;
    const rows=relevant(r);
    if(r.pins.length!==rows.length)return null;
    if(!rows.every(e=>r.pins.includes(e.id))){r.revised=true;return 'scope';}
    if(!rows.every((e,n)=>r.pins[n]===e.id)){r.revised=true;return 'order';}
    r.linked=true;return 'linked';
  }
  function file(g,i,n){
    const s=g.cold;
    if(!available(s,i)||![0,1,2].includes(n))return null;
    const r=s.runs[i];
    if(!r.linked||r.filed||!verified(r))return null;
    if(n!==target(r)){r.wrong=true;return {ok:false};}
    const score=1+Number(!r.revised)+Number(!r.wrong),pay=s.best[i]?0:cases[i].pay;
    s.best[i]=Math.max(score,s.best[i]);g.credits+=pay;r.filed=true;
    return {ok:true,pay,score};
  }
  function replay(s,i){
    if(!available(s,i)||!s.runs[i].filed)return false;
    const seed=s.runs[i].seed;s.runs[i]=start(i,seed===999999?2:seed+1);return true;
  }
  function normalize(raw){
    const s=fresh();
    cases.forEach((_,i)=>{
      const old=raw?.runs?.[i];
      if(!Number.isInteger(old?.seed)||old.seed<1||old.seed>999999)return;
      const r=s.runs[i]=start(i,old.seed);
      if(!available(s,i))return;
      if([1,2,3].includes(raw.best?.[i]))s.best[i]=raw.best[i];
      if(old.compared===true)compare(r);
      if(!accept(r,old.copy))return;
      if(Array.isArray(old.pins))for(const id of old.pins.slice(0,4))pin(r,id);
      r.revised=old.revised===true;
      if(old.linked===true&&check(r)==='linked'){
        r.wrong=old.wrong===true;
        r.filed=!!s.best[i]&&old.filed===true;
      }
    });
    return s;
  }
  return {cases,start,fresh,available,count,stars,training,utc,timeline,packet,relevant,target,lesson,
    verified,compare,accept,pin,check,file,replay,normalize};
})();
