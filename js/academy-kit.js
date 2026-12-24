/* Standalone standard-library practice kit. Only generated data goes into it.
   The Python program never runs a command or changes host network settings. */
window.AcademyKit = function (lab) {
  const data = {
    title: lab.title, folder: `hexward-${lab.i+1}-${lab.seed}`, goals:lab.goals,
    files:lab.files, modes:lab.modes, outputs:lab.outputs, net:lab.net || null,
    ruleCount:lab.i===2 ? 2 : 3
  };
  return `"""Hexward Cyber Range Academy · Python 3.8+ · self-guided local practice.
Run once with setup, then with check from the same directory.
Only use the newly created practice folder. No administrator rights needed.
"""
import argparse
import ipaddress
import json
import os
from pathlib import Path
import stat

LAB = json.loads(${JSON.stringify(JSON.stringify(data))})
ROOT = Path(LAB["folder"])
NET = LAB["net"]


def read(name):
    path = ROOT / name
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 16384:
        raise ValueError(f"Expected a small regular file named {name}")
    return path.read_bytes()


def write(name, data):
    with (ROOT / name).open("xb") as stream:
        stream.write(data.encode("utf-8"))


def setup():
    ROOT.mkdir(mode=0o700, exist_ok=False)
    notes = [LAB["title"], *LAB["goals"]]
    for name, entry in LAB["files"].items():
        write(name, entry["text"])
        if os.name == "posix":
            (ROOT / name).chmod(int(entry["mode"], 8))
    if LAB["modes"] and os.name != "posix":
        modes = {key: LAB["files"][key]["mode"] for key in LAB["modes"]}
        write("modes.json", json.dumps(modes, indent=2))
        notes.append("On this platform edit the three-digit strings in modes.json. This models Unix modes only.")
    if NET:
        notes.append("Offline simulation only. Edit policy.json to list active rule IDs in order. No live network changes.")
        notes.extend(f"{name} = {ip}" for ip, name in NET["clients"])
        notes.extend(f'{r["id"]} {r["act"]} from {r["ip"]} to {NET["server"]} TCP {r["port"]}'
                     for r in NET["catalog"])
        write("policy.json", json.dumps(NET["initial"]))
    notes.append("Work inside this folder. Return to the parent folder to run check.")
    write("brief.txt", "\\n".join(notes) + "\\n")
    print("Created", ROOT)
    print("\\n".join(notes))


def check_policy():
    order = json.loads(read("policy.json"))
    rules = {r["id"]: r for r in NET["catalog"]}
    if not isinstance(order, list) or not all(isinstance(k, str) and k in rules for k in order):
        raise ValueError("policy.json must contain a list of known rule IDs")
    if len(set(order)) != len(order):
        raise ValueError("Duplicate rule IDs")
    checks = [("Active rule count", len(order) == LAB["ruleCount"])]
    for flow in NET["flows"]:
        allowed = False
        match = "default"
        for key in order:
            rule = rules[key]
            if flow["port"] == rule["port"] and ipaddress.ip_address(flow["ip"]) in ipaddress.ip_network(rule["ip"]):
                allowed = rule["act"] == "allow"
                match = key
                break
        label = f'{flow["name"]} TCP {flow["port"]} via {match}'
        checks.append((label, allowed == flow["allow"]))
    return checks


def check_files():
    checks = []
    for name, entry in LAB["files"].items():
        if name not in LAB["outputs"]:
            checks.append((name + " original", read(name) == entry["text"].encode("utf-8")))
    for name, target in LAB["modes"].items():
        read(name)
        if os.name == "posix":
            mode = stat.S_IMODE((ROOT / name).stat().st_mode)
            correct = mode == int(target, 8)
        else:
            modes = json.loads(read("modes.json"))
            correct = isinstance(modes, dict) and modes.get(name) == target
        checks.append((name + " permissions", correct))
    for name, target in LAB["outputs"].items():
        accepted = [target.encode("utf-8")]
        if name == "verified.sha256":
            # GNU sha256sum can use a binary marker instead of the text marker.
            accepted.append(target.replace("  verified.txt", " *verified.txt").encode("utf-8"))
        checks.append((name + " bytes", read(name) in accepted))
    return checks


def check():
    if ROOT.is_symlink() or not ROOT.is_dir():
        raise ValueError("Expected the original exercise directory")
    checks = check_policy() if NET else check_files()
    for label, passed in checks:
        print("PASS" if passed else "REVIEW", label)
    if not all(result for _, result in checks):
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["setup", "check"])
    try:
        if parser.parse_args().action == "setup":
            setup()
        else:
            check()
    except (OSError, ValueError) as error:
        parser.error(str(error))
`;
};
