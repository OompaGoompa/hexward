/* Syntax help is read-only. Only the six fixed prediction exercises run here. */
window.CodeGuide = (function () {
  'use strict';
  const trials = [
    {title:'Names or text?', src:'door = "lab"\nprint(door)', choices:['door','lab','"lab"'],
      hint:'A name without quotes stands for the value you saved.', why:'Python looks up `door` and prints its value. `print("door")` would show the word door instead.'},
    {title:'Which space stays?', src:'print("7 " + "1")', choices:['71','8','7 1'],
      hint:'Look just before the closing quote after 7. That space belongs to the text.', why:'The space after 7 is part of the first string. The spaces around `+` only help us read the code. Remove those two and the result stays the same.'},
    {title:'Inside the boundary', src:'fails = 5\nif fails >= 5:\n    print("hold")\nelse:\n    print("go")', choices:['hold','go','hold\ngo'],
      hint:'`>=` includes a count of exactly five. The first matching branch runs.', why:'`>=` is one operator. Keep the two symbols together. `>` alone would leave 5 out.'},
    {title:'What repeats?', src:'for n in [1, 2]:\n    print(n)\nprint("end")', choices:['1\nend\n2\nend','1\n2\nend','2\nend'],
      hint:'Only the line indented under `for` repeats.', why:'The first print runs twice, once per item. The last line lines up with `for`, so it runs once after the loop.'},
    {title:'Which badge?', src:'staff = ["ana", "bo"]\nprint("ana " in staff)', choices:['True','ana','False'],
      hint:'Compare the characters between the quotes, including the space.', why:'`in` looks for a matching list item. The badge has a trailing space, so it differs from `"ana"`.'},
    {title:'Read a record', src:'def ready(d):\n    return d["locked"]\nprint(ready({"locked": True}))', choices:['True','locked','d'],
      hint:'Follow the innermost call. Which value is stored under the key `"locked"`?', why:'`ready(...)` receives a dictionary. `d["locked"]` reads one value. `return` sends that value back to `print`.'}
  ];
  const normalize = raw => trials.map((_,i)=>Array.isArray(raw) && raw[i]===true);
  const count = g => normalize(g.syntax).filter(Boolean).length;
  function grade(g,i,choice) {
    if (!Number.isInteger(i) || !trials[i] || !Number.isInteger(choice) || !trials[i].choices[choice]) return false;
    const out=[], test=trials[i];
    const it=new Py.Interp(test.src,{max:2000,print:t=>out.push(t)});
    for(const _ of it.run()) { /* capture only the printed values */ }
    if(out.join('\n')!==test.choices[choice])return false;
    g.syntax=normalize(g.syntax);
    g.syntax[i]=true;
    return true;
  }

  // Keep strings and comments intact, including on unfinished lines in the editor.
  function parts(line) {
    return line.match(/#[^\n]*|[frb]?(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)|[a-z_]\w*|0x[\da-f]+|\d+(?:\.\d+)?|\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|<<|>>|\S/gi)||[];
  }
  const word = t => /^[a-z_]\w*$/i.test(t||'');
  const value = t => t && (word(t) ? !Py.KW.has(t)||['True','False','None'].includes(t) : /^(?:[)\]}]|[frb]?['"]|\d)/i.test(t));
  const strings = t => /^[frb]?["']/i.test(t);
  const dictionary = {
    print:'Display the values inside the parentheses. With multiple inputs, `print("A", "B")` inserts a space between them.',
    str:'Turn the value inside the parentheses into text. `str(7)` gives `"7"`.',
    int:'Convert a suitable value to a whole number. `int("7") + 1` gives 8.',
    len:'Count the items in a collection or the characters in a string.',
    range:'Generate numbers for a loop. `range(1, 4)` gives 1, 2 and 3. The stop value is excluded.',
    sorted:'Return a new list in order. The original collection stays unchanged.',
    append:'Add one item to the end of a list.', split:'Break text into a list of pieces.', join:'Combine strings using the text before the dot as the separator.',
    get:'Look up a key and use a fallback if it is missing.', items:'Read each key together with its value.',
    lower:'Return the text in lowercase.', strip:'With empty parentheses, return the text without spaces or other whitespace at either end.',
    startswith:'Check whether the text starts with the supplied value.', endswith:'Check whether the text ends with the supplied value.',
    replace:'Return text with the specified replacement made.', sum:'Add up the numbers in a collection.',
    min:'Find the smallest value.', max:'Find the largest value.', abs:'Find the distance of a number from zero.'
  };
  const concepts = [
    ['if','Test a condition. The indented action runs when it is true. Write `if ready:`. The space separates two words. Parentheses around the condition are optional.'],
    ['elif','Try this condition only if the earlier branches failed. Align `elif` with `if`.'],
    ['else','Handle the remaining case. `else:` needs no condition, so the colon follows the word directly.'],
    ['for','Repeat the indented steps for each item. In `for door in doors:` the singular name holds the current item. Spaces separate the four words.'],
    ['while','Repeat the indented steps while the condition stays true.'],
    ['def','Define a function. In `def double(n):` the space separates the keyword from the name. The parentheses name the inputs. Later, `double(3)` runs it with 3.'],
    ['return','Send a value back and leave the function. `return` is a keyword, so it needs no parentheses. A space before a name separates the words, as in `return total`.'],
    ['break','Leave the nearest loop now.'],['continue','Skip the rest of this round and start the next one.'],
    ['pass','Leave a placeholder where Python expects an instruction. It does nothing.'],
    ['in','Outside the loop header, `in` tests membership. For example, `"a" in ["a", "b"]` gives `True`.'],
    ['and','Both conditions must be true for the combined test to pass.'],
    ['or','At least one condition must be true for the combined test to pass.'],
    ['not','Reverse a truth test. `not False` gives `True`.'],
    ['True','A true or false value is called a Boolean. Keep the capital letters and leave off the quotes.'],
    ['False','`False` is a Boolean. `"False"` is text, so it behaves differently in a condition.'],
    ['None','A special value that represents no result. Leave off the quotes.'],
    ['==','Compare two values. The answer is `True` or `False`. A single `=` would assign a value.'],
    ['!=','Test whether two values differ. Keep both symbols together.'],
    ['>=','Greater than or equal to. `5 >= 5` is true. Keep the symbols together.'],
    ['<=','Less than or equal to. `5 <= 5` is true. Keep the symbols together.'],
    ['>','Strictly greater than. Equal values fail the test.'],['<','Strictly less than. Equal values fail the test.'],
    ['+=','Update the current value. For a number, `n += 1` adds one and saves the new total in `n`.'],
    ['-=','Subtract the amount on the right and save the result.'],
    ['*=','Multiply by the amount on the right and save the result.'],
    ['/=','Divide by the amount on the right and save the result.'],
    ['&','Compare corresponding bits of two integers. Each result bit is 1 only where both bits are 1.'],
    ['|','Compare corresponding bits of two integers. Each result bit is 1 where either bit is 1.'],
    ['^','Compare corresponding bits of two integers. Each result bit is 1 where the bits differ. Use `**` for powers.'],
    ['<<','Shift the bits of an integer to the left. Each place doubles its value.'],
    ['>>','Shift the bits of an integer to the right. Each place divides by two and rounds down.'],
    ['+','Add numbers or join two strings or lists. `7 + 1` gives 8. `"7" + "1"` gives `"71"`.'],
    ['-','Subtract one number from another or mark a negative number. A dash inside quotes is literal text.'],
    ['*','Multiply numbers or repeat a sequence. `"ha" * 2` gives `"haha"`.'],
    ['**','Raise a number to a power. `2 ** 3` gives 8.'],
    ['/','Divide one number by another.'],['//','Divide and round down to a whole number.'],['%','Find the remainder after division. `7 % 3` gives 1.'],
    ['.','Access a property or method of the value on the left. `word.lower()` calls the lower method on word.'],
    [',','Separate items or inputs. A space after a comma is for readability. The comma itself keeps the items separate.']
  ];
  // Pairs can span lines. Ignore punctuation inside strings and comments.
  function pairing(lines,index) {
    const closing={'(':')','[':']','{':'}'}, pending=[];
    for(const [row,line] of lines.entries()){
      for(const t of parts(line)){
        if(Object.hasOwn(closing,t))pending.push({t,row});
        else if([')',']','}'].includes(t)){
          const top=pending.pop();
          if(!top && row===index)return 'There is no opening bracket for `'+t+'`. Check for an extra closing bracket.';
          if(top && closing[top.t]!==t && (top.row===index||row===index))
            return 'The `'+top.t+'` on line '+(top.row+1)+' needs `'+closing[top.t]+'`. Check the `'+t+'` on line '+(row+1)+'. Close the innermost pair first.';
        }
      }
    }
    const missing=pending.reverse().find(item=>item.row===index);
    if(missing)return 'The opening `'+missing.t+'` needs a matching `'+closing[missing.t]+'`. Put it after the last item that belongs inside this pair.';
  }
  function spacing(tokens,indent,calls) {
    const tips=[];
    if(indent)tips.push('Leading spaces put this step inside a block. Line it up with the other steps in that block.');
    const pair=tokens.findIndex((t,i)=>i && word(tokens[i-1]) && (word(t)||/^\d/.test(t)));
    if(pair>0)tips.push('Keep a space in `'+tokens[pair-1]+' '+tokens[pair]+'` so Python can read two separate parts.');
    const op=tokens.find(t=>['==','!=','>=','<=','+=','-=','**','//'].includes(t));
    if(op)tips.push('Keep `'+op+'` together. Spaces on either side help you read it.');
    if(tokens.some(strings))tips.push('Spaces inside quotes belong to the text. `"7 "` ends with a space and `"7"` does not.');
    if(tokens.includes('+'))tips.push('`7+1` and `7 + 1` do the same calculation. The spaces around `+` help you read it.');
    if(tokens.includes('='))tips.push('`n=1` and `n = 1` both save 1. Spaces around `=` make the assignment easier to spot.');
    if(tokens.includes(','))tips.push('The comma separates items. A space after it makes them easier to read.');
    if(calls)tips.push('A call usually has no gap before `(`. Python can already tell where the name ends. `print (7)` also works.');
    if(!tips.length)tips.push('Leave a space between words like `return total`. Punctuation already separates the parts of `items[0]` and `else:`.');
    return tips.join(' ');
  }
  function explain(src,index=0,m={}) {
    const lines=Py.clean(src).split('\n');
    index=Math.min(Math.max(index,0),lines.length-1);
    const line=lines[index], raw=parts(line), tokens=raw.filter(x=>x[0]!=='#');
    const notes=[];
    const add=(key,text)=>{if(!notes.some(n=>n[0]===key))notes.push([key,text]);};
    if(!tokens.length){
      add(raw.length?'# Comment':'Blank line',raw.length?'A comment is a note for people. Python skips the text after `#` outside quotes. Write your instruction on its own line.':'Blank lines separate ideas. They do not run an action.');
      return notes;
    }
    if(tokens.some(t=>strings(t)&&! /^(?:[frb])?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/i.test(t)))
      add('Check quotes','Find the opening quote and close the text with the same kind of quote. In `print("Hi")`, the closing quote comes before the closing parenthesis.');
    const warning=pairing(lines,index);
    if(warning)add('Check pair',warning);
    const has=t=>tokens.includes(t), first=tokens[0];
    const indent=line.match(/^[ \t]*/)[0];
    if(indent)add('Indent',`This line starts with ${indent.includes('\t')?'a tab or mixed spacing':indent.length+' spaces'}. Leading spaces show which block a step belongs to. Use four more spaces for each new level and line up steps in the same block.`);
    if(Py.KW.has(first)){
      const term=concepts.find(c=>c[0]===first);
      if(term)add(...term);
    }
    const stack=[];
    for(let i=0;i<tokens.length;i++){
      const t=tokens[i], before=tokens[i-1], next=tokens[i+1], parent=stack[stack.length-1];
      if(t==='('){
        const definition=tokens[i-2]==='def';
        const call=value(before)&&!definition;
        stack.push(definition?'def':call?'call':'group');
        if(definition)continue;
        if(!call){
          add('( ) Group','Parentheses here group an expression. `(2 + 3) * 4` adds first. They can also hold a tuple such as `(2, 3)`.');
        }else{
          if(word(before)){
            if(Object.hasOwn(dictionary,before))add(before,dictionary[before]);
            else if(m.tools && Object.hasOwn(m.tools,before))add(before,m.tools[before].doc+' The parentheses tell the game to run this tool.');
            else add(before,'The name before the parentheses tells Python which function to call.');
          }
          if(next===')')add('() Empty','Call the function now, with no inputs. Leaving off both parentheses would refer to the function without running it.');
          else add('( ) Call','The parentheses hold the inputs to a function. Python works out the inputs first, then calls the function. A name alone just refers to it.');
          if(parent==='call')add('Nested calls','Read from the inside out. In `print(str(7))` the inner call creates text and the outer call displays it. Each opening parenthesis needs its own closing one.');
        }
      }else if(t==='['){
        const lookup=value(before);
        stack.push(lookup?'index':'list');
        if(lookup)add('[ ] Lookup','Square brackets after a value select an item. `names[0]` reads the first item. `door["name"]` looks up the key `"name"`. The brackets do not call a function.');
        else add('[ ] List','Square brackets here build a list. `["a", "b"]` holds two items. `[]` starts an empty list.');
      }else if(t==='{'){
        stack.push('map');
        add('{ }','Curly braces can hold key and value pairs, as in `{"name": "lab"}`. With values alone, `{"a", "b"}` creates a set. `{}` is an empty dictionary.');
      }else if(')]}'.includes(t))stack.pop();
      else if(t===':'){
        if(parent==='index')add('Slice','Select part of a sequence. `items[1:3]` selects positions 1 and 2, stopping before 3.');
        else if(parent==='map')add('Key : value','The key goes on the left of the colon and its value on the right.');
        else if(has('lambda'))add('lambda','The colon separates the inputs from the expression a short function returns.');
        else add(': Block','The colon starts a block. On the next line, indent the steps that belong to it. Return to the previous indent when the block ends.');
      }else if(t==='='){
        if(parent==='call'||parent==='def')add('Named input','Within a call, `name=value` supplies an input by name. Within a definition, it supplies a default value.');
        else add('= Assign','Work out the right side and save the result on the left. `door = "lab"` gives the name door a value. Use `==` to compare values.');
      }else if(strings(t)){
        add('Quotes','Matching quotes tell Python to read text. `"door"` means the word door. `door` means the value saved under that name. Spaces inside quotes belong to the text.');
        if(/^f/i.test(t))add('f-string','The `f` before the quote lets you insert a value between braces inside the text. Keep the `f` next to the quote.');
      }
    }
    for(const [name,description] of m.vars||[])if(has(name))add(name,'The mission supplies `'+name+'`. It represents '+description+'. Use the name without quotes to read its value.');
    for(const [key,text] of concepts)if(has(key)&&!(key==='in'&&has('for')))add(key,text);
    if(raw.length!==tokens.length)add('# Comment','Python ignores the note after `#` outside quotes. Put code before the comment or on a new line.');
    if(!notes.length)add('Names','An unquoted name refers to a stored value. A bare function name refers to the function. Add parentheses to call it.');
    add('Spaces',spacing(tokens,indent,notes.some(([key])=>key==='() Empty'||key==='( ) Call')));
    return notes;
  }

  const tips=[
    '`door = "lab"` stores text. `unlock(door)` calls a game tool with that value. Leave quotes off `door` so Python reads the variable. A line starting with `#` is only a note.',
    '`number + 1` adds first. `str(number + 1)` turns that result into text. Join it to the city with `+`. In `"-"` the dash is text, so it appears in the name.',
    '`if` and `elif` start tests. Leave a space before `fails` to keep the words separate. Keep `>=` together. End the test with `:` and indent its action. `lock()` takes no input but still needs parentheses to run.',
    '`for door in doors:` has four separate words. `door` is one item, `doors` is the list. Indent `lock(door)` to repeat it. Line up `lights_off()` with `for` to run it once.',
    '`if badge in staff:` checks one badge. Use four spaces for `if` and `else` inside the loop, then eight for each action inside a branch. `away += 1` updates the count. Leave `write_log(away)` outside both blocks.',
    '`def safe(door):` names the input. `door["name"]` reads one entry from it. `==` compares two values. `return` sends back an answer and ends this call. It is a keyword, so `return True` needs no parentheses.'
  ];
  function shell(power=false) {
    return `<details class="cg-shell"><summary>Why the spaces in a command?</summary>
      <p>${power?'PowerShell':'The terminal'} reads the first word as a command. A space separates it from the next input.</p>
      <pre class="cmd">${power?'Get-Content notes.txt':'cat notes.txt'}</pre>
      <p>Here <code>notes.txt</code> is an example filename. The dot is part of its name. You would type the command and filename together on one line.</p>
      <p>${power?'The hyphen in <code>Get-Content</code> belongs to the command name.':'In <code>ls -a</code>, a space separates the command from its option. Keep <code>-a</code> together.'} A Python call such as <code>print("Hi")</code> uses parentheses for inputs instead.</p></details>`;
  }
  function ui(A) {
    const {app,esc,mark,$}=A;
    function open(src,m={},index=0) {
      src=Py.clean(src);
      const lines=src.split('\n');
      let at=Math.max(0,Math.min(index,lines.length-1)), visible=false;
      const sheet=A.sheet('cg-sheet',`<div class="cg-top"><h2>Read the code</h2><button class="chip" data-x>Close</button></div>
        <div class="cg-lines"><button class="chip" aria-label="Previous line">←</button><b></b><button class="chip" aria-label="Next line">→</button></div>
        <pre class="code" tabindex="0"></pre><button class="cg-space"></button>
        <div class="cg-parts"></div><div class="cg-answer" aria-live="polite"></div>`);
      const prev=$('.cg-lines button',sheet), next=$('.cg-lines button:last-child',sheet);
      const spaces=$('.cg-space',sheet), pre=$('pre',sheet), box=$('.cg-parts',sheet);
      function drawCode(){
        pre.textContent=visible?lines[at].replace(/ /g,'·').replace(/\t/g,'→   '):lines[at]||' ';
        spaces.textContent=visible?'Hide marks · Each dot marks a space':'Show spaces';
        spaces.setAttribute('aria-pressed',visible);
      }
      function draw(){
        prev.disabled=at===0;next.disabled=at===lines.length-1;
        $('.cg-lines b',sheet).textContent='Line '+(at+1)+' of '+lines.length;
        drawCode();
        const notes=explain(src,at,m);
        const select=n=>{
          [...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
          $('.cg-answer',sheet).innerHTML=mark(notes[n][1]);
        };
        box.replaceChildren(...notes.map(([key],i)=>el('button',{type:'button',onclick:()=>select(i)},key)));
        select(visible && notes[notes.length-1][0]==='Spaces'?notes.length-1:0);sheet.scrollTop=0;
      }
      prev.onclick=()=>{if(at>0){at--;draw();}};
      next.onclick=()=>{if(at<lines.length-1){at++;draw();}};
      spaces.onclick=()=>{visible=!visible;drawCode();};
      draw();
    }
    function trial(i) {
      const data=trials[i], done=A.G.syntax[i];
      const node=el('section',{class:'cg-test'});
      node.innerHTML=`<div class="cg-top"><h3>${esc(data.title)}</h3><small class="cg-score">${done?'Solved':count(A.G)+' / 6'}</small></div>
        <pre class="cmd">${esc(data.src)}</pre><p>What will this print?</p>
        <div class="cg-choices">${data.choices.map(s=>`<button type="button">${esc(s)}</button>`).join('')}</div>
        <div class="cg-result" role="status">${done?'Try it again or review the explanation.':'Solve six predictions to unlock the Pixel visor.'}</div>`;
      const buttons=[...node.querySelectorAll('button')];
      buttons.forEach((b,j)=>b.onclick=()=>{
        const ok=grade(A.G,i,j);
        b.className=ok?'cg-right':'cg-wrong';
        const result=$('.cg-result',node);
        if(ok){
          A.save();
          buttons.forEach(k=>k.disabled=true);
          const n=count(A.G);
          app.querySelectorAll('.cg-score').forEach(x=>{if(x.textContent!=='Solved')x.textContent=n+' / 6';});
          $('.cg-top small',node).textContent='Solved';
          result.innerHTML=`<b>Correct · ${n}/6</b> ${mark(data.why)}${n===6?'<p>Pixel visor unlocked! Open your portrait at HQ, then choose Gear.</p>':''}`;
        }else result.innerHTML=`<b>Try again.</b> ${mark(data.hint)}`;
        result.scrollIntoView({block:'nearest'});
      });
      return node;
    }
    function lesson(card,m,c) {
      const bar=el('div',{class:'cg-bar'});
      const src=()=>$('.exed',card)?.value??c.code;
      const read=el('button',{type:'button',onclick:()=>open(src(),m)},'Explain code');
      const space=el('button',{type:'button',onclick:()=>{
        const s=src();
        open(s,m,Math.max(0,s.split('\n').findIndex(l=>l.trim()&&!l.trim().startsWith('#'))));
        const b=[...app.querySelectorAll('.cg-parts button')].find(x=>x.textContent==='Spaces');
        if(b)b.click();
        $('.cg-space').click();
      }},'Why spaces?');
      bar.append(read,space);
      const pre=$('pre.code:not(.given)',card);
      pre.after(bar);
      if(c.pre){
        const given=$('.given',card);
        given.after(el('button',{type:'button',class:'cg-link',onclick:()=>open(c.pre,m)},'Explain the supplied values'));
      }
    }
    function task(m){
      const fn=m.defs?.[0]?.[0], tool=Object.values(m.tools)[0]?.sig;
      let tip;
      if(m.ch===8)tip=tips[+m.id-1];
      else if(fn){
        tip='In `def '+fn+':`, the parentheses name the inputs the game will supply. Keep this line. Indent the steps below it. Use `return` to send an answer back. `print` only displays it.';
      }else if(tool){
        tip='Read `'+tool+'` under **Available tools**. The name before `(` tells you which action runs. '+
          (tool.endsWith('()')?'Keep the empty `()` to run it without inputs.':'The names inside the parentheses show what to supply. Use your own values in that order. Separate multiple inputs with commas.');
      }else tip='Read the starter code first. Comments beginning with `#` explain what to work on. Python skips those notes when you run the program.';
      if(m.ch!==8 && m.vars?.length)tip+=' The game already supplies `'+m.vars[0][0]+'`. Use the name without quotes to read its value.';
      return `<details class="cg-tip"><summary>Why is it written this way?</summary><p>${mark(tip)}</p>
        <p>In <b>Code</b>, tap a line and choose <b>Explain</b> to see what each part does.</p>
        <button type="button" class="cg-link" data-starter>Explain starter code</button></details>`;
    }
    function practice(){
      A.show('manual',`<section class="box"><div class="cg-top"><h2>Predict the output</h2><b class="cg-score">${count(A.G)} / 6</b></div>
        <p>Read each snippet and choose what Python will print. Retry as often as you like. Solve all six to unlock the Pixel visor.</p>
        <button class="btn alt" data-go="manual">Back to Manual</button></section>`,'Code practice');
      const main=$('main',app);
      trials.forEach((_,i)=>main.append(trial(i)));
    }
    app.addEventListener('click',e=>{
      const b=e.target.closest('[data-cg]');
      if(!b)return;
      if(b.dataset.cg==='practice')return practice();
      const field=$('#'+b.dataset.cg);
      if(field){
        const code=field.value;
        open('return '+code,{},code.slice(0,field.selectionStart).split('\n').length-1);
      }
    });
    return {open,task,lesson,trial,practice};
  }
  return {explain,grade,trials,normalize,count,ui,shell};
})();
