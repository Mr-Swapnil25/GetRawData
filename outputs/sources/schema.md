# GetRawData v1 JSON contracts

All contracts are **proposed**. Use [JSON Schema Draft 2020-12](https://json-schema.org/draft/2020-12) for shape and type checks, with a second semantic validation pass for cross-field and media rules. Examples are instances of the proposed contracts. Reka’s export provides a public precedent for separate media, motion and per-frame data. [Reka raw export](https://huggingface.co/datasets/RekaAI/RekaDaily-10k-raw/blob/main/README.md)

## Client task import

```json
{
  "schemaVersion": 1,
  "clientSpecId": "household-pilot",
  "revision": 1,
  "tasks": [{
    "key": "fold-towel",
    "title": "Fold a towel",
    "instructions": ["Mount the phone sideways.", "Keep both hands and the towel in view."],
    "countries": ["IN"],
    "targetApprovedCount": 100,
    "qualification": {"required": true, "minDurationMs": 10000, "maxDurationMs": 20000},
    "duration": {"minMs": 30000, "maxMs": 120000},
    "profiles": [{
      "id": "landscape-1080p",
      "lens": "rear_wide",
      "displayWidth": 1920,
      "displayHeight": 1080,
      "orientation": "landscape",
      "codec": "h264",
      "container": "mp4",
      "audio": false,
      "fpsTarget": 30,
      "fpsMin": 28,
      "fpsMax": 32,
      "maxFrameGapMs": 100,
      "targetBitrateBps": 8000000
    }],
    "imu": {
      "streams": ["accelerometer", "gyroscope"],
      "targetHz": 100,
      "minHzPerStream": 80,
      "maxGapMs": 50,
      "maxSyncErrorMs": 10
    },
    "consentVersion": "household-v1",
    "reviewRubric": ["hands_visible", "task_complete", "privacy_clear"],
    "compensation": {"currency": "INR", "minorUnits": 10000, "basis": "approved_production_recording"}
  }]
}
```

- Require all shown fields in v1. Accept only known keys and enum values. Bound file size, array sizes and UTF-8 string lengths. IDs are nonempty case-sensitive strings. Revision and quota are positive integers. Countries and currencies are uppercase ISO codes. Instructions are display text. Rubric entries are registered rule IDs.
- Require distinct task keys per spec, unique profile IDs per task and unique stream IDs. Profile array order is priority. Check positive dimensions and landscape geometry, inclusive duration bounds, FPS minimum ≤ target ≤ maximum, sensor minimum ≤ target, positive finite bitrate and tolerances, and safe integer minor units. v1 supports H.264, MP4, rear wide, landscape and audio off. A later schema can add capabilities explicitly.
- Interpret duration in milliseconds. Qualification overrides duration and reuses the same capture/IMU rules. Qualification attempts never accrue the production rate. Server assigns project, task revision and assignment IDs. Import is idempotent by tenant, client spec ID and revision, with conflict detection by content hash. Persist the normalized revision and compiler version.

## Mobile recording manifest

```json
{
  "schemaVersion": 1,
  "recordingId": "rec_123",
  "assignmentId": "asn_123",
  "taskRevisionId": "trev_123",
  "purpose": "production",
  "consentVersion": "household-v1",
  "profileId": "landscape-1080p",
  "device": {"platform": "android", "model": "pilot-device-a", "appBuild": "100"},
  "video": {
    "encodedWidth": 1920,
    "encodedHeight": 1080,
    "displayRotationDeg": 0,
    "codec": "h264",
    "durationMs": 40000,
    "frameCount": 1200,
    "measuredFps": 30
  },
  "clock": {
    "reference": "first_retained_video_frame",
    "captureSource": "android_camera_realtime",
    "method": "shared_clock",
    "estimatedMaxErrorNs": "6000000",
    "calibrationProfileId": "pilot-a-build100"
  },
  "assets": [
    {"role": "video", "name": "video.mp4", "bytes": 40000000, "sha256": "0000000000000000000000000000000000000000000000000000000000000000"},
    {"role": "video_frames", "name": "frames.csv", "bytes": 24000, "sha256": "1111111111111111111111111111111111111111111111111111111111111111"},
    {"role": "accelerometer", "name": "accel.csv", "bytes": 140000, "sha256": "2222222222222222222222222222222222222222222222222222222222222222"},
    {"role": "gyroscope", "name": "gyro.csv", "bytes": 140000, "sha256": "3333333333333333333333333333333333333333333333333333333333333333"}
  ]
}
```

The checksums above are illustrative. Require each role exactly once, expected names and positive byte counts, with lowercase 64-hex digests computed over exact bytes. A manifest is immutable after queueing. Purpose is `qualification` or `production`, and must match the assignment capability. Rotation allows 0, 90, 180 or 270 degrees clockwise from encoded pixels to display; verify against the MP4. Record measured video properties and validate them from the file. Derived rates and durations are numbers bounded by the pinned profile. Frame count is a positive integer.

- `frames.csv` header is `frame_index,media_pts_ns,session_ns,source_timestamp_ns`. Index in presentation order starts from zero. Preserve MP4 PTS and the original camera/sample time used for alignment. Make the first retained frame session time zero. Every retained frame has one row.
- `accel.csv` and `gyro.csv` header is `session_ns,source_timestamp_ns,x,y,z`. Preserve separate monotonic tracks and finite samples. Use device-fixed axes with x right, y toward top, z out from the display in natural device orientation. Normalize raw acceleration including gravity to m/s² and angular velocity to rad/s. Time before the first retained frame may be negative. Keep sensor timestamps and achieved cadence.
- Time values in JSON use signed decimal strings for nanoseconds, including optional provenance values. CSV timestamps are decimal integer text. `shared_clock` maps trusted camera and IMU timestamps by origin subtraction. For an `affine_calibrated` method include an origin and offset per source, a finite positive slope, source clock IDs, and uncertainty/validation provenance. Compute relative session time from the declared mapping. Preserve discontinuity flags in validation output and fail strict v1 capture on a discontinuity.
- Define measured frame and sensor rates using retained sample counts and elapsed acquisition intervals. Check gap thresholds on successive timestamps and sensor coverage across the video span, allowing at most the configured sensor gap at either boundary. Independently verify that frame PTS match the muxed video. Reject missing channels, mismatched counts, hashes, clock confidence or metadata. Keep local validation results separate from server decisions.

## Server submission projection

```json
{
  "schemaVersion": 1,
  "submissionId": "sub_123",
  "recordingId": "rec_123",
  "taskRevisionId": "trev_123",
  "purpose": "production",
  "state": "accepted",
  "technicalValidation": "passed",
  "submittedAt": "2026-11-25T08:40:00Z",
  "review": {"reasonCodes": [], "decidedAt": "2026-11-25T09:15:00Z"},
  "earnings": {"currency": "INR", "minorUnits": 10000, "payoutState": "accrued"}
}
```

Server creates this projection only after asset verification and finalization. Require RFC 3339 UTC timestamps. States are `submitted`, `validating`, `in_review`, `accepted` and `rejected`. Technical validation has `pending`, `passed` and `failed`. Review is null before a decision. Rejections include stable, contributor-readable reason codes. Earnings is null until an eligible acceptance; payout state is `accrued`, `scheduled`, `paid` or `failed`. Server derives the rate from the assignment. Ownership and artifact associations are authoritative in the service. Retakes use a new recording and submission linked to the previous submission server-side.

