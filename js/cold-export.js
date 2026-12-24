/* Synthetic evidence only. Hash the UTF-8 bytes before decoding or
   converting line endings. Keep the acquisition log outside the capture. */
window.ColdExport = (function(){
  'use strict';
  const C=Cold;
  function report(r){
    if(!r.filed||!C.verified(r))return null;
    const p=C.packet(r),c=C.cases[r.i];
    return [
      'HEXWARD / COLD TRACE / SIMULATED CASE',p.caseId+' · '+c.title,
      'Received '+p.received+' · Summit Rail archive to lab intake',
      'Archive retained read-only · UTF-8 JSONL with LF',
      'Intake SHA-256  '+p.master,
      ...p.hashes.map((h,n)=>'Transfer '+(n?'B':'A')+'  '+h+(r.copy===n?'  verified working copy':'  excluded')),
      '', 'TIMELINE · ORIGINAL, CLOCK ERROR AND CORRECTED UTC',
      ...C.relevant(r).map(e=>[
        e.id+'  '+e.device+'  '+e.event+'  '+e.transfer,
        e.recorded+'  fast '+e.fastSeconds+' s  →  '+C.utc(e),
        e.volume+'  inode '+e.inode+'  '+(e.from?e.from+' → ':'')+e.path,
        ...(e.mode?['Mode '+e.mode+'  mtime '+e.mtime+'  ctime '+e.ctime]:[]),
        'File SHA-256  '+e.sha256,''
      ].join('\n')),
      'FINDING',c.answers[C.target(r)],C.lesson(r),'',
      'This is a practice record. Its checksum does not authenticate the source or prove custody.',''
    ].join('\n');
  }
  function python(r){
    if(!C.verified(r))return null;
    return `"""Hexward Cold Trace · ${C.packet(r).caseId} · Python 3.8+
Verify the unmodified exercise file, then query its events in memory.
For this lab the reference checksum is supplied by the simulated archive.
"""
import argparse
from datetime import datetime, timezone, timedelta
import hashlib
import json
from pathlib import Path
import sqlite3

EXPECTED = "${C.packet(r).master}"


def examine(data):
    if hashlib.sha256(data).hexdigest() != EXPECTED:
        raise ValueError("SHA-256 mismatch. Keep this copy separate. Use the verified transfer.")
    db = sqlite3.connect(":memory:")
    try:
        db.execute("""CREATE TABLE events (
            id TEXT PRIMARY KEY, recorded TEXT, utc TEXT, device TEXT, event TEXT,
            transfer TEXT, volume TEXT, inode INTEGER, path TEXT, sha256 TEXT)""")
        for line in data.decode("utf-8").splitlines():
            e = json.loads(line)
            recorded = datetime.fromisoformat(e["recorded"].replace("Z", "+00:00"))
            corrected = recorded.astimezone(timezone.utc) - timedelta(seconds=e["fastSeconds"])
            db.execute("INSERT INTO events VALUES (?,?,?,?,?,?,?,?,?,?)",
                       (e["id"], e["recorded"], corrected.strftime("%Y-%m-%dT%H:%M:%SZ"),
                        e["device"], e["event"], e["transfer"], e["volume"],
                        e["inode"], e["path"], e["sha256"]))
        db.row_factory = sqlite3.Row
        return [dict(row) for row in db.execute("SELECT * FROM events ORDER BY utc, id")]
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        print(json.dumps(examine(args.file.read_bytes()), indent=2))
    except (OSError, ValueError) as error:
        parser.error(str(error))
`;
  }
  return {report,python};
})();
