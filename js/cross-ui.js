window.CrossUI=function(A,helpers){
  'use strict';
  const {app,$,show,save,beep}=A,{toolbar,download}=helpers,C=Crosscurrent,X=CrossExport;
  const state=()=>A.G.cross,run=()=>state().active;
  const button=(k,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-cc="${k}">${label}</button>`;
  const reward='<button class="btn alt" data-op-preview="gear" data-piece="7">Tide visor · Try on</button>';
  const support=['No relief yet','Owner · new duty approved','Mobile link · feed protected'];
  function banner(){
    const s=state();
    return `<button class="hx-launch cc-launch" data-cc="home">${A.spr('globe')}<span><b class="px">Crosscurrent</b>
      <small>${s.active?'On site · '+C.sites[s.area].client:'Open world · '+C.recent(s).length+'/4 districts'}</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(page,body,art=false){
    const s=state(),v=MeridianArt.view(A.G,s.area),c=C.sites[s.area];
    const tabs=['home','plan','trace','fix','log'].map((k,n)=>`<button data-cc="${k}" aria-pressed="${k===page}">${['City','Plan','SOC','Test','Log'][n]}</button>`).join('');
    show('hq',toolbar('Crosscurrent')+`<div class="seg cc-tabs">${tabs}</div>`+
      (art?`<canvas class="pix" id="cc-site" width="240" height="144" role="img" aria-label="${c.area} · ${v.held?c.outage:c.live}"></canvas>`:'')+body,
      'Port Meridian',`Tour ${s.tour} · ${c.area}`);
    const cv=$('#cc-site');
    if(cv){const fn=MeridianArt.site(cv,A.G,s.area);fn(0,1200);A.loop({cv,fn});}
  }
  function home(msg=''){
    const s=state(),a=run(),i=s.area,c=C.sites[i],d=C.recent(s),done=d.length===4;
    const nav=C.sites.map((x,j)=>`<button data-cc-area="${j}" aria-pressed="${j===i}" ${a?'disabled':''}>
      <b>${x.area}</b><small>${C.closed(s,j)?'✓ Restored':a?.i===j?'On site':s.locked?'Travel →':'Preview'}</small></button>`).join('');
    const stage=a?`<p>${c.event} ${C.initial(a)[2]?c.live:c.outage}</p>
      ${a.finding===null?button('trace','Investigate · SOC'):button('fix',C.ready(a)?'Choose next handoff':'Verify the repair')}`:
      done?`<p>Every district is working. Next tour brings new transfers, fresh sessions and a different audit question.</p>
        ${reward}${button('again','Next tour · Keep best')}${button('log','Read the city log',true)}`:
      !s.locked?`<p>Four job transfers. One storm season. Assign people and backup links now, then travel between districts to see who needs help.</p>
        ${button('plan',s.tour===1?'Plan the first tour':'Review coverage')}`:
      C.closed(s,i)?`<p>${c.live} Select another district below.</p>`:
      `<p>${c.actor} moved from ${c.old} to ${c.role}. ${c.event}</p>
        ${button('deploy','Go on site · Week '+C.week(s))}`;
    render('home',`<section class="box cc-panel"><span class="sub">${d.length}/4 restored · ${C.stars(s)}/12 best stars</span>
      <h2>${done?'City in motion':c.client}</h2>${msg?`<b role="status" class="cc-good">${msg}</b>`:''}
      ${stage}${s.locked?`<small>${a?'This visit':'Next visit'} · ${support[s.support]}</small>`:''}</section>
      <div class="cc-grid">${nav}</div>
      <section class="box cc-card"><b>${Operations.offices[A.G.harbour.ops.office].name} · ${C.staff(A.G).join(' / ')}</b>
      <small>Visits advance the tour. You can leave to take other jobs and resume here.</small>
      ${button('log','Files and Python kit',true)}</section>`,true);
  }
  function plan(message=''){
    const g=A.G,s=state(),cap=C.capacity(g);
    const pick=(key,i,label)=>`<button data-cc-budget="${key}" data-index="${i}" aria-pressed="${C.has(s[key],i)}" ${s.locked?'disabled':''}>${label} ${C.has(s[key],i)?'✓':'+'}</button>`;
    render('plan',`<section class="box cc-panel"><h2>${s.locked?'Coverage locked':'Before the storm'}</h2>
      <p>Reviewers remove old access when someone changes jobs. A second link keeps a site running when its main line fails.</p>
      <small>${s.locked?'This plan lasts four visits.':'Assign at least one of each. Tap again to move a resource. The plan lasts four visits.'}</small></section>
      <div class="cc-tray"><span role="status">${message||`Reviews ${C.bits(s.review)}/${cap.review} · Links ${C.bits(s.route)}/${cap.route}`}</span>
        ${s.locked?button('home','City'):button('lock','Commit')}</div>
      ${C.sites.map((c,i)=>`<section class="box cc-card"><b>${c.area} · ${c.client}</b>
        <small>${c.actor} · ${c.old} → ${c.role}</small>
        <div class="cc-grid">${pick('review',i,'Review')}${pick('route',i,'Link')}</div></section>`).join('')}
      <section class="box cc-card"><h2>Expand the team</h2>
      <p>A Shop analyst and your first Highrise hire each add one review. Leasing the loft and completing all six Switchyard shifts each add one link.</p>
      <small>Coverage changes apply when you commit your next plan. Each tour has its own clock. On-call rent and calls stay separate.</small>
      <button class="btn alt" data-hr="home">Highrise · Recruit</button>
      <button class="btn alt" data-desk="company">Company · Offices</button>
      <button class="btn alt" data-yd="home">Switchyard · Networks</button></section>`);
  }
  const idle=()=>`<section class="box cc-panel"><h2>Visit a district first</h2>${button('home','Open city')}</section>`;
  function trace(){
    const a=run();
    if(!a)return render('trace',idle());
    const p=C.packet(a),c=C.sites[a.i];
    render('trace',`<section class="box cc-panel"><span class="sub">${p.reference} · Week ${a.week} · UTC</span>
      <h2>${p.person}</h2><p>Week ${a.week-2} · ${c.old} → ${c.role}. The owner approved ${c.needed} only.</p>
      <p>Did the app allow this staff member’s request for <b>${p.requested}</b>? Pin their sign-in, gateway and application records in time order.</p>
      <details class="air-guide"><summary>How to read the logs</summary>
        <p>Match both the PM staff ID and S session ID. A successful sign-in establishes a session. CONNECTED records a network path. Only the matching application event tells you its decision. Permission alone cannot prove intent or a completed download.</p>
      </details></section>
      <div class="cc-tray"><span id="cc-pins" role="status"></span>${button(a.finding===null?'verdict':'fix',a.finding===null?'Decide':'Test')}</div>
      <div class="cc-list">${p.events.map(e=>`<button class="cc-event" data-cc-pin="${e.id}" ${a.finding!==null?'disabled':''}>
        <b>${e.id} · ${e.time} · ${e.source}</b><small>${e.subject} / ${e.session}</small>
        ${e.resource} · ${e.outcome}</button>`).join('')}</div>
      <section class="box cc-card" id="cc-verdict"><h2>${p.requested}</h2>
        <p>${p.id} · Application decision</p>
        ${a.finding===null?['Denied','Allowed','Connection alone proves access'].map((label,n)=>`<button class="cc-event" data-cc-find="${n}">${label}</button>`).join(''):button('fix','Linked · Verify access')}
        <p id="cc-answer" class="cc-warn" role="status"></p></section>`);
    pins();
  }
  function pins(msg=''){
    const a=run();
    $('#cc-pins').textContent=msg||a.pins.join(' → ')||'Pin 3 events';
    app.querySelectorAll('[data-cc-pin]').forEach(b=>b.setAttribute('aria-pressed',String(a.pins.includes(b.dataset.ccPin))));
  }
  function fix(){
    const a=run();
    if(!a)return render('fix',idle());
    if(a.finding===null)return render('fix',`<section class="box cc-panel"><h2>Link the evidence first</h2>${button('trace','Investigate')}</section>`);
    const c=C.sites[a.i],p=C.packet(a),ok=C.ready(a);
    render('fix',`<section class="box cc-panel"><h2>${c.feed}</h2>
      <p>${p.requested} · ${p.allow?'Allowed':'Denied'}. ${a.review?'The reviewer removed the old grant.':'No reviewer was assigned. The old grant survived.'}</p>
      <p>${p.live?c.live:c.outage} ${a.route?'Fixed backup online.':a.support===2?'Mobile link online.':'Both service paths need attention.'}</p>
      <small>Owner policy · Keep only ${c.needed} for ${c.actor}. Deliver the feed privately. Keep anonymous access off.</small></section>
      <section class="box cc-card"><h2>Test environment</h2>
      ${C.controls(a).map((label,j)=>`<button class="cc-switch" data-cc-bit="${j}" aria-pressed="${a.access[j]}"><span>${label}</span><b>${a.access[j]?'ON':'OFF'}</b></button>`).join('')}
      ${button('test','Run four checks')}<p class="cap">Only the handoff applies a tested change to the city.</p></section>
      <section class="box cc-card" id="cc-results" role="status">${a.tested?C.checks(a).map(([text,pass])=>`<p class="${pass?'cc-good':'cc-warn'}">${pass?'PASS':'FAIL'} · ${text}</p>`).join(''):'Run the checks after any change.'}
      ${ok?`<h2>Send relief ahead</h2><p>Choose one for your next visit, even across tours. A mobile link adds no benefit where a fixed backup already exists.</p>
        <button class="cc-event" data-cc-relief="1">Owner liaison · Activate the next employee’s new duties in advance.</button>
        <button class="cc-event" data-cc-relief="2">Mobile link · Protect the next feed if its main link fails.</button>`:''}</section>`);
  }
  function log(){
    const s=state(),a=run()||s.history[0];
    render('log',`<section class="box cc-panel"><h2>City ledger</h2>
      <p>First recovery pays $450 per district. Earn stars for closing, linking the right evidence on your first decision and passing the first test. Revisit to improve your best.</p>
      ${s.history.length?button('report','Save handoffs'):''}</section>
      ${a?`<section class="box cc-card"><h2>Local audit · Week ${a.week}</h2>
        <p>Save both files together. Python follows the staff session and lists failed checks in ${run()?'your current proposal':'the completed repair'}.</p>
        ${button('data','Save city.json',true)}${button('python','Save audit_city.py',true)}
        <pre class="cmd">python audit_city.py city.json</pre>
        <small>Python 3.8+ · Fictional logs only. Each case covers one morning in UTC.</small></section>`:'<p>Visit a site to unlock its Python kit.</p>'}
      ${s.history.map(h=>`<section class="box cc-card"><b>Week ${h.week} · ${C.sites[h.i].client}</b>
        <small>${h.score}/3 stars · ${h.review?'Old grant caught':'Old grant removed on site'} · ${C.initial(h)[2]?'No outage':'Feed restored'}</small>
        <p>Sent ahead · ${support[h.next]}</p></section>`).join('')}
      <p class="cap">The latest 12 visits stay in the ledger. Best scores and unlocks persist.</p>`);
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-cc],[data-cc-area],[data-cc-budget],[data-cc-pin],[data-cc-find],[data-cc-bit],[data-cc-relief]');
    if(!b||b.disabled)return;
    const d=b.dataset,k=d.cc,s=state(),a=run();
    beep('tap');
    if(d.ccArea!==undefined){if(C.visit(s,+d.ccArea)){save();home();}return;}
    if(d.ccBudget){
      if(!C.toggle(A.G,d.ccBudget,+d.index)){$('.cc-tray span').textContent='Move a resource first.';return;}
      const y=$('main').scrollTop;save();plan();$('main').scrollTop=y;return;
    }
    if(k==='lock'){
      if(!C.lock(A.G))return plan('Check both budgets.');
      save();return home('Two weeks later · Storm alert');
    }
    if(k==='deploy'){if(C.deploy(s,s.area)){save();home();}return;}
    if(d.ccPin){if(!C.pin(a,d.ccPin))return pins('Unpin an event first.');save();pins();$('#cc-answer').textContent='';return;}
    if(k==='verdict'){
      if(a.pins.length!==3)return pins('Pin three events.');
      return $('#cc-verdict').scrollIntoView({block:'end'});
    }
    if(d.ccFind!==undefined){
      const out=C.conclude(a,+d.ccFind);save();
      if(out==='linked'){beep('good');return fix();}
      $('#cc-answer').textContent=({scope:'Match staff ID, session and requested resource.',order:'Use time order. Unpin and reorder the events.',claim:'Check the app outcome for the requested resource.'})[out]||'Pin three events first.';return;
    }
    if(d.ccBit!==undefined){
      if(C.flip(a,+d.ccBit)){const y=$('main').scrollTop;save();fix();$('main').scrollTop=y;}return;
    }
    if(k==='test'){C.test(a);save();fix();$('#cc-results').scrollIntoView({block:'end'});return;}
    if(d.ccRelief!==undefined){
      const out=C.finish(A.G,+d.ccRelief);if(!out)return;
      save();beep(out.pay?'coin':'good');return home(`${C.sites[s.area].client} · ${out.score}/3 stars${out.pay?' · +$'+out.pay:''}`);
    }
    if(k==='again'){if(C.advance(s)){save();plan();}return;}
    if(k==='data')return download('city.json',X.evidence(a||s.history[0]),'application/json');
    if(k==='python')return download('audit_city.py',X.python,'text/plain');
    if(k==='report')return download('handoffs.txt',X.log(s),'text/plain');
    ({home,plan,trace,fix,log})[k]();
  });
  return {banner,home};
};
