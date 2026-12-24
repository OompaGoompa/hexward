window.WorksExport = (function () {
  'use strict';
  const W = Works;
  const reasons = {
    investigate:'The build, test results or approval history disagree. Reconcile the installed version and change record before proceeding.',
    approve:'The maintenance window lacks owner approval.',
    prepare:'The fallback has not been tested.',
    pilot:'A staging result is still missing.',
    replace:'The candidate failed its staging workflow. Keep it out of production.',
    deploy:'The approved window, fallback and pilot are recorded. Deploy only within that window.',
    verify:'The target is installed but the live workflow has not been verified.',
    rollback:'The live acceptance test failed. Follow the agreed recovery procedure and keep the ticket open.',
    close:'The installed build and successful live test support a completion report. Retain the evidence.'
  };
  const names = ['asset','previous','installed','approved','authorized','recovery_tested','pilot','service'];
  function parse(text) {
    const results=[], seen=new Set();
    text.replace(/^\uFEFF/,'').split(/\r?\n/).forEach((line,n)=>{
      if (!line.trim()) return;
      const fail = message => { throw new Error(`Line ${n+1} · ${message}`); };
      let row;
      try { row=JSON.parse(line); } catch { fail('Use one JSON object per line.'); }
      for (const field of names.slice(0,4)) {
        if (typeof row?.[field]!=='string' || !row[field].trim() || Array.from(row[field]).length>128) fail('Expected short text for '+field);
      }
      if (row.previous===row.approved) fail('Use distinct previous and approved builds.');
      if (seen.has(row.asset)) fail('Duplicate asset.');
      seen.add(row.asset);
      for (const field of names.slice(4,6)) if (typeof row[field]!=='boolean') fail('Expected boolean for '+field);
      for (const field of names.slice(6)) if (!['pending','pass','fail'].includes(row[field])) fail('Invalid '+field+' result.');
      if (results.length===100) fail('Choose up to 100 records.');
      const decision=W.review(row);
      results.push({asset:row.asset,decision,reason:reasons[decision]});
    });
    if (!results.length) throw new Error('No records found.');
    return results;
  }
  function python() {
    return `"""Hexward · Read-only review of five change controls · Python 3.8+
Usage: python change_review.py changes.jsonl
Each line is one asset's active change record. Use exact version labels.
This tool does not inventory systems, perform updates or authorize changes.
'deploy' means ready for a human to confirm the approved window.
"""
import argparse
import json

REASONS = ${JSON.stringify(reasons,null,4)}


def review(row):
    if row["installed"] == row["approved"]:
        if row["service"] == "fail":
            return "rollback"
        if not row["authorized"] or not row["recovery_tested"] or row["pilot"] != "pass":
            return "investigate"
        return "close" if row["service"] == "pass" else "verify"
    if row["installed"] != row["previous"] or row["service"] != "pending":
        return "investigate"
    if not row["authorized"]:
        return "approve"
    if not row["recovery_tested"]:
        return "prepare"
    return {"pending": "pilot", "fail": "replace", "pass": "deploy"}[row["pilot"]]


def load(lines):
    assets = set()
    results = []
    for number, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            row = json.loads(line)
            if not isinstance(row, dict):
                raise ValueError("expected a JSON object")
            for field in ("asset", "previous", "installed", "approved"):
                value = row.get(field)
                if not isinstance(value, str) or not value.strip() or len(value) > 128:
                    raise ValueError("expected short text for " + field)
            if row["previous"] == row["approved"]:
                raise ValueError("previous and approved must differ")
            if row["asset"] in assets:
                raise ValueError("duplicate asset")
            assets.add(row["asset"])
            for field in ("authorized", "recovery_tested"):
                if type(row.get(field)) is not bool:
                    raise ValueError("expected boolean for " + field)
            for field in ("pilot", "service"):
                if row.get(field) not in ("pending", "pass", "fail"):
                    raise ValueError("invalid " + field + " result")
            decision = review(row)
            if len(results) >= 100:
                raise ValueError("choose up to 100 records")
            results.append(dict(asset=row["asset"], decision=decision, reason=REASONS[decision]))
        except ValueError as exc:
            raise ValueError(f"line {number}: {exc}") from exc
    if not results:
        raise ValueError("no records found")
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        with open(args.file, encoding="utf-8-sig") as source:
            for item in load(source):
                print(json.dumps(item))
    except (OSError, ValueError) as error:
        parser.error(str(error))
`;
  }

  function portfolio(g,includeName=false) {
    const s=g.works, academy=Academy.stats(g.academy), soc=SOC.career(g.soc), air=Forensics.standings(g.air);
    const esc = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const who=includeName ? [g.name,g.company].filter(Boolean).map(esc).join(' · ') : 'Independent practice record';
    const rows=s.history.map(h=>{
      const a=W.brief(h);
      return `<article><div class="meta">${h.ref} &nbsp; / &nbsp; Week ${h.week+1}, day ${h.day} &nbsp; / &nbsp; ${h.stars} of 3 stars</div>
      <h3>${a.client} · ${a.name}</h3><p>${a.issue}</p>
      <p><b>Change</b> &nbsp; ${a.product} ${h.row.previous} → ${h.row.installed} · ${W.slots[h.window]} window · ${W.staff[h.owner].name}</p>
      <p>${h.rolled?'Restored the prior release after a failed live check. Reopened the ticket and verified a corrected release.':h.replaced?'Withheld a failed pilot and tested a replacement before rollout.':'Tested the recovery point and staged the approved release before rollout.'}</p>
      ${h.rolled||h.replaced?`<p><b>Initial ${h.rolled?'live':'pilot'} result</b> &nbsp; ${a.bad}</p>`:''}
      <p><b>Verification</b> &nbsp; ${a.good}</p></article>`;
    });
    const areas = Academy.tracks.map((t,i)=>`<li>${t.name} · ${academy.badges[i]?t.badge+' badge earned':'Practical pending'}</li>`);
    const controls = W.exams.map((e,n)=>`<li>${e.title} · ${s.exams[n].best}/${e.types.length} best</li>`);
    const network = [...Yard.training(g.yard),...Identity.training(g.identity),...Station.training(g.station),...Cloud.training(g.cloud),...Intel.training(g.intel),...Turnstile.training(g.turnstile),...Cold.training(g.cold),...Night.training(g.night),...Highrise.training(g.highrise),...Crosscurrent.training(g.cross),...Roam.training(g.roam),...Underground.training(g.under)].map(line=>`<li>${line}</li>`);
    const deployments=HARBOUR.filter(c=>g.harbour.deployed[c.id]).map(c=>`<li>${esc(c.name)} · ${esc(c.title)}</li>`);
    return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Hexward · Cybersecurity practice portfolio</title>
      <style>
        *{box-sizing:border-box}body{max-width:850px;margin:0 auto;padding:5%;color:#172f40;font:16px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
        header{border-top:8px solid #087566;padding:18px 0}h1,h2,h3,p{margin:0 0 8px}h1{font-size:clamp(28px,5vw,42px);line-height:1.1}
        h2{font-size:22px;margin-top:22px;border-bottom:2px solid #dfe8ea;break-after:avoid}h3{font-size:18px}
        .meta{font:700 12px/1.8 monospace;color:#087566;text-transform:uppercase;letter-spacing:1px}
        .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px}.grid span{background:#eaf5f4;padding:14px}
        .grid b{display:block;font-size:26px}article{padding:14px 0;border-bottom:1px solid #c8d7df;break-inside:avoid}
        footer{font-size:13px;border-top:2px solid #087566;padding-top:14px;margin-top:24px}@media print{body{padding:0;font-size:11pt}}
      </style><header><div class="meta">Hexward / Learning portfolio</div><h1>Cybersecurity practice</h1><p>${who}</p></header>
      <div class="grid">${[[MISSIONS.filter(m=>g.done[m.id]?.a).length+'/'+MISSIONS.length,'Contracts'],[LABS.filter(l=>g.labs[l.id]?.a).length+'/'+LABS.length,'Terminal labs'],[academy.passed+'/9','Academy tasks'],[s.history.length+'/9','Changes delivered']].map(([n,t])=>`<span><b>${n}</b>${t}</span>`).join('')}</div>
      <h2>Practical skills</h2><ul>${areas.join('')}${controls.join('')}${network.join('')}
        <li>Security operations · ${esc(soc.title)} · ${soc.count}/3 shifts · ${soc.stars}/9 stars</li>
        <li>Dead Air · ${air.count}/4 investigations · ${air.player}/12 stars</li>
        <li>Port Meridian · ${g.harbour.news.length}/27 dispatches · ${g.harbour.ops.turn} on-call handoffs</li></ul>
      ${deployments.length?`<h2>Python checks deployed in training</h2><ul>${deployments.join('')}</ul>`:''}
      <h2>Change records</h2>${rows.join('')||'<p>Complete a service ticket to add a worked example.</p>'}
      <footer>Self-reported results from simulated exercises in Hexward. Clients, systems and events are fictional. Scores come from an editable local save. This portfolio carries no independent certification or employment verification.</footer></html>`;
  }
  return { reasons, parse, python, portfolio };
})();
