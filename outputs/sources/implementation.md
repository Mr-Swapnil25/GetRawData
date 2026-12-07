# GetRawData implementation roadmap

**Proposed for approval.** Start with one invited Android project on a certified device list. Validate simultaneous capture and clock accuracy before opening enrollment or adding iOS. An independent native interface should follow GetRawData’s own workflow and visual design.

## Stack and dependencies

| Layer | Recommendation |
|---|---|
| Android | Kotlin, Jetpack Compose, Camera2, MediaCodec and MediaMuxer for deterministic capture plumbing, SensorManager for IMU, Room for durable queue and assignment cache, Media3 for preview. Use WorkManager for bounded resumable chunks. Evaluate user-initiated transfer jobs for longer transfers on supported Android versions. [Camera clock](https://developer.android.com/reference/android/hardware/camera2/CameraMetadata#SENSOR_INFO_TIMESTAMP_SOURCE_REALTIME) [Android transfer jobs](https://developer.android.com/develop/background-work/background-tasks/uidt) |
| iOS follow-on | Swift, SwiftUI, AVFoundation, Core Motion, AVPlayer and SQLite. Use file-backed background URLSession tasks with a durable part mapping. Account for OS scheduling, force-quit and temporary disk use in the UX. [Apple capture clock](https://developer.apple.com/documentation/avfoundation/avcapturesession/synchronizationclock) [Apple background upload tasks](https://developer.apple.com/documentation/foundation/urlsessionuploadtask) |
| Service | TypeScript with Fastify, OpenAPI, Ajv configured for Draft 2020-12, PostgreSQL and managed OIDC with PKCE. Use a transactional outbox into a managed queue. Split worker runtime from request handling. |
| Storage / validation | Private S3, AWS SDK, multipart upload and signed part URLs. Use FFprobe and bounded FFmpeg workers to validate media and create review proxies. Use restricted CPU, memory and storage limits for untrusted artifacts. [S3 multipart](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html) |
| Operations | React console for spec import, task preview, assignment, review and export. Begin with audited manual payout reconciliation. Pick a payout provider once pilot country and terms are agreed. |

## Roadmap and exit criteria

1. **Approve the contract and pilot.** Agree one project, a supported device matrix, capture tolerances, enrollment, consent, review rules and export fields. Draft migration and rollback rules for specs. Freeze shared client and server fixtures with invalid examples and rules at boundary values.
2. **Prove capture and synchronization.** On a small Android matrix, run repeated reference motion tests at minimum and maximum duration. Confirm encoded PTS-to-capture correspondence, stable orientation, drift/error bound and accelerometer/gyro rates. Start with the example 1080p/30 profile, 100 Hz sensor target and 10 ms maximum estimated error only where measurements support it. Reject unsupported combinations in preflight. Test permission changes, thermal throttling, storage exhaustion and background interruption.
3. **Build the contributor vertical slice.** Implement import/publish, cached brief, profile, qualification, recording, preview, local validation and durable upload. Exercise long clips over weak networks, network changes, simultaneous retries, app death, reboot, expired URLs and duplicate finalization. Verify hashes and one logical submission per recording.
4. **Close review and payments.** Ship reasoned decisions, retakes, accrual, reconciliation, retention and privacy-cleared exports. Demonstrate deterministic technical checks and single-credit behavior under concurrent review and repeated events. Reconcile paid status to provider or audited manual settlement evidence.
5. **Run the pilot and decide expansion.** Track preflight blocks, interruption rates, sync error, transfer success/time, rejection causes, reviewer latency, storage cost and payout reconciliation. Add a supported device only after its test suite passes. Add iOS after measuring Android exceptions and reproducing clock and upload acceptance tests there.

## Engineering choices to approve

- Android-first native pilot, followed by native iOS. Single rear RGB camera, one initial landscape format and explicit authorized profiles.
- Original compressed video plus frame and IMU sidecars. At 8 Mbps, video is about 60 MB per minute before overhead. Reserve capacity for staging and retries and measure realistic network completion.
- Configurable rules, immutable assignments and dual validation. One project with human approval and manual payout reconciliation. Automated payouts, derived pose/depth, audio/location, calibration and multi-camera are later decisions.

