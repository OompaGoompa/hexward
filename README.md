# Hexward

A pixel-art game that teaches cyber security from the ground up. You run a growing security company. You work through **76 contracts** by writing real Python-style code, **12 terminal labs** by typing real commands, and **night shifts** where alerts land on your desk and you decide which ones are attacks. It starts with a coding boot camp for people who have never written a line, runs through the A-to-Z foundations, then climbs into advanced, expert and master tiers that get harder as you go. It is made for iPhone and also runs on any modern browser.

| Tier | Chapter | Contracts | You learn |
| --- | --- | --- | --- |
| Beginner | Boot camp | 6 drills | your first lines of code: printing, variables, loops, decisions, functions |
| Foundations | People and privacy (P1–P6) | 6 | password rules, guessing speed, leaked passwords, passkeys, tracking, fake Wi-Fi |
| Foundations | Networks (A–E) | 5 | addresses, ping, ports, DNS, subnets |
| Foundations | Defence (F–K) | 6 | firewalls, access control, password hashes, file integrity, phishing, key exchange |
| Foundations | Red team (L–T) | 9 | scope and permission, version scanning, patch priorities, password spraying, IDOR, SQL injection, XSS, cloud settings, lateral movement |
| Foundations | Response (U–Z) | 6 | log detection, ransomware, evidence, malware decoding, beacon hunting, zero trust |
| Advanced | On the wire (W1–W6) | 6 | raw packets, forged ARP replies, route hijacks, port scans and SYN floods, DNS tunnels |
| Advanced | Breach lab (B1–B8) | 8 | JWTs, server-side requests, command injection, path traversal, one-time codes, deserialisation, second-order injection, access control |
| Advanced | Safe software (S1–S6) | 6 | forged requests, digital signatures, lookalike packages, software ingredient lists, failing safely, leaked keys |
| Expert | Threat hunting (H1–H8) | 8 | detection rules, unusual behaviour, living off the land, kill chains, beacons, entropy, threat indicators |
| Expert | Architect (C1–C9) | 9 | cloud permissions, containers, certificates, ciphers, AI agents, layered defence, key rotation, zero trust |
| Master | The last contract | 1 | a full incident, start to finish, against everything you learned |

Each contract has lesson cards, a live network scene, a coding task, a debrief with the real-world command, and a quiz.

## Ways to play

- **Run it, change it.** Most code examples in the lessons have a Run button. Guess what will happen, run it, then change it and see.
- **Build it from blocks.** Stuck on a blank editor? Put the program together from pieces first, then type your own.
- **The Range.** Twelve labs in a pretend Linux terminal, with a map of the client's network. Read logs, scan a hotel, crack a weak password file, find a leaked key in a project's history, throw out an intruder, repair a badly set up firewall. The commands (`grep`, `nmap`, `curl`, `ssh`, `dig` and more, about 50 in all) behave closely enough to the real ones that the habits carry over. Every job has a scope. Touch something outside it and the job is over.
- **Night shift.** Ten alerts. Tap the line that gives an attack away, or close the alert as harmless. False alarms count against you, as they do in a real security team. Play it calm, or against the clock.

## Where the lessons come from

The lessons are written in our own words and checked against public sources, including Harvard's free [CS50 Cybersecurity](https://cs50.harvard.edu/cybersecurity/) course, [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html), the [OWASP Top 10:2025](https://owasp.org/Top10/2025/) and [MITRE ATT&CK](https://attack.mitre.org/). [CURRICULUM.md](CURRICULUM.md) shows which contract covers what. Hexward is not connected with, or approved by, any of these organisations.

**Contracts unlock as you solve them.** A chapter stays locked until you have cleared the ones it builds on, so the difficulty ramps up instead of dropping you in at the deep end. The money you earn buys **upgrades** that change how you play — faster run speeds, analysts who raise every fee, a free first hint — and **office decor** you can customise. A six-part training record (Coding, Networks, Defence, Attack, Response, Engineering) fills in as you solve the contracts in each area.

**Everything is simulated.** The game never touches a real network, and it makes no network requests of its own. Use the skills only on systems you own or have written permission to test.

## Run it on your computer

There is nothing to install or build. You need Python, or any other small web server.

```
python -m http.server 8000
```

Run that inside this folder, then open http://localhost:8000.

## Put it on an iPhone

1. Upload this folder to any web host that uses HTTPS, such as Cloudflare Pages, Netlify or GitHub Pages. There is no build command.
2. Open the address in Safari.
3. Tap Share, then **Add to Home Screen**.

It then opens full screen and works without a connection.

**App Store:** wrap this folder with [Capacitor](https://capacitorjs.com). That needs a Mac or a cloud build service, plus a paid Apple developer account.

## For trainers

- **Record > Trainer mode** opens all 76 contracts and 12 labs in any order.
- **Record > Copy record for my trainer** gives a text summary: stars, runs, hints used, first quiz scores, labs finished, and how well they judged alerts.
- Records are stored on the player's own device and the player can change them. Treat them as a guide to progress, not as exam evidence.
- Star 1 is for solving the contract. Star 2 is for code that also works on six other randomly made clients, so typing in the answers does not earn it. Star 3 is for a perfect quiz.

## Change it

| To change | Open |
| --- | --- |
| Missions, lessons, quizzes | `missions/` |
| Terminal labs | `labs/labs.js` |
| Night shift alerts | `labs/alerts.js` |
| Glossary, Python help and sources | `js/manual.js` |
| Hands-on lesson toys | `js/widgets.js` |
| Screens, shop, editor | `js/app.js` |
| Range and night shift screens | `js/range.js` |
| Run-it examples and the blocks builder | `js/practice.js` |
| The pretend Linux terminal | `js/shell.js` |
| Colours and layout | `css/style.css` |
| Sprites, font shapes, scenes | `js/pixel.js` |
| The simulated world | `js/engine.js` |
| The Python interpreter | `js/py.js` |

See [CONTRIBUTING.md](CONTRIBUTING.md) for how a mission works. After any change, open `/test.html`: it checks every mission, lab and alert.

## The Python inside

`js/py.js` is a small interpreter written for this game. It covers the parts of Python that beginners need: variables, `if`, `for`, `while`, functions, lists, dicts, sets, f-strings, comprehensions and common methods. It has no classes, imports or files. It never uses `eval`.

## Antivirus warnings

The lessons quote real attacker commands as text, because defenders have to recognise them. Nothing here runs them. Even so, an antivirus program may complain about that text, for example if you paste it into a terminal. You do not need to turn your antivirus off to play or to work on the game.

## Licence

[MIT](LICENSE). Use it, change it, share it, and train people with it.
