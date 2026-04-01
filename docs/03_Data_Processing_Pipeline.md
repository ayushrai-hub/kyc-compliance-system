# Data Processing Pipeline Documentation

## Pipeline Overview

The KYC Compliance System implements a sophisticated multi-stage data processing pipeline that transforms raw document uploads into structured, validated, and compliance-ready data. The pipeline is designed for high accuracy, scalability, and regulatory compliance.

## Pipeline Architecture

### High-Level Flow

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Upload    │───►│ Preprocessing│───►│    OCR      │───►│ Classification│
│   Stage     │    │    Stage     │    │   Stage     │    │    Stage     │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                   │
                                                                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Review    │◄───│  Storage    │◄───│  PII        │◄───│ Extraction  │
│   Stage     │    │  & Indexing │    │  Redaction  │    │   Stage     │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

## Stage 1: Document Upload

### Input Validation

```python
class UploadValidator:
    ALLOWED_TYPES = {
        'application/pdf': '.pdf',
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/tiff': '.tiff'
    }
    
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    
    def validate(self, file: UploadFile) -> ValidationResult:
        # Check file type
        if file.content_type not in self.ALLOWED_TYPES:
            raise ValidationError("Unsupported file type")
        
        # Check file size
        file_size = len(file.file.read())
        if file_size > self.MAX_FILE_SIZE:
            raise ValidationError("File too large")
        
        # Check for malware (integrate with antivirus)
        self.scan_for_malware(file)
        
        return ValidationResult(is_valid=True, file_info=file_info)
```

### File Storage Strategy

```python
class DocumentStorageService:
    def store(self, file: UploadFile, metadata: DocumentMetadata) -> StorageResult:
        # Generate unique filename
        filename = self.generate_filename(metadata)
        
        # Determine storage path
        storage_path = self.get_storage_path(metadata.document_type)
        
        # Store file
        file_path = os.path.join(storage_path, filename)
        with open(file_path, 'wb') as f:
            f.write(file.file.read())
        
        # Create thumbnail for preview
        self.create_thumbnail(file_path)
        
        # Store metadata in database
        document_record = self.create_document_record(metadata, file_path)
        
        return StorageResult(
            document_id=document_record.id,
            file_path=file_path,
            thumbnail_path=thumbnail_path
        )
```

### Metadata Extraction

```python
class MetadataExtractor:
    def extract(self, file: UploadFile) -> DocumentMetadata:
        # Extract EXIF data for images
        exif_data = self.extract_exif(file)
        
        # Extract PDF metadata
        if file.content_type == 'application/pdf':
            pdf_metadata = self.extract_pdf_metadata(file)
        
        # Generate file hash for integrity
        file_hash = self.generate_file_hash(file)
        
        return DocumentMetadata(
            original_filename=file.filename,
            file_size=len(file.file.read()),
            content_type=file.content_type,
            uploaded_at=datetime.utcnow(),
            file_hash=file_hash,
            exif_data=exif_data,
            pdf_metadata=pdf_metadata
        )
```

## Stage 2: Image Preprocessing

### Preprocessing Pipeline

```python
class ImagePreprocessor:
    def preprocess(self, image_path: str) -> PreprocessedImage:
        # Load image
        image = cv2.imread(image_path)
        
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Denoise
        denoised = cv2.fastNlMeansDenoising(gray, h=30)
        
        # Deskew
        deskewed = self.deskew(denoised)
        
        # Enhance contrast
        enhanced = self.enhance_contrast(deskewed)
        
        # Binarize
        binary = cv2.threshold(enhanced, 0, 255, 
                              cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
        
        # Remove noise
        cleaned = self.remove_noise(binary)
        
        return PreprocessedImage(
            image=cleaned,
            original_dimensions=image.shape,
            processing_steps=[
                'grayscale_conversion',
                'denoising',
                'deskewing',
                'contrast_enhancement',
                'binarization',
                'noise_removal'
            ]
        )
```

### Quality Assessment

