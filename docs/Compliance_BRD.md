# Business Requirements Document (BRD) - KYC Compliance Automation

## 1. FATF & RBI Guidelines Alignment
This system is strictly designed around the Financial Action Task Force (FATF) risk-based approach and the Reserve Bank of India (RBI) Know Your Customer (KYC) norms.

### 1.1 Identity Verification (Customer Identification Procedure - CIP)
- **Requirement:** Reliable, independent source documents (OVDs - Officially Valid Documents) must be obtained, verified, and safely stored for establishing identity.
- **Implementation:** The system supports OCR ingestion and verification of OVDs specifically: PAN Card, Aadhaar Card, Passport.
- **Validation Rule:** A document is invalid if basic PII matches are not computationally identified and bounded by high-confidence regex rules. Specifically, "Missing Fields Detection" verifies Aadhaar has a 12-digit number and Person Name. PAN must contain a 10-char alphanumeric string and Person Name.

### 1.2 Risk Categorization & Record Retention
- **Requirement:** Regulated entities must retain records for a period of up to 5 years after account closure or transaction date under Prevention of Money Laundering Act (PMLA). Identity must not be exposed outside safe silos.
- **Implementation:**
  - *Data Masking:* Microsoft Presidio Anonymizer masks strings stored in the `pii_entities` database table to ensure compliance with digital safety norms while maintaining analytics capability.
  - *Immutable Audit Trail:* Every step of the document lifecycle (`UPLOAD`, `PROCESSING`, `DETECTION`, `CLASSIFICATION`, `MANUAL_OVERRIDE`) is logged with an absolute timestamp and the success/failure state. This fulfills the auditor requirements.

### 1.3 Action Triggers (Missing/Expired Documents)
- **Requirement:** Expusre to expired Identity must be halted immediately.
- **Implementation:** A heuristic validation ensures any matched date labelled near "Expiry" validates as strictly greater than `datetime.utcnow()`. Failing this will trigger a manual review.

## 2. Manual Exceptions
- **Assumption:** No AI is 100% accurate. 
- **Procedure:** Any failed parsing task or rejected validation moves to the `FAILED` queue. Compliance agents can trigger the `/override` endpoint, documenting "from" and "to" states in the audit log to bypass automated rejections under controlled authorization.
