# System Architecture Documentation

## Architecture Overview

The KYC Compliance System follows a modern, scalable three-tier architecture with clear separation of concerns, enabling independent development, testing, and deployment of components.

## Architectural Principles

### 1. Separation of Concerns
- **Presentation Layer**: React frontend with TypeScript
- **Business Logic Layer**: FastAPI backend services
- **Data Access Layer**: SQLAlchemy ORM with repository pattern
- **Infrastructure Layer**: Database, file storage, external services

### 2. Scalability
- **Horizontal Scaling**: Stateless API services
- **Vertical Scaling**: Database optimization and indexing
- **Load Balancing**: Ready for reverse proxy deployment
- **Caching Strategy**: Redis integration capability

### 3. Security
- **Defense in Depth**: Multiple security layers
- **Zero Trust**: Verify all access requests
- **Least Privilege**: Minimal required permissions
- **Audit Trail**: Comprehensive logging and monitoring

## System Components

### Frontend Architecture

#### Technology Stack
```typescript
{
  "react": "^18.2.0",
  "typescript": "^5.3.3",
  "vite": "^5.0.0",
  "axios": "^1.6.0",
  "tailwindcss": "^3.4.0",
  "recharts": "^2.10.0"
}
```

#### Component Structure
```
frontend/src/
├── components/          # Reusable UI components
├── pages/              # Page-level components
├── hooks/              # Custom React hooks
├── services/           # API service layer
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── assets/             # Static assets
```

#### Key Pages
1. **Dashboard**: Overview of system metrics and queue status
2. **Upload Center**: Document upload and batch processing
3. **Document Review**: Manual review interface for compliance officers
4. **Settings**: System configuration and user management

#### State Management
- **Global State**: React Context API for auth and configuration
- **Local State**: useState/useReducer for component-specific state
- **Server State**: React Query for API data caching and synchronization

### Backend Architecture

#### Technology Stack
```python
{
  "fastapi": "^0.109.0",
  "sqlalchemy": "^2.0.0",
  "pydantic": "^2.5.0",
  "pytesseract": "^0.3.10",
  "presidio-analyzer": "^2.2.0",
  "presidio-anonymizer": "^2.2.0",
  "scikit-learn": "^1.4.0"
}
```

#### Service Layers

##### 1. API Layer (`api/router.py`)
```python
# Core API endpoints
POST   /api/documents/upload      # Upload documents
GET    /api/documents             # List documents
GET    /api/documents/{id}        # Get document details
POST   /api/documents/{id}/review # Submit review decision
GET    /api/dashboard/stats       # Dashboard statistics
POST   /api/auth/login            # User authentication
```

##### 2. Processing Services (`services/`)

**OCR Pipeline** (`ocr_pipeline.py`)
```python
class OCRPipeline:
    def __init__(self):
        self.preprocessor = ImagePreprocessor()
        self.ocr_engine = TesseractEngine()
        self.postprocessor = TextPostprocessor()
    
    def process(self, image_path: str) -> OCRResult:
        # 1. Image preprocessing
        # 2. OCR text extraction
        # 3. Text post-processing
        # 4. Confidence scoring
        return OCRResult
```

**Document Classifier** (`classifier.py`)
```python
class DocumentClassifier:
    def __init__(self):
        self.model = load_classification_model()
        self.features = DocumentFeatures()
    
    def classify(self, ocr_result: OCRResult) -> DocumentType:
        # Extract features from OCR result
        # Apply ML model
        # Return document type with confidence
        return DocumentType
```

**PII Engine** (`presidio_engine.py`)
```python
class PresidioEngine:
    def __init__(self):
        self.analyzer = AnalyzerEngine()
        self.anonymizer = AnonymizerEngine()
    
    def detect_and_redact(self, text: str) -> RedactedText:
        # Analyze text for PII
        # Generate redaction plan
        # Apply redactions
        return RedactedText
```

##### 3. Data Access Layer (`database/`)

**Models** (`models.py`)
```python
class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True)
    filename = Column(String)
    document_type = Column(String)
    file_path = Column(String)
    ocr_text = Column(Text)
    extracted_data = Column(JSON)
    status = Column(String)
    created_at = Column(DateTime)
    reviewed_by = Column(Integer, ForeignKey("users.id"))
```

