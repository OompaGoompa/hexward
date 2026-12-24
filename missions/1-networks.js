/* Chapter 1: Networks. Letters A to E. See CONTRIBUTING.md for what each field means. */

(function () {
  const S = (v, n) => Eng.need(v, 'string', n, 'an address in quotes, like "10.0.0.1"');

  mission({
    id: 'A', name: 'Addresses', ch: 0, pay: 80, client: 'Lantern Street Books',
    story: 'Your first client is a small bookshop. The card machine keeps dropping out and the owner wants to know which devices are awake.',
    learn: [
      { h: 'Every device has an address', p: 'A network is a set of devices that can send each other messages. Each one has an **IP address**, like `10.0.0.20`. It works like a street address: put it on a message and the network knows where to deliver it.', art: [['laptop', '10.0.0.5'], ['>', 'MESSAGE'], ['till', '10.0.0.20']] },
      { h: 'Four numbers, 32 bits', p: 'An IPv4 address is four numbers from 0 to 255. Each number is 8 **bits** (on/off switches), so the whole address is 32 bits. Tap the switches and watch the number change.', w: 'octet' },
      { h: 'Private and public', p: 'Addresses starting `10.`, `192.168.` or `172.16.` to `172.31.` are **private**. They only work inside a building. A router swaps them for one **public** address when traffic leaves for the internet. That swap is called NAT.', art: [['pc', 'PRIVATE'], ['>', ''], ['router', 'NAT'], ['>', ''], ['globe', 'PUBLIC']] },
      { h: 'Ping asks "are you there?"', p: 'A **ping** sends a small ICMP echo request. A device that is awake usually sends an echo reply. Silence does not prove a device is off, because many firewalls drop pings on purpose.', code: 'ping("10.0.0.1")' },
      { h: 'Your first line of code', p: '`ping` is a **function**: a named action. The brackets run it. What goes inside the brackets is what it acts on. Text always sits in quotes. Lines that start with `#` are notes that Python ignores.', code: '# this line is a note\nping("10.0.0.1")' }
    ],
    task: 'Ping all three devices in the shop: the router at `10.0.0.1`, the card machine at `10.0.0.20` and the printer at `10.0.0.35`. Use one line for each.',
    tools: { ping: { sig: 'ping(ip)', doc: 'Sends an echo request. Gives back True if the device answers.', fn: (w, ip) => { S(ip, 'ping'); const e = w.get(ip); if (!e) { w.say('10.0.0.1', 'NO REPLY', 'steel'); return false; } w.go(ip); w.zap(ip); const up = ip !== '10.0.0.20'; w.d.hit[ip] = true; w.say(ip, up ? 'REPLY' : 'NO REPLY', up ? 'mint' : 'coral'); w.badge(ip, up ? 'ok' : 'bad'); return up; } } },
    fixed: true,
    setup: w => { w.d.hit = {}; w.grid([{ id: '10.0.0.20', sprite: 'till', label: '10.0.0.20', info: { device: 'Card machine', ip: '10.0.0.20' } }, { id: '10.0.0.35', sprite: 'printer', label: '10.0.0.35', info: { device: 'Receipt printer', ip: '10.0.0.35' } }], 2, { hub: 1 }); w.hub({ id: '10.0.0.1', label: '10.0.0.1', info: { device: 'Router', ip: '10.0.0.1' } }); w.get('10.0.0.1').y = 26; },
    starter: '# The first one is done for you.\nping("10.0.0.1")\n\n# Now ping the card machine and the printer.\n',
    hints: ['Copy the first line and change only the address inside the quotes.', 'You need two more lines. One has "10.0.0.20" in it, the other has "10.0.0.35".'],
    solution: 'ping("10.0.0.1")\nping("10.0.0.20")\nping("10.0.0.35")',
    goals: w => [['Ping the router', w.d.hit['10.0.0.1']], ['Ping the card machine', w.d.hit['10.0.0.20']], ['Ping the printer', w.d.hit['10.0.0.35']]],
    win: 'The card machine never answered. A loose cable, it turns out. You found it in seconds.',
    real: { cmd: 'ping -c 4 10.0.0.20', p: 'The same command works on Windows, macOS and Linux (Windows uses `-n 4` for the count). It is the first thing most people type when a network misbehaves.', flip: 'Attackers use the same echo requests to learn which machines exist. Defenders often block ping from outside and alert when one device suddenly pings many others.', ref: 'RFC 791 (IP), RFC 792 (ICMP), RFC 1918 (private addresses)' },
    quiz: [
      { q: 'You ping a server and get no reply. What do you know for sure?', a: ['The server is switched off', 'Only that no reply came back', 'The server has been hacked'], c: 1, why: 'A firewall may be dropping ping while the server runs perfectly well. Try another test before you decide.' },
      { q: 'Which of these is a private address?', a: ['8.8.8.8', '192.168.1.40', '203.0.113.9'], c: 1, why: 'Everything that starts with 192.168. is reserved for private networks.' }]
  });

  mission({
    id: 'B', name: 'Big sweep', ch: 0, pay: 100, client: 'Mossley Dental',
    story: 'A dental clinic has no list of what is plugged in to its network. You cannot protect devices nobody knows about, so the first job is an inventory.',
    learn: [
      { h: 'Know what you own', p: 'Security starts with an **inventory**. Old laptops and gadgets that nobody remembers are called **shadow IT**. They miss updates, so attackers love them.', art: [['question', '?'], ['question', '?'], ['tv', 'WHO?'], ['question', '?']] },
      { h: 'Let the computer repeat itself', p: 'You could write twenty ping lines. Or write one line and repeat it with a **for loop**. `range(1, 4)` counts 1, 2, 3. It stops *before* the last number.', code: 'for n in range(1, 4):\n    print(n)' },
      { h: 'Indentation is the rule', p: 'The indented lines are the ones that repeat. Python uses the 4 spaces at the start of a line to know what belongs inside. The `TAB` key above the keyboard adds them for you.', code: 'for n in range(1, 4):\n    print("inside")\nprint("after")' },
      { h: 'Build an address', p: '`str(n)` turns a number into text, and `+` joins text together. So `"10.0.0." + str(7)` makes `"10.0.0.7"`. The `=` sign stores it under a name.', code: 'ip = "10.0.0." + str(7)\nprint(ip)' },
      { h: 'Make decisions', p: '`if` runs its indented lines only when something is true. `ping()` gives back True or False, so you can put it straight in an if.', code: 'if ping("10.0.0.7"):\n    print("someone is home")' }
    ],
    task: 'Sweep every address from `10.0.0.1` to `10.0.0.20`. When one answers, `report()` it. Do not report addresses that stay silent.',
    tools: {
      ping: { sig: 'ping(ip)', doc: 'True if something answers at that address.', fn: (w, ip) => { S(ip, 'ping'); const e = w.get(ip); if (!e) return false; w.go(ip); w.d.tried[ip] = 1; const up = !!w.d.live[ip]; if (up) { w.zap(ip, 'mint'); w.set(ip, { sprite: w.d.live[ip].s, dim: false }); } else w.set(ip, { dim: true }); return up; } },
      report: { sig: 'report(ip)', doc: 'Adds a live device to the inventory.', fn: (w, ip) => { S(ip, 'report'); if (!w.d.live[ip]) { w.d.wrong++; if (w.get(ip)) { w.badge(ip, 'no'); w.say(ip, 'NOBODY HERE', 'coral'); } return null; } w.d.found[ip] = 1; w.badge(ip, 'ok'); w.say(ip, w.d.live[ip].n, 'mint'); return null; } }
    },
    setup: w => {
      w.d.tried = {}; w.d.found = {}; w.d.wrong = 0; w.d.live = {}; const kinds = w.shuffle([{ s: 'router', n: 'ROUTER' }, { s: 'pc', n: 'FRONT DESK' }, { s: 'laptop', n: 'LAPTOP' }, { s: 'printer', n: 'PRINTER' }, { s: 'server', n: 'RECORDS' }, { s: 'camera', n: 'X-RAY CAM' }, { s: 'tv', n: 'MYSTERY TV' }]);
      w.sample(Array.from({ length: 20 }, (_, i) => i + 1), 7).forEach((n, i) => { w.d.live['10.0.0.' + n] = kinds[i]; });
      w.grid(Array.from({ length: 20 }, (_, i) => ({ id: '10.0.0.' + (i + 1), sprite: 'question', label: '.' + (i + 1), info: { ip: '10.0.0.' + (i + 1), device: 'Unknown until you ping it' } })), 5, { dy: 31 }); w.ents.forEach((e, i) => { e.y = 12 + Math.floor(i / 5) * 31; });
    },
    starter: 'for n in range(1, 4):\n    ip = "10.0.0." + str(n)\n    print(ip)\n    # ping it, and report it if it answers\n',
    hints: ['range(1, 4) stops at 3. To reach 20, the second number has to be one more than 20.', 'Replace the print with an if: if ping(ip): and then report(ip) on the next line.', 'report(ip) belongs inside the if, so it needs 8 spaces in front.'],
    solution: 'for n in range(1, 21):\n    ip = "10.0.0." + str(n)\n    if ping(ip):\n        report(ip)',
    goals: w => [['Try all 20 addresses', Object.keys(w.d.tried).length === 20], ['Report every live device', Object.keys(w.d.live).every(k => w.d.found[k])], ['No false reports', w.d.wrong === 0 && Object.keys(w.d.found).length > 0, 'You reported an address where nobody answered.']],
    win: 'Seven devices, and the clinic only knew about six. Somebody plugged a TV into the same network as the patient records.',
    real: { cmd: 'nmap -sn 10.0.0.0/24', p: '**Nmap** is the standard tool for this. `-sn` means "find hosts, skip the ports". On a local network it uses ARP, which devices cannot easily hide from.', flip: 'Host discovery is one of the first things an intruder does. One machine contacting every address in order is loud, so it makes a good alert.', ref: 'MITRE ATT&CK T1018 Remote System Discovery; CIS Control 1' },
    quiz: [
      { q: 'What does range(1, 5) count?', a: ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4'], c: 0, why: 'range stops before its second number.' },
      { q: 'Why is an unknown device a security problem?', a: ['It uses up electricity', 'Nobody is updating or watching it', 'It makes ping slower'], c: 1, why: 'Forgotten devices miss patches and monitoring, so they are an easy way in.' }]
  });

  const PORTS = { 21: 'FTP', 22: 'SSH', 23: 'TELNET', 25: 'SMTP', 53: 'DNS', 80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 445: 'SMB', 3306: 'MYSQL', 3389: 'RDP', 5900: 'VNC', 8080: 'HTTP-ALT', 9100: 'PRINT' };
  mission({
    id: 'C', name: 'Connections', ch: 0, pay: 120, client: 'Pip & Marrow Vets',
    story: 'The vet has one server that does everything. It should offer a website and nothing else to the outside world. You suspect it is offering more.',
    learn: [
      { h: 'One address, many doors', p: 'A server can do many jobs at once. Each job listens on its own numbered **port**, from 0 to 65535. Think of one building with 65,536 doors.', art: [['server', 'SERVER'], ['opendoor', '80 WEB'], ['opendoor', '22 SSH'], ['door', '23']] },
      { h: 'Ports worth memorising', p: '`22` SSH: remote control, encrypted.\n`23` Telnet: remote control, **not** encrypted.\n`25` SMTP: sending email.\n`53` DNS: names to addresses.\n`80` HTTP and `443` HTTPS: websites.\n`445` SMB: Windows file sharing.\n`3389` RDP: Windows remote desktop.' },
      { h: 'The three-way handshake', p: 'Before **TCP** carries any data, both sides say hello. Step through it. An open port answers SYN with SYN-ACK. A closed port answers with RST. If nothing comes back, a firewall is probably dropping the packet, and we call the port **filtered**.', w: 'handshake' },
      { h: 'Attack surface', p: 'Every open port is code that a stranger can talk to. The total of everything reachable is your **attack surface**. Closing what you do not need costs nothing and removes whole categories of attack.' },
      { h: 'Lists and "not in"', p: 'A **list** holds many values in square brackets. You can loop over it, and ask whether something is in it. `==` asks "are these equal?"', code: 'approved = [80, 443]\nif 23 not in approved:\n    print("close it")' }
    ],
    task: 'Try every port in `ports`. If one is `"open"` and it is not in `approved`, close it. Leave the approved ports open.',
    vars: [['ports', 'the port numbers to try'], ['approved', 'the ports this client needs']],
    tools: {
      connect: { sig: 'connect(port)', doc: 'Tries a TCP handshake. Gives back "open", "closed" or "filtered".', fn: (w, p) => { Eng.need(p, 'number', 'connect', 'a port number'); const st = w.d.state[p]; if (!st) return 'closed'; w.go(p); w.d.tried[p] = 1; w.say(p, st, { open: 'yellow', closed: 'steel', filtered: 'violet' }[st]); w.set(p, { sprite: st === 'open' ? 'opendoor' : st === 'filtered' ? 'wall' : 'door' }); return st; } },
      close_port: { sig: 'close_port(port)', doc: 'Stops the service behind that port.', fn: (w, p) => { Eng.need(p, 'number', 'close_port', 'a port number'); if (!w.d.state[p]) return null; w.d.closed[p] = 1; w.set(p, { sprite: 'door' }); if (w.vars.approved.includes(p)) { w.badge(p, 'no'); w.lose(`You closed port ${p}, which the client needs. Their website just went down.`); return null; } w.badge(p, 'lock'); w.say(p, 'SHUT', 'mint'); return null; } }
    },
    setup: w => {
      const all = Object.keys(PORTS).map(Number); w.d.tried = {}; w.d.closed = {}; w.d.state = {}; const ap = w.rnd() < 0.5 ? [80, 443] : [443, 25]; const bad = w.sample(all.filter(p => !ap.includes(p)), 4);
      all.forEach(p => { w.d.state[p] = ap.includes(p) || bad.includes(p) ? 'open' : w.rnd() < 0.3 ? 'filtered' : 'closed'; }); w.vars = { ports: all, approved: ap };
      w.grid(all.map(p => ({ id: p, sprite: 'door', label: PORTS[p].slice(0, 6), info: { port: p, service: PORTS[p], state: 'try it to find out' } })), 5, { hub: 1 }); w.hub({ sprite: 'server', label: '', info: { device: 'The vet\'s only server' } }, []);
    },
    starter: 'for port in ports:\n    state = connect(port)\n    print(port, state)\n',
    hints: ['Inside the loop, ask: if state == "open":', 'Inside that if, add a second if: if port not in approved:', 'You can join both questions with and: if state == "open" and port not in approved:'],
    solution: 'for port in ports:\n    state = connect(port)\n    if state == "open" and port not in approved:\n        close_port(port)',
    goals: w => { const bad = w.vars.ports.filter(p => w.d.state[p] === 'open' && !w.vars.approved.includes(p)); return [['Try every port', w.vars.ports.every(p => w.d.tried[p])], ['Close every open port that is not approved', bad.every(p => w.d.closed[p])], ['Only close ports that were open', Object.keys(w.d.closed).every(p => w.d.state[p] === 'open'), 'You closed ports that were not open. Check the state first.']]; },
    win: 'Four services were open that nobody asked for. The server now answers on the two ports it needs, and stays quiet on the rest.',
    real: { cmd: 'nmap -sT -p 1-1000 192.0.2.10', p: '`-sT` finishes the full handshake like you just did. The default for admins, `-sS`, sends only the SYN. In plain Python, `socket.create_connection((ip, port), timeout=1)` does the same job.', flip: 'Close the service itself **and** block the port at the firewall. If one of them fails, the other still holds. That is called defence in depth.', ref: 'RFC 9293 (TCP); MITRE ATT&CK T1046 Network Service Discovery' },
    quiz: [
      { q: 'You send SYN and get RST back. The port is...', a: ['open', 'closed', 'filtered'], c: 1, why: 'RST means the machine is there but nothing is listening on that port.' },
      { q: 'Why is Telnet on port 23 a red flag?', a: ['It is too slow', 'It sends passwords as readable text', 'It only works on Windows'], c: 1, why: 'Anyone who can see the traffic can read the login. SSH replaced it.' }]
  });

  mission({
    id: 'D', name: 'DNS', ch: 0, pay: 130, client: 'Harbour Mutual',
    story: 'Staff at a credit union typed the right web address and landed on a fake login page. Somebody has been tampering with the office\'s name records.',
    learn: [
      { h: 'The phone book of the internet', p: 'People remember names. Machines need addresses. **DNS** turns `bank.example` into `192.0.2.40`. Your device asks a **resolver**, and the resolver finds the answer.', art: [['laptop', 'BANK?'], ['>', 'ASK'], ['sign', 'RESOLVER'], ['<', 'ANSWER', 'mint'], ['server', '192.0.2.40']] },
      { h: 'How the answer is found', p: 'The resolver asks the **root** servers who runs `.example`. Then it asks that server who runs `bank.example`. That last server is **authoritative**: it holds the real record. The resolver remembers the answer for a while, which is called **caching**.', w: 'dns' },
      { h: 'What if the answer is a lie?', p: 'If an attacker plants a false record in the cache, everyone who asks is sent to the wrong place. The address bar still shows the right name. This is **DNS poisoning** or **spoofing**.', art: [['laptop', 'BANK?'], ['>', ''], ['sign', 'POISONED', 'coral'], ['>', '', 'coral'], ['bug', 'FAKE SITE', 'coral']] },
      { h: 'Variables remember things', p: 'Store a result in a **variable** so you can use it again. `!=` means "is not equal to".', code: 'seen = resolve("bank.example")\nreal = trusted("bank.example")\nif seen != real:\n    print("poisoned!")' }
    ],
    task: 'The starter loop already gets the office address for each name.\n1. In the loop, get the trusted address with `trusted(name)`.\n2. Compare it with `seen`, the address returned by the office.\n3. If they differ, use `fix(name, ip)` with the trusted address. Leave matching records unchanged.',
    vars: [['names', 'the website names staff use']],
    tools: {
      resolve: { sig: 'resolve(name)', doc: 'Asks the office resolver. Gives back an IP address.', fn: (w, n) => { S(n, 'resolve'); if (!w.get(n)) return null; w.go(n); w.d.asked[n] = 1; w.say(n, w.d.cache[n], 'yellow'); return w.d.cache[n]; } },
      trusted: { sig: 'trusted(name)', doc: 'Returns the reference address for this simulation.', fn: (w, n) => { S(n, 'trusted'); if (!w.get(n)) return null; w.zap(n, 'mint'); w.d.real2[n] = 1; return w.d.real[n]; } },
      fix: { sig: 'fix(name, ip)', doc: 'Replaces the resolver\'s record with the address you give.', fn: (w, n, ip) => { S(n, 'fix'); S(ip, 'fix'); if (!w.get(n)) return null; w.d.fixed[n] = ip; if (w.d.real[n] !== ip) { w.badge(n, 'no'); w.lose(`You pointed ${n} at ${ip}, which is not its real address. Check the order: fix(name, ip).`); } else if (w.d.cache[n] === ip) { w.d.waste++; w.badge(n, 'warn'); } else { w.badge(n, 'ok'); w.say(n, 'FIXED', 'mint'); w.d.good[n] = 1; } return null; } }
    },
    setup: w => {
      const nm = ['bank', 'mail', 'payroll', 'loans', 'login', 'help', 'cards', 'files', 'vpn', 'news'].map(x => x + '.example'); Object.assign(w.d, { asked: {}, real2: {}, fixed: {}, good: {}, waste: 0, cache: {}, real: {} });
      nm.forEach((n, i) => { w.d.real[n] = '192.0.2.' + (10 + i * 7 + w.int(0, 5)); w.d.cache[n] = w.d.real[n]; }); w.d.bad = w.sample(nm, 3); w.d.bad.forEach(n => { w.d.cache[n] = '203.0.113.' + w.int(20, 200); }); w.vars = { names: nm };
      w.grid(nm.map(n => ({ id: n, sprite: 'sign', label: n.split('.')[0], info: { name: n } })), 5, { hub: 1 }); w.hub({ sprite: 'router', info: { device: 'Office resolver' } });
    },
    starter: 'for name in names:\n    seen = resolve(name)\n    print(name, seen)\n',
    hints: ['Inside the loop, store the trusted address with `real = trusted(name)`.', 'Check whether the two addresses differ with `if seen != real:`.', 'Indent `fix(name, real)` under the comparison. The name comes first and the trusted address comes second.'],
    solution: 'for name in names:\n    seen = resolve(name)\n    real = trusted(name)\n    if seen != real:\n        fix(name, real)',
    goals: w => [['Check every name', w.vars.names.every(n => w.d.asked[n] && w.d.real2[n])], ['Fix every poisoned record', w.d.bad.every(n => w.d.good[n])], ['Leave good records alone', w.d.waste === 0, 'Some records you "fixed" were already right.']],
    win: 'Three poisoned records, all corrected. Staff reach the real login page again, and the bank resets the passwords typed into the fake one.',
    real: { cmd: 'dig bank.example @1.1.1.1 +dnssec', p: '`dig` (or `nslookup` on Windows) asks a resolver of your choice. Real sites can have several correct addresses, so a difference is a clue to check, not proof on its own.', flip: '**DNSSEC** signs records so a fake one fails the check. **DNS over HTTPS** hides your questions from people on the same network. HTTPS certificates are the safety net: the fake site cannot show a valid one.', ref: 'RFC 1035 (DNS), RFC 4033 (DNSSEC); MITRE ATT&CK T1557 Adversary-in-the-Middle' },
    quiz: [
      { q: 'Which server holds the real record for a name?', a: ['The resolver', 'The authoritative server', 'The router'], c: 1, why: 'Resolvers keep copies. The authoritative server holds the original.' },
      { q: 'A poisoned record sends you to a fake bank. What is most likely to warn you?', a: ['The name in the address bar', 'A certificate warning', 'The page loading slowly'], c: 1, why: 'The name looks right. The fake site cannot prove it owns that name, so the browser warns you. Never click through that warning.' }]
  });

  const toInt = ip => ip.split('.').reduce((a, b) => a * 256 + +b, 0), toIp = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
  mission({
    id: 'E', name: 'Edges', ch: 0, pay: 160, client: 'Orchard Lane School',
    story: 'The school wants staff devices kept apart from everything else. Several devices are sitting in the staff network that do not belong there.',
    learn: [
      { h: 'Draw a line around a group', p: 'A **subnet** is a group of addresses that belong together. Traffic inside it moves freely. Traffic crossing the edge goes through a router or firewall, where you can check it.', art: [['pc', 'STAFF'], ['laptop', 'STAFF'], ['wall', 'EDGE'], ['tv', 'GUEST'], ['phone', 'GUEST']] },
      { h: 'What the /24 means', p: 'In `10.20.4.0/24`, the `/24` says the first 24 bits are the **network** part. They must match. The remaining 8 bits pick the device. Slide the edge and watch the group grow and shrink.', w: 'cidr' },
      { h: 'The mask', p: 'A **mask** has 1s for the network part and 0s for the device part. The `&` operator keeps only the bits where both sides have a 1. So `address & mask` throws away the device part and leaves the network.', code: '      11001010   address\n    & 11110000   mask\n    = 11000000   network' },
      { h: 'Build the mask in code', p: '`<<` slides bits to the left. Start with 32 ones (`0xFFFFFFFF`), slide them left by the size of the device part, then keep 32 bits.', code: 'mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF' },
      { h: 'Do not trust your eyes', p: '`10.20.5.9` looks like it is outside `10.20.4.0/23`. It is inside: a /23 covers both `.4.x` and `.5.x`. Comparing text gets this wrong. Comparing bits gets it right.' }
    ],
    task: 'The starter code calculates the network mask and saves the staff network as `staff`.\n1. For each address in `devices`, use the same mask to find its network.\n2. If that network differs from `staff`, call `quarantine(ip)`. Leave staff devices connected.',
    vars: [['devices', 'addresses found on the staff network'], ['network', 'the start of the staff subnet'], ['prefix', 'how many bits are the network part']],
    tools: {
      to_int: { sig: 'to_int(ip)', doc: 'Turns "10.20.4.1" into one 32-bit number.', fn: (w, ip) => { S(ip, 'to_int'); if (w.get(ip)) { w.go(ip); w.d.seen[ip] = 1; } return toInt(ip); } },
      quarantine: { sig: 'quarantine(ip)', doc: 'Moves a device off the staff network.', fn: (w, ip) => { S(ip, 'quarantine'); if (!w.get(ip)) return null; w.d.q[ip] = 1; if (w.d.out.includes(ip)) { w.set(ip, { dim: true }); w.badge(ip, 'lock'); w.say(ip, 'MOVED OUT', 'mint'); } else { w.badge(ip, 'no'); w.lose(`${ip} is inside ${w.vars.network}/${w.vars.prefix}. You just cut off a member of staff.`); } return null; } }
    },
    setup: w => {
      const prefix = w.pick([22, 23, 25, 26]), size = 2 ** (32 - prefix), base = toInt('10.20.0.0') + w.int(1, 30) * Math.max(size, 1024); Object.assign(w.d, { q: {}, seen: {}, out: [] }); const list = [];
      while (list.length < 7) { const ip = toIp(base + w.int(1, size - 2)); if (!list.includes(ip)) list.push(ip); }
      [base - w.int(2, 60), base + size + w.int(1, 40), base + size * 2 + w.int(1, 90), base - size - w.int(2, 30), toInt('192.168.1.0') + w.int(2, 200)].forEach(n => { const ip = toIp(n); w.d.out.push(ip); list.push(ip); });
      const L = w.shuffle(list); w.vars = { devices: L, network: toIp(base), prefix }; w.grid(L.map(ip => ({ id: ip, sprite: w.pick(['pc', 'laptop', 'phone', 'printer']), label: ip.split('.').slice(2).join('.'), info: { ip } })), 4, { hub: 1 }); w.hub({ info: { device: 'Staff network switch', subnet: toIp(base) + '/' + prefix } });
    },
    starter: 'print(network, prefix)\n\nmask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF\nstaff = to_int(network) & mask\n\nfor ip in devices:\n    # does this device land in the same network?\n    pass\n',
    hints: ['Inside the loop, use `to_int(ip) & mask` to find the network part of the address.', 'If the result is not equal to staff, the device is outside.', 'if to_int(ip) & mask != staff: and then quarantine(ip) on the next line. You can delete pass.'],
    solution: 'mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF\nstaff = to_int(network) & mask\nfor ip in devices:\n    if to_int(ip) & mask != staff:\n        quarantine(ip)',
    goals: w => [['Check every device', w.vars.devices.every(ip => w.d.seen[ip])], ['Quarantine every device outside the staff network', w.d.out.every(ip => w.d.q[ip])]],
    win: 'The staff network now holds staff devices only. If a guest phone picks up malware, it has a wall to get through first.',
    real: { cmd: 'python3 -c "import ipaddress as i; print(i.ip_address(\'10.20.5.9\') in i.ip_network(\'10.20.4.0/23\'))"', p: 'Python\'s built-in `ipaddress` module does this for you. Now you know what it does inside.', flip: 'Subnets usually pair with **VLANs**, which split one physical switch into several separate ones. An address range alone is a label. The firewall rule at the edge is what enforces it.', ref: 'RFC 4632 (CIDR); CIS Control 12' },
    quiz: [
      { q: 'How many addresses are in a /24?', a: ['24', '256', '65,536'], c: 1, why: '32 - 24 leaves 8 bits, and 2 to the power of 8 is 256. Two are reserved, so 254 are usable.' },
      { q: 'Which group is bigger?', a: ['/16', '/24', 'They are the same'], c: 0, why: 'A smaller prefix leaves more bits for devices. A /16 holds 65,536 addresses.' }]
  });
})();