```python
class QualityAssessor:
    QUALITY_METRICS = {
        'resolution': {'min': 150, 'unit': 'dpi'},
        'blur_threshold': 100,
        'brightness_range': (50, 200),
        'contrast_range': (50, 255)
    }
    
    def assess(self, image: np.ndarray) -> QualityReport:
        # Calculate resolution
        resolution = self.calculate_resolution(image)
        
        # Detect blur
        blur_score = self.detect_blur(image)
        
        # Check brightness
        brightness = self.calculate_brightness(image)
        
        # Check contrast
        contrast = self.calculate_contrast(image)
        
        # Generate quality score
        quality_score = self.calculate_quality_score(
            resolution, blur_score, brightness, contrast
        )
        
        return QualityReport(
            quality_score=quality_score,
            metrics={
                'resolution': resolution,
                'blur_score': blur_score,
                'brightness': brightness,
                'contrast': contrast
            },
            recommendations=self.generate_recommendations(quality_score)
        )
```

### Format Conversion

```python
class FormatConverter:
    def convert_to_ocr_format(self, image: np.ndarray) -> bytes:
        # Convert to PNG for lossless quality
        _, buffer = cv2.imencode('.png', image)
        
        # Optimize for OCR
        optimized = self.optimize_for_ocr(buffer)
        
        return optimized.tobytes()
```

## Stage 3: OCR Processing

### Tesseract Integration

```python
class TesseractEngine:
    def __init__(self):
        self.config = {
            'lang': 'eng',
            'psm': 6,  # Assume uniform block of text
            'oem': 3,  # Default, based on what's available
            'tessdata_dir': '/path/to/tessdata'
        }
    
    def extract_text(self, image: bytes) -> OCRResult:
        # Convert bytes to PIL Image
        image = Image.open(io.BytesIO(image))
        
        # Run Tesseract
        data = pytesseract.image_to_data(
            image, 
            config=self.config_string(),
            output_type=pytesseract.Output.DICT
        )
        
        # Process results
        ocr_result = self.process_tesseract_output(data)
        
        return ocr_result
    
    def config_string(self) -> str:
        return f"--oem {self.config['oem']} --psm {self.config['psm']}"
```

### Post-Processing

```python
class OCRPostProcessor:
    def process(self, ocr_result: OCRResult) -> OCRResult:
        # Combine text blocks
        text = self.combine_text_blocks(ocr_result)
        
        # Correct common OCR errors
        text = self.correct_common_errors(text)
        
        # Fix formatting
        text = self.fix_formatting(text)
        
        # Validate extracted data
        validation = self.validate_extracted_data(text)
        
        return OCRResult(
            text=text,
            confidence=ocr_result.confidence,
            bounding_boxes=ocr_result.bounding_boxes,
            validation_errors=validation.errors,
            corrected_text=text
        )
```

### Confidence Scoring

```python
class ConfidenceScorer:
    def calculate(self, ocr_result: OCRResult) -> ConfidenceScore:
        # Base confidence from Tesseract
        base_confidence = ocr_result.confidence
        
        # Adjust for document quality
        quality_factor = self.calculate_quality_factor(ocr_result)
        
        # Adjust for text clarity
        clarity_factor = self.calculate_clarity_factor(ocr_result)
        
        # Final confidence
        final_confidence = base_confidence * quality_factor * clarity_factor
        
        return ConfidenceScore(
            overall=final_confidence,
            components={
                'base': base_confidence,
                'quality': quality_factor,
                'clarity': clarity_factor
            },
            level=self.confidence_level(final_confidence)
        )
```

## Stage 4: Document Classification

### Feature Extraction

```python
class DocumentFeatureExtractor:
    def extract(self, ocr_result: OCRResult) -> DocumentFeatures:
        # Text features
        text_features = self.extract_text_features(ocr_result.text)
        
        # Layout features
        layout_features = self.extract_layout_features(ocr_result.bounding_boxes)
        
        # Keyword features
        keyword_features = self.extract_keyword_features(ocr_result.text)
        
        # Format features
        format_features = self.extract_format_features(ocr_result.text)
        
        return DocumentFeatures(
            text=text_features,
            layout=layout_features,
            keywords=keyword_features,
            format=format_features,
            combined=self.combine_features(
                text_features, layout_features, 
                keyword_features, format_features
            )
        )
```

### Classification Model

```python
class DocumentClassifier:
    def __init__(self):
        self.model = self.load_model()
        self.label_encoder = self.load_label_encoder()
    
    def classify(self, features: DocumentFeatures) -> ClassificationResult:
        # Prepare features for model
        X = self.prepare_features(features)
        
        # Get predictions
        probabilities = self.model.predict_proba(X)[0]
        
        # Get top predictions
        top_indices = probabilities.argsort()[-3:][::-1]
        
        # Create result
        predictions = []
        for idx in top_indices:
            predictions.append({
                'document_type': self.label_encoder.inverse_transform([idx])[0],
                'confidence': probabilities[idx],
                'label': idx
            })
        
        return ClassificationResult(
            primary_prediction=predictions[0],
            all_predictions=predictions,
            model_version=self.model_version,
            features_used=features.combined
        )
```