**Repository Pattern**
```python
class DocumentRepository:
    def __init__(self, session: Session):
        self.session = session
    
    def create(self, document: Document) -> Document:
        # Create new document record
    
    def get_by_id(self, id: int) -> Document:
        # Retrieve document by ID
    
    def update(self, document: Document) -> Document:
        # Update document record
    
    def list(self, filters: Dict) -> List[Document]:
        # List documents with filters
```

### Database Architecture

#### Schema Design
```sql
-- Core Tables
users (id, email, role, created_at)
documents (id, filename, type, status, created_at)
document_versions (id, document_id, version, data, created_at)
reviews (id, document_id, user_id, decision, comments, created_at)
audit_logs (id, user_id, action, resource, timestamp)

-- Supporting Tables
document_types (id, name, schema, validation_rules)
extraction_templates (id, document_type_id, template_data)
pii_patterns (id, pattern, replacement, priority)
```

#### Indexing Strategy
```sql
-- Performance indexes
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created_at ON documents(created_at);
CREATE INDEX idx_documents_type ON documents(document_type);
CREATE INDEX idx_reviews_document_id ON reviews(document_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
```

## Data Flow Architecture

### Document Processing Pipeline

```
1. Upload Phase
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │   Client    │───►│  API Layer  │───►│ File Store  │
   │             │    │             │    │             │
   │ • Select    │    │ • Validate  │    │ • Store     │
   │ • Upload    │    │ • Save      │    │ • Generate  │
   │ • Progress  │    │ • Respond   │    │   Path      │
   └─────────────┘    └─────────────┘    └─────────────┘

2. Processing Phase
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │ File Store  │───►│OCR Pipeline │───►│ Classifier  │
   │             │    │             │    │             │
   │ • Retrieve  │    │ • Preprocess│    │ • Identify  │
   │ • Convert   │    │ • Extract   │    │ • Validate  │
   │ • Queue     │    │ • Postprocess│   │ • Route     │
   └─────────────┘    └─────────────┘    └─────────────┘

3. Analysis Phase
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │ Classifier  │───►│  PII Engine │───►│  Database   │
   │             │    │             │    │             │
   │ • Features  │    │ • Detect    │    │ • Store     │
   │ • Score     │    │ • Redact    │    │ • Index     │
   │ • Template  │    │ • Mask      │    │ • Notify    │
   └─────────────┘    └─────────────┘    └─────────────┘

4. Review Phase
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │  Database   │───►│Review Queue │───►│  Frontend   │
   │             │    │             │    │             │
   │ • Query     │    │ • Prioritize│    │ • Display   │
   │ • Fetch     │    │ • Assign    │    │ • Interact  │
   │ • Update    │    │ • Track     │    │ • Submit    │
   └─────────────┘    └─────────────┘    └─────────────┘
```

### API Request Flow

```
HTTP Request
    │
    ▼
┌─────────────────┐
│  Middleware     │
│ • CORS          │
│ • Auth          │
│ • Logging       │
└─────────────────┘
    │
    ▼
┌─────────────────┐
│  Router         │
│ • Path Match    │
│ • Method Match  │
│ • Validation    │
└─────────────────┘
    │
    ▼
┌─────────────────┐
│  Controller     │
│ • Business      │
│   Logic         │
│ • Service Call  │
└─────────────────┘
    │
    ▼
┌─────────────────┐
│  Service        │
│ • Processing    │
│ • Orchestration │
└─────────────────┘
    │
    ▼
┌─────────────────┐
│  Repository     │
│ • Data Access   │
│ • ORM           │
└─────────────────┘
    │
    ▼
┌─────────────────┐
│  Database       │
│ • Query         │
│ • Transaction   │
└─────────────────┘
    │
    ▼
HTTP Response
```

## Security Architecture

### Authentication & Authorization

#### JWT-Based Authentication
```python
class AuthenticationService:
    def authenticate(self, email: str, password: str) -> TokenPair:
        # Validate credentials
        # Generate JWT tokens
        # Return access and refresh tokens
    
    def validate_token(self, token: str) -> UserClaims:
        # Verify token signature
        # Extract claims
        # Validate expiration
        return UserClaims
```

