import os
from PIL import Image, ImageDraw

def generate_mock_docs():
    """Generates mock PAN and Aadhaar images for testing."""
    os.makedirs("tests/assets", exist_ok=True)
    
    # 1. Mock PAN Card
    pan_img = Image.new('RGB', (800, 500), color=(240, 240, 240))
    d = ImageDraw.Draw(pan_img)
    # Using larger font sizes or standard blocks if possible - for now just text
    d.text((50, 50), "INCOME TAX DEPARTMENT", fill=(0, 0, 0))
    d.text((50, 100), "GOVT. OF INDIA", fill=(0, 0, 0))
    d.text((50, 200), "Name: RAHUL SHARMA", fill=(0, 0, 0))
    d.text((50, 250), "PAN: ABCDE1234F", fill=(0, 0, 0))
    d.text((50, 300), "DOB: 15/08/1990", fill=(0, 0, 0))
    pan_img.save("tests/assets/mock_pan.jpg")
    print("Generated tests/assets/mock_pan.jpg")

    # 2. Mock Aadhaar Card
    aadhar_img = Image.new('RGB', (800, 500), color=(255, 255, 255))
    d = ImageDraw.Draw(aadhar_img)
    d.text((50, 50), "UNIQUE IDENTIFICATION AUTHORITY OF INDIA", fill=(0, 0, 0))
    d.text((50, 200), "Name: PRIYA VERMA", fill=(0, 0, 0))
    d.text((50, 250), "Aadhaar: 1234 5678 9012", fill=(0, 0, 0))
    d.text((50, 300), "Gender: Female", fill=(0, 0, 0))
    aadhar_img.save("tests/assets/mock_aadhaar.jpg")
    print("Generated tests/assets/mock_aadhaar.jpg")

if __name__ == "__main__":
    generate_mock_docs()
