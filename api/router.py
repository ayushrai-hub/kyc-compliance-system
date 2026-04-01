from fastapi import APIRouter, Depends, UploadFile, File, BackgroundTasks, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from database import models
from models import schemas
from services.ocr_pipeline import extract_text
from services.presidio_engine import extract_pii, anonymize_text
from services.classifier import detect_document_type, validate_expiry, validate_fields
import shutil
import os
import json

router = APIRouter()

UPLOAD_DIR = "/tmp/kyc_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def _log_audit(db: Session, document_id: int, action: str, status: str, details: str = None):
    audit = models.AuditLog(
        document_id=document_id,
        action=action,
        status=status,
        details=details
    )
    db.add(audit)
    db.commit()

@router.post("/upload", response_model=schemas.DocumentRead)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # 1. Save File
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # 2. Setup DB record
    db_doc = models.Document(
        filename=file.filename,
        status="UPLOADED"
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    # 3. Audit Log
    _log_audit(db, db_doc.id, "UPLOAD", "SUCCESS", json.dumps({"filename": file.filename, "content_type": file.content_type}))
    
    # 4. Background processing
    background_tasks.add_task(process_document, db_doc.id, file_path, file.content_type)
    
    return db_doc

def process_document(document_id: int, file_path: str, mime_type: str):
    db: Session = next(get_db())
    doc = db.query(models.Document).filter(models.Document.id == document_id).first()
    
    if not doc:
        return
        
    try:
        # OCR / Text Extraction
        doc.status = "PROCESSING"
        db.commit()
        _log_audit(db, document_id, "PROCESSING", "INFO", "Started text extraction.")
        
        text = extract_text(file_path, mime_type)
        if not text:
            raise ValueError("No text could be extracted.")
            
        doc.text_content = text
        _log_audit(db, document_id, "PROCESSING", "SUCCESS", "Text extraction successful.")
        
        # PII Detection
        _log_audit(db, document_id, "DETECTION", "INFO", "Started PII detection.")
        pii_results = extract_pii(text)
        
        for p_res in pii_results:
            # Need to adjust relative start/end when dealing with sliced standalone text
            from presidio_analyzer import RecognizerResult
            val = text[p_res.start:p_res.end]
            dummy_res = RecognizerResult(entity_type=p_res.entity_type, start=0, end=len(val), score=p_res.score)
            
            db_pii = models.PIIEntity(
                document_id=document_id,
                entity_type=p_res.entity_type,
                start_pos=p_res.start,
                end_pos=p_res.end,
                confidence=str(p_res.score),
                entity_value_masked=anonymize_text(val, [dummy_res])
            )
            db.add(db_pii)
            
        _log_audit(db, document_id, "DETECTION", "SUCCESS", f"Found {len(pii_results)} PII entities.")
        
        # Classification
        _log_audit(db, document_id, "CLASSIFICATION", "INFO", "Started Document Classification.")
        doc_type = detect_document_type(text, pii_results)
        doc.document_type = doc_type
        
        missing_fields = validate_fields(doc_type, pii_results)
        doc.is_valid = len(missing_fields) == 0
        doc.status = "COMPLETED"
        
        _log_audit(db, document_id, "CLASSIFICATION", "SUCCESS", json.dumps({"doc_type": doc_type, "missing_fields": missing_fields}))
        
        db.commit()
        
    except Exception as e:
        doc.status = "FAILED"
        db.commit()
        _log_audit(db, document_id, "PROCESSING", "FAILURE", str(e))
    finally:
        db.close()

@router.get("/documents", response_model=list[schemas.DocumentRead])
def get_documents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Document).offset(skip).limit(limit).all()

@router.get("/audit/{document_id}", response_model=list[schemas.AuditLogRead])
def get_audit_trail(document_id: int, db: Session = Depends(get_db)):
    audit_logs = db.query(models.AuditLog).filter(models.AuditLog.document_id == document_id).order_by(models.AuditLog.created_at.asc()).all()
    if not audit_logs:
        raise HTTPException(status_code=404, detail="No audit logs found for document")
    return audit_logs

@router.post("/analyze", response_model=list[schemas.PIIEntityBase])
def evaluate_text_standalone(text: str):
    """Standalone endpoint for testing PII extraction directly"""
    results = extract_pii(text)
    response = []
    for r in results:
        response.append(schemas.PIIEntityBase(
            entity_type=r.entity_type,
            start_pos=r.start,
            end_pos=r.end,
            confidence=str(r.score)
        ))
    return response

@router.post("/document/{document_id}/override")
def override_classification(document_id: int, new_status: str, doc_type: str, db: Session = Depends(get_db)):
    """Manual override endpoint"""
    doc = db.query(models.Document).filter(models.Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    old_status = doc.status
    old_type = doc.document_type
    
    doc.status = new_status
    doc.document_type = doc_type
    
    _log_audit(db, document_id, "MANUAL_OVERRIDE", "SUCCESS", json.dumps({
        "from": {"status": old_status, "type": old_type},
        "to": {"status": new_status, "type": doc_type}
    }))
    
    db.commit()
    db.refresh(doc)
    return {"status": "Updated", "document_id": document_id}
