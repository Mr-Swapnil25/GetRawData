# Claru AI feature investigation

Public evidence reviewed 25 November 2026. **Verified** means an official source documents the behavior. **Inferred** identifies a conclusion drawn from public behavior. **Unknown** marks an evidence gap. This is a reconstruction of the public journey with descriptive screen names.

## REA and scope

I used the [REA repository](https://github.com/morluto/rea) as the primary toolkit reference and applied its evidence-first approach: identify the target, tie behavior to a source, and distinguish export artifacts from internal implementation. The listings identify Android as `ai.claru.app` and iOS by App Store ID `6771087735`. The workspace contained no supplied Claru APK, IPA, test account or capture bundle. Android Debug Bridge was unavailable on PATH. I inspected official listings, release notes, policies and dataset documentation. No REA binary analysis or live screen traversal was performed. The complete live screen inventory remains unverified.

## Screen-level journey

| Surface | Verified behavior | Unknown |
|---|---|---|
| Account creation / profile | Free account and country for matching. Contributor eligibility can depend on location, age, availability and equipment. [Android][gp] [Contributors][people] | Exact form order and verification timing. |
| Sign-in / recovery | iOS documents Apple and Google sign-in and team leads setting member passwords. Android documents in-app password reset. [iOS][ios] [Android][gp] | Identity provider, session handling and team permissions. |
| Home / projects | Open projects, country availability, rates and balance. Listings describe alerts for project openings; iOS adds Home notifications. [Android][gp] [iOS][ios] | Ranking, private assignment logic and exact navigation. |
| Project detail | Task, setup, format, acceptance criteria and compensation are presented before opt-in. Requirements vary by project. [Contributors][people] | JSON/config delivery, rule vocabulary and localization. |
| Qualification | Short sample clip. iOS exposes the project minimum before qualification and documents a historic UI/review duration mismatch. [iOS][ios] | Grading, sample count, SLA, retry limits and precise status screen. |
| Activity picker | iOS documents activity search and preservation of category when re-recording a rejected clip. [iOS][ios] | Taxonomy source and whether selection is mandatory. |
| Setup / permission | Android describes sideways head mounting, camera and motion capability checks and approximate location at clip start. Release notes describe spoken mount/aim instructions, countdown and a skip option. [Android][gp] | Permission order, lens selection and location precision threshold. |
| Recording | Explicit user-initiated capture, simultaneous motion and video, documented landscape layouts and visible minimum clip length. iOS has documented low-FPS warnings. [Android][gp] [iOS][ios] | Controls, pause, bitrate, defaults, stabilization, audio policy and how validation runs. |
| Preview / retake | Android advertises preview and opt-out by deleting the clip. iOS documents rejected-clip retakes. [Android][gp] [iOS][ios] | Local storage, retention, recovery, trimming and sensor diagnostics. |
| Upload / tracking | Android documents Wi-Fi-only upload and long-clip reliability fixes. iOS documents background upload during screen lock/app switch and improved weak-network handling. App-visible milestones include review, approval and payment. [Android][gp] [iOS][ios] | Byte resume, retry algorithm, force-quit recovery and backend protocol. |
| Review / rejection | Claru reviews against the project brief; iOS documents rejected clips and retake. [Contributors][people] [iOS][ios] | Reviewer UI, automation, reason codes and appeals. |
| Earnings / payout | Balance, project earnings, Android payment history and bank payout through a partner. Accepted work follows project terms. [Android][gp] [Contributors][people] | Partner, thresholds, fees, schedule and reconciliation. |
| Account / support | Android notes stats, referrals/rewards and signup inbox. Policy describes profile, identity, content, metadata and payment data. [Android][gp] [Privacy][privacy] | Exact screens and identity workflow. |

## Recording evidence by layer

- Reka reports native 4K in a portion of RekaDaily-10k and IMU sampling up to 200 Hz. Claru describes 1080p/30 for its separate lab dataset. App-wide format defaults and tolerances are unknown. [Reka announcement][reka] [Lab dataset][lab]
- Selected RekaDaily-10k projects release video and JSON metadata with separate IMU and frame-timing CSV files. Documented streams include raw accelerometer, gyro and magnetometer, derived motion and attitude. The export describes one monotonic clock per session, frame geometry and calibration provenance. Raw release media is described as untrimmed and stripped of sensitive container metadata. [Raw dataset card][raw]
- **Inferred.** Collection or downstream processing associates activity labels, video and motion by session. Packaging stage, on-device compression and exact synchronization implementation remain unknown.

## What would resolve the gaps

On an authorized device, log the build, platform, region and project, then walk the normal flows with a consenting self-recording. Document controls, actual format, interruption and transfer behavior, and compare timestamps with a legitimately supplied export. If an authorized build artifact becomes available, use the matching REA workflow to identify framework and capture-library evidence for that specific build.

[gp]: https://play.google.com/store/apps/details?id=ai.claru.app&hl=en_GB
[ios]: https://apps.apple.com/st/app/claru-ai/id6771087735
[people]: https://claru.ai/for-annotators
[privacy]: https://claru.ai/privacy
[raw]: https://huggingface.co/datasets/RekaAI/RekaDaily-10k-raw/blob/main/README.md
[reka]: https://reka.ai/news/rekadaily-10k-egocentric-household-manipulation-data
[lab]: https://claru.ai/datasets/egocentric-lab
