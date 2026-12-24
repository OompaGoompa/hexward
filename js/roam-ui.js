window.RoamUI=function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers;
  const {app,$,show,save}=A,R=Roam,X=RoamExport;
  const state=()=>A.G.roam,site=()=>R.sites[state().area];
  const button=(k,text,alt=false)=>`<button class="btn${alt?' alt':''}" data-roam="${k}">${text}</button>`;
  const banner=()=>`<button class="hx-launch rm-launch" data-roam="play">${A.spr('user')}<span><b class="px">Free Roam</b>
    <small>${site().area} · ${R.count(state())}/4 tools</small></span><span class="hx-arrow">→</span></button>`;
  const location=s=>s.room===2?'Loan office':s.room?site().room:site().area;
  function panel(title,html){
    show('hq',`<div class="rm-back"><button data-roam="play">← ${location(state())}</button><h2>${title}</h2></div>${html}`,
      'Free Roam',site().area+' · '+site().name);
  }
  function walk(){
    const s=state(),a=R.local(s),c=site(),points=R.points(s);
    show('hq',`<div class="rm-game">
      <canvas id="rm-city" class="pix" width="240" height="208" role="img" aria-label="${location(s)}. Use the arrows or choose a destination below."></canvas>
      <button class="rm-objective" data-roam="goal"><span id="rm-msg" aria-live="polite"></span><b>→</b></button>
      <button class="rm-ring" data-roam="call" hidden></button>
      <div class="rm-controls"><div class="rm-pad">${['Up','Right','Down','Left'].map((n,j)=>`<button data-move="${j}" aria-label="${n}">${'↑→↓←'[j]}</button>`).join('')}</div>
      <div class="rm-use"><button class="btn" id="rm-act"></button>
      <div><button data-roam="map">Map</button><button data-roam="pack">Pack ${R.count(s)}/4</button></div></div></div></div>
      <section class="box rm-stops"><h2>Walk to</h2>
        <div>${points.map(p=>`<button data-stop="${p.id}">${p.label}</button>`).join('')}</div>
        <small>Tap a destination to walk there. The strip below the map takes you to your next objective. On a keyboard, use WASD to move and E to interact.</small>
        ${button('file','Patrol notes',true)}
      </section>`,'Free Roam',location(s)+' · Patrol '+(a.round+1));
    const cv=$('#rm-city'),draw=RoamArt.scene(cv,A.G),act=$('#rm-act'),msg=$('#rm-msg');
    let target=null,queue=[],trail=[],goal='',frame='',left=false,step=null,elapsed=0;
    let held=null,key='',pointer=null;
    const duration=R.has(s,2)?88:145;
    const nearest=()=>points.find(p=>R.near(s,p.id));
    function update(){
      goal=R.goal(s);
      const ring=$('.rm-ring');
      ring.hidden=!a.call||a.call===3;
      if(!ring.hidden)ring.textContent='● Incoming · '+STREET_CALLS[s.area].name+' →';
      const p=points.find(p=>p.id===goal),here=nearest();
      trail=p&&R.has(s,0)?R.route(s,p)||[]:[];
      msg.textContent=!goal?'Explore or check in with '+c.name:
        goal==='file'?'Evidence ready · Review case':
        goal==='crate'?'Collect '+c.gear:goal==='tram'?'Patrol clear · Ride the tram':
        (a.clues?'Next · ':'Alert · ')+(goal==='talk'?'Talk to ':'')+p.label;
      act.textContent=here?here.label:goal==='file'?'Review':'Walk to goal';
      cv.setAttribute('aria-label',location(s)+', column '+(s.x+1)+', row '+(s.y+1)+'. '+msg.textContent);
      frame='';
    }
    function stop(){
      held=null;key='';pointer=null;target=null;queue=[];step=null;update();
    }
    function interact(id){
      stop();
      if(!R.near(s,id))return;
      if(R.enter(s,id)){save();return walk();}
      if(id==='talk')return chat();
      if(id==='desk'){R.dispatch(s);R.collect(s,id);save();return read();}
      if(id==='crate')return locker();
      if(id==='tram')return map();
    }
    function go(p,near=true){
      stop();
      const path=R.route(s,p,near);
      if(!path){msg.textContent='Path blocked · Tap a clear tile';return;}
      if(!path.length){if(near)interact(p.id);return;}
      queue=path;target=near?p:null;
    }
    function aim(){
      if(goal==='file')return notes();
      go(points.find(p=>p.id===(goal||(s.room?'desk':'talk'))));
    }
    function advance(d){
      const {x,y}=s;
      if(!R.move(s,d))return false;
      if(d===1||d===3)left=d===3;
      elapsed=0;step={x,y};save();update();return true;
    }
    function loop(dt,t){
      const still=A.still();
      if(step){
        elapsed+=dt;
        if(elapsed>=duration||still&&held===null){
          step=null;
          if(!queue.length&&target){interact(target.id);return;}
        }
      }
      if(!step&&(queue.length||held!==null))advance(queue.length?queue.shift():held);
      const f=step&&!still?elapsed/duration:1;
      const pos={x:step?step.x+(s.x-step.x)*f:s.x,y:step?step.y+(s.y-step.y)*f:s.y,left,walk:!!step&&!still};
      const id=Math.floor(t/60)+'/'+pos.x+'/'+pos.y+'/'+pos.walk;
      if(frame!==id){draw(t,pos,goal,queue.length?queue:trail);frame=id;}
    }
    cv.onclick=e=>{
      const box=cv.getBoundingClientRect(),x=(e.clientX-box.left)*240/box.width,y=(e.clientY-box.top)*208/box.height;
      const p=points.find(p=>{
        if(p.id==='shop'||p.id==='records')return y>=30&&y<99&&(p.id==='shop'?x<80:x>=160);
        const high=p.id==='talk'||p.id==='desk'?40:25;
        return Math.abs(x-p.x*16-8)<=15&&y<=p.y*16+19&&y>=p.y*16+15-high;
      });
      if(p)go(p);else go({x:Math.floor(x/16),y:Math.floor(y/16)},false);
    };
    act.onclick=()=>nearest()?interact(nearest().id):aim();
    $('[data-roam="goal"]').onclick=aim;
    for(const b of app.querySelectorAll('[data-stop]'))b.onclick=()=>go(points.find(p=>p.id===b.dataset.stop));
    function begin(d){
      stop();held=d;advance(d);
    }
    for(const b of app.querySelectorAll('[data-move]')){
      const d=Number(b.dataset.move);
      b.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        b.setPointerCapture(e.pointerId);begin(d);pointer=e.pointerId;
      };
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
        if(pointer===e.pointerId){held=null;pointer=null;}
      };
      b.onclick=e=>{if(e.detail===0){stop();advance(d);}};
    }
    const keys=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'];
    function down(e){
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const k=e.key.toLowerCase(),d=keys.indexOf(k);
      if(d<0&&k!=='e')return;
      e.preventDefault();if(e.repeat)return;
      if(k==='e')return act.click();
      begin(d%4);key=k;
    }
    function up(e){if(key===e.key.toLowerCase()){held=null;key='';}}
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop);
    A.leave(()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);});
    update();loop(0,1200);A.loop({cv,fn:loop});
  }
  function chat(topic=''){
    const s=state(),c=site(),a=R.local(s),p=R.packet(s);
    if(!R.near(s,'talk')&&!R.has(s,3))return walk();
    if(topic==='ask'&&!a.closed){R.dispatch(s);R.collect(s,'talk');save();}
    const words=topic==='story'?c.story:a.closed?'Thanks for following up. '+R.cases[p.kind].proof:
      topic==='ask'?c.lead+' Check the '+c.device+' at '+p.bay+'. It has a city tag under the base. I can confirm the request, but only Loans can confirm the approval.':
      'Hey, over here! I could use another pair of eyes. Have you got a minute?';
    panel('Contact',`<section class="box rm-chat"><div><canvas width="40" height="52" id="rm-face"></canvas>
      <div><h2>${c.name}</h2><small>${c.title} · ${c.area}</small></div></div>
      <p>“${words}”</p>${topic==='ask'?`<small>${p.ticket} · ${p.bay} · ${p.observed} UTC</small>`:''}</section>
      ${topic!=='ask'?button('ask',a.closed?'How did it turn out?':'What happened?'):''}
      ${topic!=='story'?button('story','Tell me about this place',true):''}${button('play','Back to patrol',true)}`);
    OperatorArt.draw($('#rm-face'),RoamArt.look(s.area),0,1200);
  }
  const rows=p=>p.rows.map(row=>`<p><b>${row.id} · ${row.serial}</b><br>${row.area} · ${row.start}–${row.end}</p>`).join('');
  function call(retry=false){
    const s=state(),stage=R.local(s).call,event=STREET_CALLS[s.area];
    if(!stage)return walk();
    const rng=new Eng.World(s.seed+s.area*69+stage);
    const options=stage===1?event.options:event.response;
    const choices=rng.shuffle(options.map((label,n)=>`<button class="rm-choice" data-call-choice="${n}" data-phase="${stage}">${label}</button>`));
    panel('Street call',`<section class="box rm-sheet"><h2>${event.name}</h2>
      <p>${site().name} · “${event.report}”</p>
      ${stage>1?`<b>Verified reply</b><p>${event.reply}</p>`:''}
      ${retry?`<p class="rm-alert" role="alert">${stage===1?'Choose a source you trusted before the message arrived.':'Act on what the independent source confirmed.'}</p>`:''}
      ${stage===3?`<p>${event.why}</p><b>Call closed · $75 earned</b>`:choices.join('')}</section>
      ${button('play','Back to patrol',true)}`);
  }
  function read(){
    const s=state(),p=R.packet(s);
    panel(s.room===1?'Asset tag':'Register',`<section class="box rm-sheet">
      ${s.room===1?`<h2>${p.bay} · ${site().device}</h2><b class="rm-serial">${p.tag}</b>
        <p>Seen at ${p.observed} UTC in ${p.site}. Match the whole serial, even if two devices look alike.</p>`:
        `<h2>Today’s approvals</h2>${rows(p)}<small>UTC · A loan ends exactly at its return time. It covers only the site shown.</small>`}
      <b>Saved to patrol notes</b></section>
      ${R.local(s).clues===7?button('file','Compare evidence'):''}${button('leave','Go outside',true)}`);
  }
  function kit(){
    return `<section class="box rm-sheet"><h2>Local audit</h2><p>Save both files together. Run Python 3.8+ to check the tag and compare the finding. These are fictional records for one day in UTC.</p>
      ${button('json','Save patrol.json',true)}${button('python','Save patrol.py',true)}<code>python patrol.py patrol.json</code></section>`;
  }
  function notes(error=''){
    const s=state(),a=R.local(s),p=R.packet(s),c=site(),answer=R.cases[p.kind];
    const record=`<section class="box rm-sheet"><h2>${p.ticket} · ${c.area}</h2>
      <p>${a.clues&1?c.name+' reported a loan at '+p.bay+'.':'Ask '+c.name+' what happened.'}</p>
      <p>${a.clues&2?`<b>${p.tag} · ${p.observed} UTC</b> · ${p.bay}`:'Read the tag at '+c.shop+'.'}</p>
      ${a.clues&4?rows(p):'<p>Visit Loans for today’s register.</p>'}</section>`;
    const policy='<p>Match the serial first. The loan covers one site from its start up to, but excluding, the return time. All times UTC.</p>';
    const choice=a.linked?`<h2>${p.match==='none'?'No matching serial':p.match+' · '+p.tag}</h2>
      <p>Which action fits the evidence?</p>${p.actions.map(n=>`<button class="rm-choice" data-respond="${n}">${R.cases[n].action}</button>`).join('')}`:
      `<h2>Which row matches the tag?</h2>${[...p.rows.map(x=>x.id),'none'].map(id=>`<button class="rm-choice" data-link-row="${id}">${id==='none'?'No matching serial':id}</button>`).join('')}`;
    const result=`<section class="box rm-sheet"><h2>${answer.label}</h2><p>${answer.why}</p><b>Follow-up</b><p>${answer.proof}</p>
      <small>${a.round?'Practice patrol complete':'+$300 · First patrol complete'}</small>
      ${!a.gear?button('outside','Find the locker'):button('replay','New patrol · Practice',true)}</section>`;
    panel('Patrol notes',(a.closed?result:'')+record+
      (a.clues===7&&!a.closed?`<section class="box rm-sheet">${policy}${error?`<b class="rm-alert" role="alert">${error}</b>`:''}${choice}</section>`:'')+
      button('play','Back to patrol',true)+(a.clues===7?kit():''));
    if(error)$('.rm-alert').scrollIntoView({block:'center'});
  }
  function locker(){
    const s=state(),a=R.local(s),c=site(),won=R.loot(s);
    if(won)save();
    panel('Locker',`<section class="box rm-sheet"><h2>${won?'Found · ':a.gear?'Installed · ':'Locked · '}${c.gear}</h2>
      <p>${c.perk}</p><small>${a.gear?'Active on every patrol.':'Close the local patrol to open this locker.'}</small></section>
      ${R.count(s)===4?reward:''}${button('play','Back to patrol')}${button('map','Tram map',true)}`);
  }
  const reward='<button class="btn" data-op-preview="jacket" data-piece="8">Courier rig · Try on</button>';
  function pack(){
    const s=state();
    panel('Field pack',`<section class="box rm-sheet"><h2>Courier rig · ${R.count(s)}/4</h2>
      ${R.sites.map((c,i)=>`<div><b>${R.has(s,i)?'✓ ':''}${c.gear} · ${c.area}</b><p>${c.perk}</p></div>`).join('')}</section>
      ${R.local(s).call?button('call','Street calls · '+R.calls(s)+'/4',true):''}
      ${R.has(s,3)?button('chat','Call '+site().name):''}${reward}${button('file','Patrol notes',true)}${toolbar('Free Roam')}`);
  }
  function map(){
    const s=state(),can=R.near(s,'tram')||R.has(s,1);
    panel('City tram',`<section class="box rm-sheet"><h2>${can?'Choose a stop':'Walk to the T sign'}</h2>
      <p>Each district keeps your evidence until you return.</p>
      ${R.sites.map((c,i)=>`<button class="rm-choice" data-station="${i}" ${!can||s.area===i?'disabled':''}>
        <b>${c.area}${s.area===i?' · Here':''}</b><br>${c.name} · ${R.has(s,i)?'✓ ':''}${c.gear}</button>`).join('')}</section>
      ${can?'<button class="btn ug-lift" data-ug="base">↓ Platform 09 · Underground</button>':button('station',s.room?'Exit to street':'Walk to tram')}${button('play','Back to patrol',true)}`);
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-roam],[data-station],[data-respond],[data-link-row],[data-call-choice]');
    if(!b||b.disabled)return;
    const s=state(),d=b.dataset,k=d.roam;
    if(d.callChoice!==undefined){
      const ok=R.answer(A.G,+d.phase,+d.callChoice);
      if(ok)save();
      return call(!ok);
    }
    if(d.station!==undefined){if(R.travel(s,+d.station)){save();walk();}return;}
    if(d.linkRow!==undefined){
      if(!R.link(s,d.linkRow))return notes('Compare every digit of the tag. A matching site alone is insufficient.');
      save();return notes();
    }
    if(d.respond!==undefined){
      if(!R.resolve(A.G,+d.respond))return notes('Check the site and return time on the matching row. If there is no row, refer the gap to inventory staff.');
      save();return notes();
    }
    if(k==='json')return download('patrol.json',X.evidence(s),'application/json');
    if(k==='python')return download('patrol.py',X.python,'text/plain');
    if(k==='replay'){if(R.replay(s))save();return walk();}
    if(['leave','outside','station'].includes(k)){
      const room=s.room;
      walk();
      if(room)$('[data-stop="exit"]').click();
      else if(k==='station')$('[data-stop="tram"]').click();
      else if(k==='outside')$('[data-stop="crate"]').click();
      return;
    }
    if(k==='ask'||k==='story')return chat(k);
    ({play:walk,map,pack,chat,call,file:notes})[k]?.();
  });
  return {banner};
};
