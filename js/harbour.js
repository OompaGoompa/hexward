/* The same Python expression drives the practice bench, deployed checks and the offline export. */
(function () {
  'use strict';
  const fields = client => Object.keys(client.practice[0]).filter(key => key !== 'id');
  const signature = client => `def review(${fields(client).join(', ')}):`;
  const fileName = client => `hexward_${client.id}`;
  const maxLength = 240;

  function expression(client, draft) {
    const line = Py.clean(draft).trim();
    if (!line || line.length > maxLength || !/^[a-zA-Z0-9_ ()!=<>]+$/.test(line)) {
      throw new Error('Enter one condition using the listed field names, comparisons and Python logic.');
    }
    const names = fields(client);
    const words = ['and', 'or', 'not', 'True', 'False'];
    const operators = ['(', ')', '<', '>', '<=', '>=', '==', '!='];
    const tokens = Py.tokenize(line);
    for (const [i, token] of tokens.entries()) {
      if (token.t === 'name' && !names.includes(token.v)) throw new Error(`Unknown field “${token.v}”. Try ${names.join(', ')}.`);
      if (token.t === 'kw' && !words.includes(token.v)) throw new Error('Use and, or and not to combine checks.');
      if (token.t === 'op' && !operators.includes(token.v)) throw new Error('Use == to compare values.');
      const before = tokens[i - 1];
      if (token.v === '(' && before && (['name', 'num'].includes(before.t) || [')', 'True', 'False'].includes(before.v))) {
        throw new Error('Use parentheses for grouping. No function calls are needed.');
      }
    }
    // Keep the export portable across the teaching interpreter and Python 3.
    for (const word of line.match(/[a-zA-Z0-9_]+/g) || []) {
      if (!names.includes(word) && !words.includes(word) && !/^(0|[1-9][0-9]{0,8})$/.test(word)) {
        throw new Error('Use a whole number such as 3 or 24.');
      }
    }
    return line;
  }

  function check(client, draft, records = client.practice) {
    if (typeof draft !== 'string') return { pass: false, error: 'Deploy a rule before reviewing the records.' };
    try {
      const line = expression(client, draft);
      const names = fields(client);
      const program = new Py.Interp(`${signature(client)}\n    return ${line}`, { max: 30000 });
      const init = program.run();
      while (!init.next().done) { /* define review before processing the records */ }
      const rows = records.map(record => {
        const args = names.map(name => Py.fromJS(record[name]));
        const call = program.call(program.fn('review'), args, {});
        let next = call.next();
        while (!next.done) next = call.next();
        if (typeof next.value !== 'boolean') throw new Error('Your condition must return True or False for every record.');
        return { record, flagged: next.value, expected: client.expected(record) };
      });
      const missed = rows.filter(row => row.expected && !row.flagged).length;
      const extra = rows.filter(row => !row.expected && row.flagged).length;
      return { line, rows, missed, extra, pass: !missed && !extra };
    } catch (error) {
      return { pass: false, error: error.message };
    }
  }

  function validate(client, row) {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string' || !row.id.trim()) return false;
    return fields(client).every(key => {
      const value = row[key];
      switch (typeof client.practice[0][key]) {
        case 'boolean': return typeof value === 'boolean';
        case 'number': return Number.isSafeInteger(value) && value >= 0;
        case 'string': return typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
      }
    });
  }

  function parseLog(client, data) {
    const lines = data.split(/\r?\n/);
    const rows = [];
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      let row;
      try { row = JSON.parse(lines[i]); } catch { throw new Error(`Line ${i + 1} needs one JSON object.`); }
      if (!validate(client, row)) throw new Error(`Line ${i + 1} must match the sample fields and types. Check the ID and values.`);
      rows.push(row);
      if (rows.length > 100) throw new Error('Choose a sample of up to 100 records.');
    }
    if (!rows.length) throw new Error('This file has no records.');
    return rows;
  }

  const jsonl = rows => rows.map(row => JSON.stringify(row)).join('\n') + '\n';

  function script(client, draft) {
    const tested = check(client, draft);
    if (!tested.pass) throw new Error('Pass the practice checks first.');
    const compare = client.id === 'integrity';
    const names = fields(client);
    const types = names.map(key => ({ boolean: 'bool', number: 'int', string: 'str' })[typeof client.practice[0][key]]);
    return `"""Hexward • ${client.title}
${client.policy}
Run with no arguments for the practice set, or supply a JSON Lines file.
"""
import argparse
${compare ? 'import hashlib\n' : ''}import json


${signature(client)}
    return ${tested.line}


SAMPLE = [${client.practice.map(row => '\n    ' + Py.repr(Py.fromJS(row)) + ',').join('')}
]
FIELDS = {${names.map((name, i) => `"${name}": ${types[i]}`).join(', ')}}
${compare ? `

def digest(path):
    with open(path, "rb") as source:
        checksum = hashlib.sha256()
        for chunk in iter(lambda: source.read(65536), b""):
            checksum.update(chunk)
        return checksum.hexdigest()
` : ''}

def inspect(row, number):
    if not isinstance(row, dict) or not isinstance(row.get("id"), str) or not row["id"].strip():
        raise ValueError(f"Record {number} needs a nonempty text id")
    for name, kind in FIELDS.items():
        value = row.get(name)
        valid = type(value) is kind
        if valid and kind is int:
            valid = 0 <= value <= 9007199254740991
        if valid and kind is str:
            valid = len(value) == 64 and all(c in "0123456789abcdef" for c in value)
        if not valid:
            raise ValueError(f"Record {number} has a missing or invalid {name}")
    result = review(**{name: row[name] for name in FIELDS})
    if type(result) is not bool:
        raise ValueError(f"Record {number} needs a boolean decision")
    print(json.dumps({"id": row["id"], "review": result}))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log", nargs="?", help="UTF-8 JSON Lines file")
${compare ? `    parser.add_argument("--compare", nargs=2, metavar=("TRUSTED", "CURRENT"),
                        help="Compare two local files against one another")
` : ''}    args = parser.parse_args()
    try:
${compare ? `        if args.compare:
            if args.log:
                parser.error("Choose a log or --compare")
            trusted, current = args.compare
            inspect({"id": current, "expected": digest(trusted), "observed": digest(current)}, 1)
            return
` : ''}        if args.log:
            seen = False
            with open(args.log, encoding="utf-8-sig") as source:
                for number, line in enumerate(source, 1):
                    if line.strip():
                        inspect(json.loads(line), number)
                        seen = True
            if not seen:
                parser.error("No records found")
        else:
            for number, row in enumerate(SAMPLE, 1):
                inspect(row, number)
    except (OSError, ValueError, TypeError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
`;
  }

  const key = (client, index) => client.id + '-' + index;
  const fresh = () => ({ drafts: {}, deployed: {}, cases: {}, news: [], ops: Operations.fresh() });
  function normalize(saved) {
    const state = fresh();
    for (const client of HARBOUR) {
      const draft = saved?.drafts?.[client.id];
      if (typeof draft === 'string') state.drafts[client.id] = draft.slice(0, maxLength);
      const active = saved?.deployed?.[client.id];
      if (typeof active === 'string' && active.length <= maxLength && check(client, active).pass) state.deployed[client.id] = active;
      client.shifts.forEach((shift, i) => {
        const id = key(client, i), old = saved?.cases?.[id];
        if (!old) return;
        const stars = [1, 2, 3].includes(old.stars) ? old.stars : 0;
        const asked = shift.questions.map((_, n) => old.asked?.[n] === true);
        const wrong = [1, 2].includes(old.wrong) ? old.wrong : 0;
        state.cases[id] = { stars, asked, wrong };
      });
    }
    const closed = Object.keys(state.cases).filter(id => state.cases[id].stars);
    const order = Array.isArray(saved?.news) ? saved.news.filter(id => closed.includes(id)) : [];
    state.news = [...new Set([...order, ...closed])];
    state.ops = Operations.normalize(saved?.ops, state);
    return state;
  }

  function stars(state, client, i) {
    return state.cases[key(client, i)]?.stars || 0;
  }
  function available(state, client, i, trainer) {
    if (!client.shifts[i]) return false;
    if (trainer || stars(state, client, i)) return true;
    const index = HARBOUR.indexOf(client);
    if (i === 2) return Operations.clients(0).every(c => stars(state, c, 0) && stars(state, c, 1));
    if (i === 1) return !!stars(state, client, 0);
    if (index > 0 && index % 3 === 0) return !!stars(state, HARBOUR[index / 3 - 1], 0);
    return index === 0 || [0, 1].every(n => stars(state, HARBOUR[index - 1], n));
  }
  function trust(state, client) {
    return client.shifts.reduce((sum, _, i) => sum + stars(state, client, i), 0);
  }
  function current(state, client) {
    const i = client.shifts.findIndex((_, index) => !stars(state, client, index));
    return i === -1 ? client.shifts.length - 1 : i;
  }
  function resolve(state, client, index, choice) {
    const job = client.shifts[index], id = key(client, index), entry = state.cases[id];
    if (!job || !entry?.asked.some(Boolean) || !job.choices[choice]) return null;
    const scan = check(client, state.deployed[client.id], job.records);
    if (scan.error) return null;
    if (choice !== 0) {
      entry.wrong = choice;
      return { wrong: true };
    }
    const old = entry.stars;
    const verified = entry.asked.every(Boolean) && !entry.wrong;
    const rating = 1 + Number(scan.pass) + Number(verified);
    entry.stars = Math.max(old, rating);
    if (!old) state.news.unshift(id);
    Operations.dispatch(state);
    const pay = (old ? 0 : 80 + index * 60) + (entry.stars - old) * 20;
    return { pay, rating, verified };
  }
  window.Harbour = { fields, signature, fileName, maxLength, check, parseLog, jsonl, script, key, fresh, normalize,
    stars, available, trust, current, resolve };
})();
