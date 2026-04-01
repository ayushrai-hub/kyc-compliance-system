# Database Schema Architecture

The database schema is strictly designed for ACID and traceability.

### Table: `documents`
Stores overarching document state and aggregated findings.
*   `id` (Integer, Primary Key)
*   `filename` (String)
*   `document_type` (String, Indexed) - "AADHAAR", "PAN", "PASSPORT", "UNKNOWN"
*   `text_content` (Text, Nullable) - Resulting text post-OCR
*   `status` (String) - Enum representation ("UPLOADED", "PROCESSING", "COMPLETED", "FAILED", "REJECTED")
*   `is_valid` (Boolean) - Whether strictly required PII is present.
*   `expiry_date` (DateTime, Nullable)
*   `created_at`, `updated_at` (DateTime)

### Table: `pii_entities`
Stores granular extractions corresponding to `documents`.
*   `id` (Integer, Primary Key)
*   `document_id` (Integer, Foreign Key) -> `documents.id`
*   `entity_type` (String, Indexed) - e.g., "IN_AADHAAR", "PERSON"
*   `entity_value_masked` (String) - Masked output from Presidio Anonymizer
*   `start_pos`, `end_pos` (Integer) - Coordinate position in raw string
*   `confidence` (String) - Regex/spaCy model confidence score
*   `created_at` (DateTime)

### Table: `audit_logs`
Chronological traceability table. Every time a system or user mutates document status, a new log is created. Write-only table for history purposes.
*   `id` (Integer, Primary Key)
*   `document_id` (Integer, Foreign Key) -> `documents.id`
*   `action` (String, Indexed) - e.g., "UPLOAD", "PROCESSING", "CLASSIFICATION", "MANUAL_OVERRIDE"
*   `status` (String, Indexed) - "SUCCESS", "FAILURE", "INFO"
*   `details` (Text, Nullable) - JSON dump. When "MANUAL_OVERRIDE", tracks "From" state vs "To" state.
*   `created_at` (DateTime)
