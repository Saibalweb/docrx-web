# DocRx Database and Product Evolution Plan

**Status:** Architecture and migration plan only. No clinical schema migration has been applied yet.  
**Last updated:** 2026-12-05

## 1. Goals and confirmed decisions

The database will evolve from a prescription-centric design into a consultation-centric design that supports:

- Consultations with or without prescriptions
- Doctor-specific patient records
- Historically stable visit and prescription documents
- Optional billing and payments in the same Supabase PostgreSQL database
- Secure transactional writes and doctor-scoped access
- Paginated and indexed queries that can scale
- Future ABDM/ABHA integration through additive milestones
- Future AI-assisted workflows without making AI part of the initial clinical core

### Confirmed product decisions

1. A consultation can exist without a prescription.
2. Patients remain doctor-specific; the same real-world person may have separate patient rows under different doctors.
3. `visit` becomes the clinical root instead of `prescription`.
4. A visit initially has zero or one prescription.
5. Empty medicines do not imply “no prescription”; consultation-only is an explicit user choice.
6. Current master data and historical visit snapshots are separate concepts.
7. Clinical, billing, and future integration metadata can use the same database with separate tables and appropriate access controls.
8. A separate payment, ABDM, or AI database is not required.

---

## 2. Problems in the current design that must be corrected

### 2.1 Historical prescriptions currently read live master data

Old prescriptions join the current patient, medical-history, address, and doctor data. Later edits can therefore change what an old prescription displays.

Affected historical values include:

- Patient name, age, weight, mobile number, and gender
- Medical history and allergies
- Chamber address
- Doctor name, degree, registration number, and speciality
- Prescription display date if current time is used during rendering

### 2.2 Medical history is not linked to a specific prescription or visit

The current service inserts medical-history rows repeatedly, but rows only reference `patient_id`. This supports a patient-level timeline, not a reliable “history captured for this prescription” relationship.

The code also contains conflicting assumptions: one path treats history as multiple rows per patient, while another comments that it is unique per patient.

### 2.3 Patient creation time is overwritten

`savePrescriptionTransaction()` includes a fresh `created_at` in the object used for both patient insert and patient update. Existing patients can therefore have their original creation time reset during a later prescription save.

### 2.4 Writes and deletes are not atomic

The current save sequence performs separate browser requests for:

1. Patient insert/update
2. Medical-history insert
3. Prescription insert
4. Medicine inserts

A later failure leaves earlier operations committed. Prescription deletion similarly deletes medicines and prescription in separate operations.

### 2.5 Ownership and draft scope need strengthening

- Existing-patient updates are filtered only by patient ID in the service; they must also verify doctor ownership.
- Patient/doctor/chamber consistency cannot be left to frontend validation alone.
- Persisted drafts can retain patient and address state across doctors or sessions.
- RLS and base constraints cannot be fully verified from the repository because the original table DDL and policies are not present in the local migrations.

### 2.6 Prescription-only queries cannot represent all consultations

- `last_visited` currently comes from prescriptions, so a consultation without a prescription would be omitted.
- The Recent page is prescription-centric.
- Some statuses are derived from diagnosis/medicine presence rather than persisted workflow state.
- Saved previews can use current doctor state and current date instead of finalized snapshots.
- Existing edit/status actions do not all correspond to persisted workflows and must not be carried forward as though they do.

### 2.7 Current list queries will grow excessively

The doctor prescription query currently loads all prescriptions, nested histories, medicines, and addresses without pagination. List and detail queries need different data shapes.

---

## 3. Target clinical and billing architecture

```text
doctor
  ├──< patient                         Current doctor-specific master
  ├──< address                         Current chamber master
  └──< visit                           Consultation/care-context root
         ├── 0..1 medical_history      History captured for the visit
         ├── 0..1 prescription         Optional prescription
         │       └──< medicine_pres    Prescribed medicine lines
         ├──< invoice                  Optional billing
         │       └──< payment          Payment attempts/receipts
         │              └──< refund    Added for refund support
         └──< health_record            Future versioned exchange artifacts

facility                               Added for ABDM/facility scope
  ├──< facility-doctor associations
  └──< facility addresses/chambers
```

### Core rule

Future consultation-owned resources should reference `visit_id`, not `prescription_id`, because a valid consultation may not have a prescription.

