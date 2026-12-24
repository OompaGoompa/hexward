"""Compare synthetic Free Roam patrols with their exported Python reader."""
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for(const name of ['js/engine','labs/roam','js/roam','js/roam-export'])
  require('./'+name+'.js');
console.log(JSON.stringify(RoamExport.python));
for(let seed=1;seed<=100;seed++){
  const s=Roam.fresh();
  s.seed=seed;
  for(s.area=0;s.area<4;s.area++){
    const a=Roam.local(s);
    for(a.round=0;a.round<4;a.round++){
      const p=Roam.packet(s);
      const expected={row:p.match,finding:Roam.cases[p.kind].label};
      console.log(JSON.stringify([JSON.parse(RoamExport.evidence(s)),expected]));
    }
  }
}
"""


def main():
    lines = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    outcomes = {}
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "patrol.py"
        path.write_text(json.loads(lines[0]), encoding="utf-8")
        review = runpy.run_path(str(path))["review"]
        for line in lines[1:]:
            data, expected = json.loads(line)
            actual = review(data)
            if actual != expected:
                raise AssertionError((data, actual, expected))
            key = actual["finding"]
            outcomes[key] = outcomes.get(key, 0) + 1
            if actual["row"] == "none":
                continue
            row = next(r for r in data["rows"] if r["id"] == actual["row"])
            if key == "Valid loan":
                data["observed"] = row["start"]
                if review(data) != expected:
                    raise AssertionError("The loan includes its start time")
                data["observed"] = row["end"]
                if review(data)["finding"] != "Expired loan":
                    raise AssertionError("The loan excludes its return time")
            data["rows"].append(row)
            try:
                review(data)
            except ValueError:
                continue
            raise AssertionError("Duplicate serial accepted")
    if len(outcomes) != 4 or set(outcomes.values()) != {400}:
        raise AssertionError(outcomes)
    print("1,600 patrols matched, including the return deadline. Duplicate tags rejected.")


if __name__ == "__main__":
    main()
