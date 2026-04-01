# API Documentation

## Overview

The KYC Compliance System provides a comprehensive RESTful API that enables seamless integration with external systems, third-party services, and client applications. The API follows REST architectural principles and uses JSON for data interchange.

## API Design Principles

### 1. RESTful Architecture
- Resource-based URLs
- HTTP methods for operations
- Stateless communication
- HATEOAS compliance (where applicable)

### 2. Versioning
- URL-based versioning: `/api/v1/`
- Backward compatibility maintained
- Deprecation notices provided
- Sunset headers for old versions

### 3. Security
- HTTPS enforcement
- JWT-based authentication
- Role-based authorization
- Rate limiting
- Input validation

### 4. Error Handling
- Consistent error format
- HTTP status codes
- Detailed error messages
- Error codes for programmatic handling

## Base URL

```
Production: https://api.kyc-compliance.com/v1
Staging: https://api-staging.kyc-compliance.com/v1
Development: http://localhost:8000/api/v1
```

## Authentication

### JWT Token Authentication

All API requests (except login and health check) require authentication using JWT tokens.

#### Obtaining a Token

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

#### Using the Token

Include the token in the Authorization header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

#### Token Refresh

```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

## Rate Limiting

### Limits

- **Standard**: 100 requests per minute
- **Upload**: 10 requests per minute
- **Search**: 30 requests per minute

### Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1641234567
```

### Rate Limit Exceeded

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded. Please try again later.",
    "retry_after": 60
  }
}
```

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {},
    "timestamp": "2026-01-04T12:00:00Z",
    "path": "/api/v1/resource"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `RATE_LIMIT_EXCEEDED` | 429 | Rate limit exceeded |
| `INTERNAL_ERROR` | 500 | Server error |

## API Endpoints

### Authentication

#### POST /auth/login
Authenticate user and obtain access tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "compliance_officer"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

#### POST /auth/logout
Invalidate tokens and logout user.

**Headers:**
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "message": "Successfully logged out"
}
```

### Documents

#### POST /documents/upload
Upload one or more documents for processing.

**Headers:**
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: multipart/form-data
```

**Request (multipart/form-data):**
```
------WebKitFormBoundary
Content-Disposition: form-data; name="files"; filename="pan_card.pdf"
Content-Type: application/pdf

[binary file content]
------WebKitFormBoundary
Content-Disposition: form-data; name="metadata"

