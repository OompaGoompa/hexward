# Working on Hexward

You need a text editor and a small web server (see the README). There is no build step: save, reload, done.

1. Make your change.
2. Open `/test.html`. Every line should pass.
3. Play the mission yourself at phone size.
4. If you changed art, look at `/tools/gallery.html`.
5. If you publish it, raise the number in `CACHE` at the top of `sw.js` so installed copies update.

For Undercurrent changes, `python tools/check_intel.py` compares the exported Python reader with the game over 300 watches and 15 time windows. This optional check needs Python 3.8+ and Node.js on your path.

For Turnstile changes, run `python tools/check_turnstile.py` in a trusted checkout with Python 3.8+ and Node.js. It checks the exported functions against the browser interpreter and runs each generated `unittest` suite, including drafts expected to fail.

For Cold Trace changes, run `python tools/check_cold.py` in a trusted checkout with Python 3.8+ and Node.js. It runs 40 exported readers, compares their SQLite timelines with the game and checks that altered bytes fail before decoding.

For Nightfall changes, run `python tools/check_night.py` in a trusted checkout with Python 3.8+ and Node.js. It compares the exported Python reader with 40 simulated schedules, including partial recoveries and a hypothetical 12-hour delay.

For Highrise changes, run `python tools/check_highrise.py` in a trusted checkout with Python 3.8+, SQLite and Node.js. It compares every query in the builder with the exported SQLite runner across both datasets and both variants of all four reviews.

For Crosscurrent changes, run `python tools/check_cross.py` in a trusted checkout with Python 3.8+ and Node.js. It compares 1,536 proposals with the exported audit across all districts, both request types, every coverage and handoff combination, and all four control switches. It also removes the matching gateway record from each case to test incomplete evidence.

For Free Roam changes, run `python tools/check_roam.py` in a trusted checkout with Python 3.8+ and Node.js. It compares 1,600 cases with the local reader and exercises duplicate serials and both loan boundaries. In the browser, try a patrol in a different order, switch districts mid-case and check the controls with an incoming call at 320 × 568.

For Underground changes, run `python tools/check_underground.py` in a trusted checkout with Python 3.8+ and Node.js. It compares all 72 settings combinations across five scenarios and three seasons, including the first alert minute and score. It also checks that saved round exports reproduce the locked data without changing the active season.

## Anatomy of a mission

Missions live in `missions/`. Each one is a single `mission({ ... })` call.

| Field | What it is |
| --- | --- |
| `id`, `name` | The contract's id (a letter like `A`, or a code like `W1` or a boot-camp drill number) and its title. |
| `ch` | Which chapter it belongs to: an index into the chapter list in `missions/chapters.js`. |
| `lvl` | Difficulty, 1 to 10. A note for contributors: the game does not read it yet. Contracts A to Z are rated in `LEVELS` in `missions/chapters.js`. |
| `pay`, `client`, `story` | Credits earned, who hired you, and why. |
| `learn` | Lesson cards, in order (see below). |
| `task` | What to do, in plain words. |
| `vars` | Optional. `[['inbox', 'what it holds']]`. Data the player's code can use. |
| `tools` | Functions the player can call (see below). |
| `defs` | Optional. `[['decide(request)', 'what it must return']]`. Functions the player must write. |
| `setup(w)` | Builds the client's network. Runs before every attempt. |
| `after*(w, call)` | Optional. Runs after the player's code. `yield* call('decide', [x])` calls a function they wrote. |
| `starter` | The code they begin with. It must run, and it must not already win. |
| `hints` | From a nudge to nearly the answer. |
| `solution` | One full answer. The tests run it on 40 random clients. |
| `goals(w)` | `[['Text', isDone, 'optional note when it is not done']]` |
| `win` | One or two sentences shown on success. |
| `real` | `cmd` (the real command), `p` (what it does), `flip` (the attacker's or defender's view), `ref` (standards to look up). |
| `quiz` | `[{ q, a: [...], c: indexOfRightAnswer, why }]`. The game shuffles the answers. |
| `fixed: true` | Only if the mission is the same for every client. It skips the second-star check. |
| `boss` | Optional. Marks a chapter's last contract. Also a note only: the picture in the Jobs list comes from the chapter's `foe`. |

### Chapters and unlocking

Chapters live in `missions/chapters.js`. Each entry has a `name`, a `tier` (Beginner, Foundations, Advanced, Expert, Master), the `skill` it fills in on the training record, a `blurb`, an optional `foe` (a sprite name), and `needs`: a list of contract ids that must be solved before the chapter opens. `CHAPTER_ORDER` sets the order they appear in the Jobs list. Within an open chapter, contracts unlock one at a time, in file order. Add new chapters to the end of the list, because `ch` is a position in it.

### Adding a contract

