# Setup & Installation Guide

## Pre-requisites
- Python 3.9+
- PostgreSQL
- Tesseract OCR (`brew install tesseract` or `apt-get install tesseract-ocr`)

## Environment Setup
1. **Clone the repository** (or navigate to the workspace directory)
2. **Create Virtual Environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. **Install Dependencies:**
   ```bash
   pip install fastapi uvicorn sqlalchemy psycopg2-binary pdfplumber pytesseract Pillow python-multipart pydantic pytest presidio-analyzer presidio-anonymizer spacy python-dateutil
   ```
4. **Download NLP Model:**
   Presidio relies on spaCy language models. We use the large model.
   ```bash
   python -m spacy download en_core_web_lg
   ```

## Database Initialization
1. Ensure PostgreSQL is running and you have a database created. Set the `DATABASE_URL` environment variable if your connection string differs from `postgresql://postgres:postgres@localhost:5432/kyc_db`.
2. Run the initialization script to create the schema:
   ```bash
   python database/init_db.py
   ```

## Running the Application
Start the FastAPI server via Uvicorn:
```bash
uvicorn main:app --reload
```
The API documentation will be automatically accessible at `http://127.0.0.1:8000/docs`.

## Testing
To run the automated test suite ensuring business compliance logic is fully functional:
```bash
export PYTHONPATH=.
pytest tests/ -v
```
