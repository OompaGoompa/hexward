window.NightExport = (function(){
  'use strict';
  const N=Night;
  function csv(s){
    const {rows,log}=N.read(s);
    const events=['time_utc,service,target_hours,event'];
    const line=(h,i,event)=>events.push([N.iso(h),rows[i].name,rows[i].target,event].join(','));
    rows.forEach(a=>line(0,a.i,'offline'));
    log.forEach(w=>w.work.forEach(x=>line(w.h,x.i,x.result)));
    return events.join('\n')+'\n';
  }
  const python=`"""Nightfall exercise. Measure outage time until owner acceptance."""
import argparse
import csv
from datetime import datetime
import json


def review(records, delay=0):
    if delay < 0:
        raise ValueError("Delay must be non-negative")
    starts, targets, closed = {}, {}, {}
    for row in records:
        service = row["service"]
        time = datetime.strptime(row["time_utc"], "%Y-%m-%dT%H:%M:%SZ")
        event = row["event"]
        if event == "offline" and service not in starts:
            starts[service] = time
            targets[service] = int(row["target_hours"])
        elif service not in starts or service in closed or time < starts[service]:
            raise ValueError("Unexpected event for " + service)
        elif event == "open":
            closed[service] = time
        elif event not in ("staged", "held"):
            raise ValueError("Unknown event")
    results = []
    for service, start in starts.items():
        target = targets[service]
        hours = None
        if service in closed:
            hours = (closed[service] - start).total_seconds() / 3600 + delay
        results.append(dict(service=service, target=target, hours=hours,
                            status="offline" if hours is None else
                            "met" if hours <= target else "late"))
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    parser.add_argument("--delay", type=int, default=0,
                        help="Add hypothetical hours to every completed outage")
    args = parser.parse_args()
    with open(args.file, encoding="utf-8", newline="") as source:
        print(json.dumps(review(csv.DictReader(source), args.delay), indent=2))
`;
  function report(s){
    const {rows,log,score,met}=N.read(s);
    if(!score)return null;
    return ['HEXWARD / NIGHTFALL / EXERCISE','Incident start · '+N.iso(0),
      'Containment confirmed before recovery. Cause and exposure under separate review.',
      N.hours(s)+' h · '+met+'/5 recovery targets · '+score+'/8 stars','',
      ...rows.map(a=>a.name+' · '+a.at+' h / '+a.target+' h · '+(a.at<=a.target?'met':'late')),
      ...log.flatMap(w=>['',N.iso(w.h),...w.work.map(x=>'Crew '+x.crew+' · '+x.name+' · '+x.result+' · '+x.detail),'Public update · '+w.notice]),
      '','FOLLOW-UP',
      ...rows.filter(a=>a.at>a.target).map(a=>'Review the recovery sequence and manual coverage for '+a.name+'.'),
      'Rehearse paper reconciliation for '+rows[N.urgent(s)].name+'. Keep monitoring with service owners.',
      s.sourceMiss?'Review backup approvals before the next drill.':'All first backup selections passed.',
      s.noticeMiss?'Review claims against acceptance logs before briefing customers.':'All initial bulletins passed review.',''].join('\n');
  }
  return {csv,python,report};
})();
