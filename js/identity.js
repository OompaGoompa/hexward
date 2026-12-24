window.Identity = (function () {
  'use strict';
  const {people,roles,tickets,evidence}=ACCESS_DESK;
  const rights=roles[2].permissions;
  const pick=()=>1+Math.floor(Math.random()*999999);
  const account=(exists,grants,direct=false)=>({
    exists,enabled:exists,mfa:exists,grants,direct,idp:exists,app:exists
  });
  function fresh(seed=pick()) {
    return {seed,step:0,best:[0,0,0,0],scores:[],roster:false,read:[false,false,false],
      isolated:false,recovered:false,checked:false,missed:false,rejected:false,
      users:[account(false,[false,false,false]),account(true,[false,false,true]),account(true,[true,false,false],true)]};
  }
  const ticket=s=>tickets[s.step];
  const subject=s=>ticket(s)?.who??2;
  const total=s=>s.best.reduce((a,b)=>a+b,0);
  const training=s=>s.best[0]?[`Enterprise Identity · ${s.best.filter(Boolean).length}/4 reviews · ${total(s)}/12 stars`]:[];
  function permissions(u) {
    const granted=roles.flatMap((role,n)=>u.grants[n]?role.permissions:[]);
    if (u.direct) granted.push('board.publish');
    return rights.filter(x=>granted.includes(x));
  }
  function status(s,n) {
    const u=s.users[n];
    if (!u.exists) return 'Pending';
    if (!u.enabled) return u.idp || u.app?'Disabled · sessions open':'Disabled';
    if (!u.mfa) return 'MFA pending';
    return permissions(u).length+' permissions';
  }

  // Sign-off carries the same objects forward. The next ticket introduces
  // activity between shifts rather than resetting the employee directory.
  function advance(s,stars) {
    s.scores.push(stars);
    s.best[s.step]=Math.max(s.best[s.step],stars);
    s.step++;
    s.checked=s.missed=s.rejected=false;
    if (s.step===1 || s.step===2) s.users[0].app=s.users[0].idp=true;
  }

  // The JSON exercise and verification screen share this access snapshot.
  // A public path blocked by the gateway must not mask an excess app grant.
  function snapshot(s) {
    const n=subject(s), u=s.users[n], enabled=s.step<3;
    const expected=enabled?[s.step===0?'manifest.read':'board.publish']:[];
    const keep=s.step>=3?0:1;
    const witness=s.users[keep];
    return {ticket:tickets[Math.min(3,s.step)].id,account:people[n].account,exists:u.exists,enabled:u.enabled,mfa:u.mfa,
      roles:roles.filter((r,i)=>u.grants[i]).map(r=>r.name),direct:u.direct?['board.publish']:[],
      identity_session:u.idp,app_session:u.app,
      verify_identity_session:s.step>=2,verify_app_session:s.step>0,
      expected_enabled:enabled,expected_permissions:expected,recovery_complete:s.recovered,
      control_account:people[keep].account,control_publish:witness.enabled && witness.mfa && permissions(witness).includes('board.publish')};
  }
  function checks(s) {
    const row=snapshot(s), u=s.users[subject(s)], granted=permissions(u);
    const login=u.exists && u.enabled && u.mfa;
    const out=[];
    const add=(label,actual,expected)=>out.push({label,actual,expected,pass:actual===expected});
    add('Named account retained',u.exists,true);
    add('Directory enabled',u.enabled,row.expected_enabled);
    add('Fresh MFA sign-in',login,row.expected_enabled);
    for (const key of rights) add(key,granted.includes(key),row.expected_permissions.includes(key));
    if (row.verify_identity_session) add('Previous identity sessions active',u.idp,false);
    if (row.verify_app_session) add(s.step===2?'Old board session still publishes':'Old manifest tab still reads',u.app,false);
    add(row.control_account.split('@')[0]+' can still publish',row.control_publish,true);
    if (s.step===2) add('SOC investigation and recovery complete',s.recovered,true);
    return out;
  }
  function paths(game) {
    // Reuse the last signed Switchyard network. Keep unsolved or replayed
    // network incidents independent of this access exercise.
    const r=game.yard.runs[5];
    const network=r.signed?r:Yard.reference();
    const u=game.identity.users[subject(game.identity)];
    return {signed:r.signed,items:[0,1,3].map(f=>{
      const flow=Yard.probe(5,network,f);
      const permission=flow.k?'manifest.read':'board.publish';
      const decision=flow.status!=='Ready'?'Gateway denied':
        !u.enabled || !u.mfa?'Sign-in denied':permissions(u).includes(permission)?'App allowed':'App denied';
      return {label:Yard.clients[flow.n].name+' → '+Yard.services[flow.k].name,decision,permission};
    })};
  }
  function act(g,verb,n=-1) {
    const s=g.identity, t=ticket(s);
    if (!t) return null;
    const u=s.users[t.who], phase=s.step;
    const good=message=>({ok:true,message,pay:0});
    const bad=message=>{s.missed=true;return {ok:false,message,pay:0};};
    let message='';
    if (verb==='check') {
      s.checked=true;
      return good('Tests completed on the current account.');
    }
    if (verb==='sign' && s.checked) {
      if (!checks(s).every(x=>x.pass)) {
        s.rejected=true;
        return {ok:false,pay:0,message:'The review remains open. Resolve the failed checks and test again.'};
      }
      const stars=1+Number(!s.missed)+Number(!s.rejected);
      const pay=s.best[phase]?0:t.pay;
      advance(s,stars);g.credits+=pay;
      return {ok:true,stars,pay,message:t.lesson};
    }
    if (phase===0 && verb==='roster' && !s.roster && [0,1].includes(n)) {
      if (n!==0) return bad('This name matches but the badge number differs. Use the identifier on the approved roster.');
      s.roster=true;message='Badge and roster agree. The site lead confirmed Ari in person.';
    } else if (phase===0 && verb==='create' && s.roster && !u.exists) {
      u.exists=u.enabled=true;message='Named account created. The sign-in policy requires MFA.';
    } else if (phase===0 && verb==='enrol' && u.exists && !u.mfa && [0,1].includes(n)) {
      if (n!==0) return bad('The shared desk phone cannot establish individual control. Use the personal security key issued to Ari.');
      u.mfa=true;message='Ari verified the issued security key with a local PIN. Only the enrolment status is recorded.';
    } else if (verb==='role' && phase!==2 && u.exists && [0,1,2].includes(n)) {
      if (!u.grants[n] && (phase===3 || n===2)) return bad('The approval does not cover this grant. Leave unnecessary privileges unassigned.');
      u.grants[n]=!u.grants[n];
      message=roles[n].name+(u.grants[n]?' granted.':' removed.')+' Review effective permissions before signing.';
    } else if (phase===2 && verb==='read' && [0,1,2].includes(n) && !s.read[n]) {
      s.read[n]=true;message='Evidence preserved in the SOC file.';
    } else if (phase===2 && verb==='contain' && !s.isolated && s.read.every(Boolean) && [0,1,2].includes(n)) {
      if (n!==evidence(s.seed).disputed) return bad('Compare the assigned device and the callback time. MFA success alone cannot explain both sessions.');
      s.isolated=true;u.enabled=u.mfa=false;
      message='Disputed session documented and escalated. Sign-in paused. End the remaining identity and app sessions before recovery.';
    } else if (phase===2 && verb==='recover' && s.isolated && !s.recovered && !u.idp && !u.app) {
      s.recovered=true;u.enabled=u.mfa=true;
      message='The response lead cleared the device, verified Ari in person and replaced the authentication method. Test fresh access.';
    } else if (phase===3 && verb==='disable' && u.enabled) {
      u.enabled=false;message='New sign-ins blocked. Review the remaining sessions and assignments.';
    } else if (phase===3 && verb==='exception' && u.direct) {
      u.direct=false;message='Removed the temporary board.publish exception.';
    } else if (verb==='identity' && u.idp && (phase===3 || (phase===2 && s.isolated))) {
      u.idp=false;message='Identity sessions revoked. Applications with their own sessions need separate verification.';
    } else if (verb==='app' && u.app && (phase===1 || phase===3 || (phase===2 && s.isolated))) {
      u.app=false;message='The application invalidated its saved sessions. Old tabs must authenticate again.';
    } else return null;
    s.checked=false;
    return good(message);
  }
  function replay(g) {
    const old=g.identity;
    if (old.step!==4) return false;
    g.identity=fresh(old.seed%999999+1);
    g.identity.best=old.best.slice();
    return true;
  }
  // Reconstruct completed handoffs from the approved state. Only the current
  // ticket's allowed fields may change, and loading never awards credits.
  function normalize(raw) {
    if (!Number.isInteger(raw?.seed) || raw.seed<1 || raw.seed>999999) return fresh();
    const s=fresh(raw.seed);
    for (let n=0;n<4;n++) {
      const best=raw.best?.[n];
      if (![1,2,3].includes(best)) break;
      s.best[n]=best;
    }
    while (s.step<4 && s.best[s.step] && [1,2,3].includes(raw.scores?.[s.step])) {
      const n=s.step;
      if (n===0) {s.roster=true;s.users[0]=account(true,[true,false,false]);}
      if (n===1) {s.users[0].grants=[false,true,false];s.users[0].app=false;}
      if (n===2) {
        s.read.fill(true);s.isolated=s.recovered=true;
        s.users[0].idp=s.users[0].app=false;
      }
      if (n===3) {
        s.users[2]=account(false,[false,false,false]);
        s.users[2].exists=s.users[2].mfa=true;
      }
      advance(s,raw.scores[n]);
    }
    if (s.step===4) return s;
    const index=subject(s), u=s.users[index], src=raw.users?.[index];
    if (!src) return s;
    if (s.step===0) {
      s.roster=raw.roster===true;
      u.exists=u.enabled=s.roster && src.exists===true;
      u.mfa=u.exists && src.mfa===true;
    }
    if (s.step===2) {
      s.read=s.read.map((_,n)=>raw.read?.[n]===true);
      s.isolated=s.read.every(Boolean) && raw.isolated===true;
      if (s.isolated) {
        u.idp=src.idp!==false;u.app=src.app!==false;
        s.recovered=!u.idp && !u.app && raw.recovered===true;
        u.enabled=u.mfa=s.recovered;
      }
    } else {
      if (u.exists) u.grants=u.grants.map((v,n)=>n<2 && (s.step!==3 || n===0) && src.grants?.[n]===true);
      if (s.step===1) u.app=src.app!==false;
      if (s.step===3) for (const key of ['enabled','direct','idp','app']) u[key]=src[key]!==false;
    }
    for (const key of ['missed','rejected','checked']) s[key]=raw[key]===true;
    return s;
  }
  return {people,roles,rights,tickets,evidence,fresh,normalize,ticket,subject,training,total,status,permissions,
    snapshot,checks,paths,act,replay};
})();
