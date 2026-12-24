window.AcademyUI = function (A, helpers) {
  'use strict';
  const { $, app, esc, spr, save, beep, show } = A;
  const { toolbar, download } = helpers;
  const K = Academy, state = () => A.G.academy;
  const stars = r => '★'.repeat(r.best) + '☆'.repeat(3-r.best);
  const back = '<button class="hx-home" data-academy>← Skill tree</button>';
  const kitButton = '<button class="btn alt" id="ac-kit">Download academy.py</button>';
  function banner() {
    const s = state(), stats = K.stats(s);
    return `<button class="hx-launch ac-banner" data-academy>${spr('books')}
      <span><b class="px">Cyber Range Academy</b><small>${K.tracks[s.focus].name} · ${stats.passed}/9 passed</small></span>
      <span class="hx-arrow">→</span></button>`;
  }
  function tree() {
    const s = state(), stats = K.stats(s), track = K.tracks[s.focus];
    const selected = [s.focus*2,s.focus*2+1,6+s.focus];
    const links = [0,1,2].map(n=>[2*n,2*n+1,6+n]);
    show('hq', `${toolbar('Skill tree')}
      <section class="box ac-panel">
        <span class="sub">CYBER RANGE ACADEMY · ${stats.stars}/27 ★</span>
        <h2>${stats.complete ? 'All three paths complete' : 'Pick a specialization'}</h2>
        <div class="ac-tree">${links.map((ids,n) => `<button data-track="${n}" aria-pressed="${n===s.focus}">
          ${spr(K.tracks[n].icon)}<span>${['Linux','Network','Evidence'][n]}</span>
          ${ids.map((i,k)=>`<i class="${s.runs[i].best?'passed':K.available(s,i)?'ready':''}">${s.runs[i].best?'✓':k===2?'★':k+1}</i>`).join('')}
          <small>${stats.badges[n]?'Earned':ids.filter(i=>s.runs[i].best).length+'/3'}</small>
          </button>`).join('')}</div>
        <p class="cap">Two guided drills unlock each practical assessment. Switch paths any time. Every new attempt gets a different case number.</p>
      </section>
      <section class="box"><p class="sub">${track.client}</p><h2>${track.name}</h2><p>${track.summary}</p>
        ${selected.map((i,n)=>{
          const r = s.runs[i], open = K.available(s,i);
          return `<button class="hx-entry" data-course="${i}" ${open?'':'disabled'}>
            ${spr(!open?'lock':n===2?'key':track.icon)}
            <span>${K.titles[i]}<small>${n===2?'Practical':'Drill '+(n+1)} · ${!open?'Locked':r.closed?'Review':r.seed?'Resume':'Start'}</small></span>
            <b class="ac-stars">${r.best?stars(r):'→'}</b></button>`;
        }).join('')}
        <p class="hint">${stats.badges[s.focus]?'Badge earned':'Path reward'} · ${track.badge}</p>
      </section>
      <section class="box"><h2>${stats.exams}/3 specializations</h2>
        <p>Earn a star for passing, one for working without a walkthrough and one for passing on your first submission. Drills pay $90, practicals $230 and each new star $20.</p>
        <p class="cap">Your practice record belongs to this game. It carries no external certification.</p>
        <button class="btn alt" id="ac-record">Download practice record</button></section>`,'Academy');
    app.querySelectorAll('[data-track]').forEach(b => b.onclick = () => {
      const y = $('main').scrollTop;
      s.focus = Number(b.dataset.track); save(); tree();
      $('main').scrollTop = y;
      $(`[data-track="${s.focus}"]`).focus({preventScroll:true});
    });
    $('#ac-record').onclick = () => download('academy-record.txt',K.transcript(s),'text/plain');
  }
  function guide(lab,r) {
    if (lab.exam) return '<p class="cap">Practical assessment · No walkthrough. Use the work order and your own checks. The first submission counts toward the first-pass star.</p>';
    return `<details class="air-guide" open><summary>How this works</summary>
      ${lab.lesson.map(text=>`<p>${text}</p>`).join('')}
      ${K.tracks[lab.track].links.map(([text,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`).join('')}
      </details><div id="ac-help">${r.help ? steps(lab) : '<button class="chip" id="ac-hint">Show walkthrough · costs one star</button>'}</div>`;
  }
  function steps(lab) {
    return `<div class="hint"><p class="cap">${lab.net?'Use this order from the top':'Tap a command to load it, then run it.'}</p>
      ${lab.steps.map((line,n)=>lab.net ? `<p>${line}</p>` :
        `<button class="ac-example" data-example-line="${n}">${esc(line)}</button>`).join('')}</div>`;
  }
  function terminal(lab) {
    return `<section class="box ac-shell">
      <div class="ac-title">${spr('laptop')}<h2>Linux practice</h2></div>
      <p class="cap">Simulated shell · Changes to named lab files are saved. Command history stays in this view.</p>
      <pre class="cmd" id="ac-output" role="log"></pre>
      <form class="row" id="ac-form"><input class="hx-switch" id="ac-command" aria-label="Linux command" maxlength="240" placeholder="ls -l" autocapitalize="off" spellcheck="false" autocorrect="off" autocomplete="off"><button class="chip">Run</button></form>
      <div class="hx-tokens">${['ls -l','cat ',' | ',' > ',...Object.keys(lab.files)].map(token =>
        `<button data-insert="${token}">${esc(token)}</button>`).join('')}</div>
      <details><summary>Supported commands</summary><p>${K.commands.join(' · ')}</p>
        <p>Commands use a teaching subset. Use simple filenames in this directory. Pipes and single output redirects are supported.</p></details></section>`;
  }
  function attachShell(lab,r) {
    const output = $('#ac-output'), input = $('#ac-command'), history = [];
    let cursor = 0;
    function issue(line) {
      if (!line.trim()) return;
      const result = K.command(lab,r,line);
      output.textContent = (output.textContent + 'analyst@academy:~$ ' + line + '\n' + result + '\n').slice(-12000);
      output.scrollTop = output.scrollHeight;
      input.value = '';
      history.push(line);
      cursor = history.length;
      $('#ac-results').replaceChildren();
      save();
    }
    $('#ac-form').onsubmit = e => { e.preventDefault(); issue(input.value); input.focus(); };
    input.onkeydown = e => {
      if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      cursor = Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));
      input.value = history[cursor] || '';
    };
    app.querySelectorAll('[data-insert]').forEach(b=>b.onclick=()=>{
      const t = b.dataset.insert;
      if (input.value.length+t.length<=240) input.setRangeText(t,input.selectionStart,input.selectionEnd,'end');
      input.focus();
    });
    issue('ls -l');
  }

  function network(lab) {
    const net = lab.net;
    return `<section class="box ac-policy">
      <div class="ac-title">${spr('router')}<h2>Inbound TCP</h2></div>
      <p class="cap">Virtual network · ${net.network} · Select a client to trace both paths. No traffic leaves the game.</p>
      <div class="ac-sources">${net.clients.map(([ip,name],n) => `<button data-client-node="${n}">${name}<small>${ip}</small></button>`).join('')}</div>
      <div id="ac-paths" aria-live="polite"></div>
      <div class="ac-target">${spr('server')}<span>Archive server<br>${net.server}</span></div>
      <h2>Active rules</h2><p class="cap">Read top to bottom. Check each path after changes. Every unmatched path is denied.</p>
      <div id="ac-rules"></div>
      <h2>Available rules</h2><div id="ac-spares"></div>
    </section>`;
  }
  function attachNet(lab,r) {
    const net = lab.net;
    let selected = 0;
    function draw() {
      const rows = K.grade(lab,r).slice(1+selected*2,3+selected*2);
      app.querySelectorAll('[data-client-node]').forEach(b => b.setAttribute('aria-pressed',String(Number(b.dataset.clientNode)===selected)));
      $('#ac-paths').innerHTML = rows.map(row=>`<p class="hint ${row.pass?'yes':'no'}">${row.label}</p>`).join('');
      const rule = (rule,n) => {
        const {id,act,ip,port} = rule;
        return `<div class="ac-rule"><p><b>${id} · ${act.toUpperCase()}</b> TCP ${port}<br>from ${ip}</p><div class="row">
          ${n>=0 ? `<button class="chip" aria-label="Move ${id} up" data-move="up" data-rule="${id}" ${n?'':'disabled'}>↑</button>
            <button class="chip" aria-label="Move ${id} down" data-move="down" data-rule="${id}" ${n<r.order.length-1?'':'disabled'}>↓</button>` : ''}
          <button class="chip" data-move="toggle" data-rule="${id}">${n>=0?'Remove':'Add'} ${id}</button>
        </div></div>`;
      };
      $('#ac-rules').innerHTML = r.order.map((id,n)=>rule(net.catalog.find(q=>q.id===id),n)).join('') || '<p class="cap">Default deny only</p>';
      $('#ac-spares').innerHTML = net.catalog.filter(q=>!r.order.includes(q.id)).map(q=>rule(q,-1)).join('') || '<p class="cap">All rules active</p>';
    }
    $('.ac-policy').onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.clientNode!==undefined) selected = Number(b.dataset.clientNode);
      else if (K.edit(lab,r,b.dataset.rule,b.dataset.move)) {
        save(); $('#ac-results').replaceChildren(); beep('tap');
      }
      draw();
    };
    draw();
  }

  function takeHome(lab) {
    return `<section class="box hx-tools"><h2>Run the same lab locally</h2>
      <p>Save the Python 3.8+ kit in a working folder. Run setup once. It creates a new exercise folder with a brief and the same starting data. Work inside it, then return to the parent folder for the check.</p>
      <pre class="cmd">python academy.py setup
