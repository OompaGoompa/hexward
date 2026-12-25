window.TurnstileUI = function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers,{app,$,show,save,beep,esc}=A,T=Turnstile;
  const state=()=>A.G.turnstile, run=()=>state().runs[i], spec=()=>T.spec(run());
  let i=0;
  const nav=(key,text,alt=false)=>`<button class="btn${alt?' alt':''}" data-ts="${key}">${text}</button>`;
  const reward='<button class="btn alt" data-op-preview="gear" data-piece="6">Prism shades · Try on</button>';
  const decision=b=>b?'Allow':'Deny';
  const sig=()=>`def ${spec().name}(${spec().fields.join(', ')}):`;
  const scores=()=>`<p class="cap">One star for release, two with both an allow and a deny test, three if those two tests differ by just one switch. Experiment freely.</p>`;
  function banner(){
    return `<button class="hx-launch ts-launch" data-ts="home">${A.spr('laptop')}<span><b class="px">Turnstile</b>
      <small>Web security · ${T.count(state())}/5 releases</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(page,html,scene=false){
    const tabs=page==='home'?'':`<div class="seg ts-tabs">${['home','patch','bench','report','kit'].map((p,k)=>
      `<button data-ts="${p}" aria-pressed="${page===p}">${['Jobs','Code','Tests','Run','Kit'][k]}</button>`).join('')}</div>`;
    show('hq',toolbar('Turnstile')+tabs+(scene?`<canvas class="pix" id="ts-pier" width="240" height="144" role="img"
      aria-label="The festival pier. ${T.count(state())} of 5 releases complete. ${run().shipped?'Gate open':'Gate under review'}"></canvas>`:'')+html,
      'Web security',page==='home'?'Festival pier · Gull Point':`${i+1}/5 · ${spec().title}`);
    const cv=$('#ts-pier');
    if(cv){const fn=TurnstileArt(cv,run(),T.count(state()),A.G.operator);fn(0,1200);A.loop({cv,fn});}
  }
  function home(){
    const s=state(),next=s.runs.findIndex(r=>!r.shipped);
    i=next<0?4:next;
    render('home',`<section class="box ts-panel"><span class="sub">${T.count(s)}/5 released · ${T.stars(s)}/15 best stars</span>
      <h2>Open the festival gates</h2><p>The last ferry is boarding. Repair the booking app and prove that the right passengers can still travel.</p>
      ${next<0?reward:`<button class="btn" data-ts-job="${i}">${run().ran||run().tests.length||run().code!==T.original(run())?'Resume':'Review'} · ${spec().title}</button>`}</section>
      <div class="ts-list">${T.releases.map((c,n)=>`<button class="hx-entry" data-ts-job="${n}" ${T.available(s,n)?'':'disabled'}>
        ${A.spr(T.available(s,n)?'laptop':'lock')}<span><b>${n+1} · ${c.title}</b><small>${s.best[n]?s.best[n]+'/3 best stars':T.available(s,n)?'Ready':'Finish the previous release'}</small></span>
        <span>$${c.pay}</span></button>`).join('')}</div>${scores()}
      <p class="cap">Earn Prism shades for all five releases. This app is a simulation. No live accounts or bookings are used.</p>`,true);
  }
  function enter(n){
    if(!T.available(state(),n))return;
    i=n;if(run().shipped)report();else patch();
  }
  function guide(){
    return `<details class="air-guide ts-guide"><summary>What the server checks</summary>
      <p>Each field is a True or False decision from trusted server code. The browser never chooses these values in a real booking service.</p>
      ${spec().fields.map(f=>`<p><code>${f}</code> · ${T.notes[f]}</p>`).join('')}</details>`;
  }
  function patch(){
    const r=run(),c=spec();
    if(r.shipped)return report();
    const keys=[...c.fields,'and','or','not','(',')'];
    render('patch',`<section class="box ts-panel"><h2>${c.title}</h2><p>${c.brief}</p>
      <p class="cap">Previous version</p><code>return ${T.original(r)}</code></section>
      <section class="box ts-editor"><label for="ts-line"><code>${sig()}</code><br>    return</label>
      <textarea id="ts-line" maxlength="180" rows="3" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Python return condition">${esc(r.code)}</textarea>
      <button class="cg-link" data-cg="ts-line">Explain my condition</button>
      <div class="ts-keys">${keys.map(k=>`<button data-ts-token="${k}">${k}</button>`).join('')}<button data-ts="clear">Clear</button></div>
      <p class="cap" id="ts-note" role="status">Type a Python condition or build one with the buttons. True allows the request.</p>
      ${nav('run','Run '+T.size(r)+' checks')}${nav('bench','Write tests · '+r.tests.length+'/8',true)}</section>
      ${guide()}<details class="air-guide ts-guide"><summary>Python hint</summary>
      <p>Use <code>and</code> when both checks must pass, <code>or</code> when either can pass, and <code>not</code> to reverse a check. Parentheses group a choice.</p>
      <p>${c.hint}</p></details>`);
    const line=$('#ts-line');
    line.oninput=()=>{
      line.value=line.value.replace(/[\r\n]/g,' ');
      T.edit(r,line.value);save();$('#ts-note').textContent='Draft saved. Run checks after every change.';
    };
  }
  function fields(n){
    return `<div class="ts-facts">${Object.entries(T.sample(run(),n)).map(([key,b])=>`<span class="${b?'ts-on':''}">${key} ${b?'✓':'×'}</span>`).join('')}</div>`;
  }
  function bench(message=''){
    const r=run(),c=spec();
    if(r.shipped)return report();
    render('bench',`<section class="box ts-panel"><h2>Build a regression test</h2><p>${c.brief}</p>
      <p class="cap">Set the facts and predict the correct result. Save at least one example the previous version gets wrong. A matching set of facts replaces its earlier prediction.</p></section>
      <section class="box ts-editor"><div class="ts-list">${c.fields.map((f,j)=>`<button data-ts-bit="${j}" aria-pressed="${!!(r.mask&(1<<j))}">
        <span>${T.labels[f]}<small>${f}</small></span><b>${r.mask&(1<<j)?'True':'False'}</b></button>`).join('')}</div>
      <p id="ts-status" role="status">${message||'What should the app do?'}</p>
      <div class="ts-two"><button class="btn" data-ts-want="1">Allow</button><button class="btn alt" data-ts-want="0">Deny</button></div>
      ${nav('run','Run checks · '+r.tests.length+' saved')}${nav('patch','Edit code',true)}</section>
      ${scores()}${guide()}
      ${r.tests.map((t,j)=>`<section class="box ts-panel"><b>Test ${j+1} · Expect ${decision(t.allow)}</b>${fields(t.n)}
      <div class="ts-two"><button class="btn alt" data-ts-load="${t.n}">Edit</button><button class="btn alt" data-ts-remove="${t.n}">Remove</button></div></section>`).join('')}`);
  }
  function report(message=''){
    const r=run(),c=spec();
    if(!r.ran)return render('report',`<section class="box ts-panel"><h2>Ready to check</h2>
      <p>${c.brief}</p><code>return ${esc(r.code)}</code>
      ${nav('run','Run '+T.size(r)+' checks')}${nav('bench','Write tests',true)}</section>`);
    const out=T.results(r);
    if(r.shipped)return render('report',`<section class="box ts-panel"><h2>Release shipped</h2>
      <b>${state().best[i]}/3 best stars · ${out.rows.length} checks passed</b>${message?`<p class="ts-good">${message}</p>`:''}
      <p>${c.lesson}</p>${i===4?reward:`<button class="btn" data-ts-job="${i+1}">Next · ${T.releases[i+1].title}</button>`}
      ${nav('kit','Take your tests home',true)}${nav('again','Replay · Keep best',true)}</section>
      <section class="box ts-editor"><code>${sig()}<br>    return ${esc(r.code)}</code>
      ${out.tests.map(t=>`<b>Expect ${decision(t.allow)}</b>${fields(t.n)}`).join('')}</section>`,true);
    const failed=out.rows.filter(row=>row.expected!==row.flagged);
    const issue=out.mistakes.length?'Fix the highlighted predictions to match the brief.':
      !out.pass?'The draft still disagrees with the brief.':!out.caught?'Add a test that catches a mistake in the previous version.':
      out.boundary?'Your tests cover both sides of a one-switch change.':out.both?'For three stars, change only one switch between an allow and a deny.':'Add a test for the opposite result to earn more stars.';
    const example=row=>`<article class="ts-case"><b>Need ${decision(row.expected)} · Got ${decision(row.flagged)}</b>
      ${fields(row.n)}<small>Previous version · ${decision(row.old)}</small>
      <button class="btn alt" data-ts-load="${row.n}">Use these facts</button></article>`;
    const regressions=out.rows.filter(row=>row.old!==row.expected);
    render('report',`<section class="box ts-panel"><span class="sub">${out.rows.length-failed.length}/${out.rows.length} checks passed · ${out.tests.length} player tests</span>
      <h2>${out.ready?'Release ready':out.pass?'Tests needed':'Review the draft'}</h2>
      <code>return ${esc(r.code)}</code><p>${issue}</p>
      ${out.ready?nav('ship','Ship · '+out.score+'/3 stars'):''}
      ${nav('bench','Write tests',true)}${nav('patch','Edit code',true)}</section>
      ${out.tests.map((t,j)=>`<article class="box ts-editor"><b class="${t.correct?'ts-good':'ts-warn'}">Test ${j+1} · ${t.correct?'Prediction correct':'Check prediction'}</b>
        ${fields(t.n)}<small>Expected ${decision(t.allow)} · Draft ${decision(t.actual)} · Previous ${decision(t.old)}</small>
        <button class="btn alt" data-ts-load="${t.n}">Edit test</button></article>`).join('')}
      ${failed.length?`<h2>First failed check</h2>${example(failed[0])}`:''}
      <details class="air-guide"><summary>Where the previous version fails</summary>${regressions.map(example).join('')}</details>
      <details class="air-guide"><summary>All ${out.rows.length} decisions</summary>${out.rows.map(example).join('')}</details>`);
  }
  function kit(){
    const r=run(),file=TurnstileExport.python(r);
    render('kit',`<section class="box ts-panel"><h2>Run your Python tests</h2>
      <p>This file includes your current condition, your saved tests and all ${T.size(r)} expected outcomes. A draft can fail. Read the failing inputs, adjust the function and try again.</p>
      ${file?`<button class="btn" data-ts="download">Save test_booking.py</button>
        <pre class="cmd">python test_booking.py</pre><p class="cap">Python 3.8+ · Standard library only. The file models access decisions offline. It cannot secure a live site.</p>`:
        `<p class="ts-warn">Fix the condition’s syntax to export this draft.</p>${nav('patch','Edit code')}`}</section>
        ${file?`<details class="air-guide ts-guide"><summary>Preview the script</summary><pre class="cmd">${esc(file)}</pre></details>`:''}`);
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-ts],[data-ts-job],[data-ts-token],[data-ts-load],[data-ts-remove],[data-ts-bit],[data-ts-want]');
    if(!b||b.disabled)return;
    const d=b.dataset,r=run();
    beep('tap');
    if(d.tsJob!==undefined)return enter(Number(d.tsJob));
    if(d.tsToken||d.ts==='clear'){
      const el=$('#ts-line');
      if(d.ts==='clear')el.value='';
      else{
        const pos=el.selectionStart, token=(pos&&!/\s|\(/.test(el.value[pos-1])&&d.tsToken!==')'?' ':'')+d.tsToken;
        const tail=el.value.slice(el.selectionEnd);
        const insert=token+(tail&&!/^[\s)]/.test(tail)&&d.tsToken!=='('?' ':'');
        if(el.value.length-el.selectionEnd+pos+insert.length>180)return;
        el.setRangeText(insert,pos,el.selectionEnd,'end');
      }
      el.oninput();return;
    }
    if(d.tsBit!==undefined){
      const bit=1<<Number(d.tsBit);
      if(T.select(r,r.mask^bit)){
        b.setAttribute('aria-pressed',String(!!(r.mask&bit)));b.querySelector('b').textContent=r.mask&bit?'True':'False';
        save();$('#ts-status').textContent='What should the app do?';
      }
      return;
    }
    if(d.tsLoad!==undefined){T.select(r,Number(d.tsLoad));save();return bench();}
    if(d.tsRemove!==undefined){T.remove(r,Number(d.tsRemove));save();return bench('Test removed.');}
    if(d.tsWant!==undefined){
      const ok=T.record(r,r.mask,d.tsWant==='1');save();
      return bench(ok?'Saved. Change a switch to add a second case.':'Eight tests saved. Remove one to add another.');
    }
    if(d.ts==='run'){
      const out=T.run(r);save();
      if(out.error){
        patch();const note=$('#ts-note');note.textContent=out.error;note.classList.add('ts-warn');
        note.scrollIntoView({block:'center'});return;
      }
      return report();
    }
    if(d.ts==='ship'){
      const out=T.ship(A.G,i);
      if(out){save();beep('coin');report(out.pay?'Release fee +$'+out.pay:'Replay recorded.');}return;
    }
    if(d.ts==='again'){if(T.replay(state(),i)){save();enter(i);}return;}
    if(d.ts==='download')return download('test_booking.py',TurnstileExport.python(r),'text/plain');
    ({home,patch,bench,report,kit})[d.ts]();
  });
  return {banner};
};
