"""Read-only research checks for GetRawData's Paperclip process adapter."""

import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "outputs"


def fenced_example(doc, index=0):
    blocks = re.findall(r"```json\s*\n(.*?)\n```", doc, re.S)
    return json.loads(blocks[index])


def luminance(color):
    values = [int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values]
    return sum(v * weight for v, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


def inspect(role):
    sources = {f.stem: f.read_text(encoding="utf-8") for f in (OUTPUT / "sources").glob("*.md")}
    proposal = (OUTPUT / "approvals.md").read_text(encoding="utf-8")
    if role == "product":
        rows = re.findall(r"^\| ([A-H]) · ([^|]+).*?\| Pending \|$", proposal, re.M)
        if len({r[0] for r in rows}) != 8:
            raise ValueError("The expected eight pending decisions could not be verified.")
        return "Read the founder register. Pending groups: " + ", ".join(key for key, _ in rows) + "."
    if role == "architecture":
        contract = fenced_example(sources["schema"])
        task = contract["tasks"][0]
        profile = task["profiles"][0]
        return (f"Contract v{contract['schemaVersion']} has {len(task['profiles'])} named capture profile(s) "
                f"for {task['key']}. The first specifies {profile['codec']}/{profile['container']}. "
                f"The manifest example requires {', '.join(a['role'] for a in fenced_example(sources['schema'], 1)['assets'])}. "
                "A video-only result needs a distinct contract and purpose.")
    if role == "design":
        colors = dict(re.findall(r"^\| (paper|ink-teal|graphite|redline) \| (#[0-9A-F]{6}) \|", sources["design"], re.M))
        ratios = [(name, (luminance(colors["paper"]) + .05) / (luminance(colors[name]) + .05))
                  for name in ("ink-teal", "graphite", "redline")]
        return "Untextured sRGB against source paper: " + ", ".join(f"{n} {v:.2f}:1" for n, v in ratios) + ". Composited UI and device contrast still need testing."
    if role == "capture":
        task = fenced_example(sources["schema"])["tasks"][0]
        profile, imu = task["profiles"][0], task["imu"]
        return (f"{task['key']} requires {profile['displayWidth']}×{profile['displayHeight']}, "
                f"{profile['fpsTarget']} FPS target and ≤{profile['maxFrameGapMs']} ms frame gaps. "
                f"{', '.join(imu['streams'])}: {imu['targetHz']} Hz target; ≤{imu['maxSyncErrorMs']} ms sync error. "
                "No device measurements are available. Keep strict capture disabled.")
    if role == "frontend":
        state_rows = re.findall(r"^\| (Mobile draft|Transfer queue|Submission|Earnings) \|", sources["workflow"], re.M)
        if len(state_rows) != 4:
            raise ValueError("Source lifecycle table is incomplete.")
        return "Confirmed four state owners in workflow.md: " + ", ".join(state_rows) + ". Keep local saved state separate from demo transfer receipts and review."
    if role == "qa":
        matrix = (OUTPUT / "testing.md").read_text(encoding="utf-8")
        widths = re.findall(r"\b(?:360|390|430)\b", matrix)
        if set(widths) != {"360", "390", "430"} or not all(x in matrix for x in ("Android Chrome", "iPhone Safari", "untested")):
            raise ValueError("Missing a viewport, physical browser or test-status label.")
        return "Verified the test plan covers the three specified widths and both physical mobile browser families. Device pass count is zero."
    raise ValueError("Unknown research role")


def run():
    role = sys.argv[1]
    base = os.environ["PAPERCLIP_API_URL"].rstrip("/")
    if urlsplit(base).hostname not in ("localhost", "127.0.0.1", "::1"):
        raise ValueError("Expected project-local Paperclip")
    agent, company = os.environ["PAPERCLIP_AGENT_ID"], os.environ["PAPERCLIP_COMPANY_ID"]
    headers = {"X-Paperclip-Run-Id": os.environ["PAPERCLIP_RUN_ID"], "Content-Type": "application/json"}
    token = os.environ.get("PAPERCLIP_API_KEY")
    if token:
        headers["Authorization"] = "Bearer " + token

    def api(path, method="GET", body=None):
        request = Request(base + "/api/" + path, method=method, headers=headers,
                          data=None if body is None else json.dumps(body).encode())
        with urlopen(request, timeout=8) as response:
            return json.load(response)

    query = urlencode({"assigneeAgentId": agent, "status": "todo,in_progress"})
    items = api(f"companies/{company}/issues?{query}")
    item = next((i for i in items if i["title"].startswith(f"Research/{role} ")), None)
    if not item:
        print("No matching planning assignment.")
        return
    path = "issues/" + item["id"]
    api(path + "/checkout", "POST", {"agentId": agent, "expectedStatuses": ["todo", "in_progress"]})
    try:
        report = inspect(role)
    except (KeyError, ValueError, OSError) as error:
        api(path, "PATCH", {"status": "blocked", "comment": "Evidence check failed: " + str(error)})
        raise
    api(path, "PATCH", {"status": "done", "comment": report})
    print(report)


if __name__ == "__main__":
    run()
