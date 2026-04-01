import pytest
from services.ocr_pipeline import extract_text
from services.presidio_engine import extract_pii
from services.classifier import detect_document_type
import os

def test_full_pipeline_mock_pan():
    path = "tests/assets/mock_pan.jpg"
    assert os.path.exists(path)
    
    # 1. OCR
    text = extract_text(path, "image/jpeg")
    print(f"OCR Text (PAN): {text}")
    assert "INCOME TAX" in text.upper()
    assert "ABCDE1234F" in text.upper()
    
    # 2. PII Extraction
    results = extract_pii(text)
    entities = [r.entity_type for r in results]
    assert "IN_PAN" in entities
    
    # 3. Classification
    doc_type = detect_document_type(text, results)
    assert doc_type == "PAN"

def test_full_pipeline_mock_aadhaar():
    path = "tests/assets/mock_aadhaar.jpg"
    assert os.path.exists(path)
    
    # 1. OCR
    text = extract_text(path, "image/jpeg")
    print(f"OCR Text (Aadhaar): {text}")
    assert "UNIQUE IDENTIFICATION" in text.upper()
    assert "1234" in text and "5678" in text
    
    # 2. PII Extraction
    results = extract_pii(text)
    entities = [r.entity_type for r in results]
    assert "IN_AADHAAR" in entities
    
    # 3. Classification
    doc_type = detect_document_type(text, results)
    assert doc_type == "AADHAAR"
