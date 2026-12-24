"""Compare the shipped Undercurrent Python reader with the browser rules.

Run from a trusted checkout with Python 3.8+ and Node.js on PATH.
The temporary module below comes from the game's own export code.
"""
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
GENERATE = """
global.window = global;
for (const file of ['js/engine', 'labs/intel', 'js/intel', 'js/intel-export']) {
  require('./' + file + '.js');
}
console.log(JSON.stringify(IntelExport.python()));
for (let i = 0; i < Intel.cases.length; i++) {
  for (let n = 0; n < 60; n++) {
    const run = Intel.start(i, 1 + 7919 * n);
    const packet = JSON.parse(IntelExport.json(run));
    const expected = Array.from({length: 15}, (_, j) => Intel.correlate(packet, j + 1));
    console.log(JSON.stringify([packet, expected]));
  }
}
"""


def main():
    lines = subprocess.check_output(
        ["node", "-e", GENERATE], cwd=ROOT, encoding="utf-8"
    ).splitlines()
    with TemporaryDirectory() as folder:
        module = Path(folder) / "link_watch.py"
        module.write_text(json.loads(lines[0]), encoding="utf-8")
        review = runpy.run_path(str(module))["review"]
        comparisons = 0
        for line in lines[1:]:
            packet, expected = json.loads(line)
            for minutes, pairs in enumerate(expected, 1):
                result = review(packet, minutes)
                if result != pairs:
                    raise AssertionError((packet, minutes, pairs, result))
                comparisons += 1
        print(f"{comparisons} matching results across {len(lines) - 1} watches.")


if __name__ == "__main__":
    main()