python academy.py check</pre>
      <p class="cap">${lab.net ? 'Edit the policy.json rule list in the new folder. The checker models TCP decisions offline and never changes a system firewall.' :
        'Use a Linux shell for the full exercise. The checker reads real POSIX mode bits. On Windows modes.json simulates permissions. Save text with LF line endings.'}</p>
      <p class="cap">Local results are for your own verification. The practice record tracks in-game submissions.</p>${kitButton}</section>`;
  }
  function course(i,again=false,receipt=null) {
    const s = state(), lab = K.start(s,i,again);
    if (!lab) return;
    const r = s.runs[i], t = K.tracks[lab.track];
    s.focus = lab.track; save();
    const top = `<div class="hx-toolbar">${back}<h2>${lab.exam?'Practical':'Drill'}</h2></div>
      <section class="box ac-brief"><span class="sub">${t.client} · Case ${lab.seed}</span><h2>${lab.title}</h2>`;
    const kit = () => download('academy.py',AcademyKit(lab),'text/plain');
    if (r.closed) {
      const next = lab.exam ? -1 : i%2===0 ? i+1 : lab.track+6;
      show('hq',`${top}<p class="coin">${stars(r)} best${receipt?' · +$'+receipt.pay:''}</p>
        ${receipt?`<p>${receipt.stars}/3 this run · ${r.tries} submission(s)</p>`:''}
        ${lab.exam ? `<p class="hint yes">Badge earned · ${t.badge}</p>` : ''}
        ${lab.after.map(msg=>`<p>${msg}</p>`).join('')}
        ${next<0?'<button class="btn" data-academy>View skill tree</button>':`<button class="btn" data-course="${next}">Next · ${K.titles[next]}</button>`}
        <button class="btn alt" id="ac-again">New case · keep best stars</button></section>
        <section class="box"><h2>Verified work</h2>${K.grade(lab,r).map(c=>`<p class="cap">✓ ${c.label}</p>`).join('')}</section>
        ${takeHome(lab)}`,'Academy',t.name);
      $('#ac-again').onclick = () => course(i,true);
      $('#ac-kit').onclick = kit;
      return;
    }
    show('hq', `${top}${lab.goals.map(g=>`<p>${g}</p>`).join('')}
      ${guide(lab,r)}</section>
      ${lab.net?network(lab):terminal(lab)}
      <div id="ac-results" role="status"></div>
      <button class="btn" id="ac-submit">Submit work · Try ${r.tries+1}</button>
      <details class="air-guide"><summary>Restart this workspace</summary>
        <p>Reset the files or rules for this case. Your hint use and submission count stay recorded.</p>
        <button class="btn alt" id="ac-reset">Reset workspace</button></details>
      ${takeHome(lab)}`,'Academy',t.name);
    if (lab.net) attachNet(lab,r); else attachShell(lab,r);
    if ($('#ac-help')) $('#ac-help').onclick = e => {
      if (e.target.closest('#ac-hint')) {
        r.help = true; save(); $('#ac-help').innerHTML = steps(lab);
      }
      const b = e.target.closest('[data-example-line]');
      if (b) {
        $('#ac-command').value = lab.steps[Number(b.dataset.exampleLine)];
        $('#ac-command').focus();
      }
    };
    $('#ac-submit').onclick = () => {
      const result = K.submit(A.G,i);
      if (!result) return;
      save();
      if (result.pass) { beep('coin'); course(i,false,result); return; }
      beep('bad');
      const panel = $('#ac-results');
      panel.innerHTML = `<section class="box"><h2>Review your work</h2>${result.checks.map(c=>
        `<p class="hint ${c.pass?'yes':'no'}">${c.pass?'Pass':'Review'} · ${c.label}</p>`).join('')}</section>`;
      $('#ac-submit').textContent = 'Submit work · Try '+(r.tries+1);
      panel.scrollIntoView({block:'start'});
    };
    $('#ac-kit').onclick = kit;
    $('#ac-reset').onclick = () => {
      r.changes = {};
      if (lab.net) r.order = [...lab.net.initial];
      course(i);
    };
  }
  app.addEventListener('click',e=>{
    const b = e.target.closest('[data-academy],[data-course]');
    if (!b || b.disabled) return;
    beep('tap');
    if (b.dataset.course!==undefined) course(Number(b.dataset.course));
    else tree();
  });
  function training() {
    const summary = K.stats(state());
    return summary.passed ? [`Academy · ${summary.passed}/9 passed · ${summary.stars}/27 stars`,
      ...K.tracks.filter((_,n)=>summary.badges[n]).map(t=>'Badge · '+t.badge)] : [];
  }
  return {banner,training};
};
