/* The reader never runs a program, calls game tools or changes a player's data.
   The fixed walkthrough belongs only to the exact lesson it describes. For edits
   use the game's own parse tree and a small, read-only subset of expressions. */
window.LineReader = (function(){
  'use strict';
  const fmt=x=>'`'+String(x).replace(/`/g,'ˋ').replace(/\n/g,'\\n').slice(0,90)+'`';
  const label=x=>fmt(typeof x==='string'?JSON.stringify(x):Py.repr(x));
  const tests={'==':'is equal to','!=':'is different from','>':'is greater than','>=':'is at least','<':'is less than','<=':'is at most','in':'is in','not in':'is missing from','is':'is the same object as','is not':'is a different object from'};
  const builtins=['str','len','int'];
  // Tie the reasoning to the task, only when this is the worked solution.
  function solutionStep(id,line){
    switch(id+' '+line){
      case '2 host = city + "-" + str(number)':return ['Make the first server name and remember it as `host`.','Start with the city. The quoted dash goes in the middle. `str(number)` turns the number into text, so both `+` signs can join the pieces.','The `=` saves that finished name. The next line uses it to make the connection.'];
      case '2 next_host = city + "-" + str(number + 1)':return ['Keep the same city but move up one number.','The inner `+` adds one while the number is still a number. `str` then turns the answer into text. The other two `+` signs join that text to the city and dash.','`next_host` remembers this second name. If you added one after converting to text, Python would be trying to add a number to a word.'];
      case '3 elif fails >= 3:':return ['Check whether a warning is needed.','`elif` means “only ask this if the earlier test failed”. That first test already took care of five or more. Now three or more can only mean three or four.','A second `if` would ask again even after the first test passed. Someone with five failures could get two actions.'];
      case '4 lights_off()':return ['Switch the lights off once all the rooms are locked.','The line is back at the left edge, so it runs after the last trip through the loop. The brackets are empty because there’s just one switch.','Move it under `for` and the lights go out after the very first room.'];
      case '5 if badge in staff:':return ['Check whether the current visitor may enter.','The first `in` on the line above picks the next badge. This `in` asks a yes or no question about that one badge. The spaces at the start keep the check inside the loop.','A match leads to `let_in`. A missing name sends us to `else`.'];
      case '5 away += 1':return ['Count this visitor as one refusal.','`+= 1` adds one to the old count and saves the new count. The spaces put this under `else`, alongside the instruction that refuses entry.','Move it left by four spaces and you’d count every visitor, including those you let in.'];
      case '5 write_log(away)':return ['Record the final number of refusals.','This line starts at the left edge so it waits for everyone to be checked. The name `away` goes inside the parentheses because the log needs the number you counted.','Quotes around `away` would send the word itself instead of the number.'];
      case '6 if door["name"] == "fire exit":':return ['Find out if this door needs the special exit rule.','`door["name"]` reads the name on this door’s record. `==` asks whether that name matches the text `"fire exit"` exactly.','The indented step below runs only for an exit. Every other door skips that step.'];
      case '6 return not door["locked"]':return ['Pass the fire exit only if it is unlocked.','The record answers “is it locked?” We need the opposite answer. `not` flips it, so an unlocked exit gives `True`.','`return` ends the check for this door right here. That’s why the camera rule below never runs for an exit.'];
      case '6 return door["locked"] and door["camera"]':return ['For an ordinary door, require a lock and a working camera.','Each pair of square brackets reads one answer. `and` gives yes only if both answers are yes. Start this line directly under `if`. Only ordinary doors reach it.','This door fails if either answer is no. The game asks the same questions again for the next door.'];
    }
  }
  function simple(x,depth=0){
    if(!x||depth>9)return false;
    const ok=t=>simple(t,depth+1);
    switch(x.k){
      case 'Lit': case 'Name':return true;
      case 'Bin':return ['+','-'].includes(x.op)&&ok(x.l)&&ok(x.r);
      case 'Not':return ok(x.v);
      case 'And':case 'Or':return ok(x.l)&&ok(x.r);
      case 'Index':return ok(x.o)&&ok(x.i);
      case 'Cmp':return ok(x.l)&&x.ops.every(([,v])=>ok(v));
      case 'Call':return x.f.k==='Name'&&builtins.includes(x.f.n)&&x.a.length===1&&!x.kw.length&&ok(x.a[0]);
      case 'List':return x.a.length<=20&&x.a.every(item=>item.k==='Lit');
      case 'Dict':return x.a.length<=12&&x.a.every(pair=>pair.every(item=>item.k==='Lit'));
      default:return false;
    }
  }

  // Keep only small, known values from earlier straight-line code. Stop at
  // branches, mutations and loops instead of inventing a result for them.
  function facts(ast,at,vars){
    const py=new Py.Interp('');
    const origins=new Map();
    function set(name,val,where){
      if(val!==undefined&&Py.isValue(val)&&Py.repr(val).length<256){
        py.g.v.set(name,val);origins.set(name,where);
      }else{py.g.v.delete(name);origins.delete(name);}
    }
    for(const [key,val] of Object.entries(vars||{})){
      if(['string','number','boolean'].includes(typeof val) || (Array.isArray(val)&&val.length<20&&val.every(x=>typeof x==='string')))set(key,Py.fromJS(val),'The game gives you');
    }
    const read=x=>{
      if(!simple(x))return;
      try{
        const step=py.ev(x,py.g).next();
        if(step.done&&Py.isValue(step.value)&&Py.repr(step.value).length<256)return step.value;
      }catch(_){ /* unknown value or invalid operation */ }
    };
    for(const n of ast){
      if(n.line>=at)break;
      if(n.k==='Assign'&&n.tg.length===1&&n.tg[0].k==='Name'&&simple(n.v)){
        const val=read(n.v);
        set(n.tg[0].n,val,n.line<1?'The example gives you':'Line '+n.line+' saved');
      }else if(n.k==='Expr'&&n.v.k==='Call'&&n.v.f.n==='print'&&!n.v.kw.length&&n.v.a.every(item=>simple(item)))continue;
      else{
        for(const name of origins.keys())set(name,undefined);
        // Later explicit assignments can establish fresh values again.
      }
    }
    return {read,origins};
  }
  function create(src,m={},context={}){
    const lines=src.split('\n'), card=context.card, pre=card?.pre||'';
    const offset=pre?pre.split('\n').length:0;
    const manual=card?.code===src?card.walk:null;
    const index=new Map();
    let ast=[];
    function collect(nodes,parent){
      for(const n of nodes){
        n.line-=offset;
        index.set(n.line,{n,parent});
        if(Array.isArray(n.b))collect(n.b,n);
        if(Array.isArray(n.e))collect(n.e,n);
      }
    }
    if(!manual && src.length<32000){
      try{
        ast=new Py.Interp((pre?pre+'\n':'')+src).ast;
        collect(ast,null);
      }catch(_){ast=[];index.clear();}
    }
    function describe(i,notes){
      const line=lines[i].trim(), at=i+1, first=notes[0];
      if(manual?.[i])return manual[i];
      if(m.ch===8&&src===m.solution){
        const step=solutionStep(m.id,line);
        if(step)return step;
      }
      if(first[0].startsWith('Check '))return ['Check the punctuation on this line.',first[1],'After you fix it, tap Run to try again.'];
      if(!line)return ['This is a blank line.','Python skips a blank line. You can use it to separate two ideas.'];
      if(line.startsWith('#'))return ['This is a note for you.','The `#` tells Python to ignore everything after it on this line. Write your instruction on a new line below it.'];
      if(/^else\s*:/.test(line))return ['Do this if none of the earlier tests passed.','`else` covers every case left over. The colon tells Python which steps come next.','Line up `else` with the `if` it belongs to. Indent the actions underneath.'];
      let {n,parent}=index.get(at)||{};
      if(!n){
        try{n=new Py.Interp(line+(/:$/.test(line)?'\n    pass':'')).ast[0];}catch(_){ /* unfinished line */ }
      }
      const note=key=>notes.find(t=>t[0]===key)?.[1];
      const fallback=()=>['Check the lines above and below to see where this step belongs.',(first[0]==='Indent'?notes[1]:first)[1],note('Indent')];
      if(!n)return fallback();
      const {read,origins}=facts(ast,at,context.vars);
      const val=x=>x?.k==='Name'?fmt(x.n):x?.k==='Lit'?label(x.v):x?.k==='Index'?val(x.o)+' at '+val(x.i):'the result here';
      const saved=name=>origins.has(name)?origins.get(name)+' '+label(read({k:'Name',n:name}))+' for '+fmt(name)+'. ':'';
      const scope=parent?.k==='For'?'The spaces at the start put this step inside the loop. It runs once per item.':parent?.k==='If'?'The spaces at the start show which answer leads to this step.':parent?.k==='Def'?'This step belongs to '+fmt(parent.name)+' and runs when you use that function.':'';
      function reason(x){
        if(!x)return '';
        switch(x.k){
          case 'Name':return saved(x.n)+'Without quotes, Python looks up the value of '+fmt(x.n)+'. With quotes, Python uses the word itself.';
          case 'Lit':return x.v===null?'`None` means there is no value here.':typeof x.v==='string'?'Python uses the text between the quotes. The quotes mark where that text starts and ends.':
            typeof x.v==='boolean'?'Python uses `True` for yes and `False` for no. Quoting the word would make it text.':'With no quotes around '+label(x.v)+', Python reads it as a number you can calculate with.';
          case 'Bin':{
            const a=read(x.l), b=read(x.r);
            if(x.op==='+'){
              if(typeof a==='string'&&typeof b==='string')return 'Both sides are text. Python starts with '+label(a)+' and puts '+label(b)+' right after it. The `+` adds no spaces.';
              if(typeof a==='bigint'&&typeof b==='bigint')return 'Python adds '+label(a)+' and '+label(b)+' because both are numbers. If you put quotes around each number, `+` would join them as text.';
              if((typeof a==='string'&&typeof b==='bigint')||(typeof b==='string'&&typeof a==='bigint'))return 'One side is text and the other is a number. To make a label, use `str` to turn the number into text before joining the pieces.';
              if(x.r.k==='Call'&&x.r.f.n==='str')return reason(x.r)+' The `+` then joins the text in order.';
            }
            return note(x.op)||'Work out the pieces on each side of '+fmt(x.op)+' first.';
          }
          case 'Cmp':{
            const [op,r]=x.ops[0];
            if(x.ops.length>1)return 'Read the comparisons from left to right. Every comparison has to pass.';
            return (x.l.k==='Name'?saved(x.l.n):'')+'Check whether '+val(x.l)+' '+(tests[op]||op)+' '+val(r)+'. '+(op==='=='?'Two equals signs ask a question. A single one would save a value.':op.length===2&&!/[a-z]/i.test(op)?'Keep the two marks together so Python reads one test.':'');
          }
          case 'Call':{
            const arg=x.a[0];
            if(arg&&builtins.includes(x.f.n)){
              const inner=read(arg);
              const input=inner===undefined?val(arg):label(inner);
              const start=arg.k==='Bin'?reason(arg)+' ':'';
              if(x.f.n==='str')return start+'`str` turns '+input+' into text so you can join it to a word.';
              if(x.f.n==='len')return start+'`len` counts the items in '+input+'. For text it counts characters, including spaces.';
              return start+'`int` turns '+input+' into a whole number for a calculation.';
            }
            return note(x.f.n)||'Work out the inputs inside the parentheses first, then run the named action.';
          }
          case 'Index':return 'The square brackets tell Python which part of '+val(x.o)+' to read. '+(typeof x.i?.v==='string'?'Look for the label '+val(x.i)+' and use the answer stored beside it.':'For a list, the first position is zero.');
          case 'And':return 'The word `and` means both checks must pass. If the first fails, there is no need to check the second.';
          case 'Or':return 'The word `or` means one passing check is enough. If the first passes, Python skips the second.';
          case 'Not':return '`not` reverses the answer. A yes becomes a no, and a no becomes a yes.';
          case 'List':return 'Square brackets keep the items together in order. Commas separate the items.';
          case 'Dict':return 'The curly braces keep related facts together. Each colon pairs a label with the value to remember.';
          default:return note('Slice')||note('f-string')||'Python works out this part before passing on its result.';
        }
      }
      const v=n.v, answer=read(v);
      if(n.k==='Assign'){
        const left=n.tg[0].k==='Name'?n.tg[0].n:line.split('=')[0].trim(), name=fmt(left);
        const title=answer===undefined?'Save the result on the right under '+name+'.':'Remember '+label(answer)+' under the name '+name+'.';
        const why=v.k==='Lit'&&typeof v.v==='string'?'The quotes mark the text to remember. The `=` gives that text a name, '+name+', so you can ask for it later.':'Read the right side of `=` first. '+reason(v);
        const next=lines[i+1]?.trim();
        let effect='Use `=` to save a value. Use `==` to check whether two values are equal.';
        if(n.tg.length===1&&n.tg[0].k==='Name'){
          if(next==='unlock('+left+')')effect='The door is still closed. The next line uses '+name+' to choose which door to open.';
          else if(next==='print('+left+')')effect='This line saves the value. The next line uses `print` to show it.';
          else if(origins.has(left))effect='This replaces the earlier value of '+name+'. Later lines will use the new value.';
        }
        return [title,why,effect];
      }
      if(n.k==='Aug')return ['Update '+val(n.t)+' and keep the new value.',note(n.op+'=')||reason(v),scope];
      if(n.k==='For'){
        const list=read(n.it);
        return ['Take one item at a time from '+val(n.it)+'.','Each time through the list, '+val(n.tg)+' stands for the current item. The colon starts the steps to repeat.',
          Array.isArray(list)&&list.length?'First '+val(n.tg)+' holds '+label(list[0])+'. The steps moved to the right below this line repeat once for each item.':'Move the steps that repeat to the right. Line up the next step with `for` to do it once after the loop.'];
      }
      if(n.k==='If'||n.k==='While'){
        const yes=parent?undefined:read(n.t);
        return [n.k==='While'?'Keep repeating the steps below while this is true.':line.startsWith('elif')?'Ask this question if the earlier checks failed.':'Check whether Python should run the steps below.',reason(n.t),
          typeof yes==='boolean'?(yes?'Here the answer is yes, so the steps below run.':'Here the answer is no, so the indented steps are skipped.'):'A colon ends the question. The steps below it start farther to the right. Python runs them only for a yes answer.'];
      }
      if(n.k==='Def')return ['Create a function called '+fmt(n.name)+'.',n.ps.length?'The names inside the round brackets tell you what this function needs. When you run it, Python gives '+n.ps.map(fmt).join(', ')+' the values you provide.':'Empty parentheses mean this action needs no inputs.', 'The colon introduces the steps. Python saves them now and runs them when you use '+fmt(n.name)+'.'];
      if(n.k==='Return'){
        if(m.id==='6'&&src===m.starter)return ['Tell the game that every door passes.','`True` means yes. This starting line sends back yes without checking the lock or the camera. That is why it accepts even an unsafe door.','Replace this line with a decision. Ask whether the door is the fire exit first.'];
        return ['Finish the function and send back its answer.',v?reason(v):'With no value here, Python sends back `None`.', '`return` gives the answer to the code that asked for it. Use `print` if you also want to show it on screen.'];
      }
      if(n.k==='Expr'&&v.k==='Call'){
        const f=v.f.n, arg=v.a[0], name=fmt(f||'this action');
        if(f==='print'){
          const values=v.a.map(read);
          const known=!parent&&!v.kw.length&&values.every(x=>x!==undefined);
          const why=v.a.length>1?'The comma separates the things to show. By default, `print` puts a space between them.':arg?reason(arg):'There is nothing between the parentheses, so Python prints a blank line.';
          const action=arg?.k==='Name'?'the value saved under '+val(arg):arg?.k==='Lit'?'the value inside the brackets':'the answer from inside the round brackets';
          const title=v.a.length>1?'Show these values on one line.':!arg?'Leave one blank line on screen.':'Show '+action+' on screen.';
          const effect=known&&values.length?'You’ll see '+fmt(values.map(Py.str).join(' '))+'.':scope||'The parentheses run `print`. Python works out the part inside before displaying it.';
          if(m.ch===8&&src===m.starter){
            const prompt={2:'The task needs a dash where you see the space. Build the name first, then use `connect` to reach that computer.',3:'This only shows the count. You still need a rule to choose the response.',4:'You’ll see a room name each time. Showing a name leaves the door open. Which action should replace `print`?',5:'This shows each badge. It does not decide who may enter. Compare the current badge with the staff list here.'};
            if(prompt[m.id])return [title,why,(known?effect+' ':'')+prompt[m.id]];
          }
          return [title,why,effect];
        }
        if(f&&m.tools&&Object.hasOwn(m.tools,f)){
          const input=read(arg);
          const what=input!==undefined&&['lock','unlock','connect'].includes(f)?({unlock:'Open the door named ',lock:'Lock the door named ',connect:'Connect to the server named '})[f]+label(input)+'.':m.tools[f].doc;
          return [what,'Hexward gives you an action called '+name+'. '+(arg?reason(arg):'The empty parentheses tell it to act now without any extra information.'),scope||'The round brackets run the action. If you leave them off, nothing happens.'];
        }
        return ['Run '+name+' with the values inside the parentheses.',reason(v),scope];
      }
      if(n.k==='Expr')return ['Work out the result of this line.',reason(v),scope||'To see the answer on screen, put this calculation inside `print( )`.'];
      return fallback();
    }
    return (i,notes)=>{
      try{return describe(i,notes).filter(Boolean);}
      catch(_){return ['Read this line in context.',notes[0][1]];}
    };
  }
  return {create};
})();