{
  "customer_id": "CUST123",
  "document_category": "identity_proof"
}
------WebKitFormBoundary--
```

**Response (202 Accepted):**
```json
{
  "upload_id": "upload_123456",
  "documents": [
    {
      "id": "doc_789",
      "filename": "pan_card.pdf",
      "status": "processing",
      "created_at": "2026-01-04T12:00:00Z"
    }
  ],
  "message": "Documents uploaded successfully. Processing started."
}
```

#### GET /documents
Retrieve a list of documents with optional filtering.

**Query Parameters:**
- `status` (string): Filter by status (pending, processing, completed, failed)
- `document_type` (string): Filter by document type (pan, aadhaar, passport)
- `customer_id` (string): Filter by customer ID
- `from_date` (datetime): Filter by creation date (start)
- `to_date` (datetime): Filter by creation date (end)
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20, max: 100)
- `sort_by` (string): Sort field (created_at, status, document_type)
- `sort_order` (string): Sort order (asc, desc)

**Request:**
```http
GET /documents?status=completed&document_type=pan&page=1&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "doc_789",
      "filename": "pan_card.pdf",
      "document_type": "pan",
      "status": "completed",
      "confidence_score": 0.95,
      "customer_id": "CUST123",
      "created_at": "2026-01-04T12:00:00Z",
      "updated_at": "2026-01-04T12:05:00Z",
      "extracted_data": {
        "pan_number": "ABCDE1234F",
        "name": "JOHN DOE",
        "father_name": "RICHARD DOE"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "total_pages": 15,
    "has_next": true,
    "has_prev": false
  }
}
```

#### GET /documents/{document_id}
Retrieve detailed information about a specific document.

**Request:**
```http
GET /documents/doc_789
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "id": "doc_789",
  "filename": "pan_card.pdf",
  "original_filename": "my_pan.pdf",
  "document_type": "pan",
  "status": "completed",
  "confidence_score": 0.95,
  "customer_id": "CUST123",
  "file_size": 1024000,
  "mime_type": "application/pdf",
  "created_at": "2026-01-04T12:00:00Z",
  "updated_at": "2026-01-04T12:05:00Z",
  "processed_at": "2026-01-04T12:05:00Z",
  "ocr_text": "Income Tax Department\nGovt. of India\nPermanent Account Number\nABCDE1234F\nName: JOHN DOE\nFather's Name: RICHARD DOE",
  "extracted_data": {
    "pan_number": "ABCDE1234F",
    "name": "JOHN DOE",
    "father_name": "RICHARD DOE",
    "date_of_birth": null
  },
  "pii_redacted": "Income Tax Department\nGovt. of India\nPermanent Account Number\n[REDACTED_PAN]\nName: [REDACTED_NAME]\nFather's Name: [REDACTED_NAME]",
  "quality_metrics": {
    "resolution": 300,
    "blur_score": 0.9,
    "brightness": 0.8,
    "contrast": 0.85
  },
  "processing_history": [
    {
      "stage": "upload",
      "status": "completed",
      "timestamp": "2026-01-04T12:00:00Z",
      "details": {}
    },
    {
      "stage": "ocr",
      "status": "completed",
      "timestamp": "2026-01-04T12:02:00Z",
      "details": {
        "confidence": 0.95,
        "processing_time": 2.5
      }
    }
  ],
  "reviews": [
    {
      "id": "review_456",
      "reviewer_id": 1,
      "reviewer_name": "Jane Smith",
      "decision": "approved",
      "comments": "Document verified successfully",
      "created_at": "2026-01-04T12:10:00Z"
    }
  ]
}
```

#### GET /documents/{document_id}/file
Download the original document file.

**Request:**
```http
GET /documents/doc_789/file
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="pan_card.pdf"
Content-Length: 1024000

[binary file content]
```

#### DELETE /documents/{document_id}
Delete a document (soft delete).

**Request:**
```http
DELETE /documents/doc_789
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "message": "Document deleted successfully",
  "deleted_at": "2026-01-04T12:15:00Z"
}
```

### Document Processing

#### POST /documents/{document_id}/process
Manually trigger processing for a document.

**Request:**
```http
POST /documents/doc_789/process
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (202 Accepted):**
```json
{
  "message": "Processing started",
  "document_id": "doc_789",
  "estimated_completion": "2026-01-04T12:05:00Z"
}
```

#### GET /documents/{document_id}/status
Get real-time processing status.

**Request:**
```http
GET /documents/doc_789/status
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "document_id": "doc_789",
  "status": "processing",
  "current_stage": "ocr",
  "progress": 60,
  "stages": {
    "upload": {
      "status": "completed",
      "completed_at": "2026-01-04T12:00:00Z"
    },
    "preprocessing": {
      "status": "completed",
      "completed_at": "2026-01-04T12:01:00Z"
    },
    "ocr": {
      "status": "processing",
      "started_at": "2026-01-04T12:02:00Z"
    },
    "classification": {
      "status": "pending"
    },
    "extraction": {
      "status": "pending"
    },
    "pii_detection": {
      "status": "pending"
    }
  },
  "estimated_completion": "2026-01-04T12:05:00Z"
}
```

### Reviews

#### GET /reviews/queue
Get documents pending review.

**Query Parameters:**
- `document_type` (string): Filter by document type
- `priority` (string): Filter by priority (high, medium, low)
- `assigned_to` (integer): Filter by assigned reviewer
- `min_confidence` (number): Minimum confidence score
- `page` (integer): Page number
- `limit` (integer): Items per page

**Request:**
```http
GET /reviews/queue?priority=high&min_confidence=0.7&page=1&limit=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "doc_789",
      "filename": "pan_card.pdf",
      "document_type": "pan",
      "confidence_score": 0.65,
      "priority": "high",
      "assigned_to": null,
      "created_at": "2026-01-04T12:00:00Z",
      "extracted_data": {
        "pan_number": "ABCDE1234F",
        "name": "JOHN DOE"
      },
      "flags": [
        "low_confidence",
        "missing_dob"
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "total_pages": 3
  }
}
```

