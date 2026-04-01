# KYC Compliance Automation System - Frontend

A modern, compliance-focused React application providing a comprehensive dashboard for operators to oversee the ingestion, extraction, and validation of KYC documents using the Presidio backend engine.

## Tech Stack
- **Framework**: Vite + React + TypeScript
- **Styling**: Tailwind CSS v4 + Tailwind-Merge
- **Icons**: Lucide React
- **API Client**: Axios
- **Routing**: React Router DOM

## Features
1. **Compliance Overview Dashboard**: Live surveillance metrics counting ingested docs, compliant outcomes, and those needing remediation.
2. **Secure Upload Center**: Drag-and-drop interface allowing ingestions into the backend's Presidio validation pipeline. Connects to `/api/v1/upload`.
3. **Document Inventory**: Historical archive of all executed pipelines showcasing NLP classification tags and validity statuses.
4. **Inspector View**: An in-depth inspection screen showing parsed PII entities (Name, PAN, Aadhaar) and their confidence levels.
5. **Lifecycle Audit Trail**: Full chronological ledger containing exact timestamps for every system and manual transition.
6. **Operator Override**: Manual fallback mechanism providing authorized operators to correct system-derived document types or bypass false positives directly into compliance ledgers.

## Getting Started

### Prerequisites

Ensure the main backend Python system is running on your machine:
```bash
# In the root system folder
source venv/bin/activate
uvicorn main:app --reload --port 8000
```
*(CORS has been fully enabled on the backend to accept incoming frontend connections).*

### Run the Frontend

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Start the development cluster:
```bash
npm run dev
```

The enterprise dashboard will then be accessible at `http://localhost:5173`.

## File Architecture
- `/src/pages/Dashboard.tsx`: High-level operations overview components.
- `/src/pages/UploadCenter.tsx`: Uploader component triggering the FastAPI BackgroundTasks.
- `/src/pages/DocumentReview.tsx`: Deep-dive inspector view mapping PII outputs and the strict chronological audit trails.
- `/src/api.ts`: Typed Axios configuration strictly corresponding to backend `models.py` schema schemas.
- `/src/App.tsx`: Layout module equipped with dynamic glassmorphic backgrounds and the main operator's sidebar.
