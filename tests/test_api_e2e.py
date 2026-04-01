import os
import time
import requests
import pytest

BASE_URL = "http://localhost:8000/api/v1"

def wait_for_processing(document_id, timeout=30):
    start_time = time.time()
    while time.time() - start_time < timeout:
        response = requests.get(f"{BASE_URL}/documents")
        assert response.status_code == 200
        
        docs = response.json()
        doc = next((d for d in docs if d["id"] == document_id), None)
        
        if doc and doc["status"] in ["COMPLETED", "FAILED", "REJECTED"]:
            return doc
        
        time.sleep(1)
    
    raise TimeoutError(f"Document {document_id} did not finish processing within {timeout} seconds")

def test_api_upload_pan():
    file_path = "tests/assets/mock_pan.jpg"
    assert os.path.exists(file_path), "Mock PAN image not found. Run generate_mocks.py"
    
    with open(file_path, "rb") as f:
        files = {"file": (os.path.basename(file_path), f, "image/jpeg")}
        print(f"Uploading {file_path}...")
        response = requests.post(f"{BASE_URL}/upload", files=files)
        
    assert response.status_code == 200
    data = response.json()
    assert "id" in data
    assert data["status"] == "UPLOADED"
    print(f"Upload successful. Document ID: {data['id']}")
    
    # Wait for background processing
    print(f"Waiting for document {data['id']} to be processed...")
    processed_doc = wait_for_processing(data["id"])
    
    print(f"Processing finished. Final Status: {processed_doc['status']}")
    assert processed_doc["status"] == "COMPLETED"
    assert processed_doc["document_type"] == "PAN"
    
    # Check entities
    entity_types = [e["entity_type"] for e in processed_doc["entities"]]
    assert "IN_PAN" in entity_types
    print(f"Extracted Entities: {entity_types}")
    print("API E2E PAN Test Passed!")

def test_api_upload_aadhaar():
    file_path = "tests/assets/mock_aadhaar.jpg"
    assert os.path.exists(file_path), "Mock Aadhaar image not found. Run generate_mocks.py"
    
    with open(file_path, "rb") as f:
        files = {"file": (os.path.basename(file_path), f, "image/jpeg")}
        print(f"\nUploading {file_path}...")
        response = requests.post(f"{BASE_URL}/upload", files=files)
        
    assert response.status_code == 200
    data = response.json()
    assert "id" in data
    
    # Wait for background processing
    print(f"Waiting for document {data['id']} to be processed...")
    processed_doc = wait_for_processing(data["id"])
    
    print(f"Processing finished. Final Status: {processed_doc['status']}")
    assert processed_doc["status"] == "COMPLETED"
    assert processed_doc["document_type"] == "AADHAAR"
    
    # Check entities
    entity_types = [e["entity_type"] for e in processed_doc["entities"]]
    assert "IN_AADHAAR" in entity_types
    print(f"Extracted Entities: {entity_types}")
    print("API E2E Aadhaar Test Passed!")

def test_analyze_endpoint():
    text = "My name is Priya and my PAN is ABCDE1234F."
    print(f"\nTesting /analyze endpoint with text: '{text}'")
    response = requests.post(f"{BASE_URL}/analyze?text={text}") # Pass as query param as defined in router
    assert response.status_code == 200
    entities = response.json()
    entity_types = [e["entity_type"] for e in entities]
    print(f"Extracted API Entities: {entity_types}")
    assert "IN_PAN" in entity_types
    print("API /analyze endpoint Test Passed!")

if __name__ == "__main__":
    test_api_upload_pan()
    test_api_upload_aadhaar()
    test_analyze_endpoint()