### Rule-Based Validation

```python
class ClassificationValidator:
    VALIDATION_RULES = {
        'PAN': {
            'required_keywords': ['Income Tax', 'Permanent Account Number'],
            'pattern': r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$',
            'min_confidence': 0.7
        },
        'Aadhaar': {
            'required_keywords': ['Aadhaar', 'UIDAI'],
            'pattern': r'^\d{4}\s\d{4}\s\d{4}$',
            'min_confidence': 0.7
        },
        'Passport': {
            'required_keywords': ['Passport', 'Republic of India'],
            'pattern': r'^[A-Z][0-9]{7}$',
            'min_confidence': 0.8
        }
    }
    
    def validate(self, classification: ClassificationResult, ocr_text: str) -> ValidationResult:
        doc_type = classification.primary_prediction['document_type']
        rules = self.VALIDATION_RULES.get(doc_type, {})
        
        # Check required keywords
        keywords_present = self.check_keywords(ocr_text, rules.get('required_keywords', []))
        
        # Check pattern
        pattern_valid = self.check_pattern(ocr_text, rules.get('pattern', ''))
        
        # Check confidence
        confidence_valid = classification.primary_prediction['confidence'] >= rules.get('min_confidence', 0)
        
        return ValidationResult(
            is_valid=keywords_present and pattern_valid and confidence_valid,
            checks={
                'keywords': keywords_present,
                'pattern': pattern_valid,
                'confidence': confidence_valid
            },
            errors=self.generate_errors(keywords_present, pattern_valid, confidence_valid)
        )
```

## Stage 5: Data Extraction

### Template-Based Extraction

```python
class TemplateExtractor:
    def __init__(self):
        self.templates = self.load_templates()
    
    def extract(self, ocr_result: OCRResult, document_type: str) -> ExtractedData:
        # Get template for document type
        template = self.templates.get(document_type)
        
        if not template:
            raise ValueError(f"No template found for {document_type}")
        
        # Extract fields using template
        extracted_fields = {}
        for field_name, field_config in template.fields.items():
            value = self.extract_field(ocr_result.text, field_config)
            extracted_fields[field_name] = value
        
        # Validate extracted data
        validation = self.validate_extraction(extracted_fields, template.validation_rules)
        
        return ExtractedData(
            document_type=document_type,
            fields=extracted_fields,
            validation_errors=validation.errors,
            confidence=validation.confidence
        )
```

### Regex-Based Extraction

```python
class RegexExtractor:
    PATTERNS = {
        'PAN': {
            'pan_number': r'([A-Z]{5}[0-9]{4}[A-Z]{1})',
            'name': r'Name[:\s]+([A-Z\s]+)',
            'father_name': r'Father\'?s?\s+Name[:\s]+([A-Z\s]+)',
            'date_of_birth': r'(\d{2}/\d{2}/\d{4})'
        },
        'Aadhaar': {
            'aadhaar_number': r'(\d{4}\s\d{4}\s\d{4})',
            'name': r'Name[:\s]+([A-Za-z\s]+)',
            'address': r'Address[:\s]+(.+?)(?=Date|$)',
            'date_of_birth': r'(\d{2}/\d{2}/\d{4})'
        }
    }
    
    def extract(self, text: str, document_type: str) -> Dict[str, str]:
        patterns = self.PATTERNS.get(document_type, {})
        extracted = {}
        
        for field_name, pattern in patterns.items():
            match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
            if match:
                extracted[field_name] = match.group(1).strip()
        
        return extracted
```

### NLP-Based Extraction

```python
class NLPExtractor:
    def __init__(self):
        self.nlp = spacy.load("en_core_web_sm")
        self.ner = self.nlp.get_pipe("ner")
    
    def extract(self, text: str) -> NLPExtraction:
        # Process text with spaCy
        doc = self.nlp(text)
        
        # Extract entities
        entities = {
            'PERSON': [],
            'DATE': [],
            'ADDRESS': [],
            'ID_NUMBER': []
        }
        
        for ent in doc.ents:
            if ent.label_ in entities:
                entities[ent.label_].append(ent.text)
        
        # Extract relationships
        relationships = self.extract_relationships(doc)
        
        return NLPExtraction(
            entities=entities,
            relationships=relationships,
            confidence=self.calculate_nlp_confidence(doc)
        )
```