### Master data versus snapshots

- `patient`, `doctor`, `address`, and later `facility` hold current reusable master data.
- `visit` stores the values used for that consultation.
- Finalized visit/prescription views read snapshots, not current master values.
- Patient master audit history and visit snapshots are different features; one does not replace the other.

---

# Phase 1 — Correctness, ownership, and database audit

## 1.1 Inspect the live database before authoring migrations

Verify and document:

- Actual table definitions and data types
- Primary and foreign keys
- Unique constraints
- Foreign-key delete behavior
- Existing indexes
- NOT NULL constraints
- RLS status and policies on every exposed table
- Grants to `anon`, `authenticated`, and other roles
- Existing functions, triggers, and views
- Data-quality issues such as null ownership, duplicate identities, and unmatched history rows

The repository currently contains only a small set of later migrations, so the live database is the source of truth for this audit.

## 1.2 Correct patient timestamps and update scope

Application changes:

- Set `created_at` only during patient insertion.
- Never include `created_at` in an existing-patient update.
- Update `updated_at` on later modifications.
- Scope existing-patient updates by both `patient.id` and `patient.doctor_id`.
- Do not reset doctor ownership through a patient update payload.

Database changes where missing:

- Add `patient.updated_at`.
- Standardize timestamps on `timestamptz` during controlled migrations.
- Add ownership constraints/indexes identified by the audit.

Existing overwritten creation dates cannot be assumed recoverable. An optional repair may infer an approximate date from the earliest prescription, but it must be labelled as inferred rather than original.

## 1.3 Improve patient master demographics

Add gradually, with nullable/backfill-safe migrations:

- `date_of_birth` for reliable identity and future ABHA workflows
- `updated_at`
- Optional structured patient address/contact data when required
- Administrative gender support for `unknown` if required by interoperability mapping

Keep age and weight at visit time even if current values remain on the patient master for prefill.

Do not make mobile numbers globally unique. Multiple doctor-specific patients and shared family phone numbers remain valid.

## 1.4 Enforce doctor-specific ownership

Verify or add rules ensuring:

- A patient belongs to the doctor accessing it.
- A visit’s patient belongs to `visit.doctor_id`.
- A selected chamber/facility is valid for that doctor.
- Child records cannot be reassigned to another doctor through updates.
- RLS policies use actual ownership predicates, not merely `TO authenticated`.
- UPDATE policies have appropriate `USING` and `WITH CHECK`.
- Child-table policies validate ownership through their parent.
- Views use `security_invoker = true` or equivalent protection.

Application changes:

- Scope persisted drafts by doctor, or clear them on doctor change/logout.
- Clear or scope selected-address state at the same boundaries.
- Treat client-provided doctor IDs as query inputs, never as authorization.

## 1.5 Define lifecycle and deletion rules

Use separate state machines for:

- Visit status
- Prescription status
- Invoice/payment status

Recommended direction:

- Draft records may be edited or deleted according to explicit rules.
- Finalized clinical documents are immutable.
- Corrections use amendment/versioning or void workflows rather than silently rewriting shared documents.
- Historical master rows are not hard-deleted when dependent records exist.
- Any retained multi-step delete is atomic and doctor-scoped.

Final prescription deletion/amendment behavior remains a product decision listed under open questions.

---

# Phase 2 — Visit model, snapshots, backfill, and payments

## 2.1 Introduce `visit`

Recommended core fields:

```text
id                     bigint primary key
public_id              uuid unique, for external routes/references
doctor_id              required foreign key
patient_id             required foreign key
chamber_address_id     nullable foreign key where appropriate
visited_at             timestamptz required
consultation_mode      in_person, video, phone, etc.
status                 explicit visit lifecycle
created_at             timestamptz
updated_at             timestamptz
```

### Patient snapshot fields

Use typed columns for values regularly displayed, searched, or sorted:

```text
patient_name_snapshot
patient_age_snapshot
patient_gender_snapshot
patient_weight_snapshot
patient_mobile_snapshot
```

### Doctor and chamber snapshots

JSONB is suitable for complete printable snapshots:

```text
doctor_snapshot
chamber_address_snapshot
```

Include all values needed to reproduce the original document, including relevant degrees, registration details, specialities, chamber name, and address.

### Consultation-level clinical data

