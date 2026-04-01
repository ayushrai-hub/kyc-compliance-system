# API Documentation

## Routes Overview

### 1. Document Upload
- **Method:** POST
- **Endpoint:** `/api/v1/upload`
- **Description:** Uploads a PDF or Image. Saves it to temporary storage, creates a document record in PostgreSQL, and kicks off async background processing for OCR and Classification. Returns a Document object with a `status="UPLOADED"`.

### 2. Standalone PII Test
- **Method:** POST
- **Endpoint:** `/api/v1/analyze`
- **Parameters:** `text` (query parameter)
- **Description:** Purely evaluates text leveraging Presidio Engine without persisting data to database. Useful for debugging and validation.

### 3. Fetch Document Status
- **Method:** GET
- **Endpoint:** `/api/v1/documents`
- **Description:** Fetches paginated documents to show their lifecycle state (`UPLOADED`, `PROCESSING`, `COMPLETED`, `FAILED`, `REJECTED`). Includes extracted fields and validity flags.

### 4. Fetch Audit Trail
- **Method:** GET
- **Endpoint:** `/api/v1/audit/{document_id}`
- **Description:** Highly critical for compliance officers. Returns cronological chain of actions applied to the specified document ID.

### 5. Manual Classification Override
- **Method:** POST
- **Endpoint:** `/api/v1/document/{document_id}/override`
- **Parameters:** `new_status`, `doc_type` (query)
- **Description:** Allows manual overrides from operators to correct a misclassification. Ensures strict immutability by documenting the "from" and "to" state in the database audit log table over writing purely the new status.
