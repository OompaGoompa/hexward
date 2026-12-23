/* SOC simulation. Only the visible dashboard advances the event feed.
   A deployment re-evaluates the current log. Signed reports keep their own rule. */
window.SOC = (function () {
  'use strict';
  const { waves, kinds, sites } = SOC_DATA;
  const families = Object.keys(kinds);
  const ranks = [
    [0, 'SOC trainee'], [2, 'Triage analyst'], [5, 'Incident responder'],
    [8, 'Shift lead'], [9, 'SOC commander']
  ];
  const defaults = () => ({ auth: 4, logs: 6, restore: 3, suppress: false, impact: false });
  const newRun = () => ({ seen: 0, tickets: {}, stars: 0, closed: false, rule: null });
  const fresh = () => ({ deployed: defaults(), runs: waves.map(newRun) });
  function ruleFrom(raw) {
    const result = defaults();
    for (const name of families) {
      const n = raw?.[name];
      if (Number.isInteger(n) && n >= 1 && n <= 12) result[name] = n;
    }
    for (const name of ['suppress', 'impact']) {
      if (typeof raw?.[name] === 'boolean') result[name] = raw[name];
    }
    return result;
  }
  const flag = (r, rule) => (rule.impact && r.impact) ||
    (r.failures >= rule[r.kind] && !(rule.suppress && r.planned));
  function explain(row, rule) {
    if (row.impact && rule.impact) return 'Confirmed impact overrides the count and maintenance setting.';
    const limit = rule[row.kind];
    const impact = row.impact ? ' Impact override is off.' : '';
    if (row.failures < limit) return `The count of ${row.failures} is below the detector limit of ${limit}.` + impact;
    if (row.planned && rule.suppress) return 'The count reaches the limit but the planned test filter suppresses this alert.' + impact;
    return 'The count reaches the detector limit.' + (row.planned ? ' Planned tests are included.' : '');
  }
  function records(i) {
    const wave = waves[i];
    return wave.events.map((e, n) => ({
      id: `SOC-${i+1}${String(n+1).padStart(2,'0')}`,
      time: `2026-09-12T${String(wave.hour).padStart(2,'0')}:${String(n*5).padStart(2,'0')}:00Z`,
      source: e.site, ref: e.kind, event: e.event, kind: e.kind,
      failures: e.failures, planned: e.planned, impact: e.impact
    }));
  }
  const batches = waves.map((_, i) => records(i));
  function metrics(items, rule) {
    const result = { caught: 0, missed: 0, extra: 0 };
    for (const e of items) {
      if (e.response) result[flag(e, rule) ? 'caught' : 'missed']++;
      else if (flag(e, rule)) result.extra++;
    }
    return result;
  }
  // A separate labelled calibration set tests both sides of each boundary.
  const practice = families.flatMap(kind => {
    const n = kinds[kind].threshold;
    return [[n-1,false,false,false],[n,false,false,true],[n+1,true,false,false],[1,true,true,true]]
      .map(([failures,planned,impact,response]) => ({ kind, failures, planned, impact, response }));
  });
  function career(s) {
    const stars = s.runs.reduce((a,r) => a + r.stars, 0);
    const count = s.runs.filter(r => r.stars).length;
    const level = ranks.filter(([min]) => stars >= min).length - 1;
    return { stars, count, level, title: ranks[level][1], next: ranks[level+1] };
  }
  const unlocked = (s, i) => Number.isInteger(i) && !!waves[i] && (!i || s.runs[i-1].stars > 0);
  const active = (s, i) => unlocked(s, i) && !s.runs[i].closed;
  function log(s, i) {
    const r = s.runs[i];
    return batches[i].slice(0, r.seen).map((row, n) => {
      const ticket = r.tickets[n];
      const review = !!(row.failures || row.impact);
      return { row, n, alert: flag(row, r.rule || s.deployed), review,
        open: review && !ticket?.done, assigned: !!ticket?.assigned, mistake: !!ticket?.mistake };
    });
  }
  function search(rows, query, site, view) {
    const terms = query.toLowerCase().trim().split(/\s+/);
    return rows.filter(item => {
      const { row } = item;
      if (site && row.source !== site) return false;
      if (view === 'open' && !item.open || view === 'alerts' && !item.alert) return false;
      const text = [row.id, row.time, row.source, row.kind, row.event, row.failures, item.alert ? 'alert' : 'quiet',
        row.planned ? 'planned' : 'unscheduled', row.impact ? 'impact' : ''].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
  }
  function ready(s,i) {
    return active(s,i) && s.runs[i].seen === waves[i].events.length && !log(s,i).some(e => e.open);
  }
  function normalize(raw) {
    const s = fresh();
    s.deployed = ruleFrom(raw?.deployed);
    for (const [i,r] of s.runs.entries()) {
      const old = raw?.runs?.[i];
      if (!old || !unlocked(s,i)) break;
      if ([1,2,3].includes(old.stars)) r.stars = old.stars;
      if (Number.isInteger(old.seen)) r.seen = Math.min(waves[i].events.length, Math.max(0, old.seen));
      for (const { n, review } of log(s,i)) {
        const t = old.tickets?.[n];
        if (!review || !t) continue;
        const assigned = t.assigned === true && !!waves[i].events[n].response;
        r.tickets[n] = { assigned, mistake: t.mistake === true, done: t.done === true && (assigned || !waves[i].events[n].response) };
      }
      if (r.stars && old.closed === true && ready(s,i)) {
        r.closed = true;
        r.rule = ruleFrom(old.rule);
      }
    }
    return s;
  }
  function advance(s, i, all = false) {
    if (!active(s,i)) return false;
    const r = s.runs[i], max = waves[i].events.length;
    if (r.seen >= max) return false;
    r.seen = all ? max : r.seen + 1;
    return true;
  }
  function respond(s, i, n, action) {
    if (!active(s,i) || !Number.isInteger(n)) return null;
    const r = s.runs[i], item = log(s,i)[n];
    if (!item?.open) return null;
    const e = waves[i].events[n];
    const t = r.tickets[n] ||= { assigned:false, mistake:false, done:false };
    function wrong(message) {
      t.mistake = true;
      return { ok:false, message };
    }
    if (!t.assigned) {
      if (![...families,'record'].includes(action)) return null;
      if (action === 'record') {
        if (e.response) return wrong(e.impact ? 'A confirmed interruption needs a team even during maintenance.'
          : 'This unplanned count reaches the review threshold. Assign the team responsible for this service.');
        t.done = true;
      } else {
        if (!e.response) return wrong('Check the change ticket, count and impact. This event can be documented and monitored.');
        if (e.kind !== action) return wrong(`This team covers ${kinds[action].role.toLowerCase()}. The event concerns ${kinds[e.kind].unit}.`);
        t.assigned = true;
      }
    } else {
      if (![0,1,2].includes(action)) return null;
      if (action !== 0) return wrong(e.response[action][1]);
      t.done = true;
    }
    return { ok:true, done:t.done };
  }
  function close(game,i) {
    const s = game.soc;
    if (!ready(s,i)) return null;
    const before = career(s), r = s.runs[i];
    const m = metrics(waves[i].events,s.deployed);
    const clean = !Object.values(r.tickets).some(t => t.mistake);
    const score = 1 + Number(clean) + Number(!m.missed && !m.extra);
    const pay = (r.stars ? 0 : 120 + i*60) + 30*Math.max(0,score-r.stars);
    r.closed = true;
    r.rule = { ...s.deployed };
    r.stars = Math.max(score,r.stars);
    const bonus = 50*(career(s).level - before.level);
    game.credits += pay + bonus;
    return { score, bonus, pay };
  }
  function replay(s,i) {
    if (!unlocked(s,i) || !s.runs[i].closed) return false;
    s.runs[i] = { ...newRun(), stars:s.runs[i].stars };
    return true;
  }
  function report(s,i) {
    const r = s.runs[i], wave = waves[i];
    if (!r.closed) return '';
    const m = metrics(wave.events,r.rule);
    const lines = ['HEXWARD · SIMULATED SOC HANDOFF', wave.title, wave.outcome,
      'Rule ' + JSON.stringify(r.rule), `Caught ${m.caught} · Missed ${m.missed} · Extra ${m.extra}`];
    for (const { n, row, alert, review } of log(s,i)) {
      if (!review) continue;
      const e = wave.events[n];
      lines.push('', `${row.time} · ${row.id} · ${row.source} · ${alert ? 'Alert' : 'Quiet'}`, row.event, e.note,
        e.response ? kinds[e.kind].team + ' · ' + e.response[0].join('\n') : 'Documented for monitoring');
    }
    return lines.join('\n') + '\n';
  }
  function python(rule) {
    const r = ruleFrom(rule);
    return `"""Hexward · local SOC summary detector · Python 3.8+
Usage: python soc_rule.py soc.jsonl
Input: one five-minute summary per line. An alert requests human review.
"""
import argparse
import json

LIMITS = {"auth": ${r.auth}, "logs": ${r.logs}, "restore": ${r.restore}}
SUPPRESS_PLANNED = ${r.suppress ? 'True' : 'False'}
PRIORITIZE_IMPACT = ${r.impact ? 'True' : 'False'}


def detect(row):
    if not isinstance(row, dict) or not isinstance(row.get("id"), str) or not row["id"].strip():
        raise ValueError("expected a nonempty text id")
    if not isinstance(row.get("kind"), str) or row["kind"] not in LIMITS:
        raise ValueError("kind must be auth, logs or restore")
    if type(row.get("failures")) is not int or not 0 <= row["failures"] <= 9007199254740991:
        raise ValueError("failures must be a nonnegative safe integer")
    if type(row.get("planned")) is not bool or type(row.get("impact")) is not bool:
        raise ValueError("planned and impact must be booleans")
    threshold = row["failures"] >= LIMITS[row["kind"]]
    alert = (PRIORITIZE_IMPACT and row["impact"]) or (
        threshold and not (SUPPRESS_PLANNED and row["planned"]))
    return {"id": row["id"], "alert": alert}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log")
    args = parser.parse_args()
    try:
        with open(args.log, encoding="utf-8-sig") as source:
            for n, line in enumerate(source, 1):
                if line.strip():
                    try:
                        print(json.dumps(detect(json.loads(line))))
                    except ValueError as error:
                        parser.error(f"line {n}: {error}")
    except (OSError, UnicodeError) as error:
        parser.error(str(error))
`;
  }
  const exportLog = (s,i) => Harbour.jsonl(log(s,i).map(item => item.row));
  return { sites, kinds, families, waves, practice, defaults, fresh, normalize, flag, explain, metrics, career, unlocked,
    advance, log, search, ready, respond, close, replay, report, python, exportLog };
})();
