import re
from presidio_analyzer import AnalyzerEngine, PatternRecognizer, Pattern
from presidio_analyzer.nlp_engine import NlpEngineProvider
from presidio_anonymizer import AnonymizerEngine

# Define Patterns for Indian IDs
# Aadhaar: 12 digit number, usually formatted XXXX XXXX XXXX or XXXXXXXXXXXX
aadhaar_pattern = Pattern(name="aadhaar_pattern", regex=r"\b\d{4}\s?\d{4}\s?\d{4}\b", score=0.85)
aadhaar_recognizer = PatternRecognizer(supported_entity="IN_AADHAAR", patterns=[aadhaar_pattern])

# PAN: 5 letters, 4 numbers, 1 letter. e.g., ABCDE1234F
pan_pattern = Pattern(name="pan_pattern", regex=r"\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b", score=0.9)
pan_recognizer = PatternRecognizer(supported_entity="IN_PAN", patterns=[pan_pattern])

# Indian Passport: 1 letter followed by 7 digits. e.g. A1234567
passport_pattern = Pattern(name="passport_india_pattern", regex=r"\b[A-PR-WYZ][1-9]\d{6}\b", score=0.85)
passport_recognizer = PatternRecognizer(supported_entity="IN_PASSPORT", patterns=[passport_pattern])

# Configure the underlying NLP engine
# We use spaCy's lg model for better accuracy
configuration = {
    "nlp_engine_name": "spacy",
    "models": [{"lang_code": "en", "model_name": "en_core_web_lg"}],
}
provider = NlpEngineProvider(nlp_configuration=configuration)
nlp_engine = provider.create_engine()

# Initialize engines
analyzer = AnalyzerEngine(nlp_engine=nlp_engine, supported_languages=["en"])
analyzer.registry.add_recognizer(aadhaar_recognizer)
analyzer.registry.add_recognizer(pan_recognizer)
analyzer.registry.add_recognizer(passport_recognizer)

anonymizer = AnonymizerEngine()

def extract_pii(text: str):
    """
    Extracts PII entities from the given text using Presidio Analyzer.
    """
    if not text:
        return []

    # Using standard entities + custom IN_AADHAAR, IN_PAN, IN_PASSPORT
    entities = ["IN_AADHAAR", "IN_PAN", "IN_PASSPORT", "PERSON", "DATE_TIME", "PHONE_NUMBER", "EMAIL_ADDRESS", "LOCATION"]
    results = analyzer.analyze(text=text, entities=entities, language='en')
    return results

def anonymize_text(text: str, analyze_results):
    """
    Anonymize/Mask text to store safe data or log it.
    """
    if not text or not analyze_results:
        return text
    
    anonymized_result = anonymizer.anonymize(
        text=text,
        analyzer_results=analyze_results
    )
    return anonymized_result.text
