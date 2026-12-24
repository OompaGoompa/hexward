window.CrossExport=(function(){
  'use strict';
  const C=Crosscurrent;
  function evidence(a){
    const p=C.packet(a),c=C.sites[a.i];
    return JSON.stringify({case_id:p.reference,week:a.week,client:c.client,
      transfer:{staff_id:p.id,from:c.old,to:c.role,restricted:c.restricted,required:c.needed},
      request:p.requested,events:p.events,
      before:C.initial(a),proposal:a.access||[false,true,true,false],
      controls:C.controls(a)},null,2)+'\n';
  }
  const python=`"""Crosscurrent | local exercise with synthetic records only."""
import json
from pathlib import Path
import sys


def review(case):
    staff = case["transfer"]["staff_id"]
    events = [e for e in case["events"] if e["subject"] == staff]
    matches = []
    for app in events:
        if app["source"] != "Application" or app["resource"] != case["request"]:
            continue
        chain = [e for e in events if e["session"] == app["session"]
                 and e["source"] in ("Sign-in", "Gateway") and e["time"] < app["time"]]
        chain.sort(key=lambda e: e["time"])
        if [(e["source"], e["outcome"]) for e in chain] == [
                ("Sign-in", "SUCCESS"), ("Gateway", "CONNECTED")]:
            matches.append(chain + [app])
    if len(matches) != 1:
        raise ValueError("Expected one supported application decision")
    chain = matches[0]
    required = [False, True, True, False]
    if len(case["proposal"]) != len(required) or len(case["controls"]) != len(required):
        raise ValueError("Expected four controls")
    failed = [name for name, actual, expected in zip(case["controls"], case["proposal"], required)
              if actual is not expected]
    return dict(events=[e["id"] for e in chain], decision=chain[-1]["outcome"], failed=failed)


if __name__ == "__main__":
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(json.dumps(review(data), indent=2))
`;
  function log(s){
    return ['HEXWARD / PORT MERIDIAN / SIMULATED HANDOFFS',...C.training(s),
      ...s.history.flatMap(h=>{
        const c=C.sites[h.i],p=C.packet(h);
        return ['',`Week ${h.week} · ${c.client} · ${h.score}/3 stars`,
          `${p.reference} · ${c.actor} · ${c.old} to ${c.role}`,
          'Review cover '+(h.review?'yes':'no')+' · fixed backup '+(h.route?'yes':'no'),
          ...p.link.map(e=>[e.time,e.id,e.session,e.source,e.resource,e.outcome].join(' · ')),
          c.feed+(p.live?' stayed current.':' restored after interruption.'),
          'Checks passed · old access denied, new duty working, feed current, public access denied.',
          'Next handoff · '+(h.next===1?'Owner approval':'Mobile link')];
      }),''].join('\n');
  }
  return {evidence,python,log};
})();
