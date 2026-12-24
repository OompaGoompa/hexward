"""Compare the Crosscurrent audit with the game in a trusted checkout."""
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for(const name of ['js/engine','labs/crosscurrent','js/crosscurrent','js/cross-export'])
  require('./'+name+'.js');
const C=Crosscurrent;
console.log(JSON.stringify(CrossExport.python));
for(const tour of [1,2])for(const i of C.sites.keys())
for(const review of [false,true])for(const route of [false,true])
for(const support of [0,1,2])for(let mask=0;mask<16;mask++){
  const access=[0,1,2,3].map(n=>!!(mask&(1<<n)));
  const a={tour,i,week:(tour-1)*4+i+3,review,route,support,access};
  const p=C.packet(a),checks=C.checks(a);
  const expected={events:p.link.map(e=>e.id),decision:p.allow?'ALLOWED':'DENIED',
    failed:C.controls(a).filter((_,j)=>!checks[j][1])};
  console.log(JSON.stringify([JSON.parse(CrossExport.evidence(a)),expected]));
}
"""


def main():
    lines = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "audit_city.py"
        path.write_text(json.loads(lines[0]), encoding="utf-8")
        review = runpy.run_path(str(path))["review"]
        passed = 0
        for line in lines[1:]:
            data, expected = json.loads(line)
            result = review(data)
            if result != expected:
                raise AssertionError((data["case_id"], result, expected))
            passed += not result["failed"]
            data["events"] = [e for e in data["events"] if e["id"] != expected["events"][1]]
            try:
                review(data)
            except ValueError:
                continue
            raise AssertionError("The audit accepted a missing gateway record")
    if len(lines) != 1537 or passed != 96:
        raise AssertionError("Missing coverage or unexpected number of valid repairs")
    print("1,536 proposals matched the game. All incomplete chains were rejected.")


if __name__ == "__main__":
    main()
