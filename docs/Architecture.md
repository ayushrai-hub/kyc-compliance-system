# KYC Compliance System Architecture

## Overview
This system provides an end-to-end backend service for processing identity documents in a regulated KYC pipeline. It performs OCR, extracts Personally Identifiable Information (PII), classifies the documents specifically handling Indian ID context (Aadhaar, PAN, Passport), validates field presence, and creates a comprehensive audit trail for traceability.

## System Components
1. **API Layer (FastAPI)**
   - Exposes RESTful endpoints for document upload, retrieval, and manual overrides.
   - Triggers asynchronous background tasks to prevent blocking synchronous HTTP requests during heavy OCR and NLP workloads.

2. **OCR Pipeline**
   - Integrates `pytesseract` for raw image extraction.
   - Coordinates with `pdfplumber` to extract native layouts and text from PDF files, falling back to Tesseract when needed.

3. **PII Detection Engine (Presidio)**
   - Utilizes Microsoft Presidio Analyzer wrapped around `spaCy` NLP engine (`en_core_web_lg`).
   - Standard recognizers detect general PII (Name, Email, Phone, Location).
   - Custom Regex-based Pattern Recognizers for accurate detection of Indian Identifiers (`IN_AADHAAR`, `IN_PAN`, `IN_PASSPORT`).
   - Re-masks extracted data using Presidio Anonymizer for secure storage representation.

4. **Business Logic Layer (Classifier)**
   - Applies strict deterministic rules for predicting document type based on regex presence and context terms.
   - Validates document validity (absence of missing fields based on predicted type).
   - Expiry heuristics.

5. **Database Storage (PostgreSQL)**
   - Ensures ACID compliance for transactional processing.
   - Normalized schema (`documents`, `pii_entities`, `audit_logs`).

6. **Audit Trail**
   - Core compliance requirement: Captures time-stamped actions (`UPLOAD`, `PROCESSING`, `DETECTION`, `CLASSIFICATION`, `MANUAL_OVERRIDE`), establishing system non-repudiation.
