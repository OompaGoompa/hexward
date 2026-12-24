window.HighriseUI = function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers,{app,$,show,save,beep,esc}=A,H=Highrise,X=HighriseExport;
  const state=()=>A.G.highrise,run=()=>state().runs[i],spec=()=>H.cases[i];
  let i=0;
  const btn=(k,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-hr="${k}">${label}</button>`;
  const coat='<button class="btn alt" data-op-preview="jacket" data-piece="7">Director coat · Try on</button>';
  const colour='<button class="btn alt" data-op-preview="dye" data-piece="6">Solar gold · Try on</button>';
  function banner(){
    return `<button class="hx-launch hr-launch" data-hr="home">${A.spr('laptop')}<span><b class="px">Highrise</b>
      <small>Career Mode · ${H.count(state())}/4 practicals</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(key,body,scene=false){
    const s=state(),job=['desk','results','kit'].includes(key);
    const tabs=(job?['home','desk','results','kit']:['home','team','record']).map((k,n)=>
      `<button data-hr="${k}" aria-pressed="${k===key}">${(job?['Tower','SQL','Run','Kit']:['Tower','Team','Record'])[n]}</button>`).join('');
    show('hq',toolbar('Highrise')+`<div class="seg hr-tabs">${tabs}</div>`+
      (scene?`<canvas id="hr-roof" class="pix" width="240" height="136" role="img" aria-label="Tower office. ${s.team.length} colleagues hired. ${H.count(s)} promotions earned."></canvas>`:'')+body,
      'Career Mode',job?spec().name:H.title(s));
    const cv=$('#hr-roof');
    if(cv){const fn=HighriseArt(cv,s,A.G.operator);fn(0,1200);A.loop({cv,fn});}
    for(const face of app.querySelectorAll('[data-hr-face]'))OperatorArt.draw(face,H.crew[face.dataset.hrFace].look,0,1200);
  }
  const face=n=>`<canvas width="40" height="52" class="pix" aria-hidden="true" data-hr-face="${n}"></canvas>`;
  function home(){
    const s=state(),level=H.count(s),open=s.team.length<H.seats(s);
    const jobs=H.cases.map((c,j)=>{
      const active=H.available(s,j),w=s.wins[j];
      const status=w?`${w.score}/3 best stars`:active?'Ready':j===3?'Pass all three specialties':!level&&s.focus!==j?'Start with your specialty':'Recruit a colleague';
      return `<button class="hr-row" data-hr-job="${j}" ${active?'':'disabled'}><span><b>${c.name}</b>
        <small>${c.field} · ${status}</small></span><strong>${w?'View':'$'+c.pay}</strong></button>`;
    }).join('');
    const next=H.cases.findIndex((c,j)=>H.available(s,j)&&!s.runs[j].filed);
    render('home',`<section class="box hr-panel"><span class="sub">${level}/4 promotions · ${H.stars(s)}/12 stars</span>
      <h2>${level===4?'Director’s office':s.focus<0?'Your first day':open?'A new seat is open':'Next · '+H.ranks[level+1]}</h2>
      ${s.focus<0?`<p>Choose a specialty, recruit your first colleague and solve a customer’s problem with SQL. Every practical earns a promotion.</p>${btn('team','Choose a specialty')}`:
        open?`<p>Recruit a colleague to unlock the next review. Each brings a different way to check your work.</p>${btn('team','Recruit · '+s.team.length+'/3 on staff')}`:
        next>=0?`<button class="btn" data-hr-job="${next}">Continue · ${H.cases[next].name}</button>`:coat}
      </section><div class="hr-list">${jobs}</div>
      <p class="cap">Two promotions unlock Solar gold. Four unlock the Director coat. Your previous campaigns stay in your record. Review data and job titles are fictional.</p>`,true);
  }
  function team(){
    const s=state(),level=H.count(s);
    render('team',`<section class="box hr-panel"><h2>${level?'Specialty · '+H.cases[s.focus].field:'Choose a specialty'}</h2>
      ${level?'':`<p>Your first promotion fixes your specialty. You can still complete every review.</p>
        ${H.cases.slice(0,3).map((c,n)=>`<button class="hr-row" data-hr-focus="${n}" aria-pressed="${s.focus===n}"><span><b>${c.field}</b><small>${c.title}</small></span>${s.focus===n?'✓':'→'}</button>`).join('')}`}</section>
      ${s.focus<0?'':`<section class="box hr-card"><h2>Recruit · ${s.team.length}/${H.seats(s)} seats</h2>
        <p>Hiring is free. Your first two promotions add a seat each. Pick a reviewer for each job.</p>
        ${H.crew.map((p,n)=>`<button class="hr-row" data-hr-hire="${n}" ${s.team.includes(n)||s.team.length===H.seats(s)?'disabled':''}>
          ${face(n)}<span><b>${p.name} · ${p.role}</b><small>${p.perk}</small><strong>${s.team.includes(n)?'On staff':s.team.length===H.seats(s)?'Seat locked':'Recruit →'}</strong></span></button>`).join('')}
        ${btn('home','Return to tower',true)}</section>`}`);
  }
  function record(){
    const s=state(),n=H.count(s),g=A.G;
    render('record',`<section class="box hr-panel"><h2>${H.title(s)}</h2><b>${H.stars(s)}/12 stars · ${s.team.length}/3 on staff</b>
      <p>One star for a pass, one for a clean first run and one for the first correct handoff. Replay for a new sample and keep your best.</p>
      ${n?btn('report','Save career record'):btn('home','Start a practical')}
      ${n>=2?colour:''}${n>=4?coat:''}</section>
      <section class="box hr-card"><h2>Related fieldwork</h2><p>Build experience in these campaigns. You can start Highrise without completing them.</p>
      <button class="hr-row" data-iam="case">Identity · Access Desk <strong>${g.identity.best.filter(Boolean).length}/4</strong></button>
      <button class="hr-row" data-nf="home">Recovery · Nightfall <strong>${g.night.best?'Closed':'Open'}</strong></button>
      <button class="hr-row" data-ct="home">Evidence · Cold Trace <strong>${Cold.count(g.cold)}/4</strong></button></section>`);
  }
  const table=(rows,keys)=>`<table><thead><tr>${keys.map(k=>`<th>${k}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(a=>`<tr>${keys.map(k=>`<td>${a[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  function evidence(){
    const {items,reviews}=H.data(i,run().alt);
    return `<details class="air-guide hr-data"><summary>Inspect the two tables</summary>
      <p>Items (i) · 1 means yes. Each item has its own limit in days. Desks can repeat.</p>
      ${table(items,['id','desk','active','critical','limit_days'])}
      <p>Reviews (r) · Each matching item_id has one current record. Some items have none.</p>
      ${table(reviews,['item_id','desk','age_days','ok'])}</details>`;
  }
  function desk(){
    if(run().filed)return results();
    const s=state(),r=run(),c=spec();
    render('desk',`<section class="box hr-panel"><span class="sub">${c.field} · $${c.pay} first pass</span>
      <h2>${c.title}</h2><p>${c.brief}</p><small>${c.meaning}</small>${evidence()}</section>
      <section class="box hr-card"><h2>Build the query</h2>
      <details class="air-guide"><summary>How SQL works</summary>
        <p>SELECT returns item IDs. ON pairs records from two tables. JOIN drops unmatched items. LEFT JOIN keeps them with NULL (missing) review fields.</p>
        <p>WHERE chooses rows. Use IS NULL to test for missing evidence. AND needs both conditions. OR needs either. &gt; excludes the limit and &gt;= includes it. A desk can hold many items, so match unique keys.</p>
      </details>
      ${H.groups.map((opts,j)=>`<details class="hr-menu" data-hr-clause="${j}">
        <summary>${['1 · Join the records','2 · Set the scope','3 · Flag for review'][j]}<code></code></summary>
        ${opts.map((sql,n)=>`<button data-hr-value="${n}">${esc(sql)}</button>`).join('')}</details>`).join('')}
      <pre class="cmd" id="hr-sql"></pre>
      <b>Assign a reviewer</b><div class="hr-team">${s.team.map(n=>`<button data-hr-review="${n}">${face(n)}${H.crew[n].name}</button>`).join('')}</div>
      <p id="hr-tip" role="status"></p>${btn('check','Run · 8 sample + 24 new')}
      <small>Pass on your first run for an extra star. You can correct your query as often as you need.</small></section>`);
    refresh();
  }
  function refresh(){
    const r=run();
    for(const menu of app.querySelectorAll('[data-hr-clause]')){
      const j=+menu.dataset.hrClause;
      menu.querySelector('code').textContent=H.groups[j][r.picks[j]]||'Choose a clause';
      for(const b of menu.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.hrValue===r.picks[j]));
    }
    $('#hr-sql').textContent=H.sql(r)||['SELECT i.id FROM items i',...H.groups.map((opts,j)=>{
      const part=opts[r.picks[j]]||'…';
      return j===0?part:(j===1?'WHERE':'  AND')+' ('+part+')';
    })].join('\n');
    $('#hr-tip').textContent=H.advice(i,r);
    for(const b of app.querySelectorAll('[data-hr-review]'))b.setAttribute('aria-pressed',String(+b.dataset.hrReview===r.reviewer));
    $('[data-hr="check"]').disabled=!H.ready(r)||r.reviewer<0;
  }
  function results(message=''){
    const s=state(),r=run(),c=spec(),level=H.count(s);
    if(!r.ran)return render('results',`<section class="box hr-panel"><h2>Query pending</h2><p>Choose three clauses and a reviewer. Run your draft to check 32 records.</p>${btn('desk','Open SQL desk')}</section>`);
    const out=H.result(i,r),e=out.sample.errors[0]||out.exam.errors[0];
    const check=`<section class="box hr-card"><b>${8-out.sample.errors.length}/8 sample · ${24-out.exam.errors.length}/24 new</b>
      <p>Returned sample IDs · ${out.sample.ids.join(', ')||'none'}</p><pre class="cmd">${esc(H.sql(r))}</pre>${btn('kit','Run with SQLite',true)}</section>`;
    if(r.filed)return render('results',`<section class="box hr-panel"><span class="sub">${H.score(r)}/3 stars · ${s.wins[i].score}/3 best</span>
      <h2>Review signed</h2><b class="hr-ok">${message||H.title(s)}</b><p>${c.lesson}</p>
      ${level===4?coat:level===2?colour:''}${btn('home','Back to tower')}${btn('again','Replay · New sample',true)}</section>${check}`,true);
    if(e){
      const a=e.a,b=e.b;
      return render('results',`<section class="box hr-panel"><h2>Review item ${a.id}</h2>
        <p>Expected ${e.want?1:0} row · Received ${e.hits}. ${e.hits>1?'Check for duplicate matches on the same desk.':!b?'Check whether missing reviews survive your join.':'Compare scope, result and age with the brief.'}</p>
        <small>active ${a.active} · critical ${a.critical} · limit ${a.limit_days} days<br>${b?'age '+b.age_days+' days · ok '+b.ok:'No matching review'}</small>
        ${btn('desk','Revise SQL')}</section>${check}`);
    }
    render('results',`<section class="box hr-panel"><span class="sub">32/32 items correct</span><h2>${c.question}</h2>
      ${message?`<p role="alert">${message}</p>`:''}
      ${new Eng.World(77+i+Number(r.alt)*18).shuffle([0,1,2]).map(n=>`<button class="hr-row" data-hr-answer="${n}">${c.options[n]}</button>`).join('')}</section>${check}`);
  }
  function kit(){
    const r=run();
    render('kit',`<section class="box hr-panel"><h2>Try the real query</h2>
      ${H.ready(r)?`<p>Save the script. It contains your SQL and both fictional datasets. Run it locally with Python 3.8+ and SQLite.</p>
      ${btn('python','Save review.py')}<pre class="cmd">python review.py</pre>
      <p>Compare ids with expected. A mismatch exits with code 1. Edit QUERY in the script to experiment. The game models these clauses locally. The script runs them in SQLite.</p>
      <pre class="cmd">${esc(H.sql(r))}</pre>${btn('sql','Save query.sql',true)}<small>The SQL alone needs the items and reviews tables created by the script.</small>`:
        'Choose all three clauses to export a runnable query.'}
      ${btn('desk','Return to review',true)}</section>`);
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-hr],[data-hr-focus],[data-hr-hire],[data-hr-job],[data-hr-review],[data-hr-answer],[data-hr-value]');
    if(!b||b.disabled)return;
    const s=state(),d=b.dataset,k=d.hr;
    beep('tap');
    if(d.hrValue!==undefined){
      const menu=b.closest('[data-hr-clause]');
      if(H.edit(s,i,+menu.dataset.hrClause,+d.hrValue)){
        save();refresh();menu.open=false;menu.querySelector('summary').focus();
      }
      return;
    }
    if(d.hrFocus!==undefined){H.select(s,+d.hrFocus);save();return team();}
    if(d.hrHire!==undefined){if(H.hire(s,+d.hrHire)){save();beep('good');}return home();}
    if(d.hrJob!==undefined){if(H.available(s,+d.hrJob)){i=+d.hrJob;if(run().ran)return results();desk();}return;}
    if(d.hrReview!==undefined){H.assign(s,i,+d.hrReview);save();return refresh();}
    if(k==='check'){if(H.run(s,i)){save();results();}return;}
    if(d.hrAnswer!==undefined){
      const out=H.file(A.G,i,+d.hrAnswer);if(!out)return;
      save();beep(out.pay?'coin':out.ok?'good':'bad');
      return results(out.ok?(out.pay?'Promoted · '+H.ranks[H.count(s)]+' · +$'+out.pay:'Replay · Best retained'):'Review the evidence and limit the handoff to what it supports.');
    }
    if(k==='again'){if(H.replay(s,i)){save();desk();}return;}
    if(k==='python')return download('review.py',X.python(i,run()),'text/plain');
    if(k==='sql')return download('query.sql',H.sql(run()),'text/plain');
    if(k==='report')return download('highrise.txt',X.report(s),'text/plain');
    ({home,team,record,desk,results,kit})[k]();
  });
  return {banner};
};