Move the following from prescription-only storage to `visit`:

- Chief complaints
- Diagnoses
- Investigations done
- Investigations needed
- Extra treatment advice

This is necessary so consultation-only visits retain their clinical record.

## 2.2 Link prescriptions and medical history to visits

### Prescription

Add:

```text
prescription.visit_id
```

Rules:

- Nullable during the additive migration/backfill
- Foreign key to `visit`
- Unique while the product supports zero/one prescription per visit
- Required for new prescriptions after cutover

Retain legacy prescription columns and `public_id` during a staged migration. Do not immediately break old routes or remove columns still used by the application.

### Medical history

Add:

```text
medical_history.visit_id
```

Rules:

- Many history snapshots may exist per patient over time
- At most one visit-history snapshot per visit if that is the confirmed cardinality
- `visit_id` unique for the zero/one-per-visit model
- `patient_id` may remain for patient-level lookup
- Database validation must ensure history patient and visit patient agree
- Old visit views read through `visit_id`, not “latest patient history”
- Latest-history prefill queries must be limited rather than fetching every history row

## 2.3 Backfill existing data

For every existing prescription:

1. Create one visit.
2. Use prescription `created_at` as the initial `visited_at` unless a better visit timestamp exists.
3. Copy consultation-level fields into the visit.
4. Link the prescription through `visit_id`.
5. Link the matching medical-history row.
6. Populate snapshots from current patient, doctor, and address data.
7. Preserve existing prescription public IDs and provide legacy-link resolution.

History matching can first use the exact patient/timestamp relationship produced by the current save code.

Backfill safeguards:

- Report duplicate timestamp matches.
- Report missing history matches.
- Do not silently guess using loose nearest-date matching.
- Validate row counts and orphaned rows before applying stricter constraints.
- Treat snapshots copied from current master data as best-known values, not guaranteed original values.
- Use a maintenance window or an explicit dual-write/cutover strategy so new writes are not missed during deployment.

Apply `NOT NULL` constraints only after validation.

## 2.4 Add billing in the same database

A separate payment database is unnecessary. Use provider-neutral billing tables with strict access controls.

### `invoice`

Core information:

```text
id
doctor_id
patient_id
visit_id
invoice_number
status
currency
subtotal_minor
discount_minor
tax_minor
total_minor
issued_at
due_at
created_at
updated_at
```

### `invoice_item`

Add when itemized invoices, structured ABDM InvoiceRecord output, taxes, or multiple charge types are required:

```text
invoice_id
item_type
description
quantity
unit_price_minor
discount_minor
tax_minor
total_minor
```

### `payment`

One invoice may have multiple payment rows to support failed attempts, retries, partial payments, and mixed methods:

```text
id
invoice_id
doctor_id
amount_minor
currency
method                    -- cash, UPI, card, bank, etc.
provider                  -- nullable for offline payments
provider_payment_id
idempotency_key
status                    -- pending, succeeded, failed, cancelled, etc.
paid_at
created_at
```

### Online-payment additions

Add when required:

- `refund`
- `payment_webhook_event`

Payment rules:

- Store money as integer minor units such as paise, never floating point.
- Store currency explicitly.
- Never store CVV or full card credentials.
- Prefer provider-hosted checkout.
- Do not allow the browser to directly mark an online payment successful.
- Verify gateway webhook signatures on the backend.
- Make provider payment/event identifiers unique where appropriate.
- Make webhook processing idempotent.
- Do not hold a clinical database transaction open while calling an external payment provider.
- Do not require a prescription to create an invoice.

For an offline/manual first release, `invoice + payment` is sufficient; online-only tables can follow later.

---

# Phase 3 — Transactional writes and application cutover

## 3.1 Add an atomic consultation-save operation

Introduce a PostgreSQL function/RPC or equivalent transactional backend operation conceptually equivalent to:

```text
save_consultation(
  patient details,
  visit details,
  medical history,
  optional prescription,
  optional medicines
)
```

Within one database transaction it should:

1. Authenticate and validate doctor ownership.
2. Insert/update the doctor-owned patient without changing `created_at`.
3. Validate patient, doctor, and chamber/facility consistency.
4. Read authoritative master values and create visit snapshots.
5. Insert the visit unconditionally.
6. Insert the optional visit medical-history snapshot.
7. Insert a prescription only when explicitly requested.
8. Insert optional medicine rows.
9. Return visit identifiers and optional prescription identifiers.