## Stage 6: PII Detection & Redaction

### PII Detection

```python
class PIIDetector:
    def __init__(self):
        self.analyzer = AnalyzerEngine()
        self.recognizers = self.load_custom_recognizers()
    
    def detect(self, text: str) -> PIIDetectionResult:
        # Analyze text
        results = self.analyzer.analyze(
            text=text,
            language='en',
            recognizers=self.recognizers
        )
        
        # Categorize findings
        findings = {
            'personal_identifiers': [],
            'contact_information': [],
            'financial_information': [],
            'government_identifiers': []
        }
        
        for result in results:
            category = self.categorize_pii(result.entity_type)
            findings[category].append({
                'text': text[result.start:result.end],
                'entity_type': result.entity_type,
                'score': result.score,
                'start': result.start,
                'end': result.end
            })
        
        return PIIDetectionResult(
            findings=findings,
            total_count=len(results),
            high_risk_count=self.count_high_risk(results),
            recommendations=self.generate_recommendations(findings)
        )
```

### Redaction Engine

```python
class RedactionEngine:
    REDACTION_STRATEGIES = {
        'PAN': '[REDACTED_PAN]',
        'Aadhaar': '[REDACTED_AADHAAR]',
        'PHONE_NUMBER': '[REDACTED_PHONE]',
        'EMAIL_ADDRESS': '[REDACTED_EMAIL]',
        'PERSON': '[REDACTED_NAME]',
        'ADDRESS': '[REDACTED_ADDRESS]',
        'DATE_TIME': '[REDACTED_DATE]',
        'DEFAULT': '[REDACTED]'
    }
    
    def redact(self, text: str, detection_result: PIIDetectionResult) -> RedactedText:
        # Sort findings by position (reverse order to maintain indices)
        findings_sorted = sorted(
            [finding for category in detection_result.findings.values() 
             for finding in category],
            key=lambda x: x['start'],
            reverse=True
        )
        
        # Apply redactions
        redacted_text = text
        redaction_log = []
        
        for finding in findings_sorted:
            replacement = self.REDACTION_STRATEGIES.get(
                finding['entity_type'], 
                self.REDACTION_STRATEGIES['DEFAULT']
            )
            
            redacted_text = (
                redacted_text[:finding['start']] + 
                replacement + 
                redacted_text[finding['end']:]
            )
            
            redaction_log.append({
                'original_text': finding['text'],
                'entity_type': finding['entity_type'],
                'replacement': replacement,
                'position': finding['start']
            })
        
        return RedactedText(
            text=redacted_text,
            redaction_log=redaction_log,
            redaction_count=len(redaction_log),
            original_text=text
        )
```

### Compliance Checking

```python
class ComplianceChecker:
    COMPLIANCE_RULES = {
        'RBI': {
            'required_redactions': ['PAN', 'Aadhaar', 'PHONE_NUMBER', 'ADDRESS'],
            'retention_period': 5,  # years
            'encryption_required': True
        },
        'GDPR': {
            'required_redactions': ['PERSON', 'EMAIL_ADDRESS', 'ADDRESS', 'DATE_TIME'],
            'retention_period': 3,  # years
            'encryption_required': True,
            'right_to_erasure': True
        }
    }
    
    def check(self, redacted_text: RedactedText, jurisdiction: str) -> ComplianceReport:
        rules = self.COMPLIANCE_RULES.get(jurisdiction, {})
        
        # Check required redactions
        redaction_compliance = self.check_redaction_compliance(
            redacted_text.redaction_log,
            rules.get('required_redactions', [])
        )
        
        # Check data minimization
        minimization_compliance = self.check_data_minimization(redacted_text)
        
        # Generate compliance score
        compliance_score = self.calculate_compliance_score(
            redaction_compliance, minimization_compliance
        )
        
        return ComplianceReport(
            jurisdiction=jurisdiction,
            compliance_score=compliance_score,
            checks={
                'redaction': redaction_compliance,
                'minimization': minimization_compliance
            },
            violations=self.identify_violations(redaction_compliance, minimization_compliance),
            recommendations=self.generate_compliance_recommendations(compliance_score)
        )
```

## Stage 7: Storage & Indexing

### Database Storage

