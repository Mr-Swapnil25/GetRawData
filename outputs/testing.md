# GetRawData verification record

## Implementation handoff · 5 December 2026

Desktop Chrome 158 tested the production export at 360, 390 and 430 CSS px. Browser checks covered keyboard navigation, focus, reduced motion, project search and strict eligibility. The service worker activated, both manifest icons decoded, and Chrome reported zero installability errors. At 390 px the onboarding, import diagnostics, revision conflicts, region/qualification/consent gates and offline reopening checks passed. The import suite reported five passing groups and TypeScript passed. No physical Android or iOS pass has been recorded. Successful execution of the camera end-to-end test remains unconfirmed. The earlier table below is the original test plan.

25 November 2026 · Before feature approval

## Checks performed

- Read the six supplied documents and compared every project source copy to its original, including the full design reference. All six contents matched after normalizing line endings.
- Compared the installed Ponytail project instructions, main skill and review skill with the inspected Git checkout. All three contents matched after normalizing line endings.
- Calculated flat-color sRGB contrast against paper from the supplied design tokens. Ink measured 8.51:1, graphite 9.54:1 and redline 5.05:1. This check covered solid swatches only.
- Inspected the task example as research. Its single strict profile includes H.264/MP4, 1920×1080 landscape, a 30 FPS target, per-frame gap limits, two motion streams and a maximum estimated alignment error. No app validator or media pipeline has run.
- Paperclip's official quickstart passed 12 local setup checks. Verified the loopback API, the six reporting roles, six completed research issues with agent comments and a pending founder approval. Initial workers searched only for unstarted issues; Paperclip had already moved them into progress. After correcting the lookup, six issue-scoped retries completed and their findings were read back. These are orchestration checks.

## Acceptance tests after approval

Record device, OS, browser/version, installed or tab mode, build, task revision, observations and result for each run. All rows below are **untested**.

| Where | Exercise | Evidence required to pass |
|---|---|---|
| Browser layout at 360, 390 and 430 CSS px | Navigate and return, open keyboard, enlarge text, rotate, use reduced motion and keyboard focus | First task visible, controls reachable, no clipped labels, appropriate safe areas, clear focus and announced errors. Check contrast over actual grain and camera controls over both bright and dark video. |
| Local importer | Import two different valid practice templates, invalid JSON, unknown fields/version, duplicate IDs, flipped duration/FPS bounds, oversize file, conflicting revision and valid strict v1 | Field-path diagnostics; previous revision survives a failed import; accepted draft pins its revision; unsupported strict task cannot start either qualification or production capture. |
| Physical Android Chrome and iPhone Safari, on HTTPS | Grant, deny, revoke and retry permission; verify rear view and foreground-only video; show requested vs reported settings; record, stop, play and retake | Record actual handset/browser and resulting media type and playable dimensions. Confirm the visual action is from the real camera, the clip plays and the camera is released. Check that audio and location were never requested. |
| Same phones, in tab and installed mode | Rotate, cover/interfere with camera, switch apps, lock, return, reach max duration, test min boundary, run long clips and simulate quota failure | Usable saved clip or an explicit interruption with retake. No invented rates, no submitted partials, no success on failed persistence. Record the longest tested duration per device. |
| Local drafts and offline | Load an accepted practice task, disconnect, relaunch, record, replay, delete, close mid-save and reopen after service-worker update | Only cached valid assignments are eligible offline. Persistent bytes match the selected draft, old drafts reopen, interrupted items stay labelled. No recording in the shell cache. |
| Physical installation | Android install flow and iOS Add to Home Screen, standalone launch, app icon, deep link and offline reopening after priming | Launches supported standalone experience, explains install route, preserves navigation/drafts and handles missing cached content. |
| Optional demo features | Loss/restoration of connectivity, unknown connection type, queue cancellation/retry, rejected/accepted fixtures, payout history and qualification | Inspect network traffic for zero media transfers; every remote state and financial example visibly marked Demo. A rejected retake links to its prior attempt and preserves its activity. |
| QA review | Screen reader, 200% text enlargement, reduced motion, storage/permission error announcements, console and performance trace on target handsets | Record concrete failures, layout widths, capture startup time, UI responsiveness, memory observations and console errors. No compatibility certification from desktop emulation. |

MediaRecorder type support must be probed and actual recording tried. Track-reported FPS, timer duration and screen orientation cannot certify encoded frame timing, physical mount or camera–IMU synchronization. Motion permission and delivered events vary. Storage estimates and persistence requests do not guarantee available space. Qualification grading, upload receipts, human review and settlement need authoritative services. [Media capture](https://www.w3.org/TR/mediacapture-streams/) · [Media recording](https://www.w3.org/TR/mediastream-recording/) · [Motion events](https://www.w3.org/TR/orientation-event/) · [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
