/* SOC dashboard. No background timers after leaving the watch. */
window.SocUI = function (A, helpers) {
  'use strict';
  const { $, app, esc, save, spr, beep } = A;
  const { toolbar, download } = helpers;
  const S = SOC, state = () => A.G.soc;
  const show = (name, body, heading) => A.show(name, body, heading, S.career(state()).title);
  const run = i => state().runs[i];
  const score = n => '★'.repeat(n) + '☆'.repeat(3-n);
  const site = id => S.sites.find(s => s.id === id);
  const focus = () => {
    const next = state().runs.findIndex(r => !r.closed);
    return next < 0 ? S.waves.length-1 : next;
  };
  const button = (page, i, title, alt = true) =>
    `<button class="btn${alt ? ' alt' : ''}" data-soc="${page}" data-wave="${i}">${title}</button>`;
  const title = (i, page) => `${toolbar('SOC · ' + (i+1) + '/3')}
    <div class="seg soc-tabs">${['Watch','Rules','Career'].map((name,n) =>
      `<button data-soc="${['watch','rules','career'][n]}" data-wave="${i}" aria-pressed="${page === n}">${name}</button>`).join('')}</div>`;
  const policy = `<details class="air-guide"><summary>City policy and team guide</summary>
    <p>Each record summarizes five minutes at one service. Check every nonzero count and any impact report, even when your detector stays quiet.</p>
    ${S.families.map(k => `<p><b>${S.kinds[k].team}</b> · ${S.kinds[k].threshold}+ ${S.kinds[k].unit} (${k}).</p>`).join('')}
    <p>Route an unplanned count at or above its limit. Document a matching planned exercise or a smaller count for monitoring. Confirmed service impact always needs a team, even during maintenance.</p>
    <p>These thresholds belong to this fictional city. An alert is a request for review. Always check the evidence before acting.</p>
    <a href="https://www.cisecurity.org/controls/audit-log-management" target="_blank" rel="noopener noreferrer">CIS · Audit log management</a>
    <a href="https://www.cisecurity.org/controls/network-monitoring-and-defense" target="_blank" rel="noopener noreferrer">CIS · Network monitoring</a>
    <a href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener noreferrer">NIST · Incident response</a></details>`;

  function banner() {
    const c = S.career(state()), i = focus();
    return `<button class="hx-launch soc-launch" data-soc="watch" data-wave="${i}">${spr('router')}
      <span><b class="px">Security Operations Centre</b><small>${c.title} · ${c.count}/3 emergencies · ${S.waves[i].title}</small></span><span class="hx-arrow">→</span></button>`;
  }
  function network() {
    return `<div class="soc-net">
      <svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M60 37H150V123H240 M240 37H150 M60 123H150"/>
        <path class="soc-packets" d="M60 37H150V123H240 M240 37H150 M60 123H150"/>
      </svg>
      ${S.sites.map(s => `<button class="soc-node" data-node="${s.id}">${spr(s.icon)}
        <span>${s.label}<small></small></span></button>`).join('')}
      <button class="soc-hub" data-node="" aria-label="All sites">ALL</button>
    </div>`;
  }
  function renderNode(b, log, filter) {
    const id = b.dataset.node;
    b.setAttribute('aria-pressed', String(id === filter));
    if (!id) return;
    const rows = log.filter(t => t.row.source === id);
    const count = rows.filter(t => t.open).length;
    const alerts = rows.filter(t => t.alert && t.open).length;
    b.dataset.state = alerts ? 'alert' : count ? 'review' : rows.length ? 'clear' : '';
    b.querySelector('small').textContent = count ? `${count} open` : rows.length ? 'Checked' : 'Waiting';
  }
  function trace(i, id) {
    if (!id) return '';
    const samples = S.waves[i].latency[S.sites.indexOf(site(id))].slice(0,run(i).seen);
    return `<h2>${site(id).name} · Relay</h2>
      <div class="soc-trace" role="img" aria-label="Round-trip milliseconds, oldest first · ${samples.join(', ')}">
        ${samples.map(ms => `<i style="height:${ms/2.5}%" title="${ms} ms"></i>`).join('')}
      </div><p>Now ${samples[samples.length-1]} ms · Peak ${Math.max(...samples)} ms</p>
      <p class="cap">Simulated round trip to the collector every five minutes. A fast reply can still coincide with missing records. Check delivery separately.</p>`;
  }
  function feedCard(item) {
    const { row, alert, n, review, open, assigned } = item;
    const status = !review ? 'Routine' : !open ? 'Closed' : assigned ? 'Assigned' : 'Review';
    return `<button class="soc-row" data-event="${n}" data-open="${open}">
      <span>${row.time.slice(11,16)} · ${site(row.source).label} · ${row.id}</span>
      <b class="${alert ? 'soc-alert' : ''}">${alert ? 'Alert' : 'Quiet'}</b>
      <strong>${row.event}</strong><small>${row.kind} ×${row.failures} · ${row.planned ? 'Planned' : 'Unscheduled'}${row.impact ? ' · Impact' : ''} · ${status}</small>
    </button>`;
  }
  function watch(i, filters = {}) {
    const r = run(i), wave = S.waves[i];
    if (r.closed) return debrief(i);
    const initial = r.seen === 0;
    if (initial) { S.advance(state(),i); save(); }
    let live = initial, node = filters.node || '', view = filters.view || 'all';
    show('hq', `${title(i,0)}
      <section class="soc-screen">
        <div class="soc-top"><h2>${wave.title}</h2><span id="soc-status"></span></div>
        ${network()}
        <div class="soc-stats" id="soc-stats" role="status"></div>
        <div id="soc-link"></div>
        <div class="soc-control">
          <button id="soc-play"></button><button id="soc-step">Step</button><button id="soc-skip">Show all</button>
        </div>
      </section>
      <section class="box soc-brief"><p>${wave.brief}</p>
        <p class="cap">Simulated feed · Five minutes per record. Tap a site to filter. Review every open event, including quiet ones.</p>
        ${policy}</section>
      <div id="soc-finish"></div>
      <section class="soc-log"><h2 id="soc-log-label">Security log</h2>
        <input type="search" id="soc-search" class="hx-switch" placeholder="Search logs, e.g. ferry auth" maxlength="100" aria-label="Search security log" autocomplete="off">
        <div class="seg">${['all','open','alerts'].map(k => `<button data-view="${k}">${k}</button>`).join('')}</div>
        <div id="soc-list"></div></section>
      ${button('rules',i,'Tune detector and export')}
      <button class="btn alt" data-iam="case">Access Desk · ${A.G.identity.step===2?'Sign-in alert open':'Identity reviews'}</button>`, 'SOC watch');
    const input = $('#soc-search'), screen = $('.soc-screen'), list = $('#soc-list');
    input.value = filters.query || '';
    function render() {
      const log = S.log(state(),i), full = r.seen === wave.events.length;
      if (full) live = false;
      screen.classList.toggle('running',live);
      $('#soc-status').textContent = full ? 'End of feed' : live ? '● Live' : 'Paused';
      $('#soc-stats').innerHTML = [[`${r.seen}/${wave.events.length}`,'Events'],[log.filter(t=>t.alert).length,'Alerts'],[log.filter(t=>t.open).length,'Open']]
        .map(([n,label]) => `<span><b>${n}</b> ${label}</span>`).join('');
      $('#soc-play').textContent = live ? 'Pause' : 'Resume';
      $('#soc-play').disabled = $('#soc-step').disabled = $('#soc-skip').disabled = full;
      app.querySelectorAll('[data-node]').forEach(b => renderNode(b,log,node));
      $('#soc-link').innerHTML = trace(i,node);
      app.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(view === b.dataset.view)));
      const visible = S.search(log,input.value,node,view);
      $('#soc-log-label').textContent = `${node ? site(node).name : 'All sites'} · ${visible.length} records`;
      list.innerHTML = visible.reverse().map(feedCard).join('') || '<p class="hint">No matches. Clear the search or choose All sites.</p>';
      $('#soc-finish').innerHTML = S.ready(state(),i)
        ? `<section class="box"><h2>All reviews complete</h2><p>Check the detector before signing. This locks the current rule into the shift report.</p>
          ${button('rules',i,'Review detection results')}<button class="btn" id="soc-sign">Sign handoff</button></section>`
        : full ? '<button class="btn alt" id="soc-open">Show all open reviews</button>' : '';
      if ($('#soc-open')) $('#soc-open').onclick = () => { view = 'open'; node = ''; input.value = ''; render(); };
      if ($('#soc-sign')) $('#soc-sign').onclick = () => {
        const result = S.close(A.G,i);
        if (result) { save(); beep('coin'); debrief(i,result); }
      };
    }
    function step(all) {
      if (S.advance(state(),i,all)) save();
      render();
    }
    $('#soc-play').onclick = () => { live = !live; render(); };
    $('#soc-step').onclick = () => { live = false; step(false); };
    $('#soc-skip').onclick = () => { live = false; step(true); };
    input.oninput = () => { live = false; render(); };
    app.querySelectorAll('[data-node]').forEach(b => b.onclick = () => {
      node = b.dataset.node === node ? '' : b.dataset.node;
      live = false; render();
    });
    app.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
      view = b.dataset.view; live = false; render();
    });
    list.onclick = e => {
      const b = e.target.closest('[data-event]');
      if (b) inspect(i, Number(b.dataset.event), { node, view, query: input.value });
    };
    render();
    if (filters.returned) {
      const target = S.ready(state(),i) ? $('#soc-finish') : $('.soc-log');
      target.scrollIntoView({ block:'start' });
    }
    const timer = setInterval(() => {
      if (live && screen.isConnected && !document.hidden) step(false);
    }, 2500);
    A.leave(() => clearInterval(timer));
  }

  function inspect(i,n,filters,warning) {
    const item = S.log(state(),i)[n], e = S.waves[i].events[n];
    const { row, alert, assigned, open, review } = item;
    const k = S.kinds[row.kind];
    const options = new Eng.World(102 + i*19 + n).shuffle([0,1,2]);
    const team = S.families.map(name => `<button class="hx-entry" data-route-team="${name}">
      <span>${S.kinds[name].team}<small>${S.kinds[name].role}</small></span><b>→</b></button>`).join('');
    show('hq', `${title(i,0)}
      <section class="box hx-message"><span class="sub">${site(row.source).name} · ${row.id}</span>
        <h2>${row.event}</h2><p>${row.time} · ${alert ? 'Detector alert' : 'Detector quiet'}</p>
        <p>${row.failures} ${k.unit} · ${row.planned ? 'Planned activity' : 'Unscheduled'} · ${row.impact ? 'Impact confirmed' : 'No impact report'}</p>
        <p class="cap">City threshold ${k.threshold} · Deployed threshold ${state().deployed[row.kind]}</p>
        <p class="hint">${S.explain(row,state().deployed)}</p>
        ${policy}<details><summary>Raw event</summary><code>${esc(JSON.stringify(row))}</code></details>
      </section>
      <section class="box">
        ${warning ? `<p class="hint no" role="status">${warning}</p>` : ''}
        ${!open ? `<h2>${review ? 'Review complete' : 'Routine record'}</h2>
          <p>${e.note || 'No failures or confirmed impact. Keep this record for context.'}</p>
          ${assigned ? `<p class="hint yes">${e.response[0][1]}</p>` : ''}`
          : assigned ? `<h2>${k.team} team · Field update</h2><p class="hx-bubble">${e.note}</p>
          ${options.map(j=>`<button class="btn alt hx-choice" data-resolution="${j}">${e.response[j][0]}</button>`).join('')}`
          : `<h2>Dispatch a team</h2><p>Route by service and impact. Record routine exceptions for monitoring.</p>${team}
            <button class="btn alt" data-route-team="record">Document and monitor</button>`}
        <button class="btn" id="soc-back">Return to watch</button></section>`, 'Response');
    $('#soc-back').onclick = () => watch(i, { ...filters, returned:true });
    app.querySelectorAll('[data-route-team],[data-resolution]').forEach(b => b.onclick = () => {
      const result = S.respond(state(),i,n,b.dataset.routeTeam ?? Number(b.dataset.resolution));
      if (!result) return;
      save(); beep(result.ok ? 'good' : 'bad');
      inspect(i,n,filters,result.message);
    });
  }

  const totals = m => `<p class="hint">${m.caught} caught · ${m.missed} missed · ${m.extra} extra</p>`;
  function rules(i) {
    const r = run(i);
    const current = r.rule || state().deployed;
    show('hq', `${title(i,1)}
      <section class="box soc-editor"><h2>${r.closed ? 'Signed detector' : 'Detection rules'}</h2>
        <p>${r.closed ? 'This report keeps the rule used at handoff. Replay the watch to change it.' :
          'Set the minimum failure count per five minutes. Test your draft, then deploy it across all open watches. Each deployment rechecks earlier records.'}</p>
        ${policy}
        ${S.families.map(k => `<label>${S.kinds[k].unit}<select class="hx-switch" data-limit="${k}" ${r.closed?'disabled':''}>
          ${Array.from({length:12},(_,j)=>`<option ${current[k]===j+1?'selected':''}>${j+1}</option>`).join('')}</select></label>`).join('')}
        <label><input type="checkbox" id="soc-suppress" ${current.suppress?'checked':''} ${r.closed?'disabled':''}>Suppress planned tests</label>
        <label><input type="checkbox" id="soc-impact" ${current.impact?'checked':''} ${r.closed?'disabled':''}>Always flag confirmed impact</label>
        <div id="soc-results" role="status"></div>
        ${r.closed ? '' : '<button class="btn" id="soc-deploy" disabled>Deploy rules</button>'}
        ${button('watch',i,r.closed ? 'View report' : 'Return to watch')}</section>
      <section class="box hx-tools"><h2>Run the deployed rule</h2>
        <p>Download both files and run this command in their folder using Python 3.8 or newer. Each line returns an ID and an alert decision.</p>
        <pre class="cmd">python soc_rule.py soc.jsonl</pre>
        <button class="btn alt" id="soc-python">Download Python</button>
        <button class="btn alt" id="soc-data" ${r.seen?'':'disabled'}>Download ${r.seen} events</button>
        <details><summary>Try your own five-minute summaries</summary>
        <p>Provide one JSON object per line with a unique text id, kind (auth, logs or restore), nonnegative integer failures and two booleans. These are local training thresholds. Validate them against your own policies.</p>
        <pre class="cmd">{"id":"lab-1","kind":"auth","failures":3,"planned":false,"impact":false}</pre></details></section>`, 'SOC rules');
    const draft = { ...current };
    function preview() {
      app.querySelectorAll('[data-limit]').forEach(el => { draft[el.dataset.limit] = Number(el.value); });
      draft.suppress = $('#soc-suppress').checked;
      draft.impact = $('#soc-impact').checked;
      const same = JSON.stringify(draft) === JSON.stringify(r.rule || state().deployed);
      const practice = S.metrics(S.practice,draft);
      const reviewed = S.log(state(),i).filter(t=>!t.open).map(t=>S.waves[i].events[t.n]);
      $('#soc-results').innerHTML = `<p class="sub">${same ? 'Deployed' : 'Draft · deploy to save'} · 12 practice records</p>
        ${totals(practice)}
        <details><summary>Inspect practice results</summary>${S.practice.map(e=>{
          const match = S.flag(e,draft);
          return `<p class="cap">${e.kind} ×${e.failures} ${e.planned?'planned':''} ${e.impact?'impact':''} · ${match?'Alert':'Quiet'}
            ${match===e.response?'✓':e.response?'· Missed':'· Extra'}</p>`;
        }).join('')}</details>
        <p class="sub">This watch · ${reviewed.length} checked records</p>${totals(S.metrics(reviewed,draft))}`;
      if (!r.closed) {
        $('#soc-deploy').disabled = same;
        $('#soc-python').disabled = !same;
      }
    }
    $('.soc-editor').onchange = preview;
    if (!r.closed) $('#soc-deploy').onclick = () => {
      state().deployed = { ...draft };
      save(); beep('good'); preview();
    };
    $('#soc-python').onclick = () => download('soc_rule.py',S.python(r.rule || state().deployed),'text/plain');
    $('#soc-data').onclick = () => download('soc.jsonl',S.exportLog(state(),i),'application/x-ndjson');
    preview();
  }

  function progress() {
    const c = S.career(state());
    return `<section class="box soc-career"><span class="sub">SOC career · ${c.stars}/9 stars</span><h2>${c.title}</h2>
      <progress value="${c.stars}" max="9" aria-label="Career stars"></progress>
      <p>${c.next ? `${c.next[1]} at ${c.next[0]} stars · $50 per promotion` : 'Top rank reached. All three emergency reports earned full marks.'}</p>
      <p class="cap">One star for closing, one for correct first decisions and one for zero misses and extra alerts at handoff. Replay to improve your best scores.</p></section>`;
  }
  function career(i) {
    show('hq', `${title(i,2)}${progress()}${S.waves.map((w,j) => {
      const r = run(j);
      return `<section class="box"><h2>${j+1} · ${w.title}</h2><p>${w.brief}</p>
        <p class="coin">${score(r.stars)} · $${120+j*60} + $30 per star</p>
        ${S.unlocked(state(),j) ? button('watch',j,r.closed?'Review handoff':r.seen?'Resume watch':'Start watch',false)
          : '<p class="cap">Sign the previous handoff to unlock.</p>'}</section>`;
    }).join('')}`, 'SOC career');
  }
  function debrief(i,result) {
    const wave = S.waves[i], r = run(i);
    const missed = wave.events.map((e,n) => ({ e,n })).filter(({e})=> S.flag(e,r.rule) !== !!e.response);
    show('hq', `${title(i,0)}<section class="box"><h2>${wave.title} · Signed</h2>
      <p class="coin">Best ${score(r.stars)}${result ? ` · ${result.score}/3 this run · +$${result.pay}` : ''}</p>
      ${result?.bonus ? `<p class="hint yes">Promoted to ${S.career(state()).title} · +$${result.bonus}</p>` : ''}
      <p>${wave.outcome}</p>${totals(S.metrics(wave.events,r.rule))}
      ${missed.map(({e,n}) => `<p class="cap">${S.log(state(),i)[n].row.id} · ${e.response?'Missed':'Extra'} · ${e.event}</p>`).join('')}
      ${i+1<S.waves.length ? button('watch',i+1,'Next · '+S.waves[i+1].title,false) : button('career',i,'Career record',false)}
      <button class="btn alt" id="soc-report">Download handoff</button>
      <button class="btn alt" data-iam="case">Access Desk · ${A.G.identity.step===2?'Sign-in alert open':'Identity reviews'}</button>
      <button class="btn alt" id="soc-replay">Replay · keep best stars</button></section>${progress()}`, 'SOC handoff');
    $('#soc-report').onclick = () => download(`soc-handoff-${i+1}.txt`,S.report(state(),i),'text/plain');
    $('#soc-replay').onclick = () => {
      if (S.replay(state(),i)) { save(); watch(i); }
    };
  }
  app.addEventListener('click',e => {
    const b = e.target.closest('[data-soc]');
    if (!b || b.disabled) return;
    const i = Number(b.dataset.wave);
    if (!S.unlocked(state(),i)) return;
    beep('tap');
    ({watch, rules, career})[b.dataset.soc](i);
  });
  function training() {
    const c = S.career(state());
    return state().runs.some(r=>r.seen) ? [`SOC · ${c.title} · ${c.count}/3 emergencies · ${c.stars}/9 stars`] : [];
  }
  return { banner, training };
};
