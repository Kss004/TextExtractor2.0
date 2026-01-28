import pytesseract
from pdf2image import convert_from_path
from pptx import Presentation
from PIL import Image
import os
import tempfile
from typing import List, Dict, Any
import io

class OCRService:
    @staticmethod
    def _extract_from_image(image_path: str) -> str:
        """Extract text from an image file."""
        try:
            image = Image.open(image_path)
            return pytesseract.image_to_string(image)
        except Exception as e:
            raise Exception(f"Error processing image: {str(e)}")

    @staticmethod
    def _extract_from_pdf(pdf_path: str) -> str:
        """Extract text from a PDF file by converting pages to images."""
        try:
            images = convert_from_path(pdf_path)
            text = ""
            for i, image in enumerate(images):
                page_text = pytesseract.image_to_string(image)
                text += f"\\n=== Page {i+1} ===\\n{page_text}\\n"
            return text
        except Exception as e:
            raise Exception(f"Error processing PDF: {str(e)}")

    @staticmethod
    def _extract_from_ppt(ppt_path: str) -> str:
        """Extract text from a PowerPoint file (text boxes and images inside slides)."""
        try:
            prs = Presentation(ppt_path)
            full_text = []

            for i, slide in enumerate(prs.slides):
                slide_text = []
                slide_text.append(f"=== Slide {i+1} ===")
                
                # Extract text from shapes
                for shape in slide.shapes:
                    if hasattr(shape, "text") and shape.text:
                        slide_text.append(shape.text)
                    
                    # Check for images in the slide
                    if shape.shape_type == 13:  # PICTURE
                        try:
                            image_blob = shape.image.blob
                            image = Image.open(io.BytesIO(image_blob))
                            image_text = pytesseract.image_to_string(image)
                            if image_text.strip():
                                slide_text.append(f"[Image Text]: {image_text}")
                        except Exception as img_error:
                            print(f"Warning: Could not extract text from image on slide {i+1}: {img_error}")

                full_text.append("\\n".join(slide_text))
            
            return "\\n\\n".join(full_text)
        except Exception as e:
            raise Exception(f"Error processing PPT: {str(e)}")

    @classmethod
    def process_file(cls, file_content: bytes, filename: str) -> str:
        """
        Process a file based on its extension.
        """
        file_ext = os.path.splitext(filename)[1].lower()
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
            tmp_file.write(file_content)
            tmp_path = tmp_file.name

        try:
            if file_ext in ['.jpg', '.jpeg', '.png']:
                return cls._extract_from_image(tmp_path)
            elif file_ext == '.pdf':
                return cls._extract_from_pdf(tmp_path)
            elif file_ext in ['.ppt', '.pptx']:
                return cls._extract_from_ppt(tmp_path)
            else:
                raise ValueError(f"Unsupported file type: {file_ext}")
        finally:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
