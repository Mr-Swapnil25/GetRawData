# GetRawData mobile project memory

## Current handoff · 5 December 2026

The founder approved **A, B, C and D**. The app source, locked dependencies, bundled visual assets, example specifications, regression tests and production web build are in [mobile](mobile/README.md). The November planning notes below are historical. The approval register records the current scope.

Implemented local onboarding and consent, project import and revision pinning, strict-profile blocking, practice camera capture, qualification, playback, IndexedDB drafts, retake/delete and offline shell caching. Paperclip assigned implementation and QA under GET-8 through GET-11. The board and its machine-local state are separate from the deliverable.

Type checking and five importer regression groups passed. Desktop Chrome verified onboarding, import conflicts, eligibility and strict capture gates, offline reopening of accepted revisions, and mobile layouts at 360, 390 and 430 px. Chrome reported zero installability errors. The camera end-to-end test file is included; its successful completion has not been confirmed. Start there, then verify permission, capture, interruptions, playback, storage and installation on real Android Chrome and iPhone Safari. Record observed results in testing.md. E–H remain unapproved.

## 25 November 2026 · Founder review

The requested product is a smartphone-first, installable contributor PWA under the GetRawData identity. The current milestone ends with a feature decision. No application scaffold, dependency installation for the mobile app, feature implementation, production backend or deployment has taken place.

The six supplied files are preserved in [sources](sources/). Treat [design.md](sources/design.md) as the visual authority. The five technical documents preserve a previous native-first proposal and its evidence labels. The pasted development request sets the current PWA-first scope.

| Research evidence | What it means for this phase |
|---|---|
| The store listings and contributor materials cited in the research describe project selection, qualification, capture, preview, review and payment. | Use the contributor journey to organize screens. Claru's exact UI and implementation remain unknown. |
| Some released datasets include video, motion, frame timestamps and calibration metadata. | Shared session identity is an inference. The release does not establish how a phone captured or packaged those files. |
| The supplied v1 task and manifest are GetRawData proposals with required sensor and frame evidence. | Import and diagnose v1. Ask for a distinct video-only practice contract before enabling browser capture. |
| The design reference records website tokens and proposes a smaller mobile scale. | Keep the wordmark, fonts, paper, linework and technical labels. Use the proposed mobile scale and thumb targets in task-specific screens. |

[Paperclip source revision](https://github.com/paperclipai/paperclip/tree/4622965a258e1bbd556948d3b8a96088f0e07e19) was inspected for quickstart, organization, issue checkout/delegation, board approval, budgets and process/Codex adapters. Its embedded database belongs to the local development control plane. A budget of zero disables the monetary limit, so the planning configuration uses local processes with no model-provider calls. [Budget reference](https://github.com/paperclipai/paperclip/blob/4622965a258e1bbd556948d3b8a96088f0e07e19/docs/guides/board-operator/costs-and-budgets.md)

[Ponytail source revision](https://github.com/DietrichGebert/ponytail/tree/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10) supplies the workspace-root AGENTS.md and project-local core and review skills, with the upstream license. Its platform-first practice led to the proposal for a browser camera adapter, direct IndexedDB use and a single standards validator. Future code review follows callers across import, capture, persistence and recovery. [Upstream installation guide](https://github.com/DietrichGebert/ponytail/blob/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10/INSTALL.md)

The decision requested in [approvals.md](approvals.md) is A–D first, explicitly including the practice contract, mobile navigation, design and dependency set. E–G are optional demo features. H is proposed for a later phase. Record the founder's selected features and exceptions before starting any work on the application.

[Agent responsibilities](agents.md) · [Test evidence and device matrix](testing.md)

Paperclip 2026.1117.0 passed health verification on localhost. Research issues GET-2 through GET-7 are done. The plan on GET-1 matches the local approval register. The founder approval is pending, hiring requires board approval, and the board recorded zero cents of spend. Six Codex CLI roles are configured and paused. Only the research process adapters were exercised through Paperclip. Two in-session Codex reviewers supplied additional capture and design findings. [Local founder issue](http://127.0.0.1:3100/GET/issues/GET-1)
