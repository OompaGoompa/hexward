window.UnderUI=function(A,helpers){
  'use strict';
  const {app,$,show,save}=A,{download}=helpers,U=Underground,X=UnderExport;
  const state=()=>A.G.under;
  const button=(k,t,alt=false)=>`<button data-ug="${k}" class="btn${alt?' alt':''}">${t}</button>`;
  const preview='<button class="btn alt" data-op-preview="buddy" data-piece="7">Try on · Vesper bat</button>';
  const banner=()=>`<button class="hx-launch ug-launch" data-ug="base">${A.spr('chip')}<span><b class="px">Underground</b>
    <small>Platform 09 · ${U.rep(state())}/90 rep</small></span><span class="hx-arrow">→</span></button>`;
  const names=['Your crew',...U.teams.map(t=>t.name)];
  function render(page,content,art=false){
    const s=state();
    const nav=['base','match','room','league'].map((id,j)=>`<button data-ug="${id}" aria-pressed="${page===id}">${['Base','Play','Decor','Table'][j]}</button>`).join('');
    show('hq',`<div class="seg ug-tabs">${nav}</div>
      ${art?'<canvas class="pix" id="ug-stage" width="240" height="144" role="img" aria-label="Your hideout and both rival captains under the tram tracks"></canvas>':''}
      ${content}<div class="ug-footer"><button data-roam="play">↑ Street</button><button data-hx="home">HexOS →</button></div>`,
      'Underground',`Season ${s.season} · ${U.rep(s)}/90 rep`);
    const cv=$('#ug-stage');
    if(cv){const fn=UnderArt(cv,A.G);fn(0,1200);A.loop({cv,fn});}
  }
  function scores(values){
    const max=Math.max(100,...values);
    return `<div class="ug-board">${values.map((v,j)=>`<div><span>${names[j]}</span><i><em style="width:${v/max*100}%"></em></i><b>${v}</b></div>`).join('')}</div>`;
  }
  const endings=[
    'Rin hands the broadcast keys to a joint crew. The pier and radio teams agree on one shared watch.',
    'Rin borrows your train checklist. Kestrel adds a duplicate check before the next night shift.',
    'Noor brings the archive team upstairs. The museum lends its quiet room to a new radio watch.',
    'Noor pins your inspection log above the console. Lantern stops holding back the last warning on the night line.'
  ];
  function base(message=''){
    const s=state(),n=U.slot(s),c=U.rounds[U.stage(s)],crew=U.teams[s.partner];
    const points=U.board(s),other=Math.max(...points.slice(1)),title=points[0]>other?'League champions':points[0]===other?'Joint leaders':'Season complete';
    const body=n===3?`<h2>${title}</h2><p>${endings[2*s.partner+s.final]}</p>
      ${scores(points)}<small>Story endings · ${[1,2,4,8].filter(v=>s.endings&v).length}/4</small>
      ${button('again','Next season') }<small>Keep your best reputation, equipment and decor. The current standings reset.</small>`:
      c?`<span class="ug-label">Round ${n+1}/3 · ${c.site}</span><h2>${c.title}</h2>
        <p>${!n?'Compete against Kestrel and Lantern over three rounds. Build a rule that spots real incidents while keeping false alarms low.':c.intro}</p>
        ${button('match',s.desk.locked?'Resume replay':!n?'Enter the league':'Build your rule')}
        <small>All three teams use the same records. Take as long as you need.</small>`:
      `<h2>${n===1?'A private invitation':'One last decision'}</h2>
        <p>${n===1?'Two captains offer to take you on their next job. Each has a different lead.':crew.captain+' has a clean summary ready. Share it with the league or take the last train alone?'}</p>
        ${button('match','Choose your path')}`;
    render('base',`<section class="box ug-panel">${message?`<b role="status" class="ug-label">${message}</b>`:''}${body}</section>
      <section class="box ug-card"><h2>Platform 09</h2>
      <p>${U.rep(s)>=60?'Vesper has moved into the rafters.':'Reach 60 reputation to earn Vesper, a companion bat.'}</p>
      ${button('room','Customise hideout',true)}${preview}</section>`,true);
  }
  function room(){
    const s=state();
    render('room',`<section class="box ug-card"><h2>Platform 09</h2>
      ${U.decor.map((row,j)=>`<div><b>${row.name}</b><div class="ug-options">${row.items.map((item,k)=>{
        const locked=k===2&&U.rep(s)<row.gate;
        return `<button data-decor="${j}" data-pick="${k}" aria-pressed="${s.room[j]===k}" ${locked?'disabled':''}>${item}${locked?'<br>'+row.gate+' rep':''}</button>`;
      }).join('')}</div></div>`).join('')}
      <small>Changes save instantly. Unlock the last item in each row with reputation.</small>
      ${button('base','Back to base',true)}</section>`,true);
  }
  function league(){
    const s=state();
    render('league',`<section class="box ug-panel"><h2>Season ${s.season} · ${s.results.length}/3</h2>${scores(U.board(s))}
      <p>Each round starts at 100 points. Miss a real incident and lose 15 points. Raise a false alarm and lose 10. Only the decision to alert counts toward your score.</p>
      <small>Best rep by round · ${s.best.join(' / ')}</small>
      <p>Earn 10 reputation points for finishing a round, 10 more for scoring at least 80, and 10 more for beating both rivals. Your best result for each round carries over to the next season. The first time you finish each round, you earn $400.</p>
      ${button('match','Play')}</section>
      ${U.teams.map(t=>`<section class="box ug-card"><h2 style="color:${t.colour}">${t.name} · ${t.captain}</h2>
        <p>“${t.line}”</p><small>${t.style} Both rivals follow all other settings in the brief.</small></section>`).join('')}
      ${s.results.map((r,j)=>{
        const i=[0,s.partner+1,s.final+3][j],v=U.race(i,s.season,r);
        return `<section class="box ug-card"><h2>${U.rounds[i].title}</h2>${scores(v.entries.map(e=>e.points))}
          <small>${v.entries[0].missed} missed · ${v.entries[0].extra} false · ${v.gain} rep performance</small>
          <button class="btn alt" data-ug-review="${j}">Review round ${j+1}</button></section>`;
      }).join('')}`);
  }
  function branch(){
    const first=U.slot(state())===1;
    const paths=first?[
      ['Join Rin · Kestrel','Ride to the ferry terminal. Compare warning reports from different gates on one pier.'],
      ['Join Noor · Lantern','Visit the museum vaults. Separate rehearsal traffic from live backup failures.']]:
      [['Share summaries','Send only aggregate counts to both teams and staff the city radio relay together.'],
       ['Keep a local watch','Stay on Platform 09 and cover the last trains independently.']];
    render('match',`<section class="box ug-panel"><h2>${first?'Choose a partner':'Choose a finale'}</h2>
      <p>${first?'Both crews stay in the competition.':'Your partner is '+U.teams[state().partner].captain+'.'} This choice lasts until the next season.</p>
      ${paths.map(([title,desc],j)=>`<button class="ug-branch" data-branch="${j}"><b>${title} →</b>${desc}</button>`).join('')}</section>`,true);
  }
  function brief(c){
    return `<section class="box ug-panel"><h2>${c.title}</h2>
      <p>${c.intro}</p><b>${c.event} · Dispatch rule</b>
      <p>Page on ${c.limit} distinct live event IDs for the same <b>${c.by?c.group:c.unit}</b> within ${c.minutes} minutes. Include events exactly ${c.minutes} minutes apart.</p>
      <small>Every row is a ${c.event} report. Ignore drills. A repeated ID is another delivery of the original event.</small></section>`;
  }
  const at=m=>m===null?'Quiet':'00:'+String(m).padStart(2,'0');
  function records(trace){
    return `<div class="ug-log">${trace.rows.map(r=>`<div><span>${at(r.minute)} · ${r.id}</span><span>${r.live?'LIVE':'DRILL'}</span>
      <small>${r.unit} / ${r.group}</small></div>`).join('')}</div>`;
  }
  function traces(data,grade,race){
    return data.map((t,j)=>{
      const v=grade.list[j],bad=(v.want===null)!==(v.got===null);
      return `<details class="ug-case"><summary>${t.name} · ${bad?v.got===null?'Miss':'False alarm':'Correct'} · ${at(v.got)}</summary>
        <p>Brief · ${at(v.want)}<br>Your rule · ${at(v.got)}</p>
        ${race?`<small>Kestrel · ${at(race.entries[1].list[j].got)}<br>Lantern · ${at(race.entries[2].list[j].got)}</small>`:''}
        ${records(t)}</details>`;
    }).join('');
  }
  const kit=(n=-1)=>`<section class="box ug-card" data-ug-kit="${n}"><h2>Run it locally</h2>
      <p>Save both files in one folder. In a terminal, open that folder and run the command below with Python 3.8 or later. The file includes practice data. Lock in your rule to include the competition data.</p>
      ${button('data','Save heat.json',true)}${button('python','Save league.py',true)}
      <code>python league.py heat.json</code>
      <small>Fictional logs. Rule order is grouping, unique IDs, window index (2, 5, 10), threshold minus two and live only. Options start at zero.</small></section>`;
  function feedback(c,rule,traces){
    const opts=U.options(c),ideal=U.policy(c),score=U.grade(traces,c,rule).points;
    const why=['Combining unrelated units can raise an extra page. Splitting a shared service can hide one.',
      'Two copies of one report carry the same event ID.','The window includes the exact boundary minute.',
      'Paging earlier trades fewer misses for more interruptions.','Drills stay in the log for training.'];
    const changes=ideal.map((value,j)=>{
      if(value===rule[j])return '';
      const next=rule.slice();next[j]=value;
      const delta=U.grade(traces,c,next).points-score;
      return `<p><b>${opts[j][rule[j]]} → ${opts[j][value]}</b> · ${delta>0?'+':''}${delta} points<br>${why[j]}</p>`;
    }).join('');
    return changes?`<section class="box ug-card"><h2>Try one change</h2>
      <small>Each comparison changes just one setting on the same heat. Effects can overlap.</small>${changes}</section>`:
      '<section class="box ug-card"><h2>Exact match</h2><p>All five settings match the brief. Compare the rival pages below.</p></section>';
  }
  function review(n){
    const saved=U.archive(state(),n);if(!saved)return;
    const i=U.stage(saved),c=U.rounds[i],rule=saved.desk.rule,r=U.race(i,saved.season,rule);
    render('league',brief(c)+`<section class="box ug-panel"><h2>Saved round ${n+1}</h2>
      ${scores(r.entries.map(e=>e.points))}<small>${U.options(c).map((opts,j)=>opts[rule[j]]).join(' · ')}</small></section>
      ${feedback(c,rule,r.traces)}<section class="box ug-panel"><h2>Heat log</h2>
      ${traces(r.traces,r.entries[0],r)}</section>${kit(n)}${button('league','Back to table')}`);
  }
  function match(){
    const s=state(),i=U.stage(s),d=s.desk,c=U.rounds[i];
    if(U.slot(s)===3)return base();
    if(!c)return branch();
    if(d.locked)return race();
    const data=U.build(i,s.season,0),result=U.grade(data,c,d.rule);
    render('match',brief(c)+`<section class="box ug-card"><h2>Rule bench</h2>
      ${U.options(c).map((opts,j)=>`<div><b>${['Group by','Count','Rolling window','Page at','Scope'][j]}</b>
        <div class="ug-options">${opts.map((t,k)=>`<button data-rule-part="${j}" data-pick="${k}" aria-pressed="${d.rule[j]===k}">${t}</button>`).join('')}</div></div>`).join('')}
      ${button('test','Test on four traces')}</section>
      ${d.tested?`<section id="ug-practice" class="box ug-panel"><h2>Practice · ${result.points}/100</h2>
        <p>${result.missed} missed · ${result.extra} false alarms</p>${traces(data,result)}
        <p>The real heat uses eight other traces. Locking commits your rule for this round, even if practice was imperfect.</p>
        ${button('lock','Lock in and race')}</section>`:''}${kit()}`);
  }
  function race(error=false){
    const s=state(),i=U.stage(s),c=U.rounds[i],r=U.race(i,s.season,s.desk.rule);
    const replay=U.build(i,s.season,2)[0],minutes=[...new Set(replay.rows.map(e=>e.minute))];
    render('match',`<section class="box ug-panel"><h2>${r.win?'Heat won':'Heat results'}</h2>
      ${scores(r.entries.map(e=>e.points))}
      ${r.entries.map((e,j)=>`<small>${names[j]} · ${e.missed} missed · ${e.extra} false</small>`).join('')}
      <p>${c.lesson}</p>${button('replay','Review the deciding call')}
      <details><summary>Compare all eight traces</summary>${traces(r.traces,r.entries[0],r)}</details></section>
      <section class="box ug-card" id="ug-replay"><h2>Deciding call</h2>
      <p>When should the first page go out in this separate replay? Follow the brief even if your rule differed.</p>
      <b>${c.limit} unique live IDs · same ${c.by?c.group:c.unit} · up to ${c.minutes} min apart</b>
      ${records(replay)}
      ${error?'<p role="alert" class="ug-warn">Skip drills and duplicates. Drop older reports as the window moves, then count again.</p>':''}
      <div class="ug-options">${minutes.map(m=>`<button data-minute="${m}">${at(m)}</button>`).join('')}</div>
      <small>The heat score is fixed. Take as many tries as you need here.</small></section>${kit()}`);
    if(error)$('.ug-warn').scrollIntoView({block:'center'});
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-ug],[data-branch],[data-rule-part],[data-decor],[data-minute],[data-ug-review]');
    if(!b||b.disabled)return;
    const s=state(),d=b.dataset,k=d.ug;
    if(d.ugReview!==undefined)return review(+d.ugReview);
    if(d.branch!==undefined){if(U.choose(s,+d.branch)){save();match();}return;}
    if(d.decor!==undefined||d.rulePart!==undefined){
      const y=$('main').scrollTop;
      if(d.decor!==undefined){U.style(s,+d.decor,+d.pick);room();}
      else{U.tune(s,+d.rulePart,+d.pick);match();}
      save();$('main').scrollTop=y;return;
    }
    if(k==='test'&&U.test(s)){save();match();$('#ug-practice').scrollIntoView({block:'start'});return;}
    if(k==='lock'&&U.lock(s)){save();race();return;}
    if(k==='replay')return $('#ug-replay').scrollIntoView({block:'start'});
    if(d.minute!==undefined){
      const out=U.finish(A.G,+d.minute);
      if(!out)return race(true);
      save();return base('Round closed · +'+out.delta+' rep'+(out.pay?' · +$'+out.pay:''));
    }
    if(k==='again'&&U.again(s)){save();return base();}
    if(k==='data'){
      const n=Number(b.closest('[data-ug-kit]').dataset.ugKit);
      return download('heat.json',X.evidence(n<0?s:U.archive(s,n)),'application/json');
    }
    if(k==='python')return download('league.py',X.python,'text/plain');
    ({base,match,room,league})[k]?.();
  });
  return {banner};
};
