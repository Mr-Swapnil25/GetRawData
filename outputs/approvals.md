# GetRawData founder decisions

The founder explicitly approved groups A, B, C and D, including their proposed mobile implementation. E–H remain outside the authorized build.

## Recommended first release

A contributor opens a project brief, accepts the local practice terms, checks the device, records with the rear camera, plays the clip and reopens the saved draft offline. A strict task can be imported and inspected even when recording it is disabled.

| ID and feature group | Proposed implementation | Functional or simulated | Priority | Technical limit | Decision |
|---|---|---|---|---|---|
| A · Mobile shell and onboarding | Installable app, labelled tabs, local country/profile, versioned consent, device eligibility, mount instructions, help and privacy controls | Functional on device | First | Local profile and consent apply to this browser installation | Approved |
| B · Projects and task import | Home, eligibility, project brief, rate, acceptance criteria, local JSON import, searchable activities, revision-pinned task acceptance, qualification rules and field-level errors | Functional local catalogue with identified practice fixtures | First | Server matching, publication and quota reservation need a backend | Approved |
| C · Qualification and capture | Capability checks, rear-camera preview, optional spoken setup with skip, framing, countdown, timer, min/max, orientation, requested/reported settings, explicit stop and interruption handling | Functional on compatible devices | First | Strict v1 disabled; separate video-only practice contract approved | Approved |
| D · Recordings and offline recovery | Playback, retake, delete, local metadata, draft list, quota warnings, interrupted-draft recovery, cached shell and accepted tasks | Functional on device | First | Storage can be evicted; clip length must be established on hardware | Approved |
| E · Accounts and project updates | Demo registration, login, recovery and third-party sign-in choices, project-opening inbox, waitlist and demo dashboard | Labelled simulation | Second | No credentials collected or emails, push notifications or identity checks sent | Pending |
| F · Transfers and review | Persistent local queue selection, network hint, Wi-Fi preference, demo progress, retry, cancel, submission history, reasoned rejection and linked retake with activity retained | Functional local controls; simulated transfer, processing and review | Second | Connection type may be unknown; evidence of delivery, remote resume and background transfer require a service | Pending |
| G · Earnings and contributor account | Example balance, project earnings, statistics, payment history and payout stages, plus referrals/rewards and team password administration as later candidates | Labelled fixtures for financial history; demo account screens | Second for earnings, later for referrals/team tools | Qualification earns nothing; approved work and settlement are separate events | Pending |
| H · Operations and strict acquisition | Client publishing, enrollment/quota, reviewer rubric/decision audit, tenant access, multipart integrity, privacy-cleared export, ledger and payout reconciliation; certified camera/IMU pipeline | Future production work | Defer | Requires separate service, privacy and/or native device work | Pending |

### Capture contract decision within C

Keep the supplied v1 import and its ordered profiles intact. A well-formed v1 task that requires a 100 Hz IMU target, bounded frame gaps and at most 10 ms alignment error should show **Valid task · Device cannot verify timing**. A syntactically or semantically invalid file gets its own diagnostics. Neither condition permits a production recording.

The importer should accept multiple templates per file, validate against trusted schemas and report the task key and field path. Check unique task/profile IDs, bounded input size, known rules, supported versions, ordered duration/FPS bounds and nonnegative safe-integer compensation in minor units. Reject conflicting content under the same spec ID and revision. Retain previously accepted revisions for existing drafts. Qualification inherits the selected profile and uses its own duration range.

Approve a separately versioned, explicitly video-only **practice** contract to exercise the camera. It can declare allowed MIME types and dimensions, rear-facing preference, orientation, minimum/maximum duration and an optional qualification duration. Allow a fallback only if the imported task lists it. Save the task ID, revision, consent version, purpose and observed recording information with each draft. Keep device-reported track settings, elapsed time, playable-file observations and unavailable measurements distinct. A practice take never qualifies against v1, earns money or generates sensor/frame sidecars.

