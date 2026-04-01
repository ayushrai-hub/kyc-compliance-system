import re
from datetime import datetime
from dateutil import parser as date_parser

# Explicit Rules
PAN_REGEX = r"\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b"
AADHAAR_REGEX = r"\b\d{4}\s?\d{4}\s?\d{4}\b"
PASSPORT_REGEX = r"\b[A-PR-WYZ][1-9]\d{6}\b"

def detect_document_type(text: str, entities: list) -> str:
    """
    Rule-based document type detection using explicit counts and regex.
    """
    text_upper = text.upper()
    
    # Check explicitly based on extracted Presidio Entities
    entity_types = [ent.entity_type for ent in entities]
    
    if "IN_AADHAAR" in entity_types or "UNIQUE IDENTIFICATION AUTHORITY OF INDIA" in text_upper or re.search(AADHAAR_REGEX, text_upper):
        return "AADHAAR"
    
    if "IN_PAN" in entity_types or "INCOME TAX DEPARTMENT" in text_upper or re.search(PAN_REGEX, text_upper):
        return "PAN"
        
    if "IN_PASSPORT" in entity_types or "REPUBLIC OF INDIA" in text_upper and "PASSPORT" in text_upper or re.search(PASSPORT_REGEX, text_upper):
        return "PASSPORT"
        
    return "UNKNOWN"

def validate_expiry(text: str) -> bool:
    """
    Explicitly find dates in text that look like expiry labels and ensure they are > today.
    """
    # Simplistic heuristic for finding expiry dates close to "Expiry" keyword
    expiry_pattern = r"(?i)(expiry\s*date|valid\s*upto|date\s*of\s*expiry)[\s:.-]*([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4}|[A-Za-z]{3}\s+[0-9]{1,2}\s+[0-9]{4})"
    
    match = re.search(expiry_pattern, text)
    if not match:
        # If no expiry date found, we assume valid for ID proofs that may not expire (like PAN/Aadhaar)
        return True
        
    date_str = match.group(2)
    try:
        expiry_date = date_parser.parse(date_str)
        return expiry_date > datetime.now()
    except Exception:
        # Unable to parse, manual intervention needed
        return False

def validate_fields(document_type: str, entities: list) -> list:
    """
    Check for missing mandatory fields. Returns a list of missing required entities.
    """
    entity_types = [ent.entity_type for ent in entities]
    missing = []
    
    if document_type == "AADHAAR":
        if "IN_AADHAAR" not in entity_types: missing.append("Aadhaar Number")
        if "PERSON" not in entity_types: missing.append("Name")
    elif document_type == "PAN":
        if "IN_PAN" not in entity_types: missing.append("PAN Number")
        if "PERSON" not in entity_types: missing.append("Name")
    elif document_type == "PASSPORT":
        if "IN_PASSPORT" not in entity_types: missing.append("Passport Number")
        if "PERSON" not in entity_types: missing.append("Name")
        
    return missing
