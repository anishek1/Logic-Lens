"""
LogicLens Backend - FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from app.routes import analyze, chat, generate

load_dotenv()

app = FastAPI(
    title="LogicLens API",
    description="AI-powered code intelligence platform",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

_raw_origins = os.getenv("CORS_ORIGINS", "*").strip()
_cors_origins = ["*"] if _raw_origins == "*" else [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=_cors_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router, prefix="/api/analyze", tags=["Analysis"])
app.include_router(chat.router,    prefix="/api/chat",    tags=["Chat"])
app.include_router(generate.router,prefix="/api/generate",tags=["Generate"])


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "version": "2.0.0",
        "llm_provider": os.getenv("LLM_PROVIDER", "groq"),
        "nim_configured":    bool(os.getenv("NIM_API_KEY")),
        "groq_configured":   bool(os.getenv("GROQ_API_KEY")),
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY")),
        "rag_enabled":       os.getenv("ENABLE_RAG", "true").lower() not in ("false", "0", "no"),
    }


@app.get("/")
async def root():
    return {"status": "ok", "service": "LogicLens API", "version": "2.0.0"}
