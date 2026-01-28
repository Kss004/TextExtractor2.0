from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.app.services.ocr_service import OCRService

router = APIRouter()

@router.post("/extract")
async def extract_text(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
        
    try:
        content = await file.read()
        extracted_text = OCRService.process_file(content, file.filename)
        return {
            "filename": file.filename,
            "text": extracted_text,
            "type": file.content_type
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
