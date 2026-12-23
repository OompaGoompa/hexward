/* Chapter 5: On the wire. Advanced networking, W1 to W6. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const toInt = ip => ip.split('.').reduce((a, b) => a * 256 + +b, 0);

  /* A real IPv4 + TCP or UDP header as a list of bytes, with a correct IP checksum. */
  function packet(w, o) {
    const opt = o.opt || [], ihl = 5 + opt.length / 4, ip = o.src.split('.').map(Number), dst = o.dst.split('.').map(Number), hi = n => [n >> 8 & 255, n & 255], sport = w.int(20000, 60000);
    const l4 = o.proto === 17 ? [...hi(sport), ...hi(o.port), 0, 16, ...hi(w.int(1, 65000))] : [...hi(sport), ...hi(o.port), ...[0, 0, 0, 0].map(() => w.int(0, 255)), ...(o.flags & 16 ? [0, 0, 0, 0].map(() => w.int(0, 255)) : [0, 0, 0, 0]), 0x50, o.flags, ...hi(64240), ...hi(w.int(1, 65000)), 0, 0];
    const h = [0x40 | ihl, 0, ...hi(ihl * 4 + l4.length), ...hi(w.int(1, 65000)), 0x40, 0, w.int(48, 64), o.proto, 0, 0, ...ip, ...dst, ...opt];
    let sum = 0; for (let i = 0; i < h.length; i += 2) sum += h[i] * 256 + h[i + 1]; while (sum > 65535) sum = (sum & 65535) + (sum >>> 16); h[10] = (~sum >> 8) & 255; h[11] = ~sum & 255; return h.concat(l4);
  }
  window.rawPacket = packet;
  const hexLine = b => b.slice(0, 24).map(x => x.toString(16).padStart(2, '0')).join(' ') + ' ...', NOP = [1, 1, 1, 1], ALERT = [148, 4, 0, 23];

  mission({
    id: 'W1', name: 'Raw bytes', ch: 4, lvl: 6, pay: 700, client: 'Quayside Water Board',
    story: 'The water board swears nobody uses Telnet any more. You have a capture from the cable itself, with no friendly tool to explain it. Read the bytes and find out.',
    learn: [
      { h: 'Under every tool are bytes', p: 'Wireshark shows neat columns. The cable carries none of that. It carries **bytes**: numbers from 0 to 255 in a strict order. A **header** says which position means what. Tap the bytes and read one.', w: 'header' },
      { h: 'Positions you need', p: 'Counting starts at 0.\nByte `9`: the protocol. **6** is TCP, **17** is UDP.\nBytes `12` to `15`: the source address, one number per byte.\nBytes `16` to `19`: the destination address.', pre: 'p = [69, 0, 0, 40, 0, 0, 0, 0, 64, 6, 0, 0, 198, 51, 100, 7, 10, 0, 0, 5, 200, 10, 1, 187]', code: 'print(p[9])\nprint(p[12:16])   # [198, 51, 100, 7]' },
      { h: 'Where the TCP part starts', p: 'The IP header is usually 20 bytes, but it can carry **options** that make it longer. Its real length is in the lower half of byte 0, counted in groups of 4. Tools that assume 20 can be fooled.', pre: 'p = [69, 0, 0, 40, 0, 0, 0, 0, 64, 6, 0, 0, 198, 51, 100, 7, 10, 0, 0, 5, 200, 10, 1, 187]', code: 'start = (p[0] & 15) * 4' },
      { h: 'Two bytes make one port', p: 'One byte stops at 255 and ports go to 65535, so a port takes two bytes. The big one comes first: multiply it by 256 and add the second. This is called **network byte order**. The destination port sits 2 bytes into the TCP header.', pre: 'p = [69, 0, 0, 40, 0, 0, 0, 0, 64, 6, 0, 0, 198, 51, 100, 7, 10, 0, 0, 5, 200, 10, 1, 187]\nstart = 20', code: 'port = p[start + 2] * 256 + p[start + 3]\n# 1 * 256 + 187 = 443' },
      { h: 'Back to a readable address', p: 'Turn each number into text, then join them with dots. This is a **list comprehension**: a loop squeezed into one line.', pre: 'p = [69, 0, 0, 40, 0, 0, 0, 0, 64, 6, 0, 0, 198, 51, 100, 7, 10, 0, 0, 5, 200, 10, 1, 187]', code: 'src = ".".join([str(b) for b in p[12:16]])' }
    ],
    task: 'Each item in `capture` is one packet: a list of bytes. Find every **TCP** packet going to port 23 (Telnet) and `flag()` its source address. Some headers are longer than 20 bytes, and some packets are UDP.',
    vars: [['capture', 'a list of packets, each one a list of numbers from 0 to 255']],
    tools: { flag: { sig: 'flag(src)', doc: 'Marks an address as still using Telnet. Text, like "198.51.100.7".', fn: (w, ip) => { S(ip, 'flag', 'an address as text, like "198.51.100.7"'); const i = w.d.p.findIndex(q => q.src === ip); if (i < 0) { w.d.wrong = `No packet came from "${ip}".`; w.shake(); return null; } w.go(i); if (w.d.p[i].bad) { w.d.f[ip] = 1; w.badge(i, 'bad'); w.say(i, 'TELNET', 'coral'); } else { w.d.wrong = `${ip} was not using Telnet. ${w.d.p[i].why}`; w.badge(i, 'no'); } return null; } } },
    setup: w => {
      const n = w.sample(Array.from({ length: 240 }, (_, i) => i + 5), 12), K = [[6, 23, [], 1], [6, 23, NOP, 1], [6, 23, NOP.concat(NOP), 1], [6, 443, ALERT, 0, 'Its header has options, so the port is further along.'], [17, 23, [], 0, 'That packet is UDP, not TCP.'], [6, 443, [], 0], [6, 22, [], 0], [6, 5888, [], 0, 'Its port is 5888. Check which byte is the big one.'], [17, 53, [], 0], [6, 80, NOP, 0], [6, 443, [], 0], [6, 23, w.rnd() < 0.5 ? NOP : [], 1]];
      w.d.f = {}; w.d.p = w.shuffle(K).map(([proto, port, opt, bad, why], i) => ({ src: `198.51.100.${n[i]}`, proto, port, bad, why: why || `It went to port ${port}.`, raw: packet(w, { src: `198.51.100.${n[i]}`, dst: '10.0.0.20', proto, port, flags: 2, opt }) }));
      w.vars = { capture: w.d.p.map(q => q.raw) }; w.grid(w.d.p.map((q, i) => ({ id: i, sprite: 'packet', label: '#' + i, info: { bytes: hexLine(q.raw) } })), 4);
    },
    starter: 'for p in capture:\n    print(p[9], p[0] & 15, p[:24])\n',
    hints: ['Skip anything that is not TCP: if p[9] != 6: and then continue', 'Find where TCP starts: start = (p[0] & 15) * 4', 'Then port = p[start + 2] * 256 + p[start + 3], and compare it with 23.', 'Build the address with ".".join([str(b) for b in p[12:16]]) and pass it to flag().'],
    solution: 'for p in capture:\n    if p[9] != 6:\n        continue\n    start = (p[0] & 15) * 4\n    port = p[start + 2] * 256 + p[start + 3]\n    if port == 23:\n        flag(".".join([str(b) for b in p[12:16]]))',
    goals: w => [['Flag every Telnet user', w.d.p.every(q => !q.bad || w.d.f[q.src])], ['Flag nobody else', !w.d.wrong && Object.keys(w.d.f).length > 0, w.d.wrong || '']],
    win: 'Four pumps still take commands over Telnet, in plain text. You found them with nothing but arithmetic.',
    real: { cmd: 'tcpdump -nn -r capture.pcap "tcp dst port 23"', p: '`tcpdump` and **Wireshark** do this decoding for you. In Python, `struct.unpack("!HH", data[:4])` reads two ports at once, and the `!` means network byte order.', flip: 'Unusual options and tiny fragments are an old way to slip past simple filters. Many networks drop packets with IP options at the border, because ordinary traffic does not use them.', ref: 'RFC 791 (IPv4 header), RFC 9293 (TCP header)' },
    quiz: [
      { q: 'Two bytes read 1 and 187. Which port is that?', a: ['188', '443', '1187'], c: 1, why: '1 * 256 + 187 = 443, which is HTTPS.' },
      { q: 'Why read the header length instead of assuming 20?', a: ['It is faster', 'Options can make the header longer', 'UDP headers are shorter'], c: 1, why: 'With options in the way, byte 22 is no longer part of the port, and your check looks at the wrong place.' }]
  });

  mission({
    id: 'W2', name: 'Forged replies', ch: 4, lvl: 6, pay: 740, client: 'Calder Street Clinic',
    story: 'Logins at the clinic are leaking, yet every website shows the right address. Someone inside the building is telling the other machines a small, convincing lie.',
    learn: [
      { h: 'Two kinds of address', p: 'An IP address says where you are on the internet. A **MAC address** is burned into the network card and is used on the local cable. To send anything, a machine needs to know which MAC belongs to which IP.', art: [['pc', 'WHO HAS .1?'], ['>', 'ARP'], ['router', 'I DO: AA:01']] },
      { h: 'ARP believes everyone', p: '**ARP** finds that out by shouting the question to the whole room. The reply is accepted with no proof at all. Anyone can answer, and even an answer nobody asked for gets stored.' },
      { h: 'The man in the middle', p: 'An attacker replies "I am the router" to every machine. Their traffic now flows through the attacker, who reads it and passes it on. Nothing looks broken. This is **ARP spoofing**.', art: [['pc', 'VICTIM'], ['>', '', 'coral'], ['bug', 'I AM .1', 'coral'], ['>', '', 'coral'], ['router', 'THE REAL .1']] },
      { h: 'The switch knows the truth', p: 'When a machine joins, the switch can note which IP was given to which MAC. This is **DHCP snooping**. **Dynamic ARP Inspection** then checks each ARP reply against that list and drops the lies. You are about to write it.', code: 'if leases.get(reply["ip"]) == reply["mac"]:\n    return "forward"' },
      { h: 'Remember things between calls', p: 'A dict made **outside** the function survives from one call to the next. That lets you count strikes per port.', code: 'strikes = {}\n\ndef inspect(reply):\n    port = reply["port"]\n    strikes[port] = strikes.get(port, 0) + 1\n\ninspect({"port": 7})\ninspect({"port": 7})\nprint(strikes)' }
    ],
    task: 'Write `inspect(reply)`. It returns `"forward"` or `"drop"`.\n1. Replies from a port in `trusted_ports` are always forwarded.\n2. Otherwise the reply must match `leases`: this IP belongs to this MAC. If not, drop it.\n3. When a port has sent `3` bad replies, `shut_port()` it once.\nReplies may write the MAC in capitals. `leases` uses small letters.',
    vars: [['leases', 'the true MAC for each IP'], ['trusted_ports', 'cables that lead to other switches and servers']],
    tools: { shut_port: { sig: 'shut_port(port)', doc: 'Switches off one network socket.', fn: (w, p) => { Eng.need(p, 'number', 'shut_port', 'a port number'); if (!w.get(p)) return null; w.d.shut[p] = (w.d.shut[p] || 0) + 1; w.set(p, { dim: true }); w.badge(p, 'lock'); w.say(p, 'SHUT', 'mint'); if (p !== w.d.evil) w.lose(`Port ${p} belongs to someone who made fewer than 3 mistakes. You unplugged an honest user.`); return null; } } },
    defs: [['inspect(reply)', 'You write this. Each reply has "ip", "mac" and "port" (the socket it came from).']],
    setup: w => {
      const mac = () => 'aa:' + Array.from({ length: 5 }, () => w.int(16, 255).toString(16)).join(':'), ips = Array.from({ length: 8 }, (_, i) => '10.0.0.' + (i ? 10 + i * 3 + w.int(0, 2) : 1)), leases = {}; ips.forEach(ip => { leases[ip] = mac(); });
      const evil = w.int(2, 7), oops = evil === 7 ? 2 : evil + 1, e = leases[ips[evil]], g = ips[0]; Object.assign(w.d, { evil, shut: {}, right: 0, total: 0, bad: 0 });
      const good = i => ({ ip: ips[i], mac: w.rnd() < 0.4 ? leases[ips[i]].toUpperCase() : leases[ips[i]], port: i, ok: 1 }), lie = ip => ({ ip, mac: e, port: evil, ok: 0 });
      const rest = w.shuffle([1, 2, 3, 4, 5, 6, 7].filter(i => i !== evil)).map(good); const L = [good(0), rest[0], good(evil), lie(g), rest[1], { ip: '10.0.0.200', mac: mac(), port: 1, ok: 1 }, { ip: '10.0.0.77', mac: leases[ips[oops]], port: oops, ok: 0 }, rest[2], lie(ips[oops]), rest[3], lie(g), rest[4], good(0), lie(g), rest[5], lie(g)];
      w.d.list = L; w.vars = { leases, trusted_ports: [0, 1] };
      w.grid(ips.map((ip, i) => ({ id: i, sprite: i === 0 ? 'router' : i === 1 ? 'server' : w.pick(['pc', 'laptop', 'printer']), label: 'PORT ' + i, info: { port: i, ip, mac: leases[ip], trusted: i < 2 } })), 4, { hub: 1 }); w.hub({ sprite: 'switch', info: { device: 'The clinic\'s switch' } });
    },
    after: function* (w, call) {
      for (const q of w.d.list) {
        if (w.d.shut[q.port]) continue; w.zap(q.port, q.ok ? 'sky' : 'coral'); const r = yield* call('inspect', [{ ip: q.ip, mac: q.mac, port: q.port }]); if (w.fail) return; w.d.total++; if (!q.ok && q.port === w.d.evil) w.d.bad++;
        const want = q.ok ? 'forward' : 'drop'; if (r === want) { w.d.right++; w.badge(q.port, q.ok ? 'ok' : 'no'); } else { w.badge(q.port, 'bad'); w.lose(r !== 'forward' && r !== 'drop' ? `inspect() must return "forward" or "drop", not ${JSON.stringify(r)}.` : q.ok ? `You dropped an honest reply: ${q.ip} is at ${q.mac}, from port ${q.port}.` : `You forwarded a lie from port ${q.port}: it says ${q.ip} is at ${q.mac}.`); return; }
        if (w.d.bad >= 3 && !w.d.shut[w.d.evil]) { w.lose(`Port ${w.d.evil} has now sent 3 forged replies and is still plugged in. Count strikes per port and call shut_port().`); return; } yield { tool: 'arp' };
      }
    },
    starter: 'strikes = {}\n\ndef inspect(reply):\n    print(reply)\n    return "forward"\n',
    hints: ['Start with the easy case: if reply["port"] in trusted_ports: return "forward"', 'Compare in small letters: leases.get(reply["ip"]) == reply["mac"].lower()', 'If you get past both checks it is a lie: add 1 to strikes for that port.', 'if strikes[port] == 3: shut_port(port). Using == instead of >= makes it happen once.'],
    solution: 'strikes = {}\n\ndef inspect(reply):\n    port = reply["port"]\n    if port in trusted_ports:\n        return "forward"\n    if leases.get(reply["ip"]) == reply["mac"].lower():\n        return "forward"\n    strikes[port] = strikes.get(port, 0) + 1\n    if strikes[port] == 3:\n        shut_port(port)\n    return "drop"',
    goals: w => [['Judge every reply correctly', w.d.total > 0 && w.d.right === w.d.total], ['Unplug the forger', w.d.shut[w.d.evil] === 1, 'Shut the port once, at the third bad reply.']],
    win: 'The forger was a small box taped under a waiting room chair. The switch now checks every answer, so the next one will not work either.',
    real: { cmd: 'ip dhcp snooping vlan 10\nip arp inspection vlan 10', p: 'Those are the Cisco commands. DAI checks ARP packets from untrusted ports against the DHCP snooping table. Devices with fixed addresses need an entry of their own, or they get dropped.', flip: 'Encryption is the second wall. With HTTPS or SSH, a man in the middle sees scrambled data and cannot fake the certificate. Look for one MAC claiming several IPs when you hunt for this.', ref: 'RFC 826 (ARP); MITRE ATT&CK T1557.002 ARP Cache Poisoning; Cisco Dynamic ARP Inspection guide' },
    quiz: [
      { q: 'Why does ARP spoofing work at all?', a: ['ARP is encrypted badly', 'ARP replies are accepted without any proof', 'Switches are slow'], c: 1, why: 'The protocol is from 1982 and trusts everyone on the cable.' },
      { q: 'What does the switch compare each ARP reply with?', a: ['The list of leases it saw being handed out', 'The DNS records', 'The firewall rules'], c: 0, why: 'DHCP snooping builds that list. ARP inspection uses it.' }]
  });

  mission({
    id: 'W3', name: 'Stolen routes', ch: 4, lvl: 7, pay: 800, client: 'Fernhill Exchange',
    story: 'Half the customers of this internet provider vanished for eleven minutes last night. Their traffic was not blocked. It was politely delivered to the wrong country.',
    learn: [
      { h: 'How a router chooses', p: 'A router holds a table of networks and where to send each one. Often several entries fit the same address. The rule is simple: the **longest prefix wins**. A /25 is more specific than a /24, so it beats it. The route `0.0.0.0/0` fits everything and wins only when nothing else does.' },
      { h: 'The internet is held together by announcements', p: 'Big networks are called **autonomous systems**, and each has a number (an **ASN**). They tell each other "I can reach these addresses" using a protocol called **BGP**. By default, neighbours believe it.', art: [['globe', 'AS 64501'], ['>', 'I HAVE .0/24'], ['router', 'YOU'], ['<', 'NO, ME: /25', 'coral'], ['bug', 'AS 64510', 'coral']] },
      { h: 'Hijack', p: 'If somebody announces a more specific piece of your network, traffic goes to them instead of you. It happens by accident and on purpose. It has been used to steal cryptocurrency and to take whole services offline.' },
      { h: 'Signed permission slips', p: 'A **ROA** is a signed record: "this block may be announced by this ASN, no smaller than this". Checking routes against ROAs is called **route origin validation**. A route is:\n**valid** if a ROA covers it, the ASN matches and the prefix is not longer than `max`.\n**invalid** if a ROA covers it and none matches.\n**not found** if no ROA covers it. You keep those.' },
      { h: 'Is this inside that?', p: 'Contract E again: keep only the network bits and compare. A block covers another when it is at least as wide and the network bits agree.', code: 'def inside(ip, net, prefix):\n    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF\n    return to_int(ip) & mask == to_int(net)\n\nprint(inside("10.0.0.5", "10.0.0.0", 24))\nprint(inside("10.0.1.5", "10.0.0.0", 24))' }
    ],
    task: 'Two jobs.\n1. Check each route in `routes` against `roas`. `reject()` the id of every **invalid** one. Keep valid and not-found routes.\n2. Write `next_hop(ip)`. Of the routes you kept, it returns the `"via"` of the most specific one that contains the address.',
    vars: [['routes', 'announcements: "id", "net", "prefix", "origin" (an ASN) and "via"'], ['roas', 'signed records: "net", "prefix", "max" and "asn"']],
    tools: {
      to_int: { sig: 'to_int(ip)', doc: 'Turns an address into one 32-bit number.', fn: (w, ip) => { S(ip, 'to_int', 'an address'); return toInt(ip); } },
      reject: { sig: 'reject(id)', doc: 'Throws one announcement away.', fn: (w, id) => { S(id, 'reject', 'a route id'); const r = w.d.r.find(q => q.id === id); if (!r) return null; w.go(r.via); w.d.rej[id] = 1; if (r.bad) { w.badge(r.via, 'no'); w.say(r.via, 'REJECTED', 'mint'); } else w.lose(`Route ${id} (${r.net}/${r.prefix} from AS ${r.origin}) is ${r.nf ? 'not covered by any ROA, so it is "not found" and you keep it' : 'valid'}. You cut off real customers.`); return null; } }
    },
    defs: [['next_hop(ip)', 'You write this. Return the "via" of the best remaining route.']],
    setup: w => {
      const as = w.sample([64496, 64497, 64498, 64499, 64500, 64501, 64502, 64503, 64504, 64505], 5), evil = w.pick([64506, 64507, 64508, 64509, 64510]), via = w.shuffle(['north', 'south', 'coast', 'metro']), blocks = w.shuffle(['198.51.100', '203.0.113', '192.0.2']), hi = w.pick([0, 128]), n = w.int(2, 40) * 4;
      const [A, B, C] = blocks, R = [
        { net: '0.0.0.0', prefix: 0, origin: as[4], via: via[0], nf: 1 }, { net: A + '.0', prefix: 24, origin: as[0], via: via[1] }, { net: B + '.0', prefix: 24, origin: as[1], via: via[2] }, { net: B + '.' + hi, prefix: 25, origin: as[1], via: via[3] }, { net: C + '.0', prefix: 24, origin: as[2], via: via[0] },
        { net: `10.${n}.0.0`, prefix: 16, origin: as[3], via: via[1], nf: 1 }, { net: `10.${n}.${w.int(1, 60) * 4}.0`, prefix: 22, origin: as[3], via: via[2], nf: 1 },
        { net: A + '.' + w.pick([0, 128]), prefix: 25, origin: evil, via: 'mystery', bad: 1 }, { net: C + '.0', prefix: 24, origin: evil, via: 'mystery', bad: 1 }, { net: C + '.' + w.pick([0, 64, 128, 192]), prefix: 26, origin: as[2], via: 'mystery', bad: 1 }];
      w.d.r = w.shuffle(R).map((r, i) => Object.assign(r, { id: 'r' + (i + 1) })); w.d.rej = {}; w.d.right = 0;
      w.vars = { routes: w.d.r.map(r => ({ id: r.id, net: r.net, prefix: r.prefix, origin: r.origin, via: r.via })), roas: w.shuffle([{ net: A + '.0', prefix: 24, max: 24, asn: as[0] }, { net: B + '.0', prefix: 24, max: 25, asn: as[1] }, { net: C + '.0', prefix: 24, max: 24, asn: as[2] }]) };
      const best = ip => { let b = null; w.d.r.forEach(r => { const size = 2 ** (32 - r.prefix), s = toInt(r.net), x = toInt(ip); if (!r.bad && x >= s && x < s + size && (!b || r.prefix > b.prefix)) b = r; }); return b.via; };
      const sub = R[6].net.split('.'); w.d.t = w.shuffle([A + '.' + w.int(1, 120), A + '.' + w.int(130, 250), B + '.' + w.int(1, 120), B + '.' + w.int(130, 250), C + '.' + w.int(1, 120), C + '.' + w.int(130, 250), `10.${n}.${sub[2]}.${w.int(1, 250)}`, `10.${n}.${+sub[2] + 3}.9`, `10.${n}.0.9`, '172.20.1.9']).map(ip => ({ ip, via: best(ip) }));
      w.grid(['north', 'south', 'coast', 'metro', 'mystery'].map(v => ({ id: v, sprite: v === 'mystery' ? 'question' : 'globe', label: v, info: { neighbour: v, announces: w.d.r.filter(r => r.via === v).map(r => `${r.net}/${r.prefix}`).join(', ') } })), 5, { hub: 1 }); w.hub({ sprite: 'router', info: { device: 'Your border router' } });
    },
    after: function* (w, call) { for (const q of w.d.t) { const r = yield* call('next_hop', [q.ip]); if (w.fail) return; if (w.get(r)) { w.zap(r, r === q.via ? 'mint' : 'coral'); w.say(r, q.ip, r === q.via ? 'cream' : 'coral'); } if (r === q.via) w.d.right++; else { w.lose(`A packet for ${q.ip} should leave through "${q.via}". You sent it to ${r === null ? 'nowhere' : JSON.stringify(r)}.`); return; } yield { tool: 'route' }; } },
    starter: 'def inside(ip, net, prefix):\n    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF\n    return to_int(ip) & mask == to_int(net)\n\nfor r in routes:\n    print(r["id"], r["net"], r["prefix"], r["origin"], r["via"])\nfor roa in roas:\n    print(roa)\n\ndef next_hop(ip):\n    return "north"\n',
    hints: ['For each route, set covered = False and valid = False, then loop over the ROAs.', 'A ROA covers the route when r["prefix"] >= roa["prefix"] and inside(r["net"], roa["net"], roa["prefix"]).', 'It is also valid when r["origin"] == roa["asn"] and r["prefix"] <= roa["max"].', 'if covered and not valid: reject it. Otherwise append the route to a list called kept.', 'In next_hop, go through kept and remember the matching route with the biggest prefix.'],
    solution: 'def inside(ip, net, prefix):\n    mask = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF\n    return to_int(ip) & mask == to_int(net)\n\nkept = []\nfor r in routes:\n    covered = False\n    valid = False\n    for roa in roas:\n        if r["prefix"] >= roa["prefix"] and inside(r["net"], roa["net"], roa["prefix"]):\n            covered = True\n            if r["origin"] == roa["asn"] and r["prefix"] <= roa["max"]:\n                valid = True\n    if covered and not valid:\n        reject(r["id"])\n    else:\n        kept.append(r)\n\ndef next_hop(ip):\n    best = None\n    for r in kept:\n        if inside(ip, r["net"], r["prefix"]):\n            if best == None or r["prefix"] > best["prefix"]:\n                best = r\n    return best["via"]',
    goals: w => [['Reject every invalid route', w.d.r.every(r => !r.bad || w.d.rej[r.id])], ['Send all 10 packets the right way', w.d.right === 10]],
    win: 'Three forged announcements, all from the same quiet neighbour. The customers are back, and the lie no longer works here.',
    real: { cmd: 'rpki-client && bgpctl show rib 198.51.100.0/24 detail', p: 'Large networks run a validator that downloads every published ROA and feeds the results to their routers, which drop invalid routes. You can look up any prefix on public sites such as RIPEstat.', flip: 'Origin validation catches the wrong ASN. It does not catch someone who forges the whole path, including your ASN, inside the allowed length. That is why `max` should be as tight as possible.', ref: 'RFC 6811 (origin validation), RFC 9319 (tight maxLength), RFC 4271 (BGP)' },
    quiz: [
      { q: '10.0.0.0/8 and 10.4.0.0/16 both contain 10.4.1.1. Which one is used?', a: ['The /8, because it is bigger', 'The /16, because it is more specific', 'Whichever arrived first'], c: 1, why: 'The longest matching prefix always wins.' },
      { q: 'No ROA covers a route. What do you do?', a: ['Reject it as invalid', 'Keep it, it is "not found"', 'Block its ASN'], c: 1, why: 'Large parts of the internet have no ROA yet. Rejecting those would cut off real networks.' }]
  });

  mission({
    id: 'W4', name: 'Half open', ch: 4, lvl: 6, pay: 760, client: 'Starling Tickets',
    story: 'Ten minutes before a big concert goes on sale, the ticket site stops answering. The log is full of handshakes that never finished. Two different things cause that, and they need opposite answers.',
    learn: [
      { h: 'A handshake left hanging', p: 'Remember SYN, SYN-ACK, ACK. If the last ACK never comes, the server waits with a **half-open** connection and keeps a small piece of memory for it. A few are normal: people lose signal.' },
      { h: 'Cause one: a port scan', p: 'One source sends a SYN to many different ports, sees who answers and never finishes. The pattern is **one source, many ports**. It is a real address, because the scanner wants to read the replies. Blocking it works.', art: [['bug', 'ONE SOURCE', 'coral'], ['>', '', 'coral'], ['door', '21'], ['door', '22'], ['door', '23'], ['door', '25']] },
      { h: 'Cause two: a SYN flood', p: 'Thousands of SYNs hit one port, to fill the server\'s memory. The source addresses are usually **forged**, so each one appears once. The pattern is **many sources, one port**. Blocking the addresses is useless and hits innocent people.', art: [['globe', '???'], ['globe', '???'], ['globe', '???'], ['>', '', 'coral'], ['opendoor', '443']] },
      { h: 'SYN cookies', p: 'The clever fix: do not remember half-open connections at all. The server hides the details inside the number it sends back. A real visitor returns that number in the ACK, and the server rebuilds the connection from it. A forged address never answers, and costs nothing.' },
      { h: 'Group things with a dict of sets', p: 'A **set** ignores doubles, so it counts *different* things. `setdefault` creates an empty one the first time a key shows up.', pre: 'flows = [{"src": "198.51.100.7", "port": 22}, {"src": "198.51.100.7", "port": 80}, {"src": "10.0.0.5", "port": 443}]', code: 'ports = {}\nfor f in flows:\n    ports.setdefault(f["src"], set()).add(f["port"])\nprint(len(ports["198.51.100.7"]))' }
    ],
    task: 'Look only at `flows` whose `"state"` is `"half"`.\n1. A source with half-open connections to `scan_ports` or more **different** ports is a scanner: `block()` it.\n2. A port with half-open connections from `flood_sources` or more **different** sources is being flooded: turn on `syn_cookies()` for that port.',
    vars: [['flows', 'connections: "src", "port" and "state" ("half" or "full")'], ['scan_ports', 'how many different ports make a scan'], ['flood_sources', 'how many different sources make a flood']],
    tools: {
      block: { sig: 'block(src)', doc: 'Drops everything from one address.', fn: (w, ip) => { S(ip, 'block', 'an address'); w.d.b[ip] = 1; w.go('fw'); w.say('fw', 'BLOCK ' + ip.split('.').pop(), 'mint'); if (!w.d.scan.includes(ip)) w.lose(w.d.flood.has(ip) ? `${ip} is one of the forged addresses in the flood. Its real owner did nothing, and the attacker will use another in a second.` : `${ip} is an ordinary visitor.`); return null; } },
      syn_cookies: { sig: 'syn_cookies(port)', doc: 'Stops remembering half-open connections on that port.', fn: (w, p) => { Eng.need(p, 'number', 'syn_cookies', 'a port number'); w.d.c[p] = 1; if (w.get(p)) { w.go(p); w.badge(p, p === w.d.port ? 'ok' : 'warn'); w.say(p, 'COOKIES ON', p === w.d.port ? 'mint' : 'yellow'); } return null; } }
    },
    setup: w => {
      const P = [22, 25, 80, 443, 445, 3306, 3389, 8080], pub = () => `198.51.100.${w.int(1, 254)}`, scan = ['203.0.113.' + w.int(2, 120), '203.0.113.' + w.int(130, 250)], port = w.pick([80, 443]), other = port === 80 ? 443 : 80, F = []; w.d.flood = new Set(); Object.assign(w.d, { b: {}, c: {}, scan, port });
      scan.forEach(s => w.shuffle(P.concat([21, 23, 53, 110, 143, 5900])).slice(0, w.int(10, 13)).forEach(p => F.push({ src: s, port: p, state: 'half' })));
      while (w.d.flood.size < 34) w.d.flood.add(`100.64.${w.int(0, 255)}.${w.int(1, 254)}`); w.d.flood.forEach(s => F.push({ src: s, port, state: 'half' }));
      const lag = '198.51.100.' + w.int(1, 60); for (let i = 0; i < 14; i++) F.push({ src: lag, port: other, state: 'half' }); for (let i = 0; i < 5; i++) F.push({ src: pub(), port: other, state: 'half' });
      const mon = '10.0.0.' + w.int(5, 60); P.concat([21, 53, 110, 143]).forEach(p => F.push({ src: mon, port: p, state: 'full' })); const crowd = new Set(); while (crowd.size < 28) crowd.add(pub()); crowd.forEach(s => F.push({ src: s, port: other, state: 'full' }));
      w.vars = { flows: w.shuffle(F), scan_ports: 10, flood_sources: 20 };
      w.grid(P.map(p => ({ id: p, sprite: p === 80 || p === 443 ? 'opendoor' : 'door', label: String(p), info: { port: p } })), 4, { hub: 1 }); w.add({ id: 'fw', x: 100, y: 14, sprite: 'wall', label: '', info: { device: 'Edge firewall' } }); w.add({ id: 'net', x: 30, y: 14, sprite: 'globe', label: '' }); w.links.push({ a: 'net', b: 'fw', h: 1 }); w.bot = { x: 170, y: 14 };
    },
    starter: 'by_source = {}\nby_port = {}\n\nfor f in flows:\n    if f["state"] == "half":\n        by_source.setdefault(f["src"], set()).add(f["port"])\n        # do the same the other way round for by_port\n\nprint(by_source)\n',
    hints: ['The other way round: by_port.setdefault(f["port"], set()).add(f["src"])', 'Then loop over by_source: for src in by_source: and check len(by_source[src]) >= scan_ports', 'Do the same with by_port, flood_sources and syn_cookies(port).'],
    solution: 'by_source = {}\nby_port = {}\nfor f in flows:\n    if f["state"] == "half":\n        by_source.setdefault(f["src"], set()).add(f["port"])\n        by_port.setdefault(f["port"], set()).add(f["src"])\n\nfor src in by_source:\n    if len(by_source[src]) >= scan_ports:\n        block(src)\nfor port in by_port:\n    if len(by_port[port]) >= flood_sources:\n        syn_cookies(port)',
    goals: w => [['Block both scanners', w.d.scan.every(s => w.d.b[s])], ['Protect the flooded port', w.d.c[w.d.port]], ['Leave the healthy ports alone', Object.keys(w.d.c).length === 1 && w.d.c[w.d.port], 'You switched on cookies where there was no flood.']],
    win: 'Tickets went on sale two minutes late. The flood is still running. Nobody notices it any more.',
    real: { cmd: 'sysctl -w net.ipv4.tcp_syncookies=1', p: 'Linux has SYN cookies built in and uses them when the queue fills up. `ss -n state syn-recv` lists half-open connections on a live server.', flip: 'Cookies protect the server\'s memory, not the cable. If the flood fills your whole internet line, only your provider or a DDoS service can absorb it. Arrange that before you need it.', ref: 'RFC 4987 (SYN flooding); MITRE ATT&CK T1498.001 Direct Network Flood, T1046 Network Service Discovery' },
    quiz: [
      { q: 'Half-open connections from 5,000 addresses, all to port 443. What helps?', a: ['Block all 5,000 addresses', 'Turn on SYN cookies', 'Close port 443'], c: 1, why: 'The addresses are almost certainly forged. Closing 443 would do the attacker\'s job for them.' },
      { q: 'Why does a scanner normally use its real address?', a: ['Forging is illegal', 'It needs to see the replies', 'Firewalls require it'], c: 1, why: 'A reply to a forged address goes to somebody else, so the scan would learn nothing.' }]
  });

  mission({
    id: 'W5', name: 'Hidden tunnel', ch: 4, lvl: 7, pay: 820, client: 'Merrow Research',
    story: 'The lab blocks every way out except the web proxy and DNS. Designs are leaking anyway. Something is being whispered through the one protocol nobody watches.',
    learn: [
      { h: 'DNS gets through almost anywhere', p: 'Without DNS nothing works, so most firewalls allow it without a second look. A resolver passes your question on to whichever server owns the name. Whoever owns that server reads the question.' },
      { h: 'Data hidden in the question', p: 'Cut a secret into pieces, encode each piece and ask for `4d5a9000.tunnel.example`. The answer does not matter. The **question** carried the data out. This is **DNS tunnelling**.', art: [['server', 'SECRET'], ['>', '4D5A90...', 'coral'], ['sign', 'RESOLVER'], ['>', '4D5A90...', 'coral'], ['bug', 'THEIR DNS', 'coral']] },
      { h: 'What it looks like', p: 'Every question must be new, or the cache answers it and nothing arrives. So you see **many different** names under one domain. Attackers want speed, so the names are also **long**. Neither is proof on its own: image hosts use many short names, and some checks use one very long one.' },
      { h: 'Take a name apart', p: '`split(".")` gives a list. `parts[0]` is the first label. `parts[-2:]` is the last two, which join back into the domain. Real tools use a list of public suffixes, because `co.uk` has two parts of its own.', code: 'parts = "a1b2.tunnel.example".split(".")\nprint(parts[0])\nprint(".".join(parts[-2:]))' },
      { h: 'Averages', p: 'Add up the lengths and divide by how many there are.', pre: 'labels = ["www", "a8f3k2m9x7q4", "mail"]', code: 'lengths = [len(x) for x in labels]\naverage = sum(lengths) / len(lengths)\nprint(lengths, average)' }
    ],
    task: 'Group `queries` by domain (the last two parts of `"name"`). A domain is a tunnel when it has `many` or more **different** first labels **and** their average length is `long` or more.\nFor each tunnel, `block_domain()` it and `isolate()` every host that used it.',
    vars: [['queries', 'DNS questions: "host" and "name"'], ['many', 'how many different labels are suspicious'], ['long', 'the average length that is suspicious']],
    tools: {
      block_domain: { sig: 'block_domain(domain)', doc: 'Stops answering questions about that domain.', fn: (w, d) => { S(d, 'block_domain', 'a domain'); w.d.b[d] = 1; w.go('hub'); w.say('hub', 'BLOCK ' + d.split('.')[0], d === w.d.evil ? 'mint' : 'coral'); if (d !== w.d.evil) w.lose(`"${d}" is not a tunnel. ${w.d.note[d] || 'Check how you cut the domain out of the name.'}`); return null; } },
      isolate: { sig: 'isolate(host)', doc: 'Takes one machine off the network.', fn: (w, h) => { S(h, 'isolate', 'a host name'); if (!w.get(h)) return null; w.go(h); w.d.i[h] = 1; if (w.d.hosts.includes(h)) { w.set(h, { dim: true }); w.badge(h, 'lock'); w.say(h, 'ISOLATED', 'mint'); } else w.lose(`${h} never used the tunnel.`); return null; } }
    },
    setup: w => {
      const H = Array.from({ length: 8 }, (_, i) => 'lab-' + (i + 1)), hx = n => Array.from({ length: n }, () => w.int(0, 15).toString(16)).join(''), evil = w.pick(['sync-cloud', 'timesvc', 'fontpack', 'statping']) + '.example', bad = w.sample(H, 2), Q = []; Object.assign(w.d, { evil, hosts: bad, b: {}, i: {}, note: { 'pictures.example': 'It uses many names, but they are short. It is an image host.', 'mailcheck.example': 'Its names are long, but there are only a few. It is a mail setting.' } });
      for (let i = 0; i < 26; i++) Q.push([bad[i % 2], hx(w.int(34, 52)) + '.' + evil]); for (let i = 0; i < 24; i++) Q.push([w.pick(H), `i${100 + i}.pictures.example`]); const long = [1, 2, 3].map(() => hx(48)); for (let i = 0; i < 12; i++) Q.push([w.pick(H), long[i % 3] + '.mailcheck.example']);
      ['www.news.example', 'mail.merrow.example', 'files.merrow.example', 'www.weather.example', 'login.merrow.example', 'cdn.news.example'].forEach(n => { for (let i = 0; i < 6; i++) Q.push([w.pick(H), n]); });
      w.vars = { queries: w.shuffle(Q).map(([host, name]) => ({ host, name })), many: 15, long: 25 }; w.grid(H.map(h => ({ id: h, sprite: w.pick(['pc', 'laptop', 'server']), label: h, info: { host: h, questions: Q.filter(q => q[0] === h).length } })), 4, { hub: 1 }); w.hub({ sprite: 'sign', info: { device: 'DNS resolver' } });
    },
    starter: 'labels = {}\nhosts = {}\n\nfor q in queries:\n    parts = q["name"].split(".")\n    domain = ".".join(parts[-2:])\n    # collect the different labels and hosts for each domain\n\nprint(labels)\n',
    hints: ['Use sets: labels.setdefault(domain, set()).add(parts[0]), and the same for hosts with q["host"].', 'Then for domain in labels: work out average = sum([len(x) for x in labels[domain]]) / len(labels[domain])', 'Both must be true: len(labels[domain]) >= many and average >= long', 'Inside that if: block_domain(domain), then a loop: for h in hosts[domain]: isolate(h)'],
    solution: 'labels = {}\nhosts = {}\nfor q in queries:\n    parts = q["name"].split(".")\n    domain = ".".join(parts[-2:])\n    labels.setdefault(domain, set()).add(parts[0])\n    hosts.setdefault(domain, set()).add(q["host"])\n\nfor domain in labels:\n    names = labels[domain]\n    average = sum([len(x) for x in names]) / len(names)\n    if len(names) >= many and average >= long:\n        block_domain(domain)\n        for host in hosts[domain]:\n            isolate(host)',
    goals: w => [['Block the tunnel', w.d.b[w.d.evil]], ['Isolate every host that used it', w.d.hosts.every(h => w.d.i[h])]],
    win: 'Two lab machines had been spelling out blueprints, 40 letters at a time, to a domain that pretends to be a font service.',
    real: { cmd: 'zeek -r capture.pcap && cat dns.log | zeek-cut id.orig_h query', p: '**Zeek** writes one line per DNS question, ready for exactly this kind of script. Many teams also measure **entropy**, which is how random the letters look.', flip: 'Make every machine use your own resolver and block port 53 to everywhere else. Watch encrypted DNS as well: a program that brings its own DNS over HTTPS skips your log completely.', ref: 'MITRE ATT&CK T1071.004 (DNS), T1572 (Protocol Tunneling), T1048 (Exfiltration Over Alternative Protocol)' },
    quiz: [
      { q: 'Why must every tunnelled question be different?', a: ['To confuse people', 'A repeated one would be answered from the cache', 'DNS bans repeats'], c: 1, why: 'A cached answer never reaches the attacker\'s server, so the data would go nowhere.' },
      { q: 'A domain has 400 different names, all like i103. Most likely?', a: ['A tunnel', 'An image or content host', 'A broken resolver'], c: 1, why: 'Short, orderly names carry almost no data. Look for many **and** long.' }]
  });

  mission({
    id: 'W6', name: 'Operation Undertow', ch: 4, lvl: 8, pay: 1300, boss: 'eel', client: 'Quayside Water Board',
    story: 'The Glass Eel is back at the water board, slipping packets through a firewall that trusts what they claim to be. There is no product to buy in time. You will write the firewall, from raw bytes up, while the attack is running.',
    learn: [
      { h: 'Who you are up against', p: 'The **Glass Eel** hides inside normal-looking traffic: forged senders, impossible packets, and a scan so slow that no single minute looks odd. Everything you need is in contracts W1 to W5.', foe: 'eel' },
      { h: 'Packets that lie about home', p: 'These packets arrive from the **internet**. A private source address there (`10.`, `172.16.` to `172.31.`, `192.168.`) is impossible, so it is forged. Dropping it is called **ingress filtering**.', pre: 'p = [69, 0, 0, 40, 0, 0, 0, 0, 64, 6, 0, 0, 172, 20, 4, 9, 10, 0, 0, 5]', code: 'if p[12] == 172 and 16 <= p[13] <= 31:\n    print("forged")' },
      { h: 'Packets that cannot exist', p: 'TCP flags live in one byte, 13 bytes into the TCP header. FIN is 1, SYN is 2, RST 4, PSH 8, ACK 16. SYN means "start" and FIN means "finish", so both together is nonsense. So is no flag at all. Scanners send these to see how a system reacts. Tap the flags.', w: 'flags' },
      { h: 'The slow scan', p: 'Keep a set of ports for each source. When a source has tried `limit` different ports, everything it sends is dropped from then on, even to allowed ports.' },
      { h: 'Build it in layers', p: 'Write small helper functions and test each one with `print()`. Decide the order of the checks before you write them. Take your time: a boss contract is allowed to take a few evenings.' }
    ],
    task: 'Write `inspect(p)`. `p` is one raw packet from the internet side, TCP (6) or UDP (17). Return `"pass"` or `"drop"`, checking in this order:\n1. A private source address: drop.\n2. Add the destination port to the set for this source. If the source has now tried `limit` or more different ports: drop.\n3. TCP with SYN and FIN both set, or with no flags at all: drop.\n4. The port is not in `allowed["tcp"]` or `allowed["udp"]`, whichever fits: drop.\n5. Otherwise: pass.',
    vars: [['allowed', 'the ports that are open, for "tcp" and for "udp"'], ['limit', 'how many different ports make a scan']],
    tools: {}, defs: [['inspect(p)', 'You write this. p is a list of bytes, like in W1.']],
    setup: w => {
      const pub = () => `198.51.100.${w.int(1, 254)}`, allowed = { tcp: w.sample([25, 80, 443, 8443, 993], 3), udp: w.sample([53, 123, 500], 2) }, limit = w.int(4, 5), ok = () => w.rnd() < 0.7 ? { proto: 6, port: w.pick(allowed.tcp), flags: w.pick([2, 16, 24, 17]) } : { proto: 17, port: w.pick(allowed.udp) }; const L = [], push = (src, o, why) => L.push(Object.assign({ src, dst: '192.0.2.10', opt: w.rnd() < 0.3 ? NOP : [], why }, o));
      const eel = '203.0.113.' + w.int(2, 250), far = w.pick(['172.32.', '172.15.']) + w.int(1, 250) + '.' + w.int(1, 250), near = w.pick(['192.167.', '192.169.', '11.0.']) + w.int(1, 250) + '.9';
      const scan = w.sample([21, 22, 23, 110, 139, 445, 1433, 3306, 5900], limit - 1).concat(allowed.tcp.slice(0, 2)); const quiet = []; for (let i = 0; i < 7; i++) quiet.push([pub(), ok(), 'ordinary visitor']); quiet.push([far, ok(), 'a public address that only looks private'], [near, ok(), 'a public address that only looks private']);
      [`10.${w.int(1, 250)}.0.9`, `172.${w.int(16, 31)}.4.4`, `192.168.${w.int(1, 250)}.7`].forEach(s => quiet.push([s, ok(), 'a private source from the internet']));
      quiet.push([pub(), { proto: 6, port: allowed.tcp[0], flags: 3 }, 'SYN and FIN together'], [pub(), { proto: 6, port: allowed.tcp[1], flags: 0 }, 'no flags at all'], [pub(), { proto: 6, port: allowed.tcp[1], flags: 43 }, 'SYN and FIN together, with more flags on top'], [pub(), { proto: 6, port: w.pick([3389, 23, 445]), flags: 2 }, 'a closed port'], [pub(), { proto: 17, port: allowed.tcp[0] }, 'a TCP port, but over UDP'], [pub(), { proto: 6, port: allowed.udp[0], flags: 2 }, 'a UDP port, but over TCP']);
      const q = w.shuffle(quiet); scan.forEach((port, i) => { q.slice(i * 3, i * 3 + 3).forEach(z => push(...z)); push(eel, { proto: 6, port, flags: 2 }, 'the slow scanner'); }); q.slice(scan.length * 3).forEach(z => push(...z)); push(eel, { proto: 6, port: allowed.tcp[2], flags: 16 }, 'the slow scanner, now on an allowed port');
      /* the answer key follows the five rules */
      const seen = {}; L.forEach(o => { const a = o.src.split('.').map(Number), priv = a[0] === 10 || (a[0] === 172 && a[1] >= 16 && a[1] <= 31) || (a[0] === 192 && a[1] === 168); if (priv) { o.want = 'drop'; return; } const s = seen[o.src] = seen[o.src] || new Set(); s.add(o.port); if (s.size >= limit) { o.want = 'drop'; return; } if (o.proto === 6 && (o.flags === 0 || (o.flags & 3) === 3)) { o.want = 'drop'; return; } o.want = (o.proto === 6 ? allowed.tcp : allowed.udp).includes(o.port) ? 'pass' : 'drop'; });
      w.d.l = L.map(o => ({ raw: packet(w, o), want: o.want, why: o.why, src: o.src, port: o.port, proto: o.proto })); w.d.right = 0; w.vars = { allowed, limit };
      w.add({ id: 'net', x: 22, y: 66, sprite: 'globe', label: 'NET', info: { side: 'the internet' } }); w.add({ id: 'fw', x: 100, y: 66, sprite: 'wall', label: 'YOUR CODE', info: { rules: 'whatever you return' } }); w.add({ id: 'srv', x: 176, y: 66, sprite: 'server', label: 'PUMPS', info: { client: 'Quayside Water Board' } }); w.links.push({ a: 'net', b: 'fw', h: 1 }, { a: 'fw', b: 'srv', h: 1 }); w.bot = { x: 100, y: 36 };
    },
    after: function* (w, call) {
      for (const [i, q] of w.d.l.entries()) {
        const r = yield* call('inspect', [q.raw]); if (w.fail) return; w.zap('net', q.want === 'pass' ? 'sky' : 'coral'); w.say('fw', `${q.proto === 6 ? 'TCP' : 'UDP'} ${q.port}`, q.want === 'pass' ? 'cream' : 'coral');
        if (r === q.want) { w.d.right++; w.badge('fw', r === 'pass' ? 'ok' : 'no'); } else { w.badge('srv', 'bad'); w.lose(r === 'pass' || r === 'drop' ? `Packet ${i + 1} of ${w.d.l.length} should be "${q.want}": ${q.why}. It came from ${q.src} to ${q.proto === 6 ? 'TCP' : 'UDP'} port ${q.port}, and you returned "${r}".` : `inspect() must return "pass" or "drop", not ${JSON.stringify(r)}.`); return; } yield { tool: 'pkt' };
      }
    },
    starter: 'tried = {}\n\ndef is_private(p):\n    return p[12] == 10   # two more ranges are missing\n\ndef inspect(p):\n    if is_private(p):\n        return "drop"\n    return "pass"\n',
    hints: ['Finish is_private first: 172 with a second byte from 16 to 31, and 192 with a second byte of 168.', 'Read the port the way you did in W1: start = (p[0] & 15) * 4, then two bytes at start + 2.', 'ports = tried.setdefault(src, set()), then ports.add(port), then check len(ports) >= limit.', 'The flags byte is p[start + 13]. SYN and FIN are both set when flags & 3 == 3.', 'Last step: kind = "tcp" if p[9] == 6 else "udp", then check port in allowed[kind].'],
    solution: 'tried = {}\n\ndef is_private(p):\n    if p[12] == 10:\n        return True\n    if p[12] == 172 and 16 <= p[13] <= 31:\n        return True\n    return p[12] == 192 and p[13] == 168\n\ndef inspect(p):\n    if is_private(p):\n        return "drop"\n    src = ".".join([str(b) for b in p[12:16]])\n    start = (p[0] & 15) * 4\n    port = p[start + 2] * 256 + p[start + 3]\n    ports = tried.setdefault(src, set())\n    ports.add(port)\n    if len(ports) >= limit:\n        return "drop"\n    kind = "udp"\n    if p[9] == 6:\n        kind = "tcp"\n        flags = p[start + 13]\n        if flags == 0 or flags & 3 == 3:\n            return "drop"\n    if port in allowed[kind]:\n        return "pass"\n    return "drop"',
    goals: w => [['Judge every packet correctly', w.d.right === w.d.l.length, `${w.d.right} of ${w.d.l.length} so far.`]],
    win: 'The Glass Eel tried the last door, found it shut, and went quiet. The pumps never missed a beat. You wrote a working firewall from bytes.',
    real: { cmd: 'nft add rule inet filter input tcp flags "& (fin|syn) == (fin|syn)" drop', p: 'This is the same impossible-flags rule in **nftables**, the Linux firewall. **Suricata** and **Snort** do what your whole script does, with tens of thousands of rules.', flip: 'Your firewall remembers every source forever. Under a flood of forged addresses that memory fills up, and the defence becomes the weak point. Real ones forget old entries on a timer.', ref: 'BCP 38 / RFC 2827 (ingress filtering), RFC 9293 (TCP flags), RFC 1918' },
    quiz: [
      { q: 'A packet from the internet says it came from 192.168.1.5. What is true?', a: ['It is a home user', 'The source address is forged or misrouted', 'It is safe because it is private'], c: 1, why: 'Private addresses are not routed on the internet, so an honest packet from outside cannot carry one.' },
      { q: 'What is `flags & 3 == 3` testing?', a: ['That exactly 3 flags are set', 'That FIN and SYN are both set', 'That the port is 3'], c: 1, why: 'FIN is 1 and SYN is 2, which makes 3 together. The & ignores the other flags.' },
      { q: 'Why count ports for a source even when the packet is dropped anyway?', a: ['To slow the scanner down', 'The dropped tries are what reveal the scan', 'The law requires it'], c: 1, why: 'A scanner mostly hits closed ports. If you only counted allowed ones, you would never see it.' }]
  });
})();
