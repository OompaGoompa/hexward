window.StationUI = function (A,helpers) {
  'use strict';
  const {app,$,esc,show,beep,save}=A, {toolbar,download}=helpers;
  const S=Station, X=StationExport, state=()=>A.G.station, run=()=>state().runs[i], spec=()=>S.cases[i];
  let i=0, host=0, history=[[],[]];
  const nav=(page,label,primary=false)=>`<button class="btn${primary?'':' alt'}" data-bs="${page}">${label}</button>`;
  const tabs=page=>`${toolbar('Beacon Station')}<div class="seg bs-tabs">
    ${['home','work','test','files'].map((key,k)=>`<button data-bs="${key}" aria-pressed="${key===page}">${['Shifts','Room','Test','Files'][k]}</button>`).join('')}</div>`;
  function banner() {
    return `<button class="hx-launch bs-launch" data-bs="home">${A.spr('server')}
      <span><b class="px">Beacon Station</b><small>Linux and Windows · ${S.count(state())}/5 shifts</small></span><span class="hx-arrow">→</span></button>`;
  }
  function scene(interactive) {
    return `<div class="bs-scene">
      <canvas id="bs-room" class="pix" width="240" height="144" role="img" aria-label="Your operator between two server racks overlooking the ferry terminal"></canvas>
      ${interactive?S.hosts.map((h,k)=>`<button data-bs-host="${k}" aria-label="Open ${h.name} rack" ${spec().scope.includes(k)?'':'disabled'}></button>`).join(''):''}
      </div>`;
  }
  function render(page,body) {
    show('hq',(page==='home'?toolbar('Beacon Station'):tabs(page))+body,'Server room',
      page==='home'?'Gull Point · Lower deck':`Shift ${i+1} · ${spec().title}`);
    const cv=$('#bs-room');
    if (cv) {
      const fn=StationArt(cv,run(),A.G.operator);
      fn(0,1200);
      A.loop({cv,fn});
    }
  }
  function home() {
    const s=state();
    i=s.runs.findIndex(r=>!r.signed);
    if (i<0) i=S.cases.length-1;
    const signed=S.count(s);
    render('home',`${scene(false)}
      <section class="box bs-head"><span class="sub">${signed}/5 signed · ${S.stars(s)}/15 best stars</span>
      <h2>Keep the ferries moving</h2>
      <p>The Linux publisher sends sailings to a Windows display. Recover both before the morning rush.</p>
      ${signed===5?'<button class="btn alt" data-op-preview="buddy" data-piece="4">Beacon fox unlocked · Try on</button>':
        `<button class="btn" data-bs-shift="${i}">${run().audit.length?'Resume':'Start'} · ${spec().title}</button>`}</section>
      <div class="bs-roster">${S.cases.map((c,n)=>{
        const open=S.available(s,n), score=s.best[n];
        return `<button class="hx-entry" data-bs-shift="${n}" ${open?'':'disabled'}>${A.spr(open?c.scope.length===2?'server':n<2?'laptop':'pc':'lock')}
          <span>${c.time} · ${c.title}<small>${c.scope.map(k=>S.hosts[k].name).join(' + ')} · ${score?'★'.repeat(score)+' best':open?'$'+c.pay:'Complete shift '+n}</small></span><b>${open?'→':''}</b></button>`;
      }).join('')}</div>
      <details class="air-guide"><summary>How to play and earn stars</summary>
        <p>Type commands or choose one from the guide. Inspect the service, logs and file on each assigned host. After a fix, inspect the changed item again and send a test sailing.</p>
        <p>Earn a star for recovery, one for staying within the permission policy and one for a correct first report. Syntax errors and reading the guide cost nothing. Shifts pay once. Replay for better stars.</p>
        <p>All consoles are local simulations with selected syntax and simplified output. Nothing touches your operating system.</p></details>`);
  }
  function enter(n) {
    if (!S.available(state(),n)) return;
    i=n;host=spec().scope[0];history=[[],[]];
    if (run().signed) test();else work();
  }
  function rackStatus() {
    const r=run();
    return S.hosts.map((h,k)=>{
      const inScope=spec().scope.includes(k);
      return `<button data-bs-host="${k}" aria-pressed="${k===host}" ${inScope?'':'disabled'}>
        <b>${h.name}</b><small>${S.state(r,k)} · ${inScope?'Console':'Monitor'}</small></button>`;
    }).join('');
  }
  function checklist(k) {
    return `<div class="bs-bits">${['Status','Logs','File'].map((name,n)=>{
      const ok=!!(run().seen[k]&(1<<n));
      return `<span data-ok="${ok}">${ok?'✓':'·'} ${name}</span>`;
    }).join('')}</div>`;
  }
  function cue(k) {
    const r=run(), bits=r.seen[k];
    if (!(bits&1)) return 'Read the current service state. Choose Status or type the command.';
    if (!(bits&2)) return 'Check recent service events in Logs.';
    if (!(bits&4)) return 'Inspect the file. Compare its current access with the host guide.';
    if (!S.exact(r,k)) return 'The access policy differs. Open the guide for the approved repair.';
    if (!r.on[k]) return 'File access looks right. Start the service, then confirm its state.';
    if (!spec().scope.every(j=>S.inspected(r,j) && S.exact(r,j) && r.on[j]))
      return 'This rack is ready. Select the other assigned host.';
    return 'Both paths are ready to test. Send a fresh sailing to the concourse.';
  }
  function work() {
    const r=run(), h=S.hosts[host];
    if (r.signed) return test();
    const prompt=host?'PS C:\\Pier>':'root@pier-lnx:~#';
    const examples=h.commands.map(([key,line,note])=>`<button data-bs-fill="${key}"><code>${esc(line)}</code><small>${note}</small></button>`).join('');
    render('work',`${scene(true)}
      <div id="bs-status" class="bs-hosts">${rackStatus()}</div>
      <section class="box bs-brief"><span class="sub">${spec().time} · ${spec().title}</span><p>${spec().call}</p>
        <p class="cap">${spec().scope.length===2?'Select either rack to switch consoles.':'Only the '+h.name+' host is in scope.'} Simulated access only.</p></section>
      <section class="bs-terminal" id="bs-console">
        <div class="bs-term-head"><b>${h.id}</b><span>${host?'PowerShell':'Linux shell'}</span></div>
        <div id="bs-output" role="log" aria-label="Console output"></div>
        <form id="bs-form"><label for="bs-line">${prompt}</label><div>
          <input type="text" id="bs-line" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="200" aria-label="${h.name} command" placeholder="Type or pick below">
          <button class="btn">Run</button></div></form>
        <div class="bs-quick">${['status','logs','access'].map((key,n)=>`<button data-bs-fill="${key}">${['Status','Logs','File'][n]}</button>`).join('')}</div>
        <div id="bs-progress"></div>
        <p id="bs-cue" aria-live="polite"></p>
      </section>
      ${CodeGuide.shell(!!host)}
      <details class="air-guide bs-guide"><summary>Host guide and repair commands</summary>
        <p>${h.guide}</p><p class="cap">Select an example to load it. Review the command before choosing Run.</p>
        <div>${examples}</div></details>
      ${spec().scope.length===2?`<button class="btn alt" data-bs-host="${1-host}">Switch to ${S.hosts[1-host].name}</button>`:''}
      ${nav('test','Check the departure board',true)}${nav('files','Export the evidence')}`);
    const output=$('#bs-output'), input=$('#bs-line');
    function refresh() {
      $('#bs-status').innerHTML=rackStatus();
      $('#bs-progress').innerHTML=checklist(host);
      $('#bs-cue').textContent=cue(host);
      output.innerHTML=history[host].map(([line,result])=>`<div class="${result.ok?'':'bs-fail'}"><b>${esc(line)}</b>
        <pre>${esc(result.message)}</pre></div>`).join('')||
        'Training console · '+h.service+'<br>Use the commands below or open the host guide.';
      output.scrollTop=output.scrollHeight;
    }
    refresh();
    app.querySelectorAll('[data-bs-fill]').forEach(b=>b.onclick=()=>{
      input.value=h.commands.find(([key])=>key===b.dataset.bsFill)[1];
      $('.bs-guide').open=false;
      $('#bs-form').scrollIntoView({block:'center'});
    });
    $('#bs-form').onsubmit=e=>{
      e.preventDefault();
      const line=input.value.trim();
      if (!line) return;
      const result=S.command(r,host,line);
      if (!result) return;
      // Retain only supported example syntax in the transient transcript.
      history[host].push([S.parse(host,line)?line:'Unsupported command',result]);
      if (history[host].length>8) history[host].shift();
      input.value='';save();beep(result.ok?'tap':'bad');refresh();
      $('#bs-form').scrollIntoView({block:'center'});
    };
  }

  function test(feedback='') {
    const r=run(), verified=S.verified(r), signed=r.signed, score=1+Number(!r.unsafe)+Number(!r.wrong);
    const board=S.screen(r);
    const details=spec().scope.map(k=>`<div class="bs-check">
        <b>${S.hosts[k].id} · ${S.state(r,k)}</b>${checklist(k)}
        <p>${S.inspected(r,k)&&S.exact(r,k)&&r.on[k]?'Fresh evidence collected.':cue(k)}</p>
        ${signed?'':`<button data-bs-host="${k}">Open ${S.hosts[k].name} →</button>`}</div>`).join('');
    const question=`<section class="box"><h2>Handoff</h2><p>${spec().ask}</p>
      ${new Eng.World(r.seed+901).shuffle([0,1,2]).map(n=>`<button class="btn alt hx-choice" data-bs-answer="${n}">${spec().answers[n]}</button>`).join('')}</section>`;
    render('test',`${scene(false)}
      <section class="box bs-head"><h2>${signed?'Shift signed':spec().title}</h2>
        ${signed?`<p class="coin">${'★'.repeat(score)} · ${state().best[i]}/3 best</p>`:''}
        ${feedback?`<p class="hint ${signed?'yes':'no'}" role="status">${feedback}</p>`:''}
        <div class="bs-board"><span>Expected <b>${r.sailing}</b></span><span>Concourse <b>${board}</b></span></div>
        <p>${signed?spec().lesson:!r.tested?'Send a test departure from the publisher to the public screen.':
          board!==r.sailing?'The screen still shows an old sailing. Review each host.':
          verified?'The public display matches. File permissions and service evidence are current.':
          'The sailing arrived. Resolve the remaining evidence or permission checks before signing.'}</p>
        ${!signed&&!verified?'<button id="bs-probe" class="btn">Send test sailing</button>':''}
        ${signed&&i<4?`<button class="btn" data-bs-shift="${i+1}">Next · ${S.cases[i+1].title}</button>`:''}
        ${signed&&i===4?'<button class="btn" data-op-preview="buddy" data-piece="4">Beacon fox · Try on</button>':''}</section>
      ${verified&&!signed?question:''}${details}
      ${nav('files','Download shift files')}
      ${signed?'<button class="btn alt" data-bs="replay">Replay · Keep best stars</button>':''}
      ${nav('home','All server shifts')}`);
    if ($('#bs-probe')) $('#bs-probe').onclick=()=>{
      S.probe(r);save();beep(S.verified(r)?'good':'tap');test();
    };
  }
  function files() {
    const r=run(), issues=X.issues(r);
    render('files',`<section class="box bs-files"><h2>${spec().title}</h2>
      <p>Compare the opening and current observations for this shift. The local reader checks seven current values against the expected values in the file.</p>
      <p class="hint ${issues.length?'no':'yes'}">${issues.length?issues.length+' differences · '+issues.map(x=>x.host+' '+x.check).join(', '):'All seven observations match.'}</p>
      <button class="btn" id="bs-csv">Download station.csv</button>
      <button class="btn alt" id="bs-python">Download review_station.py</button>
      <p>Save both files together. Run with Python 3.8 or later.</p>
      <pre class="cmd">python review_station.py station.csv</pre>
      <p>Inspect only the current rows in PowerShell or a Linux shell.</p>
      <pre class="cmd">Import-Csv ./station.csv | Where-Object Phase -eq Current</pre>
      <pre class="cmd">grep '^Current,' station.csv</pre>
      <p class="cap">These commands only read the export. The in-game service consoles are simulations. Keep changes inside the game.</p>
      </section>
      <details class="air-guide"><summary>Command references</summary>
        <a href="https://www.freedesktop.org/software/systemd/man/latest/systemctl.html" target="_blank" rel="noopener noreferrer">systemctl · Unit state</a>
        <a href="https://www.freedesktop.org/software/systemd/man/latest/journalctl.html" target="_blank" rel="noopener noreferrer">journalctl · Service logs</a>
        <a href="https://man7.org/linux/man-pages/man1/chmod.1.html" target="_blank" rel="noopener noreferrer">chmod · File modes</a>
        <a href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent" target="_blank" rel="noopener noreferrer">Get-WinEvent · Application events</a>
        <a href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls" target="_blank" rel="noopener noreferrer">icacls · File access</a>
      </details>${nav(r.signed?'test':'work',r.signed?'See handoff':'Back to room')}`);
    $('#bs-csv').onclick=()=>download('station.csv',X.csv(r),'text/csv');
    $('#bs-python').onclick=()=>download('review_station.py',X.python(),'text/plain');
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-bs],[data-bs-host],[data-bs-answer],[data-bs-shift]');
    if (!b || b.disabled) return;
    const d=b.dataset;
    beep('tap');
    if (d.bsShift!==undefined) return enter(Number(d.bsShift));
    if (d.bsHost!==undefined) {
      host=Number(d.bsHost);
      work();
      $('#bs-console')?.scrollIntoView({block:'center'});
      return;
    }
    if (d.bsAnswer!==undefined) {
      const result=S.submit(A.G,i,Number(d.bsAnswer));
      if (!result) return;
      save();beep(result.ok?'coin':'bad');
      return test(result.ok?result.pay?'Shift fee +$'+result.pay:'Replay recorded. Best score retained.':'Revisit the service evidence and the test result, then try again.');
    }
    if (d.bs==='replay') {
      if (S.replay(state(),i)) {save();enter(i);}
      return;
    }
    ({home,work,test,files})[d.bs]();
  });
  return {banner};
};
