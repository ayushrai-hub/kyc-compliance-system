import pytest
from services.classifier import detect_document_type, validate_fields
from services.presidio_engine import extract_pii, anonymize_text
from api.router import evaluate_text_standalone
import json

class MockPIIResult:
    def __init__(self, entity_type, start=0, end=1):
        self.entity_type = entity_type
        self.start = start
        self.end = end

def test_aadhaar_pii_detection():
    sample_text = "My name is Raj, and my Aadhaar number is 1234 5678 9012"
    results = extract_pii(sample_text)
    
    entities = [ent.entity_type for ent in results]
    assert "IN_AADHAAR" in entities, "Aadhaar number not detected"

def test_pan_pii_detection():
    sample_text = "This is from the INCOME TAX DEPARTMENT. My PAN is ABCDE1234F."
    results = extract_pii(sample_text)
    
    entities = [ent.entity_type for ent in results]
    assert "IN_PAN" in entities, "PAN number not detected"

def test_document_classification():
    text = "REPUBLIC OF INDIA PASSPORT"
    entities = [MockPIIResult("IN_PASSPORT")]
    
    doc_type = detect_document_type(text, entities)
    assert doc_type == "PASSPORT", "Document classification failed for Passport"

def test_missing_fields_validation():
    # Aadhaar should require IN_AADHAAR
    entities_missing = [MockPIIResult("PERSON")]
    missing = validate_fields("AADHAAR", entities_missing)
    assert "Aadhaar Number" in missing

    entities_valid = [MockPIIResult("IN_AADHAAR"), MockPIIResult("PERSON")]
    missing = validate_fields("AADHAAR", entities_valid)
    assert len(missing) == 0

def test_anonymize():
    sample_text = "Phone number is 9876543210"
    results = extract_pii(sample_text) # might extract phone number or PERSON
    if results:
        masked = anonymize_text(sample_text, results)
        assert masked != sample_text

