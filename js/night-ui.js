window.NightUI = function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers;
  const {app,$,show,beep,save}=A,N=Night,X=NightExport,state=()=>A.G.night;
  const btn=(k,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-nf="${k}">${label}</button>`;
  const owl='<button class="btn alt" data-op-preview="buddy" data-piece="6">Ember owl · Try on</button>';
  const badge=a=>['Offline','Staged','Held','Open'][a.phase];
  const goal=(a,h)=>a.at?`${a.at}h · ${a.at<=a.target?'Met':'Late'}`:
    h>=a.target?'Overdue':(a.target-h)+'h left';
  function banner(){
    return `<button class="hx-launch nf-launch" data-nf="home">${A.spr('router')}<span><b class="px">Nightfall</b>
      <small>Cyber Crisis · ${N.read(state()).restored}/5 services</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(key,body,scene=false){
    const s=state(),d=N.read(s);
    const tabs=['home','plan','log','kit'].map((k,i)=>`<button data-nf="${k}" aria-pressed="${key===k}">${['City','Crews','Log','Kit'][i]}</button>`).join('');
    show('hq',toolbar('Nightfall')+`<div class="seg nf-tabs">${tabs}</div>`+
      (scene?`<canvas class="pix" id="nf-bay" width="240" height="136" role="img" aria-label="Port Meridian from the response tower. ${d.restored} of five service lights on."></canvas>`:'')+body,
      'Cyber Crisis',N.day(N.hours(s)));
    const cv=$('#nf-bay');
    if(cv){const fn=NightArt(cv,d.rows,N.hours(s),A.G.operator);fn(0,1200);A.loop({cv,fn});}
  }
  function summary(rows){
    return rows.map(a=>`<div class="nf-line"><span>${a.name}<small>${badge(a)} · Target ${a.target}h</small></span>
      <b class="${a.at&&a.at<=a.target?'nf-good':'nf-warn'}">${goal(a,N.hours(state()))}</b></div>`).join('');
  }
  function home(pay=0){
    const s=state(),d=N.read(s),h=N.hours(s),rush=N.sites[N.urgent(s)];
    const award=`<p class="cap">Earn a star for closing, one per target met, one for all first backup choices and one for all first bulletins. First finish pays $1,350 and unlocks the Ember owl.</p>`;
    if(d.done)return render('home',`<section class="box nf-panel"><span class="sub">${h} hours · ${d.met}/5 targets · ${d.score}/8 stars</span>
      <h2>City back online</h2><p>${pay?'$'+pay+' earned · ':''}${s.best}/8 best stars · Ember owl unlocked</p>
      ${owl}${btn('report','Save after-action report')}${btn('kit','Measure downtime in Python',true)}</section>
      <section class="box nf-card">${summary(d.rows)}
      <p>${d.met===5?'Every service met its target.':'Late services relied on manual cover for longer than planned.'} ${rush.name} needed a ledger check. Plan time for a repeat test.</p>
      <p>${s.sourceMiss?'Review the vault records before choosing a copy.':'All first backup choices passed.'} ${s.noticeMiss?'Check each claim before drafting the bulletin.':'All first bulletins passed.'}</p>
      ${btn('again','Replay · Switch priority',true)}<small>Keep best stars and the owl. Save this run’s files before replay.</small></section>${award}`,true);
    render('home',`<section class="box nf-panel"><span class="sub">${h}h elapsed · ${d.restored}/5 open · ${d.met} on time</span>
      <h2>${s.pending?'The city needs an update':h?'Hold the line':'Blackout at midnight'}</h2>
      <p>${h?'Keep manual desks running until owners confirm recovery.':'A compromised update took five services offline. The response team isolated the affected systems and cleared a clean recovery site. You have two crews and three days.'}</p>
      ${btn('plan',s.pending?'Review crew reports':s.queue.length?'Resume shift':'Assign crews')}</section>
      <section class="box nf-card"><b>Port Meridian · Recovery plan</b>
        <p>${rush.name} has a 48-hour target. ${s.alt?'The market is switching to a new voucher book.':'The last relief sailing needs a confirmed manifest.'}</p>
        ${summary(d.rows)}</section>${award}`,true);
  }
  function plan(){
    const s=state(),d=N.read(s),h=N.hours(s);
    if(s.pending)return bulletin();
    if(d.done)return home();
    const cards=d.rows.map(a=>{
      const i=a.i,locked=N.blocked(d.rows,i),crew=s.queue.findIndex(o=>o[0]===i);
      return `<button class="nf-site" data-nf-site="${i}" ${locked?'disabled':''}>
        <span><b>${a.name}</b><small>${badge(a)} · ${goal(a,h)}</small></span>
        <strong>${locked?(a.at?'✓':'Needs sign-in'):crew>=0?'Crew '+(crew?'B':'A')+' ×':a.phase===0?'Stage →':a.phase===1?'Test →':'Repair →'}</strong></button>`;
    }).join('');
    render('plan',`<section class="box nf-panel"><span class="sub">${h}h elapsed · Shift ${1+h/12} · ${s.queue.length}/2 crews</span>
      <h2>${h>=72?'Overtime':'Recovery board'}</h2>
      <p>${h===0?'Stage a backup, then test it on a later shift. Clinic, ferry and market tests need city sign-in open at shift start.':d.rows.some(a=>a.phase===2)?'Owner check failed. Repair the held service before reopening it.':'Each assignment takes 12 hours. A staged service is still offline.'}</p></section>
      <div class="nf-list">${cards}</div>
      <section class="box nf-card">${s.queue.map(([i,n],j)=>`<b>Crew ${j?'B':'A'} · ${N.sites[i].name} · ${n<0?'Owner check':'Vault '+(n?'B':'A')}</b>`).join('')}
      ${s.queue.length?btn('run','Run shift · +12 hours'):''}
      <small>${s.queue.length?'Tap a crew assignment to remove it. Unassigned crews stay on standby.':'Choose up to two services. Only running the shift advances time.'}</small>
      <details class="air-guide"><summary>Field guide</summary><p>A recovery time objective (RTO) is the target time to restore service. Count from the outage to the owner’s acceptance. A target can slip. Keep working until everyone is back.</p>
      <p>Use only approved copies with a matching digest and a passed restore drill. A later business check can still uncover missing work recorded on paper.</p></details></section>`);
  }
  function site(i,message=''){
    const s=state(),a=N.read(s).rows[i];
    if(!a)return;
    const task=a.phase===2?a.fix:a.phase===1?a.test:'Choose an approved copy with a matching digest and a passed restore drill.';
    render('plan',`<section class="box nf-panel"><span class="sub">${badge(a)} · Target ${a.target}h · ${goal(a,N.hours(s))}</span>
      <h2>${a.name}</h2><p>${a.impact}</p>
      ${N.needs(i)?'<p class="cap">Needs city sign-in for the owner check.</p>':''}</section>
      <section class="box nf-card"><b>${a.phase===0?'Restore in isolation':a.phase===1?'Owner acceptance':'Reconcile and retest'}</b>
      <p>${task}</p>${message?`<p role="alert" class="nf-warn">${message}</p>`:''}
      ${s.queue.length===2?'<p>Both crews are busy. Remove an assignment to make room.</p>':
        (a.phase?['Assign owner check']:N.sources(s,i)).map((label,n)=>`<button class="nf-pick" data-nf-job="${i}" data-source="${a.phase?-1:n}">${label}</button>`).join('')}
      ${btn('plan','Back to crews',true)}</section>`);
  }
  const work=w=>w.work.map(x=>`<div><b>Crew ${x.crew} · ${x.name} · ${x.result}</b><p>${x.detail}</p></div>`).join('');
  function bulletin(message=''){
    const s=state(),w=N.read(s).log.at(-1);
    render('plan',`<section class="box nf-panel"><span class="sub">Shift ${s.watches.length} · ${w.open}/5 open</span>
      <h2>Crew reports</h2>${work(w)}</section>
      <section class="box nf-card"><h2>Customer bulletin</h2><p>Choose a verified update for the simulated status page. Include a fallback and the next update while services are down.</p>
      ${message?`<p role="alert" class="nf-warn">${message}</p>`:''}
      ${N.choices(s).map((x,n)=>`<button class="nf-pick" data-nf-news="${n}">${x.text}</button>`).join('')}</section>`);
  }
  function log(){
    const s=state(),d=N.read(s);
    render('log',`<section class="box nf-panel"><h2>Shift log</h2>${d.done?btn('report','Save after-action report'):btn('plan',s.pending?'Prepare bulletin':'Assign crews')}</section>`+
      d.log.reverse().map((w,j)=>`<section class="box nf-card"><span class="sub">${N.day(w.h)}</span>${work(w)}
        <p class="nf-good">${!j&&s.pending?'Bulletin pending':w.notice}</p></section>`).join('')+
      '<section class="box nf-card"><b>Day 1 · 00:00 UTC</b>All five services offline. Containment confirmed. Investigation continues.</section>');
  }
  function kit(){
    render('kit',`<section class="box nf-panel"><h2>Measure the outage</h2>
      <p>Save both files together. Run the reader locally with Python 3.8+ to compare actual outage hours with each recovery target.</p>
      ${btn('csv','Save outage.csv')}${btn('py','Save recovery.py',true)}
      <pre class="cmd">python recovery.py outage.csv</pre>
      <p>What if every completed outage lasted 12 hours longer? Which services would miss their targets?</p>
      <pre class="cmd">python recovery.py outage.csv --delay 12</pre>
      <small>The CSV uses fictional UTC events. Only an open event stops the clock. The delay changes the calculation locally and leaves your game untouched.</small></section>
      <section class="box nf-card">${summary(N.read(state()).rows)}</section>`);
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-nf],[data-nf-site],[data-nf-job],[data-nf-news]');
    if(!b||b.disabled)return;
    const s=state(),d=b.dataset,k=d.nf;
    beep('tap');
    if(d.nfSite!==undefined){
      const i=Number(d.nfSite);
      if(N.remove(s,i)){save();return plan();}
      return site(i);
    }
    if(d.nfJob!==undefined){
      const i=Number(d.nfJob),out=N.assign(s,i,Number(d.source));save();
      if(out==='reject')return site(i,'Copy rejected. '+N.reason(s,i)+' Compare the other vault.');
      return plan();
    }
    if(d.nfNews!==undefined){
      const out=N.publish(A.G,Number(d.nfNews));if(!out)return;
      save();if(out.why)return bulletin(out.why);
      beep(out.pay?'coin':'good');return home(out.pay);
    }
    if(k==='run'){if(N.dispatch(s)){save();bulletin();}return;}
    if(k==='again'){if(N.replay(A.G)){save();home();}return;}
    if(k==='csv')return download('outage.csv',X.csv(s),'text/csv');
    if(k==='py')return download('recovery.py',X.python,'text/plain');
    if(k==='report')return download('nightfall.txt',X.report(s),'text/plain');
    ({home,plan,kit,log})[k]();
  });
  return {banner};
};
