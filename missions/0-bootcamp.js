/* Boot camp: six short coding drills for people who have never written a line. Optional. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const RANGE = 'Your own training range';

  mission({
    id: '1', name: 'Names', ch: 8, lvl: 1, pay: 30, client: RANGE, fixed: true,
    story: "You’re in a practice room with three locked doors. A program is a list of steps a computer follows. Your first program will open one door at a time.",
    learn: [
      { h: "Your first instruction", p: "Imagine telling Pip, “Show the word Ready.” In Python you write `print(\"Ready\")`. The quotes hold the message. The round brackets are called parentheses. They tell `print` what to show. Tap **Run**.", afterRun: "The screen shows Ready without quotes. The line starting with `#` is a note for people. Try changing Ready to Hello and run it again.", code: "# This is a comment\nprint(\"Ready\")",
        walk: [
          ["This line is a note for you.","The `#` tells Python to skip the rest of this line. A programmer can leave a reminder here without making the computer do anything.","Only the next line puts a message on the screen."],
          ["Show the word Ready on the screen.","`print` means “show me something”. The round brackets `( )` tell Python to do it now. Inside them, the quotes tell Python exactly which letters to show.","You see `Ready`. The quotes mark the edges of the message, so they stay off the screen."]
        ] },
      { h: "Remember a name", p: "A **variable** is a name you give a value so you can use it again. Here the name is `door` and the value is `\"office\"`. What will `print(door)` show?", afterRun: "The `=` stores the value on the right under the name on the left. Try `print(\"door\")`. Adding quotes asks for the label itself.", prediction: true, code: "door = \"office\"\nprint(door)",
        walk: [
          ["Remember the word office so we can use it on the next line.","Read this as “Save the word office in `door`.” The quotes mark the text to save. The `=` connects that text to the name you’ll use later.","Nothing appears yet. The next line asks for the word you saved."],
          ["Show the name of the room we just saved.","The round brackets tell `print` what to show. There are no quotes around `door`, so Python looks up what you saved under that name.","You see `office`. With `print(\"door\")` you would see the word `door` instead."]
        ] },
      { h: "Make something happen", p: "`print` can show a name, but we want a door to open. Hexward gives you a new action, `unlock`. A named action is called a **function**. Writing `unlock(door)` runs it using the name in the box.", afterRun: "Two clicks mean two doors opened. First `door` held office. Then the third line replaced it with lab. The same action used the new value.", code: "door = \"office\"\nunlock(door)\ndoor = \"lab\"\nunlock(door)",
        walk: [
          ["Choose the office as the first room to open.","The quotes tell Python that `\"office\"` is text. The `=` saves that text in `door`. You can now use `door` wherever you need the room name.","The office is still locked. The next line opens it."],
          ["Open the office door.","`unlock` is an action Hexward provides. The round brackets run it. Inside them, `door` means “use the room name I saved”. On line 1 you saved `\"office\"`.","The office opens. The lab is still locked."],
          ["Choose the lab as the next room.","Python follows the lines from top to bottom. This time, `=` replaces `\"office\"` with `\"lab\"` in `door`.","The office stays open. Changing the name does nothing to the lock."],
          ["Open the lab door.","This is the same instruction as line 2. Python checks what `door` holds each time it reaches this line. Line 3 changed that value to `\"lab\"`.","Now both rooms are open. Without line 3 you’d ask for the office twice."]
        ] },
      { h: "Try a different door", p: "This program opens the lab. Tap **Edit** and replace just `lab` with `vault`. Keep both quotes. Run your version. What changed and what stayed the same?", afterRun: "First choose a room. Then open it. Repeat those two steps for each room in the task.", code: "door = \"lab\"\nunlock(door)",
        walk: [
          ["Choose the lab door.","`door` is a name you picked for a piece of information. `=` saves the text `\"lab\"` under that name. The quotes mark the text you can change.","Change just the letters inside the quotes to `vault` to choose the vault instead."],
          ["Ask the game to open the room you chose above.","The parentheses run `unlock`. Writing `door` without quotes tells it to use the saved room name. Writing `\"door\"` would ask for a room literally named door.","With the original first line, the lab opens."]
        ] }
    ],
    task: "Open all three doors.\n1. Tap **Code**. Keep the first two lines. They open the office when you tap **Run**.\n2. On a new line, type `door = \"lab\"`. On the next line, type `unlock(door)`.\n3. Repeat those two lines for `\"vault\"`. Tap **Run**.",
    tools: { unlock: { sig: 'unlock(door)', doc: 'Unlocks the door with that name.', fn: (w, d) => { S(d, 'unlock', 'the name of a door'); if (!w.get(d)) { w.say('office', 'NO SUCH DOOR', 'coral'); return null; } w.go(d); w.set(d, { sprite: 'opendoor' }); w.say(d, 'CLICK', 'mint'); w.d.open[d] = 1; return null; } } },
    setup: w => { w.d.open = {}; w.grid(['office', 'lab', 'vault'].map(n => ({ id: n, sprite: 'door', label: n, info: { door: n, state: 'locked' } })), 3); w.bot = { x: 20, y: 24 }; },
    starter: "door = \"office\"\nunlock(door)\n\n# Add two lines for the lab.\n# Then add two for the vault.\n",
    hints: ["Start each new line at the left edge. A line that starts with `#` is a note, so put your code on a separate line.", "Use quotes for text like `\"lab\"`. Leave the variable name in `unlock(door)` without quotes.", "For the last door, type `door = \"vault\"` and then `unlock(door)` on the next line."],
    solution: 'door = "office"\nunlock(door)\ndoor = "lab"\nunlock(door)\ndoor = "vault"\nunlock(door)',
    goals: w => [['Unlock the office', w.d.open.office], ['Unlock the lab', w.d.open.lab], ['Unlock the vault', w.d.open.vault]],
    win: "You opened all three doors. Each time Python reached `unlock(door)`, it used the most recent room name.",
    real: { cmd: "door = \"lab\"\nprint(door)", p: "Run these two lines in Python 3. You’ll see `lab`. The game supplies `unlock` to animate the doors. Standard Python provides `print`.", flip: "If a name is misspelled, check the value before using it. Printing a non-sensitive test value can help you spot a typo.", ref: "Python tutorial, section 3, Using Python as a Calculator" },
    quiz: [
      { q: "What does `door = \"lab\"` do?", a: ["Checks whether the door is open", "Stores the word lab in the variable door", "Unlocks the lab"], c: 1, why: "`=` saves the name of the room. You still need `unlock(door)` to open it." },
      { q: "Why does `unlock(lab)` fail if you never defined `lab`?", a: ["The door is already open", "Python looks for a variable called lab", "The lab needs a number"], c: 1, why: "Quotes make `\"lab\"` text. Without them Python looks for a variable named `lab`." }
    ]
  });

  mission({
    id: '2', name: 'Text and numbers', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "A server is a computer that provides something other computers need. Connect to two servers in the same city. If the first is named `york-7`, the next is `york-8`.",
    learn: [
      { h: "Numbers and text", p: "Look at the quotes on the second line. Without quotes, `+` adds two numbers. With quotes around both digits, `+` joins them as text. What will each line show? Tap **Run** to check.", afterRun: "The first line adds 7 and 1 to get 8. The second puts 1 after 7 to make 71. Try removing the spaces on either side of `+` and run it again.", code: "print(7 + 1)\nprint(\"7\" + \"1\")",
        walk: [
          ["Add seven and one, then show the answer.","Python works out `7 + 1` first. Neither number has quotes around it, so `+` means add. The round brackets tell `print` which answer to show.","You see `8`. Removing the spaces around `+` would give the same answer."],
          ["Join the two digits to make `71`.","The quotes turn `\"7\"` and `\"1\"` into text. When both sides are text, `+` puts them together in the order you wrote them. Then `print` shows the result.","You see `71`. Take away both pairs of quotes and you’re back to the addition on line 1."]
        ] },
      { h: "Which spaces count?", p: "Build a server name from three parts. Tap **Run**. Then tap **Edit** and put a space after the dash, just before the closing quote. Run it again. What changed?", afterRun: "The original name is `york-7`. Adding a space inside the quotes changes it to `york- 7`. A computer looking for `york-7` won’t recognize that name.", prediction: true, code: "print(\"york\" + \"-\" + \"7\")",
        walk: [
          ["Build one computer name from three pieces of text.","The first `+` joins the city and the dash. The second adds the digit at the end. Quotes tell Python to include the dash in the name. Without quotes, a dash means subtraction here.","You see `york-7`. A space inside `\"- \"` would change the name to `york- 7`."]
        ] },
      { h: "Read the inside first", p: "To join a number to a word, first turn the number into text with `str`. Start inside `str(number)`, then follow the result out to `print`.", afterRun: "The first closing parenthesis finishes `str`. The second finishes `print`. Each opening parenthesis needs its own partner.", code: "number = 7\nprint(\"york-\" + str(number))",
        walk: [
          ["Remember the number 7 for the next line.","The name `number` goes on the left of `=`. The value goes on the right. Leaving off the quotes keeps it as a number that you can do maths with.","The next line needs to put this number at the end of a word."],
          ["Show a computer name ending in the number we saved.","Start with `str(number)`. It turns 7 into the text `\"7\"` so `+` can join it to `\"york-\"`. The first closing bracket finishes `str`. The second finishes `print`.","You see `york-7`. Without `str`, Python would have text on one side of `+` and a number on the other."]
        ] },
      { h: "Get the next number", p: "To go from room 7 to room 8, add 1 while 7 is still a number. Then turn the result into text. Change 7 to 9. What should appear?", afterRun: "First `number + 1` gives 8. Then `str` makes it text. In the task, use this idea to build the second name even if the number changes.", code: "number = 7\nprint(str(number + 1))",
        walk: [
          ["Choose the number of the first server.","`number = 7` gives the next line a number to work with. We leave off the quotes because we want to add one before making a label.","Choose a different starting number here and the next line still works."],
          ["Find the next number, then turn it into a label.","Work from the inside out. First `number + 1` gives 8. Then `str` turns that answer into text. Finally `print` shows the text. Each pair of round brackets belongs to one action.","You see `8`. If you started at 9, the same steps would show `10`."]
        ] }
    ],
    task: "Connect to both servers.\n1. In **Code**, use `city`, `\"-\"` and `str(number)` to build the first name. Save it as `host`.\n2. Add `connect(host)` on a new line.\n3. Build the second name with `number + 1` and connect again. Tap **Run**.",
    vars: [['city', 'the first half of the name'], ['number', 'the starting number']],
    tools: { connect: { sig: 'connect(host)', doc: 'Connects to the server with that name.', fn: (w, h) => { S(h, 'connect', 'a server name'); if (!w.get(h)) { w.d.miss = h; w.say('hub', 'NO ' + h, 'coral'); return null; } w.go(h); w.zap(h, 'mint'); w.badge(h, 'ok'); w.say(h, 'HELLO', 'mint'); w.d.ok[h] = 1; return null; } } },
    setup: w => { const c = w.pick(['york', 'leeds', 'derby', 'truro', 'perth']), n = w.int(2, 60); w.vars = { city: c, number: n }; w.d.ok = {}; w.d.want = [c + '-' + n, c + '-' + (n + 1)]; w.grid(w.d.want.map(h => ({ id: h, sprite: 'server', label: h, info: { name: h } })), 2, { hub: 1 }); w.hub({ info: { device: 'Range switch' } }); },
    starter: "print(city, number)\n\n# Build the first name and connect.\n\n# Add 1 to the number and repeat.\n",
    hints: ["Run the starting code and choose **View output**. You’ll see the city and the first number. Join them with a dash to make the first server name.", "For the first server, type `host = city + \"-\" + str(number)`. Then call `connect(host)`.", "Copy both lines below the first pair. In the copy, change `str(number)` to `str(number + 1)`. Keep the last line as `connect(host)`."],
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
      { h: "Ask a yes or no question", p: "Read `if fails >= 5:` as “if there were at least five failures, do the steps below.” The space separates `if` from the name `fails`. The colon starts a group of steps.", afterRun: "Seven is at least five. The four spaces before `print` put it inside the group. Those leading spaces are called indentation.", pre: "fails = 7", code: "if fails >= 5:\n    print(\"lock\")",
        walk: [
          ["Ask whether the account has at least five failed sign-ins.","The game gives you `fails = 7`. The two marks in `>=` mean “greater than or equal to”. The colon tells Python that the steps for a yes answer come next.","Seven is at least five, so Python runs the indented line below."],
          ["Show the word lock when the test above passes.","The four spaces at the start put this instruction under `if`. The quotes mean `\"lock\"` is a message. This example only prints the message.","To actually lock a practice account in the task you’ll use `lock()`. It already knows which account to lock."]
        ] },
      { h: "What about exactly five?", p: "Pip must decide what to do at five failures. The sign `>` asks “more than?” and `>=` asks “at least?” Keep the two characters together. True means yes. False means no.", afterRun: "The same count gives two different answers. Imagine using `>` by mistake. At five, the account would stay open.", prediction: true, code: "print(5 > 5)\nprint(5 >= 5)",
        walk: [
          ["Ask whether five is bigger than five.","The `>` sign means strictly bigger. When the numbers are equal, the answer is no. `print` shows Python’s word for that answer.","You see `False`. This check would miss the exact cutoff."],
          ["Ask whether five is at least five.","The extra `=` lets equal numbers pass too. Keep it next to `>` because the two marks make one comparison.","You see `True`. That is why the rule includes the fifth failed sign-in."]
        ] },
      { h: "Pick just one path", p: "Read from top to bottom. `if` asks the first question. `elif` means “otherwise, ask this”. `else` catches what’s left. Which line will run when the count is four?", afterRun: "Four misses the first test and passes the second. Python displays warn and skips the last path. Line up all three questions at the left edge.", pre: "fails = 4", code: "if fails >= 5:\n    print(\"lock\")\nelif fails >= 3:\n    print(\"warn\")\nelse:\n    print(\"welcome\")",
        walk: [
          ["Check the most serious case first.","The example starts with four failed sign-ins. `>= 5` asks “five or more?” We start here because a count of five would also pass the lower test on line 3.","Four is too small. Python skips the lock message and tries line 3."],
          ["Show lock only if the first test succeeds.","The spaces at the start tie this line to the test above. The quotes make lock a message to display.","This line is skipped with four failures. It would run with five."],
          ["If we didn’t lock the account, check whether to warn.","`elif` means “otherwise, ask this”. We already ruled out five or more, so `>= 3` now catches only three and four.","Four passes this test. Python moves to the warning."],
          ["Show the warning.","The leading spaces put this step under `elif`. Once one test in this group succeeds, Python skips the remaining choices.","The only message you see for four failures is `warn`."],
          ["Handle all the counts left over.","`else` means “if none of the earlier tests passed”. It needs no question after it. The colon points to what to do next.","Only zero, one or two failures can reach this choice."],
          ["Show welcome for a low count.","These four spaces attach the message to `else`. Moving it back to the left edge would make it appear after every decision.","With four failures it stays hidden. With two it would appear."]
        ] },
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
    win: "You checked for five or more failures first. That way, an account that needs a lock never gets just a warning.",
    real: { cmd: "fails = 5\nif fails >= 5:\n    print(\"Review sign-in attempts\")", p: "Change `fails` to 4, 5 and 6. Check which values make the message appear. This is a way to test the exact point where a rule changes.", flip: "The thresholds in this drill are examples. A real sign-in system must still verify the user’s identity, even after zero failures.", ref: "Python tutorial, section 4, if Statements" },
    quiz: [
      { q: "Which test is true when `fails` is 5?", a: ["fails > 5", "fails >= 5", "fails < 5"], c: 1, why: "`>=` includes 5. The sign `>` means more than five, so exactly five would fail that test." },
      { q: "If both the `if` and `elif` conditions are true, which actions run?", a: ["Both actions", "Only the if action", "Only the else action"], c: 1, why: "As soon as one test passes, Python runs the steps below it and skips the remaining choices." }
    ]
  });

  mission({
    id: '4', name: 'Again and again', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "It’s closing time. The number of rooms changes every evening. Tell Pip how to visit the whole list, then switch off the lights once.",
    learn: [
      { h: "A list of rooms", p: "Instead of remembering one name, Pip can remember a list. The square brackets hold the list together. A comma separates each item. `len` counts how many items there are.", afterRun: "Three names give a count of 3. Add `, \"dock\"` before the closing bracket. Predict the new count before you run it.", code: "doors = [\"lab\", \"vault\", \"store\"]\nprint(len(doors))",
        walk: [
          ["Keep three room names together.","Square brackets `[ ]` make a list. Each quoted name is one item. Commas mark the boundaries. The `=` saves the whole list as `doors`.","You now have a single name for all three rooms."],
          ["Count the rooms and show the total.","`len` is short for length. The inner pair of brackets gives it the list. The outer pair gives the answer to `print`.","You see `3`. The count is for the rooms, not the letters in their names."]
        ] },
      { h: "Repeat one step", p: "A **loop** repeats a step. Read `for door in doors:` as “take one name at a time from doors and call it door”. The space between words keeps them separate.", afterRun: "First `door` is lab, then vault, then store. The indented line runs once with each name. The list itself stays the same.", pre: "doors = [\"lab\", \"vault\", \"store\"]", code: "for door in doors:\n    print(door)",
        walk: [
          ["Take one room name at a time from the list.","`doors` holds all three names. `door` is the name we chose for whichever room we’re on now. The colon points to the steps we want to repeat.","First `door` means lab. Next it means vault. Last it means store."],
          ["Show the current room name each time through the list.","The four spaces at the start make this line repeat. We give `print` the single name `door` because we only want the room we’re visiting now.","You see lab, vault and store on separate lines. With `print(doors)` you’d see the whole list three times."]
        ] },
      { h: "Where does the loop stop?", p: "Look at the left edge. A line moved to the right belongs to the loop. A line back at the left edge runs after the loop. Which message will appear only once?", afterRun: "The two rooms each get a locking message. Move the last print four spaces to the right and run again. Now done appears twice.", prediction: true, pre: "doors = [\"lab\", \"vault\"]", code: "for door in doors:\n    print(\"locking\", door)\nprint(\"done\")",
        walk: [
          ["Visit the lab and the vault in order.","Read `for door in doors` as “for each name in the list, call it door while I work on it”. The colon starts the part to repeat.","The list has two rooms, so the indented step runs twice."],
          ["Show which room we’re working on right now.","The comma gives `print` two things to display. `\"locking\"` is fixed text. `door` has no quotes, so it changes as we go. The spaces at the start make this line repeat.","You see `locking lab` and then `locking vault`. This example announces the action without locking anything."],
          ["Say done once, after both rooms.","This line starts back at the left edge. That tells Python the repeated part is over. The word is in quotes because we want to show it exactly as written.","Add four spaces at the start and you’ll get a done message after each room instead."]
        ] },
      { h: "One switch for the room", p: "`lock(door)` needs to know which door. `lights_off()` controls one switch, so it needs no extra information. Put the switch at the left edge to wait for every door." }
    ],
    task: "1. In **Code**, change `print(door)` to `lock(door)`. Keep the four spaces before it.\n2. Add `lights_off()` on a new line at the left edge.\n3. Tap **Run**. The lights should go out once, after the last door locks.",
    vars: [['doors', 'the names of all the doors']],
    tools: {
      lock: { sig: 'lock(door)', doc: 'Locks one door.', fn: (w, d) => { S(d, 'lock', 'the name of a door'); if (!w.get(d)) return null; w.go(d); w.set(d, { sprite: 'door' }); w.badge(d, 'lock'); w.d.shut[d] = 1; return null; } },
      lights_off: { sig: 'lights_off()', doc: 'Switches off the lights. Do this last.', fn: w => { w.d.off++; if (Object.keys(w.d.shut).length < w.vars.doors.length) w.lose('The lights went out before every door was locked. Move lights_off() below the loop and line it up with for.'); else w.ents.forEach(e => w.set(e.id, { dim: true })); return null; } }
    },
    setup: w => { const d = w.sample(['office', 'lab', 'vault', 'attic', 'store', 'dock', 'cellar', 'plant', 'garage'], w.int(5, 8)); w.vars = { doors: d }; w.d.shut = {}; w.d.off = 0; w.grid(d.map(n => ({ id: n, sprite: 'opendoor', label: n, info: { door: n } })), 4); w.bot = { x: 100, y: 12 }; },
    starter: "for door in doors:\n    print(door)\n",
    hints: ["`doors` is the list. Pass the single name `door` to `lock` each time through the loop.", "If the lights go out too soon, remove the spaces before `lights_off()`. It should line up with `for`."],
    solution: 'for door in doors:\n    lock(door)\nlights_off()',
    goals: w => [['Lock every door', w.vars.doors.every(d => w.d.shut[d])], ['Lights off once, at the end', w.d.off === 1]],
    win: "You locked every door before switching off the lights. Placing `lights_off()` back at the left edge made it run only once.",
    real: { cmd: "devices = [\"printer\", \"laptop\"]\nfor device in devices:\n    print(device)\nprint(\"Finished\")", p: "Add a third device to the list. The loop prints one line per device. The final message still appears only once.", flip: "When reviewing a list of devices, a final count helps you check whether you reached every item.", ref: "Python tutorial, section 4, for Statements" },
    quiz: [
      { q: "A list has six items. How often does a loop over that list repeat the step inside it?", a: ["Once in total", "Six times in total", "Seven times in total"], c: 1, why: "The loop visits each item once." },
      { q: "How can you make a line run once after this loop?", a: ["Put it above the loop", "Put it after the loop and line it up with for", "Start the line with #"], c: 1, why: "Moving the line back to the same level as `for` puts it outside the loop." }
    ]
  });

  mission({
    id: '5', name: 'Who gets in', ch: 8, lvl: 2, pay: 40, client: RANGE,
    story: "Visitors are waiting in line. Their badges show names. Let in the people on the staff list and tell the front desk how many visitors you turned away.",
    learn: [
      { h: "Is this person on the list?", p: "Think of checking a guest list. `\"ana\" in staff` asks whether the exact name ana appears on it. Which name will get a yes?", afterRun: "The first name matches. The second is missing. A space inside the quotes would change the name on the badge.", prediction: true, code: "staff = [\"ana\", \"bo\"]\nprint(\"ana\" in staff)\nprint(\"zed\" in staff)",
        walk: [
          ["Remember who may come in.","The square brackets keep two names in one list. The comma separates them. We save the list as `staff` so we can use it for more than one visitor.","The next two lines check different badges against the same list."],
          ["Check whether Ana is on the list.","The word `in` asks “is this item in that collection?” Python compares the text `\"ana\"` with each name saved under `staff`.","The first name matches. Python shows `True`, meaning yes."],
          ["Check whether Zed is on the same list.","We changed the quoted badge name and kept `staff` the same. Neither entry in the list matches `\"zed\"`.","Python shows `False`, meaning no. That’s the answer we can use to refuse entry."]
        ] },
      { h: "A decision for each visitor", p: "`queue` means the people waiting in line. The loop picks one badge. The `if` underneath checks that badge. The extra spaces before each print show which answer it belongs to.", afterRun: "Ana is admitted and Zed is refused. The comma lets `print` show two pieces of information on the same line.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "for badge in queue:\n    if badge in staff:\n        print(\"admit\", badge)\n    else:\n        print(\"refuse\", badge)",
        walk: [
          ["Check the visitors one at a time.","`queue` is the waiting line. `badge` holds just the name we’re checking now. The colon tells Python to repeat the indented steps for each visitor.","Ana goes first and Zed goes second."],
          ["Ask if the current visitor is on staff.","`in` checks whether the name on this badge appears in `staff`. The four spaces before `if` put the question inside the loop so each visitor gets a fresh check.","For Ana the answer is yes. For Zed it is no."],
          ["Announce that this visitor can enter.","One set of four spaces puts the line inside the loop. Four more put it under the yes answer. The comma separates the message from the visitor’s name.","This line shows `admit ana` and is skipped for Zed."],
          ["Choose what to do when the name is missing.","`else` lines up with `if` because it’s the other answer to the same question. It stays within the loop so each badge gets its own decision.","Zed takes this path because only Ana is on staff."],
          ["Announce the refusal.","The extra four spaces put this action under `else`. The quoted word stays the same while `badge` supplies the visitor’s name.","You see `refuse zed`. Ana already took the other path."]
        ] },
      { h: "Keep a running count", p: "Start a tally called `away` at zero. `not in` asks who is missing from the list. For each missing badge, `away += 1` adds one to the tally and saves the new number.", afterRun: "Only Zed is missing, so the total is 1. The last line starts at the left edge because we need one final total.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "away = 0\nfor badge in queue:\n    if badge not in staff:\n        away += 1\nprint(away)",
        walk: [
          ["Start the refusal count at zero.","The `=` saves a number under `away`. We do this before the loop so the count is only reset once.","If this line ran for every visitor, earlier refusals would be forgotten."],
          ["Pick up the next visitor’s badge.","We use `for` because we need to check every visitor. The name `badge` holds one item from `queue` at a time.","The count stays in `away` between visitors."],
          ["Ask who is missing from the staff list.","`in` asks whether the name is there. Putting `not` before it reverses the answer. This is the question to ask because we want to count refusals.","Ana is on staff, so we skip the next step for her. Zed is missing, so we count him."],
          ["Add one refusal to the running total.","`away += 1` is a shorter way to write `away = away + 1`. The indentation puts it under the missing-name check, so only refusals increase the count.","Zed changes the count from 0 to 1. Ana leaves it alone."],
          ["Show the final number of refusals.","This line starts at the left edge, outside the loop and the test. That makes it wait until every badge has been checked.","The final answer is `1`. Moving it inside the loop would show a running total."]
        ] },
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
    win: "You checked every badge, counted the visitors you turned away and recorded the total once.",
    real: { cmd: "staff = [\"ana\", \"bo\"]\nfor name in [\"ana\", \"zed\"]:\n    print(name, name in staff)", p: "This Python example prints `True` beside ana and `False` beside zed. The list answers who is allowed to enter.", flip: "The list alone cannot tell you who is holding a badge. Checking identity and checking permission are separate steps.", ref: "Python tutorial, section 5, More on Conditions" },
    quiz: [
      { q: "What happens if a visitor’s badge is missing from the staff list?", a: ["It gets temporary access", "The visitor is turned away", "It is added automatically"], c: 1, why: "Only badges on the list are allowed through." },
      { q: "What does `away += 1` do?", a: ["Checks whether away equals 1", "Adds one to the current count", "Resets the count to 1"], c: 1, why: "It has the same effect here as `away = away + 1`." }
    ]
  });

  mission({
    id: '6', name: 'Your own tools', ch: 8, lvl: 2, pay: 50, client: RANGE,
    story: "You’re checking eight doors. The game will give you one door at a time. Ordinary doors should be locked and watched by a working camera. The fire exit must open.",
    learn: [
      { h: "Read a door’s record", p: "Picture a form. Each label on the left of a colon has an answer on the right. Curly braces keep the form together. Use square brackets after `door` to read one answer.", afterRun: "`door[\"name\"]` gives lab. `door[\"locked\"]` gives True, meaning this door is locked. Each label is called a key.", code: "door = {\"name\": \"lab\", \"locked\": True}\nprint(door[\"name\"])\nprint(door[\"locked\"])",
        walk: [
          ["Save two facts about one door.","Think of a form with two boxes. Inside the curly braces, each colon connects a label to its answer. `\"name\"` has the answer `\"lab\"`. `\"locked\"` has the answer `True`, meaning yes.","The next lines read one box at a time from the same form."],
          ["Show the name written on the door’s form.","`door` is the whole form. The square brackets ask for one answer. The quotes in `[\"name\"]` tell Python which label to look for. The round brackets give the answer to `print`.","You see `lab`. Printing `\"name\"` alone would show the label instead of its answer."],
          ["Show whether the door is locked.","Keeping `door` and changing the label to `\"locked\"` asks the same form a different question. The stored answer is a yes or no value.","You see `True`. In your task you can use that answer to decide whether this door passes."]
        ] },
      { h: "Teach Pip a new action", p: "`def` means “define a function”. The first line names it `double` and gives its input the name `n`. The last line asks it to work on 3. `return` sends the answer back.", afterRun: "The function receives 3, multiplies it by 2 and sends 6 back. Only the outer `print` displays it. `return` is a Python instruction, so it needs no parentheses.", prediction: true, code: "def double(n):\n    return n * 2\n\nprint(double(3))",
        walk: [
          ["Teach Python an action called double.","`def` means “here’s how this action works”. The `n` in parentheses is a temporary name for whichever number you give the action later. The colon points to its steps.","Nothing prints yet. The action waits for line 4 to ask it to work."],
          ["Multiply the number by two and send the answer back.","`*` means multiply. `return` sends the answer to whoever asked for it. The spaces at the start put this step inside the action called `double`.","Line 4 supplies 3, so this step sends back 6. It’s `print` on line 4 that shows it."],
          ["This blank line separates the instructions from the place we use them.","It makes the program easier to read. Python skips the empty line.","Removing this blank line leaves the result unchanged."],
          ["Ask double to work on 3, then display its answer.","Start inside. `double(3)` puts 3 in the place named `n`. Line 2 sends back 6. That leaves `print` with just the answer to show.","You see `6`. Each opening parenthesis has a closing partner because two actions run here."]
        ] },
      { h: "Two checks for one door", p: "An ordinary door must be locked and its camera must work. `and` gives a yes only if both checks pass. Which one fails here?", afterRun: "The camera is off, so the door fails. Change `False` to `True` and run it again. Leave off the quotes because these are yes or no values.", code: "locked = True\ncamera = False\nprint(locked and camera)",
        walk: [
          ["Record that the door is locked.","`True` is Python’s yes answer. We leave it unquoted because we need a yes or no value for a decision.","The lock passes its check. We still need to check the camera."],
          ["Record that the camera has failed.","`False` means no. With quotes, `\"False\"` would be a word, and Python treats a nonempty word as true in a test.","One of the two required checks now fails."],
          ["Ask if both safety checks pass.","`and` requires a yes on both sides. The lock works, but the camera does not. The parentheses tell `print` to show the combined answer.","You see `False`. Make the camera work too and the answer becomes `True`."]
        ] },
      { h: "Handle the fire exit first", p: "An unlocked fire exit passes. `not` flips a yes or no answer. When `locked` is False, `not locked` is True. In your function, use `return` here to finish the fire exit check immediately.", afterRun: "The exit passes because it is unlocked. After a function sends back its answer, it skips the remaining steps. That keeps the camera check for ordinary doors.", code: "locked = False\nprint(not locked)",
        walk: [
          ["Record that the exit is unlocked.","The question stored in `locked` is “is the door locked?” `False` means the answer is no.","For this exit we want the opposite answer to the one we’d want for an ordinary door."],
          ["Ask if the exit is unlocked.","`not` flips a yes or no answer. The saved answer to “is it locked?” is no. Flipping it gives the answer to “is it unlocked?”","You see `True`. This exit passes because people can get out."]
        ] }
    ],
    task: "Keep `def safe(door):` and replace `return True`.\n1. If `door[\"name\"]` equals `\"fire exit\"`, return `True` only when the door is unlocked. Ignore its camera.\n2. For every other door, return `True` only if it is locked **and** its camera works. Otherwise return `False`.\n3. Tap **Run**. The game checks all eight doors with your rule.",
    tools: {}, defs: [['safe(door)', 'You write this. Each door has "name", "locked" and "camera".']],
    setup: w => {
      const D = [['office', 1, 1], ['lab', 1, 0], ['vault', 0, 1], ['attic', 0, 0], ['store', 1, 1], ['dock', 0, 1], ['fire exit', 0, w.int(0, 1)], ['fire exit', 1, 1]].map(([name, l, c], i) => ({ id: i, name, locked: !!l, camera: !!c })); w.d.list = w.shuffle(D); w.d.right = 0;
      w.grid(w.d.list.map(d => ({ id: d.id, sprite: d.name === 'fire exit' ? 'opendoor' : 'door', label: d.name === 'fire exit' ? 'exit' : d.name, info: { name: d.name, locked: d.locked, camera: d.camera } })), 4);
    },
    after: function* (w, call) { for (const d of w.d.list) { w.go(d.id); const r = yield* call('safe', [{ name: d.name, locked: d.locked, camera: d.camera }]); if (w.fail) return; const want = d.name === 'fire exit' ? !d.locked : d.locked && d.camera, ok = r === want; w.badge(d.id, ok ? 'ok' : 'bad'); w.say(d.id, r === true ? 'SAFE' : r === false ? 'ALARM' : 'NO ANSWER', ok ? 'mint' : 'coral'); if (ok) w.d.right++; else if (!w.d.why) w.d.why = `For ${JSON.stringify({ name: d.name, locked: d.locked, camera: d.camera })} the answer is ${want ? 'True' : 'False'}, and yours was ${r === true ? 'True' : r === false ? 'False' : 'not True or False'}.`; yield { tool: 'door' }; } },
    starter: "def safe(door):\n    # Check the fire exit first.\n    # Replace the line below.\n    return True\n",
    hints: ["Inside the function, indent `if door[\"name\"] == \"fire exit\":` by four spaces. Use `==` to ask whether the names match.", "Under that test, indent `return not door[\"locked\"]` by eight spaces. This ends the function for a fire exit.", "Line up `return door[\"locked\"] and door[\"camera\"]` with `if`. The fire exit already got its answer. This line checks the other doors."],
    solution: 'def safe(door):\n    if door["name"] == "fire exit":\n        return not door["locked"]\n    return door["locked"] and door["camera"]',
    goals: w => [['Return the correct result for all eight doors', w.d.right === 8, w.d.why || '']],
    win: "Your function returned the correct answer for all eight doors. Open Jobs to choose a contract or revisit a lesson.",
    real: { cmd: "def ready(device):\n    return device[\"updated\"] and device[\"tested\"]\n\nprint(ready({\"updated\": True, \"tested\": False}))", p: "The function checks two conditions and returns `False` because the device has not been tested. Change both values to `True` and compare the output.", flip: "Check exceptions separately. A rule that works for an ordinary door may give the wrong answer for a fire exit.", ref: "Python tutorial, sections 4 and 5, Defining Functions and Dictionaries" },
    quiz: [
      { q: "What happens when Python reaches `return` in a function?", a: ["It starts the function again", "It sends back a value and exits the function", "It always prints the value"], c: 1, why: "`return` ends the function and sends its answer back to the line that asked for it. `print` shows the answer on screen." },
      { q: "An ordinary door is locked, but its camera is off. What should `safe(door)` return?", a: ["True", "False", "The door name"], c: 1, why: "The lock works, but the camera is off. Both have to work for this door to pass." }
    ]
  });
})();