The function, grants, and associated policy changes require SQL migrations even though the React changes are code-only.

Do not make external payment, video, OCR, or AI network calls inside this clinical transaction.

## 3.2 Update services and TypeScript models

Primary impact: `src/services/prescriptionService.ts`

- Replace/wrap the prescription-only save with a visit-save operation.
- Stop creating a placeholder prescription merely to represent a consultation.
- Return visit public ID as the primary navigation identifier.
- Add visit-oriented saved types with optional prescription.
- Map saved displays from snapshots.
- Derive `last_visited` from `visit`.
- Do not label patient registration time as a visit when no visit exists.
- Add doctor-scoped visit operations and legacy prescription-ID resolution.
- Make any deletion workflow atomic.

Primary impact: `src/types/prescription.ts`

- Add saved-visit and snapshot types.
- Allow `prescription?: SavedPrescription`.
- Add an explicit consultation/prescription-creation option.
- Reuse the existing draft shape initially where practical to avoid unnecessary form rewrites.

## 3.3 Update Create, Recent, and Preview flows

### Create

- Support consultation-only and consultation-plus-prescription explicitly.
- Validate according to the selected mode.
- Navigate using visit public ID.
- Use live master data only for the draft, not as saved snapshots.
- Either implement real visit editing/hydration or disable/relabel unsupported edit actions.

### Recent

- Make it a visit list rather than a prescription-only list.
- Include consultations without prescriptions.
- Handle optional prescription numbers, medicines, download, and edit actions.
- Do not infer clinical status merely from medicine/diagnosis presence.
- Search visit snapshots and optional prescription data.
- Avoid unrelated print behavior on the list page.

### Preview and print/share

- Load the saved visit by public ID after reload.
- Use patient, doctor, chamber, and date snapshots for saved records.
- Treat navigation state only as a temporary optimization, not the authoritative saved record.
- Keep legacy prescription links working through resolution/redirect.
- Handle consultation-only display, print, and share intentionally.
- Do not expose private clinical snapshots through an unprotected public route.

### State persistence

- Scope Redux/localStorage drafts and selected address by doctor.
- Clear stale patient identifiers on doctor change/logout.
- Keep internal integer IDs out of public route resolvers.

## 3.4 Separate list and detail reads

List query:

- Paginated visit ID/public ID
- Visit date/status
- Patient snapshot display fields
- Short consultation/prescription summary
- Only columns needed by the list

Detail query:

- Selected visit snapshots
- Visit medical history
- Optional prescription and medicines
- Printable doctor/chamber data
- Billing summary only where required

---

# Phase 4 — Indexes, pagination, audit, and verification

## 4.1 Verify indexes for actual query patterns

Core candidates:

```text
visit (doctor_id, visited_at DESC)
visit (patient_id, visited_at DESC)
visit (chamber_address_id, visited_at DESC)
visit (public_id) unique
prescription (visit_id) unique
prescription (public_id) unique
medicine_pres (prescription_id)
medical_history (visit_id) unique where 1:1
medical_history (patient_id, created_at DESC)
address (doctor_id)
patient (doctor_id, mobile_no)
doctor (supabase_id) unique
invoice (visit_id)
invoice (doctor_id, issued_at DESC)
payment (invoice_id)
```

Retain the existing patient name-prefix index and evaluate additional search indexes only from real query plans.

## 4.2 Add scalable query behavior

- Paginate visit lists.
- Prefer keyset pagination for large/infinite feeds.
- Avoid `select *` where only a few columns are required.
- Avoid loading all historical medical-history rows into every list item.
- Use `EXPLAIN ANALYZE` on representative list, detail, patient-history, medicine-history, and billing queries.
- Run Supabase/Postgres security and performance advisors after migrations.

## 4.3 Add audit and amendment support

As finalized sharing is introduced, preserve:

- Author/creator
- Finalizer and finalization time
- Amendment version and reason
- Access/share events
- Integration request/consent references where applicable
- Entity type and stable entity ID
- Timestamp and outcome

Avoid duplicating full sensitive clinical payloads into ordinary audit/error logs.

## 4.4 Minimum cutover verification

