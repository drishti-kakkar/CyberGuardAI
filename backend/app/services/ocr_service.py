from PIL import Image
import pytesseract
import io

aasync def extract_text_from_image(image_bytes: bytes) -> str:
    return "Image uploaded. Please paste text directly for better analysis."
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        
        if image.mode not in ('L', 'RGB'):
            image = image.convert('RGB')
        
        text = pytesseract.image_to_string(image, config='--psm 6')
        
        cleaned = " ".join(text.split())
        
        if not cleaned or len(cleaned) < 10:
            return "No readable text found in the image."
            
        return cleaned
        
    except Exception as e:
        raise Exception(f"OCR failed: {str(e)}")
