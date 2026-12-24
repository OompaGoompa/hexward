window.UnderExport=(function(){
  'use strict';
  const U=Underground;
  function evidence(s){
    const i=U.stage(s),c=U.rounds[i];
    return JSON.stringify({event:c.event,policy:U.policy(c),rule:s.desk.rule,
      practice:U.build(i,s.season,0),heat:s.desk.locked?U.build(i,s.season,1):[]},null,2)+'\n';
  }
  const python=`"""Underground League. Use only the synthetic traces from this round."""
import json
import sys
from pathlib import Path


def first_alarm(rows, rule):
    group, unique, interval, threshold, live = rule
    key = ("unit", "group")[group]
    span = (2, 5, 10)[interval]
    accepted = []
    ids = set()
    for row in sorted(rows, key=lambda r: r["minute"]):
        if live and not row["live"]:
            continue
        if unique and row["id"] in ids:
            continue
        ids.add(row["id"])
        accepted.append(row)
        count = sum(r[key] == row[key] and row["minute"] - r["minute"] <= span
                    for r in accepted)
        if count >= threshold + 2:
            return row["minute"]
    return None


def score(traces, policy, rule):
    checks = []
    missed = extra = hits = 0
    for trace in traces:
        expected = first_alarm(trace["rows"], policy)
        got = first_alarm(trace["rows"], rule)
        checks.append(dict(want=expected, got=got))
        missed += expected is not None and got is None
        extra += expected is None and got is not None
        hits += expected is not None and got is not None
    return dict(missed=missed, extra=extra, hits=hits, list=checks,
                points=max(0, 100 - 15 * missed - 10 * extra))


if __name__ == "__main__":
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    for name in ("practice", "heat"):
        if data[name]:
            print(json.dumps({name: score(data[name], data["policy"], data["rule"])}))
`;
  return {evidence,python};
})();