1. A consultation without a prescription saves and appears in Recent.
2. It contributes to `last_visited` and survives a detail-page reload.
3. A prescription with zero medicines is still distinguishable from no prescription.
4. Editing patient, doctor, or address master data does not alter a newly finalized visit.
5. A failure during optional prescription/medicine creation rolls back the intended save.
6. Existing prescription public links still resolve after backfill.
7. Cross-doctor read, update, association, and delete attempts are denied by the database.
8. Retried callbacks/requests do not duplicate visits, prescriptions, payments, or external notifications.
9. Large list queries remain paginated and use appropriate indexes.
10. RLS is tested from actual anonymous/authenticated client contexts, not only privileged SQL sessions.

---

# Phase 5 — Indian government integration: ABDM and ABHA

## 5.1 Scope statement

The visit-based core is an **ABDM-ready clinical foundation**, not an ABDM-compliant integration by itself.

ABDM’s care-context model fits the planned structure:

```text
visit / care context
  ├── OPConsultRecord
  ├── PrescriptionRecord
  │      └── MedicationRequest entries
  ├── InvoiceRecord
  └── other future health-record types
```

ABDM is federated; the application remains responsible for storing and serving its records. No separate ABDM database is required, but server-side integration and milestone-specific tables are required.

The first target must be selected explicitly:

- **M1:** ABHA creation and verification
- **M2:** HIP services for linking and sharing generated records
- **M3:** HIU services for consent-based access to external records
- **M4:** Native healthcare professional/facility registry integration

The participant category must also be confirmed. Current official FAQ material describes all eight HI types as mandatory for the HMIS category, while Technology Solutions Provider scope depends on the approved business case and milestones.

## 5.2 M1 — ABHA identity and verification

Keep the local doctor-specific patient ID. Do not replace it with ABHA.

Add a separate ABHA identity model containing, as applicable:

```text
patient_id
doctor_id
abha_number
preferred_abha_address
verification_status
verification_method
verified_at
last_profile_sync_at
verified_profile_snapshot
created_at
updated_at
```

Rules:

- ABHA number and ABHA address are different identifiers.
- ABHA is optional.
- Prevent duplicate verified ABHA links within a doctor’s patient records where appropriate.
- Do not automatically merge records across doctors solely because ABHA values match.
- Store verification state; never treat manually typed ABHA text as verified identity.
- Use DOB and verified demographics where required by discovery/registration flows.
- Keep ABHA identifiers out of public URLs and ordinary logs.

Add transaction/workflow tracking for asynchronous verification:

```text
operation_type
request_id
transaction_id
patient_id
status
error_code
started_at
completed_at
```

Security requirements:

- Do not add `patient.aadhaar_number`.
- Never persist Aadhaar OTPs.
- Official M1 Aadhaar OTP documentation states that the supplied Aadhaar number must not be stored by the integrated system.
- Keep gateway credentials, tokens, and private keys in appropriate server-side secret management rather than browser code or plaintext ordinary columns.
- Apply restricted RLS and deliberate retention to verified ABHA profile data.

Target the current V3 API documentation at implementation time.

## 5.3 M2 — HIP linking and record sharing

### Practitioner identity

Keep medical council `reg_no` separate from HPR identity. Add registry metadata such as:

```text
doctor_hpr_id
hpr_verification_status
hpr_profile_snapshot
hpr_last_synced_at
```

### Facility identity

Do not overload the current chamber `address` as the complete HFR facility model.

Add a proper `facility` model with:

- Facility master details
- Facility-doctor associations
- Facility chamber/address associations
- Registry/integration identifiers kept conceptually distinct
- Registry verification and synchronization state

Add `visit.facility_id` and preserve facility/practitioner details in finalized snapshots/artifacts.

### Care-context linking

Add an ABDM care-context integration record:

```text
visit_id
patient_reference
care_context_reference
display
linked_abha_address
link_status
linked_at
```

Use stable public references instead of sequential internal IDs.

### Versioned health-record artifacts

Keep relational tables as the operational source of truth. Generate and validate ABDM FHIR artifacts when records are finalized, then preserve the artifact/version that was shared.

A future `health_record` model should support:

```text
visit_id
record_type
direction                 -- generated or received
status
version
fhir_ig_version
fhir_bundle or storage reference
content_hash
generated_at
finalized_at
shared_at
```

