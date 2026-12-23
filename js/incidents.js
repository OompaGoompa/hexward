/* Incident simulation and scoring. The UI records decisions as a replayable journal. */
(function () {
  'use strict';
  const definitions = new Map(INCIDENTS.map(file => [file.id, file]));
  const fresh = () => ({ files: {}, active: {}, tuning: null });
  const MAX_JOURNAL = 150; // Each source and decision can be used once. Pins are compacted between them.

  function start(id, variant = 0, returning = false, analyst = false) {
    const file = definitions.get(id);
    if (!file) return null;
    variant = Number.isInteger(variant) && variant >= 0 && variant < file.variants ? variant : 0;
    const scene = file.make(variant, returning);
    const run = {
      file, scene, variant, returning, analyst, journal: [], minute: 0, stage: 'investigate',
      service: 'online', impact: 0, warned: false, pins: new Set(), read: new Set(), used: new Set(),
      evidence: [...scene.initial], pending: null, assigned: false, trace: [],
      supported: false, action: null, recovery: null
    };
    if (returning && scene.returning) reveal(run, scene.returning);
    return run;
  }

  function reveal(run, source) {
    run.read.add(source.id);
    run.evidence.push(...source.events.map(e => e.time === 0 ? { ...e, time: run.minute } : e));
  }

  function warn(run) {
    if (run.warned) return;
    run.warned = true;
    run.evidence.push({ ...run.scene.followup, time: run.minute });
  }

  function advance(run, minutes) {
    const end = run.minute + minutes;
    if (run.service !== 'online') run.impact += minutes;
    if (run.pending && run.pending.due <= end) {
      run.minute = run.pending.due;
      const { source } = run.pending;
      reveal(run, source);
      run.trace.push({ time: run.minute, note: 'Analyst report ready. ' + source.label + '.' });
      run.pending = null;
    }
    run.minute = end;
    if (run.stage === 'investigate' && end >= run.file.limit) warn(run);
  }

  function record(run, kind, id) {
    // Collapse toggles for the same row until the next action. A response still sees the pins as they were at decision time.
    if (kind === 'pin') {
      for (let i = run.journal.length - 1; i >= 0 && run.journal[i][0] === 'pin'; i--) {
        if (run.journal[i][1] === id) {
          run.journal.splice(i, 1);
          return;
        }
      }
    }
    run.journal.push([kind, id]);
  }

  function apply(run, kind, id = '') {
    if (run.stage === 'complete') return false;
    if (kind === 'pin') {
      if (!run.evidence.some(e => e.id === id)) return false;
      if (run.pins.has(id)) run.pins.delete(id);
      else run.pins.add(id);
    } else if (kind === 'read' || kind === 'assign') {
      const source = run.scene.sources.find(s => s.id === id);
      if (!source || run.read.has(id) || run.pending?.source.id === id) return false;
      if (kind === 'assign') {
        if (!run.analyst || run.assigned || run.stage !== 'investigate') return false;
        run.assigned = true;
        run.pending = { source, due: run.minute + source.minutes };
        run.trace.push({ time: run.minute, note: 'Assigned to the analyst. ' + source.label + '.' });
      } else {
        advance(run, source.minutes);
        reveal(run, source);
        run.trace.push({ time: run.minute, note: 'Source checked. ' + source.label + '.' });
      }
    } else if (kind === 'wait') {
      if (!run.pending || id !== '') return false;
      advance(run, run.pending.due - run.minute);
    } else if (kind === 'respond' || kind === 'verify') {
      const investigating = kind === 'respond';
      if (run.stage !== (investigating ? 'investigate' : 'recover') || run.used.has(id)) return false;
      const choice = (investigating ? run.scene.responses : run.scene.verify).find(a => a.id === id);
      if (!choice) return false;
      run.used.add(id);
      advance(run, choice.minutes);
      run.trace.push({ time: run.minute, note: choice.note });
      if (choice.effect === 'verified') {
        run.stage = 'complete';
        run.service = 'online';
        run.recovery = choice;
      } else if (choice.effect === 'wrong') {
        run.service = 'disrupted';
        warn(run);
      } else if (choice.effect === 'dismiss' || choice.effect === 'retry') {
        if (choice.effect === 'dismiss') warn(run);
      } else {
        run.action = choice;
        run.supported = run.scene.support.every(group => group.some(key => run.pins.has(key)));
        run.stage = 'recover';
        if (choice.effect === 'broad') run.service = 'offline';
      }
    } else return false;
    record(run, kind, id);
    return true;
  }

  function snapshot(run) {
    return { variant: run.variant, returning: run.returning, analyst: run.analyst, journal: run.journal.map(entry => [...entry]) };
  }

  function restore(id, saved) {
    if (!saved || !Array.isArray(saved.journal) || saved.journal.length > MAX_JOURNAL) return null;
    const run = start(id, saved.variant, saved.returning === true, saved.analyst === true);
    if (!run) return null;
    for (const entry of saved.journal) {
      if (!Array.isArray(entry) || typeof entry[1] !== 'string' || !apply(run, entry[0], entry[1])) return null;
    }
    return run;
  }

  function result(run) {
    const verified = run.stage === 'complete';
    const justified = run.supported && run.action?.effect !== 'broad';
    const keptOpen = !run.warned && run.impact === 0;
    return { verified, justified, keptOpen, stars: verified ? 1 + Number(justified) + Number(keptOpen) : 0 };
  }

  function finish(progress, run) {
    const report = result(run);
    if (!report.verified) return 0;
    const id = run.file.id, before = progress.files[id];
    const best = Math.max(before?.best || 0, report.stars);
    const pay = (before ? 0 : run.file.pay) + (Math.max(0, best - 1) - Math.max(0, (before?.best || 0) - 1)) * 25;
    progress.files[id] = { best, handoff: !!(before?.handoff || report.justified) };
    return pay;
  }

  const defaultRule = () => ({ minimum: 1, vpn: false, report: false });
  function evaluate(rule, rows) {
    const results = rows.map(row => {
      const signals = new Set(row.signals);
      if (rule.vpn && signals.has('vpn') && signals.has('managed')) signals.delete('location');
      const score = Number(signals.has('location')) + Number(signals.has('device')) + Number(signals.has('prompts'));
      const alert = score >= rule.minimum || (rule.report && signals.has('report'));
      return { ...row, score, alert };
    });
    const caught = results.filter(row => row.bad && row.alert).length;
    const missed = results.filter(row => row.bad && !row.alert).length;
    const falseAlarms = results.filter(row => !row.bad && row.alert).length;
    return { results, caught, missed, falseAlarms };
  }

  function normalize(saved) {
    const progress = fresh();
    INCIDENTS.forEach(file => {
      const record = saved?.files?.[file.id];
      if (Number.isInteger(record?.best) && record.best >= 1 && record.best <= 3) {
        progress.files[file.id] = { best: record.best, handoff: record.handoff === true };
      }
      const run = restore(file.id, saved?.active?.[file.id]);
      if (run) progress.active[file.id] = snapshot(run);
    });
    const rule = saved?.tuning;
    if ([1, 2, 3].includes(rule?.minimum)) {
      progress.tuning = { minimum: rule.minimum, vpn: rule.vpn === true, report: rule.report === true };
    }
    return progress;
  }

  window.Incident = { fresh, start, apply, snapshot, restore, result, finish, defaultRule, evaluate, normalize };
})();
