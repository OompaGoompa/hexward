"""Check every Highrise menu query against SQLite in a trusted checkout."""
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for(const name of ['js/engine','labs/highrise','js/highrise','js/highrise-export'])
  require('./'+name+'.js');
const H=Highrise;
for(const i of H.cases.keys())for(const alt of [false,true]){
  const queries=[];
  for(const a of H.groups[0].keys())for(const b of H.groups[1].keys())for(const c of H.groups[2].keys()){
    const r={picks:[a,b,c],alt},out=H.result(i,r);
    queries.push([H.sql(r),out.sample.ids,out.exam.ids,out.pass]);
  }
  const r={picks:[0,0,0],alt};
  console.log(JSON.stringify({i,alt,source:HighriseExport.python(i,r),queries}));
}
"""


def main():
    lines = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    checks = 0
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "review.py"
        for line in lines:
            case = json.loads(line)
            path.write_text(case["source"], encoding="utf-8")
            module = runpy.run_path(str(path))
            outcomes = set()
            for query, sample, exam, passed in case["queries"]:
                actual = [module["review"](data, query) for data in module["SETS"]]
                expected = [data["expected"] for data in module["SETS"]]
                if actual != [sample, exam] or (actual == expected) != passed:
                    raise AssertionError((case["i"], case["alt"], query, actual))
                checks += len(actual)
                outcomes.add(passed)
            if outcomes != {False, True}:
                raise AssertionError("Review needs a solution and a failing draft")
    if len(lines) != 8 or checks != 1152:
        raise AssertionError("Missing assessment coverage")
    print(f"{checks} SQLite results agreed across four reviews and both variants.")


if __name__ == "__main__":
    main()
