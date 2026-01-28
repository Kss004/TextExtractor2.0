# TextExtractor 2.0

TextExtractor 2.0 is a robust document digitization tool that extracts text from:

- **Images** (PNG, JPG)
- **PDFs** (Scanned & Digital)
- **PowerPoint** (Slides & embedded images)

It uses a **FastAPI** backend with Tesseract OCR and a modern **Next.js** frontend.

## Features

- **Multi-format Support**: Drag and drop support for Images, PDFs, and PPTs.
- **Advanced OCR**: Uses Tesseract to handle scanned documents and text locked inside slide images.
- **Fast & Secure**: Processing happens on your private backend (Dockerized).

## Getting Started

### 1. Backend (API)

The backend requires `tesseract-ocr` and `poppler-utils` installed. We recommend using Docker.

```bash
cd backend
# Build and Run with Docker (Recommended)
docker build -t text-extractor-api .
docker run -p 8000:8000 text-extractor-api

# OR Run Locally (Requires system dependencies)
# Install tesseract and poppler on your OS first (e.g., brew install tesseract poppler)
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 2. Frontend (UI)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Deployment

### Backend

Deploy the `backend/` directory as a Docker container to services like **Railway**, **Render**, or **Fly.io**.

### Frontend

Deploy the root directory to **Vercel** or **Netlify**.
Update the `fetch` URL in `app/page.tsx` to point to your production API URL.

## License

MIT
