"""Compare the exported recovery reader with Nightfall in a trusted checkout."""
import csv
from io import StringIO
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for (const name of ['js/engine','labs/night','js/night','js/night-export'])
  require('./' + name + '.js');
console.log(JSON.stringify(NightExport.python));
for (let run=0;run<40;run++) {
  const s=Night.fresh(Boolean(run%2)),g={night:s,credits:0},rng=new Eng.World(7001+run);
  function snapshot(){
    const {rows}=Night.read(s);
    console.log(JSON.stringify({csv:NightExport.csv(s),
      rows:rows.map(a=>[a.name,a.target,a.at])}));
  }
  snapshot();
  for(let n=0;n<11&&!Night.read(s).done;n++){
    const {rows}=Night.read(s);
    const ready=rows.filter(a=>!Night.blocked(rows,a.i));
    const limit=run<2?1:rng.int(1,2);
    for(const a of rng.shuffle(ready).slice(0,limit)){
      const copy=Night.sources(s,a.i).findIndex(x=>x.includes('approved, digest matches, drill passed'));
      if(Night.assign(s,a.i,a.phase?-1:copy)!==true)throw Error('Invalid assignment');
    }
    if(!Night.dispatch(s))throw Error('Cannot progress');
    snapshot();
    Night.publish(g,Night.choices(s).findIndex(x=>!x.why));
  }
  if(!Night.read(s).done||g.credits!==1350)throw Error('Incomplete recovery');
}
"""


def main():
    source, *snapshots = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    counts = {"offline": 0, "met": 0, "late": 0}
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "recovery.py"
        path.write_text(json.loads(source), encoding="utf-8")
        review = runpy.run_path(str(path))["review"]
        for snapshot in snapshots:
            packet = json.loads(snapshot)
            for delay in (0, 12):
                actual = review(csv.DictReader(StringIO(packet["csv"])), delay)
                expected = []
                for name, target, at in packet["rows"]:
                    hours = None if at is None else at + delay
                    status = "offline" if at is None else "met" if hours <= target else "late"
                    counts[status] += 1
                    expected.append(dict(service=name, target=target, hours=hours, status=status))
                if expected != actual:
                    raise AssertionError((expected, actual))
    if not all(counts.values()):
        raise AssertionError("Missing outcome coverage")
    print(f"40 schedules, {len(snapshots)} snapshots, {sum(counts.values())} service results agreed.")
    print(counts)


if __name__ == "__main__":
    main()
