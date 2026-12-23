/* Chapter 4: Response. Letters U to Z. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text');
  const N = (v, n, what) => Eng.need(v, 'number', n, what || 'a number');
  const NAMES = ['mira', 'tomas', 'priya', 'jonah', 'aiko', 'sam', 'leila', 'oskar', 'nadia', 'femi', 'ruth', 'dario'];

  mission({
    id: 'U', name: 'Unusual logins', ch: 3, pay: 500, client: 'Larkspur University',
    story: 'It is 3 am and the university\'s login server is noisy. Thousands of lines of log, two people on shift. Teach the computer to read it.',
    learn: [
      { h: 'Everything leaves a trace', p: 'Systems write down what happens in **logs**: who logged in, from where and when. A **SIEM** collects logs from everywhere so you can search them together. The team watching it is the **SOC**.', art: [['server', 'LOGS'], ['>', ''], ['log', 'SIEM'], ['>', 'ALERT', 'coral'], ['hexbot', 'SOC']] },
      { h: 'Read one line', p: 'Each line here has four parts with spaces between them: the time, the result, the user and the address. `split()` cuts at spaces.', code: 'line = "03:12:09 FAIL mira 203.0.113.9"\nwhen, result, user, ip = line.split()\nprint(ip)' },
      { h: 'Count with a dict', p: 'Use the address as the key and the count as the value. `.get(ip, 0)` means "give me the count so far, or 0 if this address is new".', pre: 'ip = "203.0.113.9"', code: 'fails = {}\nfails[ip] = fails.get(ip, 0) + 1\nfails[ip] = fails.get(ip, 0) + 1\nprint(fails)' },
      { h: 'The line that matters most', p: 'A hundred failures is noise. A hundred failures and then **one success** is a break-in. Good detection looks for the pattern as well as the volume.' },
      { h: 'False alarms cost you', p: 'People mistype passwords. Alert on every failure and your team will learn to ignore alerts. That is **alert fatigue**. Setting the threshold is part of the job.' }
    ],
    task: 'Read `log` from top to bottom.\n1. When an address reaches `limit` failures, `block()` it.\n2. If an address that has already reached the limit then logs in with `"OK"`, that account is stolen: `lock_account()` the user.\nPeople who mistyped once or twice must be left alone.',
    vars: [['log', 'lines like "03:12:09 FAIL mira 203.0.113.9"'], ['limit', 'failures that count as an attack']],
    tools: {
      block: { sig: 'block(ip)', doc: 'Drops all traffic from an address.', fn: (w, ip) => { S(ip, 'block', 'an address'); if (!w.get(ip)) return null; w.go(ip); if (w.d.bad.includes(ip)) { w.d.b[ip] = 1; w.badge(ip, 'lock'); w.set(ip, { dim: true }); w.say(ip, 'BLOCKED', 'mint'); } else { w.badge(ip, 'no'); w.lose(`${ip} is a real person who mistyped a password. They had fewer than ${w.vars.limit} failures.`); } return null; } },
      lock_account: { sig: 'lock_account(user)', doc: 'Freezes an account until the person is contacted.', fn: (w, u) => { S(u, 'lock_account', 'a user name'); if (u === w.d.victim) { w.d.lock = 1; w.say('hub', u + ' LOCKED', 'mint'); w.badge('hub', 'ok'); } else { w.d.wrong++; w.lose(`${u}'s account was not taken over. Look for an OK from an address that had already reached the limit.`); } return null; } }
    },
    setup: w => {
      const us = w.sample(NAMES, 7), limit = w.int(5, 7), ips = w.sample(Array.from({ length: 200 }, (_, i) => i + 10), 8), bad = ['203.0.113.' + ips[0], '203.0.113.' + ips[1]], ok = ips.slice(2).map(n => '198.51.100.' + n), ev = []; const victim = us[0]; let t = 100;
      const add = (at, r, u, ip) => ev.push([at, r, u, ip]); for (let i = 0; i < limit + 3; i++) add(t + i * 23 + w.int(0, 9), 'FAIL', w.pick(us), bad[0]); add(t + (limit + 3) * 23 + 12, 'OK', victim, bad[0]); for (let i = 0; i < limit + 1; i++) add(130 + i * 29 + w.int(0, 9), 'FAIL', w.pick(us), bad[1]);
      ok.forEach((ip, i) => { const u = us[i + 1] || us[1], at = w.int(60, 380); for (let k = 0; k < [0, 1, 2, 3, limit - 1, 1][i]; k++) add(at + k * 11, 'FAIL', u, ip); add(at + 70, 'OK', u, ip); }); add(40, 'OK', victim, ok[0]); ev.sort((a, b) => a[0] - b[0]);
      const tm = s => '03:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); w.vars = { log: ev.map(e => `${tm(e[0])} ${e[1]} ${e[2]} ${e[3]}`), limit }; w.d = { bad, b: {}, lock: 0, victim, wrong: 0 }; const all = w.shuffle(bad.concat(ok));
      w.grid(all.map(ip => ({ id: ip, sprite: 'globe', label: ip.split('.').slice(2).join('.'), info: { ip, failures: ev.filter(e => e[3] === ip && e[1] === 'FAIL').length + ' in this log' } })), 4, { hub: 1 }); w.hub({ sprite: 'server', info: { device: 'Login server' } });
    },
    starter: 'fails = {}\n\nfor line in log:\n    when, result, user, ip = line.split()\n    if result == "FAIL":\n        fails[ip] = fails.get(ip, 0) + 1\n\nfor ip in fails:\n    print(ip, fails[ip])\n',
    hints: ['Right after counting a failure, check: if fails[ip] == limit: block(ip)', 'Add an elif for successes: elif fails.get(ip, 0) >= limit:', 'Use fails.get(ip, 0), not fails[ip], for the success check. Some addresses never failed, so they are not in the dict.'],
    solution: 'fails = {}\nfor line in log:\n    when, result, user, ip = line.split()\n    if result == "FAIL":\n        fails[ip] = fails.get(ip, 0) + 1\n        if fails[ip] == limit:\n            block(ip)\n    elif fails.get(ip, 0) >= limit:\n        lock_account(user)',
    goals: w => [['Block both attacking addresses', w.d.bad.every(ip => w.d.b[ip])], ['Lock the stolen account', !!w.d.lock], ['Leave clumsy typists alone', Object.keys(w.d.b).length > 0]],
    win: 'Two attackers blocked, one stolen account frozen before anything was taken. One innocent professor was a single typo short of the limit.',
    real: { cmd: 'index=auth action=failure | stats count by src_ip | where count >= 5', p: 'That is the same idea in **Splunk**. **fail2ban** does it on a single Linux server. **Sigma** is a shared format for detection rules that converts to most SIEMs.', flip: 'A patient attacker stays under your limit or switches address. Add other signals: a new country, impossible travel, a new device, odd hours. Each is weak alone and strong together.', ref: 'MITRE ATT&CK T1110 Brute Force; NIST SP 800-92 (log management)' },
    quiz: [
      { q: 'Which of these is most urgent?', a: ['500 failures from one address, no success', '12 failures and then a success from the same address', '3 failures and then a success at 9 am from the office'], c: 1, why: 'The attacker is probably in. The 500 failures are noisy, but they are still outside.' },
      { q: 'Your rule raises 300 false alerts a day. What is the biggest danger?', a: ['Disk space', 'The team starts to ignore it', 'It annoys the attacker'], c: 1, why: 'Real alerts get lost in the noise. Tune the rule.' }]
  });

  mission({
    id: 'V', name: 'Virus', ch: 3, pay: 560, client: 'Redgate Hospital',
    story: 'Ransomware is running inside a hospital **right now**. Every action takes time, and every ten minutes it spreads. Order is everything.',
    learn: [
      { h: 'Ransomware', p: 'Malware that locks your files and demands money for the key. Most gangs now steal the data first and threaten to publish it, which is called **double extortion**. Paying does not guarantee you get anything back.', art: [['bug', 'RANSOM', 'coral'], ['>', '', 'coral'], ['file', 'LOCKED', 'coral'], ['file', 'LOCKED', 'coral'], ['server', 'NEXT?']] },
      { h: 'The order of response', p: '**Contain**: stop it spreading.\n**Eradicate**: remove it.\n**Recover**: restore clean data.\n**Learn**: fix how it got in.\nThe instinct is to fix the first machine you see. While you do, the others infect more.' },
      { h: 'Isolate, do not switch off', p: 'Cut the network and leave the power on. Memory holds evidence, and sometimes even the key. Turning the machine off throws that away.' },
      { h: 'Which backup?', p: 'Attackers are often inside for days before they strike, so recent backups may already contain them. Restore the **newest backup made before the break-in**. Keep 3 copies on 2 kinds of storage with 1 offline: the **3-2-1 rule**.' },
      { h: 'Three separate loops', p: 'Finish one step for **every** machine before you start the next. Use one loop per step.', pre: 'sick = ["till-2", "pc-7"]', code: 'for host in sick:\n    print("contain", host)\nfor host in sick:\n    print("then clean", host)' }
    ],
    task: 'Time costs: `isolate` 1 minute, `kill` 5, `restore` 30. Every 10 minutes, each infected machine that is still connected infects another.\n1. Get the infected machines from `alerts()`.\n2. Isolate **all** of them first.\n3. Kill the malware on each.\n4. Restore each from its newest backup that is **older** than `hours_inside`.',
    vars: [['hours_inside', 'how many hours ago the attacker got in']],
    tools: {
      alerts: { sig: 'alerts()', doc: 'Gives back a list of machines encrypting files right now.', fn: w => { const L = w.ents.filter(e => w.d.h[e.id] && w.d.h[e.id].sick).map(e => e.id); L.forEach(h => w.zap(h, 'coral')); return L; } },
      isolate: { sig: 'isolate(host)', doc: 'Cuts a machine off the network. 1 minute.', fn: (w, h) => { S(h, 'isolate', 'a machine name'); const x = w.d.h[h]; if (!x) return null; w.go(h); x.iso = 1; w.badge(h, 'lock'); w.say(h, 'ISOLATED', 'sky'); w.cut('hub', h); w.d.pass(1); return null; } },
      kill: { sig: 'kill(host)', doc: 'Stops and removes the malware. 5 minutes.', fn: (w, h) => { S(h, 'kill', 'a machine name'); const x = w.d.h[h]; if (!x) return null; w.go(h); w.d.pass(5); if (x.sick) { x.sick = 0; x.dead = 1; w.set(h, { sprite: 'server', dim: true }); w.say(h, 'REMOVED', 'mint'); } return null; } },
      backups: { sig: 'backups(host)', doc: 'Gives back that machine\'s backups, newest first. Each has "id" and "age" in hours.', fn: (w, h) => { S(h, 'backups', 'a machine name'); return w.d.h[h] ? w.d.h[h].b.map(b => ({ id: b.id, age: b.age })) : []; } },
      restore: { sig: 'restore(host, backup_id)', doc: 'Rebuilds a machine from a backup. 30 minutes.', fn: (w, h, id) => { S(h, 'restore', 'a machine name and a backup id'); const x = w.d.h[h]; if (!x) return null; const b = x.b.find(q => q.id === id); if (!b) { w.lose(`${h} has no backup called ${Py.repr(Py.fromJS(id))}. Use the "id" from backups(host).`); return null; } w.go(h); w.d.pass(30); if (w.fail) return null; if (x.sick) { w.badge(h, 'bad'); w.lose(`The malware on ${h} was still running. It encrypted the restored files as they arrived.`); return null; } if (b.age <= w.vars.hours_inside) { w.badge(h, 'bad'); w.lose(`That backup of ${h} is ${b.age} hours old. The attacker got in ${w.vars.hours_inside} hours ago, so they are inside the backup too.`); return null; } const best = x.b.find(q => q.age > w.vars.hours_inside); x.back = 1; if (best.id !== id) { w.d.stale++; w.badge(h, 'warn'); } else w.badge(h, 'ok'); w.set(h, { dim: false }); w.say(h, 'BACK UP', 'mint'); return null; } }
    },
    setup: w => {
      const nm = w.shuffle(['ward-1', 'ward-2', 'x-ray', 'pharm', 'lab', 'er', 'admit', 'diet', 'icu', 'theatre']), n = w.int(3, 4), h = {}; const inside = w.pick([20, 40, 60, 90]); w.d = { h, t: 0, lost: 0, stale: 0, start: nm.slice(0, n) };
      nm.forEach((x, i) => { h[x] = { sick: i < n ? 1 : 0, b: [w.int(1, 5), w.int(24, 30), w.int(48, 54), w.int(72, 78), w.int(160, 170)].map((age, k) => ({ id: x + '-b' + (k + 1), age })) }; }); w.vars = { hours_inside: inside }; const order = w.shuffle(nm);
      w.d.pass = m => { for (let i = 0; i < m; i++) { w.d.t++; if (w.d.t % 10 === 0) { const src = order.filter(x => h[x].sick && !h[x].iso); src.forEach(() => { const v = order.find(x => !h[x].sick && !h[x].iso && !h[x].dead && !h[x].back); if (v) { h[v].sick = 1; w.d.lost++; w.set(v, { sprite: 'bug' }); w.badge(v, 'bad'); w.say(v, 'INFECTED', 'coral'); w.shake(); } }); } } };
      w.grid(order.map(x => ({ id: x, sprite: h[x].sick ? 'bug' : 'server', badge: h[x].sick ? 'bad' : null, label: x, info: { machine: x, state: h[x].sick ? 'encrypting files' : 'healthy' } })), 5, { hub: 1, dy: 42 }); w.hub({ info: { device: 'Hospital network' } });
    },
    after: function* (w) { w.d.pass(20); yield { tool: 'time' }; },
    starter: 'sick = alerts()\nprint("infected:", sick)\nprint("attacker inside for", hours_inside, "hours")\n\nfor host in sick:\n    for b in backups(host):\n        print(host, b["id"], b["age"])\n',
    hints: ['First loop: for host in sick: isolate(host). Nothing else in that loop.', 'Second loop: for host in sick: kill(host)', 'Third loop: go through backups(host). The first one with b["age"] > hours_inside is the right one.', 'After restore(host, b["id"]) use break, so you do not restore a second, older backup.'],
    solution: 'sick = alerts()\nfor host in sick:\n    isolate(host)\nfor host in sick:\n    kill(host)\nfor host in sick:\n    for b in backups(host):\n        if b["age"] > hours_inside:\n            restore(host, b["id"])\n            break',
    goals: w => [['Lose no more machines', w.d.lost === 0 && w.d.start.every(x => w.d.h[x].iso), `${w.d.lost} more machine${w.d.lost === 1 ? ' was' : 's were'} infected while you worked. Isolate every sick machine before anything else.`], ['Remove the malware everywhere', Object.keys(w.d.h).every(x => !w.d.h[x].sick)], ['Restore each one from a clean backup', w.d.start.every(x => w.d.h[x].back)], ['Use the newest clean backup', w.d.stale === 0 && w.d.start.some(x => w.d.h[x].back), 'An older backup than necessary was used, so the hospital lost extra days of records.']],
    win: 'Contained in minutes. The wards are back by breakfast with clean data, and nobody paid a ransom.',
    real: { cmd: 'vssadmin delete shadows /all    <- attackers run this. Alert on it.', p: 'Ransomware usually deletes local restore points just before it starts. That command is almost never legitimate, so it makes an excellent alarm. Tools called **EDR** can spot it and isolate the machine by themselves.', flip: 'Practise. Print the plan and the phone numbers, because the computer they are stored on may be locked. Test that backups really restore. Report the attack to the police and, where the law requires it, to the regulator.', ref: 'NIST SP 800-61 (incident response); MITRE ATT&CK T1486, T1490' },
    quiz: [
      { q: 'You see ransomware on one laptop. First move?', a: ['Restore it from backup', 'Disconnect it from the network', 'Restart it'], c: 1, why: 'Contain first. Everything else can wait a minute. Spreading cannot be undone.' },
      { q: 'The attacker was inside for 40 hours. Which backup do you use?', a: ['2 hours old', '26 hours old', '50 hours old'], c: 2, why: 'It is the only one made before they arrived.' }]
  });

  mission({
    id: 'W', name: 'Witness', ch: 3, pay: 580, client: 'Aldergrove Council',
    story: 'The attack is over. The council wants to know what happened and may go to court. The evidence is fading while you read this.',
    learn: [
      { h: 'Digital forensics', p: 'Forensics means working out what happened from the traces left behind, in a way that stands up when someone challenges it. You are a witness for the machine.', art: [['pc', 'SCENE'], ['>', 'COPY'], ['disk', 'EVIDENCE'], ['>', 'HASH'], ['file', 'SEALED']] },
      { h: 'Some evidence melts', p: 'The **order of volatility** says to collect what disappears fastest first:\n1. Network connections and running programs\n2. Memory\n3. Temporary files\n4. The disk\n5. Backups and archives\nCopying a disk takes hours. By then the memory has gone.' },
      { h: 'Chain of custody', p: 'Write down who collected each item, when, and who has held it since. **Hash** it straight away. If the hash still matches a year later, nobody has altered it.', code: 'data = collect("memory")\nrecord("memory", sha256(data))' },
      { h: 'Never touch the original', p: 'Opening a file changes its dates. Investigators copy the disk through a **write blocker**, a device that only allows reading, and work on the copy.' },
      { h: 'Sort by one value', p: 'You need to sort dicts by their `"lasts"` value. A **lambda** is a tiny function with no name, handy for exactly this.', code: 'order = sorted(evidence, key=lambda e: e["lasts"])\nfor e in order:\n    print(e["name"], e["lasts"])' }
    ],
    task: 'Each item in `evidence` has a `"name"`, `"takes"` (minutes to collect) and `"lasts"` (minutes until it is gone). Collect everything in an order that loses nothing. Right after each `collect()`, `record()` the item\'s name and the SHA-256 hash of its data.',
    vars: [['evidence', 'dicts: "name", "takes" and "lasts"']],
    tools: {
      collect: { sig: 'collect(name)', doc: 'Copies one item and gives back its data. Time passes.', fn: (w, n) => { S(n, 'collect', 'the name of an item'); const e = w.d.e[n]; if (!e) return null; w.go(n); if (w.d.t >= e.lasts) { w.set(n, { dim: true }); w.badge(n, 'no'); w.lose(`${n} lasted ${e.lasts} minutes. You got to it after ${w.d.t}. That evidence is gone.`); return null; } w.d.t += e.takes; w.d.got[n] = 1; w.badge(n, 'warn'); w.say(n, w.d.t + ' MIN', 'yellow'); w.set('hub', { label: w.d.t + ' MIN' }); return w.d.data[n]; } },
      sha256: { sig: 'sha256(text)', doc: 'The SHA-256 hash of some data.', fn: (w, t) => { S(t, 'sha256', 'the data to hash'); return Eng.sha256(t); } },
      record: { sig: 'record(name, hash)', doc: 'Writes a line in the custody log.', fn: (w, n, h) => { S(n, 'record', 'a name and a hash'); S(h, 'record', 'a name and a hash'); if (!w.d.got[n]) { w.lose(`You logged ${n} before collecting it. A custody log has to be true.`); return null; } if (h !== Eng.sha256(w.d.data[n])) { w.badge(n, 'no'); w.lose(`The hash you logged for ${n} does not match its data. In court that looks like tampering.`); return null; } w.d.rec[n] = 1; w.badge(n, 'ok'); w.say(n, 'SEALED', 'mint'); return null; } }
    },
    setup: w => {
      const L = [['connections', 'router', 1, w.int(2, 3)], ['programs', 'chip', 1, w.int(4, 5)], ['memory', 'chip', w.int(3, 5), w.int(7, 9)], ['temp', 'file', 4, w.int(25, 40)], ['logs', 'log', 5, w.int(60, 90)], ['disk', 'disk', w.int(90, 180), 5000], ['tapes', 'tape', 60, 90000]].map(x => ({ name: x[0], s: x[1], takes: x[2], lasts: x[3] })); w.d = { e: {}, t: 0, got: {}, rec: {}, data: {} }; L.forEach(e => { w.d.e[e.name] = e; w.d.data[e.name] = `${e.name}:${w.int(1e6, 9e6)}:council-pc-14`; });
      const sh = w.shuffle(L); w.vars = { evidence: sh.map(e => ({ name: e.name, takes: e.takes, lasts: e.lasts })) }; w.grid(sh.map((e, i) => ({ id: e.name, sprite: e.s, label: e.name === 'connections' ? 'network' : e.name, info: { name: e.name, takes: e.takes + ' min', lasts: e.lasts + ' min' } })), 4, { hub: 1, dy: 44 }); w.hub({ sprite: 'pc', label: '0 MIN', info: { machine: 'council-pc-14, still switched on' } }, []);
    },
    starter: 'for item in evidence:\n    print(item["name"], "takes", item["takes"], "lasts", item["lasts"])\n',
    hints: ['Sort first: order = sorted(evidence, key=lambda e: e["lasts"])', 'Loop over the sorted list and keep the data: data = collect(item["name"])', 'Then, still inside the loop: record(item["name"], sha256(data))'],
    solution: 'order = sorted(evidence, key=lambda e: e["lasts"])\nfor item in order:\n    data = collect(item["name"])\n    record(item["name"], sha256(data))',
    goals: w => [['Collect every piece of evidence', w.vars.evidence.every(e => w.d.got[e.name])], ['Record a true hash for each one', w.vars.evidence.every(e => w.d.rec[e.name])]],
    win: 'Seven items, sealed and logged. The network connections vanished moments after you copied them, and they show exactly where the data went.',
    real: { cmd: 'sha256sum memory.raw >> custody-log.txt', p: '**Volatility** digs through memory captures, **Autopsy** through disks and **Wireshark** through network traffic. All three are free, and practice images are easy to find.', flip: 'Decide *before* an incident who may touch what. A helpful person who "had a quick look" can ruin a case. If the matter may reach court or the police, call a specialist early.', ref: 'RFC 3227 (evidence collection); ISO/IEC 27037; NIST SP 800-86' },
    quiz: [
      { q: 'What do you collect first from a running computer?', a: ['The disk', 'Memory and network connections', 'The backup tapes'], c: 1, why: 'They vanish within minutes, or the moment the power goes.' },
      { q: 'Why hash evidence straight away?', a: ['To compress it', 'To show later that it has not changed', 'To hide it'], c: 1, why: 'If the hash matches in court, the data is the same as on the day you took it.' }]
  });

  mission({
    id: 'X', name: 'XOR', ch: 3, pay: 620, client: 'Aldergrove Council',
    story: 'In the memory you saved there are scrambled messages. They are the malware\'s orders, and somewhere inside is the address of its owner.',
    learn: [
      { h: 'Four things people mix up', p: '**Encoding** changes the format so systems can handle it. Base64 is encoding, and anyone can undo it.\n**Encryption** needs a key to undo.\n**Hashing** cannot be undone.\n**Obfuscation** only makes something hard to read. Malware uses it to slip past simple scanners.' },
      { h: 'XOR, the light switch', p: '**XOR** compares two bits and gives 1 if they differ. Its party trick: do it twice with the same key and you are back where you started. So one operation both locks and unlocks. Tap the key bits.', w: 'xor' },
      { h: 'Characters are numbers', p: '`chr(104)` is `"h"` and `ord("h")` is 104. In Python the XOR operator is `^`. So `chr(b ^ key)` unscrambles one byte.', code: 'print(chr(104))\nprint(66 ^ 42)\nprint(chr(66 ^ 42))' },
      { h: 'A small key is no key', p: 'One byte has only 256 possible values. A computer tries them all in an instant. Then you need a way to spot the right answer: malware orders nearly always contain `http`.' },
      { h: 'Indicators of compromise', p: 'The address you find is an **IOC**: a clue others can search for. Block it, then look through old logs to see who else contacted it. When you share it, write `hxxp://evil[.]test` so nobody clicks by accident.' }
    ],
    task: 'Each item in `messages` is a list of numbers, scrambled with a one-byte key. Every message uses a different key. Try all 256 keys, find the one that makes the text contain `"http"`, and `block()` the domain. `domain(text)` picks it out for you.',
    vars: [['messages', 'three lists of numbers']],
    tools: {
      domain: { sig: 'domain(text)', doc: 'Picks the domain out of a web address in the text.', fn: (w, t) => { S(t, 'domain', 'some text'); const m = /https?:\/\/([a-z0-9.-]+)/.exec(t); return m ? m[1] : null; } },
      block: { sig: 'block(domain)', doc: 'Blocks a domain for the whole council.', fn: (w, d) => { S(d, 'block', 'a domain name'); const i = w.d.doms.indexOf(d); if (i < 0) { w.d.wrong++; w.say('hub', 'BLOCKED JUNK', 'coral'); return null; } w.go(i); w.d.b[d] = 1; w.badge(i, 'lock'); w.set(i, { sprite: 'globe' }); w.say(i, d, 'mint'); return null; } }
    },
    setup: w => {
      const ds = w.sample(['cdn7.evil.test', 'sync.nightowl.test', 'img.quiet-fox.test', 'api.rustgate.test', 'news.pale-moth.test'], 3), keys = w.sample(Array.from({ length: 250 }, (_, i) => i + 3), 3), msg = w.shuffle(['get http://@/a', 'send to http://@/up', 'sleep 60 http://@/c']); w.d = { doms: ds, b: {}, wrong: 0 }; w.vars = { messages: msg.map((m, i) => [...m.replace('@', ds[i])].map(c => c.charCodeAt(0) ^ keys[i])) };
      w.grid(w.vars.messages.map((m, i) => ({ id: i, sprite: 'crypt', label: 'MSG ' + (i + 1), info: { bytes: m.slice(0, 12).join(' ') + ' ...' } })), 3, { hub: 1 }); w.hub({ sprite: 'chip', label: 'MEMORY', info: { source: 'council-pc-14' } });
    },
    starter: 'def unscramble(data, key):\n    text = ""\n    for b in data:\n        text += chr(b ^ key)\n    return text\n\n# try one key on the first message\nprint(unscramble(messages[0], 42))\n',
    hints: ['Loop over the messages, and inside that loop over every key: for key in range(256):', 'text = unscramble(message, key)', 'if "http" in text: block(domain(text)) and add print(key, text) to see the orders.'],
    solution: 'def unscramble(data, key):\n    text = ""\n    for b in data:\n        text += chr(b ^ key)\n    return text\n\nfor message in messages:\n    for key in range(256):\n        text = unscramble(message, key)\n        if "http" in text:\n            print(key, text)\n            block(domain(text))\n            break',
    goals: w => [['Decode and block all three domains', w.d.doms.every(d => w.d.b[d])], ['Block nothing by mistake', w.d.wrong === 0]],
    win: 'Three control servers blocked. You shared the addresses, and two other councils found the same malware within the hour.',
    real: { cmd: 'python3 -c "print(bytes(b ^ 0x2a for b in open(\'blob.bin\',\'rb\').read()))"', p: '**CyberChef**, a free tool from GCHQ, tries all one-byte keys for you. **YARA** rules then hunt for the same pattern across thousands of files.', flip: 'Handle real malware only in an isolated virtual machine with no network. Never upload client files to public scanning sites without asking: anything uploaded may become visible to others, including the attacker.', ref: 'MITRE ATT&CK T1027 Obfuscated Files, T1140 Deobfuscate/Decode' },
    quiz: [
      { q: 'A developer says "passwords are safe, we store them in Base64". Your answer?', a: ['Good, that is encryption', 'Base64 is encoding, anyone can undo it', 'Fine if it is done twice'], c: 1, why: 'There is no key. Base64 hides nothing.' },
      { q: 'What is 77 ^ 42 ^ 42?', a: ['0', '42', '77'], c: 2, why: 'XOR with the same key twice brings back the original.' }]
  });

  mission({
    id: 'Y', name: 'Yo-yo', ch: 3, pay: 660, client: 'Silverline Post',
    story: 'Everything looks calm at the parcel company. No alerts, no complaints. You go hunting anyway, because quiet is what a good intruder wants.',
    learn: [
      { h: 'Phoning home', p: 'Malware inside a network needs orders. It contacts its owner\'s **command and control** server, or **C2**, asks "anything for me?" and goes back to sleep. Out and back, like a yo-yo. This is called **beaconing**.', art: [['pc', 'INFECTED', 'coral'], ['>', 'ANY ORDERS?'], ['globe', 'C2', 'coral'], ['<', 'NOT YET', 'coral'], ['pc', '']] },
      { h: 'People are messy, machines are not', p: 'Someone browsing the web clicks in bursts, then goes for coffee. A beacon calls every 60 seconds, all night. The **gaps** between contacts give it away, even when the traffic is encrypted.' },
      { h: 'Jitter', p: 'Clever malware adds a few random seconds to each sleep to look less regular. This is **jitter**. So do not look for identical gaps. Look for gaps that are *nearly* the same.' },
      { h: 'Measure the gaps', p: 'Subtract each time from the next one. `range(1, len(times))` starts at 1 so that `i - 1` always exists.', code: 'times = [0, 60, 121, 180]\ngaps = []\nfor i in range(1, len(times)):\n    gaps.append(times[i] - times[i - 1])\nprint(gaps, max(gaps) - min(gaps))' },
      { h: 'Regular is not always bad', p: 'Clocks sync and software checks for updates on a schedule too. Keep a list of **known good** destinations so that you do not raise the alarm on your own update server.' }
    ],
    task: 'Each item in `traffic` has a `"host"`, a `"dest"` and a list of `"times"` in seconds. Work out the gaps. If the biggest and smallest gap differ by `jitter` or less, and `dest` is not in `known_good`, it is a beacon: `isolate()` the host and `block()` the destination.',
    vars: [['traffic', 'dicts: "host", "dest" and "times"'], ['jitter', 'the biggest difference that still counts as regular'], ['known_good', 'destinations that are allowed to be regular']],
    tools: {
      isolate: { sig: 'isolate(host)', doc: 'Takes a machine off the network.', fn: (w, h) => { S(h, 'isolate', 'a machine name'); if (!w.get(h)) return null; w.go(h); if (w.d.bad.some(t => t.host === h)) { w.d.i[h] = 1; w.badge(h, 'lock'); w.say(h, 'ISOLATED', 'mint'); w.cut('hub', h); } else { w.badge(h, 'no'); w.lose(`${h} was not beaconing. You pulled a working machine off the sorting line.`); } return null; } },
      block: { sig: 'block(dest)', doc: 'Blocks a destination at the edge of the network.', fn: (w, d) => { S(d, 'block', 'a destination'); if (w.d.bad.some(t => t.dest === d)) { w.d.b[d] = 1; w.say('hub', 'BLOCKED', 'mint'); } else if (w.vars.traffic.some(t => t.dest === d)) w.lose(`${d} is a service the client uses.`); return null; } }
    },
    setup: w => {
      const hs = w.shuffle(['scan-1', 'scan-2', 'desk-3', 'desk-4', 'van-app', 'sort-1', 'sort-2', 'kiosk', 'hr-pc', 'cctv']), jit = w.int(4, 6); const reg = p => { const t = [w.int(0, 50)]; for (let i = 0; i < 11; i++) t.push(t[i] + p + w.int(0, jit)); return t; }, mess = () => { const t = [w.int(0, 50)]; for (let i = 0; i < 11; i++) t.push(t[i] + (w.rnd() < 0.6 ? w.int(1, 20) : w.int(60, 500))); t[5] = t[4] + 3; for (let i = 6; i < 12; i++) t[i] = t[i - 1] + (i === 8 ? 240 : w.int(5, 90)); return t; };
      const c2 = w.sample(['cdn.pale-moth.test', 'px.rustgate.test', 'a1.nightowl.test'], 3), good = ['time.example', 'updates.example']; const T = hs.map((host, i) => i < 3 ? { host, dest: c2[i], times: reg([60, 45, 300][i]) } : i < 5 ? { host, dest: good[i - 3], times: reg([64, 600][i - 3]) } : { host, dest: ['maps.example', 'mail.example', 'news.example', 'shop.example', 'radio.example'][i - 5], times: mess() });
      const sh = w.shuffle(T); w.d = { bad: T.slice(0, 3), i: {}, b: {} }; w.vars = { traffic: sh, jitter: jit, known_good: good }; w.grid(sh.map(t => ({ id: t.host, sprite: t.host === 'cctv' ? 'camera' : t.host.startsWith('desk') || t.host === 'hr-pc' ? 'pc' : 'laptop', label: t.host, info: { host: t.host, talks_to: t.dest, times: t.times.slice(0, 6).join(', ') + ' ...' } })), 5, { hub: 1, dy: 42 }); w.hub({ sprite: 'globe', info: { device: 'The way out to the internet' } });
    },
    starter: 'for t in traffic:\n    times = t["times"]\n    gaps = []\n    for i in range(1, len(times)):\n        gaps.append(times[i] - times[i - 1])\n    print(t["host"], t["dest"], gaps)\n',
    hints: ['How regular is it? spread = max(gaps) - min(gaps)', 'if spread <= jitter and t["dest"] not in known_good:', 'Inside that if: isolate(t["host"]) and block(t["dest"])'],
    solution: 'for t in traffic:\n    times = t["times"]\n    gaps = []\n    for i in range(1, len(times)):\n        gaps.append(times[i] - times[i - 1])\n    spread = max(gaps) - min(gaps)\n    if spread <= jitter and t["dest"] not in known_good:\n        isolate(t["host"])\n        block(t["dest"])',
    goals: w => [['Isolate every beaconing machine', w.d.bad.every(t => w.d.i[t.host])], ['Block every C2 server', w.d.bad.every(t => w.d.b[t.dest])], ['Disturb nothing else', Object.keys(w.d.i).length > 0]],
    win: 'Three machines had been phoning home for a week without a single alert. You found them by looking at a clock.',
    real: { cmd: 'zeek -r capture.pcap && cat conn.log | zeek-cut ts id.orig_h id.resp_h', p: '**Zeek** turns raw traffic into tidy logs. **RITA**, also free, scores connections for beaconing the way you just did. Looking for trouble without waiting for an alert is called **threat hunting**.', flip: 'Limit what may leave your network. Most servers need to reach only a few addresses. With outbound traffic denied by default, a beacon fails on its first call and shows up in the logs.', ref: 'MITRE ATT&CK TA0011 Command and Control, T1071, T1029' },
    quiz: [
      { q: 'C2 traffic is encrypted. Can you still find it?', a: ['No, encryption hides everything', 'Yes, timing and destination still show', 'Only with the attacker\'s key'], c: 1, why: 'Encryption hides the content. It does not hide when, where and how much.' },
      { q: 'What is threat hunting?', a: ['Attacking the attackers back', 'Searching for intruders before any alert fires', 'Installing antivirus'], c: 1, why: 'You start from an idea, such as "malware would beacon", and go looking for signs of it.' }]
  });

  mission({
    id: 'Z', name: 'Zero trust', ch: 3, pay: 1000, client: 'Every client you ever had',
    story: 'The last letter. Your clients have joined forces and asked you to design one gate for all of them. Everything you have learned goes into it.',
    learn: [
      { h: 'The castle has no walls', p: 'The old idea was a castle: hard outside, soft inside. Once in, you were trusted. Then came cloud services, home working and phones. You have now seen for yourself what happens after someone gets inside.' },
      { h: 'Never trust, always verify', p: '**Zero trust** gives nobody a free pass for being "on the inside". Every request is checked: who is asking, on what device, for what, and does that make sense right now?', art: [['user', 'WHO?'], ['>', 'DEVICE?'], ['wall', 'DECIDE'], ['>', '', 'mint'], ['vault', '']] },
      { h: 'Your whole alphabet, in one gate', p: '**G**rants: does the role need this?\n**O**nline guessing: was MFA used?\n**N**-days: is the device patched?\n**L**imits: is the account still active?\n**F**irewall: deny by default.\n**T**raversal: being inside earns nothing.' },
      { h: 'Three answers, not two', p: 'A gate can do more than yes and no. If everything is fine except the missing second factor, ask for it. That is a **challenge**, also called step-up authentication. It keeps good people working.' },
      { h: 'Assume breach', p: 'Plan as if an attacker is already inside. Then small permissions, logs, backups and practice stop being extra work. They are what turns a disaster into a bad afternoon.' }
    ],
    task: 'Write `decide(request)`. Return `"allow"`, `"deny"` or `"challenge"`. Check in this order:\n1. The account is not `active`: deny.\n2. `resource` is not in `rights[role]`: deny.\n3. The device is not both `managed` and `patched`: deny.\n4. No `mfa`: challenge.\n5. Otherwise: allow.\nIgnore `network`. Being in the office proves nothing.',
    vars: [['rights', 'dict: role to the resources it may use']],
    tools: {},
    defs: [['decide(request)', 'You write this. request has "user", "active", "role", "resource", "mfa", "network" and "device" (a dict with "managed" and "patched").']],
    setup: w => {
      const rights = { nurse: ['charts', 'rota'], clerk: ['invoices', 'rota'], engineer: ['servers', 'logs'], director: ['reports', 'rota'] }, us = w.sample(NAMES, 12), R = (i, o) => { const role = w.pick(Object.keys(rights)); return Object.assign({ user: us[i % 12], active: true, role, resource: w.pick(rights[role]), mfa: true, network: w.pick(['office', 'home']), device: { managed: true, patched: true } }, o); };
      const other = r => w.pick(Object.keys(rights).flatMap(k => rights[k]).filter(x => !rights[r].includes(x))); const L = [[R(0), 'allow'], [R(1, { network: 'home' }), 'allow'], [R(2, { mfa: false }), 'challenge'], [R(3, { active: false }), 'deny'], [R(4, { active: false, mfa: false, network: 'office' }), 'deny'], [R(7, { device: { managed: true, patched: false } }), 'deny'], [R(8, { device: { managed: false, patched: true }, network: 'office' }), 'deny'], [R(9, { mfa: false, device: { managed: false, patched: false } }), 'deny'], [R(10, { mfa: false, network: 'office' }), 'challenge'], [R(11), 'allow']];
      [5, 6].forEach((i, k) => { const r = R(i, { network: 'office', mfa: k === 0 }); r.resource = other(r.role); L.push([r, 'deny']); }); w.vars = { rights }; w.d = { L: w.shuffle(L), n: 0, ok: 0 };
      w.grid(w.d.L.map(([r], i) => ({ id: i, sprite: ['nurse', 'clerk'].includes(r.role) ? 'user' : 'boss', label: r.user, info: r })), 6, { hub: 1, dy: 42 }); w.hub({ sprite: 'vault', label: '', info: { gate: 'runs your decide() function' } }, []); w.bot = { x: 126, y: 14 };
    },
    after: function* (w, call) {
      for (let i = 0; i < w.d.L.length; i++) {
        const [r, want] = w.d.L[i], got = yield* call('decide', [r]); if (w.fail) return; w.go(i); w.d.n++;
        if (got !== want) { w.badge(i, 'no'); const why = !r.active ? 'the account is not active' : !w.vars.rights[r.role].includes(r.resource) ? `a ${r.role} has no right to ${r.resource}` : !r.device.managed || !r.device.patched ? 'the device is not both managed and patched' : !r.mfa ? 'everything is fine except the missing MFA' : 'every check passes'; w.lose(`Request from ${r.user}: you answered ${Py.repr(Py.fromJS(got))}, but it should be "${want}", because ${why}.`); return; }
        w.d.ok++; w.badge(i, { allow: 'ok', deny: 'lock', challenge: 'info' }[want]); w.say(i, want, { allow: 'mint', deny: 'coral', challenge: 'sky' }[want]); yield { tool: 'gate' };
      }
    },
    starter: 'def decide(request):\n    role = request["role"]\n    device = request["device"]\n\n    # 1. active account?\n    # 2. does the role have this right?\n    # 3. healthy device?\n    # 4. second factor?\n\n    return "deny"\n',
    hints: ['Each check is an if with a return under it: if not request["active"]: return "deny"', 'if request["resource"] not in rights[role]: return "deny"', 'if not device["managed"] or not device["patched"]: return "deny"', 'if not request["mfa"]: return "challenge" and the last line becomes return "allow"'],
    solution: 'def decide(request):\n    role = request["role"]\n    device = request["device"]\n    if not request["active"]:\n        return "deny"\n    if request["resource"] not in rights[role]:\n        return "deny"\n    if not device["managed"] or not device["patched"]:\n        return "deny"\n    if not request["mfa"]:\n        return "challenge"\n    return "allow"',
    goals: w => [['Judge all 12 requests', w.d.n === 12], ['Get every decision right', w.d.ok === 12]],
    win: 'From one ping to a gate that guards everyone. That is A to Z. The company is yours now.',
    real: { cmd: 'Entra ID: Conditional Access   |   Google: BeyondCorp   |   Open source: Open Policy Agent', p: 'Your function is a tiny **policy decision point**. Big companies run the same logic on every request. Google published its version, BeyondCorp, after a serious attack on the company in 2009.', flip: 'Zero trust is a way of working, not a product in a box. Start small: MFA everywhere, a device check, and one important system behind the gate. Then practise on legal labs and keep going: Security+, then hands-on certificates such as BTL1, eJPT or OSCP.', ref: 'NIST SP 800-207 (Zero Trust Architecture); CISA Zero Trust Maturity Model' },
    quiz: [
      { q: 'Under zero trust, what does being on the office network prove?', a: ['You are an employee', 'Nothing by itself', 'Your device is safe'], c: 1, why: 'Attackers get onto office networks too. Location is not identity.' },
      { q: 'What does "assume breach" change?', a: ['You stop trying to keep people out', 'You also plan for detection, limits and recovery', 'You disconnect from the internet'], c: 1, why: 'Prevention still matters. You also prepare for the day it fails.' }]
  });
})();
