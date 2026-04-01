# Next Phase Handoff: KYC Compliance Dashboard Frontend

## Objective
You are an expert Frontend Engineer tasked with building a React-based Dashboard for a KYC Compliance Automation System. The backend has already been constructed using FastAPI, PostgreSQL, and Presidio (with custom Indian ID recognizers). Your job is to build a sleek, compliance-focused UI that gives operators full visibility into processed documents, audit trails, and PII extraction results.

## Requirements

1. **Tech Stack**:
   - React (Next.js or Vite)
   - Tailwind CSS or a robust UI component library (e.g., Shadcn, MUI)
   - State management capable of handling API polling for processing statuses.

2. **Core Views / Features**:
   - **Upload Center**: Target API `/api/v1/upload`. Handle file selection (PDF, JPEG, PNG) and display real-time upload status.
   - **Document Review Dashboard**: Poll `/api/v1/documents`. Display list/grid of documents with status (UPLOADED, PROCESSING, COMPLETED, FAILED, REJECTED), predicted `document_type`, and `is_valid` flag.
   - **Document Detail & Remediation Screen**: For a selected document, show:
     - The structured `document_type` and validation status.
     - Extracted PII entities (e.g., Name, masked Aadhaar/PAN number).
     - Missing mandatory fields.
   - **Manual Override Module**: Interface connecting to `/api/v1/document/{id}/override` allowing authorized operators to manually correct classification status and document type if AI engine fails or misclassifies.
   - **Audit Log Viewer**: A strict grid displaying the chronological lifecycle per document `/api/v1/audit/{id}`. This is a critical compliance component. Must show Action, Status, Timestamp, and Details.

3. **Compliance & UX Requirements**:
   - Show loading states during OCR/PII Extraction (this can take seconds per page).
   - Display visual indicators for validation failures (e.g., Red for missing fields).
   - Keep the design clean, enterprise-grade, and structured for fast decision making.

## Pre-requisites
- The backend API runs locally by default at `http://localhost:8000`.

## Final Output
Produce a complete frontend codebase with a modern layout, functional API integrations to the described endpoints, and comprehensive `README.md` containing setup instructions. Provide robust error handling for API disconnects.
