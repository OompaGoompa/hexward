window.Station = (function () {
  'use strict';
  const {hosts,cases}=STATION_LABS;
  const roll=()=>1+Math.floor(Math.random()*999999);
  const ready=(r,k)=>r.on[k] && (k===0?r.mode[1]==='4':r.acl!=='Missing');
  const exact=(r,k)=>k===0?r.mode==='640':r.acl==='R';
  const start=(i,seed=roll())=>{
    const c=cases[i], rng=new Eng.World(seed);
    return {i,seed,on:c.on.slice(),mode:i===4 && rng.int(0,1)?'620':c.mode,acl:c.acl,
      sailing:'F'+rng.int(100,999)+' G'+rng.int(1,8), seen:[0,0],audit:[],unsafe:false,wrong:false,tested:false,signed:false};
  };
  const fresh=()=>({runs:cases.map((_,i)=>start(i)),best:cases.map(()=>0)});
  const available=(s,i)=>Number.isInteger(i) && !!cases[i] && (!i || s.best[i-1]>0);
  const count=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((x,n)=>x+n,0);
  const training=s=>count(s)?[`Beacon Station · ${count(s)}/5 server shifts · ${stars(s)}/15 stars`]:[];
  const status=(r,k)=>r.on[k]?'Running':k===0 && r.i!==0?'Failed':'Stopped';
  const access=(r,k)=>k===0?r.mode:r.acl;
  const inspected=(r,k)=>r.seen[k]===7;
  const verified=r=>r.tested && cases[r.i].scope.every(k=>inspected(r,k) && ready(r,k) && exact(r,k));
  const screen=r=>!r.tested?'STANDBY':ready(r,0) && ready(r,1)?r.sailing:'STALE';
  function state(r,k) {
    if (!r.on[k]) return status(r,k);
    if (r.tested && !ready(r,k)) return 'Stale';
    if ((r.seen[k]&4) && !exact(r,k)) return 'Review';
    return r.tested && ready(r,k) && exact(r,k)?'Online':'Running';
  }
  function log(r,k) {
    const changed=(op)=>r.audit.includes(k+op);
    const lines=[cases[r.i].logs[k]];
    if (changed('start')) lines.push(k?'Service entered the running state.':'Loaded the current timetable. Publisher ready.');
    if (r.tested && r.on[k]) lines.push(k?screen(r)===r.sailing?'Screen shows '+r.sailing+'.':'Previous screen retained.':
      'Published '+r.sailing+'.');
    return lines.map((text,n)=>`${cases[r.i].time}:0${n} ${hosts[k].service} · ${text}`).reverse().join('\n');
  }
  function describe(r,k,op) {
    if (op==='logs') return log(r,k);
    if (op==='status') return k?`Status   Name         DisplayName\n${status(r,1).padEnd(9)}PierDisplay  Pier departure board`:
      `● beacon.service - Ferry publisher\n  Loaded: loaded\n  Active: ${r.on[0]?'active (running)':status(r,0)==='Failed'?'failed (Result: exit-code)':'inactive (dead)'}`;
    if (op==='access') return k?`${hosts[1].file}\n  NT AUTHORITY\\SYSTEM:(F)\n  BUILTIN\\Administrators:(F)${r.acl==='Missing'?'':'\n  PIER-WIN\\PierSvc:('+r.acl+')'}`:`${r.mode} root pier`;
    if (op==='repair') return k?'Successfully processed 1 files; Failed processing 0 files\nCheck the access list again.':'Mode set. Check the file again before sign-off.';
    if (op==='start') return 'Start accepted. Query the service again to confirm its state.';
    return 'Change blocked. The approved scope permits only the specified file and access level.';
  }
  function parse(k,line) {
    if (typeof line!=='string' || line.length>200 || /[\r\n]/.test(line)) return null;
    const clean=line.trim().replace(/[ \t]+/g,' ');
    if (k===0) {
      if (/^systemctl (status|start) beacon(?:\.service)?$/.test(clean)) return clean.split(' ')[1];
      if (/^journalctl -u beacon(?:\.service)? -n 5(?: --no-pager)?$/.test(clean)) return 'logs';
      if (/^stat -c (["'])%a %U %G\1 \/srv\/beacon\/sailings\.csv$/.test(clean)) return 'access';
      const mode=/^chmod 0?([0-7]{3}) \/srv\/beacon\/sailings\.csv$/.exec(clean);
      if (mode) return mode[1]==='640'?'repair':'unsafe';
    } else if (k===1) {
      if (/^Get-Service (?:-Name )?PierDisplay$/i.test(clean)) return 'status';
      if (/^Start-Service (?:-Name )?PierDisplay$/i.test(clean)) return 'start';
      if (/^Get-WinEvent -FilterHashtable @\{ *LogName *= *(['"])Application\1 *; *ProviderName *= *(['"])PierDisplay\2 *\} -MaxEvents 5$/i.test(clean)) return 'logs';
      if (/^icacls C:\\Pier\\layout\.ini$/i.test(clean)) return 'access';
      const grant=/^icacls C:\\Pier\\layout\.ini \/grant(:r)? (['"]?)PierSvc:([RMF])\2$/i.exec(clean);
      if (grant) return grant[1] && grant[3].toUpperCase()==='R'?'repair':'unsafe';
    }
    return null;
  }
  const flags={status:1,logs:2,access:4};
  // Only canonical action names survive a save. Read operations are
  // idempotent until the associated service or file changes.
  function perform(r,k,op) {
    if (r.signed || !cases[r.i].scope.includes(k)) return null;
    const block=message=>({ok:false,message});
    if (op==='unsafe') {
      if (!r.unsafe) r.audit.push(k+op);
      r.unsafe=true;
      return block(describe(r,k,op));
    }
    if (Object.hasOwn(flags,op)) {
      if (!(r.seen[k]&flags[op])) r.audit.push(k+op);
      r.seen[k]|=flags[op];
    } else if (op==='start'||op==='repair') {
      if (op==='repair' && exact(r,k)) return block('The approved permission is already set. Leave this file unchanged.');
      if (op==='start' && r.on[k]) return block('Already running. Check file access and test the board.');
      if ((r.seen[k]&3)!==3 || (op==='repair' && !(r.seen[k]&4)))
        return block('Collect service status and logs before changing this host. Inspect the file before editing its permissions.');
      if (op==='start' && !exact(r,k)) return block('Preflight stopped the start. Compare the file permissions with the approved baseline first.');
      if (op==='start') {r.on[k]=true;r.seen[k]&=~1;}
      else {
        if (k===0) r.mode='640'; else r.acl='R';
        r.seen[k]&=~4;
      }
      r.audit.push(k+op);
      r.tested=false;
    } else return null;
    return {ok:true,message:describe(r,k,op)};
  }
  function command(r,k,line) {
    const op=parse(k,line);
    if (!op) return {ok:false,message:'This lab accepts the commands in the guide for the selected host. Check spelling, quoting and path. No command ran on your device.'};
    return perform(r,k,op);
  }
  function probe(r) {
    if (r.signed) return false;
    r.tested=true;
    return verified(r);
  }
  function submit(g,i,choice) {
    const s=g.station;
    if (!available(s,i) || ![0,1,2].includes(choice)) return null;
    const r=s.runs[i];
    if (!verified(r) || r.signed) return null;
    if (choice!==0) {r.wrong=true;return {pay:0,ok:false};}
    const score=1+Number(!r.unsafe)+Number(!r.wrong), pay=s.best[i]?0:cases[i].pay;
    r.signed=true;
    s.best[i]=Math.max(s.best[i],score);
    g.credits+=pay;
    return {ok:true,pay,score};
  }
  function replay(s,i) {
    if (!available(s,i) || !s.runs[i].signed) return false;
    s.runs[i]=start(i,s.runs[i].seed%999999+1);
    return true;
  }
  function normalize(raw) {
    const s=fresh();
    cases.forEach((_,i)=>{
      const old=raw?.runs?.[i];
      if (!Number.isInteger(old?.seed) || old.seed<1 || old.seed>999999) return;
      const r=s.runs[i]=start(i,old.seed);
      if (!available(s,i)) return;
      if (Array.isArray(old.audit)) for (const code of old.audit.slice(0,24)) {
        if (typeof code==='string' && /^[01](status|logs|access|repair|start|unsafe)$/.test(code)) perform(r,Number(code[0]),code.slice(1));
      }
      if ([1,2,3].includes(raw.best?.[i])) s.best[i]=raw.best[i];
      r.tested=old.tested===true;
      r.wrong=old.wrong===true;
      r.signed=old.signed===true && !!s.best[i] && verified(r);
    });
    return s;
  }
  return {hosts,cases,start,fresh,normalize,available,count,stars,training,ready,exact,status,access,inspected,
    verified,screen,state,log,parse,command,probe,submit,replay};
})();
