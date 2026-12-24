window.RoamExport=(function(){
  'use strict';
  function evidence(s){
    const {site,ticket,bay,tag,observed,rows}=Roam.packet(s);
    return JSON.stringify({site,ticket,bay,tag,observed,rows},null,2)+'\n';
  }
  const python=`"""Compare one simulated tag with a single day's loan records, UTC."""
import json
import sys
from datetime import time
from pathlib import Path


def review(data):
    rows = [r for r in data["rows"] if r["serial"] == data["tag"]]
    if len(rows) > 1:
        raise ValueError("Ambiguous tag. Ask inventory staff to reconcile the rows.")
    if not rows:
        return {"row": "none", "finding": "Missing record"}
    row = rows[0]
    start, seen, end = (time.fromisoformat(value)
                        for value in (row["start"], data["observed"], row["end"]))
    if start >= end or seen < start:
        raise ValueError("Check the loan window before classifying this observation.")
    if seen >= end:
        finding = "Expired loan"
    elif row["area"] != data["site"]:
        finding = "Wrong site"
    else:
        finding = "Valid loan"
    return {"row": row["id"], "finding": finding}


if __name__ == "__main__":
    case = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(json.dumps(review(case), indent=2))
`;
  return {evidence,python};
})();