The currently published NRCeS guide identified during planning is ABDM FHIR R4 IG 6.5.0. Re-check the active guide during implementation and store the version used.

### Structured terminology

Official documentation supports simpler FHIR bundles with PDF/image attachments and structured bundles with coded information. Existing display text can remain useful, but structured interoperability gradually requires:

```text
display_text
code_system
code
code_display
terminology_version
```

Apply this to relevant:

- Complaints and diagnoses
- Allergies and conditions
- Investigations and procedures
- Medicines and dosage concepts
- Routes, units, and other profile-specific value sets

If structured M2 is a near-term requirement, decide during the visit migration whether complaint/diagnosis/investigation arrays should become coded clinical child records rather than undergoing a second structural migration later.

Extend medicine rows with normalized dosage fields and coding when needed. Generate required prescription status/intent/authoring/requester metadata deliberately and validate generated bundles against the applicable profiles.

### Reliable integration processing

Add:

- `integration_transaction`
- `integration_outbox`
- `health_data_transfer`

These support request correlation, callback idempotency, retries, error state, encryption/transfer tracking, and reliable notification after clinical commit.

An outbox prevents a successful local commit followed by a process crash from permanently losing the intended integration notification.

### Invoice interoperability

The planned invoice model supports future InvoiceRecord generation, but payment transactions are not themselves InvoiceRecords. Add line items and price-component detail when structured invoice exchange is required. NHCX/insurance claims are a separate scope.

## 5.4 M3 — HIU consent and incoming records

Consent must be a lifecycle, not a Boolean.

Add consent request/artifact support containing, as applicable:

```text
consent_request_id
consent_artefact_id
patient_abha_address
requesting_facility/requester
purpose
hi_types
record_date_range
status
granted_at
expiry_at
revoked_at
artefact_payload
created_at
updated_at
```

Enforce:

- No access for denied consent
- No access after expiry
- No further access after revocation
- Only approved HI types, purposes, and date ranges

Add incoming-record and transfer tracking without overwriting locally authored data. Treat incoming FHIR as external data requiring validation before display/import.

ABDM HIP/HIU exchange includes encryption/decryption and key material. Implement this on a secure backend with protected private keys and idempotent callback handling.

## 5.5 M4 — Native NHPR integration

Native professional/facility registration requires richer registry profiles, master data, verification, and synchronization than the current doctor/address tables contain.

Treat M4 as a separate milestone after the required earlier integration scope and registry roles are confirmed.

## 5.6 ABDM operational requirements beyond the database

Plan for:

- Secure server-side V3 API integration
- Public HTTPS callback endpoints
- Gateway authentication and secret management
- Encryption/decryption support
- Background workers
- Idempotent callbacks
- FHIR generation and validation
- Audit trails and retention workflows
- Privacy notices and applicable consents
- RLS and doctor/facility tenant isolation
- Functional testing and applicable security assessment/WASA before production access

ABDM record-sharing consent, general privacy consent, video-recording consent, and future AI-processing consent are different purposes and must not be collapsed into one flag.

---

# Phase 6 — Future AI integration (intentionally last)

AI is an additive, later-stage capability. The clinical source of truth remains the doctor-reviewed visit and finalized record.

## 6.1 Video consultation to draft prescription

Potential pipeline:

```text
Video consultation
  → recording or live audio with appropriate consent
  → speech-to-text with speaker separation
  → transcript
  → medical entity extraction
  → structured draft complaints/history/diagnosis/medicines/investigations
  → doctor reviews source evidence and edits
  → existing transactional save/finalization flow
```

Safety rules:

- AI creates suggestions, never finalized prescriptions directly.
- A doctor explicitly reviews and approves.
- Uncertain/missing values remain empty rather than being guessed.
- Preserve model/prompt versions and source references where appropriate.
- Allergy, interaction, contraindication, and dosage alerts require validated clinical data/rules, not an LLM alone.
- Video-recording and AI-processing consent/retention requirements must be evaluated separately for the Indian deployment context.

## 6.2 Document reader to structured draft

Potential pipeline:

```text
Uploaded prescription/lab report/discharge document
  → private object storage
  → OCR/document extraction
  → structured data with page/region references
  → doctor confirms extracted values
  → draft consultation or prescription
```