For preflight, request permission on a tap over HTTPS or localhost. Probe allowed recorder formats, then try constructing the recorder. Read available camera settings after selection. If the browser exposes only “environment,” the exact rear-wide lens remains unverified. Foreground capture can stop on camera loss, page hiding, recorder error or write failure. A small local journal can mark unfinished work on the next launch. Thermal state, encoder details and remaining space may be unavailable. Cap supported practice durations at values exercised on target devices. [Media Capture and Streams](https://www.w3.org/TR/mediacapture-streams/) · [MediaStream Recording](https://www.w3.org/TR/mediastream-recording/) · [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

### Mobile navigation and identity

Home resumes an accepted task or saved draft. Projects lists available briefs. During landscape recording, put the labelled Stop control and timer on solid deep teal outside the central framing area. The camera and design reviews also require a final data event, successful local commit and a playable result before showing **Saved**. Preserve an interrupted or unreadable take as such and offer retake. Strict v1 qualification inherits the same sensor and clock gate as strict production.

Home → Projects → Project brief → Accept → Qualification or activity → Camera → Preview → Recordings. Bottom tabs are Home, Projects, Recordings and Account. Hide tabs during capture, give Stop a persistent accessible target and restore the project and activity on return. Place the demo review queue under Recordings and demo earnings under Account when approved.

Use the GetRawData symbol, paper `#F4EFE4`, ink `#0F4C4A`, graphite `#3A3D3F` and redline `#A8482C`. Apply 4% grain to reading surfaces and keep the live preview unobstructed. Instrument Serif 36/40 titles, Instrument Sans 17/27 body and IBM Plex Mono 13/18 measurements follow the mobile scale. Use 20 px gutters plus safe areas, 48 px touch targets, 7 px button radii, square cards, 1 px rules and reduced-motion support. Landscape is task-specific.

### Dependency decision

Propose TypeScript, React and React DOM, Expo, React Native, React Native Web, Expo Router and its compatible platform peers for shared navigation and UI. Ajv's Draft 2020-12 entry point handles imported task shapes. Use a trusted, bundled schema, then apply semantic checks. The recorder needs one web-specific adapter using MediaDevices, MediaRecorder and inline HTML video. IndexedDB holds local data. A manifest, installation icons and a versioned service worker cache the exported app shell. The cache must update without stranding existing drafts. Keep recordings out of the shell cache. Use typed local task, draft and demo submission services. Native implementations can later consume the shared task model. Approval covers this dependency set and compatible framework peers. Additional packages need a new decision. [Expo PWA guide](https://docs.expo.dev/guides/progressive-web-apps/) · [Ajv schema versions](https://ajv.js.org/json-schema.html#json-schema-versions)

### Research inventory and boundaries

- The supplied public research documents account and country matching, project alerts and rates, qualification clips, searchable activities, mount/aim guidance, countdown, preview, deletion, Wi-Fi preference, status tracking, rejection, retakes and payment history. Platform-specific release notes also describe Apple/Google sign-in, team-managed passwords, low-FPS warnings, location at clip start, background transfer on iOS, a signup inbox and referrals. The PWA keeps microphone and location disabled. It does not prompt for them during camera setup. [Android listing](https://play.google.com/store/apps/details?id=ai.claru.app) · [iOS release history](https://apps.apple.com/st/app/claru-ai/id6771087735)
- The dataset describes timed video and motion artifacts for selected projects. A shared session association is inferred. Screen order, private APIs, client framework, assignment logic, sampling provenance on the phone, review algorithm and payout provider remain unknown. The navigation, schemas, adapters and practice flow above are GetRawData proposals. [Reka dataset documentation](https://huggingface.co/datasets/RekaAI/RekaDaily-10k-raw/blob/main/README.md)
- Preserve additional strict-contract requirements in the future backlog: original compressed media, per-frame PTS correspondence, stream units/axes and calibration, checksums, local and server validation, immutable consent/rates, idempotent finalization and one accrual per approved production submission. Operator publication and privacy-cleared export stay in H. Other research candidates include identity checks, derived motion/attitude, calibrated geometry and additional sensors or cameras.

### Decision record

Approved groups: A–D. The founder has not authorized groups E–H.
