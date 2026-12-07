# Contributor journey and data pipeline

## Claru public journey

This diagram reconstructs the publicly documented sequence. Store listings describe some behavior by platform and version. Exact transitions, waitlist UI and live screens remain unverified. [Android listing](https://play.google.com/store/apps/details?id=ai.claru.app) [iOS release history](https://apps.apple.com/st/app/claru-ai/id6771087735) [Contributor guide](https://claru.ai/for-annotators)

```mermaid
flowchart TD
  A[Create account and set country] --> B{Open project available?}
  B -->|No| C[Wait for opening notification]
  B -->|Yes| D[Browse brief, criteria and rate]
  D --> E[Record qualification sample]
  E --> F[Qualified contributor chooses activity]
  F --> G[Mount, aim and record]
  G --> H[Preview]
  H -->|Delete| F
  H -->|Submit| I[Upload and track review]
  I -->|Rejected| F
  I -->|Approved| J[Earnings and payout]
```

## GetRawData proposed journeys

- **Client/operator.** Import JSON → see validation diagnostics and generated task preview → approve and publish a revision → monitor quotas and qualification → review accepted artifacts and export privacy-cleared bundles.
- **Contributor.** Sign in → fill region/profile → browse eligible briefs → accept terms → pass a qualification sample if required → run device preflight → capture → preview → retake or queue → track processing/review → see reason or accrued earnings → see settlement.
- **Reviewer.** Open technical pass queue → inspect proxy, rubric and diagnostics → approve or reject with reason codes → inspect decision audit. A technical reject can skip the manual queue. A retake creates a separate attempt and preserves the original audit trail.
- **Exception paths.** Missing permission/device support blocks capture with a reason. A capture interruption offers a retake. Offline contributors can record only against a previously accepted, cached, still-valid assignment. Transfers wait for network policy and resume after reconciliation. A server transient failure keeps the same submission ID; a permanent invalid bundle requires a new take.

## GetRawData data pipeline

```mermaid
flowchart LR
  A[Client specification] --> B[Schema and policy validation]
  B --> C[Publish immutable task revision]
  C --> D[Offer, assignment and qualification gate]
  D --> E[Native capture and preview]
  E --> F[MP4, frame CSV, IMU CSVs and manifest]
  F --> G[Local validation and private queue]
  G --> H[Multipart asset transfer]
  H --> I[Server integrity and format checks]
  I --> J[Technical validation and review]
  J -->|Retake| E
  J -->|Qualification pass| D
  J -->|Production approval| K[Accrual and payout]
  J -->|Privacy cleared production| L[Client dataset export]
```

| State owner | Lifecycle |
|---|---|
| Mobile draft | Capturing → finalizing → preview → queued. Alternate endings are discarded or interrupted. |
| Transfer queue | Queued → uploading → verifying → acknowledged. Waiting for network or retry loops back to uploading. Cancellation stops outstanding requests and schedules remote cleanup. |
| Submission | Submitted → validating → in review → accepted/rejected. Technical rejection can go directly from validating to rejected. |
| Earnings | Accrued → scheduled → paid. Failed payouts are reconciled before retry and do not undo acceptance. |

The phone presents transfer and review separately. Durable server acknowledgement allows local cleanup under retention policy. The review service sees complete, verified bundles only. The ledger records provider settlement before the UI shows Paid.

