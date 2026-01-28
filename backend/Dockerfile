FROM python:3.9-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    poppler-utils \
    libgl1 \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy requirements first for cache efficiency
COPY requirements.txt .

# Install python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
# The context should be the 'backend' folder, so we copy '.' to '/app'
COPY . .

# Expose port
EXPOSE 8000

# Run the application
# Note: We run uvicorn from the current directory (/app)
# Since 'app' is inside 'backend' in the repo, but in the container we'll likely 
# copy the contents of 'backend' directly to '/app'.
# Let's assume user builds context from 'backend' directory.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
