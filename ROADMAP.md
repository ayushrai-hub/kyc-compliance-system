# Project Roadmap: KYC Compliance Automation System

This document outlines the current state, executed milestones, and future phases of the KYC Compliance Automation System.

## Phase 0: System Audit (COMPLETED)
- [x] **Environment Verification:** Presidio, Tesseract, and Python 3.13 dependencies validated.
- [x] **Core Pipeline Audit:** OCR (pytesseract/pdfplumber), PII (Presidio), and Classification (Regex) integrated.
- [x] **Integration Testing:** 7/7 tests passing (including full-pipeline mock PAN/Aadhaar tests).
- [x] **Database Migration:** Zero-config SQLite migration completed for local development stability.
- [x] **API Readiness:** FastAPI router and schemas validated for frontend integration.

## Phase 1: Core Foundation & OCR (COMPLETED)
- [x] Project architecture established (Modular Services).
- [x] Document ingestion for PDF and Images implemented.
- [x] Tesseract and pdfplumber integrations verified.

## Phase 2: PII & Classification (COMPLETED)
- [x] Presidio Analyzer integrated with spaCy `en_core_web_lg`.
- [x] Custom Recognizers: Aadhaar, PAN, Passport India.
- [x] Rule-based classification for OVD (Officially Valid Documents).

## Phase 3: Storage & Compliance (COMPLETED)
- [x] SQLite/Postgres-compatible schema designed.
- [x] Data masking (Presidio Anonymizer) for PII storage.
- [x] FATF/RBI Compliance BRD produced and system-mapped.

## Phase 4: API & Audit System (COMPLETED)
- [x] Asynchronous FastAPI endpoints (/upload, /analyze, /documents).
- [x] Discrete Audit Log ledger for end-to-end traceability.
- [x] Manual Override mechanism implemented via `/override`.

## Phase 5: Handoff & Visualization (NEXT STEPS)
- [ ] **Frontend Dashboard:** Execute React-based operator dashboard.
- [ ] **Live Monitoring:** Real-time polling of backend processing queue.
- [ ] **PII Highlighting:** Visual representation of extracted entities on document cards.
- [ ] **Audit Timeline:** Chronological visualization of document lifecycles.

---

### Executed Architectural Decisions
1. **Decision:** Shifted to SQLite as default for local dev.
   - **Reasoning:** Eliminates Docker/Postgres connectivity friction for the primary agent environment while maintaining SQL schema compatibility.
2. **Decision:** Explicit regex + NLP verification for Aadhaar.
   - **Reasoning:** High-risk OVD requires both strict boundary matching (regex) and semantic validation (Person tag presence).
3. **Decision:** Manual Override inclusion.
   - **Reasoning:** Compliance standard requires "Human-in-the-loop" for automated rejection remediation.

### Critical Validation Metrics
- **Aadhaar Detection:** Verified 12-digit boundary and spacing support.
- **PAN Detection:** Verified 10-char alphanumeric sequence support.
- **Audit Coverage:** $100\%$ of status transitions logged with detail metadata.