#### Role-Based Access Control
```python
class PermissionService:
    ROLES = {
        "admin": ["*"],
        "compliance_officer": ["documents:read", "documents:review", "reports:read"],
        "customer_service": ["documents:read", "documents:upload"],
        "auditor": ["documents:read", "audit_logs:read"]
    }
    
    def check_permission(self, user: User, resource: str, action: str) -> bool:
        # Check user role permissions
        # Validate resource ownership
        # Return authorization decision
```

### Data Protection

#### Encryption at Rest
```python
class EncryptionService:
    def encrypt(self, plaintext: str, key: str) -> str:
        # AES-256 encryption
        # Key derivation
        # Return ciphertext
    
    def decrypt(self, ciphertext: str, key: str) -> str:
        # Verify integrity
        # Decrypt data
        # Return plaintext
```

#### PII Redaction
```python
class PIIRedactionService:
    def redact(self, text: str, policy: RedactionPolicy) -> str:
        # Detect PII entities
        # Apply redaction rules
        # Generate audit trail
        return redacted_text
```

## Performance Architecture

### Caching Strategy

#### Multi-Level Caching
```python
class CacheService:
    LEVELS = {
        "L1": "In-memory (Redis)",      # Hot data
        "L2": "Database query cache",   # Warm data
        "L3": "CDN/Static assets"       # Cold data
    }
    
    def get(self, key: str, level: str) -> Any:
        # Check cache level
        # Return cached value or miss
    
    def set(self, key: str, value: Any, level: str, ttl: int) -> None:
        # Store in cache level
        # Set expiration
```

### Database Optimization

#### Connection Pooling
```python
class DatabasePool:
    def __init__(self):
        self.engine = create_engine(
            DATABASE_URL,
            pool_size=20,
            max_overflow=30,
            pool_timeout=30
        )
```

#### Query Optimization
```python
# Use eager loading to avoid N+1 queries
documents = session.query(Document)\
    .options(joinedload(Document.reviews))\
    .options(joinedload(Document.versions))\
    .all()
```

## Deployment Architecture

### Container Structure

#### Docker Compose
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
  
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://...
      - REDIS_URL=redis://...
    depends_on:
      - database
      - redis
  
  database:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
```

### Environment Configuration

#### Environment Variables
```bash
# Application
APP_ENV=production
APP_DEBUG=false
APP_URL=https://kyc.example.com

# Database
DATABASE_URL=postgresql://user:pass@host:5432/kyc_db
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://host:6379/0

# Security
JWT_SECRET_KEY=your-secret-key
ENCRYPTION_KEY=your-encryption-key

# External Services
OCR_API_KEY=your-ocr-api-key
```

## Monitoring & Observability

### Logging Strategy

#### Structured Logging
```python
import structlog

logger = structlog.get_logger()

logger.info("document_processed",
    document_id=doc_id,
    document_type=doc_type,
    processing_time=processing_time,
    confidence_score=confidence_score
)
```

### Metrics Collection

#### Key Metrics
```python
class MetricsCollector:
    METRICS = {
        "documents_processed_total": Counter,
        "documents_processing_duration": Histogram,
        "ocr_accuracy_score": Gauge,
        "pii_detection_rate": Gauge,
        "api_request_duration": Histogram,
        "database_query_duration": Histogram
    }
```

### Health Checks

#### System Health
```python
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": check_database(),
        "redis": check_redis(),
        "ocr_service": check_ocr_service(),
        "timestamp": datetime.utcnow()
    }
```

## Scalability Considerations

### Horizontal Scaling

#### Load Balancing
```nginx
upstream backend_servers {
    server backend1:8000;
    server backend2:8000;
    server backend3:8000;
}

server {
    listen 80;
    server_name api.kyc.example.com;
    
    location / {
        proxy_pass http://backend_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Database Scaling

#### Read Replicas
```python
class ReadOnlySession(Session):
    def __init__(self):
        super().__init__(bind=replica_engine)
```

#### Sharding Strategy
```python
class ShardedDatabase:
    def get_shard(self, document_id: int) -> str:
        # Route to shard based on document ID
        shard_number = document_id % NUM_SHARDS
        return f"shard_{shard_number}"
```

## Conclusion

The system architecture is designed for scalability, security, and maintainability. The clear separation of concerns, combined with modern technology choices and best practices, ensures the system can handle enterprise-scale KYC processing while maintaining high performance and regulatory compliance.

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-04  
**Next Review**: 2026-04-04