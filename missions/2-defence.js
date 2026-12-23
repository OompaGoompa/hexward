/* Chapter 2: Defence. Letters F to K. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text');
  const NAMES = ['mira', 'tomas', 'priya', 'jonah', 'aiko', 'sam', 'leila', 'oskar', 'nadia', 'femi', 'ruth', 'dario'];

  mission({
    id: 'F', name: 'Firewall', ch: 1, pay: 180, client: 'Copperline Brewery',
    story: 'The brewery\'s firewall lets everything through, because "it was easier". You are writing its brain from scratch.',
    learn: [
      { h: 'The guard at the gate', p: 'A **firewall** looks at each packet and decides: allow or drop. It reads the label on the packet, such as where it came from, which port it wants and which protocol it uses.', art: [['globe', ''], ['>', 'PACKET'], ['wall', 'RULES?'], ['>', 'ALLOWED', 'mint'], ['server', '']] },
      { h: 'Default deny', p: 'List what you allow and **drop everything else**. The opposite, listing what is bad, fails the first time someone tries something you did not think of. This idea turns up everywhere in security.' },
      { h: 'Order matters', p: 'Rules are read from top to bottom and the first match wins. If "allow web traffic" comes before "block this attacker", the attacker gets in through the web port. Put these in the right order.', w: 'rules' },
      { h: 'Write your own function', p: '`def` creates a function. The game hands it a packet and waits for the answer. `return` sends the answer back and stops the function right there.', code: 'def allow(packet):\n    if packet["port"] == 443:\n        return True\n    return False\n\nprint(allow({"port": 443}))\nprint(allow({"port": 23}))' },
      { h: 'Reading a dict', p: 'A packet is a **dict**: labelled values. Read one with its label in square brackets.', code: 'packet = {\n    "src": "10.0.0.8",\n    "port": 443,\n    "proto": "tcp"\n}\nprint(packet["src"])' }
    ],
    task: 'Write `allow(packet)` so it returns True or False using the client\'s policy:\n1. Anything from an address in `blocklist` is dropped, always.\n2. Web traffic is open to everyone: tcp ports 80 and 443.\n3. SSH (tcp port 22) only from the office, `10.0.0.` addresses.\n4. Everything else is dropped.',
    vars: [['blocklist', 'addresses known to be hostile']],
    tools: {},
    defs: [['allow(packet)', 'You write this. Each packet has "src", "port" and "proto".']],
    setup: w => {
      const pub = () => '198.51.100.' + w.int(2, 250), off = () => '10.0.0.' + w.int(10, 250); const bad = [pub(), '203.0.113.' + w.int(2, 250), '10.0.0.' + w.int(2, 9)]; w.vars = { blocklist: bad };
      const good = () => { let a; do a = pub(); while (bad.includes(a)); return a; };
      const P = [[good(), 443, 'tcp', 1], [good(), 80, 'tcp', 1], [off(), 22, 'tcp', 1], [good(), 22, 'tcp', 0], [bad[0], 443, 'tcp', 0], [bad[2], 22, 'tcp', 0], [bad[1], 80, 'tcp', 0], [good(), 3389, 'tcp', 0], ['110.0.0.' + w.int(2, 99), 22, 'tcp', 0], [good(), 443, 'udp', 0], [off(), 445, 'tcp', 0], [off(), 443, 'tcp', 1], [good(), 23, 'tcp', 0], [off(), 22, 'udp', 0]];
      w.d.p = w.shuffle(P); w.d.right = 0; w.d.done = 0;
      w.add({ id: 'net', x: 22, y: 66, sprite: 'globe', label: 'NET' }); w.add({ id: 'fw', x: 100, y: 66, sprite: 'wall', label: 'YOUR RULES', info: { policy: 'whatever you return' } }); w.add({ id: 'srv', x: 176, y: 66, sprite: 'server', label: 'BREWERY' }); w.links.push({ a: 'net', b: 'fw', h: 1 }, { a: 'fw', b: 'srv', h: 1 }); w.bot = { x: 100, y: 36 };
    },
    after: function* (w, call) {
      for (const [src, port, proto, ok] of w.d.p) {
        const r = yield* call('allow', [{ src, port, proto }]); if (w.fail) return;
        w.zap('net', 'yellow'); w.say('fw', `${proto} ${port}`, 'cream'); w.d.done++;
        if (r !== true && r !== false) { w.fail = `allow() gave back ${Py.repr(Py.fromJS(r))} for a packet. It must return True or False every time.`; w.shake(); return; }
        w.say('fw', r ? 'ALLOW' : 'DROP', r ? 'mint' : 'coral'); if (r) w.zap('srv', ok ? 'mint' : 'coral'); yield { tool: 'allow' };
        if (r !== !!ok) { w.badge(ok ? 'fw' : 'srv', 'bad'); w.lose(ok ? `A good packet was dropped: ${proto} port ${port} from ${src}. The policy allows it.` : `A bad packet got through: ${proto} port ${port} from ${src}. Which rule should have stopped it?`); return; }
        w.d.right++;
      } w.badge('fw', 'ok');
    },
    starter: 'def allow(packet):\n    src = packet["src"]\n    port = packet["port"]\n    proto = packet["proto"]\n\n    # rule 1: the blocklist\n    # rule 2: web traffic\n    # rule 3: SSH from the office\n\n    return True  # is this a safe default?\n',
    hints: ['Start with the default. Rule 4 says everything else is dropped, so the last line should return False.', 'Rule 1 goes first: if src in blocklist: return False', 'Rule 2: if proto == "tcp" and port in [80, 443]: return True', 'Rule 3: src.startswith("10.0.0.") is safer than "10.0.0." in src. The address 110.0.0.5 contains that text but is not in the office.'],
    solution: 'def allow(packet):\n    src = packet["src"]\n    port = packet["port"]\n    proto = packet["proto"]\n    if src in blocklist:\n        return False\n    if proto == "tcp" and port in [80, 443]:\n        return True\n    if proto == "tcp" and port == 22:\n        return src.startswith("10.0.0.")\n    return False',
    goals: w => [['Judge all 14 packets', w.d.done === 14], ['Get every one right', w.d.right === 14]],
    win: 'Fourteen packets, fourteen correct calls. One of the hostile ones came from inside the office, which is why the blocklist rule goes first.',
    real: { cmd: 'nft add rule inet filter input tcp dport { 80, 443 } accept', p: 'Linux uses **nftables**. Windows has its own firewall. Cloud providers call the same idea a security group. All of them end in a default policy, and yours should be drop.', flip: 'Real firewalls are **stateful**: they remember which conversations you started and let the replies back in. They also filter traffic going *out*, which is how you catch malware phoning home.', ref: 'NIST SP 800-41 (firewall guidance); CIS Control 4' },
    quiz: [
      { q: 'What should the last rule in a firewall be?', a: ['Allow everything', 'Drop everything', 'Ask the user'], c: 1, why: 'Default deny: anything you did not plan for is refused.' },
      { q: 'A block rule sits below an allow rule that matches the same packet. What happens?', a: ['It is blocked', 'It is allowed', 'Both rules run'], c: 1, why: 'The first match wins, so the block rule is never reached.' }]
  });

  mission({
    id: 'G', name: 'Grants', ch: 1, pay: 190, client: 'Thistle & Finch Law',
    story: 'At this law firm everyone can open everything, including two people who left last year. The partners would like that to stop.',
    learn: [
      { h: 'Who are you? What may you do?', p: '**Authentication** proves who you are, such as with a password. **Authorisation** decides what you may do once you are in. Many breaches happen because the second question was never asked.', art: [['user', 'WHO?'], ['>', 'LOGIN'], ['lock', 'PROVED'], ['>', 'MAY I?'], ['file', 'ALLOWED?']] },
      { h: 'Least privilege', p: 'Give each person exactly what their job needs and nothing more. When an account is stolen, the thief gets only what that account could reach. Small permissions mean small disasters.' },
      { h: 'Roles make it manageable', p: 'Deciding permissions person by person does not scale. With **role-based access control** (RBAC) you decide once per job, then give people a role.' },
      { h: 'Joiners, movers, leavers', p: 'Permissions pile up. People change jobs and keep the old access. People leave and the account stays. Unused accounts are prized by attackers because nobody notices them being used.' },
      { h: 'Loops inside loops', p: 'Each user is a dict, and one of its values is a list. Loop over the users, and inside that, loop over the list.', code: 'for user in users:\n    for perm in user["can"]:\n        print(user["name"], perm)' }
    ],
    task: 'Go through `users`. If someone\'s role is `"left"`, `disable()` the account. For everyone else, `revoke()` each permission that their role does not need. `needs[role]` is the list a role should have.',
    vars: [['users', 'dicts with "name", "role" and "can" (a list)'], ['needs', 'dict: role to the permissions it needs']],
    tools: {
      revoke: { sig: 'revoke(name, perm)', doc: 'Takes one permission away from a person.', fn: (w, n, p) => { S(n, 'revoke', 'a name and a permission'); S(p, 'revoke', 'a name and a permission'); const u = w.d.u[n]; if (!u) return null; w.go(n); if (u.role !== 'left' && w.vars.needs[u.role].includes(p)) { w.badge(n, 'no'); w.lose(`${n} is in the ${u.role} role and needs "${p}" to work.`); return null; } w.d.rev[n + '/' + p] = 1; w.say(n, '-' + p, 'mint'); w.badge(n, 'ok'); return null; } },
      disable: { sig: 'disable(name)', doc: 'Locks an account completely.', fn: (w, n) => { S(n, 'disable', 'a name'); const u = w.d.u[n]; if (!u) return null; w.go(n); if (u.role !== 'left') { w.badge(n, 'no'); w.lose(`${n} still works here.`); return null; } w.d.dis[n] = 1; w.set(n, { dim: true }); w.badge(n, 'lock'); w.say(n, 'DISABLED', 'mint'); return null; } }
    },
    setup: w => {
      const needs = { reception: ['calendar', 'phones'], lawyer: ['calendar', 'cases'], accounts: ['invoices', 'payroll'], it: ['servers', 'backups'] }, all = ['calendar', 'phones', 'cases', 'invoices', 'payroll', 'servers', 'backups', 'admin'], roles = ['reception', 'lawyer', 'lawyer', 'accounts', 'it', 'left', 'left', 'reception', 'lawyer', 'accounts'];
      const users = w.shuffle(w.sample(NAMES, 10).map((name, i) => { const r = roles[i], base = r === 'left' ? w.sample(all, 2) : needs[r], extra = r === 'left' ? [] : w.sample(all.filter(p => !base.includes(p)), w.int(0, 2)); return { name, role: r, can: w.shuffle(base.concat(extra)) }; }));
      w.vars = { users, needs }; w.d.u = {}; w.d.rev = {}; w.d.dis = {}; users.forEach(u => { w.d.u[u.name] = u; }); w.grid(users.map(u => ({ id: u.name, sprite: u.role === 'lawyer' ? 'boss' : 'user', label: u.name, info: { name: u.name, role: u.role, can: u.can } })), 5, { dy: 48 });
    },
    starter: 'for user in users:\n    name = user["name"]\n    role = user["role"]\n    print(name, role, user["can"])\n',
    hints: ['Deal with leavers first: if role == "left": disable(name)', 'Then use else: and put the loop over user["can"] inside it. Leavers are not in needs, so the else matters.', 'Inside the loop: if perm not in needs[role]: revoke(name, perm)'],
    solution: 'for user in users:\n    name = user["name"]\n    role = user["role"]\n    if role == "left":\n        disable(name)\n    else:\n        for perm in user["can"]:\n            if perm not in needs[role]:\n                revoke(name, perm)',
    goals: w => [['Disable accounts of people who left', w.vars.users.filter(u => u.role === 'left').every(u => w.d.dis[u.name])], ['Revoke every extra permission', w.vars.users.filter(u => u.role !== 'left').every(u => u.can.every(p => w.vars.needs[u.role].includes(p) || w.d.rev[u.name + '/' + p]))]],
    win: 'Everyone can still do their job, and nobody can do anyone else\'s. Two ghosts are locked out for good.',
    real: { cmd: 'net user mira /domain', p: 'In a Windows network, access usually lives in **Active Directory** or **Entra ID** groups. Reviewing group membership every few months is one of the cheapest controls there is, and auditors ask for it.', flip: 'An attacker with one stolen login checks what it can reach straight away. Admin rights on an ordinary account are the jackpot.', ref: 'NIST SP 800-53 AC-6 (least privilege); MITRE ATT&CK T1078 Valid Accounts' },
    quiz: [
      { q: 'You log in, then see "you do not have access to this folder". Which check stopped you?', a: ['Authentication', 'Authorisation', 'Encryption'], c: 1, why: 'The system knows who you are. It decided you may not open that folder.' },
      { q: 'Someone moves from accounts to sales. What should happen to their access?', a: ['Add sales access', 'Swap accounts access for sales access', 'Nothing until they ask'], c: 1, why: 'If you only ever add, permissions pile up. Movers need the old access removed.' }]
  });

  const WORDS = ['password', '123456', 'qwerty', 'sunshine', 'dragon', 'letmein', 'football', 'summer2026', 'iloveyou', 'monkey', 'welcome1', 'charlie', 'princess', 'admin123', 'coffee', 'starwars'];
  mission({
    id: 'H', name: 'Hashes', ch: 1, pay: 210, client: 'Bramble Fitness',
    story: 'The gym has asked you, in writing, to test its password database before a criminal does. Anyone with a weak password gets a forced reset.',
    learn: [
      { h: 'Never store the password', p: 'A **hash** turns any text into a fixed-length fingerprint. It only works one way: you cannot run it backwards. Sites store the hash, then hash what you type at login and compare. Try it.', w: 'hash' },
      { h: 'So how do hashes get cracked?', p: 'Nobody reverses them. They **guess**. Hash "password", compare. Hash "123456", compare. A list of common passwords gets through a shocking number of accounts. This is a **dictionary attack**.', art: [['log', 'WORDLIST'], ['>', 'HASH EACH'], ['crypt', 'SAME?'], ['>', 'MATCH', 'coral'], ['user', 'CRACKED', 'coral']] },
      { h: 'Salt', p: 'Two people with the same password get the same hash, so one guess cracks both. A **salt** is random text added before hashing, different for every user and stored next to the hash. Now each account has to be attacked separately.', code: 'print(sha256("" + "coffee"))\nprint(sha256("k9x2" + "coffee"))\n# completely different hashes' },
      { h: 'Slow is good', p: 'SHA-256 is fast. A graphics card can try billions per second, which makes it the **wrong** choice for passwords. Use a slow, memory-hungry function: **Argon2id**, or scrypt or bcrypt. This gym used SHA-256. That is the first thing in your report.' },
      { h: 'Try every pair', p: 'For each account, try each word. That is a loop inside a loop again.', code: 'for acct in accounts:\n    for word in wordlist:\n        print(acct["user"], word)' }
    ],
    task: 'For each account, hash the `salt` followed by each word in `wordlist`. If it equals the stored `hash`, that password is weak: `force_reset()` the user.',
    vars: [['accounts', 'dicts with "user", "salt" and "hash"'], ['wordlist', 'common passwords to try']],
    tools: {
      sha256: { sig: 'sha256(text)', doc: 'The real SHA-256 hash of some text, as 64 hex characters.', fn: (w, t) => { S(t, 'sha256', 'text to hash'); return Eng.sha256(t); } },
      force_reset: { sig: 'force_reset(user)', doc: 'Makes a user choose a new password.', fn: (w, u) => { S(u, 'force_reset', 'a user name'); if (!w.get(u)) return null; w.go(u); if (w.d.weak.includes(u)) { w.d.reset[u] = 1; w.badge(u, 'lock'); w.say(u, 'RESET', 'mint'); } else { w.d.wrong++; w.badge(u, 'no'); w.say(u, 'WAS STRONG', 'coral'); } return null; } }
    },
    setup: w => {
      const us = w.sample(NAMES, 10); w.d.weak = us.slice(0, 5); w.d.reset = {}; w.d.wrong = 0; const words = w.shuffle(WORDS); const same = words[0];
      const ac = us.map((u, i) => { const weak = i < 5, pw = weak ? (i < 2 ? same : words[i]) : 'x!' + w.int(1e8, 9e8) + u, salt = i % 2 || i === 0 ? w.int(4096, 65535).toString(16) : ''; return { user: u, salt, hash: Eng.sha256(salt + pw) }; });
      const sh = w.shuffle(ac); w.vars = { accounts: sh, wordlist: words }; w.grid(sh.map(a => ({ id: a.user, sprite: 'crypt', label: a.user, info: a })), 5, { dy: 48 });
    },
    starter: 'for acct in accounts:\n    print(acct["user"], acct["salt"], acct["hash"][:12])\n\n# try one guess to see how it works\nprint(sha256("password")[:12])\n',
    hints: ['Put a second loop inside the first: for word in wordlist:', 'Make the guess: guess = sha256(acct["salt"] + word)', 'Compare with the stored one: if guess == acct["hash"]: then force_reset(acct["user"])'],
    solution: 'for acct in accounts:\n    for word in wordlist:\n        guess = sha256(acct["salt"] + word)\n        if guess == acct["hash"]:\n            force_reset(acct["user"])',
    goals: w => [['Find every weak password', w.d.weak.every(u => w.d.reset[u])], ['Do not reset strong ones', w.d.wrong === 0]],
    win: 'Five of ten accounts fell to a list of sixteen words. Your report recommends Argon2id, a banned-password list and multi-factor login.',
    real: { cmd: 'hashcat -m 1420 -a 0 hashes.txt wordlist.txt', p: '**Hashcat** and **John the Ripper** do this at enormous speed. Real audits use wordlists with millions of leaked passwords plus rules such as "add a year at the end". Only ever run them on hashes you have written permission to test.', flip: 'In Python, use a maintained library such as `argon2-cffi`: `PasswordHasher().hash(pw)` adds the salt and picks slow settings for you. Never write your own.', ref: 'OWASP Password Storage Cheat Sheet; NIST SP 800-63B; MITRE ATT&CK T1110.002 Password Cracking' },
    quiz: [
      { q: 'What does a salt do?', a: ['Encrypts the password', 'Makes equal passwords give different hashes', 'Makes the hash shorter'], c: 1, why: 'Because every account has its own salt, one guess can only test one account.' },
      { q: 'Why is SHA-256 a poor choice for storing passwords?', a: ['It can be reversed', 'It is too fast', 'It is secret'], c: 1, why: 'Speed helps the attacker guess. Password hashing should be slow on purpose.' }]
  });

  mission({
    id: 'I', name: 'Integrity', ch: 1, pay: 220, client: 'Papermoon Theatre',
    story: 'Visitors say the theatre\'s booking page behaves oddly. The site looks normal. Somebody may have changed the files behind it.',
    learn: [
      { h: 'Three things to protect', p: 'Security has three classic goals, called the **CIA triad**. **Confidentiality**: only the right people can read it. **Integrity**: nobody has secretly changed it. **Availability**: it is there when you need it.', art: [['lock', 'SECRET'], ['crypt', 'UNCHANGED'], ['server', 'AVAILABLE']] },
      { h: 'Fingerprint your files', p: 'Hash every file while you know it is good. Save the list as a **baseline**. Later, hash the files again. If even one character has changed, the hash is completely different.' },
      { h: 'The web shell', p: 'After breaking in, attackers often leave a small file that lets them run commands through a web page. It is called a **web shell**. It was never in your baseline, so a *new* file matters as much as a changed one.', art: [['globe', 'ATTACKER', 'coral'], ['>', 'COMMAND', 'coral'], ['file', 'SHELL.PHP', 'coral'], ['>', '', 'coral'], ['server', '']] },
      { h: 'Three-way choices', p: '`elif` means "otherwise, if". Python tries each test in order and runs only the first one that fits. `in` on a dict checks its keys.', pre: 'name = files[0]', code: 'if name not in baseline:\n    print("new file")\nelif sha256(read(name)) != baseline[name]:\n    print("changed")\nelse:\n    print("fine")' }
    ],
    task: 'Check every name in `files`. If it is not in `baseline`, `quarantine()` it. If its hash no longer matches the baseline, `restore()` it. Leave the rest alone.',
    vars: [['files', 'names of files on the web server now'], ['baseline', 'dict: file name to its known good hash']],
    tools: {
      read: { sig: 'read(name)', doc: 'Gives back the contents of a file.', fn: (w, n) => { S(n, 'read', 'a file name'); if (!(n in w.d.f)) return ''; w.go(n); w.d.r[n] = 1; return w.d.f[n]; } },
      sha256: { sig: 'sha256(text)', doc: 'The SHA-256 hash of some text.', fn: (w, t) => { S(t, 'sha256', 'text to hash. Read the file first'); return Eng.sha256(t); } },
      restore: { sig: 'restore(name)', doc: 'Puts back the known good copy.', fn: (w, n) => { S(n, 'restore', 'a file name'); if (!w.get(n)) return null; if (w.d.chg.includes(n)) { w.d.fix[n] = 1; w.badge(n, 'ok'); w.say(n, 'RESTORED', 'mint'); } else if (w.d.neu.includes(n)) { w.lose(`There is no good copy of ${n}. It was never part of the site.`); w.badge(n, 'no'); } else { w.d.wrong++; w.badge(n, 'warn'); } return null; } },
      quarantine: { sig: 'quarantine(name)', doc: 'Moves a file somewhere it cannot run.', fn: (w, n) => { S(n, 'quarantine', 'a file name'); if (!w.get(n)) return null; w.go(n); if (w.d.neu.includes(n)) { w.d.q[n] = 1; w.set(n, { dim: true }); w.badge(n, 'lock'); w.say(n, 'CAUGHT', 'mint'); } else { w.badge(n, 'no'); w.lose(`${n} is part of the site. Without it the booking page is broken.`); } return null; } }
    },
    setup: w => {
      const ok = ['index.php', 'book.php', 'seats.js', 'style.css', 'pay.js', 'login.php', 'help.html', 'footer.php', 'config.php', 'map.js'], names = w.shuffle(ok), bad = w.shuffle(['img7.php', 'cache.php', 'wp-tmp.php', 'thumb.php']).slice(0, 2); const f = {}, base = {};
      names.forEach((n, i) => { f[n] = `/* ${n} */ version ${i + 3}; theatre bookings`; base[n] = Eng.sha256(f[n]); }); const chg = names.slice(0, 3); chg.forEach((n, i) => { f[n] += [' sendTo("evil.example")', ' ', ' skim(card)'][i]; }); bad.forEach(n => { f[n] = 'run(request["cmd"])'; });
      w.d = { f, chg, neu: bad, r: {}, fix: {}, q: {}, wrong: 0 }; const L = w.shuffle(names.concat(bad)); w.vars = { files: L, baseline: base }; w.grid(L.map(n => ({ id: n, sprite: 'file', label: n.split('.')[0], info: { file: n, contents: f[n] } })), 4, { dy: 34 }); w.ents.forEach((e, i) => { e.y = 22 + Math.floor(i / 4) * 38; });
    },
    starter: 'for name in files:\n    now = sha256(read(name))\n    print(name, now[:10])\n',
    hints: ['Check for new files first. If you ask for baseline[name] on a file that is not there, Python stops with a KeyError.', 'if name not in baseline: quarantine(name)', 'elif sha256(read(name)) != baseline[name]: restore(name)'],
    solution: 'for name in files:\n    if name not in baseline:\n        quarantine(name)\n    elif sha256(read(name)) != baseline[name]:\n        restore(name)',
    goals: w => [['Restore every changed file', w.d.chg.every(n => w.d.fix[n])], ['Quarantine every planted file', w.d.neu.every(n => w.d.q[n])], ['Leave good files alone', w.d.wrong === 0, 'You restored a file that had not changed.']],
    win: 'Three altered files and two web shells. One change was a single extra space, which no human would have spotted.',
    real: { cmd: 'sha256sum -c baseline.sha256', p: 'Tools such as **AIDE**, **Tripwire** and **Wazuh** do this on a schedule. The same trick checks downloads: compare the hash on the maker\'s site with the file you received.', flip: 'Keep the baseline somewhere the attacker cannot reach. If they can edit the files *and* the list, the check tells you nothing. A **digital signature** solves this, because faking it needs a private key.', ref: 'MITRE ATT&CK T1505.003 Web Shell; PCI DSS 11.5 (change detection)' },
    quiz: [
      { q: 'Ransomware locks every file. Which goal is hit first and hardest?', a: ['Confidentiality', 'Integrity', 'Availability'], c: 2, why: 'You can no longer use your data. Modern gangs also steal it, which hits confidentiality too.' },
      { q: 'Where should the baseline hashes be kept?', a: ['In the same folder as the files', 'Somewhere the web server cannot write to', 'In the page footer'], c: 1, why: 'Whoever can change the files must not be able to change the list.' }]
  });

  mission({
    id: 'J', name: 'Junk mail', ch: 1, pay: 230, client: 'Kestrel Couriers',
    story: 'Someone at the courier firm nearly paid a fake invoice for $18,000. You are building a filter that reads the mail before people do.',
    learn: [
      { h: 'People are the easy way in', p: '**Phishing** is a message that tricks someone into clicking, paying or typing a password. It is one of the most common ways that breaches begin, and it works on clever people when they are busy.', art: [['bug', 'ATTACKER', 'coral'], ['>', 'URGENT!', 'coral'], ['mail', ''], ['>', 'CLICK'], ['user', 'BUSY']] },
      { h: 'Spot the signs', p: 'Tap everything that looks wrong in this email. There are four.', w: 'phish' },
      { h: 'Proof of sender', p: 'Anyone can type any From address. Three records fight that:\n**SPF** lists the servers allowed to send for a domain.\n**DKIM** signs the message so tampering shows.\n**DMARC** ties both to the From address you see, and tells receivers what to do when they fail.' },
      { h: 'Passing is not the same as safe', p: 'A criminal can buy `kestrel-pay.example` and set up SPF, DKIM and DMARC perfectly. DMARC proves the mail came from that domain. It does not prove the domain is one you should trust. So check for **lookalikes** too.' },
      { h: 'Building a verdict', p: 'Start with `bad = False`. Let each test switch it to True. Decide once at the end.', pre: 'mail = {"from": "bank.example", "dmarc": "fail"}', code: 'bad = False\nif mail["dmarc"] == "fail":\n    bad = True\nif bad:\n    print("stop it")' }
    ],
    task: 'For each email in `inbox`, `quarantine()` it if **any** of these is true. Otherwise `deliver()` it.\n1. `"dmarc"` is `"fail"`.\n2. The link shows one domain but goes to another.\n3. The sender name contains `company`, but the sender\'s domain is not `our_domain`.',
    vars: [['inbox', 'dicts: "id", "name", "from", "dmarc", "shows", "goes_to"'], ['company', 'the client\'s name'], ['our_domain', 'the client\'s real domain']],
    tools: {
      domain: { sig: 'domain(text)', doc: 'Picks the domain out of an email address or a link.', fn: (w, t) => { S(t, 'domain', 'an email address or link'); return t.replace(/^[a-z]+:\/\//, '').replace(/^.*@/, '').split('/')[0].toLowerCase(); } },
      deliver: { sig: 'deliver(id)', doc: 'Puts the email in the inbox.', fn: (w, i) => { Eng.need(i, 'number', 'deliver', 'an email id'); const m = w.d.m[i]; if (!m) return null; w.go(i); w.d.v[i] = 'd'; if (m.bad) { w.badge(i, 'bad'); w.lose(`Email ${i} was a phish: ${m.bad}. Someone clicked it.`); } else w.badge(i, 'ok'); return null; } },
      quarantine: { sig: 'quarantine(id)', doc: 'Holds the email for review.', fn: (w, i) => { Eng.need(i, 'number', 'quarantine', 'an email id'); const m = w.d.m[i]; if (!m) return null; w.go(i); w.d.v[i] = 'q'; if (!m.bad) { w.badge(i, 'no'); w.lose(`Email ${i} from ${m.e.from} was genuine. The client missed an order.`); } else { w.set(i, { dim: true }); w.badge(i, 'lock'); w.say(i, 'CAUGHT', 'mint'); } return null; } }
    },
    setup: w => {
      const our = 'kestrel.example', ok = 'https://', T = [
        ['Kestrel HR', 'hr@' + our, 'pass', ok + our + '/leave', ok + our + '/leave', 0], ['Kestrel Dispatch', 'van@' + our, 'pass', ok + our + '/routes', ok + our + '/routes', 0], ['Oakfield Tyres', 'sales@oakfield.example', 'pass', ok + 'oakfield.example/invoice', ok + 'oakfield.example/invoice', 0], ['Lunch Cart', 'hi@lunchcart.example', 'pass', ok + 'lunchcart.example', ok + 'lunchcart.example/menu', 0], ['Road Weekly', 'news@roadweekly.example', 'pass', ok + 'roadweekly.example', ok + 'roadweekly.example/42', 0],
        ['Kestrel Payroll', 'pay@' + our, 'fail', ok + our, ok + our, 'DMARC failed, so the From address is forged'], ['Oakfield Tyres', 'sales@oakfield.example', 'pass', ok + 'oakfield.example/pay', ok + 'oakfield.example.pay-now.test/pay', 'the link shows one site and opens another'], ['Kestrel IT Desk', 'it@kestre1.example', 'pass', ok + 'kestre1.example/reset', ok + 'kestre1.example/reset', 'the sender uses a lookalike domain'], ['Parcel Hub', 'track@parcelhub.example', 'fail', ok + 'parcelhub.example', ok + 'parcelhub.example', 'DMARC failed, so the From address is forged'], ['Kestrel Director', 'boss@kestrel-pay.example', 'pass', ok + 'kestrel-pay.example', ok + 'kestrel-pay.example', 'the sender uses a lookalike domain'], ['Road Weekly', 'news@roadweekly.example', 'pass', ok + 'roadweekly.example', ok + 'r0adweekly.test/login', 'the link shows one site and opens another']];
      const g = w.sample(T.slice(0, 5), w.int(4, 5)), b = w.sample(T.slice(5), 5), L = w.shuffle(g.concat(b)); w.d.m = {}; w.d.v = {}; w.vars = { inbox: L.map((r, i) => { const e = { id: i + 1, name: r[0], from: r[1], dmarc: r[2], shows: r[3], goes_to: r[4] }; w.d.m[i + 1] = { bad: r[5], e }; return e; }), company: 'Kestrel', our_domain: our };
      w.grid(w.vars.inbox.map(e => ({ id: e.id, sprite: 'mail', label: '#' + e.id, info: e })), 5, { dy: 48 });
    },
    starter: 'for mail in inbox:\n    bad = False\n\n    if mail["dmarc"] == "fail":\n        bad = True\n\n    # test 2: does the link lie?\n    # test 3: is someone pretending to be us?\n\n    if bad:\n        quarantine(mail["id"])\n    else:\n        deliver(mail["id"])\n',
    hints: ['Use domain() on both links and compare: domain(mail["shows"]) != domain(mail["goes_to"])', 'Do not compare the whole links. Two pages on the same site are fine.', 'Test 3 has two parts joined with and: company in mail["name"] and domain(mail["from"]) != our_domain'],
    solution: 'for mail in inbox:\n    bad = False\n    if mail["dmarc"] == "fail":\n        bad = True\n    if domain(mail["shows"]) != domain(mail["goes_to"]):\n        bad = True\n    if company in mail["name"] and domain(mail["from"]) != our_domain:\n        bad = True\n    if bad:\n        quarantine(mail["id"])\n    else:\n        deliver(mail["id"])',
    goals: w => [['Decide on every email', w.vars.inbox.every(e => w.d.v[e.id])], ['Catch every phish', w.vars.inbox.every(e => !w.d.m[e.id].bad || w.d.v[e.id] === 'q')], ['Deliver all genuine mail', w.vars.inbox.every(e => w.d.m[e.id].bad || w.d.v[e.id] === 'd')]],
    win: 'Five traps caught and no real mail lost. One came from "kestre1" with the number 1 in place of the letter L.',
    real: { cmd: 'dig TXT _dmarc.kestrel.example', p: 'You can look up any domain\'s DMARC policy this way. Look for `p=reject` or `p=quarantine`. A policy of `p=none` only watches. Real newsletters do use tracking links, so real filters weigh many signals instead of using one strict rule.', flip: 'When money or passwords are involved, check by another route: phone a number you already have. If someone does click, thank them for telling you quickly. Blame teaches people to hide it.', ref: 'RFC 9989 (DMARC, replaced RFC 7489 in 2026); MITRE ATT&CK T1566 Phishing' },
    quiz: [
      { q: 'An email passes SPF, DKIM and DMARC. What does that prove?', a: ['The email is safe', 'It really came from the domain it shows', 'The sender is honest'], c: 1, why: 'Criminals can set up all three on a domain they own. You still have to ask whether you trust that domain.' },
      { q: 'Your boss emails asking for an urgent bank transfer. Best next step?', a: ['Reply and ask if it is really them', 'Phone them on a number you already have', 'Send it, it is urgent'], c: 1, why: 'A reply goes to the attacker. A separate channel breaks the trick.' }]
  });

  const modpow = (b, e, m) => { let r = 1; b %= m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; } return r; };
  mission({
    id: 'K', name: 'Keys', ch: 1, pay: 260, client: 'Saltmarsh Clinic',
    story: 'Two clinics need to share test results over a line that others can listen to. They have never met, so they have no shared secret. You will create one in the open.',
    learn: [
      { h: 'One key or two', p: '**Symmetric** encryption uses one key to lock and unlock. It is fast: AES is the usual choice. **Asymmetric** encryption uses a pair: a public key anyone may have, and a private key that never leaves home.', art: [['key', 'SAME KEY'], ['lock', ''], ['key', 'SAME KEY']] },
      { h: 'The chicken and egg problem', p: 'To send a locked message, both sides need the key. To share the key, you need a safe channel. To get a safe channel, you need the key. In 1976, Whitfield Diffie and Martin Hellman published a way out.' },
      { h: 'Agree on a secret in public', p: 'Both sides pick a private number and send only `g ** private % p`. Each raises what they receive to their own private number. Both land on the same result. Move the sliders and check.', w: 'dh' },
      { h: 'Why can\'t a listener do it?', p: 'The listener sees `p`, `g` and both public numbers. Working back to a private number is easy with tiny numbers like these. With real sizes there is no known practical way on today\'s computers. Large quantum computers would change that, so new systems are adding **ML-KEM**.' },
      { h: 'Who are you really talking to?', p: 'This keeps out listeners. It does not prove who is on the other end. **TLS**, the S in HTTPS, adds a **certificate**: a trusted authority signs "this public key belongs to this site".', code: 'my_public = pow(g, my_secret, p)' }
    ],
    task: 'Agree on a key with the other clinic.\n1. Work out your public number: `pow(g, my_secret, p)`.\n2. `send()` it. Never send `my_secret`.\n3. `receive()` their public number.\n4. Raise it to your secret, mod `p`, to get the shared key.\n5. `unlock()` the message with that key.',
    vars: [['p', 'the agreed prime (public)'], ['g', 'the agreed base (public)'], ['my_secret', 'your private number']],
    tools: {
      send: { sig: 'send(number)', doc: 'Sends a number over the open line. Everyone can see it.', fn: (w, n) => { Eng.need(n, 'number', 'send', 'a number'); w.zap('eve', 'coral'); w.say('eve', 'SAW ' + n, 'coral'); if (n === w.vars.my_secret) { w.badge('me', 'bad'); w.lose('You sent your private number over the open line. The listener now has everything.'); return null; } w.d.sent = n; w.say('them', 'GOT ' + n, 'yellow'); return null; } },
      receive: { sig: 'receive()', doc: 'Gives back the other clinic\'s public number.', fn: w => { w.d.got = 1; w.zap('eve', 'coral'); w.say('me', 'GOT ' + w.d.B, 'yellow'); return w.d.B; } },
      unlock: { sig: 'unlock(key)', doc: 'Opens the message with a key. Gives back the text.', fn: (w, k) => { Eng.need(k, 'number', 'unlock', 'a number'); if (!w.d.sent) { w.lose('The other clinic has no public number from you yet, so it cannot make the key. Send yours first.'); return null; } if (k === w.d.key && w.d.sent === w.d.A) { w.d.open = 1; w.badge('msg', 'ok'); w.set('msg', { sprite: 'file' }); w.say('msg', 'OPENED', 'mint'); return 'Results for bed 4: all clear.'; } w.badge('msg', 'no'); w.say('msg', 'WRONG KEY', 'coral'); w.d.tries = (w.d.tries || 0) + 1; if (w.d.tries > 3) w.lose('Too many wrong keys. Guessing is not the plan here.'); return null; } }
    },
    setup: w => {
      const [p, g] = w.pick([[101, 2], [107, 2], [131, 2], [139, 2], [149, 2], [163, 2], [173, 2], [179, 2]]); let a, b, A, B, k; do { a = w.int(12, p - 10); b = w.int(12, p - 10); A = modpow(g, a, p); B = modpow(g, b, p); k = modpow(B, a, p); } while (A === a || k === a || k === A || k === B || k < 3 || A === B); w.vars = { p, g, my_secret: a }; w.d = { A, B, key: k };
      w.add({ id: 'me', x: 26, y: 50, sprite: 'hexbot', label: 'YOU', info: { p, g, my_secret: 'private' } }); w.add({ id: 'eve', x: 100, y: 50, sprite: 'bug', label: 'LISTENER', info: { sees: 'everything you send' } }); w.add({ id: 'them', x: 172, y: 50, sprite: 'boss', label: 'CLINIC', info: { sends: 'their public number' } }); w.add({ id: 'msg', x: 100, y: 102, sprite: 'lock', label: 'MESSAGE', info: { locked: 'with the shared key' } }); w.links.push({ a: 'me', b: 'eve', h: 1 }, { a: 'eve', b: 'them', h: 1 }); w.bot = { x: 26, y: 22 };
    },
    starter: 'print("p =", p, " g =", g)\n\nmy_public = pow(g, my_secret, p)\nprint("my public number:", my_public)\n',
    hints: ['Send the public number, not the secret one: send(my_public)', 'Store what they send: their_public = receive()', 'The key uses their number as the base: key = pow(their_public, my_secret, p)', 'Then open the message: print(unlock(key))'],
    solution: 'my_public = pow(g, my_secret, p)\nsend(my_public)\ntheir_public = receive()\nkey = pow(their_public, my_secret, p)\nprint(unlock(key))',
    goals: w => [['Send your public number', w.d.sent === w.d.A, 'The number you sent is not pow(g, my_secret, p).'], ['Receive theirs', !!w.d.got], ['Unlock the message with the shared key', !!w.d.open]],
    win: 'The listener saw every number that crossed the line and still cannot read the message.',
    real: { cmd: 'openssl s_client -connect example.com:443 -brief', p: 'This shows the key exchange a website uses. You will often see **X25519**, the same idea on an elliptic curve. The newest connections pair it with ML-KEM to stay safe against future quantum computers.', flip: 'Use a well-known library and its defaults. "Do not invent your own cryptography" is a rule that professionals follow too. Most failures are in how it is used: a reused key, a key in the source code, or a certificate check switched off.', ref: 'RFC 8446 (TLS 1.3); FIPS 203 (ML-KEM); FIPS 197 (AES)' },
    quiz: [
      { q: 'Which number must never cross the network?', a: ['p', 'Your public number', 'Your private number'], c: 2, why: 'With the private number, a listener can work out the shared key at once.' },
      { q: 'What does a TLS certificate add?', a: ['Speed', 'Proof of who you are talking to', 'A longer key'], c: 1, why: 'Without it, someone in the middle could agree a key with each side and read everything.' }]
  });
})();