1. Copy a contract close to yours in the right file in `missions/`, then give it a new `id`.
2. In `js/tests.js`, raise the expected number of contracts (76). For a new chapter, raise the number of chapters (12) too and add it to `CHAPTER_ORDER`.
3. If you made a new mission file, add it to `index.html`, `test.html`, `tools/gallery.html` and the `FILES` list in `sw.js`.
4. Open `/test.html` and play it through.

### Lesson cards

`{ h: 'Heading', p: 'Text', art, code, pre, w }`

- `p` understands `` `code` ``, `**bold**`, `*italic*` and `\n`.
- `art` is a row of pictures: `[['laptop', 'YOU'], ['>', 'SYN', 'yellow'], ['server', 'SHOP']]`. `>` and `<` are moving arrows and `x` is a broken link. Picture names are listed in `js/pixel.js`.
- `code` is a short example. If it runs in the contract's world and shows a result, it gets **Run it** and **Change it** buttons by itself. An example that cannot run stays as plain text.
- `pre` is optional: lines of sample data the example needs, such as `fails = 7`. They are shown above the example.
- `w` is the name of a toy in `js/widgets.js`.

### Tools

```js
ping: {
  sig: 'ping(ip)',
  doc: 'True if the device answers.',
  fn: (w, ip) => { w.go(ip); w.zap(ip); return w.d.live[ip]; }
}
```

The number of parameters after `w` is the number of values the player must give.

### Blocks

The blocks builder needs no work from you. It cuts `solution` into at most nine pieces and accepts any order that solves the contract. Solutions with one idea per line make the best blocks.

## Adding a lab

Labs live in `labs/labs.js`. Each one is a `lab({ ... })` call, and they unlock in file order.

| Field | What it is |
| --- | --- |
| `id`, `name`, `side`, `pay`, `client`, `sprite`, `story` | As for a contract. `side` is `Attack`, `Defend` or `Basics`. |
| `scope` | What the player may touch: text, or a function of `v`. |
| `cmds` | The commands offered as buttons and in `help`. Each needs an entry in `MAN` in `js/shell.js`. |
| `setup(w)` | Returns `{ net, host, user, v }`. Build machines with `net.host({ name, ips, ports, http, accounts, files })`. Put addresses the player must not touch in `net.off`. `v` holds this client's answers. |
| `steps` | `{ t, tip, cmd(v), ok(s, v), say }`: the goal, a nudge, one command that does it (or a list to type in turn), a check, and why it mattered. |
| `report` | The questions for the client report, in the same form as a quiz. |
| `win`, `real`, `ref` | The closing note, the real-world link, and what to look up. |

Check results, not exact commands: `ok` should accept every sensible way to reach the goal. `s.ran('grep', (args, output) => ...)`, `s.saw(text)` and `s.answers` help with that. A step may have `lose(s, v)`, which returns a reason when the player does damage.

Attack labs need written permission, a scope, a point where the tester stops, and a report that asks for the fix. `/test.html` plays every lab on many random clients using your `cmd` lines.

## Adding an alert

Alerts live in `labs/alerts.js`. Each kind makes a real threat or a harmless lookalike **with the same rows**, so the labels never give it away. Mark the rows that prove an attack as clues. Harmless alerts must have none. Write a `why` for both.

### The world, `w`

- `w.d` is your scratch space for what happened. Goals usually read it.
- `w.vars` holds the player's data.
- `w.int(a, b)`, `w.pick(list)`, `w.shuffle(list)` and `w.sample(list, n)` give random values. **Never use `Math.random()`** in a mission, because each client must be repeatable.
- `w.add({...})`, `w.grid(list, columns)`, `w.hub({...})` and `w.link(a, b)` build the scene. An `info` object appears when the player taps a device.
- `w.go(id)`, `w.say(id, text, colour)`, `w.badge(id, name)`, `w.set(id, {...})`, `w.zap(id)`, `w.cut(a, b)` and `w.shake()` animate it.
- `w.lose('Why it went wrong.')` ends the attempt.

## Writing style

- Teach one idea per card. Write short sentences for someone who has never coded.
- Say why it matters before how it works.
- Every attack comes with permission, a scope and the fix.
- Be accurate. If the game simplifies something, say so in the debrief.
- Check facts against the source you put in `ref`. Standards get replaced.
- Use your own words. Do not copy text, exercises or images from a course, a standard or a website.
- If you add a topic, add it to [CURRICULUM.md](CURRICULUM.md) and to the glossary in `js/manual.js`.

## Safe examples only

Use reserved names and addresses: `.example` and `.test` domains, private ranges such as `10.x.x.x`, and `192.0.2.x`, `198.51.100.x` or `203.0.113.x`. Do not use real companies as targets, real people's data, or working malware.

## Font and icons

The letter shapes are in `js/pixel.js`. After changing them, run `python tools/make_assets.py` to rebuild the font and icons.
