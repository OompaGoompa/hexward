window.CloudUI = function(A,helpers) {
  'use strict';
  const {toolbar,download}=helpers;
  const {app,$,show,save,beep,esc}=A, C=Cloud;
  const state=()=>A.G.cloud, run=()=>state().runs[i], spec=()=>C.flights[i];
  let i=0;
  const nav=(page,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-cl="${page}">${label}</button>`;
  const reward='<button class="btn alt" data-op-preview="jacket" data-piece="5">Flight suit · Try on</button>';
  function banner(){
    return `<button class="hx-launch cl-launch" data-cl="home">${A.spr('router')}<span><b class="px">Cloudline</b>
      <small>Cloud security · ${C.count(state())}/4 flights</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(page,body,scene=false){
    const tabs=page==='home'?'':`<div class="seg cl-tabs">${['home','log','policy','check','kit'].map((key,j)=>
      `<button data-cl="${key}" aria-pressed="${key===page}">${['Flights','Log','Policy','Test','Kit'][j]}</button>`).join('')}</div>`;
    const title=page==='home'?'Skyport · Port Meridian':`Flight ${i+1} · ${spec().title}`;
    show('hq',toolbar('Cloudline')+tabs+(scene?`<canvas id="cl-deck" class="pix" width="240" height="144" role="img"
      aria-label="Your operator on the rooftop. ${run().signed?'Flight departed':run().tested&&!C.findings(run()).length?'Cleared for departure':'Flight on hold'}"></canvas>`:'')+body,
      'Cloud security',title);
    const cv=$('#cl-deck');
    if(cv){const fn=CloudArt(cv,run(),A.G.operator);fn(0,1200);A.loop({cv,fn});}
  }
  function home(){
    const s=state(), next=s.runs.findIndex(r=>!r.signed);
    i=next<0?3:next;
    render('home',`<section class="box cl-panel"><span class="sub">${C.count(s)}/4 flights · ${C.stars(s)}/12 best stars</span>
      <h2>Clear the weather fleet</h2><p>Ferries need fresh charts. Trace a storage request, fix the access rules and clear the airship to fly.</p>
      ${next<0?reward:`<button class="btn" data-cl-flight="${i}">${run().pinned?'Resume':'Board'} · ${spec().title}</button>`}</section>
      <div class="cl-list">${C.flights.map((f,n)=>`<button class="hx-entry" data-cl-flight="${n}" ${C.available(s,n)?'':'disabled'}>
        ${A.spr(C.available(s,n)?'router':'lock')}<span><b>${n+1} · ${f.title}</b><small>${s.best[n]?s.best[n]+'/3 best stars':C.available(s,n)?'Ready':'Sign the previous flight'}</small></span>
        <span>$${f.pay}</span></button>`).join('')}</div>
      <p class="cap">Earn a star for signing, one for pinning the right event first and one for the first correct handoff. Four flights unlock the Flight suit. Replay to improve your stars.</p>
      <p class="cap">Simulated storage and audit records. No account, credentials or cloud connection required.</p>`,true);
  }
  function enter(n){
    if(!C.available(state(),n))return;
    i=n;
    const r=run();
    if(r.signed||r.tested)check();else if(r.pinned)policy();else log();
  }
  function log(missed=false){
    const r=run();
    render('log',`<section class="box cl-panel"><h2>${spec().title}</h2><p>${spec().brief}</p>
      <p class="cap">GetObject reads a file. PutObject writes one. Each row is a simplified S3 data event from before the changes. Times in UTC.</p>
      ${r.pinned?nav('policy','Review policy'):`<p class="hint ${missed?'no':''}" role="status">${missed?'Check the role, action, path and result together. Try another event.':'Tap the event that matches the report.'}</p>`}</section>
      <div class="cl-list">${C.events(r).map((e,j)=>{
        const hit=r.pinned&&C.match(r,e);
        return `<button class="cl-event" data-cl-event="${j}" ${r.pinned?'disabled':''} aria-pressed="${hit}">
          <b>${hit?'✓ ':''}${e.eventTime.slice(11,16)} · ${e.role}</b> <span class="${e.errorCode?'cl-stop':'cl-ok'}">${e.errorCode||'Success'}</span>
          <small>${e.eventName} · ${e.requestParameters.key}</small></button>`;
      }).join('')}</div>
      <p class="cap">These exercises include object-level data events. A missing event in a real log could also mean that logging was never enabled for that object.</p>`);
  }
  const approval=`<p>Pilot reads charts. Weather writes charts. Clerk reads crew files. Deny all other requests.</p>
    <p class="cap">A bucket stores objects. The prefix is the start of an object’s key. Here charts/* covers every key starting with charts/. A lone * covers the entire bucket. Off removes a statement.</p>`;
  const locked=()=>`<section class="box cl-panel"><p>Pin the opening event before changing or testing permissions.</p>${nav('log','Investigate')}</section>`;
  const json=val=>`<pre class="cmd">${esc(JSON.stringify(val,null,2))}</pre>`;
  function policy(){
    const r=run(), f=spec();
    if(!r.pinned)return render('policy',locked());
    const rules=C.rules(r), event=C.events(r).find(e=>C.match(r,e));
    render('policy',`<section class="box cl-panel"><h2>${r.signed?'Signed policy':'Change request'}</h2>
      <p>${f.brief}</p>
      <details class="air-guide"><summary>Approved access and prefixes</summary>${approval}</details></section>
      <section class="box cl-fields"><p class="cl-pin">✓ Pinned · ${event.role} · ${event.errorCode||'Success'}<br>${event.eventName} · ${event.requestParameters.key}</p>
      <p class="cap">Pilot reads charts. Weather writes charts. Clerk reads crew files. No other access.</p>
      ${f.slots.map(({index,choices},j)=>{
        const [source,role,effect,action,path]=rules[index];
        return `<label>${source} · ${role} · ${effect} ${action}
          <select data-cl-pick="${j}" ${r.signed?'disabled':''}>${choices.map(p=>`<option value="${p}" ${p===path?'selected':''}>${p==='off'?'Off':p==='*'?'* · All objects':p+'/*'}</option>`).join('')}</select></label>`;
      }).join('')}
      <p id="cl-change" class="cap" role="status">${r.tested?'Last test saved.':'Run the access tests after editing.'}</p>
      ${r.signed?nav('check','Flight signed'):nav('run','Test all 18 requests')}</section>
      <details class="air-guide cl-code"><summary>Inspect all policy statements</summary><div id="cl-json">${json(C.policy(r))}</div></details>
      <section class="box cl-panel"><h2>How access works</h2><p>In this single account, an allow can come from a role or the bucket. Any matching explicit deny wins. Without a matching allow, access is denied.</p>
      <p class="cap">A role is a set of permissions used by a worker. A bucket rule names its principal, the role it applies to. Only the statements listed in the change request can be edited.</p></section>`);
    app.querySelectorAll('[data-cl-pick]').forEach(el=>el.onchange=()=>{
      if(C.set(r,Number(el.dataset.clPick),el.value)){
        save();$('#cl-json').innerHTML=json(C.policy(r));$('#cl-change').textContent='Draft saved. Run the tests again.';
      }
    });
  }
  function check(message=''){
    const r=run(), f=spec();
    if(!r.pinned)return render('check',locked());
    if(!r.tested)return render('check',`<section class="box cl-panel"><h2>Awaiting tests</h2>
      <p>Check all three roles against reads and writes under charts, crew and archive.</p>${nav('run','Test all 18 requests')}${nav('policy','Edit policy',true)}</section>`);
    const rows=C.checks(r), issues=C.findings(r), bad=rows.filter(row=>row.expected!==row.allowed);
    const entry=row=>`<div class="cl-row"><b>${row.role} · ${row.action}</b><code>${row.key}</code>
      <small class="${row.expected===row.allowed?'cl-ok':'cl-stop'}">Need ${row.expected?'allow':'deny'} · ${row.reason}</small></div>`;
    const result=r.signed?`<h2>Flight signed</h2><b class="cl-ok">${state().best[i]}/3 best stars</b><p>${f.lesson}</p>
      ${i===3?reward:`<button class="btn" data-cl-flight="${i+1}">Next · ${C.flights[i+1].title}</button>`}
      ${nav('replay','Replay · Keep stars',true)}`:issues.length?`<h2>Flight on hold</h2>
      ${issues.slice(bad.length).map(reason=>`<p class="cl-stop">${reason}</p>`).join('')}${bad.map(entry).join('')}${nav('policy','Review policy')}`:
      `<h2>Ready to sign</h2><p>${f.question}</p>${new Eng.World(r.seed+671).shuffle([0,1,2]).map(n=>
        `<button class="btn alt hx-choice" data-cl-answer="${n}">${f.answers[n]}</button>`).join('')}`;
    render('check',`<section class="box cl-panel"><span class="sub">${18-bad.length}/18 requests match · ${issues.length?'Review':'Clear'}</span>
      ${message?`<p class="hint ${r.signed?'yes':'no'}" role="status">${message}</p>`:''}${result}</section>
      <details class="air-guide"><summary>All 18 decisions</summary>${rows.map(entry).join('')}</details>${nav('kit','Offline exercise',true)}`,true);
  }
  function kit(){
    render('kit',`<section class="box cl-panel cl-code"><h2>Offline exercise</h2><p>Download the current draft and its opening events. Save the Python reader in the same folder.</p>
      <button id="cl-data" class="btn">Download flight.json</button><button id="cl-python" class="btn alt">Download review_flight.py</button>
      <pre class="cmd">python review_flight.py flight.json</pre>
      <p>Python 3.8+ · Standard library only. Compare the issues with the in-game tests. Edit a Resource prefix in a copy, predict which requests will change, then rerun it.</p>
      <p class="cap">This reader only models the lab’s same-account rules. Empty statement lists mean no policy attached. Never deploy these exercise files or use them to assess real access.</p></section>
      <details class="air-guide cl-code"><summary>View exercise JSON</summary><pre class="cmd">${esc(CloudExport.json(run()))}</pre></details>`);
    $('#cl-data').onclick=()=>download('flight.json',CloudExport.json(run()),'application/json');
    $('#cl-python').onclick=()=>download('review_flight.py',CloudExport.python(),'text/plain');
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-cl],[data-cl-flight],[data-cl-event],[data-cl-answer]');
    if(!b||b.disabled)return;
    const d=b.dataset;
    beep('tap');
    if(d.clFlight!==undefined)return enter(Number(d.clFlight));
    if(d.clEvent!==undefined){
      const ok=C.pin(run(),Number(d.clEvent));
      save();beep(ok?'good':'bad');return ok?policy():log(true);
    }
    if(d.clAnswer!==undefined){
      const result=C.sign(A.G,i,Number(d.clAnswer));
      if(!result)return;
      save();beep(result.ok?'coin':'bad');
      return check(!result.ok?'Recheck the event and policy decisions.':result.pay?'Flight fee +$'+result.pay:'Replay recorded.');
    }
    if(d.cl==='run'){C.test(run());save();return check();}
    if(d.cl==='replay'){if(C.replay(state(),i)){save();enter(i);}return;}
    ({home,log,policy,check,kit})[d.cl]();
  });
  return {banner};
};