Rules:

- Preserve original documents and checksums.
- Treat OCR/AI output as untrusted until reviewed.
- Expect handwriting, poor scans, tables, and ambiguous medicine names to require confirmation.
- Document extraction should not automatically issue a new prescription without current clinical context.

## 6.3 Future additive AI tables

Add only when implementation begins:

| Table | Purpose |
|---|---|
| `video_session` | Visit link, provider session, scheduling, consent, and recording metadata |
| `clinical_document` | Patient/visit link, private object path, type, checksum, and extraction status |
| `transcript` | Transcript/object reference, language, provider, and model version |
| `ai_job` | Asynchronous input references, status, model/prompt version, and errors |
| `ai_suggestion` | Structured draft, source references, and doctor review state |
| `audit_event` | Review, modification, approval, and finalization trail |

Possible later prescription metadata:

```text
source = manual | ai_assisted | document_import
reviewed_by
reviewed_at
```

Store large video/audio/documents in private object storage, not large binary database columns. Store metadata/object keys in PostgreSQL. pgvector is optional later for authorized semantic search; it is not required for transcription or OCR.

## 6.4 Possible later AI features

- SOAP-note and consultation-summary drafting
- Lab extraction and patient trend visualization
- Draft follow-up plans and multilingual patient instructions
- Validated medicine allergy/interaction alerts
- Clinical coding suggestions with doctor approval
- RLS-aware semantic search across authorized records
- Follow-up task extraction from approved consultations

The permanent boundary is:

```text
Raw source → AI suggestion → doctor review → approved clinical record
```

Never:

```text
Raw source → AI → finalized prescription
```

---

## 7. Recommended implementation order

1. Audit live schema, constraints, RLS, and existing data quality.
2. Correct patient `created_at`, doctor-scoped updates, and doctor-scoped drafts.
3. Add the visit/snapshot/history structure additively.
4. Backfill and validate existing prescriptions and histories.
5. Add the atomic consultation-save RPC and cut over application reads/writes.
6. Preserve legacy prescription links and verify consultation-only behavior.
7. Add invoice/payment scope according to the selected offline/online requirements.
8. Add pagination, indexes, audit/amendment behavior, and query/security verification.
9. Confirm ABDM participant category and milestone scope, then implement M1/M2/M3/M4 incrementally.
10. Implement AI-assisted workflows only after the clinical, consent, audit, and integration foundations are stable.

---

## 8. Decisions still required before implementation

1. **Payments:** Offline/manual, online gateway, or both at launch? Which provider and currency?
2. **Payment behavior:** Are partial payments and refunds required immediately?
3. **Clinical deletion:** Can finalized prescriptions be hard-deleted, or only drafts, with finalized records voided/amended? Recommendation: the latter.
4. **ABDM scope:** M1 only, M1+M2, or M1+M2+M3 initially?
5. **ABDM category:** Focused DSC/prescription-consultation solution or full HMIS?
6. **Structured FHIR:** Is coded M2 data required in the first integration, or is initial verification/simple document sharing the first target?
7. **Facility scope:** Will a facility always belong to one doctor, or can multiple doctors work at the same registered facility?
8. **Video retention:** For the later AI phase, store video recordings or retain only transcripts where permitted?

These decisions affect milestone-specific additions, but they do not invalidate the core `patient → visit → optional prescription/invoice` architecture.

---

## 9. Official references checked during planning

Re-verify current versions and requirements when implementation begins:

- [ABDM Sandbox and milestones](https://sandbox.abdm.gov.in/sandbox/v3)
- [ABDM M1 functionality](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=Milestone_one)
- [ABHA creation using Aadhaar OTP](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=UsingAdhharOpt)
- [ABDM health-record formats](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=HealthRecordFormats)
- [ABDM M3 overview](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=Milestone_three)
- [ABDM M4/NHPR overview](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=NHPR)
- [NRCeS FHIR Implementation Guide for ABDM](https://nrces.in/ndhm/fhir/r4)
- [ABDM encryption/decryption overview](https://sandbox.abdm.gov.in/sandbox/v3/new-documentation?doc=EncryptionandDecryptions)
- [ABDM Health Data Management Policy](https://abdm.gov.in/documents/HealthDataManagementPolicy)
