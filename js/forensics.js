/* Dead Air uses the same parser for case files and optional local logs.
   Times are intentionally restricted to a documented subset of RFC 3339. */
window.Forensics = (function () {
  'use strict';
  const keys = ['id', 'time', 'source', 'ref', 'event'];
  const rivals = [
    { name: 'Kite Security', specialty: 'Source checks', scores: [2, 1, 2, 2] },
    { name: 'Anchor IR', specialty: 'Clock analysis', scores: [1, 2, 2, 1] }
  ];
  function evidence(index) {
    return Harbour.jsonl(DEAD_AIR[index].rows.map(row =>
      Object.fromEntries(keys.map((k, i) => [k, row[i]]))));
  }

  function instant(value) {
    if (!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/.test(value)
        || value.endsWith('-00:00')) return null;
    const local = value.slice(0, 19);
    const date = Date.parse(local + 'Z');
    if (!Number.isFinite(date) || new Date(date).toISOString().slice(0, 19) !== local) return null;
    const epoch = Date.parse(value);
    return Number.isFinite(epoch) ? new Date(epoch).toISOString().replace('.000Z', 'Z') : null;
  }

  function parse(text) {
    const rows = [], seen = new Set();
    text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, n) => {
      if (!line.trim()) return;
      const fail = reason => { throw new Error(`Line ${n + 1} · ${reason}`); };
      let data;
      try { data = JSON.parse(line); } catch { fail('Expected one JSON object.'); }
      const row = {};
      for (const key of keys) {
        if (typeof data?.[key] !== 'string' || !data[key].trim()) fail(`Missing text field “${key}”.`);
        row[key] = data[key];
      }
      if (seen.has(row.id)) fail('Duplicate event ID.');
      seen.add(row.id);
      row.utc = instant(row.time);
      if (!row.utc) fail('Use a valid date with seconds and a known offset, e.g. 2026-06-18T17:00:00-07:00.');
      rows.push(row);
      if (rows.length > 100) fail('Choose up to 100 records.');
    });
    if (!rows.length) throw new Error('No events found.');
    return rows.sort((a, b) => Date.parse(a.utc) - Date.parse(b.utc));
  }
  function selected(rows, pins) {
    const pair = rows.filter(r => pins.includes(r.id));
    return { pair, seconds: pair.length === 2 ? (Date.parse(pair[1].utc) - Date.parse(pair[0].utc)) / 1000 : null };
  }
  function toggle(pins, id) {
    if (pins.includes(id)) return pins.filter(pin => pin !== id);
    return pins.length < 2 ? [...pins, id] : pins;
  }
  function python() {
    return `"""Hexward timeline · Python 3.8+ · one JSON object per line.
Usage: python timeline.py events.jsonl [--ref B17]
Output includes the five evidence fields and UTC. Equal times keep input order.
"""
import argparse
from datetime import datetime, timezone
import json
import re

FIELDS = ("id", "time", "source", "ref", "event")
STAMP = re.compile(r"20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(Z|[+-]([01][0-9]|2[0-3]):[0-5][0-9])")


def timeline(lines):
    rows = []
    seen = set()
    for number, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            data = json.loads(line)
            if not isinstance(data, dict):
                raise ValueError("expected an object")
            row = {}
            for key in FIELDS:
                value = data.get(key)
                if not isinstance(value, str) or not value.strip():
                    raise ValueError("missing text field " + key)
                row[key] = value
            if row["id"] in seen:
                raise ValueError("duplicate event ID")
            seen.add(row["id"])
            stamp = row["time"]
            if not STAMP.fullmatch(stamp) or stamp.endswith("-00:00"):
                raise ValueError("expected seconds and known UTC offset")
            when = datetime.fromisoformat(stamp.replace("Z", "+00:00"))
            row["utc"] = when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            rows.append(row)
        except ValueError as exc:
            raise ValueError(f"line {number}: {exc}") from exc
    if not rows:
        raise ValueError("no events found")
    return sorted(rows, key=lambda row: row["utc"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log")
    parser.add_argument("--ref", help="exact reference (case sensitive)")
    args = parser.parse_args()
    try:
        with open(args.log, encoding="utf-8-sig") as source:
            events = timeline(source)
        for event in events:
            if args.ref is None or event["ref"] == args.ref:
                print(json.dumps(event))
    except (ValueError, OSError) as error:
        parser.error(str(error))
`;
  }

  const blank = () => ({ stars: 0, advisor: -1, collected: false, pins: [], linked: false, errors: [], closed: false });
  const fresh = () => ({ files: DEAD_AIR.map(blank), awarded: false });
  const matches = (i, pins) => pins.length === 2 && DEAD_AIR[i].pair.every(id => pins.includes(id));
  function standings(state) {
    const player = state.files.reduce((n, file) => n + file.stars, 0);
    const other = rivals.map((r, j) => state.files.reduce((n, file, i) =>
      n + (file.stars ? r.scores[i] + Number(file.advisor === j) : 0), 0));
    const count = state.files.filter(file => file.stars).length;
    return { player, other, count, lead: count === DEAD_AIR.length && player > Math.max(...other) };
  }
  function normalize(saved) {
    const state = fresh();
    for (const [i, file] of state.files.entries()) {
      const old = saved?.files?.[i];
      if (!old || (i && !state.files[i - 1].stars)) break;
      if ([1, 2, 3].includes(old.stars)) file.stars = old.stars;
      if ([0, 1].includes(old.advisor)) file.advisor = old.advisor;
      file.closed = !!file.stars && old.closed === true;
      file.collected = file.closed || old.collected === true;
      if (file.collected && Array.isArray(old.pins)) {
        file.pins = [...new Set(old.pins.filter(id => DEAD_AIR[i].rows.some(r => r[0] === id)))].slice(0, 2);
      }
      if (file.closed) file.pins = [...DEAD_AIR[i].pair];
      file.linked = file.closed || (old.linked === true && matches(i, file.pins));
      if (Array.isArray(old.errors)) file.errors = [...new Set(old.errors.filter(v => ['intake','pair','choices'].includes(v)))];
    }
    state.awarded = standings(state).lead;
    return state;
  }

  function act(game, index, action, value) {
    const state = game.air, file = state.files[index], chapter = DEAD_AIR[index];
    if (!file || (index && !state.files[index - 1].stars)) return null;
    const result = { ok: true, pay: 0, bonus: 0 };
    const miss = (kind, message) => {
      if (!file.errors.includes(kind)) file.errors.push(kind);
      return { ...result, ok: false, message };
    };
    if (file.closed) {
      if (action !== 'replay') return null;
      state.files[index] = { ...blank(), stars: file.stars, advisor: file.advisor };
    } else if (!file.collected) {
      if (action !== 'intake' || ![0, 1, 2].includes(value)) return null;
      if (value !== 0) return miss('intake', chapter.intake[value][1]);
      file.collected = true;
    } else if (!file.linked) {
      if (action === 'pin' && chapter.rows.some(r => r[0] === value)) {
        file.pins = toggle(file.pins, value);
      } else if (action === 'consult' && !file.stars && file.advisor === -1 && [0, 1].includes(value)) {
        file.advisor = value;
      } else if (action === 'link' && file.pins.length === 2) {
        if (!matches(index, file.pins)) {
          const { pair } = selected(parse(evidence(index)), file.pins);
          return miss('pair', pair[0].ref !== pair[1].ref ? 'These references differ. Match the exact identifier across sources.'
            : 'The reference matches. Check which source proves the required action and which event happened first.');
        }
        file.pins = [...chapter.pair];
        file.linked = true;
      } else return null;
    } else {
      if (action !== 'choices' || ![0, 1, 2].includes(value)) return null;
      if (value !== 0) return miss('choices', chapter.choices[value][1]);
      result.rating = 1 + Number(!file.errors.includes('pair')) +
        Number(!file.errors.includes('intake') && !file.errors.includes('choices'));
      const best = Math.max(file.stars, result.rating);
      result.pay = (file.stars ? 0 : 120 - (file.advisor >= 0 ? 30 : 0)) + (best - file.stars) * 30;
      file.stars = best;
      file.closed = true;
      if (!state.awarded && standings(state).lead) {
        result.bonus = 250;
        state.awarded = true;
      }
      game.credits += result.pay + result.bonus;
    }
    return result;
  }

  function report(state) {
    const lines = ['HEXWARD · DEAD AIR · SIMULATED INVESTIGATION', 'All normalized times are UTC. Original timestamps are retained.'];
    state.files.forEach((file, i) => {
      if (!file.stars) return;
      const c = DEAD_AIR[i];
      const { pair, seconds } = selected(parse(evidence(i)), c.pair);
      lines.push('', c.title + ' · ' + c.client, c.intake[0][1], ...pair.map(r => JSON.stringify(r)),
        `Elapsed · ${seconds} s`, c.clue, c.choices[0][0], c.choices[0][1]);
    });
    return lines.join('\n') + '\n';
  }

  return { rivals, evidence, parse, selected, toggle, python, fresh, normalize, standings, act, report };
})();
