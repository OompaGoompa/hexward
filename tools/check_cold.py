"""Cross-check generated Cold Trace readers from a trusted checkout."""
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for (const file of ['js/engine','labs/cold','js/cold','js/cold-export'])
  require('./' + file + '.js');

for (const i of Cold.cases.keys()) {
  for (const seed of [1,2,3,4,5,6,7,8,999998,999999]) {
    const r = Cold.start(i, seed), p = Cold.packet(r);
    Cold.compare(r);
    Cold.accept(r, p.hashes.indexOf(p.master));
    console.log(JSON.stringify({source:ColdExport.python(r), id:p.caseId,
      copies:p.copies, selected:r.copy, master:p.master,
      expected:Cold.timeline(p.records).map(e=>[e.id,e.recorded,Cold.utc(e)])}));
  }
}
"""


def main():
    packets = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    events = 0
    with TemporaryDirectory() as tmp:
        script = Path(tmp) / "examine.py"
        for line in packets:
            packet = json.loads(line)
            script.write_text(packet["source"], encoding="utf-8")
            examine = runpy.run_path(str(script))["examine"]
            selected = packet["selected"]
            data = packet["copies"][selected].encode("utf-8")
            if hashlib.sha256(data).hexdigest() != packet["master"]:
                raise AssertionError(packet["id"])
            actual = [[e["id"], e["recorded"], e["utc"]] for e in examine(data)]
            if actual != packet["expected"]:
                raise AssertionError((packet["id"], actual))
            events += len(actual)
            for bad in (packet["copies"][1 - selected].encode("utf-8"), b"\xff"):
                try:
                    examine(bad)
                except ValueError as error:
                    if "SHA-256 mismatch" not in str(error):
                        raise
                else:
                    raise AssertionError("Accepted altered bytes in " + packet["id"])
    if len(packets) != 40:
        raise AssertionError("Incomplete case coverage")
    print(f"{len(packets)} readers agreed on {events} events and rejected 80 altered inputs.")


if __name__ == "__main__":
    main()
