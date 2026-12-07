"""Create the planning board in this project's dedicated localhost instance."""

import json
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:3100/api/"
NAME = "GetRawData Mobile"
GOAL = "Approve the first mobile capture release"
ROLES = (
    ("product", "Product Lead", "ceo", None, "Own founder scope, priorities and feature inventory."),
    ("architecture", "CTO", "cto", "product", "Own the PWA boundary, dependency proposal and task contracts."),
    ("design", "Mobile Designer", "designer", "product", "Own mobile navigation, source tokens and accessible control design."),
    ("capture", "Camera and Sensors Engineer", "engineer", "architecture", "Own device preflight, real recording and strict-profile eligibility."),
    ("frontend", "Frontend and PWA Engineer", "engineer", "architecture", "Own shared screens, local persistence, installability and offline recovery."),
    ("qa", "QA and Privacy Engineer", "qa", "architecture", "Own the test matrix, privacy checks and evidence for compatibility claims."),
)


def api(path, method="GET", body=None):
    request = Request(BASE + path, method=method, headers={"Content-Type": "application/json"},
                      data=None if body is None else json.dumps(body).encode())
    try:
        with urlopen(request, timeout=30) as response:
            text = response.read()
            return json.loads(text) if text else None
    except HTTPError as error:
        raise RuntimeError(f"{method} {path}: {error.code}: {error.read().decode()[:500]}") from error


def provision():
    companies = api("companies")
    company = next((c for c in companies if c["name"] == NAME), None)
    if company is None:
        if companies:
            raise RuntimeError("Expected the new project-specific instance to be empty.")
        company = api("companies", "POST", {"name": NAME, "description": "Founder-gated mobile PWA research."})
    prefix = "companies/" + company["id"] + "/"
    goals = api(prefix + "goals")
    goal = next((g for g in goals if g["title"] == GOAL), None)
    if goal is None:
        goal = api(prefix + "goals", "POST", {"title": GOAL, "level": "company", "status": "active"})
    agents = {a["name"]: a for a in api(prefix + "agents")}
    by_role = {}
    for key, name, role, manager, responsibility in ROLES:
        if name not in agents:
            agents[name] = api(prefix + "agents", "POST", {
                "name": name, "role": role, "capabilities": responsibility,
                "reportsTo": by_role[manager]["id"] if manager else None,
                "adapterType": "process",
                "adapterConfig": {"command": sys.executable,
                                  "args": ["-B", "-X", "utf8", str(ROOT / "work" / "paperclip-research.py"), key],
                                  "cwd": str(ROOT / "work"), "timeoutSec": 45, "graceSec": 3},
                "runtimeConfig": {"heartbeat": {"enabled": False, "intervalSec": 0,
                                                 "wakeOnDemand": True, "maxConcurrentRuns": 1, "maxDailyRuns": 4}},
            })
        by_role[key] = agents[name]
    issues = {i["title"]: i for i in api(prefix + "issues")}
    gate = "Founder approval for the mobile practice capture release"
    if gate not in issues:
        issues[gate] = api(prefix + "issues", "POST", {"title": gate, "status": "backlog", "priority": "high",
                            "goalId": goal["id"], "description": "Human decision required. See approvals.md. Implementation is held."})
    for key, name, role, manager, responsibility in ROLES:
        title = f"Research/{key} · {responsibility}"
        if title not in issues:
            issues[title] = api(prefix + "issues", "POST", {
                "title": title, "parentId": issues[gate]["id"], "goalId": goal["id"], "status": "todo",
                "priority": "medium", "assigneeAgentId": by_role[key]["id"],
                "description": "Run the assigned local document check. Report only observations. No feature code or paid calls.",
            })
        print(name, issues[title]["identifier"], issues[title]["status"], flush=True)
    approvals = api(prefix + "approvals")
    if not any(a["type"] == "approve_ceo_strategy" for a in approvals):
        api(prefix + "approvals", "POST", {
            "type": "approve_ceo_strategy",
            "payload": {"plan": (ROOT / "outputs" / "approvals.md").read_text(encoding="utf-8"),
                        "issueIds": [issues[gate]["id"]]},
        })
    print("Company", company["id"], "gate", issues[gate]["identifier"])


if __name__ == "__main__":
    provision()
