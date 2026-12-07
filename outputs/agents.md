# GetRawData engineering organization

The founder decides features, design, dependencies, spending and scope. The product lead owns the approval proposal. Six roles cover the planning work. Product management sits with the lead, and one engineer owns the shared frontend and PWA.

| Role | Reports to | Responsibility and owned planning deliverable |
|---|---|---|
| Product Lead (CEO and PM) | Founder | Feature inventory, priorities and decision register. Verify the proposed groups and their approval state. |
| CTO | Product Lead | Evaluate the stack and the boundary between practice and strict capture. Inspect the v1 manifest evidence requirements. |
| Mobile Designer | Product Lead | Translate the provided design system into mobile navigation, typography and touch targets. Measure flat source-color contrast and identify the checks that require a rendered screen. |
| Camera and Sensors Engineer | CTO | Own real recording, capability reporting and interruptions. Extract the strict device thresholds and identify every unverified measurement. |
| Frontend and PWA Engineer | CTO | Own local task rendering, offline app shell, draft persistence and installability. Trace which component owns each workflow state. |
| QA and Privacy Engineer | CTO | Own the acceptance matrix and evidence labels. Check the required phone widths and physical browser coverage in the test plan. |

## Coordination

The planning adapter is Paperclip's supported local process adapter. Each role has a bounded, deterministic evidence check. These checks inspect the supplied files and founder register. Their scope does not include autonomous software development. The main Codex session authors the proposal. The role charter describes ongoing responsibilities beyond the initial checks.

Research issues share a company goal and a parent founder-decision issue. Each agent checks out its own issue, records its findings and closes the check. Feature work requires an explicit founder decision recorded in approvals.md. Preserve rejected and postponed items; a retake, inferred behavior or successful research run never authorizes implementation. Keep each new dependency, scope increase and major architectural change on its own approval record.

The planning configuration allows one concurrent process per role, a 45-second run timeout, and no timed wakes. The executable reads project documents and calls only the loopback Paperclip API. The local checks have no model provider, paid service or external upload. A numeric zero in Paperclip's budget settings means the monetary cap is off. Constraining the executable and pausing agents at the approval gate controls spending for this phase.

Use the workspace's original Ponytail rules and review skill for approved implementation. Trace import, recording, interrupted persistence and retake through their actual callers. Keep checks for untrusted input, data loss, real-device calibration and accessibility. Prefer the platform APIs when they satisfy an approved requirement.

## Verified board state

The local company is **GetRawData Mobile**. GET-2 through GET-7 are the six completed process-adapter checks. The capture and design assignments also received independent, in-session Codex reviews. Those reviewers read their actual Paperclip issues. The founder proposal is attached to GET-1 and its strategy approval is pending. [Open the local founder issue](http://127.0.0.1:3100/GET/issues/GET-1)

The six roles are paused at the founder gate. Their next adapter is configured for the installed Codex CLI with read-only access, timed wakes off, on-demand wakes off, one concurrent run and a 120-second timeout. No model-backed heartbeat was run through this adapter. The existing Codex sign-in was detected. Resuming any billable service requires separate authorization. Paperclip's research execution and its agent-generated issue comments were verified independently of this later adapter configuration.

The Windows quickstart uses a loopback server with dedicated state under `%LOCALAPPDATA%\GetRawData\engineering-961fa305\paperclip-data`. The development launcher is `work/start-paperclip.ps1` in the workspace root. Run it only when the local board is stopped. There is no Windows background service. [Paperclip quickstart](https://github.com/paperclipai/paperclip/blob/4622965a258e1bbd556948d3b8a96088f0e07e19/docs/start/quickstart.md)
