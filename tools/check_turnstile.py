"""Compare fixed Turnstile drafts with exported unittest files in a trusted checkout."""
import json
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for (const file of ['js/py','js/engine','js/harbour','labs/turnstile',
                    'js/turnstile','js/turnstile-export']) require('./' + file + '.js');

const fixes = [
  'signed_in and current',
  'session_ok and owner',
  'session_ok and (owner or (crew and assigned))',
  'post and csrf_ok and owner and session_ok',
  'post and csrf_ok and session_ok and (owner or (crew and assigned))'
];
for (const [i, alternate] of [[0],[1],[2],[3],[4],[4,true]]) {
  const r = Turnstile.start(i, alternate);
  const c = Turnstile.spec(r);
  const before = Turnstile.results(r).rows;
  const first = before.find(row => row.expected !== row.old);
  const other = before.find(row => row.expected !== first.expected);
  Turnstile.record(r, first.n, first.expected);
  Turnstile.record(r, other.n, other.expected);
  for (const code of [r.code, fixes[i], 'not (' + fixes[i] + ')', 'True', 'False']) {
    Turnstile.edit(r, code);
    const out = Turnstile.run(r);
    if (out.error || out.ready !== (code === fixes[i])) throw Error(c.name);
    console.log(JSON.stringify({source:TurnstileExport.python(r), name:c.name,
      values:out.rows.map(row => row.flagged), ready:out.ready}));
  }
}
"""


def main():
    drafts = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    checks = 0
    with TemporaryDirectory() as folder:
        script = Path(folder) / "test_booking.py"
        for line in drafts:
            draft = json.loads(line)
            script.write_text(draft["source"], encoding="utf-8")
            module = runpy.run_path(str(script))
            actual = [module[draft["name"]](*facts) for facts, _ in module["CASES"]]
            if actual != draft["values"]:
                raise AssertionError(draft["name"])
            checks += len(actual)
            result = subprocess.run(
                [sys.executable, "-I", str(script)], capture_output=True, text=True
            )
            marker = "OK" if draft["ready"] else "FAILED (failures="
            if (result.returncode != int(not draft["ready"]) or marker not in result.stderr
                    or "Ran 3 tests" not in result.stderr):
                raise AssertionError(result.stderr)
    print(f"{checks} decisions matched across {len(drafts)} exported test files.")


if __name__ == "__main__":
    main()
