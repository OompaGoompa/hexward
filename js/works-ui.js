window.WorksUI = function (A, helpers) {
  'use strict';
  const { $,app,esc,spr,save,beep } = A;
  const { toolbar,download } = helpers;
  const W=Works, X=WorksExport, state=()=>A.G.works;
  const jobOf = ref => state().jobs.find(j=>j.ref===ref);
  const money = n => '$'+n;
  const nav = (route,label,alt=true) => `<button class="btn${alt?' alt':''}" data-works="${route}">${label}</button>`;
  const show = (body,title='Service desk') => A.show('hq',body,title,A.G.company);
  const meta = (s=state()) => W.chapters[s.week] ? `Week ${s.week+1} · Day ${s.day}` : 'Campaign complete';
  const tabs = current => `${toolbar('Change Window')}<div class="seg cw-tabs">
    ${['desk','team','audit','career'].map((key,i)=>`<button data-works="${key}" aria-pressed="${current===key}">${['Desk','Team','Audit','Skills'][i]}</button>`).join('')}</div>`;
  function banner() {
    const s=state();
    return `<button class="hx-launch cw-launch" data-works="desk">${spr('server')}
      <span><b class="px">Service desk</b><small>${meta(s)} · ${s.history.length}/9 changes signed</small></span><span class="hx-arrow">→</span></button>`;
  }
  function status(j) {
    if (!j) return 'Stable';
    if (j.closed) return 'Signed';
    if (j.held) return 'Held';
    if (j.row.service==='fail') return 'Failed';
    if (W.live(j)) return 'Live';
    return j.owner<0?'Open':'Working';
  }
  function rack(s) {
    return `<div class="cw-rack">${W.assets.map((a,i)=>{
      const j=s.jobs.find(t=>t.id===a.id);
      return `<button data-machine="${a.id}" data-state="${status(j)}" aria-label="${a.name} · ${status(j)}">
        <span>${['Gate','Relay','Vault','Radio'][i]}</span>
        <span class="cw-unit" aria-hidden="true">${[1,2,3].map(n=>`<i style="--wait:-${i+n/3}s"></i>`).join('')}</span>
        <small>${status(j)}</small></button>`;
    }).join('')}</div>`;
  }
  function desk() {
    const s=state(), chapter=W.chapters[s.week], finished=W.done(s);
    const open=s.jobs.filter(j=>!j.closed);
    const waiting=open.filter(j=>!j.held && j.due<=s.day);
    const due=waiting.length?`${waiting.length} due or overdue. ${waiting.map(j=>W.byId(j.id).impact).join(' ')}`:'';
    show(`${tabs('desk')}<section class="box cw-overview">
      <span class="sub">${meta(s)} · ${s.history.length}/9 signed</span>
      <h2>${chapter?.name || 'Port Meridian restored'}</h2>
      ${rack(s)}
      <div class="cw-stats"><span>Trust <b>${s.trust}/5</b></span><span>Net <b>+${money(s.earned)}</b></span></div>
      <p>${chapter?.brief || 'Nine change records are signed. Review the installed versions, take both assessments or export your portfolio.'}</p>
      <p class="cap">Tap a rack to check its installed build and change history.</p>
    </section>
    ${chapter ? `<section class="box"><h2>Service tickets</h2>
      ${due?`<p class="hint">${due}</p>`:''}
      ${s.jobs.map(j=>{
        const a=W.brief(j);
        return `<button class="hx-entry" data-change="${j.ref}">${spr(a.icon)}<span>${a.client}
          <small>${j.ref} · Due day ${j.due} · ${status(j)}</small>
          <small>${a.name} · ${j.owner<0?'Unassigned':W.staff[j.owner].name}</small>
          <small>${a.priority}</small></span><b>→</b></button>`;
      }).join('')}
      <p class="cap">One change or training session per engineer per day. A live change must be verified or rolled back before handoff. The clock only moves here.</p>
      ${open.some(W.live)?'<p class="hint no">Finish the live service checks first.</p>':''}
      ${!finished && open.some(j=>!j.held && !W.live(j) && j.due<=s.day) && W.canAdvance(s)?'<p class="hint no">Advancing now leaves work overdue. Each late day costs $20 per open ticket, up to $60.</p>':''}
      <button class="btn" id="cw-advance" ${W.canAdvance(s)?'':'disabled'}>${finished?s.week===2?'Sign final handoff':'Sign week '+(s.week+1)+' handoff':'End day '+s.day}</button>
      ${!W.canAdvance(s) && !open.some(W.live)?'<p class="cap">Close a ticket, restore a failed release or train an employee to end the day.</p>':''}</section>`
      : nav('career','Take the final assessments',false)}
      ${economy()}`);
    if (chapter) $('#cw-advance').onclick=()=>{
      if (W.act(A.G,'advance')) {save();beep('good');desk();}
    };
  }
  function economy() {
    return `<details class="air-guide"><summary>Contracts and scoring</summary>
      <p>A change pays $180. Trust at 4 or 5 adds $20. Deduct staff cost, $20 per late day up to $60 and a $25 service credit after a live rollback.</p>
      <p>Earn one star for delivery, one for meeting the due day and one for sound decisions. Three stars raise trust, two hold it steady and one costs a point. A necessary rollback is a sound decision.</p>
      <p>These contracts have their own work calendar. Signed fees go straight to your company balance. Existing retainers and rent still settle on the On call screen.</p></details>`;
  }
  function receipt(h) {
    const a=W.brief(h);
    return `<section class="box cw-receipt"><span class="sub">${h.ref} · Week ${h.week+1} · Day ${h.day}</span>
      <h2>${a.client}</h2><p class="coin">${'★'.repeat(h.stars)} · +$${h.net}</p>
      <p class="hx-bubble">${a.owner} · ${a.done}</p>
      <p>${a.product} ${h.row.previous} → ${h.row.installed} · ${W.slots[h.window]} · ${W.staff[h.owner].name}</p>
      ${h.rolled||h.replaced ? `<p class="cw-evidence">${h.rolled?'Live failure':'Pilot held'} · ${a.bad}</p>`:''}
      <p>${h.rolled?'Recovered the prior release and retested the correction. ':h.replaced?'Replaced a failed pilot. ':''}${a.good}</p>
      <p class="cap">Base $180 · Trust bonus $${h.premium} · Staff −$${h.cost} · Delay −$${h.delay} · Service credit −$${h.credit} · Trust ${h.trust}/5</p></section>`;
  }
  function machine(id) {
    const s=state(),j=s.jobs.find(t=>t.id===id),a=j?W.brief(j):W.byId(id),records=s.history.filter(h=>h.id===id);
    show(`${tabs('desk')}<section class="box"><div class="row">${spr(a.icon)}<h2>${a.name}</h2></div>
      <p>${a.host} · ${a.client}</p><p class="coin">${a.product} ${s.inventory[id]}</p>
      <p>${j&&!j.closed ? j.held?'Previous build restored. A replacement is due next day.':j.row.service==='fail'?'The live workflow failed. Restore the fallback.':W.live(j)?'A new build is live. Check the workflow before closing.':a.issue:'No active change request.'}</p>
      ${j?`<button class="btn" data-change="${j.ref}">${j.ref} · ${status(j)}</button>`:''}</section>
      ${records.reverse().map(receipt).join('')}${nav('desk','All services')}`);
  }
  function team() {
    const s=state();
    show(`${tabs('team')}<section class="box"><span class="sub">${meta(s)}</span><h2>Change engineers</h2>
      <p>Assign a person from a ticket. A specialist costs $18 and cross-cover costs $42. Training uses today’s slot and permanently reduces cross-cover to $18. Kit is reserve cover at $70.</p></section>
      ${s.crew.map((c,n)=>{
        const p=W.staff[n], job=s.jobs.find(j=>j.owner===n&&!j.closed&&!j.held);
        return `<section class="box"><div class="row">${spr(p.icon)}<div><h2>${p.name}</h2><span class="cap">${p.role}</span></div></div>
          <p>${c.trained?'Cross-trained · all four services':p.description}</p><p class="cap">${c.work} delivered · ${c.busy||job?.ref||'Available'}</p>
          <button class="btn alt" data-iam="people">Ferry access · ${Identity.status(A.G.identity,n)}</button>
          ${job?`<button class="btn alt" data-change="${job.ref}">Manage ${job.ref}</button>`:''}
          ${W.free(s,n)&&n<2&&!c.trained&&!W.done(s)&&W.chapters[s.week]?`<button class="btn alt" data-train="${n}">Train ${p.name} today</button>`:''}</section>`;
      }).join('')}${nav('desk','Return to tickets')}`,'Staff');
    app.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{
      if (W.act(A.G,'train','',Number(b.dataset.train))) { save();beep('good');team(); }
    });
  }

  const action = (verb,label,n=-1,primary=false) => `<button class="btn hx-choice${primary?'':' alt'}" data-task="${verb}" data-value="${n}">${label}</button>`;
  function work(j,a) {
    const r=j.row;
    if (!r.authorized || !j.asked || j.owner===-1) return '<p class="hint">Ask both questions and assign an available engineer to begin the change.</p>';
    const context=`<p class="hint">Acceptance test · ${a.test}</p>`;
    if (!r.recovery_tested) return `<p>The owner approved the window. Before changing anything, restore ${r.previous} in a test environment and check the fallback.</p>${action('prepare','Rehearse recovery',-1,true)}`;
    if (r.pilot==='pending') return `<p>Previous build ${r.previous} restored in isolation. The fallback workflow passed.</p>
      ${j.replaced?'<p>The vendor supplied a corrected candidate. Repeat the pilot.</p>':''}${context}${action('pilot','Stage '+r.approved+' and test',-1,true)}`;
    if (!W.live(j)) return `${context}<p class="cw-evidence">Pilot · ${r.approved}<br>${r.pilot==='pass'?a.good:a.bad}</p>
      <p>Compare the result with the owner’s request. If it meets the test, schedule the rollout in their approved window.</p>
      <div class="cw-times">${W.slots.map((slot,n)=>action('deploy',slot,n)).join('')}</div>
      ${action('replace','Hold the pilot and request a corrected build')}`;
    const verify=a.probes ? '<h2>Choose a live check</h2>'+new Eng.World(101*Number(j.ref.slice(-3))).shuffle([0,1,2])
      .map(n=>action('verify',a.probes[n],n)).join('') : action('verify','Run customer workflow',-1,true);
    const labels=[
      `Confirm ${r.installed} and send the verified workflow result`,
      'Guarantee all future failures are prevented',
      'Send the new build number and close without the test result'
    ];
    return `${context}<p>Build ${r.installed} installed. Recovery point ${r.previous} retained.</p>
      ${r.service==='pending'?`${j.health?'<p class="hint">Process responding · HTTP 200. Workflow untested.</p>':action('health','Check process health')}
        ${verify}`:
        `<p class="cw-evidence">Live test · ${r.installed}<br>${r.service==='pass'?a.good:a.bad}</p>`}
      ${action('rollback','Restore '+r.previous+' and reopen the ticket')}
      ${r.service==='pending'?action('reply','Close on installation status alone',2):
        `<h2>Customer update</h2>${new Eng.World(Number(j.ref.slice(-3))).shuffle([0,1,2]).map(n=>action('reply',labels[n],n)).join('')}`}`;
  }
  function ticket(ref,feedback='',jump=false) {
    const s=state(),j=jobOf(ref);
    if (!j) return desk();
    const a=W.brief(j), r=j.row;
    if (j.closed) return show(`${tabs('desk')}${receipt(s.history.find(h=>h.ref===ref))}${nav('desk','Return to service desk',false)}`);
    if (j.held) return show(`${tabs('desk')}<section class="box"><h2>Fallback verified</h2>
      <p>Restored ${r.previous} and verified the previous service baseline. The original issue remains open. The vendor’s ${r.approved} correction will be ready next day.</p>
      <p class="hx-bubble">${a.owner} · ${a.defer}</p><p class="cap">$25 service credit applies when this change closes.</p>
      ${nav('desk','Check the remaining work',false)}</section>`);
    const assignment = W.live(j) ? `<p>${W.staff[j.owner].name} · Live change in progress</p>` :
      `<div class="cw-crew">${s.crew.map((c,n)=>{
        const current=j.owner===n, busy=!current&&!W.free(s,n);
        return `<button data-task="assign" data-value="${current?-1:n}" aria-pressed="${current}" ${busy?'disabled':''}>
          ${spr(W.staff[n].icon)}<span>${W.staff[n].name}</span>
          <small>${busy?'Busy':current?'Release':'$'+W.fee(s,j,n)}</small></button>`;
      }).join('')}</div>`;
    show(`${tabs('desk')}
      <section class="box hx-message"><span class="sub">${ref} · ${meta()} · Due day ${j.due}</span>
      <h2>${a.client}</h2><p>${a.issue}</p><p class="cap">${a.priority} · ${a.host} · ${a.product} ${r.previous} → ${r.approved}</p>
      <p class="hx-bubble">${a.owner} · ${a.role}<br>${a.request}</p>
      ${r.authorized?`<p class="hx-bubble">I approve vendor corrections at ${W.slots[j.window]} local time each day. Retain the previous build in case the live test fails.</p>`:
        action('window','Which maintenance window do you approve?')}
      ${j.asked?`<p class="hx-bubble">${a.callback} ${a.test}</p>`:action('ask','What would prove this works for you?')}</section>
      <section class="box"><h2>Change owner</h2>${assignment}
      ${j.owner<0?'<p class="cap">Pick one engineer for today. You can switch before deployment.</p>':
        `<p class="cap">${W.staff[j.owner].name} · $${W.fee(s,j,j.owner)} · Net if closed today $${W.quote(s,j).net}</p>`}
      ${nav('team','Manage staff')}</section>
      <section class="box" id="cw-work"><h2>Change record</h2>
        ${feedback?`<p class="hint no" role="status">${feedback}</p>`:''}
        ${work(j,a)}
      </section>${nav('desk','All service tickets')}`,'Ticket '+ref);
    if (jump) $('#cw-work').scrollIntoView({block:'start'});
    app.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{
      const result=W.act(A.G,b.dataset.task,ref,Number(b.dataset.value));
      if (!result) return;
      const y=$('main').scrollTop;
      save();beep(result.pay?'coin':result.ok?'tap':'bad');
      const advance=j.owner>=0 && j.asked && r.authorized;
      ticket(ref,result.message,advance);
      if (!advance&&!j.held&&!j.closed) $('main').scrollTop=y;
    });
  }

  function audit() {
    const s=state(),data=Harbour.jsonl(W.snapshot(s));
    show(`${tabs('audit')}<section class="box hx-tools"><h2>Change review</h2>
      <p>Compare the installed build with the previous and approved builds. Review the recorded tests before the next action.</p>
      ${W.snapshot(s).map(r=>`<p class="hint"><b>${r.asset} · ${r.installed}</b><br>${W.actions[W.review(r)]}</p>`).join('')}
      <p class="cap">${s.jobs.length?'Current tickets':'Final week'} · Snapshot only. Confirm the real maintenance window, owner and approval separately.</p>
      <button class="btn" id="cw-json">Download changes.jsonl</button>
      <button class="btn alt" id="cw-script">Download change_review.py</button>
      <pre class="cmd">python change_review.py changes.jsonl</pre>
      <p>Run both files together with Python 3.8 or newer. The script reads your export and explains the next review step. It cannot change a service.</p>
      <details><summary>Check my own local snapshot</summary>
        <p>One JSON object per asset. Use distinct previous and approved labels, booleans for both controls and pending, pass or fail for tests. Keep service pending until the target is installed.</p>
        <pre class="cmd">${esc(data.split('\n')[0])}</pre>
        <p class="cap">Up to 100 records and 256 KB. This view never saves imported data.</p>
        <input type="file" id="cw-import" aria-label="Local change records" accept=".jsonl,.ndjson,.txt">
        <div id="cw-checks" role="status"></div></details>
      <a class="cw-source" href="https://csrc.nist.gov/pubs/sp/800/40/r4/final" target="_blank" rel="noopener noreferrer">NIST · Enterprise patch management</a></section>
      <h2>Delivery ledger</h2>${s.history.slice().reverse().map(receipt).join('')||'<p>No signed changes yet.</p>'}`,'Audit');
    $('#cw-json').onclick=()=>download('changes.jsonl',data,'application/x-ndjson');
    $('#cw-script').onclick=()=>download('change_review.py',X.python(),'text/plain');
    const input=$('#cw-import'), out=$('#cw-checks');
    input.onchange=async()=>{
      const file=input.files[0];
      out.replaceChildren();
      if (!file) return;
      try {
        if (file.size>256000) throw new Error('Choose a file up to 256 KB.');
        const text=await file.text();
        if (!input.isConnected || input.files[0]!==file) return;
        out.innerHTML=X.parse(text).map(r=>`<p class="hint"><b>${esc(r.asset)} · ${W.actions[r.decision]}</b><br>${r.reason}</p>`).join('');
      } catch(error) { if (input.files[0]===file) out.textContent=error.message; }
    };
  }

  function career() {
    const s=state();
    show(`${tabs('career')}<section class="box"><h2>Practical assessments</h2>
      <p>Review a batch of release records. Choose the next safe step for each system. A perfect paper earns $180 once. Every retry creates a fresh set.</p>
      ${W.exams.map((exam,n)=>`<button class="hx-entry" data-exam="${n}" ${s.week<exam.unlock?'disabled':''}>
        ${spr(s.week<exam.unlock?'lock':'log')}<span>${exam.title}
        <small>${s.week<exam.unlock?'Sign week '+exam.unlock+' to unlock':s.exams[n].best+'/'+exam.types.length+' best'}</small></span><b>→</b></button>`).join('')}</section>
      <section class="box"><h2>Skills portfolio</h2>
      <p>Export a printable HTML record of your training, badges, deployed checks and signed changes. Client systems and work are simulated.</p>
      <label class="cw-name"><input type="checkbox" id="cw-named"> Include my player and company names</label>
      <button class="btn" id="cw-export">Download portfolio</button>
      <p class="cap">Saved drafts, local imports and backup codes stay out of the report.</p></section>`,'Skills');
    $('#cw-export').onclick=()=>download('hexward-portfolio.html',X.portfolio(A.G,$('#cw-named').checked),'text/html');
  }
  function exam(n) {
    const s=state(),e=s.exams[n],spec=W.exams[n];
    if (!spec || s.week<spec.unlock) return;
    const rows=W.paper(s,n);
    show(`${tabs('career')}<section class="box"><h2>${spec.title}</h2>
      <p>Each asset has a different approved change. Use exact build labels. A live result applies to the installed target. An unfamiliar build needs investigation.</p>
      ${e.graded?`<p class="coin" id="cw-grade-score">${W.mark(s,n)}/${rows.length} correct</p>`:'<p class="cap">Answers save as you work. Feedback appears after submission.</p>'}</section>
      ${rows.map((r,i)=>{
        const answer=W.review(r);
        return `<section class="box"><h2>${r.asset}</h2>
          <p>Previous ${r.previous} · Approved ${r.approved}<br>Installed <b>${r.installed}</b></p>
          <p class="cap">Authorized ${r.authorized?'yes':'no'} · Fallback tested ${r.recovery_tested?'yes':'no'}<br>Pilot ${r.pilot} · Live ${r.service}</p>
          <select aria-label="Action for ${r.asset}" class="hx-switch" data-exam-row="${i}" ${e.graded?'disabled':''}>
            <option value="" disabled ${e.choices[i]?'':'selected'}>Next action…</option>
            ${Object.entries(W.actions).map(([key,label])=>`<option value="${key}" ${key===e.choices[i]?'selected':''}>${label}</option>`).join('')}
          </select>
          ${e.graded?`<p class="hint ${answer===e.choices[i]?'yes':'no'}"><b>${W.actions[answer]}</b><br>${X.reasons[answer]}</p>`:''}
        </section>`;
      }).join('')}
      ${e.graded?'<button class="btn alt" id="cw-retry">New assessment</button>':'<button class="btn" id="cw-grade">Submit review</button>'}
      ${nav('career','Portfolio and scores')}`,'Practical');
    if (e.graded) {
      $('#cw-retry').onclick=()=>{ W.retry(s,n);save();exam(n); };
      return;
    }
    const ready=()=>{ $('#cw-grade').disabled=!rows.every((_,i)=>e.choices[i]); };
    ready();
    app.querySelectorAll('[data-exam-row]').forEach(b=>b.onchange=()=>{
      W.answer(s,n,Number(b.dataset.examRow),b.value);save();ready();
    });
    $('#cw-grade').onclick=()=>{
      const result=W.grade(A.G,n);
      if (!result) return;
      save();beep(result.pay?'coin':'good');exam(n);
      if (result.pay) $('#cw-grade-score').textContent+=' · +$180';
    };
  }

  const pages={desk,team,audit,career};
  app.addEventListener('click',event=>{
    const b=event.target.closest('[data-works],[data-change],[data-machine],[data-exam]');
    if (!b || b.disabled) return;
    beep('tap');
    if (b.dataset.change) return ticket(b.dataset.change);
    if (b.dataset.machine) return machine(b.dataset.machine);
    if (b.dataset.exam!==undefined) return exam(Number(b.dataset.exam));
    pages[b.dataset.works]();
  });
  return {banner};
};
