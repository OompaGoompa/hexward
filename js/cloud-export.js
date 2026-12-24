/* A small offline lab with editable JSON. No profile data, SDK or cloud calls. */
window.CloudExport = (function () {
  'use strict';
  function json(r) {
    return JSON.stringify({flight:r.i+1,openingEvents:Cloud.events(r),policies:Cloud.policy(r)},null,2)+'\n';
  }
  function python() {
    return `"""Cloudline offline lab. Python 3.8+. Accept only the lab policy subset."""
import argparse
import json

ROOT = "arn:aws:s3:::hexward-skyport-lab/"
PILOT = "arn:aws:iam::123456789012:role/Pilot"
ROLES = ("Pilot", "Weather", "Clerk")
ACTIONS = ("GetObject", "PutObject")
PATHS = ("charts", "crew", "archive")
APPROVED = {("Pilot", "GetObject", "charts"),
            ("Weather", "PutObject", "charts"),
            ("Clerk", "GetObject", "crew")}


def require(condition):
    if not condition:
        raise ValueError("unsupported or incomplete Cloudline exercise")


def review(data):
    flight, docs = data["flight"], data["policies"]
    require(type(flight) is int and 1 <= flight <= 4)
    require(set(docs) == set(ROLES) | {"Bucket"})
    rules = []
    for name, doc in docs.items():
        require(set(doc) == {"Version", "Statement"} and doc["Version"] == "2012-10-17")
        require(isinstance(doc["Statement"], list))
        for rule in doc["Statement"]:
            fields = {"Effect", "Action", "Resource"}
            if name == "Bucket":
                fields.add("Principal")
                require(rule["Principal"] == {"AWS": PILOT})
            require(set(rule) == fields and rule["Effect"] in ("Allow", "Deny"))
            require(rule["Action"] in ["s3:" + a for a in ACTIONS])
            require(rule["Resource"] in [ROOT + "*"] + [ROOT + p + "/*" for p in PATHS])
            rules.append((name, rule))

    issues = []
    for role in ROLES:
        for action in ACTIONS:
            for path in PATHS:
                obj = ROOT + path + "/example"
                effects = {s["Effect"] for name, s in rules
                           if (name == role or (name == "Bucket" and role == "Pilot"))
                           and s["Action"] == "s3:" + action
                           and obj.startswith(s["Resource"][:-1])}
                allowed = "Allow" in effects and "Deny" not in effects
                if allowed != ((role, action, path) in APPROVED):
                    issues.append([role, action, path, "excess" if allowed else "missing"])

    bucket = docs["Bucket"]["Statement"]
    if flight >= 3 and not any(s["Effect"] == "Deny" and s["Action"] == "s3:GetObject"
                               and s["Resource"] == ROOT + "crew/*" for s in bucket):
        issues.append("Keep the explicit Pilot crew block")
    if flight == 4 and any(s["Effect"] == "Allow" for s in bucket):
        issues.append("Remove the old bucket grant")
    return dict(checks=18, passed=not issues, issues=issues)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        with open(args.file, encoding="utf-8-sig") as source:
            print(json.dumps(review(json.load(source))))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.error(str(error))
`;
  }
  return {json,python};
})();
