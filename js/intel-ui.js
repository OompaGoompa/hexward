window.IntelUI = function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers,{app,$,show,save,beep}=A,I=Intel;
  let i=0, filter='all';
  const state=()=>A.G.intel,run=()=>state().runs[i],spec=()=>I.spec(run());
  const nav=(page,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-uc="${page}">${label}</button>`;
  const prize='<button class="btn alt" data-op-preview="buddy" data-piece="5">Moon jelly · Try on</button>';
  const clock=t=>t.slice(11,16);
  const stamp=t=>t.slice(8,10)+' Apr · '+clock(t);
  function banner(){
    return `<button class="hx-launch uc-launch" data-uc="home">${A.spr('log')}<span><b class="px">Undercurrent</b>
      <small>Threat intelligence · ${I.count(state())}/5 reports</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(page,body,scene=false){
    const tabs=page==='home'?'':`<div class="seg uc-tabs">${['home','brief','trace','desk','kit'].map((p,n)=>
      `<button data-uc="${p}" aria-pressed="${p===page}">${['Dives','Brief','Trace','File','Kit'][n]}</button>`).join('')}</div>`;
    const r=run();
    show('hq',toolbar('Undercurrent')+tabs+(scene?`<canvas id="uc-sea" class="pix" width="240" height="144" role="img"
      aria-label="Subsea observatory with a whale and jellyfish. ${r.signed?'Report filed':r.linked?'Evidence linked':'Listening for a signal'}"></canvas>`:'')+body,
      'Threat intel',page==='home'?'Cable station · 80 m':`Dive ${i+1} · ${spec().title}`);
    const cv=$('#uc-sea');
    if(cv){const fn=IntelArt(cv,r,A.G.operator);fn(0,1200);A.loop({cv,fn});}
  }
  function home(){
    const s=state(), next=s.runs.findIndex(r=>!r.signed);
    i=next<0?4:next;
    render('home',`<section class="box uc-box"><span class="sub">${I.count(s)}/5 filed · ${I.stars(s)}/15 best stars</span>
      <h2>Signals from the deep</h2><p>A warning just reached the cable station. Match it to local records, decide what happened and choose who needs to know.</p>
      ${next<0?prize:`<button class="btn" data-uc-dive="${i}">${run().pins.length?'Resume':'Dive'} · ${spec().title}</button>`}</section>
      <div class="uc-stack">${I.cases.map((c,n)=>`<button class="hx-entry" data-uc-dive="${n}" ${I.available(s,n)?'':'disabled'}>
        ${A.spr(I.available(s,n)?'log':'lock')}<span><b>${n+1} · ${c.title}</b><small>${s.best[n]?s.best[n]+'/3 best stars':I.available(s,n)?'Ready':'File the previous report'}</small></span>
        <span>$${c.pay}</span></button>`).join('')}</div>
      <p class="cap">One star for filing, one for linking the right pair first and one for a correct first handoff. Five reports unlock the Moon jelly. Replay the last dive to investigate a different outcome.</p>
      <p class="cap">Fictional reports and devices. All handoffs stay in the game.</p>`,true);
  }
  function enter(n){
    if(!I.available(state(),n))return;
    i=n;filter='all';
    if(run().linked)desk();else if(run().pins.length)trace();else brief();
  }
  function brief(){
    const q=I.packet(run()).report;
    render('brief',`<section class="box uc-box"><span class="sub">${q.source} · ${q.confidence} confidence</span>
      <h2>${spec().title}</h2><p>${q.brief}</p>
      <div class="uc-ticket"><b>${q.device}</b> · <code>${q.indicator}</code>
        <small>Watch ${stamp(q.watchStart)} to ${stamp(q.watchEnd)} UTC</small>
        <small>Issued ${stamp(q.issued)} · Expires ${stamp(q.expires)}</small></div>
      <p><b>${q.handling}</b><br>${I.marks[spec().mark].rule}</p>
      ${nav('trace',run().linked?'View linked records':'Trace the signal')}</section>
      <section class="box uc-box"><h2>Read the bulletin</h2><p>An indicator is a clue such as a domain name or an address. Confidence describes the source’s assessment. Check whether your device actually shows the reported activity.</p>
      <p>The watch covers local events. The expiry time tells you when to reassess the tip. A sharing label sets the audience, regardless of urgency.</p></section>`);
  }
  function trace(){
    const r=run(),{report:q,events}=I.packet(r);
    const filters={all:'All',device:q.device,hits:'Exact hits'};
    render('trace',`<div class="uc-scope"><b>${q.device}</b> · <code>${q.indicator}</code>
      <small>${stamp(q.watchStart)} to ${stamp(q.watchEnd)} UTC</small>
      <p>Pin the exact hit in this watch and a context record from a different source on the same device within the next five minutes.</p>
      <div class="seg">${Object.entries(filters).map(([k,v])=>`<button data-uc-filter="${k}" aria-pressed="${filter===k}">${v}</button>`).join('')}</div></div>
      <div class="uc-dock"><div id="uc-status" role="status"></div>${r.linked?nav('desk','Review'):nav('link','Link pins')}</div>
      <div class="uc-stack">${events.map(e=>`<button class="uc-event" data-uc-id="${e.id}" ${r.linked?'disabled':''}>
        <b>${e.id} · ${clock(e.at)} · ${e.device}</b><span>${e.source} · ${e.at.slice(8,10)} Apr</span>
        <small>${e.value?`<code>${e.value}</code>`:'Context'} · ${e.summary}</small></button>`).join('')}</div>
      <p class="cap">Exact hits includes other devices and times. Use All to see the context. This five-minute rule belongs to the exercise.</p>`);
    update();
  }
  function update(message=''){
    const r=run(),{report:q,events}=I.packet(r);
    const label=app.querySelector('#uc-status');
    label.textContent=message||`${r.linked?'Linked':r.pins.length+'/2 pins'} · ${r.pins.join(' + ')||'Select a row'}`;
    const link=$('[data-uc="link"]');
    if(link)link.disabled=r.pins.length!==2;
    for(const b of app.querySelectorAll('[data-uc-filter]'))b.setAttribute('aria-pressed',String(b.dataset.ucFilter===filter));
    for(const e of events){
      const b=app.querySelector(`[data-uc-id="${e.id}"]`);
      b.setAttribute('aria-pressed',String(r.pins.includes(e.id)));
      b.hidden=filter==='hits'?e.value!==q.indicator:filter==='device'?e.device!==q.device:false;
    }
  }
  function desk(message=''){
    const r=run(),c=spec();
    if(!r.linked)return render('desk',`<section class="box uc-box"><h2>Evidence needed</h2><p>Link two local records before making a call.</p>${nav('trace','Open trace')}</section>`);
    const {report:q,events}=I.packet(r), pair=I.correlate({report:q,events})[0];
    const linked=events.filter(e=>r.pins.includes(e.id));
    const evidence=`<section class="box uc-box"><span class="sub">${q.source} · ${q.confidence} confidence</span>
      <h2>${q.device} · ${pair.minutes} min apart</h2>
      <code>${q.indicator}</code>
      ${linked.map(e=>`<p><b>${stamp(e.at)} · ${e.source}</b><br>${e.summary}</p>`).join('')}
      <p class="cap">${pair.expired?'Expired before this hit':'Within the report lifetime'} · Expires ${stamp(q.expires)} UTC</p></section>`;
    const actions=[c.action,...c.alternatives];
    if(r.signed)return render('desk',`<section class="box uc-box"><h2>Report filed</h2>
      <span class="uc-good">${state().best[i]}/3 best stars ${message}</span><p><b>${c.action}</b></p><p>${c.why}</p>
      <p class="cap">${q.handling} · ${I.routes[r.audience]}</p>
      ${i===4?prize:`<button class="btn" data-uc-dive="${i+1}">Next · ${I.cases[i+1].title}</button>`}
      ${nav('download','Save handoff · TXT',true)}${nav('again','Replay · Keep stars',true)}</section>${evidence}`,true);
    const options=(key,items)=>new Eng.World(r.seed+(key==='action'?6:11)).shuffle(items.map((_,n)=>n)).map(n=>
      `<button class="uc-option" data-uc-choice="${key}" data-value="${n}" aria-pressed="${r[key]===n}">${items[n]}</button>`).join('');
    render('desk',`${message?`<p class="hint no" role="alert">${message}</p>`:''}${evidence}
      <section class="box uc-box"><h2>What do you recommend?</h2>${options('action',actions)}</section>
      <section class="box uc-box"><h2>${q.handling}</h2>
        <p>Choose the widest permitted audience for this report. The affected client needs it. Our port community also includes non-clients.</p>
        <details class="air-guide"><summary>Sharing guide</summary>${Object.entries(I.marks).map(([mark,m])=>`<p><b>TLP:${mark}</b> · ${m.rule}</p>`).join('')}</details>
        ${options('audience',I.routes)}
        <button class="btn" data-uc="sign" ${r.action===null||r.audience===null?'disabled':''}>File report</button>
        <p class="cap">Simulation only. No messages are sent.</p></section>`);
  }
  function kit(){
    const r=run();
    render('kit',`<section class="box uc-box"><h2>Compare time windows</h2>
      <p>Download the fictional bulletin, its nine records and the Python reader. Keep both files in the same folder.</p>
      <button class="btn" id="uc-data">Download watch.json</button>
      <button class="btn alt" id="uc-python">Download link_watch.py</button>
      <pre class="cmd">python link_watch.py watch.json</pre>
      <p>Try adding <code>--minutes 10</code>. Which extra record appears? Read the summary before treating it as support.</p>
      <details class="air-guide"><summary>Compare in game</summary>
      ${[1,5,10].map(n=>`<p>${n} min · ${I.correlate(I.packet(r),n).map(p=>p.ids.join(' + ')).join(', ')||'No pairs'}</p>`).join('')}</details>
      <p class="cap">Python 3.8+ · Standard library only. No network or external data. The reader finds candidate pairs. You still assess the evidence.</p></section>`);
    $('#uc-data').onclick=()=>download('watch.json',IntelExport.json(r),'application/json');
    $('#uc-python').onclick=()=>download('link_watch.py',IntelExport.python(),'text/plain');
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-uc],[data-uc-dive],[data-uc-choice],[data-uc-id],[data-uc-filter]');
    if(!b||b.disabled)return;
    beep('tap');
    const d=b.dataset,r=run();
    if(d.ucDive!==undefined)return enter(Number(d.ucDive));
    if(d.ucFilter){filter=d.ucFilter;return update();}
    if(d.ucId){
      if(!I.pin(r,d.ucId))return update('Tap a pinned row to release it.');
      save();return update();
    }
    if(d.uc==='link'){
      const ok=I.link(r);save();beep(ok?'good':'bad');
      if(ok)return desk();
      return update('Check host, time and source. Tap to unpin.');
    }
    if(d.ucChoice){
      if(!I.choose(r,d.ucChoice,Number(d.value)))return;
      save();
      for(const opt of app.querySelectorAll(`[data-uc-choice="${d.ucChoice}"]`))opt.setAttribute('aria-pressed',String(opt===b));
      $('[data-uc="sign"]').disabled=r.action===null||r.audience===null;
      return;
    }
    if(d.uc==='sign'){
      const out=I.sign(A.G,i);
      if(!out)return;
      save();beep(out.ok?'coin':'bad');
      if(out.ok)return desk(out.pay?'· +$'+out.pay:'· Replay');
      return desk([!out.assessment?'Check what the two records actually establish.':'',!out.sharing?'Review the sharing guide and choose the widest permitted audience.':''].join(' '));
    }
    if(d.uc==='download'&&r.signed)return download('handoff-'+(i+1)+'.txt',IntelExport.handoff(r),'text/plain');
    if(d.uc==='again'){if(I.replay(state(),i)){save();enter(i);}return;}
    ({home,brief,trace,desk,kit})[d.uc]();
  });
  return {banner};
};
