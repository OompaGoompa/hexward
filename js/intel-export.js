/* Only fictional records leave this simulation. The local reader finds
   candidates, leaving the assessment and audience decision to the player. */
window.IntelExport = (function(){
  'use strict';
  const json=r=>JSON.stringify(Intel.packet(r),null,2)+'\n';
  function handoff(r){
    if(!r.signed||!Intel.correct(r))return null;
    const {report:q,events}=Intel.packet(r), c=Intel.spec(r);
    const pair=Intel.correlate({report:q,events})[0];
    const evidence=events.filter(e=>r.pins.includes(e.id)).map(e=>
      `${e.at}  ${e.id}  ${e.source}  ${e.summary}`);
    return [
      q.handling+'  |  Hexward training exercise  |  Fictional records',
      c.title+'  ·  '+q.device,
      'Audience  '+Intel.routes[r.audience],
      '', 'BULLETIN', q.source+'  ·  '+q.confidence+' confidence',
      'Indicator  '+q.indicator,
      'Watch  '+q.watchStart+' to '+q.watchEnd,
      'Expiry  '+q.expires+(pair.expired?' (expired at observation)':' (current at observation)'),
      '', 'LOCAL EVIDENCE', ...evidence,
      '', 'ASSESSMENT', c.why,
      '', 'RECOMMENDATION', c.action,
      '', 'Other devices require separate review. No action or message was sent.',q.handling,''
    ].join('\n');
  }
  function python(){
    return `"""Correlate one synthetic Undercurrent report with local records, Python 3.8+."""
import argparse
import json
from datetime import datetime, timedelta


def utc(text):
    return datetime.strptime(text, "%Y-%m-%dT%H:%M:%SZ")


def review(packet, minutes=5):
    q, rows = packet["report"], packet["events"]
    begin, end = utc(q["watchStart"]), utc(q["watchEnd"])
    expires = utc(q["expires"])
    if begin >= end or not isinstance(rows, list) or len(rows) != 9:
        raise ValueError("expected one watch with nine records")
    ids = set()
    for row in rows:
        utc(row["at"])
        if not all(isinstance(row[k], str) and row[k] for k in ("id", "device", "source", "summary")):
            raise ValueError("invalid event")
        if row["id"] in ids or (row["value"] is not None and not isinstance(row["value"], str)):
            raise ValueError("duplicate ID or invalid value")
        ids.add(row["id"])

    pairs = []
    for first in rows:
        at = utc(first["at"])
        if first["device"] != q["device"] or first["value"] != q["indicator"]:
            continue
        if not begin <= at < end:
            continue
        for second in rows:
            if second["device"] != first["device"] or second["source"] == first["source"]:
                continue
            later = utc(second["at"])
            if second["value"] is not None or later >= end:
                continue
            if at < later <= at + timedelta(minutes=minutes):
                pairs.append(dict(ids=[first["id"], second["id"]],
                                  minutes=(later - at).total_seconds() / 60,
                                  expired=at >= expires))
    return pairs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    parser.add_argument("--minutes", type=int, choices=range(1, 16), default=5)
    args = parser.parse_args()
    try:
        with open(args.file, encoding="utf-8-sig") as source:
            print(json.dumps(review(json.load(source), args.minutes)))
    except (OSError, KeyError, TypeError, ValueError) as error:
        parser.error(str(error))
`;
  }
  return {json,python,handoff};
})();
