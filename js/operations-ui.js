/* HexOS apps share the same call, company books and deployed rules. */
window.OperationsUI = function (A, helpers) {
  'use strict';
  const { toolbar, table, download } = helpers;
  const { $, app, esc, show, beep, save } = A;
  const H = Harbour, O = Operations;
  const state = () => A.G.harbour;
  const balance = n => (n < 0 ? '−' : '+') + '$' + Math.abs(n);
  const link = (route, label) => `<button class="btn alt" data-desk="${route}">${label}</button>`;
  const choices = ['Escalate to the incident lead now', 'Document the explanation and close', 'Keep open and request more evidence'];
  const why = [
    'There is confirmed exposure or disruption. Give the incident lead the record and the new evidence so the team can contain it.',
    'An independent source explains the alert. Save the confirmation and update stale records before closing.',
    'The evidence is incomplete. Identify who can verify the missing fact and set a follow-up time.'
  ];
  function handoff(row) {
    const { client, records, clue, decision } = O.draw(row);
    const hit = records.find(client.expected);
    return [
      'HEXWARD · SIMULATED SHIFT HANDOFF', O.clock(row.turn) + ' · ' + client.name,
      'Record ' + hit.id, JSON.stringify(hit), '',
      'Review policy', client.policy, 'Finding', O.finding(client, hit), '',
      'Follow-up with ' + client.contact + ' · ' + client.role, clue, '',
      'Player response', choices[row.answer], 'Recommended action', choices[decision], why[decision],
      '', 'Further reading', client.source.join(' · '), ''
    ].join('\n');
  }
  function calendar(ops) {
    const week = ops.turn - ops.turn % 14;
    return `<section class="hx-week"><h2>${O.clock(ops.turn)}</h2><div>${['M','T','W','T','F','S','S'].map((day, i) =>
      `<div>${day}${['Day','Night'].map((label, j) => {
        const n = week + i * 2 + j;
        const row = ops.ledger.find(r => r.turn === n);
        return `<span class="${row ? row.correct ? 'won' : 'lost' : n === ops.turn ? 'now' : ''}">${row ? row.correct ? '✓' : '×' : label}</span>`;
      }).join('')}</div>`).join('')}</div></section>`;
  }
  function forecast() {
    const f = O.forecast(state());
    return `<p class="cap">Retainers $${f.income} · Rent $${f.rent} · Analyst $${f.payroll}<br>Before call fee · ${balance(f.income - f.expenses)}</p>`;
  }
  function shift() {
    const s = state(), ops = s.ops, call = ops.call;
    const top = toolbar('On call') + calendar(ops);
    if (!call) return show('hq', `${top}<section class="box"><h2>Start your rotation</h2>
      <p>Close a dispatch to take calls from that client. Each handoff advances half a day. There are no costs while you’re away.</p>
      <button class="btn" data-hx="ticket" data-ticket="signin-0">Meet Fernhill Dental</button></section>`, 'On call');
    const { client, records, clue, order } = O.draw(call);
    const report = H.check(client, s.deployed[client.id], records);
    const hit = records.find(client.expected);
    const f = O.forecast(s);
    show('hq', `${top}<section class="box hx-message"><span class="sub">${client.name} · Standing ${ops.standing[client.id] ?? 2}/4</span>
      <h2>${client.title}</h2><p>${client.policy}</p>
      <details><summary>Field guide</summary><p>${client.terms}</p><p>${client.example}</p></details></section>
      ${call.investigated ? `<section class="box"><p class="sub">${hit.id} · ${client.contact}</p>
        <p>${O.finding(client, hit)}</p>
        <p class="hx-bubble">${clue}</p>
        ${call.analyst ? '<p class="hint">Separate confirmed harm, verified exceptions and missing information. The alert alone cannot tell you which one this is.</p>' : ''}
        <h2>Hand off this shift</h2>${forecast()}
        <p class="cap">Correct response $55${Operator.bonus(A.G)?' + $'+Operator.bonus(A.G)+' field kit':''} · Otherwise $12 · Accurate rule and first pick +$15${ops.turn % 2 ? ' · Night +$10' : ''}. Handing off advances the clock.</p>
        ${A.G.credits + f.income + 12 + (ops.turn % 2 ? 10 : 0) < f.expenses ? '<p class="hint no">If you cannot cover costs you return home with your first two retainers.</p>' : ''}
        ${order.map(i => `<button class="btn alt hx-choice" data-answer="${i}">${choices[i]}</button>`).join('')}</section>` : ''}
      <section class="box"><h2>Review the snapshot</h2>
        <p>One row matches the policy. Check the values yourself even if your rule disagrees.</p>
        <code>${esc(s.deployed[client.id] || '')}</code>${table(client, report.error ? {
          unscored: true, rows: records.map(record => ({ record }))
        } : report, false)}
        ${report.error ? `<p class="hint no">Rule unavailable · ${esc(report.error)} Read the raw fields.</p>` : ''}
        ${call.investigated ? '' : `${call.mistake ? '<p role="status" class="hint no">That row falls outside the policy. Compare the fields with the guide and try again.</p>' : ''}
          ${call.analyst ? `<p class="hint">Analyst · Check ${hit.id} against the policy. Ask the client before deciding what happened.</p>` : ''}
          <div class="hx-picks">${records.map((r, i) => `<button class="btn" data-pick="${i}">${r.id}</button>`).join('')}</div>
          ${!call.analyst && A.own('staff') ? '<button class="chip" id="hx-help">Assign analyst · $10 at handoff</button>' : ''}`}
        ${link('terminal', 'Inspect in Terminal')}${link('company', 'Manage company')}</section>`, 'On call');
    if ($('#hx-help')) $('#hx-help').onclick = () => { call.analyst = true; save(); shift(); };
    app.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
      if (!O.investigate(s, call.seed, Number(b.dataset.pick))) return;
      save();
      beep(call.investigated ? 'good' : 'bad');
      shift();
      if (!call.investigated) $('.hx-picks').scrollIntoView({ block: 'center' });
    });
    app.querySelectorAll('[data-answer]').forEach(b => b.onclick = () => {
      const answer = Number(b.dataset.answer);
      const result = O.settle(A.G, call.seed, answer);
      if (!result) return;
      save();
      const { row, moved, before, after } = result;
      const { decision } = O.draw(call);
      beep(row.correct ? 'coin' : 'bad');
      show('hq', `${toolbar('Handoff')}<section class="box"><span class="sub">${client.name} · ${hit.id}</span>
        <h2>${row.correct ? 'Good call' : 'Response review'}</h2>
        <p>${clue}</p>${row.correct ? '' : `<p class="hint no">You chose “${choices[answer]}”.</p>`}
        <p class="hint yes">${choices[decision]}</p><p>${why[decision]}</p>
        <p>${report.pass ? call.mistake ? 'Your rule was accurate. Double-check the record before calling next time.' : 'Rule and first pick accurate · +$15 included.' : 'The rule missed a review or raised an extra alert. Revisit this policy in HexCode.'}</p>
        <p>Standing ${before} → ${after}/4${after === 0 ? ' · Retainer suspended until a correct response' : ''}</p>
        <p class="coin">${balance(row.fee + row.income - row.expenses)}</p>
        <p class="cap">Call $${row.fee} · Retainers $${row.income} · Paid $${row.expenses}</p>
        ${moved ? '<p class="hint no">Cash ran out. You returned home and kept up to two retainers.</p>' : ''}
        <button class="btn" data-desk="shift">Next · ${O.clock(ops.turn)}</button>
        <button class="btn alt" id="hx-handoff">Download handoff</button>${link('company','Company books')}</section>`, 'On call');
      $('#hx-handoff').onclick = () => download(`handoff-${row.turn + 1}.txt`, handoff(row), 'text/plain');
    });
  }

  function company() {
    const s = state(), ops = s.ops, office = O.offices[ops.office], next = O.offices[ops.office + 1];
    const clients = HARBOUR.filter(c => H.trust(s, c));
    show('hq', `${toolbar('Company')}<section class="box"><span class="sub">${esc(A.G.company)}</span>
      <h2>${office.name} · ${ops.contracts.length}/${office.slots} retainers</h2>
      ${forecast()}<p>Retainers and costs settle when you hand off a call. Story jobs and time away are free.</p>
      ${next ? `<p>${next.name} fits ${next.slots} clients at $${next.cost} per shift. If cash runs out you return home with your first two retainers.</p>
        <button class="btn" id="hx-upgrade" ${A.G.credits < next.price ? 'disabled' : ''}>Move to ${next.name} · $${next.price}</button>` : ''}
      <p>${A.own('staff') ? 'Assign an analyst in On call to identify the policy match for $10 per call.' : 'Hire an analyst in the Shop to help identify policy matches.'}</p>
      <button class="chip" data-go="shop">Open Shop</button>${link('shift','On call')}
      <button class="btn alt" data-works="desk">Service desk · Staff and changes</button>
      <button class="btn alt" data-air="board">City contract · Rival firms</button></section>
      <section class="box"><h2>Service agreements</h2>
      <p>Close one request to earn a client. Stars and correct calls raise fees. At zero standing payments pause until your next correct call. All clients can still call.</p>
      ${clients.map(c => {
        const signed = ops.contracts.includes(c.id);
        return `<button class="hx-entry" data-contract="${c.id}" ${!signed && ops.contracts.length >= office.slots ? 'disabled' : ''}>
          <span>${c.name}<small>Standing ${ops.standing[c.id] ?? 2}/4 · $${O.fee(s, c)}/shift</small></span><b>${signed ? 'Release' : 'Sign'}</b></button>`;
      }).join('') || '<button class="btn alt" data-hx="mail">Find your first client</button>'}</section>
      <section class="box"><h2>Last 14 shifts</h2>${ops.ledger.map(r =>
        `<p>${O.clock(r.turn)} · ${O.clientById(r.id).short} · ${r.correct ? 'Correct' : 'Reviewed'} <b>${balance(r.fee + r.income - r.expenses)}</b></p>`).join('') || '<p>No handoffs yet.</p>'}
        ${link('files','Open files')}</section>`, 'Company');
    if ($('#hx-upgrade')) $('#hx-upgrade').onclick = () => {
      if (O.upgrade(A.G)) { save(); beep('coin'); company(); }
    };
    app.querySelectorAll('[data-contract]').forEach(b => b.onclick = () => {
      const y = $('main').scrollTop;
      if (!O.toggle(s, O.clientById(b.dataset.contract))) return;
      save();
      company();
      $('main').scrollTop = y;
    });
  }

  function snapshots() {
    const s = state(), call = s.ops.call;
    const files = {};
    if(Highrise.count(A.G.highrise))files['highrise.txt']=HighriseExport.report(A.G.highrise);
    A.G.highrise.runs.forEach((r,i)=>{
      if(!Highrise.available(A.G.highrise,i)||!Highrise.ready(r))return;
      files['review_'+(i+1)+'.py']=HighriseExport.python(i,r);
      files['query_'+(i+1)+'.sql']=Highrise.sql(r);
    });
    if(Underground.active(A.G.under)&&A.G.under.desk.tested){
      files['heat.json']=UnderExport.evidence(A.G.under);
      files['league.py']=UnderExport.python;
    }
    if(Roam.local(A.G.roam).clues===7){
      files['patrol.json']=RoamExport.evidence(A.G.roam);
      files['patrol.py']=RoamExport.python;
    }
    const cityCase=A.G.cross.active||A.G.cross.history[0];
    if(cityCase){
      files['city.json']=CrossExport.evidence(cityCase);
      files['audit_city.py']=CrossExport.python;
    }
    if(A.G.cross.history.length)files['handoffs.txt']=CrossExport.log(A.G.cross);
    files['outage.csv']=NightExport.csv(A.G.night);
    files['recovery.py']=NightExport.python;
    if(Night.read(A.G.night).done)files['nightfall.txt']=NightExport.report(A.G.night);
    for (const r of A.G.cold.runs) if (Cold.verified(r)) {
      files['rail-'+(r.i+1)+'.jsonl']=Cold.packet(r).data;
      files['examine_'+(r.i+1)+'.py']=ColdExport.python(r);
      if (r.filed) files['rail-case-'+(r.i+1)+'.txt']=ColdExport.report(r);
    }
    for (const r of A.G.turnstile.runs) if (r.ran) {
      files['test_booking_'+(r.i+1)+'.py']=TurnstileExport.python(r);
    }
    for (const r of A.G.intel.runs) if (r.pins.length || r.miss) {
      files['link_watch.py']=IntelExport.python();
      files['watch-'+(r.i+1)+'.json']=IntelExport.json(r);
      if(r.signed)files['handoff-'+(r.i+1)+'.txt']=IntelExport.handoff(r);
    }
    for (const r of A.G.cloud.runs) if (r.pinned || r.miss) {
      files['review_flight.py']=CloudExport.python();
      files['flight-'+(r.i+1)+'.json']=CloudExport.json(r);
    }
    if (A.G.station.runs.some(r=>r.audit.length || r.tested)) {
      files['review_station.py']=StationExport.python();
      for (const r of A.G.station.runs) {
        if (r.audit.length || r.tested) files['station-'+(r.i+1)+'.csv']=StationExport.csv(r);
      }
    }
    if (A.G.identity.roster) {
      files['access.json']=IdentityExport.data(A.G.identity);
      files['review_access.py']=IdentityExport.python();
    }
    if (A.G.works.journal.length) {
      files['changes.jsonl'] = Harbour.jsonl(Works.snapshot(A.G.works));
      files['change_review.py'] = WorksExport.python();
    }
    A.G.soc.runs.forEach((run, i) => {
      if (!run.seen) return;
      files[`soc-${i+1}.jsonl`] = SOC.exportLog(A.G.soc,i);
      files[`soc-rule-${i+1}.py`] = SOC.python(run.rule || A.G.soc.deployed);
      if (run.closed) files[`soc-handoff-${i+1}.txt`] = SOC.report(A.G.soc,i);
    });
    if (A.G.air.files.some(file => file.stars)) files['dead-air.txt'] = Forensics.report(A.G.air);
    A.G.air.files.forEach((file, i) => {
      if (!file.collected && !file.stars) return;
      files['timeline.py'] = Forensics.python();
      files[`evidence-${i + 1}.jsonl`] = Forensics.evidence(i);
    });
    if (call) {
      const { client, records } = O.draw(call);
      files['shift.jsonl'] = H.jsonl(records);
      files['policy.txt'] = client.name + '\n' + client.policy + '\n' + client.terms + '\n';
    }
    if (s.ops.ledger.length) {
      files['ledger.jsonl'] = H.jsonl(s.ops.ledger);
      for (const row of s.ops.ledger) {
        if (row.seed && row.answer != null) files[`handoff-${row.turn + 1}.txt`] = handoff(row);
      }
    }
    for (const client of HARBOUR) {
      const rule = s.deployed[client.id];
      if (!rule) continue;
      const name = H.fileName(client);
      files[name + '.py'] = H.script(client, rule);
      files[name + '.jsonl'] = H.jsonl(client.practice);
    }
    if (!Object.keys(files).length) files['welcome.txt'] = 'Deploy a rule in HexCode to see its Python script and sample log here.\n';
    return files;
  }
  function files() {
    const items = snapshots(), call = state().ops.call;
    show('hq', `${toolbar('Files')}<section class="box hx-tools"><h2>~/ · Snapshot</h2>
      <p>Preview or download your deployed scripts and simulated records. Refresh by reopening Files.</p>
      ${call && items[H.fileName(O.clientById(call.id)) + '.py'] ? `<p>Save both files in the same folder and replay the current call with Python 3.</p>
        <pre class="cmd">python ${H.fileName(O.clientById(call.id))}.py shift.jsonl</pre>` : ''}
      ${link('terminal', 'Open Terminal')}${Object.keys(items).map(name =>
        `<details><summary>${name}</summary><button class="chip" data-export="${name}">Download</button><pre class="cmd">${esc(items[name])}</pre></details>`).join('')}</section>`, 'Files');
    app.querySelectorAll('[data-export]').forEach(b => b.onclick = () => {
      const name = b.dataset.export;
      download(name, items[name], name.endsWith('.jsonl') ? 'application/x-ndjson' : 'text/plain');
    });
  }
  function terminal() {
    const net = new Sh.Net(), items = snapshots();
    const host = net.host({ name: 'hexos', ips: ['10.0.0.7'], accounts: { hex: {} },
      files: Object.fromEntries(Object.entries(items).map(([name, text]) => ['/home/hex/' + name, text])) });
    const shell = new Sh.Shell(net, host, 'hex');
    const examples = items['shift.jsonl'] ? ['cat policy.txt', 'wc -l shift.jsonl', 'grep PM- shift.jsonl'] : ['ls', 'cat ' + Object.keys(items)[0]];
    if (items['evidence-1.jsonl']) examples.push('grep B17 evidence-1.jsonl');
    show('hq', `${toolbar('Terminal')}<section class="box hx-tools">
      <p>Practice shell · Local copies reset when you leave. Use Files to download scripts for Python 3.</p>
      <pre class="cmd" id="hx-console" aria-live="polite"></pre>
      <form class="row" id="hx-prompt"><input id="hx-command" aria-label="Shell command" placeholder="ls" maxlength="256" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"><button class="chip">Run</button></form>
      <div class="hx-tokens">${examples.map(e => `<button data-example="${e}">${e}</button>`).join('')}</div>
      <p class="cap">ls lists files. cat prints a file. wc -l counts lines. grep shows matching lines.</p>
      ${link('shift','On call')}${link('files','Files')}<button class="btn alt" data-go="range">Terminal training</button></section>`, 'Terminal');
    const out = $('#hx-console'), input = $('#hx-command');
    function run(command) {
      const prompt = shell.prompt();
      const response = shell.run(command);
      out.textContent = shell.cleared ? '' : (out.textContent + prompt + ' ' + command + '\n' + response + '\n').slice(-16000);
      out.scrollTop = out.scrollHeight;
      input.value = '';
    }
    $('#hx-prompt').onsubmit = event => { event.preventDefault(); run(input.value); input.focus(); };
    app.querySelectorAll('[data-example]').forEach(b => b.onclick = () => run(b.dataset.example));
    run('ls');
  }
  const routes = { shift, company, files, terminal };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-desk]');
    if (b) { beep('tap'); routes[b.dataset.desk](); }
  });
};
