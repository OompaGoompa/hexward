/* The Incident Files board, workbench and detection tuning exercise. */
window.IncidentUI = function (A) {
  'use strict';
  const { $, app, esc, spr, sprites, show, beep, save } = A;
  const progress = () => A.G.incidents;
  const solved = id => !!progress().files[id];
  const first = INCIDENTS[0].id;
  const allowed = (file, i) => A.G.all || solved(file.id) || !!progress().active[file.id]
    || (i === 0 ? !!A.G.labs.R2?.a : solved(INCIDENTS[i - 1].id));
  const canTune = () => A.G.all || solved(first) || !!progress().tuning;
  const link = ([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const score = best => `<span class="stars incident-stars" aria-label="${best} of 3 stars">${'★'.repeat(best)}<span>${'☆'.repeat(3 - best)}</span></span>`;
  const stamp = (file, minutes) => {
    const t = file.start + minutes;
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  };
  const byTime = (a, b) => a.time - b.time;
  const coverage = (rule, rows = DETECTION.validation) => Incident.evaluate(rule, rows);
  let run = null;

  function card() {
    const count = INCIDENTS.filter(file => solved(file.id)).length;
    const active = INCIDENTS.some(file => progress().active[file.id] && !solved(file.id));
    return `<section class="box"><div class="row incident-card">${spr('log')}<div class="grow">
      <h2>Incident Files</h2><p class="cap">${count ? `${count} of ${INCIDENTS.length} cases closed at Fernhill Dental.` : active
        ? 'Fernhill Dental is waiting for your response.' : 'Investigate alerts, make the call, and verify recovery.'}</p>
      </div></div><button type="button" class="btn alt" data-go="incidents">${active ? 'Return to Incident Files' : 'Open Incident Files'}</button></section>`;
  }

  function board() {
    run = null;
    show('incidents', `<section class="box incident-card">${spr('log')}<div><h2>Fernhill Dental</h2>
      <p>Work each case from the first alert to the shift handoff. Gather evidence, choose a response, and verify that the client can get back to work.</p></div></section>
      <div class="incident-file-list">${INCIDENTS.map((file, i) => {
        const open = allowed(file, i), best = progress().files[file.id]?.best || 0;
        const label = best ? 'Review or replay' : progress().active[file.id] ? 'Resume case' : 'Open case';
        return `<section class="box"><div class="row incident-card">${spr(open ? file.sprite : 'lock')}<div class="grow">
          <p class="sub">${esc(file.topic)}</p><h2>${esc(file.name)}</h2></div>${best ? score(best) : ''}</div>
          ${open ? `<button type="button" class="btn" data-case="${file.id}">${label}</button>` : `<p class="cap">${esc(file.opens)}</p>`}</section>`;
      }).join('')}</div>
      <section class="box"><div class="row incident-card">${spr('pc')}<div class="grow"><h2>Detection Workshop</h2>
      <p class="cap">Tune a sign-in rule and test it on a different shift.</p></div></div>
      ${canTune() ? '<button type="button" class="btn alt" data-go="detection">Tune a rule</button>' : '<p class="cap">Opens when you finish your first case.</p>'}</section>`, 'Incident Files');
  }

  function open(id) {
    const i = INCIDENTS.findIndex(file => file.id === id), file = INCIDENTS[i];
    if (!file || !allowed(file, i)) return;
    run = Incident.restore(id, progress().active[id]);
    if (!run) return start(file, 0);
    workbench();
  }

  function start(file, variant) {
    const i = INCIDENTS.indexOf(file);
    const returning = i > 0 && !!progress().files[INCIDENTS[i - 1].id]?.handoff;
    run = Incident.start(file.id, variant, returning, !!A.own('staff'));
    progress().active[file.id] = Incident.snapshot(run);
    save();
    workbench();
  }

  function map() {
    const { scene, stage, service, warned } = run;
    const asset = stage === 'complete' ? 'Verified' : stage === 'recover' ? 'Contained' : warned ? 'New activity' : 'Investigating';
    const status = { online: 'Available', disrupted: 'Disrupted', offline: 'Offline' }[service];
    return `<div class="incident-map" aria-label="Client systems">
      <div class="incident-node">${spr(scene.assetSprite)}<b>${esc(scene.asset)}</b>
        <span class="${stage === 'investigate' ? 'incident-warn' : 'incident-ok'}">${asset}</span></div>
      <div class="incident-link" data-state="${service}" aria-hidden="true"></div>
      <div class="incident-node">${spr(scene.serviceSprite)}<b>${esc(scene.service)}</b>
        <span class="${service === 'online' ? 'incident-ok' : 'incident-warn'}">${status}</span></div>
    </div>`;
  }

  function investigation() {
    const { file, scene, stage, analyst, assigned, pending, evidence, pins, read, used, trace } = run;
    const last = trace.at(-1), investigating = stage === 'investigate';
    const status = last ? last.note : 'Read a source, then pin the records that support your decision.';
    const phase = investigating ? 'Choose a response' : 'Verify recovery';
    return `<section class="box incident-brief"><div class="row incident-card">${spr(file.sprite)}<div class="grow">
        <p class="sub">${esc(file.client)} · ${esc(file.topic)}</p><h2 id="case-title" tabindex="-1">${esc(file.name)}</h2></div></div>
        <p>${esc(scene.brief)}</p>${map()}
        ${run.warned && investigating ? '<p class="hint no">New activity is on the timeline. Reassess the scope before you act.</p>' : ''}
        <p id="case-status" class="hint" tabindex="-1" role="status">${esc(status)}</p>
      </section>
      <div class="incident-workspace">
        <section class="box">
          <h2 id="case-evidence" tabindex="-1">Evidence timeline <span class="cap">· ${pins.size} pinned</span></h2>
          <p class="cap">Pin the records that explain your decision. Pinning takes no time.</p>
          <ol class="incident-timeline">${[...evidence].sort(byTime).map(e => `<li>
            <time>${stamp(file, e.time)}</time><div><b>${esc(e.title)}</b><p>${esc(e.detail)}</p></div>
            <button type="button" class="chip incident-pin" data-case-act="pin" data-case-id="${e.id}" aria-pressed="${pins.has(e.id)}"
              aria-label="Pin ${esc(e.title)}">${pins.has(e.id) ? 'Pinned' : 'Pin'}</button>
          </li>`).join('')}</ol>
        </section>
        <div class="incident-file-list">
          <section class="box"><h2 id="case-sources" tabindex="-1">Check a source</h2>
            ${scene.sources.map(s => `<div class="incident-source">
              <div><b>${esc(s.label)}</b><span class="cap">${read.has(s.id) ? ' · On the timeline' : pending?.source === s ? ' · Analyst working' : ` · ${s.minutes} min`}</span></div>
              ${read.has(s.id) || pending?.source === s ? '' : `<div class="row">
                <button type="button" class="btn alt" data-case-act="read" data-case-id="${s.id}" aria-label="${esc(s.label)}">Check</button>
                ${analyst && !assigned && investigating ? `<button type="button" class="btn alt" data-case-act="assign" data-case-id="${s.id}" aria-label="Assign analyst to ${esc(s.label)}">Assign analyst</button>` : ''}
              </div>`}
            </div>`).join('')}
            ${pending ? `<p class="cap" id="case-analyst" tabindex="-1">Analyst report due at ${stamp(file, pending.due)}. You can keep working.</p>
              <button type="button" class="btn alt" data-case-act="wait" data-case-id="">Wait for the analyst</button>` : ''}
          </section>
          <section class="box"><h2 id="case-response" tabindex="-1">${phase}</h2>
            ${(investigating ? scene.responses : scene.verify).map(a => `<button type="button" class="btn alt incident-decision" data-case-act="${investigating ? 'respond' : 'verify'}" data-case-id="${a.id}"${used.has(a.id) ? ' disabled' : ''}>
              <span>${esc(a.label)}</span><small>${used.has(a.id) ? 'Tried' : `${a.minutes} min`}</small></button>`).join('')}
          </section>
        </div>
      </div>`;
  }

  function debrief(paid) {
    const { file, scene, trace, evidence, pins, minute, impact, recovery, action, warned } = run;
    const report = Incident.result(run), chosen = evidence.filter(e => pins.has(e.id)).sort(byTime);
    const next = INCIDENTS[INCIDENTS.indexOf(file) + 1];
    return `<section class="box incident-brief"><div class="row incident-card">${spr(file.sprite)}<div class="grow">
      <p class="sub">Case closed · ${esc(file.client)}</p><h2 id="case-title" tabindex="-1">${esc(file.name)}</h2></div>${score(report.stars)}</div>
      <p>${esc(recovery.note)}</p>${map()}
      <ul class="incident-checks">
        <li class="incident-ok">✓ Recovery verified</li>
        <li class="${report.justified ? 'incident-ok' : 'incident-warn'}">${report.justified ? '✓ Targeted response backed by evidence' : '○ A narrower response or stronger evidence would earn a star'}</li>
        <li class="${report.keptOpen ? 'incident-ok' : 'incident-warn'}">${report.keptOpen ? '✓ Activity contained early and service protected' : '○ Follow-on activity or service disruption occurred'}</li>
      </ul>
      <p class="cap">${minute} simulated minutes · ${impact} minutes of additional service disruption${warned ? ' · Follow-on alert received' : ''}</p>
      ${paid ? `<p class="coin">+$${paid}</p>` : ''}
    </section>
    <section class="box"><h2>Shift handoff</h2>
      <p><b>Containment.</b> ${esc(action.note)}</p>
      <p><b>Verification.</b> ${esc(recovery.note)}</p>
      <p><b>Follow-up.</b> ${esc(scene.follow)}</p>
      <h3>Pinned evidence</h3>
      ${chosen.length ? `<ul class="incident-summary">${chosen.map(e => `<li>${stamp(file, e.time)} · ${esc(e.title)}. ${esc(e.detail)}</li>`).join('')}</ul>`
        : '<p class="cap">The handoff has no pinned records. Pin relevant sources on your next run.</p>'}
      <details><summary>Action history</summary><ul class="incident-summary">${trace.map(e => `<li>${stamp(file, e.time)} · ${esc(e.note)}</li>`).join('')}</ul></details>
    </section>
    <section class="box"><h2>What the evidence showed</h2><p>${esc(scene.explanation)}</p>
      <h3>Before the next incident</h3><p>${esc(scene.prevention)}</p>
      <ul class="incident-summary">${scene.links.map(s => `<li>${link(s)}</li>`).join('')}</ul>
    </section>
    <div class="row">
      ${next ? `<button type="button" class="btn" data-case="${next.id}">Open next case</button>`
        : '<button type="button" class="btn" data-go="detection">Open Detection Workshop</button>'}
      <button type="button" class="btn alt" data-case-replay="same">Replay case</button>
      ${file.variants > 1 ? '<button type="button" class="btn alt" data-case-replay="other">Replay with different evidence</button>' : ''}
    </div>`;
  }

  function workbench(previous = null, paid = 0) {
    const done = run.stage === 'complete', y = previous ? $('#case-main').scrollTop : 0;
    A.begin();
    app.innerHTML = `<header class="bar incident-header"><button type="button" class="back" data-go="incidents" aria-label="Back to Incident Files">←</button>
      <div class="grow"><h1>Incident Files</h1><div class="sub">${done ? 'Debrief' : run.stage === 'investigate' ? 'Investigation' : 'Recovery'}</div></div>
      <span class="incident-clock" aria-label="Simulated time ${stamp(run.file, run.minute)}">${stamp(run.file, run.minute)}</span>
      </header>
      ${done ? '' : `<nav class="seg incident-nav" aria-label="Case sections">
        <button type="button" data-case-jump="case-evidence">Timeline</button>
        <button type="button" data-case-jump="case-sources">Sources</button>
        <button type="button" data-case-jump="case-response">${run.stage === 'investigate' ? 'Respond' : 'Recover'}</button>
      </nav>`}
      <main class="scroll" id="case-main">${done ? debrief(paid) : investigation()}</main>`;
    sprites(app);
    if (previous && !done) {
      $('#case-main').scrollTop = y;
      const buttons = [...app.querySelectorAll('[data-case-act]')];
      const source = run.scene.sources.find(s => s.id === previous.caseId);
      const next = previous.caseAct === 'read'
        ? buttons.find(b => b.dataset.caseAct === 'pin' && b.dataset.caseId === source?.events[0].id)
        : previous.caseAct === 'assign' ? $('#case-analyst')
          : buttons.find(b => b.dataset.caseAct === previous.caseAct && b.dataset.caseId === previous.caseId && !b.disabled);
      const focus = next || $('#case-status');
      focus.focus({ preventScroll: true });
      if (previous.caseAct !== 'pin') focus.scrollIntoView({ block: 'nearest' });
    } else $('#case-title').focus({ preventScroll: true });
  }

  function counts(result) {
    return `<dl class="incident-counts">${[['Caught', result.caught], ['Missed', result.missed], ['False alarms', result.falseAlarms]]
      .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  }

  function rows(result) {
    return `<ul class="incident-summary incident-rule-rows">${result.results.map(r => {
      const good = r.bad === r.alert, label = r.bad ? r.alert ? 'Caught' : 'Missed' : r.alert ? 'False alarm' : 'Cleared';
      return `<li><b>${esc(r.who)} · <span class="${good ? 'incident-ok' : 'incident-warn'}">${label}</span></b>
        <div class="cap">${r.signals.map(s => esc(DETECTION.labels[s])).join(' · ')} · Score ${r.score}</div><p>${esc(r.detail)}</p></li>`;
    }).join('')}</ul>`;
  }

  function workshop() {
    if (!canTune()) return board();
    const rule = { ...(progress().tuning || Incident.defaultRule()) };
    let tested = null;
    show('detection', `<section class="box"><h2>Build a sign-in rule</h2>
      <p>A location change, a new device, and repeated denied prompts each add one point. Tune your alert threshold on the labeled examples.</p>
      <form id="incident-rule" class="incident-file-list">
        <label for="rule-minimum">Points needed to raise an alert</label>
        <select id="rule-minimum" class="field">${[1, 2, 3].map(n => `<option value="${n}"${rule.minimum === n ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <label class="incident-option"><input id="rule-vpn" type="checkbox"${rule.vpn ? ' checked' : ''}> Ignore the location point when both the VPN is approved and the device is managed</label>
        <label class="incident-option"><input id="rule-report" type="checkbox"${rule.report ? ' checked' : ''}> Alert on a verified staff denial regardless of score</label>
        <button type="submit" class="btn">Test on the next shift</button>
      </form></section>
      <section class="box"><h2>Practice shift</h2><div id="rule-practice"></div></section>
      <section class="box"><h2>Next shift</h2><div id="rule-validation"><p class="cap">Run the test to reveal the next shift’s logs and results.</p></div><p>${link(DETECTION.link)}</p></section>
      <button type="button" class="btn alt" data-go="incidents">Back to Incident Files</button>`, 'Detection Workshop');
    const preview = () => {
      const r = coverage(rule, DETECTION.practice);
      $('#rule-practice').innerHTML = counts(r) + rows(r);
    };
    const reset = () => {
      tested = null;
      rule.minimum = Number($('#rule-minimum').value);
      rule.vpn = $('#rule-vpn').checked;
      rule.report = $('#rule-report').checked;
      preview();
      $('#rule-validation').innerHTML = '<p class="cap">Run the test to see how the current rule handles the next shift.</p>';
    };
    $('#incident-rule').addEventListener('change', reset);
    $('#incident-rule').addEventListener('submit', e => {
      e.preventDefault();
      tested = coverage(rule);
      $('#rule-validation').innerHTML = `<p id="rule-test-summary" tabindex="-1" role="status">
        ${tested.missed ? 'Review the missed sign-ins before raising the threshold further.' : tested.falseAlarms
          ? 'You caught every confirmed incident. Review what the extra alerts have in common.' : 'This rule caught every confirmed incident in this shift without a false alarm.'}
        </p>${counts(tested)}${rows(tested)}
        <button type="button" class="btn alt" id="save-rule">Save result to training record</button>
        <p class="cap" role="status" id="rule-saved"></p>`;
      $('#rule-test-summary').focus();
      $('#save-rule').onclick = () => {
        if (!tested) return;
        progress().tuning = { ...rule };
        save();
        $('#rule-saved').textContent = 'Result saved.';
        beep('good');
      };
    });
    preview();
  }

  function trainingLines() {
    const lines = INCIDENTS.filter(file => solved(file.id)).map(file => {
      const record = progress().files[file.id];
      return `${file.name}: ${record.best}/3 stars${record.handoff ? ', evidence-backed handoff' : ''}`;
    });
    if (progress().tuning) {
      const r = coverage(progress().tuning);
      lines.push(`Detection Workshop: ${r.caught} caught, ${r.missed} missed, ${r.falseAlarms} false alarms on the next shift`);
    }
    return lines;
  }

  app.addEventListener('click', e => {
    const button = e.target.closest('[data-case],[data-case-act],[data-case-replay],[data-case-jump]');
    if (!button || button.disabled) return;
    const d = button.dataset;
    if (d.case) return open(d.case);
    if (!run) return;
    if (d.caseJump) {
      const heading = document.getElementById(d.caseJump);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
      return;
    }
    if (d.caseReplay && run.stage === 'complete') {
      const variant = d.caseReplay === 'other' ? (run.variant + 1) % run.file.variants : run.variant;
      return start(run.file, variant);
    }
    if (!d.caseAct || !Incident.apply(run, d.caseAct, d.caseId)) return;
    progress().active[run.file.id] = Incident.snapshot(run);
    const pay = run.stage === 'complete' ? Incident.finish(progress(), run) : 0;
    A.G.credits += pay;
    save();
    beep(run.stage === 'complete' ? 'good' : 'tap');
    workbench(d, pay);
  });

  return { board, card, workshop, trainingLines };
};
