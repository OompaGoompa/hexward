/* A local, read-only review of the ferry tenant. The independent policy
   below is intentionally visible so learners can modify a copy of a case. */
window.IdentityExport = (function () {
  'use strict';
  const data=s=>JSON.stringify(Identity.snapshot(s),null,2)+'\n';
  function python() {
    return `"""Hexward Access Desk. Python 3.8+. Run: python review_access.py access.json
Reviews one synthetic snapshot against the four ferry approvals.
Reads a local file only. It does not authenticate, change access or contact a service.
"""
import argparse
import json

ROLES = ${JSON.stringify(Object.fromEntries(Identity.roles.map(x=>[x.name,x.permissions])),null,4)}
APPROVALS = {
    "GP-41": ("ari@pier.test", ["manifest.read"]),
    "GP-52": ("ari@pier.test", ["board.publish"]),
    "GP-63": ("ari@pier.test", ["board.publish"]),
    "GP-74": ("kit@pier.test", []),
}


def review(row):
    if not isinstance(row, dict):
        raise ValueError("expected one access record")
    case = row.get("ticket")
    if not isinstance(case, str) or case not in APPROVALS:
        raise ValueError("choose a ferry ticket")
    owner, expected = APPROVALS[case]
    if row.get("account") != owner:
        raise ValueError("account and ticket do not match")
    for key in ("exists", "enabled", "mfa", "identity_session", "app_session",
                "control_publish", "recovery_complete"):
        if type(row.get(key)) is not bool:
            raise ValueError("expected a boolean for " + key)
    for key, allowed in (("roles", ROLES), ("direct", ROLES["Duty lead"])):
        values = row.get(key)
        if not isinstance(values, list) or any(
                not isinstance(v, str) or v not in allowed for v in values):
            raise ValueError("invalid " + key)
    # A direct grant can survive the removal of every role.
    granted = set(row["direct"])
    for role in row["roles"]:
        granted.update(ROLES[role])
    login = row["exists"] and row["enabled"] and row["mfa"]
    checks = [
        ("Named account retained", row["exists"], True),
        ("Directory enabled", row["enabled"], bool(expected)),
        ("Fresh MFA sign-in", login, bool(expected)),
    ]
    for permission in ROLES["Duty lead"]:
        checks.append((permission, permission in granted, permission in expected))
    if case in ("GP-63", "GP-74"):
        checks.append(("Previous identity sessions active", row["identity_session"], False))
    if case != "GP-41":
        label = "Old board session still publishes" if case == "GP-63" else "Old manifest tab still reads"
        checks.append((label, row["app_session"], False))
    control = "ari" if case == "GP-74" else "noa"
    if row.get("control_account") != control + "@pier.test":
        raise ValueError("unexpected continuity account")
    checks.append((control + " can still publish", row["control_publish"], True))
    if case == "GP-63":
        checks.append(("SOC investigation and recovery complete", row["recovery_complete"], True))
    return [{"label": label, "actual": actual, "expected": goal, "pass": actual == goal}
            for label, actual, goal in checks]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        with open(args.file, encoding="utf-8-sig") as source:
            record = json.load(source)
        for check in review(record):
            print(json.dumps(check))
    except (ValueError, OSError) as error:
        parser.error(str(error))
`;
  }
  return {data,python};
})();