```python
class DocumentStorageService:
    def store(self, processed_document: ProcessedDocument) -> StorageResult:
        # Store main document record
        document = Document(
            filename=processed_document.filename,
            document_type=processed_document.document_type,
            file_path=processed_document.file_path,
            ocr_text=processed_document.ocr_text,
            extracted_data=processed_document.extracted_data.dict(),
            pii_redacted=processed_document.redacted_text.text,
            confidence_score=processed_document.confidence_score,
            status='processed',
            created_at=datetime.utcnow()
        )
        
        session.add(document)
        session.commit()
        
        # Store document version
        version = DocumentVersion(
            document_id=document.id,
            version=1,
            data=processed_document.dict(),
            created_at=datetime.utcnow()
        )
        
        session.add(version)
        
        # Create search index
        self.create_search_index(document, processed_document)
        
        return StorageResult(
            document_id=document.id,
            version_id=version.id,
            search_index_created=True
        )
```

### Search Indexing

```python
class SearchIndexService:
    def create_index(self, document: Document, processed_data: ProcessedDocument):
        # Create full-text search index
        index_entry = SearchIndex(
            document_id=document.id,
            document_type=document.document_type,
            searchable_text=self.create_searchable_text(processed_data),
            metadata={
                'confidence': processed_data.confidence_score,
                'extracted_fields': list(processed_data.extracted_data.fields.keys()),
                'pii_count': processed_data.redacted_text.redaction_count
            },
            indexed_at=datetime.utcnow()
        )
        
        session.add(index_entry)
        session.commit()
    
    def create_searchable_text(self, processed_data: ProcessedData) -> str:
        # Combine all text fields for full-text search
        components = [
            processed_data.ocr_text,
            ' '.join(processed_data.extracted_data.fields.values()),
            processed_data.document_type
        ]
        
        return ' '.join(components)
```

### File Storage

```python
class FileStorageService:
    STORAGE_STRUCTURE = {
        'original': '/storage/documents/originals/{document_type}/{document_id}/',
        'processed': '/storage/documents/processed/{document_type}/{document_id}/',
        'thumbnails': '/storage/documents/thumbnails/{document_type}/{document_id}/',
        'redacted': '/storage/documents/redacted/{document_type}/{document_id}/'
    }
    
    def store_files(self, document_id: int, files: DocumentFiles):
        # Store original file
        original_path = self.STORAGE_STRUCTURE['original'].format(
            document_type=files.document_type,
            document_id=document_id
        )
        self.save_file(files.original, original_path)
        
        # Store processed image
        processed_path = self.STORAGE_STRUCTURE['processed'].format(
            document_type=files.document_type,
            document_id=document_id
        )
        self.save_file(files.processed, processed_path)
        
        # Store thumbnail
        thumbnail_path = self.STORAGE_STRUCTURE['thumbnails'].format(
            document_type=files.document_type,
            document_id=document_id
        )
        self.save_file(files.thumbnail, thumbnail_path)
        
        # Store redacted version
        redacted_path = self.STORAGE_STRUCTURE['redacted'].format(
            document_type=files.document_type,
            document_id=document_id
        )
        self.save_file(files.redacted, redacted_path)
```

## Stage 8: Review & Approval

### Review Queue Management

```python
class ReviewQueueService:
    def get_queue(self, filters: ReviewFilters) -> ReviewQueue:
        # Base query
        query = session.query(Document).filter(
            Document.status == 'processed'
        )
        
        # Apply filters
        if filters.document_type:
            query = query.filter(Document.document_type == filters.document_type)
        
        if filters.min_confidence:
            query = query.filter(Document.confidence_score < filters.min_confidence)
        
        if filters.date_range:
            query = query.filter(
                Document.created_at >= filters.date_range.start,
                Document.created_at <= filters.date_range.end
            )
        
        # Order by priority
        query = query.order_by(
            Document.confidence_score.asc(),  # Low confidence first
            Document.created_at.asc()         # Oldest first
        )
        
        # Paginate
        documents = query.offset(filters.offset).limit(filters.limit).all()
        
        return ReviewQueue(
            documents=documents,
            total_count=query.count(),
            page=filters.page,
            page_size=filters.limit
        )
```

### Review Interface Data Preparation

