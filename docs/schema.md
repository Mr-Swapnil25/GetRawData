# GetRawData — Information Schema

> Defines the structure of information the site uses. Status: DRAFT v0.1.
> **Data provenance label (mandatory on every record):** `real` (verified, evidence on file) · `demo` (constructed to show structure, visibly labelled "Illustrative") · `placeholder` (empty slot to be replaced). Default is `placeholder`. **Never invent statistics** — counts, hours, customers, partner names stay `placeholder` or are omitted until evidenced.

## 1. Company
```yaml
company:
  name: GetRawData            # real
  domain: getrawdata.xyz      # real
  origin: West Bengal, India  # real
  founders: []                # placeholder -> names, roles, short bios (founder-supplied, real)
  positioning: "Consented first-person industrial data for AI and robotics"  # draft copy
  contacts: { general: placeholder, partnerships: placeholder, data_requests: placeholder }
  claims_allowed: []          # list each public claim + its evidence file; empty = none
```
Rule: a claim may appear on the site only if it has an entry in `claims_allowed` with evidence.

## 2. Dataset categories (taxonomy, not inventory)
`manufacturing-assembly`, `food-processing`, `warehouse-logistics`, `quality-inspection`, `maintenance-repair`, `other-industrial`.
Each category: `id`, `label`, `description`, `status: planned | pilot | available` (default `planned`).

## 3. Dataset metadata
```yaml
dataset:
  id: string
  title: string
  provenance: real | demo | placeholder
  status: planned | collecting | in-review | available | withdrawn
  category: <dataset category id>
  environment: <industry id>
  tasks: [<task id>]
  modality: [egocentric-video, audio?, imu?, metadata]
  capture: { device_class, resolution, fps, field_of_view }   # only if real
  volume: { hours?, clips?, participants? }                  # ONLY if real; else omit
  annotation: { types: [<annotation type>], status, guideline_version }
  quality: <quality block>
  consent: <consent block>
  license: <license block>
  sample_available: false
```

## 4. Collection methodology (public summary)
Steps: site agreement → participant briefing + consent → capture protocol → secure transfer → review/redaction → annotation → QA → packaging. Each step has `title`, `summary`, `status: designed | piloted | operational` (default `designed`). Do not label a step `operational` without evidence.

## 5. Industries
`id`, `label`, `typical_tasks[]`, `ai_use_cases[]`, `sensitivity: low|medium|high`, `status`.

## 6. Tasks
`id`, `label`, `industry[]` — e.g. `pick-and-place`, `assembly`, `packing`, `inspection`, `machine-tending`, `cleaning`, `material-handling`.

## 7. Annotation
Types: `temporal-segments`, `action-labels`, `object-labels`, `hand-pose`, `gaze?`, `text-notes`. Fields: `schema_version`, `taxonomy_id`, `annotator_role`, `review_pass_count`, `inter_annotator_agreement?` (only if measured).

## 8. Quality indicators
```yaml
quality:
  checks: [blur, exposure, occlusion, sync, privacy-redaction, label-audit]  # which are defined
  measured: false          # true only when real metrics exist
  metrics: {}              # e.g. label_accuracy: {value, method, n}  -- real only
  reviewed_by: placeholder
```

## 9. Consent and permissions status
```yaml
consent:
  site_permission: none | requested | written-granted | revoked
  participant_consent: none | informed-signed | withdrawn   # per participant, stored offline
  scope: { commercial_use, ai_training, redistribution, retention_months }
  redaction: { faces, names, screens, documents, machinery_markings }  # required | done | n/a
  confidential_info_review: pending | cleared
  public_display_allowed: false   # default false
```
A dataset cannot reach `available` unless `site_permission = written-granted`, participant consent covers scope, and `confidential_info_review = cleared`.

## 10. Licensing
`license: { type: custom | restricted-research | restricted-commercial, redistribution: prohibited, term, field_of_use, audit_rights, deletion_on_expiry }`. No public price list in MVP. Terms are drafted by a qualified lawyer before first sale.

## 11. Sample dataset structure (illustrative, `provenance: demo`)
```
sample-dataset/
  README.md  LICENSE.txt  manifest.json
  clips/clip_0001.mp4 …
  annotations/clip_0001.json
  metadata/clip_0001.meta.json
  quality/report.json
```
`clip meta`: `clip_id, site_ref (pseudonymous), task, duration_s, capture, consent_ref, redaction_status`.

## 12. Buyer enquiry
```yaml
buyer_enquiry:
  name, work_email, organisation, role,
  use_case: [robotics-manipulation, vision-model-training, embodied-ai-research, other],
  environments_needed: [<industry id>], tasks_needed: [<task id>],
  volume_estimate: free-text, timeline, geography_preference,
  licence_needs: free-text, message,
  consent_to_contact: boolean (required), source_page, submitted_at
```
## 13. Partner (factory/site) enquiry
`contact_name, work_email, organisation, site_type (industry id), location (district/state), approx_workforce_band, tasks_observable[], concerns[], message, consent_to_contact, submitted_at`. Never ask for confidential process detail in the first form.

## 14. Lead handling
Enquiries → email + one private spreadsheet. No CRM until >20 leads/month. Retain ≤ 24 months; deletion on request; privacy notice linked from every form.

## Current application fields, 24 November 2026

The enquiry handler accepts email, message and permission to reply. Name and project-specific fields are optional. General enquiries omit organisation. Job roles and workforce size are no longer collected. Source page and submission timestamp are added for delivery. Proposed capture datasets are still governed by the scope/consent schema above.

A privacy request contains only its email address, requested operation and receipt time. The private queue uses email plus operation for duplicate suppression. The operator verifies requests before acting and removes completed requests. It does not expose a public read endpoint. Device preferences are stored on explicit selection for 90 days. Only opt-in records can contain the last study ID. Neither choice is sent with enquiries.
