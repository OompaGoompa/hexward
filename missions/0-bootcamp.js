/* Boot camp: six short coding drills for people who have never written a line. Optional. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const RANGE = 'Your own training range';

  mission({
    id: '1', name: 'Names', ch: 8, lvl: 1, pay: 30, client: RANGE, fixed: true,
    story: "You’re in a practice room with three locked doors. A program is a list of steps a computer follows. Your first program will open one door at a time.",
    learn: [
      { h: "Your first instruction", p: "Imagine telling Pip, “Show the word Ready.” In Python you write `print(\"Ready\")`. The quotes hold the message. The round brackets are called parentheses. They tell `print` what to show. Tap **Run**.", afterRun: "The screen shows Ready without quotes. The line starting with `#` is a note for people. Try changing Ready to Hello and run it again.", code: "# This is a comment\nprint(\"Ready\")" },
      { h: "Remember a name", p: "Think of a box labelled `door`. The first line puts the word office in it. Python calls this box a **variable**. The second line reads what’s inside. What will Pip display?", afterRun: "The `=` stores the value on the right under the name on the left. Try `print(\"door\")`. Adding quotes asks for the label itself.", prediction: true, code: "door = \"office\"\nprint(door)" },
      { h: "Make something happen", p: "`print` can show a name, but we want a door to open. Hexward gives you a new action, `unlock`. A named action is called a **function**. Writing `unlock(door)` runs it using the name in the box.", afterRun: "Two clicks mean two doors opened. First `door` held office. Then the third line replaced it with lab. The same action used the new value.", code: "door = \"office\"\nunlock(door)\ndoor = \"lab\"\nunlock(door)" },
      { h: "Try a different door", p: "This program opens the lab. Tap **Edit** and replace just `lab` with `vault`. Keep both quotes. Run your version. What changed and what stayed the same?", afterRun: "The first line chooses the door. The second opens it. In the task, repeat that pair of steps for each door.", code: "door = \"lab\"\nunlock(door)" }
    ],
    task: "Open all three doors.\n1. Tap **Code**. Keep the first two lines. They open the office when you tap **Run**.\n2. On a new line, type `door = \"lab\"`. On the next line, type `unlock(door)`.\n3. Repeat those two lines for `\"vault\"`. Tap **Run**.",
    tools: { unlock: { sig: 'unlock(door)', doc: 'Unlocks the door with that name.', fn: (w, d) => { S(d, 'unlock', 'the name of a door'); if (!w.get(d)) { w.say('office', 'NO SUCH DOOR', 'coral'); return null; } w.go(d); w.set(d, { sprite: 'opendoor' }); w.say(d, 'CLICK', 'mint'); w.d.open[d] = 1; return null; } } },
    setup: w => { w.d.open = {}; w.grid(['office', 'lab', 'vault'].map(n => ({ id: n, sprite: 'door', label: n, info: { door: n, state: 'locked' } })), 3); w.bot = { x: 20, y: 24 }; },
    starter: "door = \"office\"\nunlock(door)\n\n# Add two lines for the lab.\n# Then add two for the vault.\n",
    hints: ["Start each new line at the left edge. A line that starts with `#` is a note, so put your code on a separate line.", "Use quotes for text like `\"lab\"`. Leave the variable name in `unlock(door)` without quotes.", "For the last door, type `door = \"vault\"` and then `unlock(door)` on the next line."],
    solution: 'door = "office"\nunlock(door)\ndoor = "lab"\nunlock(door)\ndoor = "vault"\nunlock(door)',
    goals: w => [['Unlock the office', w.d.open.office], ['Unlock the lab', w.d.open.lab], ['Unlock the vault', w.d.open.vault]],
    win: "You opened all three doors. Each call to `unlock(door)` used the value of `door` at that moment.",
    real: { cmd: "door = \"lab\"\nprint(door)", p: "Run these two lines in Python 3. You’ll see `lab`. The game supplies `unlock` to animate the doors. Standard Python provides `print`.", flip: "If a name is misspelled, check the value before using it. Printing a non-sensitive test value can help you spot a typo.", ref: "Python tutorial, section 3, Using Python as a Calculator" },
    quiz: [
      { q: "What does `door = \"lab\"` do?", a: ["Checks whether the door is open", "Saves the text \"lab\" as door", "Unlocks the lab"], c: 1, why: "A single `=` assigns a value. Calling `unlock(door)` uses that value." },
      { q: "Why does `unlock(lab)` fail if you never defined `lab`?", a: ["The door is already open", "Python looks for a variable called lab", "The lab needs a number"], c: 1, why: "Quotes make `\"lab\"` text. Without them Python looks for a variable named `lab`." }
    ]
  });

  mission({
    id: '2', name: 'Text and numbers', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "Two computers provide a service to the city. We call them servers. Their names end in neighbouring numbers, like york-7 and york-8. Your job is to build both names.",
    learn: [
      { h: "Numbers and text", p: "Is 7 a number to add or a digit on a sign? Look for quotes. In the first line, `+` adds numbers. In the second, it joins two pieces of text. Guess both results, then tap **Run**.", afterRun: "The first line gives 8. The second gives 71 because the quotes make each digit text. Try removing only the spaces beside `+`. Do the answers change?", code: "print(7 + 1)\nprint(\"7\" + \"1\")" },
      { h: "Which spaces count?", p: "A server name needs a dash between the city and the number. The dash is inside quotes because it belongs on the sign. Run this line, then add one space after the dash inside the quotes.", afterRun: "The pieces join to make york-7. With `\"- \"` you get york- 7 instead. Spaces inside quotes become part of the name.", prediction: true, code: "print(\"york\" + \"-\" + \"7\")" },
      { h: "Read the inside first", p: "You have a number, but the sign needs text. `str` turns a value into text. Start with `str(number)`. Join its result to `\"york-\"`. Finally, `print` displays the whole sign.", afterRun: "The first closing parenthesis finishes `str`. The second finishes `print`. Each opening parenthesis needs its own partner.", code: "number = 7\nprint(\"york-\" + str(number))" },
      { h: "Get the next number", p: "To go from room 7 to room 8, add 1 while 7 is still a number. Then turn the result into text. Change 7 to 9. What should appear?", afterRun: "First `number + 1` gives 8. Then `str` makes it text. In the task, use this idea to build the second name even if the number changes.", code: "number = 7\nprint(str(number + 1))" }
    ],
    task: "Connect to both servers.\n1. In **Code**, use `city`, `\"-\"` and `str(number)` to build the first name. Save it as `host`.\n2. Add `connect(host)` on a new line.\n3. Build the second name with `number + 1` and connect again. Tap **Run**.",
    vars: [['city', 'the first half of the name'], ['number', 'the starting number']],
    tools: { connect: { sig: 'connect(host)', doc: 'Connects to the server with that name.', fn: (w, h) => { S(h, 'connect', 'a server name'); if (!w.get(h)) { w.d.miss = h; w.say('hub', 'NO ' + h, 'coral'); return null; } w.go(h); w.zap(h, 'mint'); w.badge(h, 'ok'); w.say(h, 'HELLO', 'mint'); w.d.ok[h] = 1; return null; } } },
    setup: w => { const c = w.pick(['york', 'leeds', 'derby', 'truro', 'perth']), n = w.int(2, 60); w.vars = { city: c, number: n }; w.d.ok = {}; w.d.want = [c + '-' + n, c + '-' + (n + 1)]; w.grid(w.d.want.map(h => ({ id: h, sprite: 'server', label: h, info: { name: h } })), 2, { hub: 1 }); w.hub({ info: { device: 'Range switch' } }); },
    starter: "print(city, number)\n\n# Build the first name and connect.\n\n# Add 1 to the number and repeat.\n",
    hints: ["Tap **Run**, then **Output** to see the city and number. For example, `york` and `7` give `york-7` and `york-8`.", "For the first server, type `host = city + \"-\" + str(number)`. Then call `connect(host)`.", "You can reuse `host`. Change `str(number)` to `str(number + 1)` in the second assignment. Call `connect(host)` again."],
    solution: 'host = city + "-" + str(number)\nconnect(host)\nnext_host = city + "-" + str(number + 1)\nconnect(next_host)',
    goals: w => [['Connect to the first server', w.d.ok[w.d.want[0]], w.d.miss ? `You tried "${w.d.miss}", which does not exist.` : ''], ['Connect to the next one', w.d.ok[w.d.want[1]]]],
    win: "You used the city and number to build both names. The same code can now handle a different city or starting number.",
    real: { cmd: "city = \"york\"\nfor number in [7, 8]:\n    print(city + \"-\" + str(number))", p: "Run this Python example to display two server names. Each name has a city, a dash and a number. The code only prints text.", flip: "Consistent names make it easier to check that a device list is complete. Knowing a device’s name does not give someone access.", ref: "Python tutorial, sections 3 and 4, Text and for Statements" },
    quiz: [
      { q: "What is `\"10\" + \"5\"`?", a: ["15", "\"105\"", "An error"], c: 1, why: "The quotes make both values text, so `+` joins them." },
      { q: "Why does `\"port \" + 22` fail?", a: ["The number is too large", "One value is text and the other is a number", "The space is invalid"], c: 1, why: "Convert the number to text first with `\"port \" + str(22)`." }
    ]
  });

  mission({
    id: '3', name: 'Decisions', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "A sign-in is an attempt to enter an account. This practice screen counts wrong passwords. Write a rule that picks one response for any count.",
    learn: [
      { h: "Ask a yes or no question", p: "Read `if fails >= 5:` as “if there were at least five failures, do the steps below.” The space separates `if` from the name `fails`. The colon starts a group of steps.", afterRun: "Seven is at least five. The four spaces before `print` put it inside the group. Those leading spaces are called indentation.", pre: "fails = 7", code: "if fails >= 5:\n    print(\"lock\")" },
      { h: "What about exactly five?", p: "Pip must decide what to do at five failures. The sign `>` asks “more than?” and `>=` asks “at least?” Keep the two characters together. True means yes. False means no.", afterRun: "The same count gives two different answers. Imagine using `>` by mistake. At five, the account would stay open.", prediction: true, code: "print(5 > 5)\nprint(5 >= 5)" },
      { h: "Pick just one path", p: "Read from top to bottom. `if` asks the first question. `elif` means “otherwise, ask this”. `else` catches what’s left. Which line will run when the count is four?", afterRun: "Four misses the first test and passes the second. Python displays warn and skips the last path. Line up all three questions at the left edge.", pre: "fails = 4", code: "if fails >= 5:\n    print(\"lock\")\nelif fails >= 3:\n    print(\"warn\")\nelse:\n    print(\"welcome\")" },
      { h: "Why is lock() empty?", p: "`print(\"lock\")` only displays a word. `lock()` actually locks the practice account. It already knows which account to use, so nothing goes inside. Leave off both parentheses and the action never runs." }
    ],
    task: "Use `fails` to choose exactly one action.\n1. For 5 or more failed sign-ins, call `lock()`.\n2. For 3 or 4, call `warn()`.\n3. For 0, 1 or 2, call `welcome()`.",
    vars: [['fails', 'how many wrong passwords']],
    tools: ['lock', 'warn', 'welcome'].reduce((T, n) => { T[n] = { sig: n + '()', doc: { lock: 'Locks the account.', warn: 'Shows a warning.', welcome: 'Lets the person in.' }[n], fn: w => { w.d.did.push(n); w.go('pc'); w.say('pc', { lock: 'LOCKED', warn: 'CAREFUL', welcome: 'WELCOME' }[n], { lock: 'coral', warn: 'yellow', welcome: 'mint' }[n]); w.badge('pc', { lock: 'lock', warn: 'warn', welcome: 'ok' }[n]); return null; } }; return T; }, {}),
    setup: w => { const f = w.pick([0, 1, 2, 3, 4, 5, 6, 9]); w.vars = { fails: f }; w.d.did = []; w.d.want = f >= 5 ? 'lock' : f >= 3 ? 'warn' : 'welcome'; w.add({ id: 'user', x: 60, y: 62, sprite: 'user', label: f + ' WRONG', info: { wrong_passwords: f } }); w.add({ id: 'pc', x: 140, y: 62, sprite: 'pc', label: 'LOGIN' }); w.links.push({ a: 'user', b: 'pc', h: 1 }); },
    starter: "print(fails)\n\n# Check for 5 or more first.\n# Then check for 3 or more.\n# Handle the remaining counts last.\n",
    hints: ["Start with `if fails >= 5:`. On the next line, type four spaces and `lock()`.", "Line up `elif fails >= 3:` with `if`. Indent `warn()` by four spaces on the next line.", "Line up `else:` with `if`. Put `welcome()` on the next line, indented by four spaces."],
    solution: 'if fails >= 5:\n    lock()\nelif fails >= 3:\n    warn()\nelse:\n    welcome()',
    goals: w => [['Choose the matching sign-in response', w.d.did.includes(w.d.want), w.d.did.length ? `With ${w.vars.fails} wrong passwords the answer is ${w.d.want}().` : 'Use lock(), warn() or welcome(). Printing the count alone does not choose an action.'], ['Call exactly one action', w.d.did.length === 1]],
    win: "Your program chose one response. Checking the highest threshold first kept the warning from replacing a lock.",
    real: { cmd: "fails = 5\nif fails >= 5:\n    print(\"Review sign-in attempts\")", p: "Change `fails` to 4, 5 and 6. Check which values make the message appear. This is a way to test the exact point where a rule changes.", flip: "The thresholds in this drill are examples. A real sign-in system must still verify the user’s identity, even after zero failures.", ref: "Python tutorial, section 4, if Statements" },
    quiz: [
      { q: "Which test is true when `fails` is 5?", a: ["fails > 5", "fails >= 5", "fails < 5"], c: 1, why: "`>=` includes 5. A strict `>` excludes it." },
      { q: "If both the `if` and `elif` conditions are true, which actions run?", a: ["Both actions", "Only the if action", "Only the else action"], c: 1, why: "Python uses the first matching branch and skips the rest." }
    ]
  });

  mission({
    id: '4', name: 'Again and again', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "It’s closing time. The number of rooms changes every evening. Tell Pip how to visit the whole list, then switch off the lights once.",
    learn: [
      { h: "A list of rooms", p: "Instead of remembering one name, Pip can remember a list. The square brackets hold the list together. A comma separates each item. `len` counts how many items there are.", afterRun: "Three names give a count of 3. Add `, \"dock\"` before the closing bracket. Predict the new count before you run it.", code: "doors = [\"lab\", \"vault\", \"store\"]\nprint(len(doors))" },
      { h: "Repeat one step", p: "A **loop** repeats a step. Read `for door in doors:` as “take one name at a time from doors and call it door”. The space between words keeps them separate.", afterRun: "First `door` is lab, then vault, then store. The indented line runs once with each name. The list itself stays the same.", pre: "doors = [\"lab\", \"vault\", \"store\"]", code: "for door in doors:\n    print(door)" },
      { h: "Where does the loop stop?", p: "Look at the left edge. A line moved to the right belongs to the loop. A line back at the left edge runs after the loop. Which message will appear only once?", afterRun: "The two rooms each get a locking message. Move the last print four spaces to the right and run again. Now done appears twice.", prediction: true, pre: "doors = [\"lab\", \"vault\"]", code: "for door in doors:\n    print(\"locking\", door)\nprint(\"done\")" },
      { h: "One switch for the room", p: "`lock(door)` needs to know which door. `lights_off()` controls one switch, so it needs no extra information. Put the switch at the left edge to wait for every door." }
    ],
    task: "1. In **Code**, change `print(door)` to `lock(door)`. Keep the four spaces before it.\n2. Add `lights_off()` on a new line at the left edge.\n3. Tap **Run**. The lights should go out once, after the last door locks.",
    vars: [['doors', 'the names of all the doors']],
    tools: {
      lock: { sig: 'lock(door)', doc: 'Locks one door.', fn: (w, d) => { S(d, 'lock', 'the name of a door'); if (!w.get(d)) return null; w.go(d); w.set(d, { sprite: 'door' }); w.badge(d, 'lock'); w.d.shut[d] = 1; return null; } },
      lights_off: { sig: 'lights_off()', doc: 'Switches off the lights. Do this last.', fn: w => { w.d.off++; if (Object.keys(w.d.shut).length < w.vars.doors.length) w.lose('The lights went out while a door was still open. Is lights_off() inside the loop? It should sit under it, with no spaces in front.'); else w.ents.forEach(e => w.set(e.id, { dim: true })); return null; } }
    },
    setup: w => { const d = w.sample(['office', 'lab', 'vault', 'attic', 'store', 'dock', 'cellar', 'plant', 'garage'], w.int(5, 8)); w.vars = { doors: d }; w.d.shut = {}; w.d.off = 0; w.grid(d.map(n => ({ id: n, sprite: 'opendoor', label: n, info: { door: n } })), 4); w.bot = { x: 100, y: 12 }; },
    starter: "for door in doors:\n    print(door)\n",
    hints: ["`doors` is the list. Pass the single name `door` to `lock` each time through the loop.", "If the lights go out too soon, remove the spaces before `lights_off()`. It should line up with `for`."],
    solution: 'for door in doors:\n    lock(door)\nlights_off()',
    goals: w => [['Lock every door', w.vars.doors.every(d => w.d.shut[d])], ['Lights off once, at the end', w.d.off === 1]],
    win: "The loop locked each door in turn. The last line ran once, after the loop finished.",
    real: { cmd: "devices = [\"printer\", \"laptop\"]\nfor device in devices:\n    print(device)\nprint(\"Finished\")", p: "Add a third device to the list. The loop prints one line per device. The final message still appears only once.", flip: "When reviewing a list of devices, a final count helps you check whether you reached every item.", ref: "Python tutorial, section 4, for Statements" },
    quiz: [
      { q: "A list has six items. How many times does the loop run its indented line?", a: ["Once in total", "Six times in total", "Seven times in total"], c: 1, why: "The loop visits each item once." },
      { q: "How can you make a line run once after this loop?", a: ["Put it above the loop", "Put it after the loop and line it up with for", "Start the line with #"], c: 1, why: "Moving the line back to the same level as `for` puts it outside the loop." }
    ]
  });

  mission({
    id: '5', name: 'Who gets in', ch: 8, lvl: 2, pay: 40, client: RANGE,
    story: "Visitors are waiting in line. Their badges show names. Let in the people on the staff list and tell the front desk how many visitors you turned away.",
    learn: [
      { h: "Is this person on the list?", p: "Think of checking a guest list. `\"ana\" in staff` asks whether the exact name ana appears on it. Which name will get a yes?", afterRun: "The first name matches. The second is missing. A space inside the quotes would change the name on the badge.", prediction: true, code: "staff = [\"ana\", \"bo\"]\nprint(\"ana\" in staff)\nprint(\"zed\" in staff)" },
      { h: "A decision for each visitor", p: "`queue` means the people waiting in line. The loop picks one badge. The `if` underneath checks that badge. The extra spaces before each print show which answer it belongs to.", afterRun: "Ana is admitted and Zed is refused. The comma lets `print` show two pieces of information on the same line.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "for badge in queue:\n    if badge in staff:\n        print(\"admit\", badge)\n    else:\n        print(\"refuse\", badge)" },
      { h: "Keep a running count", p: "Start a tally called `away` at zero. `not in` asks who is missing from the list. For each missing badge, `away += 1` adds one to the tally and saves the new number.", afterRun: "Only Zed is missing, so the total is 1. The last line starts at the left edge because we need one final total.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "away = 0\nfor badge in queue:\n    if badge not in staff:\n        away += 1\nprint(away)" },
      { h: "Write the total once", p: "`turn_away` is one action name. The underscore connects its two words. A space would split the name. Count refusals as they happen, then use `write_log(away)` after the loop." }
    ],
    task: "Check each badge in `queue`.\n1. If the badge is in `staff`, call `let_in(badge)`.\n2. Otherwise, call `turn_away(badge)` and add 1 to `away`.\n3. After the loop, call `write_log(away)` once.",
    vars: [['queue', 'the badges waiting at the door, in order'], ['staff', 'the badges that may enter']],
    tools: {
      let_in: { sig: 'let_in(badge)', doc: 'Opens the door for one badge.', fn: (w, b) => { S(b, 'let_in', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'in'; const ok = w.vars.staff.includes(b); w.badge(b, ok ? 'ok' : 'bad'); if (!ok) w.lose(`${b} is not on the staff list, and you let them in.`); return null; } },
      turn_away: { sig: 'turn_away(badge)', doc: 'Keeps the door shut.', fn: (w, b) => { S(b, 'turn_away', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'out'; const ok = !w.vars.staff.includes(b); w.badge(b, ok ? 'no' : 'bad'); if (!ok) w.lose(`${b} works here. Call let_in for badges on the staff list.`); return null; } },
      write_log: { sig: 'write_log(count)', doc: 'Writes the number of refusals in the log book.', fn: (w, n) => { Eng.need(n, 'number', 'write_log', 'a number'); w.d.log.push(n); w.say('hub', 'LOGGED ' + n, 'yellow'); return null; } }
    },
    setup: w => { const n = w.shuffle(['ana', 'bo', 'cyd', 'dev', 'eli', 'fay', 'gus', 'hal', 'ivy', 'jo']), k = w.int(4, 6); w.vars = { queue: w.shuffle(n.slice(0, k).concat(n.slice(7))), staff: n.slice(0, 7) }; w.d.a = {}; w.d.log = []; w.grid(w.vars.queue.map(q => ({ id: q, sprite: 'user', label: q, info: { badge: q } })), 5, { hub: 1 }); w.hub({ sprite: 'door', info: { door: 'Range entrance' } }, []); },
    starter: "away = 0\nfor badge in queue:\n    print(badge)\n    # Check this badge here.\n\n# Record the final count here.\n",
    hints: ["Replace `print(badge)` with `if badge in staff:`. On the next line, indent `let_in(badge)` by eight spaces.", "Line up `else:` with `if`. Under it, write `turn_away(badge)` and `away += 1` on separate lines. Give each line eight spaces.", "Put `write_log(away)` at the left edge, lined up with `for`."],
    solution: 'away = 0\nfor badge in queue:\n    if badge in staff:\n        let_in(badge)\n    else:\n        turn_away(badge)\n        away += 1\nwrite_log(away)',
    goals: w => [['Admit or refuse every badge', w.vars.queue.every(b => w.d.a[b])], ['Log the right number', w.d.log.length === 1 && w.d.log[0] === w.vars.queue.filter(b => !w.vars.staff.includes(b)).length, w.d.log.length > 1 ? 'You wrote the log more than once. Is write_log() inside the loop?' : w.d.log.length ? `You logged ${w.d.log[0]}.` : 'Call write_log(away) after the loop.']],
    win: "You checked every badge against the staff list and wrote one total for all the refusals.",
    real: { cmd: "staff = [\"ana\", \"bo\"]\nfor name in [\"ana\", \"zed\"]:\n    print(name, name in staff)", p: "This Python example prints `True` beside ana and `False` beside zed. The list answers who is allowed to enter.", flip: "The list alone cannot tell you who is holding a badge. Checking identity and checking permission are separate steps.", ref: "Python tutorial, section 5, More on Conditions" },
    quiz: [
      { q: "What happens to a badge missing from this allowlist?", a: ["It gets temporary access", "It is refused", "It is added automatically"], c: 1, why: "Only badges on the list are allowed through." },
      { q: "What does `away += 1` do?", a: ["Checks whether away equals 1", "Adds one to the current count", "Resets the count to 1"], c: 1, why: "It has the same effect here as `away = away + 1`." }
    ]
  });

  mission({
    id: '6', name: 'Your own tools', ch: 8, lvl: 2, pay: 50, client: RANGE,
    story: "You’re checking eight doors. The game will give you one door at a time. Ordinary doors should be locked and watched by a working camera. The fire exit must open.",
    learn: [
      { h: "Read a door’s record", p: "Picture a form. Each label on the left of a colon has an answer on the right. Curly braces keep the form together. Use square brackets after `door` to read one answer.", afterRun: "`door[\"name\"]` gives lab. `door[\"locked\"]` gives True, meaning this door is locked. Each label is called a key.", code: "door = {\"name\": \"lab\", \"locked\": True}\nprint(door[\"name\"])\nprint(door[\"locked\"])" },
      { h: "Teach Pip a new action", p: "`def` means “define a function”. The first line names it `double` and gives its input the name `n`. The last line asks it to work on 3. `return` sends the answer back.", afterRun: "The function receives 3, multiplies it by 2 and sends 6 back. Only the outer `print` displays it. `return` is a Python instruction, so it needs no parentheses.", prediction: true, code: "def double(n):\n    return n * 2\n\nprint(double(3))" },
      { h: "Two checks for one door", p: "An ordinary door needs a working lock and a working camera. `and` gives a yes only if both checks pass. Which one fails here?", afterRun: "The camera is off, so the door fails. Change `False` to `True` and run it again. Leave off the quotes because these are yes or no values.", code: "locked = True\ncamera = False\nprint(locked and camera)" },
      { h: "Handle the fire exit first", p: "An unlocked fire exit passes. `not` flips a yes or no answer. When `locked` is False, `not locked` is True. In your function, use `return` here to finish the fire exit check immediately.", afterRun: "The exit passes because it is unlocked. After a function sends back its answer, it skips the remaining steps. That keeps the camera check for ordinary doors.", code: "locked = False\nprint(not locked)" }
    ],
    task: "Keep `def safe(door):` and replace `return True`.\n1. If `door[\"name\"]` equals `\"fire exit\"`, return `True` only when the door is unlocked. Ignore its camera.\n2. For every other door, return `True` only if it is locked **and** its camera works. Otherwise return `False`.\n3. Tap **Run**. The game calls your function for all eight doors.",
    tools: {}, defs: [['safe(door)', 'You write this. Each door has "name", "locked" and "camera".']],
    setup: w => {
      const D = [['office', 1, 1], ['lab', 1, 0], ['vault', 0, 1], ['attic', 0, 0], ['store', 1, 1], ['dock', 0, 1], ['fire exit', 0, w.int(0, 1)], ['fire exit', 1, 1]].map(([name, l, c], i) => ({ id: i, name, locked: !!l, camera: !!c })); w.d.list = w.shuffle(D); w.d.right = 0;
      w.grid(w.d.list.map(d => ({ id: d.id, sprite: d.name === 'fire exit' ? 'opendoor' : 'door', label: d.name === 'fire exit' ? 'exit' : d.name, info: { name: d.name, locked: d.locked, camera: d.camera } })), 4);
    },
    after: function* (w, call) { for (const d of w.d.list) { w.go(d.id); const r = yield* call('safe', [{ name: d.name, locked: d.locked, camera: d.camera }]); if (w.fail) return; const want = d.name === 'fire exit' ? !d.locked : d.locked && d.camera, ok = r === want; w.badge(d.id, ok ? 'ok' : 'bad'); w.say(d.id, r === true ? 'SAFE' : r === false ? 'ALARM' : 'NO ANSWER', ok ? 'mint' : 'coral'); if (ok) w.d.right++; else if (!w.d.why) w.d.why = `For ${JSON.stringify({ name: d.name, locked: d.locked, camera: d.camera })} the answer is ${want ? 'True' : 'False'}, and yours was ${r === true ? 'True' : r === false ? 'False' : 'not True or False'}.`; yield { tool: 'door' }; } },
    starter: "def safe(door):\n    # Check the fire exit first.\n    # Replace the line below.\n    return True\n",
    hints: ["Inside the function, indent `if door[\"name\"] == \"fire exit\":` by four spaces. Two equals signs compare values.", "Under that test, indent `return not door[\"locked\"]` by eight spaces. This ends the function for a fire exit.", "Line up `return door[\"locked\"] and door[\"camera\"]` with `if`. Only ordinary doors reach this line."],
    solution: 'def safe(door):\n    if door["name"] == "fire exit":\n        return not door["locked"]\n    return door["locked"] and door["camera"]',
    goals: w => [['Return the correct result for all eight doors', w.d.right === 8, w.d.why || '']],
    win: "Your function returned the correct answer for all eight doors. Open Jobs to choose a contract or revisit a lesson.",
    real: { cmd: "def ready(device):\n    return device[\"updated\"] and device[\"tested\"]\n\nprint(ready({\"updated\": True, \"tested\": False}))", p: "The function checks two conditions and returns `False` because the device has not been tested. Change both values to `True` and compare the output.", flip: "Check exceptions separately. A rule that works for an ordinary door may give the wrong answer for a fire exit.", ref: "Python tutorial, sections 4 and 5, Defining Functions and Dictionaries" },
    quiz: [
      { q: "What happens when Python reaches `return` in a function?", a: ["It starts the function again", "It sends back a value and exits the function", "It always prints the value"], c: 1, why: "`return` sends a value to the caller. Use `print` to display it." },
      { q: "An ordinary door is locked, but its camera is off. What should `safe(door)` return?", a: ["True", "False", "The door name"], c: 1, why: "An ordinary door needs both conditions to be true. The camera check failed." }
    ]
  });
})();
