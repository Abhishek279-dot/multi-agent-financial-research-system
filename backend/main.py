
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import fitz
from pathlib import Path
from uuid import uuid4

app = FastAPI(
    title="Multi-Agent Financial Research System",
    description="AI-powered financial research platform",
    version="1.0.0"
)

# Upload directory
UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"

# Create uploads folder if it does not exist
UPLOAD_DIR.mkdir(exist_ok=True)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Financial Research System API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    # Check file extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    # Read uploaded file
    contents = await file.read()

    # Check empty file
    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    try:
        # Open PDF from memory
        pdf = fitz.open(
            stream=contents,
            filetype="pdf"
        )

        # Extract text from all pages
        extracted_text = ""

        for page in pdf:
            extracted_text += page.get_text()

        total_pages = len(pdf)
        pdf.close()

        return {
            "filename": file.filename,
            "message": "PDF uploaded successfully",
            "total_pages": total_pages,
            "total_characters": len(extracted_text),
            "extracted_text": extracted_text
        }

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read PDF file"
        )
