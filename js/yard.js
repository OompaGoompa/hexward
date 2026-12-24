/* Switchyard · deterministic client probes. A probe takes a snapshot. It
   never changes caches, contacts a network or inspects the player's device. */
window.Yard = (function () {
  'use strict';
  const {clients,services,shifts,resolver,zones,targets}=SWITCHYARD;
  const addresses=['',...services.map(x=>x.ip),'10.42.30.19'];
  const rule=(zone,target,action='allow')=>({zone,target,action});
  const validRule=r=>r && [0,10,20].includes(r.zone) && typeof r.target==='string' &&
    Object.hasOwn(targets,r.target) && ['allow','deny'].includes(r.action);
  const initial=i=>{
    const c={ports:[10,20],records:services.map(x=>x.ip),cached:false,pools:[0,0],
      rules:[rule(0,'dns'),rule(0,'board'),rule(10,'crew')]};
    if (i===0) c.records[0]='';
    if (i===1) c.rules.unshift(rule(0,'crew','deny'));
    if (i===2) c.ports[1]=10;
    if (i===3) { c.cached=true; c.records[1]=addresses[3]; }
    if (i===5) { c.records=['','']; c.rules=[]; }
    return c;
  };
  const start=i=>({config:initial(i),undo:null,live:false,identified:false,missed:false,rejected:false,signed:false});
  const reference=()=>start(-1); // Healthy network before any incident is applied.
  const fresh=()=>({runs:shifts.map((_,i)=>start(i)),best:shifts.map(()=>0)});
  const available=(s,i)=>Number.isInteger(i) && !!shifts[i] && (!i || s.best[i-1]>0);
  const summary=s=>({done:s.best.filter(Boolean).length,stars:s.best.reduce((a,n)=>a+n,0)});
  function training(s) {
    const {done,stars}=summary(s);
    return done ? [`Switchyard · ${done}/6 network shifts · ${stars}/18 stars`] : [];
  }
  const clone=c=>({ports:c.ports.slice(),records:c.records.slice(),cached:c.cached,
    pools:c.pools.slice(),rules:c.rules.map(r=>rule(r.zone,r.target,r.action))});
  const poolUp=(i,live,k,pool)=>pool===1 || !((i===4 && k===0) || (i===5 && live && k===1));
  const source=(c,n)=>`10.42.${c.ports[n]}.${clients[n].host}`;
  function match(c,zone,target) {
    const index=c.rules.findIndex(r=>(!r.zone || r.zone===zone) && (r.target==='all' || r.target===target));
    const allow=index!==-1 && c.rules[index].action==='allow';
    return {allow,index,label:(index===-1?'Default':'Rule '+(index+1))+(allow?' allow':' deny')};
  }
  function probe(i,run,f) {
    const c=run.config, n=Math.floor(f/2), k=f%2, zone=c.ports[n];
    const svc=services[k], ip=source(c,n), records=[],log=[];
    const cached=c.cached && f===1;
    const addr=cached?addresses[3]:c.records[k];
    // One capture point on the client side of the gateway. The packet
    // encoder and the on-screen inspector consume these same observations.
    function frame(kind,reply,info) {
      const dns=kind==='DNS', remote=dns?resolver:addr;
      const local=51000+f*2+(dns?0:1), port=dns?53:443;
      records.push({kind,reply,info,src:reply?remote:ip,dst:reply?ip:remote,
        sport:reply?port:local,dport:reply?local:port,ms:records.length*8,
        host:svc.host,addr,id:4100+f,client:n});
    }
    const stop=(status,detail)=>({
      f,n,k,ip,addr,cached,records,log,status,detail,expected:f===3?'deny':'serve',
      ok:f===3?status==='Blocked':status==='Ready'
    });
    if (cached) {
      log.push('Client · cache hit · '+addr+' · 90 s remaining');
    } else {
      frame('DNS',false,'A? '+svc.host);
      const dns=match(c,zone,'dns');
      log.push('DNS · '+dns.label);
      if (!dns.allow) return stop('DNS drop','The gateway dropped the DNS request. No reply appears in this sample.');
      frame('DNS',true,addr?'A '+addr+' · TTL 120 s':'NXDOMAIN · code 3');
      if (!addr) return stop('No name','The resolver answered NXDOMAIN. This name is absent.');
    }
    if (addr!==svc.ip) return stop('Wrong IP','This address differs from the approved inventory. The monitor stopped before connecting.');
    const web=match(c,zone,svc.key);
    frame('SYN',false,'SYN · start connection');
    log.push(svc.name+' · '+web.label);
    if (!web.allow) return stop('Blocked','The gateway dropped the connection request.');
    frame('SYN-ACK',true,'SYN, ACK · peer replies');
    frame('ACK',false,'ACK · connection established');
    if (!poolUp(i,run.live,k,c.pools[k])) {
      log.push('App monitor · HTTP 503');
      return stop('Unavailable','The connection formed, but the selected application pool is unavailable.');
    }
    log.push('App monitor · HTTP 200 · '+svc.sample);
    return stop('Ready',f===3?'The private service is reachable from the kiosk.':'The expected application response arrived.');
  }
  function check(i,r) {
    const flows=[0,1,2,3].map(f=>probe(i,r,f));
    const ports=r.config.ports.every((v,n)=>v===clients[n].vlan);
    const names=r.config.records.every((v,k)=>v===services[k].ip);
    return {flows,ports,names,ok:ports && names && flows.every(x=>x.ok)};
  }

  function edit(r,kind,index,value) {
    if (r.signed) return false;
    const c=clone(r.config), pair=index===0 || index===1;
    const row=Number.isInteger(index) && index>=0 && index<c.rules.length;
    if (kind==='undo' && r.undo) {r.config=r.undo;r.undo=null;return true;}
    if (kind==='port' && pair && [10,20].includes(value)) c.ports[index]=value;
    else if (kind==='dns' && pair && addresses.includes(value)) c.records[index]=value;
    else if (kind==='flush' && c.cached) c.cached=false;
    else if (kind==='pool' && pair && [0,1].includes(value)) c.pools[index]=value;
    else if (kind==='add' && c.rules.length<10 && validRule(value)) c.rules.push(rule(value.zone,value.target,value.action));
    else if (kind==='remove' && row) c.rules.splice(index,1);
    else if (kind==='move' && row && [-1,1].includes(value) && c.rules[index+value]) {
      [c.rules[index],c.rules[index+value]]=[c.rules[index+value],c.rules[index]];
    } else return false;
    if (JSON.stringify(c)===JSON.stringify(r.config)) return false;
    r.undo=r.config;
    r.config=c;
    return true;
  }
  function diagnose(r,n) {
    if (r.signed || r.identified || ![0,1,2].includes(n)) return false;
    if (n===0) r.identified=true;
    else r.missed=true;
    return true;
  }
  function submit(g,i) {
    const s=g.yard;
    if (!available(s,i)) return null;
    const r=s.runs[i];
    if (r.signed || !r.identified) return null;
    if (!check(i,r).ok) {
      r.rejected=true;
      return {status:'failed',pay:0};
    }
    if (i===5 && !r.live) {
      // The opening surge causes two new incidents. Keep the player's
      // gateway policy and records, so rebuilding from scratch is optional.
      r.live=true;
      r.undo=null;
      r.config.ports[1]=10;
      return {status:'surge',pay:0};
    }
    const stars=1+Number(!r.missed)+Number(!r.rejected);
    const pay=s.best[i]?0:shifts[i].pay;
    g.credits+=pay;
    s.best[i]=Math.max(s.best[i],stars);
    r.signed=true;
    return {status:'signed',stars,pay};
  }
  function restart(s,i) {
    if (!available(s,i)) return false;
    s.runs[i]=start(i);
    return true;
  }
  function cleanConfig(c,i) {
    const pair=(a,allowed)=>Array.isArray(a) && a.length===2 && a.every(x=>allowed.includes(x));
    if (!pair(c?.ports,[10,20]) || !pair(c.records,addresses) || !pair(c.pools,[0,1]) ||
        typeof c.cached!=='boolean' || (c.cached && i!==3) || !Array.isArray(c.rules) ||
        c.rules.length>10 || !c.rules.every(validRule)) return null;
    return clone(c);
  }
  function normalize(raw) {
    const s=fresh();
    shifts.forEach((_,i)=>{
      if (!available(s,i)) return;
      const best=raw?.best?.[i];
      if ([1,2,3].includes(best)) s.best[i]=best;
      const old=raw?.runs?.[i], c=cleanConfig(old?.config,i);
      if (!c) return;
      const r=s.runs[i];
      r.config=c;
      r.undo=cleanConfig(old.undo,i);
      for (const key of ['identified','missed','rejected']) r[key]=old[key]===true;
      r.live=i===5 && old.live===true && r.identified;
      r.signed=old.signed===true && !!s.best[i] && r.identified && (i!==5 || r.live) && check(i,r).ok;
    });
    return s;
  }
  return {clients,services,shifts,resolver,zones,targets,addresses,rule,start,fresh,normalize,available,
    summary,training,source,match,poolUp,probe,check,edit,diagnose,submit,restart,reference};
})();
