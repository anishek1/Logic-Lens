# LogicLens Backend

FastAPI-based backend for code analysis and documentation generation.

## Setup

```bash
cd backend
uv sync
```

## Run

```bash
# Activate the virtual environment first
.\.venv\Scripts\activate      # Windows
# source .venv/bin/activate   # Mac / Linux

python -m uvicorn app.main:app --reload --port 8000
```

## API Endpoints

- `POST /api/analyze` - Analyze a repository
- `GET /api/analyze/stream/{job_id}` - Stream analysis results
- `POST /api/chat` - Chat with codebase
- `POST /api/generate/diagram` - Generate diagrams
