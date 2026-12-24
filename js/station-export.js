/* Export an opening snapshot and the latest inspection for comparison.
   No raw terminal input or player profile is included. */
window.StationExport = (function () {
  'use strict';
  const S=Station;
  function rows(r) {
    const original=S.start(r.i,r.seed), out=[];
    for (const [phase,record] of [['Opening',original],['Current',r]]) {
      for (const k of [0,1]) {
        const host=S.hosts[k].id, scoped=phase==='Current' && S.cases[r.i].scope.includes(k);
        const observation=(bit,value)=>scoped && !(r.seen[k]&bit)?'Unchecked':value;
        out.push([phase,host,'Service',observation(1,S.status(record,k)),'Running']);
        out.push([phase,host,k?'PierSvc':'Mode',observation(4,S.access(record,k)),k?'R':'640']);
        if (phase==='Current') out.push([phase,host,'Log',!scoped?'Reference':observation(2,'Read'),scoped?'Read':'Reference']);
      }
      out.push([phase,'concourse','Sailing',phase==='Opening'||!r.tested?'Untested':S.screen(r),r.sailing]);
    }
    return out;
  }
  function csv(r) {
    // Every field is an internal enum, fixed host or generated sailing ID.
    return [['Phase','Host','Check','Observed','Expected'],...rows(r)].map(row=>row.join(',')).join('\r\n')+'\r\n';
  }
  function issues(r) {
    return rows(r).filter(row=>row[0]==='Current' && row[3]!==row[4])
      .map(([,host,check,observed,expected])=>({host,check,observed,expected}));
  }
  function python() {
    return `"""Read a Hexward station.csv export with Python 3.8+.
Compare the current observations with the approved targets supplied in
the export. The exercise is local and does not connect to either server.
"""
import argparse
import csv
import json

REQUIRED = {
    ("pier-lnx", "Service"), ("pier-lnx", "Mode"), ("pier-lnx", "Log"),
    ("pier-win", "Service"), ("pier-win", "PierSvc"), ("pier-win", "Log"),
    ("concourse", "Sailing"),
}


def review(source):
    records = csv.DictReader(source, strict=True)
    if records.fieldnames != ["Phase", "Host", "Check", "Observed", "Expected"]:
        raise ValueError("unexpected column names")
    seen, issues = set(), []
    for row in records:
        if None in row or not all(row.values()):
            raise ValueError("missing or extra field")
        if row["Phase"] == "Opening":
            continue
        key = row["Host"], row["Check"]
        if row["Phase"] != "Current" or key not in REQUIRED or key in seen:
            raise ValueError("unexpected or duplicate current observation")
        seen.add(key)
        if row["Observed"] != row["Expected"]:
            issues.append(dict(host=key[0], check=key[1],
                               observed=row["Observed"], expected=row["Expected"]))
    if seen != REQUIRED:
        raise ValueError("incomplete current snapshot")
    return dict(checks=len(seen), passed=not issues, issues=issues)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        with open(args.file, encoding="utf-8-sig", newline="") as source:
            print(json.dumps(review(source), indent=None))
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))
`;
  }
  return {rows,csv,issues,python};
})();
