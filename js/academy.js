/* Academy workspaces persist the resulting file changes and policy, never a
   sequence of shell commands to execute from an imported save. */
window.Academy = (function () {
  'use strict';
  const { tracks, titles, trackOf, build } = AcademyLabs;
  const home = '/home/analyst/';
  const blank = () => ({ seed:0, changes:{}, order:[], help:false, tries:0, best:0, closed:false });
  const fresh = () => ({ focus:0, runs:titles.map(blank) });
  const seed = () => Math.floor(Math.random()*999999)+1;
  function available(s,i) {
    if (!Number.isInteger(i) || !titles[i]) return false;
    if (i >= 6) return [0,1].every(n=>s.runs[trackOf(i)*2+n].best>0);
    return i%2===0 || s.runs[i-1].best>0;
  }
  function stats(s) {
    const badges = tracks.map((t,n)=>s.runs[n+6].best>0);
    return { badges, stars:s.runs.reduce((a,r)=>a+r.best,0), complete:badges.every(Boolean),
      passed:s.runs.filter(r=>r.best).length, exams:badges.filter(Boolean).length };
  }
  function start(s,i,again=false) {
    if (!available(s,i)) return null;
    const r = s.runs[i];
    if (again || !r.seed) {
      let n = seed();
      if (n===r.seed) n = n%999999+1;
      Object.assign(r,blank(),{seed:n,best:r.best});
      const lab = build(i,r.seed);
      if (lab.net) r.order = [...lab.net.initial];
    }
    return build(i,r.seed);
  }
  const filenames = lab => [...new Set([...Object.keys(lab.files),...Object.keys(lab.outputs)])];
  function normalize(raw) {
    const s = fresh();
    if ([0,1,2].includes(raw?.focus)) s.focus = raw.focus;
    for (const [i,r] of s.runs.entries()) {
      const old = raw?.runs?.[i];
      if (!old || !available(s,i) || !Number.isInteger(old.seed) || old.seed<1 || old.seed>999999) continue;
      const lab = build(i,old.seed);
      r.seed = old.seed;
      if ([1,2,3].includes(old.best)) r.best = old.best;
      r.tries = Number.isInteger(old.tries) && old.tries>0 ? Math.min(old.tries,999) : 0;
      r.help = !lab.exam && old.help === true;
      if (lab.net) {
        const list = Array.isArray(old.order) ? old.order : lab.net.initial;
        r.order = [...new Set(list.filter(id=>lab.net.catalog.some(rule=>rule.id===id)))];
      } else {
        for (const name of filenames(lab)) {
          const f = old.changes?.[name];
          if (typeof f?.text === 'string' && f.text.length<=4096 && typeof f.mode==='string' && /^[0-7]{3}$/.test(f.mode)) {
            r.changes[name] = {text:f.text,mode:f.mode};
          }
        }
      }
      r.closed = !!r.best && old.closed===true && grade(lab,r).every(check=>check.pass);
    }
    return s;
  }

  // Limit the practice shell to tools and named files used by the brief.
  const commands = ['pwd','ls','cat','head','tail','grep','cut','sort','uniq','wc','sha256sum','cp','chmod'];
  function command(lab,r,line) {
    if (!line.trim() || r.closed || lab.net) return '';
    const names = filenames(lab);
    let tokens;
    try { tokens = Sh.lex(line); } catch (error) { return error.message; }
    const safe = 'Use one listed command or pipeline. Write only to the named lab outputs.';
    if (!tokens.length || line.length>240) return safe;
    let next = true;
    for (const [idx,t] of tokens.entries()) {
      if (next) {
        if (!commands.includes(t.v)) return safe;
        next = false;
      } else if (t.op==='|') next = true;
      else if (t.op==='>') {
        if (idx!==tokens.length-2 || !Object.hasOwn(lab.outputs,tokens[idx+1]?.v)) return safe;
      } else if (t.op || t.v.includes('/') || t.v==='..') return safe;
    }
    if (next) return safe;
    const net = new Sh.Net();
    const host = net.host({name:'academy',ips:['10.0.0.8'],accounts:{analyst:{}}});
    const shell = new Sh.Shell(net,host,'analyst');
    for (const [name,f] of Object.entries({...lab.files,...r.changes})) {
      host.put(home+name,{t:f.text,mode:f.mode,own:'analyst'});
    }
    // A regular copy must never overwrite the evidence supplied with the exercise.
    const exec = shell.exec.bind(shell);
    shell.exec = (words,stdin,tty) => {
      if (words[0]==='cp' && !Object.hasOwn(lab.outputs,words[words.length-1])) throw new Error(safe);
      if (words[0]==='sha256sum' && ['-b','--binary','-t','--text'].includes(words[1])) {
        const lines = exec([words[0],...words.slice(2)],stdin,tty);
        return ['-b','--binary'].includes(words[1]) ? lines.replace(/^([0-9a-f]{64})  /gm,'$1 *') : lines;
      }
      return exec(words,stdin,tty);
    };
    let output;
    try { output = shell.run(line); } catch (error) { return error.message; }
    const changes = {};
    for (const name of names) {
      const f = host.fs.get(home+name), src = lab.files[name];
      if (!f || (f.t===src?.text && f.mode===src?.mode)) continue;
      if (f.t.length>4096) return 'This exercise allows 4 KB per output. Narrow your selection.';
      changes[name] = { text:f.t, mode:f.mode };
    }
    r.changes = changes;
    return output || (shell.did.some(d=>d.err) ? 'Check the command.' : 'Command finished · no output');
  }

  function edit(lab,r,id,action) {
    if (!lab.net || r.closed || !lab.net.catalog.some(rule=>rule.id===id)) return false;
    const a = r.order, n = a.indexOf(id);
    if (action==='toggle') {
      if (n===-1) a.push(id);
      else a.splice(n,1);
    } else {
      if (n<0 || !['up','down'].includes(action)) return false;
      const other = n+(action==='up'?-1:1);
      if (other<0 || other>=a.length) return false;
      [a[other],a[n]] = [a[n],a[other]];
    }
    return true;
  }
  function grade(lab,r) {
    const checks = [];
    const check = (pass,label) => checks.push({pass:!!pass,label});
    if (lab.net) {
      const { catalog,flows } = lab.net;
      const host = {fwIn:'deny',fw:r.order.map(id=>catalog.find(rule=>rule.id===id))};
      check(r.order.length===(lab.i===2?2:3),'Required number of active rules');
      for (const f of flows) {
        const allowed = Sh.opens(host,f.ip,f.port);
        const hit = host.fw.find(rule=>rule.port===f.port && Sh.within(f.ip,rule.ip));
        check(allowed===f.allow, `${f.name} → ${f.port} · ${allowed?'allowed':'blocked'} by ${hit?'rule '+hit.id:'default'} · need ${f.allow?'allow':'deny'}`);
      }
    } else {
      const files = {...lab.files,...r.changes};
      const sources = Object.keys(lab.files).filter(name=>!Object.hasOwn(lab.outputs,name));
      check(sources.every(name=>lab.files[name].text===files[name].text),'Original data unchanged');
      for (const [name,mode] of Object.entries(lab.modes)) check(files[name]?.mode===mode,name+' · required permissions');
      for (const [name,text] of Object.entries(lab.outputs)) {
        const actual = files[name]?.text;
        const binary = name==='verified.sha256' && actual===text.replace('  verified.txt',' *verified.txt');
        check(actual===text || binary,name+' · exact contents and line endings');
      }
    }
    return checks;
  }
  function submit(game,i) {
    const s = game.academy;
    if (!available(s,i)) return null;
    const r = s.runs[i];
    if (!r.seed || r.closed) return null;
    const lab = build(i,r.seed), checks = grade(lab,r);
    r.tries = Math.min(999,r.tries+1);
    if (!checks.every(c=>c.pass)) return {pass:false,checks};
    const stars = 1+Number(!r.help)+Number(r.tries===1);
    const pay = (r.best?0:lab.exam?230:90) + 20*Math.max(0,stars-r.best);
    r.best = Math.max(r.best,stars);
    r.closed = true;
    game.credits += pay;
    return {pass:true,checks,stars,pay};
  }
  function transcript(s) {
    const summary = stats(s);
    return ['HEXWARD · CYBER RANGE ACADEMY','Practice record · Self-assessed, no external credential',
      `${summary.passed}/9 practicals · ${summary.stars}/27 stars`,
      ...tracks.map((t,n)=>`${t.name} · ${summary.badges[n]?t.badge:'In training'}`),'',
      ...s.runs.map((r,i)=>`${titles[i]} · ${r.best ? r.best+'/3 best' : 'Pending'}`)].join('\n')+'\n';
  }
  return {tracks,titles,trackOf,build,fresh,normalize,available,start,stats,command,commands,edit,grade,submit,transcript};
})();