#### POST /documents/{document_id}/review
Submit a review decision for a document.

**Request:**
```http
POST /documents/doc_789/review
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "decision": "approved",
  "comments": "Document verified and approved",
  "corrections": {
    "name": "JOHN DOE",
    "pan_number": "ABCDE1234F"
  },
  "confidence_override": 0.95
}
```

**Response (200 OK):**
```json
{
  "review_id": "review_456",
  "document_id": "doc_789",
  "decision": "approved",
  "reviewer_id": 1,
  "reviewer_name": "Jane Smith",
  "comments": "Document verified and approved",
  "created_at": "2026-01-04T12:10:00Z",
  "document_status": "approved"
}
```

**Response (400 Bad Request):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid review decision",
    "details": {
      "decision": "Must be one of: approved, rejected, needs_more_info"
    }
  }
}
```

#### GET /reviews/{review_id}
Get details of a specific review.

**Request:**
```http
GET /reviews/review_456
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "id": "review_456",
  "document_id": "doc_789",
  "reviewer_id": 1,
  "reviewer_name": "Jane Smith",
  "decision": "approved",
  "comments": "Document verified and approved",
  "corrections": {
    "name": "JOHN DOE",
    "pan_number": "ABCDE1234F"
  },
  "confidence_override": 0.95,
  "original_confidence": 0.65,
  "created_at": "2026-01-04T12:10:00Z",
  "document": {
    "id": "doc_789",
    "filename": "pan_card.pdf",
    "document_type": "pan",
    "status": "approved"
  }
}
```

### Dashboard

#### GET /dashboard/stats
Get dashboard statistics.

**Request:**
```http
GET /dashboard/stats
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "overview": {
    "total_documents": 1500,
    "pending_documents": 45,
    "processing_documents": 12,
    "completed_documents": 1443,
    "approval_rate": 0.92,
    "average_processing_time": 1800
  },
  "today": {
    "uploaded": 125,
    "processed": 118,
    "approved": 108,
    "rejected": 10,
    "average_time": 1650
  },
  "queue_status": {
    "high_priority": 8,
    "medium_priority": 25,
    "low_priority": 12,
    "total": 45
  },
  "performance": {
    "ocr_accuracy": 0.95,
    "classification_accuracy": 0.98,
    "extraction_accuracy": 0.94,
    "automation_rate": 0.82
  },
  "trends": {
    "daily_volume": [
      {"date": "2026-01-01", "count": 120},
      {"date": "2026-01-02", "count": 135},
      {"date": "2026-01-03", "count": 128},
      {"date": "2026-01-04", "count": 125}
    ],
    "processing_time": [
      {"date": "2026-01-01", "average": 1800},
      {"date": "2026-01-02", "average": 1750},
      {"date": "2026-01-03", "average": 1700},
      {"date": "2026-01-04", "average": 1650}
    ]
  }
}
```

#### GET /dashboard/queue
Get detailed queue information.

**Query Parameters:**
- `group_by` (string): Group by field (document_type, priority, status)

**Request:**
```http
GET /dashboard/queue?group_by=document_type
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "queue_summary": {
    "total": 45,
    "by_priority": {
      "high": 8,
      "medium": 25,
      "low": 12
    },
    "by_document_type": {
      "pan": 20,
      "aadhaar": 15,
      "passport": 7,
      "other": 3
    },
    "by_age": {
      "0-1h": 12,
      "1-4h": 20,
      "4-24h": 10,
      "24h+": 3
    }
  },
  "oldest_documents": [
    {
      "id": "doc_123",
      "filename": "old_pan.pdf",
      "document_type": "pan",
      "created_at": "2026-01-03T08:00:00Z",
      "age_hours": 28
    }
  ],
  "reviewer_workload": [
    {
      "reviewer_id": 1,
      "reviewer_name": "Jane Smith",
      "assigned": 12,
      "completed_today": 8,
      "average_time": 300
    }
  ]
}
```

### Compliance

#### GET /compliance/audit-logs
Retrieve audit logs for compliance tracking.

**Query Parameters:**
- `resource_type` (string): Filter by resource type (document, review, user)
- `resource_id` (string): Filter by resource ID
- `user_id` (integer): Filter by user ID
- `action` (string): Filter by action type
- `from_date` (datetime): Filter by date range (start)
- `to_date` (datetime): Filter by date range (end)
- `page` (integer): Page number
- `limit` (integer): Items per page

**Request:**
```http
GET /compliance/audit-logs?resource_type=document&resource_id=doc_789
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 12345,
      "user_id": 1,
      "user_name": "Jane Smith",
      "action": "document_review",
      "resource_type": "document",
      "resource_id": "doc_789",
      "details": {
        "decision": "approved",
        "confidence_override": 0.95,
        "previous_status": "pending_review",
        "new_status": "approved"
      },
      "ip_address": "192.168.1.100",
      "user_agent": "Mozilla/5.0...",
      "created_at": "2026-01-04T12:10:00Z"
    },
    {
      "id": 12344,
      "user_id": 2,
      "user_name": "System",
      "action": "pii_redaction",
      "resource_type": "document",
      "resource_id": "doc_789",
      "details": {
        "pii_detected": 5,
        "redaction_types": ["PAN", "NAME"],
        "redacted_fields": ["pan_number", "name"]
      },
      "ip_address": null,
      "user_agent": "KYC-System/1.0",
      "created_at": "2026-01-04T12:04:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 25,
    "total_pages": 2
  }
}
```

#### GET /compliance/reports
Generate compliance reports.

**Query Parameters:**
- `report_type` (string): Type of report (audit_summary, pii_handling, decision_log)
- `from_date` (datetime): Report start date
- `to_date` (datetime): Report end date
- `format` (string): Output format (json, csv, pdf)

**Request:**
```http
GET /compliance/reports?report_type=audit_summary&from_date=2026-01-01&to_date=2026-01-04&format=json
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "report_id": "rpt_789",
  "report_type": "audit_summary",
  "period": {
    "from": "2026-01-01T00:00:00Z",
    "to": "2026-01-04T23:59:59Z"
  },
  "generated_at": "2026-01-04T12:30:00Z",
  "generated_by": {
    "user_id": 1,
    "user_name": "Jane Smith"
  },
  "summary": {
    "total_documents": 500,
    "total_reviews": 485,
    "approval_rate": 0.92,
    "average_processing_time": 1800,
    "pii_redactions": 1250,
    "compliance_score": 0.98
  },
  "details": {
    "document_types": {
      "pan": 250,
      "aadhaar": 200,
      "passport": 50
    },
    "decisions": {
      "approved": 450,
      "rejected": 35,
      "needs_more_info": 15
    },
    "pii_types": {
      "PAN": 250,
      "Aadhaar": 200,
      "Name": 500,
      "Address": 200
    }
  },
  "download_url": "/api/v1/compliance/reports/rpt_789/download"
}
```

### Users

#### GET /users
List system users (admin only).

**Query Parameters:**
- `role` (string): Filter by role
- `status` (string): Filter by status (active, inactive)
- `page` (integer): Page number
- `limit` (integer): Items per page

**Request:**
```http
GET /users?role=compliance_officer&status=active
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "jane.smith@example.com",
      "name": "Jane Smith",
      "role": "compliance_officer",
      "status": "active",
      "last_login": "2026-01-04T11:30:00Z",
      "created_at": "2025-06-15T09:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "total_pages": 1
  }
}
```

#### GET /users/{user_id}
Get user profile.

**Request:**
```http
GET /users/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "jane.smith@example.com",
  "name": "Jane Smith",
  "role": "compliance_officer",
  "status": "active",
  "permissions": [
    "documents:read",
    "documents:review",
    "reports:read"
  ],
  "profile": {
    "phone": "+91 9876543210",
    "department": "Compliance",
    "employee_id": "EMP001"
  },
  "statistics": {
    "documents_reviewed": 250,
    "average_review_time": 300,
    "approval_rate": 0.91
  },
  "created_at": "2025-06-15T09:00:00Z",
  "updated_at": "2026-01-04T10:00:00Z"
}
```

#### POST /users
Create a new user (admin only).

**Request:**
```http
POST /users
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "email": "new.user@example.com",
  "name": "New User",
  "role": "customer_service",
  "password": "securepassword123",
  "profile": {
    "phone": "+91 9876543211",
    "department": "Customer Service",
    "employee_id": "EMP002"
  }
}
```

**Response (201 Created):**
```json
{
  "id": 2,
  "email": "new.user@example.com",
  "name": "New User",
  "role": "customer_service",
  "status": "active",
  "created_at": "2026-01-04T12:00:00Z"
}
```

## Webhooks

### Webhook Events

The system can send webhook notifications for the following events:

#### document.uploaded
Triggered when a document is uploaded.

**Payload:**
```json
{
  "event": "document.uploaded",
  "timestamp": "2026-01-04T12:00:00Z",
  "data": {
    "document_id": "doc_789",
    "filename": "pan_card.pdf",
    "customer_id": "CUST123",
    "uploaded_by": 1
  }
}
```

#### document.processed
Triggered when document processing is complete.

**Payload:**
```json
{
  "event": "document.processed",
  "timestamp": "2026-01-04T12:05:00Z",
  "data": {
    "document_id": "doc_789",
    "status": "completed",
    "document_type": "pan",
    "confidence_score": 0.95,
    "processing_time": 300
  }
}
```

#### document.reviewed
Triggered when a document review is completed.

**Payload:**
```json
{
  "event": "document.reviewed",
  "timestamp": "2026-01-04T12:10:00Z",
  "data": {
    "document_id": "doc_789",
    "review_id": "review_456",
    "decision": "approved",
    "reviewer_id": 1,
    "reviewer_name": "Jane Smith"
  }
}
```

### Webhook Configuration

#### POST /webhooks
Register a new webhook endpoint.

**Request:**
```http
POST /webhooks
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "url": "https://your-server.com/webhook",
  "events": ["document.uploaded", "document.processed"],
  "secret": "your-webhook-secret",
  "active": true
}
```

**Response (201 Created):**
```json
{
  "id": "webhook_123",
  "url": "https://your-server.com/webhook",
  "events": ["document.uploaded", "document.processed"],
  "secret": "whsec_your-webhook-secret",
  "active": true,
  "created_at": "2026-01-04T12:00:00Z"
}
```

## Best Practices

### 1. Error Handling
```javascript
try {
  const response = await fetch('/api/v1/documents', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }
  
  const data = await response.json();
  return data;
} catch (error) {
  console.error('API Error:', error);
  // Handle error appropriately
}
```

### 2. Pagination
```javascript
async function fetchAllDocuments() {
  let page = 1;
  let allDocuments = [];
  
  while (true) {
    const response = await fetch(`/api/v1/documents?page=${page}&limit=100`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    allDocuments = [...allDocuments, ...data.data];
    
    if (!data.pagination.has_next) break;
    page++;
  }
  
  return allDocuments;
}
```

### 3. File Upload
```javascript
async function uploadDocument(file, metadata) {
  const formData = new FormData();
  formData.append('files', file);
  formData.append('metadata', JSON.stringify(metadata));
  
  const response = await fetch('/api/v1/documents/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  return await response.json();
}
```

### 4. Rate Limiting
```javascript
async function makeRequest(url, options = {}) {
  let attempt = 0;
  const maxRetries = 3;
  
  while (attempt < maxRetries) {
    const response = await fetch(url, options);
    
    if (response.status === 429) {
      const retryAfter = response.headers.get('X-RateLimit-Reset');
      const delay = (retryAfter * 1000) - Date.now();
      
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        attempt++;
        continue;
      }
    }
    
    return response;
  }
  
  throw new Error('Max retries exceeded');
}
```

## API Changelog

### Version 1.0.0 (2026-01-04)
- Initial release
- Core document management endpoints
- Authentication and user management
- Review workflow APIs
- Dashboard and reporting
- Compliance tracking

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-04  
**API Version**: 1.0.0  
**Next Review**: 2026-04-04