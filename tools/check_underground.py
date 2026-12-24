"""Exercise every rule against the game's traces and its local Python export."""
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for(const name of ['js/engine','labs/underground','js/underground','js/under-export'])
  require('./'+name+'.js');
const U=Underground;
console.log(JSON.stringify(UnderExport.python));
for(const [index,c] of U.rounds.entries())for(let season=1;season<=3;season++){
  const s=U.fresh();
  s.season=season;
  if(index>0){s.results.push(U.policy(U.rounds[0]));s.partner=index<3?index-1:0;}
  if(index>2){s.results.push(U.policy(U.rounds[1]));s.final=index-3;}
  U.test(s);U.lock(s);
  const data=JSON.parse(UnderExport.evidence(s));
  const n=U.slot(s),replay=U.build(index,season,2)[0];
  U.finish({under:s,credits:0},U.alarm(replay.rows,U.policy(c)));
  const before=JSON.stringify(s),archive=U.archive(s,n);
  if(!archive||UnderExport.evidence(archive)!==JSON.stringify(data,null,2)+'\\n'||U.archive(s,n+1))
    throw Error('Historical results must reproduce the original export');
  archive.desk.rule[1]=1;
  if(JSON.stringify(s)!==before)throw Error('Review mutated the current season');
  const rules=U.options(c).reduce((out,opts)=>out.flatMap(prefix=>opts.map((_,i)=>prefix.concat(i))),[[]]);
  const scores=rules.map(r=>[r,U.grade(data.practice,c,r),U.race(index,season,r).entries[0]]);
  console.log(JSON.stringify({data,scores}));
}
"""


def main():
    lines = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    checks = 0
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "league.py"
        path.write_text(json.loads(lines[0]), encoding="utf-8")
        score = runpy.run_path(str(path))["score"]
        for line in lines[1:]:
            item = json.loads(line)
            data = item["data"]
            results = set()
            for rule, practice, heat in item["scores"]:
                for key, expected in [("practice", practice), ("heat", heat)]:
                    actual = score(data[key], data["policy"], rule)
                    if actual != expected:
                        raise AssertionError((data["event"], key, rule, actual, expected))
                    checks += len(actual["list"])
                results.add(heat["points"])
            if 100 not in results or min(results) >= 80:
                raise AssertionError("Each venue needs winning and losing configurations")
    if checks != 12960 or len(lines) != 16:
        raise AssertionError("Incomplete rule or scenario coverage")
    print("12,960 trace results matched for 72 rules, five scenarios and three seasons.")


if __name__ == "__main__":
    main()
