# Claru AI evidence and GetRawData architecture

## Observed

| Layer | Verified | Inferred or unknown |
|---|---|---|
| Client | iPhone and Android listings describe account, capture, preview, transfer and earnings. iOS documents background transfer during lock or app switch. [App Store][ios] [Google Play][gp] | UI framework, capture libraries and local persistence are unknown. |
| Data | Reka's raw dataset documents synchronized motion and sampled frame timing for selected projects, plus calibration and metadata. [Dataset card][raw] | It is reasonable to infer a shared session identity. Packaging stage, hardware configuration and clock conversion are unknown. |
| Service | Matching, review and payout are documented product functions. [Contributor guide][people] | Remote coordination is implied. Private endpoints, frontend stack, server boundaries, database, hosting and providers are unknown. |

## Proposed control plane

Use native mobile capture and a modular backend with a separate media worker. A client uploads JSON through an authenticated console. The API validates its schema and policy constraints, compiles one task per template and creates immutable revisions. An operator approves publication. Match country, project eligibility and available device profiles. Present terms and create an assignment with pinned task revision, consent and rate. Qualification uses the same capture pipeline with a separate attempt type. Reserve available production quota transactionally so concurrent contributors cannot oversubscribe.

Use PostgreSQL for organizations, memberships, projects, revisions, assignments, qualifications, recordings, assets, transfer sessions, submissions, reviews, accruals, payouts and audit events. Keep specs and validation details in JSONB. Use private object storage for media and sidecars. API operations cover import/publish, offer/accept, qualification, upload initialization/signing/reconciliation/completion, submission finalize/status, review, payout reconciliation and export. These are GetRawData operations. Authorize each request against tenant, role and ownership. A repeated idempotency key with the same payload returns the prior result. A changed payload produces a conflict.

## Proposed capture and local persistence

- Preflight permission, lens, camera format, encoder, motion sensors, space and thermal state. Select only the requested capture profile or a fallback explicitly listed in the revision. Display framing guide, duration and stop control. Capture foreground-only, and stop on suspension, camera loss or irrecoverable clock discontinuity.
- Encode once in hardware to H.264/MP4. Preserve original timing and measured settings. Generate review proxies after ingest with a separate derivative ID and timeline. Keep audio and location off in v1.
- Write into app-private storage excluded from backups. Journal capture and transfer in SQLite. Finalize assets with per-file atomic renames and publish the manifest last. Reconcile journal and disk on startup. Recover a fully finalized valid draft. Mark partial captures interrupted and offer retake. Delete only with user intent or a disclosed retention policy, and retain queued assets until server acknowledgement.
- Validate local media structure, decode, duration, display orientation, achieved FPS, frame gaps, sensor rates and cross-stream coverage. Check the declared measurement uncertainty. Physical mount, task compliance and consent-sensitive footage require human review or an explicit supplementary check.

## Clock and coordinate contract

On Android inspect Camera2 timestamp source. A REALTIME capture clock can be compared with elapsed-realtime-based SensorEvent times. An UNKNOWN source is ineligible for strict sync unless bounded by repeatable calibration. Track camera frames through encoder and muxer, verifying saved media PTS correspondence. On iOS capture sample-buffer PTS and use AVFoundation session/port clock conversion as the starting point for relating capture time to Core Motion. Verify the mapping against the writer output and on-device motion events. Use acquisition timestamps and preserve their provenance. Callback arrival time, wall time and nominal frame index are unsuitable as authoritative alignment. [Android camera clocks][and] [Android motion timestamps][sensor] [Apple capture clock][apple]

Separate capture time from encoded PTS. Join actual retained video frames in presentation order and verify frame count against the container. Record time mapping, drift and uncertainty on a monotonic session axis. Validate with repeatable motion visible to the camera and detectable in IMU across clip lengths, devices and temperatures. Store display rotation and device-axis convention separately. Calibrated intrinsics/extrinsics are outside MVP. A landscape transform cannot establish the physical camera mount.

## Proposed transfer, QC and payment

- Store immutable asset identity, multipart upload ID, part numbers and receipts in the durable queue. Upload to private storage through short-lived, scoped URLs. Reconcile completed parts with server/storage after restart or lost response. Retry timeouts, throttling and transient server failures with bounded jitter and retry hints. Renew expired URLs with fresh authorization; wait for user action for permanent policy or access errors. Allow Wi-Fi-only mode. Clean up abandoned multipart uploads and staging files. [S3 multipart][s3]
- Complete transfers through the API. Verify asset sizes and SHA-256 over full bytes before queueing review. Uniquely associate a recording with its submission; persist finalization and outbox atomically. Re-run file and timing validation against the pinned spec. Send a valid bundle to human review, technical rejection to a retake with reason, and infrastructure errors to server retry.
- Make approval, accrual and outbox update transactional. Use a unique accrual per approved submission. Keep payout status independent. Reconcile provider-confirmed settlement and deduplicate provider events. Export the approved bundle only after privacy clearance. Strip unnecessary absolute timing, location, device identifiers and container metadata from downstream exports while preserving relative clock joins.

[ios]: https://apps.apple.com/st/app/claru-ai/id6771087735
[gp]: https://play.google.com/store/apps/details?id=ai.claru.app&hl=en_GB
[raw]: https://huggingface.co/datasets/RekaAI/RekaDaily-10k-raw/blob/main/README.md
[people]: https://claru.ai/for-annotators
[and]: https://developer.android.com/reference/android/hardware/camera2/CameraMetadata#SENSOR_INFO_TIMESTAMP_SOURCE_REALTIME
[sensor]: https://developer.android.com/reference/android/hardware/SensorEvent#timestamp
[apple]: https://developer.apple.com/documentation/avfoundation/avcapturesession/synchronizationclock
[s3]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html
