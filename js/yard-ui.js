window.YardUI = function (A,helpers) {
  'use strict';
  const {toolbar,download}=helpers;
  const {app,$,spr,save,beep}=A, Y=Yard;
  const state=()=>A.G.yard;
  let i=0, flow=0, reported=true, panel='dns', filter=0;
  const run=()=>state().runs[i], spec=()=>Y.shifts[i];
  const label=f=>Y.clients[Math.floor(f/2)].name+' → '+Y.services[f%2].name;
  const button=(to,text,primary=false)=>`<button class="btn${primary?'':' alt'}" data-yd="${to}">${text}</button>`;
  const select=(id,title,choices,selected)=>`<label class="yd-field">${title}<select class="hx-switch" id="yd-${id}">
    ${choices.map(([key,text])=>`<option value="${key}" ${String(key)===String(selected)?'selected':''}>${text}</option>`).join('')}</select></label>`;
  const value=id=>$('#yd-'+id).value;
  const title=()=>`${i+1} · ${spec().name}`;
  function banner() {
    return `<button class="hx-launch yd-launch" data-yd="home">${spr('router')}
      <span><b class="px">Switchyard</b><small>Network operations · ${Y.summary(state()).done}/6 shifts</small></span><span class="hx-arrow">→</span></button>`;
  }
  function show(tab,body,jump='') {
    const tabs=tab==='home'?'':`<div class="seg yd-tabs">${['map','wire','edit','test'].map((key,n)=>
      `<button data-yd="${key}" aria-pressed="${key===tab}">${['Map','Packets','Config','Tests'][n]}</button>`).join('')}</div>`;
    A.show('hq',toolbar('Switchyard')+tabs+body+(tabs?button('home','All network shifts'):''),'Network ops',tab==='home'?'Gull Point Ferries':title());
    if (jump) $(jump)?.scrollIntoView({block:'start'});
  }
  function home() {
    const s=state(), {done,stars}=Y.summary(s);
    show('home',`<section class="box yd-brief"><span class="sub">Gull Point Ferries · ${stars}/18 stars</span>
      <h2>Keep the pier online</h2><p>Two screens share a network. Both need departures. Only Dispatch may reach the manifest.</p>
      <p class="cap">Inspect the reported fault, make a change and test both permitted and forbidden paths. This is an offline simulation.</p>
      <progress value="${done}" max="6" aria-label="Network shifts signed"></progress></section>
      ${Y.shifts.map((x,n)=>{
        const ready=Y.available(s,n), score=s.best[n];
        return `<button class="hx-entry yd-shift" data-yd-shift="${n}" ${ready?'':'disabled'}>${spr(ready?x.icon:'lock')}<span>${n+1}. ${x.name}
          <small>${score?'★'.repeat(score)+' · Best shift':ready?(s.runs[n].live?'Live handover':'Available')+' · $'+x.pay:'Complete shift '+n}</small></span><b>${ready?'→':''}</b></button>`;
      }).join('')}
      <button class="btn alt" data-iam="tests">Test ferry account permissions</button>
      <details class="air-guide"><summary>Scoring and sources</summary>
        <p>One star for delivery, one for diagnosing on the first try and one for passing every submitted handoff. Experiment freely before submitting. Each shift pays once. Replays can improve stars.</p>
        <p>All addresses and records belong to this exercise. The gateway models first-match rules for three routed services and allows return traffic for permitted flows. Local network traffic and unrelated services are outside the model.</p>
        <a href="https://csrc.nist.gov/pubs/sp/800/41/r1/final" target="_blank" rel="noopener noreferrer">NIST · Firewall policy</a>
        <a href="https://www.rfc-editor.org/rfc/rfc1035.html" target="_blank" rel="noopener noreferrer">RFC 1035 · DNS messages</a>
        <a href="https://www.rfc-editor.org/rfc/rfc9293.html" target="_blank" rel="noopener noreferrer">RFC 9293 · TCP</a>
      </details>`);
  }
  function enter(n) {
    if (!Y.available(state(),n)) return;
    i=n; flow=spec().focus; reported=!run().identified; filter=0;
    panel=['dns','rules','ports','dns','pools','rules'][i];
    if (run().signed) tests(); else map();
  }
  function topology(check) {
    const c=run().config;
    const node=(key,name,icon,note,ok,tag)=>`<button class="yd-device yd-${key}" data-yd-panel="${tag}" data-ok="${ok}">
      ${spr(icon)}<span>${name}</span><small>${note}</small></button>`;
    const path=(d,ok)=>`<path d="${d}" class="${ok?'up':'down'}"/>`;
    const clientOK=Y.clients.map((x,n)=>c.ports[n]===x.vlan);
    const good=k=>check.flows.filter(f=>f.k===k).every(f=>f.ok);
    const dnsOK=check.names && !check.flows.some(x=>['No name','Wrong IP','DNS drop'].includes(x.status));
    return `<div class="yd-map" role="group" aria-label="Ferry network. Select a device to change its configuration.">
      <svg viewBox="0 0 300 282" preserveAspectRatio="none" aria-hidden="true">
        ${path('M75 68 V141 H105',clientOK[0])}${path('M225 68 V141 H195',clientOK[1])}
        ${path('M150 174 V219',good(0))}${path('M120 172 V190 H50 V219',dnsOK)}${path('M180 172 V190 H250 V219',good(1))}
      </svg>
      ${Y.clients.map((x,n)=>node('pc'+n,x.name,x.icon,'VLAN '+c.ports[n],clientOK[n],'ports')).join('')}
      ${node('gateway','Gateway','router',c.rules.length+' rules',check.ok,'rules')}
      ${node('resolver','DNS','globe','.53',dnsOK,'dns')}
      ${node('board','Board','tv','.10',good(0),'pools')}
      ${node('crew','Manifest','vault','.20',good(1),'pools')}
    </div>`;
  }
  function matrix(check) {
    return `<div class="yd-matrix">${check.flows.map(x=>`<button data-yd-flow="${x.f}" data-ok="${x.ok}">
      <span>${label(x.f)}<small>Expected · ${x.expected==='deny'?'gateway deny':'working app'}</small></span>
      <b>${x.ok?'✓':'!'} ${x.status}</b></button>`).join('')}</div>`;
  }
  function map() {
    const r=run(), check=Y.check(i,r);
    show('map',`<section class="box yd-brief"><div class="yd-count"><h2>${spec().name}</h2><b>${check.flows.filter(x=>x.ok).length}/4</b></div>
      ${topology(check)}
      <p class="cap">Tap a device to configure it. Amber marks a failed check along that path. Service addresses share 10.42.30.0/24.</p></section>
      <section class="box"><p class="hx-bubble">${r.live?'Rin · Opening surge! A replacement kiosk port came up and the manifest service is in trouble. Keep departures running.':spec().story}</p>
      <p>${spec().goal}</p>
      ${r.identified?button('edit','Configure network',true):button('opening','Inspect the reported fault',true)}
      <details class="air-guide"><summary>Field guide</summary><p>${spec().hint}</p></details></section>
      <h2>Current paths</h2>${matrix(check)}${button('test','Run acceptance tests')}`);
  }

  const filters=['','dns','dns.flags.rcode == 3','tcp.port == 443','tcp.flags.syn == 1'];
  function sample() {
    return Y.probe(i,reported?Y.start(i):run(),flow);
  }
  function packet(p,n) {
    const detail=p.kind==='DNS' ? `UDP · ID ${p.id} · ${p.reply?p.addr?'NOERROR · code 0':'Name error · code 3':'Query · type A'}` :
      p.kind==='SYN'?'TCP · Request to start a connection. A missing reply alone cannot tell you why.':
      p.kind==='SYN-ACK'?'TCP · The peer acknowledges the SYN and sends its own SYN.':
      'TCP · The client acknowledges the peer. The application still needs testing.';
    return `<details class="yd-packet"><summary><span>${n+1} · +${p.ms} ms · ${p.kind==='DNS'?'DNS':'TCP'}</span>${p.info}</summary>
      <p>${p.src}:${p.sport}<br>→ ${p.dst}:${p.dport}</p><p>${detail}</p></details>`;
  }
  function diagnosis(feedback) {
    const x=spec(), r=run();
    if (r.identified && (!reported || flow!==x.focus))
      return button('opening','Review original evidence')+button(r.signed?'test':'edit',r.signed?'View results':'Configure network',true);
    if (r.identified) return `<section class="box" id="yd-diagnose"><h2>Reported fault explained</h2>
      <p class="hint yes">${x.why}</p>${button(r.signed?'test':'edit',r.signed?'View results':'Configure the network',true)}</section>`;
    if (!reported || flow!==x.focus) return button('opening','Diagnose the reported fault',true);
    return `<section class="box" id="yd-diagnose"><h2>Diagnosis</h2><p>${x.question}</p>
      ${feedback?`<p class="hint no" role="status">${x.hint}</p>`:''}
      ${new Eng.World(541+i*943).shuffle([0,1,2]).map(n=>`<button class="btn alt hx-choice" data-yd-answer="${n}">${x.answers[n]}</button>`).join('')}
      <details class="air-guide"><summary>Field guide</summary><p>${x.hint}</p></details></section>`;
  }
  function wire(jump='',feedback=false) {
    const p=sample();
    show('wire',`<section class="box"><div class="seg yd-tabs"><button data-yd="opening" aria-pressed="${reported}">Reported</button>
       <button data-yd="current" aria-pressed="${!reported}">Current</button></div>
       ${select('path','Client capture',[0,1,2,3].map(n=>[n,label(n)]),flow)}
       <p class="cap">${reported?'Frozen at the first report':'From your current configuration'} · ${p.ip}</p>
       ${select('filter','Wireshark display filter',filters.map((text,n)=>[n,text||'All frames']),filter)}
       <details class="air-guide"><summary>Write a display filter</summary>
         <form id="yd-query"><label class="yd-field">Expression
           <input class="hx-switch" id="yd-expression" maxlength="160" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="tcp.port == 443"></label>
           <button class="btn alt">Apply filter</button></form>
         <p class="cap">Try <code>tcp.flags.syn == 1 &amp;&amp; tcp.flags.ack == 0</code> to isolate the opening SYN.</p>
         <p class="cap">This lab supports ip, dns, udp, tcp and up to four comparisons joined by &amp;&amp; or and. Use == with ip.addr, ip.src, ip.dst, udp.port, tcp.port, tcp.flags.syn, tcp.flags.ack or dns.flags.rcode.</p></details>
       <p class="cap" id="yd-match" role="status"></p><div class="yd-frames"></div>
       <p class="cap">Tap a frame for addresses and ports. This excerpt ends before TLS. The following logs come from separate monitors.</p>
       <h2>Monitor logs</h2><div class="yd-log">${p.log.map(line=>`<p>${line}</p>`).join('')}</div>
       <p>${p.detail}</p></section>
       ${diagnosis(feedback)}
       <section class="box"><h2>Open a real capture</h2>
       <p>Download all frames for this simulated path. Filters only change the display. Open the file in Wireshark or save both downloads together and run Python 3.8 or newer.</p>
       <button id="yd-pcap" class="btn alt" ${p.records.length?'':'disabled'}>Download pier.pcap</button>
       <button id="yd-reader" class="btn alt">Download read_pier.py</button>
       <pre class="cmd">python read_pier.py pier.pcap</pre>
       <p class="cap">The decoder reads this lab’s file format locally. It never captures traffic from your computer.</p></section>`,jump);
    $('#yd-path').onchange=()=>{flow=Number(value('path'));filter=0;wire();};
    function applyFilter(expression) {
      const status=$('#yd-match'), out=$('.yd-frames');
      try {
        const matches=YardCapture.displayFilter(expression);
        const visible=p.records.map((r,n)=>matches(r)?packet(r,n):'').filter(Boolean);
        status.textContent=visible.length+' of '+p.records.length+' frames · '+(expression||'All frames');
        out.innerHTML=visible.join('')||`<p class="hint">${p.records.length?'No matching frames. Try All frames.':'No packets sent. Read the client log below.'}</p>`;
      } catch(error) {
        out.replaceChildren();
        status.textContent=error.message;
      }
    }
    const presets=$('#yd-filter'), input=$('#yd-expression');
    const custom=new Option('Custom expression','custom');
    custom.disabled=true;
    presets.add(custom);
    presets.onchange=()=>{
      if (presets.value==='custom') return;
      filter=Number(presets.value);
      input.value=filters[filter];
      applyFilter(input.value);
    };
    presets.onchange();
    $('#yd-query').onsubmit=e=>{
      e.preventDefault();
      const text=input.value.trim();
      presets.value=filters.includes(text)?String(filters.indexOf(text)):'custom';
      applyFilter(text);
      $('#yd-match').scrollIntoView({block:'center'});
    };
    $('#yd-pcap').onclick=()=>download('pier.pcap',YardCapture.pcap(p),'application/vnd.tcpdump.pcap');
    $('#yd-reader').onclick=()=>download('read_pier.py',YardCapture.python(),'text/plain');
  }

  const change=(type,index,text,primary=false,disabled=false)=>`<button class="btn${primary?'':' alt'}" data-yd-edit="${type}" data-index="${index}" ${disabled?'disabled':''}>${text}</button>`;
  function ports(c) {
    return `<p>Each access port belongs to one VLAN. Applying a new assignment renews the client’s address from that subnet.</p>
      <p class="cap">Staff · VLAN 10 · 10.42.10.0/24<br>Public · VLAN 20 · 10.42.20.0/24</p>
      ${Y.clients.map((x,n)=>`<div class="yd-group"><h2>Port ${n+1} · ${x.name}</h2>
        <p>${x.note}</p><p class="cap">Plan · VLAN ${x.vlan}<br>Current lease · ${Y.source(c,n)}/24</p>
        ${select('port'+n,'Access VLAN',[[10,'10 · Staff'],[20,'20 · Public']],c.ports[n])}
        ${change('port',n,'Apply and renew lease')}</div>`).join('')}`;
  }
  function dns(c) {
    return `<p>Resolver · ${Y.resolver}</p><p class="cap">An A record maps a name to an IPv4 address. Compare each record with the approved service inventory.</p>
      ${Y.services.map((x,n)=>`<div class="yd-group"><h2>${x.name}</h2><p>${x.host}</p>
        <p class="cap">Approved · ${x.ip}<br>Published · ${c.records[n]||'No record'}</p>
        ${select('dns'+n,'A record',Y.addresses.map(ip=>[ip,ip||'No record']),c.records[n])}
        ${change('dns',n,'Publish record')}</div>`).join('')}
      <div class="yd-group"><h2>Dispatch cache</h2>
        ${c.cached?`<p>crew.pier.test · ${Y.addresses[3]} · 90 seconds left</p>
          <p class="cap">TTL is the time a cached answer may be reused. Lab time is frozen. Clear this local entry to force a fresh lookup.</p>
          ${change('flush',0,'Clear local entry')}`:'<p>No saved answer. The monitor performs a fresh lookup.</p>'}
      </div>`;
  }
  function rules(c) {
    const move=(type,n,text,label,disabled=false)=>`<button data-yd-edit="${type}" data-index="${n}" aria-label="${label} rule ${n+1}" ${disabled?'disabled':''}>${text}</button>`;
    return `<p>First match wins. Rules apply to new connections from the indicated client subnet to one listed service or all three. Permitted replies may return.</p>
      <p class="cap">Staff · 10.42.10.0/24<br>Public · 10.42.20.0/24<br>Either covers both subnets.</p>
      ${c.rules.map((r,n)=>`<article class="yd-rule"><b>${n+1} · ${r.action.toUpperCase()} · ${Y.zones[r.zone]}</b>
        <p>${Y.targets[r.target]}</p>
        <div>${move('up',n,'↑','Raise',!n)}${move('down',n,'↓','Lower',n===c.rules.length-1)}${move('remove',n,'Remove','Remove')}</div></article>`).join('')}
      <p class="hint">Default · DENY all unmatched traffic</p>
      <div class="yd-group"><h2>Append rule · ${c.rules.length}/10</h2>
        ${select('zone','Source',Object.entries(Y.zones),0)}
        ${select('target','Destination and service',Object.entries(Y.targets),'dns')}
        ${select('action','Decision',[['allow','Allow'],['deny','Deny']],'allow')}
        ${change('add',0,'Add rule',true,c.rules.length===10)}</div>`;
  }
  function pools(c) {
    return `<p>Each service has two server pools behind one address. The monitor checks both independently. Move traffic only after checking the standby response.</p>
      ${Y.services.map((x,n)=>`<div class="yd-group"><h2>${x.name}</h2><p class="cap">${x.ip} · TCP 443<br>Expected · ${x.sample}</p>
        ${['Primary','Standby'].map((name,k)=>`<p class="yd-pool"><b>${name}${c.pools[n]===k?' · LIVE':''}</b><br>
          ${Y.poolUp(i,run().live,n,k)?'HTTP 200 · '+x.sample:'HTTP 503 · Unavailable'}</p>`).join('')}
        ${select('pool'+n,'Route new requests to',[[0,'Primary'],[1,'Standby']],c.pools[n])}
        ${change('pool',n,'Switch pool')}</div>`).join('')}`;
  }
  const panels={ports,dns,rules,pools};
  function edit(message='') {
    const r=run(), check=Y.check(i,r);
    if (r.signed) return tests();
    show('edit',`<section class="box yd-brief"><div class="yd-count"><h2>Current paths</h2><b>${check.flows.filter(x=>x.ok).length}/4</b></div>
      ${message?`<p class="hint" role="status">${message}</p>`:''}
      <p class="cap">${r.live?'The kiosk changed ports and the manifest pool is failing.':spec().goal}</p>
      <div class="seg yd-tabs">${Object.keys(panels).map((tag,n)=>`<button data-yd-panel="${tag}" aria-pressed="${tag===panel}">${['VLAN','DNS','Rules','Apps'][n]}</button>`).join('')}</div>
      <div class="yd-tools">${change('undo',0,'Undo',false,!r.undo)}${button('test','Check paths')}</div></section>
      <section class="box"><h2>${({ports:'Switch ports',dns:'Name service',rules:'Gateway firewall',pools:'Application pools'})[panel]}</h2>
      ${panels[panel](r.config)}</section>
      ${matrix(check)}${button('test','Run acceptance tests',true)}`);
  }
  function apply(type,n) {
    let arg;
    if (type==='add') arg=Y.rule(Number(value('zone')),value('target'),value('action'));
    if (type==='port' || type==='pool') arg=Number(value(type+n));
    if (type==='dns') arg=value('dns'+n);
    if (type==='up' || type==='down') {arg=type==='up'?-1:1;type='move';}
    const changed=Y.edit(run(),type,n,arg);
    if (changed) {save();reported=false;filter=0;}
    edit(!changed?'Nothing changed.':type==='undo'?'Previous configuration restored.':'Change applied. All four paths retested.');
    // Keep the rule being built or moved in view on small touch screens.
    if (panel==='rules' && type!=='undo') {
      const rows=app.querySelectorAll('.yd-rule');
      const target=type==='move'?rows[n+arg]:type==='remove'?rows[Math.min(n,rows.length-1)]:$('.yd-group');
      if (target) {
        $('p[role="status"]').textContent+=` ${run().config.rules.length} rules in effect.`;
        target.before($('p[role="status"]'));
        target.scrollIntoView({block:'center'});
      }
    }
  }
  function tests(result) {
    const r=run(), check=Y.check(i,r), opening=i===5 && !r.live;
    const surge=r.live && !r.signed && result?.status!=='failed';
    const line=(ok,text)=>`<p class="hint ${ok?'yes':'no'}">${ok?'✓':'!'} ${text}</p>`;
    show('test',`${r.signed?`<section class="box yd-brief"><h2>Shift signed</h2>
        <p class="coin">${'★'.repeat(1+Number(!r.missed)+Number(!r.rejected))}${result?.pay?' · +$'+result.pay:''}</p>
        <p>${spec().why}</p>
        <p class="cap">${r.missed?'Review the original evidence for the diagnosis star. ':''}${r.rejected?'Fix all failed checks before submitting for the handoff star.':''}</p>
        ${i<5?`<button class="btn" data-yd-shift="${i+1}">Next shift</button>`:button('home','Network shifts complete',true)+'<button class="btn alt" data-op-preview="jacket" data-piece="3">Storm shell unlocked · Try on</button>'}</section>`:''}
      ${surge?`<section class="box yd-alert"><h2>Live handover</h2>
        <p>Rin · The pier is open. A replacement kiosk port came online. Dispatch reports that the manifest stopped working. Recheck both services before signing.</p></section>`:''}
      <section class="box"><h2>${opening?'Opening checks':'Acceptance tests'}</h2>
        ${result?.status==='failed'?'<p class="hint no" role="status">Handoff rejected. Repair the failing paths and verify again.</p>':''}
        <p class="cap">Select a path to inspect its latest packets. The kiosk must resolve the correct manifest address and receive a gateway denial.</p>
        ${matrix(check)}
        ${line(check.ports,'Dispatch on Staff and kiosk on Public')}
        ${line(check.names,'Both published addresses match inventory')}
        ${!r.identified ? button('opening','Diagnose the reported fault',true) : r.signed?'':`<p class="cap">Submitting with failed checks costs the handoff star. Retest freely before you submit.</p>
          <button id="yd-submit" class="btn">${opening?'Open the pier':'Submit handoff'}</button>`}
        ${!r.signed?button('edit','Configure network'):button('opening','Review original packets')}
      </section>
      <details class="air-guide"><summary>Restart this shift</summary><p>Discard the current configuration. Best stars and earned credits are kept. Repeat signoffs pay no extra credits.</p>
      <button class="btn alt" id="yd-restart">Reset shift</button></details>`);
    if ($('#yd-submit')) $('#yd-submit').onclick=()=>{
      const response=Y.submit(A.G,i);
      if (!response) return;
      save(); beep(response.pay?'coin':response.status==='failed'?'bad':'good');
      if (response.status==='surge') {reported=false;flow=1;filter=0;panel='ports';}
      tests(response);
    };
    $('#yd-restart').onclick=()=>{Y.restart(state(),i);save();enter(i);};
  }
  function opening() {
    reported=true;flow=spec().focus;filter=0;wire();
  }
  const pages={home,map,wire:()=>wire(),edit:()=>edit(),test:()=>tests(),opening,
    current:()=>{reported=false;filter=0;wire();}};
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-yd],[data-yd-shift],[data-yd-flow],[data-yd-panel],[data-yd-answer],[data-yd-edit]');
    if (!b || b.disabled) return;
    const d=b.dataset;
    beep('tap');
    if (d.yd) return pages[d.yd]();
    if (d.ydShift!==undefined) return enter(Number(d.ydShift));
    if (d.ydFlow!==undefined) {flow=Number(d.ydFlow);reported=false;filter=0;return wire();}
    if (d.ydPanel) {panel=d.ydPanel;return edit();}
    if (d.ydEdit) return apply(d.ydEdit,Number(d.index));
    if (Y.diagnose(run(),Number(d.ydAnswer))) {
      save();beep(run().identified?'good':'bad');wire('#yd-diagnose',true);
    }
  });
  return {banner};
};
