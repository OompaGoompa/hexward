/* Each practice step changes one part of a runnable program.
   A | marks the editable part. The example, hint and result stay together. */
window.Basics = (() => {
  'use strict';
  const see = (title,why,src,action,after) => ({title,why,src,action,after});
  const tryIt = (title,why,src,action,answer,other,hint,after) =>
    ({title,why,src,action,answer,other,hint,after});
  const steps = {
    1: [
      see('Your first line',
        'Code is a set of instructions for a computer. We’ll write them in a language called **Python**. Here’s one instruction you can run.',
        'print("Hi")',
        'Read `print` as “show this on the screen”. Tap **Run** at the bottom to make the computer follow the instruction. Look for the result below the code.',
        'You just ran a **program**. A program can be as short as one line. The message it showed you, `Hi`, is called the **output**.'),
      tryIt('Change the message',
        'Look for the two `"` marks. They’re called quotes. The first one starts your message and the second one ends it. The letters between them are the text you’ll see.',
        'print("|")',
        'Tap the yellow box and type `Hello`. The quotes are already there. Tap **Run**.',
        'Hello',null,'Type just the five letters `Hello`. Start with a capital H. The quotes are already in place.',
        'The screen shows just the letters. Python used the quotes to find the message, then left them out of the output.'),
      tryIt('Close the pair',
        'The round brackets `(` and `)` are called parentheses. They tell `print` what to show. The opening one goes after `print`. The closing one goes after the whole message.',
        'print("Hello"|',
        'Finish the instruction. Which mark goes after the last quote?',
        ')','"','The quote after the o already ends the text. Look back at the opening `(`. It needs a matching `)`.',
        'Read it from left to right. `print` is the action. `"Hello"` is the message. The final `)` closes the instruction.'),
      tryIt('Write a whole line',
        'The yellow box is your editor. That’s where you type code. Start with lowercase `print`. Put the message in quotes inside the round brackets. Tap a symbol below the box to type it.',
        '|',
        'Make the screen say `Go`. Type the entire line, then tap **Run**.',
        'print("Go")',null,'Type `print`, then `(`, then `"Go"`, then `)`. Put them together like this → `print("Go")`.',
        'You wrote the whole instruction. The usual spelling is `print(` with no space. The bracket already shows where the word ends.'),
      see('Save a room name',
        'You can give a piece of information a name. Python calls that name a **variable**. Here `door` is the variable and `"lab"` is the text you want to remember.',
        'door = "lab"\nprint(door)',
        'Read line 1 as “remember lab as `door`”. Python follows the lines from top to bottom. Run both lines with one tap.',
        'The text to save goes on the right of `=`. The name you’ll use later goes on the left. On line 2, `door` has no quotes, so Python looks up the saved text and shows `lab`.'),
      tryIt('A word or a name?',
        'The word `door` can mean two things. Quotes mean “use these letters”. Without quotes Python looks up what you saved.',
        'door = "office"\nprint(|)',
        'Show the room name `office`. Which version of `door` will look it up?',
        'door','"door"','`"door"` tells Python to show those four letters. Remove the quotes to use the room name saved on line 1.',
        'Line 1 now saves `office`. The same `print(door)` you used for the lab shows the new room name.'),
      tryIt('Spaces you can see',
        'Both `door="lab"` and `door = "lab"` save the same text. The spaces around `=` make the code easier to read. A space **inside** the quotes becomes part of the name.',
        'door = |\nprint(door)',
        'Pick the exact name `lab`. A dot on a choice marks a space. You never type the dot.',
        '"lab"','"lab "','There’s an extra space after the b. It’s part of the room name, even though it’s hard to see. Pick the name without the dot.',
        'The name is exactly three letters long. With an extra space, the game would look for a different door.'),
      tryIt('Open the lab',
        'A named action is called a **function**. Python gives you `print` to show text. Hexward gives you `unlock` to open a door. Both use round brackets to receive the room name.',
        'door = "lab"\n|(door)',
        'Choose the action that opens the lab. Tap **Run** and look for `CLICK`.',
        'unlock','print','`print` showed the name. To open the door, replace `print` with `unlock`. Keep `(door)`.',
        'The lab door opened. In the mission, save a different name on a new line and use `unlock(door)` again. Press Return on the keyboard to start each new line.'),
      tryIt('Save a name yourself',
        'Type `door` and an equals sign. Put the room name in quotes. A space on each side of `=` helps you read the line.',
        '|\nprint(door)',
        'Write the first line so the second line shows `vault`. Tap **Space** to add a space.',
        'door = "vault"',null,'Type `door = "vault"`. Leave `door` outside the quotes. The word you want Python to remember goes inside them.',
        'Python saved the name, then looked it up for `print`. You’ve chosen the vault. It’s still locked.'),
      tryIt('Add the next line',
        'A line that starts with `#` is a note for you. Python skips it. Write your next instruction on a separate line so Python can follow it.',
        'door = "vault"\n# Open the vault\n|',
        'Type the complete instruction to open the room saved in `door`.',
        'unlock(door)',null,'Type `unlock(door)`. Use the saved name `door` without quotes. Check that both round brackets are there.',
        'You opened the vault. Tap **Examples** for more practice or **Do** for the mission. In **Code**, the office is ready. Start a new line and repeat the two steps for the lab and vault.')
    ],
    2: [
      see('Add two numbers',
        'A server is a computer that provides something other computers use. Our two servers have numbers. First let’s work out the next number.',
        'print(4 + 1)',
        'Without quotes, `4` and `1` are numbers. The plus sign `+` adds them. Run the line to see the sum.',
        'Python works out `4 + 1` first. Then `print` shows the answer, `5`. Writing `4+1` gives the same answer.'),
      tryIt('Join two pieces of text',
        'Putting quotes around a digit makes it text. A piece of text is called a **string**. When both sides are text, `+` puts them side by side.',
        'print("4" + |)',
        'Make the screen show `41`. Should the second digit have quotes?',
        '"1"','1','Python needs two numbers to add or two pieces of text to join. Put quotes around `1` so it matches `"4"`.',
        'The text `"1"` goes straight after `"4"`. The spaces beside `+` stay out of the message.'),
      tryIt('Build a server name',
        'A server name needs a dash between its city and its number. Inside quotes, a dash is a character you can display.',
        'print("york" + | + "4")',
        'Build `york-4`. Choose the piece that belongs in the middle.',
        '"-"','" "','A space leaves a gap. Use `"-"` to put a dash in that gap.',
        'Python joined the three pieces in order. Each `+` sits outside the quotes because it tells Python to join the text.'),
      tryIt('Turn a number into text',
        'The game gives you a number. To join it to text, use `str`, short for string. For example, `str(4)` gives the text `"4"`.',
        'number = 4\nprint("york-" + |)',
        'Use the saved number to finish `york-4`.',
        'str(number)','"number"','Quotes make Python use the letters in `number`. Use `str(number)` to look up 4 and turn it into text.',
        'The first `)` closes `str(`. The second closes `print(`. Start with the innermost pair and work outwards.'),
      tryIt('Find the next server',
        'A variable can hold a full server name. Here we call it `host`. The mission will give you `city` and `number`. We set both here for practice.',
        'city = "york"\nnumber = 4\nhost = city + "-" + str(|)\nprint(host)',
        'Show `york-5`. Do the addition while the number is still a number.',
        'number + 1','number','`number` alone still holds 4. Add 1 inside `str( )` to get 5 before you turn it into text.',
        'Read the third line in stages. Add 1 to get 5. Turn 5 into text. Join the city, dash and digit. Save the whole name as `host`.'),
      tryIt('Make the connection',
        'Hexward provides `connect` to contact a server in the game. The game has already set `city` and `number` for this run. You can use both without typing their values.',
        'host = city + "-" + str(number)\n|(host)',
        'Choose the action that contacts the server. A reply says `HELLO`.',
        'connect','print','`print` shows the name you made. Use `connect` to contact that server.',
        'That was the first server. In **Do**, build a second name using `number + 1` and connect again. The city and number may change.')
    ],
    3: [
      see('Ask a question',
        'Each wrong password adds one failed sign-in. We saved the count as `fails`. The sign `>` asks “is the number on the left bigger than the one on the right?”',
        'fails = 5\nprint(fails > 5)',
        'Is 5 bigger than 5? Python writes `True` for yes and `False` for no. Run it to check.',
        'Five equals five. It isn’t bigger. We need a way to include five itself.'),
      tryIt('Include five',
        'Read `>=` as “greater than or equal to”. That means **at least**. Keep the two symbols together so Python reads one question.',
        'fails = 5\nprint(fails | 5)',
        'Get a yes when the count is exactly five.',
        '>=','>','`>` leaves out five. Add the equals sign immediately after `>` to include it.',
        'Five passes this test. Six would pass too. Four would give `False`.'),
      tryIt('Act on a yes',
        'The word `if` tells Python to check a question. A space keeps `if` and `fails` separate. The colon `:` at the end means “the next lines tell you what to do if yes”.',
        'fails = 5\nif fails >= 5|\n    print("lock")',
        'Finish the question with the mark that introduces the next step.',
        ':','?','In Python, finish the `if` line with a colon `:`. Leave the question mark for everyday writing.',
        'The answer was yes, so Python showed `lock`. The four spaces before `print` put it under the control of `if`.'),
      tryIt('Move a line to the right',
        'Spaces at the **start** of a line are called indentation. They show which instructions belong together. We use four spaces for each level.',
        'fails = 6\nif fails >= 5:\n|print("lock")',
        'Put the message inside the `if`. Choose how many spaces to put before `print`.',
        '    ','','The line under `if` needs to move right. Choose four spaces. In the editor you can also press Space four times.',
        'Those four spaces make the message depend on the test. With only two failures Python would skip the message.'),
      tryIt('What if the answer is no?',
        'After a no, `elif` means “otherwise, ask this question”. If every answer is no, `else` means “do this”. Line them up with `if` so Python sees one set of choices.',
        'fails = 4\nif fails >= 5:\n    print("lock")\nelif fails >= |:\n    print("warn")\nelse:\n    print("welcome")',
        'Warn people with three or four failures. Choose the smallest count that should get a warning.',
        '3','5','Four is less than five. Repeating the same test sends four to `else`. Try the lower limit of three.',
        'Four misses the first test, then passes the second. Python shows `warn` and skips `else`. Five would stop at the first yes.'),
      tryIt('Use the game action',
        'The game knows which account you’re checking. The action `lock` needs no extra information, so the brackets stay empty. You still need them to run it.',
        'fails = 5\nif fails >= 5:\n    |',
        'Lock the practice account. Type the full instruction.',
        'lock()',null,'Type `lock()`. The word names the action. The two round brackets run it. The four spaces are already there.',
        'The game replied `LOCKED`. In **Do**, use `warn()` and `welcome()` for the other two choices. The game supplies `fails`.')
    ],
    4: [
      see('Keep several names',
        'A **list** keeps several things in order under one name. Square brackets `[ ]` mark the start and end. A comma `,` separates one item from the next.',
        'doors = ["lab", "vault"]\nprint(doors)',
        'Each pair of quotes holds one room name. Run the code to see the whole list.',
        'Python shows two items together. The comma is outside the quotes because it separates names. The square brackets belong to the list.'),
      tryIt('Add another room',
        'The function `len` tells you how many items are in a list. Its name comes from “length”.',
        'doors = ["lab"|"vault"]\nprint(len(doors))',
        'Separate the names so Python counts two rooms.',
        ', ',' + ','The plus sign joins both names into one word. Use a comma to keep them as two separate items.',
        'First `len(doors)` counts two items. Then `print` shows 2. The space after the comma helps you see the next item.'),
      tryIt('Take one at a time',
        'A **loop** repeats an instruction. Read `for door in doors:` as “take each name from the list and call it `door` for this turn”. The four words need spaces between them.',
        'doors = ["lab", "vault"]\nfor door in doors:\n    print(|)',
        'Show one room name per turn. Which name holds just one room?',
        'door','doors','`doors` holds the whole list. Python would show that list twice. Use the shorter name that follows `for`.',
        'On the first turn `door` means lab. On the second it means vault. The colon and four spaces put the print instruction inside the loop.'),
      tryIt('Know when to stop',
        'A line that starts back at the left edge leaves the loop. Put a message there if you want to see it just once.',
        'doors = ["lab", "vault"]\nfor door in doors:\n    print(door)\n|print("done")',
        'Make `done` appear once, after both rooms.',
        '','    ','Four spaces put the message inside the loop. Move it back to the left edge so Python waits until the list ends.',
        'The room names change on each turn. The final message appears once, after the second turn.'),
      tryIt('Use the light switch',
        'In this drill, `lock(door)` needs a room name. The one light switch controls every room. Its action is `lights_off()`. The low line `_` is an underscore. It joins two words into one name.',
        'for door in doors:\n    lock(door)\n|\nprint("done")',
        'The game supplies the list. Type the action that turns off the lights once, after every door locks.',
        'lights_off()',null,'Type `lights_off()`. Use an underscore between the words and leave the round brackets empty. Start at the left edge.',
        'Each turn locks one door. The light switch runs once. The last line just shows a message, so you can leave it out in **Do**.')
    ],
    5: [
      see('Check a guest list',
        'A badge shows a name. Here `staff` is a list of people who can enter. Between a name and a list, `in` asks “is this name on that list?”',
        'staff = ["ana", "bo"]\nprint("ana" in staff)\nprint("zed" in staff)',
        'Look for each name in the list. Which line will show `True`?',
        'Ana is on the list. Zed is missing. A matching name needs the same letters, spaces and capital letters.'),
      tryIt('Check each visitor',
        'A queue is a line of people waiting. The loop picks one badge at a time. Use `in` twice here. In the loop it selects each badge. Inside `print` it checks a name.',
        'queue = ["ana", "zed"]\nstaff = ["ana"]\nfor badge in queue:\n    print(badge in |)',
        'Get a yes for Ana and a no for Zed. Which list decides who can enter?',
        'staff','queue','Everyone waiting is in `queue`. Check the smaller list of people who work here.',
        'Each turn checks a different badge against the same staff list. The answers are `True` and then `False`.'),
      tryIt('A choice inside a loop',
        'The `if` line starts four spaces in because you check every visitor. Its yes action needs another four spaces. That makes eight in total.',
        'staff = ["ana"]\nfor badge in ["ana", "zed"]:\n    if badge in staff:\n|print(badge)',
        'Show only the visitor who works here. How far in should the last line start?',
        '        ','    ','Four spaces would line up with `if`. Move the last line one level further in so it belongs to the yes answer.',
        'Python checks both people. Only Ana gets a yes, so only her name appears. In the task, line up `else:` with `if` for the no answer.'),
      tryIt('Keep a count',
        'A **counter** is a variable that holds a running total. Start with zero. The instruction `away += 1` means “add one to the old count and save the new count”.',
        'away = 0\naway += 1\naway | 1\nprint(away)',
        'Two people were refused. Add the second person to the total.',
        '+=','=','A single equals sign replaces the old count with 1. Use `+=` to add to the count you already have.',
        'The count goes from zero to one to two. Keep the two marks in `+=` together.'),
      tryIt('Count refusals only',
        'The word `not` reverses an answer. Read `badge not in staff` as “this badge is missing from the staff list”.',
        'staff = ["ana"]\nqueue = ["ana", "bo", "zed"]\naway = 0\nfor badge in queue:\n    if badge | staff:\n        away += 1\nprint(away)',
        'Count Bo and Zed. Which test picks the missing names?',
        'not in','in','`in` counts Ana because she works here. Choose `not in` to count everyone missing from the list.',
        'Ana leaves the count at 0. Bo makes it 1 and Zed makes it 2. In **Do**, put `away += 1` under `else:` after `turn_away(badge)`. Write the total once with `write_log(away)` at the left edge.')
    ],
    6: [
      see('Look up a detail',
        'Think of a form with a label and an answer. Python calls this a **dictionary**. Curly braces `{ }` hold the form together. The colon separates the label from its answer.',
        'door = {"name": "lab"}\nprint(door["name"])',
        'The label `"name"` is called a **key**. Put it in square brackets after `door` to look up its answer.',
        'You get `lab`. The quotes tell Python to look for the label spelled `name`. Here the square brackets follow a name, so they look something up.'),
      tryIt('Check a lock',
        'A comma separates entries in a dictionary. The second entry tells you whether the door is locked. `True` means yes. It has no quotes because it’s a yes or no answer.',
        'door = {"name": "lab",\n        "locked": True}\nprint(door[|])',
        'Show whether the door is locked. Choose the label for that answer.',
        '"locked"','"name"','The label `"name"` gives the room name. Use the label next to `True`.',
        'You asked for the lock setting and got `True`. You can use that answer directly in an `if` question.'),
      tryIt('Ask if two things match',
        'One equals sign saves a value. Two together, `==`, ask whether two values match. The space in `"fire exit"` is part of the name.',
        'name = "fire exit"\nprint(name | "fire exit")',
        'Compare the saved name with the text on the right.',
        '==','=','The first line already saved the name. Use two equals signs together to ask a question on the second line.',
        'Both sides say `fire exit`, so Python answers `True`. In the task, read the name with `door["name"]` before comparing it.'),
      see('Make your own action',
        'The word `def` means “define”. It teaches Python a new function called `echo`. The name `word` stands for whatever you give the function when you use it.',
        'def echo(word):\n    return word\nprint(echo("Hi"))',
        'The first two lines teach the action. The last line uses it. Follow `"Hi"` into the brackets and back out.',
        'Python gives `word` the text `"Hi"`. The instruction `return` sends that text back to the caller. The outer `print` shows it. Without `print`, sending back an answer would be silent.'),
      tryIt('Send back an answer',
        'The mission asks `safe` about one door at a time. Each time, `return` sends an answer back and ends that check. It’s a Python instruction, so it needs no round brackets.',
        'def safe(door):\n    | door["locked"]\nlab = {"locked": True}\nprint(safe(lab))',
        'For this practice check, give the lock setting back to the last line.',
        'return',null,'Type `return`. The space before `door` separates the instruction from the answer it sends back.',
        'The last line gives the lab record to `safe`. Inside the function, `door` now means that record. Python looks up `"locked"` and sends `True` back.'),
      tryIt('Require both checks',
        'An ordinary door needs a lock and a working camera. The word `and` gives a yes only when both answers are yes. The word `or` needs just one yes.',
        'locked = True\ncamera = False\nprint(locked | camera)',
        'Make a broken camera fail the check even when the door is locked.',
        'and','or','`or` accepts the lock alone. Require both answers with `and`.',
        'The camera is off, so the answer is `False`. For a door record, read the two settings with `door["locked"]` and `door["camera"]`.'),
      tryIt('Make an exception',
        'For a fire exit, a locked door fails. The word `not` flips yes to no and no to yes. Use it to ask whether the door is unlocked.',
        'locked = False\nprint(| locked)',
        'An unlocked exit should pass. Type the word that reverses the lock setting.',
        'not',null,'Type `not`. Read `not locked` aloud. The space keeps those two words separate.',
        'The result is `True`. In **Do**, first ask if the name is `"fire exit"`. If yes, return the opposite of its lock setting. That ends the check before you reach the camera rule.')
    ]
  };

  // Store only the next lesson number. Practice never touches a mission draft.
  function resume(progress,id) {
    const n=progress?.[id];
    return Number.isInteger(n) && n>=0 && n<=steps[id].length ? n : 0;
  }
  const source=(step,part)=>step.src.replace('|',()=>part??'');
  const indentStep=step=>step.other!=null && !step.answer.trim() && !step.other.trim();
  function run(m,step,part) {
    const empty=part==null || (!part.trim() && !indentStep(step));
    if(step.answer!=null && empty) return {note:step.other!=null?'Choose a piece below the code first.':'Tap the yellow box and type your answer. **Show me** will help you get started.'};
    const value=Py.clean(part??'');
    const code=source(step,value);
    // Run only the short example for this step. The regular editor is for open-ended experiments.
    const typed=step.answer!=null && step.other==null;
    const neat=s=>step.answer==='Hello'?s:s.trim().replace(/^(\w+)\s*\(\s*([^()]*)\s*\)$/,(_,name,arg)=>name+'('+arg.trim()+')').replace(/^door\s*=\s*/,'door = ').replace(/'([^']*)'/g,'"$1"');
    const match=typed?neat(value)===step.answer:value===step.answer;
    if(typed&&!match) {
      let note=step.hint;
      if(neat(value).toLowerCase()===step.answer.toLowerCase()) note='Check the capital letters. Python treats uppercase and lowercase letters as different. '+note;
      else if(step.answer==='print("Go")' && /\(\s*Go\s*\)/.test(value)) note='Python needs to know that `Go` is your message. Add quotes before the G and after the o, like this → `print("Go")`.';
      else if(step.answer==='door = "vault"' && value.includes('==')) note='Use one equals sign to save a name. Two equals signs ask whether the two sides match.';
      else if(step.answer==='unlock(door)' && /["']door["']/.test(value)) note='Quotes would ask for a room named door. Use `door` without quotes to look up the name you saved.';
      else if(step.answer.includes('(')&&!value.includes(')')) note='An action needs a pair of round brackets. '+note;
      else if(step.answer==='Hello' && /["']/.test(value)) note='You already have quotes on both sides of the box. Type only the letters `Hello`.';
      // Let a different but valid message run so the player sees the effect of their edit.
      if((step.answer==='Hello' && /^[a-zA-Z ]+$/.test(value)) ||
        (step.answer==='print("Go")' && /^print\("[a-zA-Z ]*"\)$/.test(neat(value)))) {
        const r=Eng.example(m,{code});
        if(!r.error) return {note,code,output:r.out.join('\n')};
      }
      return {note};
    }
    const r=Eng.example(m,{code});
    const output=r.out.concat(r.says.map(s=>(s.who?s.who+' → ':'')+s.text)).join('\n');
    if(r.error) return {note:match||step.answer==null?r.error.message:step.hint,error:r.error};
    const ok=step.answer==null||match;
    return {ok,output,note:ok?step.after:step.hint,code};
  }

  function show(A,m,done,restart=false) {
    const {app,$,mark,esc,paint}=A, list=steps[m.id];
    let at=restart?0:resume(A.G.basics,m.id);
    if(at===list.length) return done();
    const main=$('.bc-main',app);
    function render() {
      const step=list[at], pick=step.other!=null, typing=!pick&&step.answer!=null;
      const spaces=indentStep(step), final=at===list.length-1;
      let part,passed=false;
      const [left,right]=step.src.split('|');
      const box=typing?`<input aria-label="Type the missing code" class="bc-entry" maxlength="32" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" style="width:${step.answer.length+2}ch">`:'<mark class="bc-gap">?</mark>';
      const code=right===undefined?paint(left,m):paint(left,m)+box+paint(right,m);
      const choices=pick?[step.answer,step.other]:[];
      if(pick && Math.random()<.5) choices.reverse();
      const label=t=>spaces?(t.length?t.length+' spaces':'Left edge'):t.replace(/ (?=")/g,'·').trimEnd();
      const fraction=(at+1)+' of '+list.length;
      const keys=typing?[...new Set(step.answer.match(/[()"=_ ]/g)||[])]:[];
      const names={'(':'Open bracket',')':'Close bracket','"':'Quote','=':'Equals','_':'Underscore',' ':'Space'};
      main.innerHTML=`<div class="bc-top"><b>First steps · ${fraction}</b><button class="bc-link" data-examples>Skip to examples →</button></div>
        <div class="bc-meter" aria-hidden="true">${list.map((_,i)=>`<i class="${i<=at?'on':''}"></i>`).join('')}</div>
        <h2 tabindex="-1">${esc(step.title)}</h2><p>${mark(step.why)}</p>
        <div class="bc-window"><div>Python · ${typing?'Type in the box':pick?'Choose below, then tap Run':'Your code'}</div><pre>${code}</pre>
          ${keys.length?`<div class="bc-keys">${keys.map((k,i)=>`<button type="button" data-symbol="${i}" aria-label="${names[k]}">${k===' '?'Space':esc(k)}</button>`).join('')}</div>`:''}</div>
        ${spaces?'<p class="cap">Each dot marks one space. Left edge means no spaces. The dots are only a guide.</p>':''}
        <p class="bc-action">${mark(step.action)}</p>
        ${pick?`<div class="bc-choices">${choices.map((c,i)=>`<button data-piece="${i}" aria-pressed="false" aria-label="${esc(spaces?label(c):c.replace(/ /g,' space '))}">${esc(label(c))}</button>`).join('')}</div>`:''}
        <div class="bc-note" role="status" aria-live="polite"></div>
        <div class="bc-links">${typing?'<button data-show class="bc-link">Show me</button>':''}<button data-read class="bc-link" hidden>Explain code</button>${at?'<button data-startover class="bc-link">Start from step 1</button>':''}</div>`;
      const entry=$('.bc-entry',main),note=$('.bc-note',main),read=$('[data-read]',main);
      const primary=$('[data-bc-run]'), back=$('[data-bc-back]');
      const reset=()=>{
        passed=false; primary.textContent='Run'; note.replaceChildren(); read.hidden=true;
      };
      function feedback(html){
        note.innerHTML=html;
        note.scrollIntoView({block:'nearest'});
      }
      reset();
      back.disabled=!at;
      back.onclick=()=>{if(at){at--;render();}};
      $('[data-examples]',main).onclick=done;
      if(at)$('[data-startover]',main).onclick=()=>{at=0;render();};
      if(typing) {
        entry.oninput=()=>{part=entry.value;reset();};
        entry.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();primary.click();}};
        main.querySelectorAll('[data-symbol]').forEach((key,i)=>{
          key.onmousedown=e=>e.preventDefault();
          key.onclick=()=>{
            entry.focus({preventScroll:true});
            if(entry.value.length>=entry.maxLength && entry.selectionStart===entry.selectionEnd)return;
            entry.setRangeText(keys[i],entry.selectionStart,entry.selectionEnd,'end');
            entry.oninput();
          };
        });
        $('[data-show]',main).onclick=()=>{
          reset();
          feedback(`<p>${mark(step.hint)}</p><button class="chip" data-fill>Fill in ${esc(step.answer)}</button>`);
          $('[data-fill]',main).onclick=()=>{entry.value=part=step.answer;reset();entry.scrollIntoView({block:'nearest'});};
        };
      }
      main.querySelectorAll('[data-piece]').forEach((button,i)=>button.onclick=()=>{
        part=choices[i];reset();
        const gap=$('.bc-gap',main);
        gap.textContent=spaces?'·'.repeat(part.length):part.replace(/ (?=")/g,'·');
        gap.classList.toggle('bc-indent',spaces);
        main.querySelectorAll('[data-piece]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        gap.scrollIntoView({block:'nearest',inline:'nearest'});
      });
      primary.onclick=()=>{
        if(passed) {
          if(!final) {at++;render();} else done();
          return;
        }
        entry?.blur();
        const result=run(m,step,part);
        passed=!!result.ok;
        if(passed){
          primary.textContent=final?'Examples':'Next';
          A.G.basics??={};
          A.G.basics[m.id]=Math.max(at+1,resume(A.G.basics,m.id));
          A.save();
        }
        if(result.code){
          read.hidden=false;
          read.onclick=()=>A.coach.open(result.code,m,step.src.split('|')[0].split('\n').length-1);
        }
        const output=result.output?`<pre>${esc(result.output)}</pre>`:'';
        feedback(`<div class="bc-response ${passed?'bc-ok':''}"><b>${passed?'Result':result.output?'Your result · try again':'Try this'}</b>${output}<p>${mark(result.note)}</p></div>`);
      };
      main.scrollTop=0;
      $('h2',main).focus({preventScroll:true});
    }
    render();
  }
  return {steps,resume,run,show};
})();
