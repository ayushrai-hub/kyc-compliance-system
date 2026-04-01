import os
from PIL import Image
import pytesseract
import pdfplumber

def extract_text(file_path: str, mime_type: str) -> str:
    """
    Extracts text from PDFs or Images.
    Supports application/pdf, image/jpeg, image/png, etc.
    """
    text = ""
    if "pdf" in mime_type:
        text = _extract_from_pdf(file_path)
    elif "image" in mime_type:
        text = _extract_from_image(file_path)
    else:
        raise ValueError(f"Unsupported file type: {mime_type}")
    
    return text.strip()

def _extract_from_pdf(file_path: str) -> str:
    extracted = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            content = page.extract_text()
            if content:
                extracted.append(content)
                
    text = "\n".join(extracted)
    
    # Fallback to OCR if pure PDF text extraction fails or returns too little text.
    if len(text.strip()) < 20: 
        # A simple heuristic: if there's almost no text, maybe it's scanned
        # We could use pdf2image here and Tesseract, but for MVP keep it simple
        pass 
        
    return text

def _extract_from_image(file_path: str) -> str:
    img = Image.open(file_path)
    # Tesseract configuration for better block detection and language
    # Assuming documents are mostly english or with standard characters
    text = pytesseract.image_to_string(img, lang="eng")
    return text
