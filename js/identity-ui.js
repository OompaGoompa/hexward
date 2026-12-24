window.IdentityUI = function (A,helpers) {
  'use strict';
  const {app,$,spr,save,beep}=A, {toolbar,download}=helpers;
  const I=Identity, state=()=>A.G.identity;
  const nav=(page,text,primary=false)=>`<button class="btn${primary?'':' alt'}" data-iam="${page}">${text}</button>`;
  const action=(verb,text,n=-1,primary=false)=>`<button class="btn${primary?'':' alt'}" data-iam-act="${verb}" data-choice="${n}">${text}</button>`;
  const hint=result=>result?`<p class="hint ${result.ok?'yes':'no'}" role="status" id="iam-feedback">${result.message}</p>`:'';
  function banner() {
    const s=state();
    return `<button class="hx-launch iam-launch" data-iam="case">${spr('key')}
      <span><b class="px">Access Desk</b><small>Enterprise Identity · ${s.step}/4 reviews</small></span><span class="hx-arrow">→</span></button>`;
  }
  function show(page,body) {
    const s=state();
    const tabs=['case','people','tests','audit'].map((key,n)=>`<button data-iam="${key}" aria-pressed="${key===page}">${['Case','People','Tests','Audit'][n]}</button>`).join('');
    A.show('hq',`${toolbar('Access Desk')}<div class="seg iam-tabs">${tabs}</div>${body}`,'Identity',`Gull Point · ${s.step}/4 signed`);
  }
  function badge(n) {
    const s=state(), u=s.users[n], p=I.people[n];
    const active=u.enabled && u.mfa;
    const granted=I.roles.filter((_,k)=>u.grants[k]).map(x=>x.name);
    return `<article class="iam-badge" data-active="${active}">
      <div class="iam-band"><span>Gull Point Ferries</span><b>GP-0${n+1}</b></div>
      <div class="iam-face">${spr(p.icon)}<div><h2>${p.name}</h2><span>${p.account}</span></div></div>
      <div class="iam-tags"><span>${!u.exists?'Not created':u.enabled?'Enabled':'Disabled'}</span><span>${u.mfa?'MFA bound':'No MFA'}</span></div>
      <p>${granted.join(' + ')||'No assigned roles'}${u.direct?' · Direct grant':''}</p>
    </article>`;
  }
  function grantList(u) {
    return `<div class="iam-access">${I.rights.map(key=>{
      const via=I.roles.filter((x,n)=>u.grants[n] && x.permissions.includes(key)).map(x=>x.name);
      if (key==='board.publish' && u.direct) via.push('Exception');
      return `<div><span>${key}</span><b>${via.join(' + ')||'None'}</b></div>`;
    }).join('')}</div>`;
  }
  function roleEditor(u) {
    return `<h2>Role assignments</h2><p class="cap">Select a role to grant or remove it. Permissions from every selected role and direct grant add together.</p>
      <div class="iam-roles">${I.roles.map((x,k)=>`<button data-iam-act="role" data-choice="${k}" aria-pressed="${u.grants[k]}">
        <b>${u.grants[k]?'− Remove':'+ Grant'} ${x.name}</b><small>${x.permissions.join(' · ')}</small></button>`).join('')}</div>
      ${u.direct?`<p class="hint">EX-7 · Direct board.publish grant for emergency coverage. Expired at 18:00.</p>
        ${action('exception','Remove exception')}`:''}
      <h2>Effective grants</h2>${grantList(u)}`;
  }
  function sessions(s,u) {
    const old=s.step===2?'Board':'Manifest';
    return `<h2>Existing sessions</h2><p class="cap">The identity provider controls sign-in sessions. This app keeps its own copy of a permission until the session ends.</p>
      ${s.step>1?u.idp?action('identity','Revoke identity sessions'):'<p class="hint yes">Identity sessions revoked.</p>':''}
      ${u.app?`<p class="hint no">${old} · Old application access still active</p>${action('app','End '+old+' sessions')}`:'<p class="hint yes">Old application access ended.</p>'}`;
  }
  function onboard(s,u) {
    const badgeNumber=100+s.seed%700;
    if (!s.roster) return `<h2>Check the roster</h2><p>Approved hire · Ari · Badge GF-${badgeNumber}. Two profiles share this display name. The site lead will verify the holder in person.</p>
      ${new Eng.World(s.seed).shuffle([0,1]).map(n=>action('roster','Ari · GF-'+(badgeNumber+n*10),n)).join('')}`;
    if (!u.exists) return `<h2>Issue account</h2><p>Ari · GF-${badgeNumber} · Named account for the ferry terminal only.</p>${action('create','Create ari@pier.test',-1,true)}`;
    return `${u.mfa?'<p class="hint yes">Security key bound · local PIN verified.</p>':
      `<h2>Enrol MFA</h2><p>Simulate multifactor authentication (MFA). Choose an individual authenticator. No real key or PIN is needed.</p>
      ${action('enrol','Use the shared desk phone',1)}${action('enrol','Bind Ari’s security key with a PIN',0)}`}
      ${roleEditor(u)}`;
  }
  function investigation(s,u) {
    const e=I.evidence(s.seed);
    return `<h2>SOC evidence · ${s.read.filter(Boolean).length}/3</h2>
      <p class="cap">Local time · Preserve the sign-ins and check the independent sources before choosing a response.</p>
      ${e.sources.map((x,n)=>s.read[n]?`<div class="iam-evidence"><b>${x.name}</b>${x.text.map(line=>`<p>${line}</p>`).join('')}</div>`:
        `<button class="hx-entry" data-iam-act="read" data-choice="${n}">${spr(x.icon)}<span>${x.name}</span><b>→</b></button>`).join('')}
      ${!s.read.every(Boolean)?'':!s.isolated?`<h2>Which session is disputed?</h2>
        <p>Flag the disputed event for investigation and pause Ari’s account. Check the device and time before choosing.</p>
        ${e.signins.map((x,n)=>action('contain',x.session+' · '+x.device+' · '+x.time,n)).join('')}
        ${action('contain','Clear both based on MFA',2)}`:
        `<p class="hint yes">${e.signins[e.disputed].session} escalated. Evidence retained.</p>${sessions(s,u)}
        ${s.recovered?'<p class="hint yes">Supervised recovery complete.</p>':
          u.idp||u.app?'':`<p>The response lead has approved a managed replacement device and an in-person identity check.</p>${action('recover','Rebind MFA and restore sign-in',-1,true)}`}`}`;
  }
  function current(result) {
    const s=state(), t=I.ticket(s);
    if (!t) return complete();
    const u=s.users[t.who];
    const controls=s.step===0?onboard(s,u):s.step===1?roleEditor(u)+sessions(s,u):s.step===2?investigation(s,u):
      `${u.enabled?action('disable','Disable ferry sign-in',-1,true):'<p class="hint yes">New sign-ins blocked.</p>'}${roleEditor(u)}${sessions(s,u)}`;
    show('case',`<section class="box iam-ticket"><span class="sub">${t.id} · Approved scope · ${t.role}</span>
      <h2>${t.title}</h2>${badge(t.who)}<p class="hx-bubble">${t.note}</p>
      <details class="air-guide"><summary>Field guide</summary><p>${t.hint}</p></details></section>
      <section class="box">${hint(result)}${controls}</section>${nav('tests','Verify access',true)}
      <p class="cap">Earn a star for delivery, correct identity decisions and a clean first submission. You can run tests freely. Each ticket pays once.</p>`);
    if (result) $('#iam-feedback').scrollIntoView({block:'start'});
  }
  function people() {
    const s=state();
    show('people',`<section class="box"><h2>Ferry directory</h2>
      <p>These are client-specific accounts for the Change Window team. Access to this customer is separate from availability for other contracts.</p></section>
      ${s.users.map((u,n)=>`<section class="box">${badge(n)}
        <p class="cap">${I.people[n].assignment} · ${A.G.works.crew[n].work} changes delivered</p>
        ${grantList(u)}${n===I.subject(s)&&I.ticket(s)?nav('case','Manage active ticket'):''}
        </section>`).join('')}
      <button class="btn alt" data-works="team">Service desk team</button>`);
  }

  function paths() {
    const network=I.paths(A.G);
    return `<section class="box"><h2>Switchyard paths</h2>
      <p class="cap">${network.signed?'Your signed Last sailing gateway':'Reference gateway'} · Fresh requests only. Network reachability and account permission are separate checks.</p>
      ${network.items.map(x=>`<p class="iam-evidence">${x.label}<br>${x.permission} · <b>${x.decision}</b></p>`).join('')}
      <button class="btn alt" data-yd="home">Open Switchyard</button></section>`;
  }
  function tests(result) {
    const s=state(), t=I.ticket(s), checks=I.checks(s), ready=s.checked||!t;
    const yes=b=>b?'Yes':'No';
    show('tests',`<section class="box"><h2>${I.people[I.subject(s)].name} · Access tests</h2>
      <p>Compare assigned permissions with the approved work. Test sign-in and existing sessions separately. A disabled account can still have permissions assigned.</p>
      ${hint(result)}
      ${ready?`<h2>${checks.filter(x=>x.pass).length}/${checks.length} checks passed</h2>
        <div class="iam-results">${checks.map(x=>`<p class="hint ${x.pass?'yes':'no'}">${x.pass?'✓':'!'} ${x.label}<br><small>Expected ${yes(x.expected)} · Observed ${yes(x.actual)}</small></p>`).join('')}</div>
        ${t?`<p class="cap">Signing with failed checks costs the handoff star. Return to the case to fix them.</p>
        ${action('sign','Sign '+t.id,-1,true)}`:''}`:action('check','Run access tests',-1,true)}
      ${nav('case',t?'Back to case':'Career summary')}</section>${paths()}`);
  }
  function receipt(n,result) {
    const t=I.tickets[n];
    show('case',`<section class="box iam-ticket"><span class="sub">${t.id} · Signed</span>
      <h2>${t.title}</h2><p class="coin">${'★'.repeat(result.stars)}${result.pay?' · +$'+result.pay:''}</p>
      <p>${t.lesson}</p>${nav('case',n===3?'Finish campaign':'Next · '+I.tickets[n+1].title,true)}</section>${nav('audit','Review the log')}`);
  }
  function complete() {
    const s=state();
    show('case',`<section class="box iam-ticket"><span class="sub">Ferry contract · 4/4 signed</span>
      <h2>Access review complete</h2><p class="coin">Best · ${I.total(s)}/12 stars</p>
      <button class="btn alt" data-op-preview="gear" data-piece="4">Key lens unlocked · Try on</button>
      <p>Ari can publish. Noa retains duty lead access. Kit’s old sessions have ended and the ferry account is disabled.</p>
      ${nav('audit','Inspect final record',true)}<button class="btn alt" data-works="career">Skills portfolio</button>
      <details class="air-guide"><summary>Replay campaign</summary><p>Reset the ferry directory for a new run. Your best scores and credits stay. Repeat reviews pay no additional credits.</p>
      ${action('replay','Restart all four reviews')}</details></section>${paths()}`);
  }
  function audit() {
    const s=state(), row=I.snapshot(s), ev=I.evidence(s.seed);
    show('audit',`<section class="box"><h2>Review in Python</h2>
      <p>${row.ticket} · ${row.account}</p><p>Save the current synthetic account and checker in the same folder. Run this command with Python 3.8 or newer.</p>
      <button class="btn" id="iam-json">Download access.json</button>
      <button class="btn alt" id="iam-python">Download review_access.py</button>
      <pre class="cmd">python review_access.py access.json</pre>
      <p class="cap">The script compares the snapshot with the ferry approvals. It reads a local file only. No credentials or player names are exported.</p></section>
      <section class="box"><h2>Signed handoffs</h2>
      ${s.scores.map((stars,n)=>`<article class="iam-evidence"><b>${I.tickets[n].id} · ${I.people[I.tickets[n].who].name} · ${stars}/3</b>
        <p>${I.tickets[n].lesson}</p>${n===2?`<p>Alert ${ev.signins[ev.disputed].session} escalated. Both sessions ended before supervised recovery.</p>`:''}</article>`).join('')||'<p>No signed reviews yet.</p>'}</section>
      <details class="air-guide"><summary>Practice references</summary>
        <a href="https://www.cisecurity.org/controls/access-control-management" target="_blank" rel="noopener noreferrer">CIS · Access control</a>
        <a href="https://pages.nist.gov/800-63-4/sp800-63b.html" target="_blank" rel="noopener noreferrer">NIST · Authentication</a>
        <a href="https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access" target="_blank" rel="noopener noreferrer">Microsoft · Session revocation</a>
      </details>`);
    $('#iam-json').onclick=()=>download('access.json',IdentityExport.data(s),'application/json');
    $('#iam-python').onclick=()=>download('review_access.py',IdentityExport.python(),'text/plain');
  }
  const pages={case:current,tests,people,audit};
  app.addEventListener('click',event=>{
    const b=event.target.closest('[data-iam],[data-iam-act]');
    if (!b || b.disabled) return;
    if (b.dataset.iam) {beep('tap');return pages[b.dataset.iam]();}
    const verb=b.dataset.iamAct, step=state().step;
    if (verb==='replay') {
      if (I.replay(A.G)) {save();current();}
      return;
    }
    const result=I.act(A.G,verb,Number(b.dataset.choice));
    if (!result) return;
    save();beep(result.pay?'coin':result.ok?'tap':'bad');
    if (result.stars) return receipt(step,result);
    if (verb==='sign'||verb==='check') return tests(result);
    current(result);
  });
  return {banner};
};