```python
class ReviewDataPreparator:
    def prepare(self, document_id: int) -> ReviewData:
        # Fetch document
        document = session.query(Document).get(document_id)
        
        # Fetch original file
        original_file = self.load_original_file(document.file_path)
        
        # Fetch processed data
        processed_data = self.load_processed_data(document.id)
        
        # Prepare side-by-side view
        review_view = {
            'original_image': self.encode_image(original_file),
            'ocr_text': processed_data.ocr_text,
            'extracted_fields': processed_data.extracted_data.fields,
            'redacted_text': processed_data.redacted_text.text,
            'confidence_scores': {
                'ocr': processed_data.ocr_confidence,
                'classification': processed_data.classification_confidence,
                'extraction': processed_data.extraction_confidence
            },
            'validation_errors': processed_data.validation_errors,
            'pii_findings': processed_data.pii_detection.findings
        }
        
        return ReviewData(
            document=document,
            view=review_view,
            actions=self.get_available_actions(document),
            history=self.get_document_history(document.id)
        )
```

### Decision Recording

```python
class ReviewDecisionService:
    def record_decision(self, decision: ReviewDecision):
        # Create review record
        review = Review(
            document_id=decision.document_id,
            user_id=decision.user_id,
            decision=decision.decision,
            comments=decision.comments,
            confidence_override=decision.confidence_override,
            corrections=decision.corrections.dict() if decision.corrections else None,
            created_at=datetime.utcnow()
        )
        
        session.add(review)
        
        # Update document status
        document = session.query(Document).get(decision.document_id)
        document.status = 'reviewed'
        document.reviewed_by = decision.user_id
        document.reviewed_at = datetime.utcnow()
        
        # Apply corrections if any
        if decision.corrections:
            self.apply_corrections(document, decision.corrections)
        
        # Create audit log
        audit_log = AuditLog(
            user_id=decision.user_id,
            action='document_review',
            resource_type='document',
            resource_id=decision.document_id,
            details={
                'decision': decision.decision,
                'comments': decision.comments,
                'corrections': decision.corrections.dict() if decision.corrections else None
            },
            created_at=datetime.utcnow()
        )
        
        session.add(audit_log)
        session.commit()
        
        return ReviewResult(
            review_id=review.id,
            document_status=document.status,
            audit_log_id=audit_log.id
        )
```

## Pipeline Monitoring & Metrics

### Performance Metrics

```python
class PipelineMetrics:
    def collect(self, pipeline_run: PipelineRun) -> MetricsReport:
        metrics = {
            'processing_time': pipeline_run.end_time - pipeline_run.start_time,
            'ocr_accuracy': pipeline_run.ocr_confidence,
            'classification_accuracy': pipeline_run.classification_confidence,
            'extraction_accuracy': pipeline_run.extraction_confidence,
            'pii_detection_rate': pipeline_run.pii_count / len(pipeline_run.ocr_text.split()),
            'quality_score': pipeline_run.quality_score,
            'stage_timings': pipeline_run.stage_timings
        }
        
        return MetricsReport(
            metrics=metrics,
            benchmarks=self.get_benchmarks(),
            anomalies=self.detect_anomalies(metrics),
            recommendations=self.generate_recommendations(metrics)
        )
```

### Error Handling & Recovery

```python
class PipelineErrorHandler:
    ERROR_HANDLERS = {
        'OCRFailure': 'retry_with_different_engine',
        'ClassificationFailure': 'fallback_to_manual_review',
        'ExtractionFailure': 'use_regex_fallback',
        'StorageFailure': 'retry_with_backoff',
        'ValidationFailure': 'flag_for_review'
    }
    
    def handle_error(self, error: PipelineError, context: PipelineContext):
        handler_name = self.ERROR_HANDLERS.get(type(error).__name__)
        
        if not handler_name:
            raise error
        
        handler = getattr(self, handler_name)
        return handler(error, context)
    
    def retry_with_different_engine(self, error: OCRFailure, context: PipelineContext):
        # Switch to alternative OCR engine
        context.ocr_engine = 'alternative_engine'
        return self.retry_stage('ocr', context)
    
    def fallback_to_manual_review(self, error: ClassificationFailure, context: PipelineContext):
        # Flag for manual review
        context.document.status = 'needs_manual_classification'
        return self.queue_for_review(context.document)
```

## Conclusion

The data processing pipeline is a sophisticated, multi-stage system designed to handle the complete lifecycle of KYC document processing. From initial upload through final review, each stage is optimized for accuracy, performance, and compliance. The pipeline's modular architecture allows for easy maintenance, scaling, and enhancement as requirements evolve.

---

**Document Version**: 1.0  
**Last Updated**: 2026-01-04  
**Next Review**: 2026-04-04