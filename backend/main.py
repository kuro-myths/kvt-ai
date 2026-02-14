"""
KVT-AI Backend - FastAPI Application
AI Studio + GitHub Copilot + Website Builder + VTuber Lab + Privacy Mode
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from config import settings
from routes import chat, project, github, providers, settings_route
from database import engine, Base


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print(f"[KVT-AI] Backend started on {settings.BACKEND_HOST}:{settings.BACKEND_PORT}")
    print(f"[KVT-AI] Privacy mode: {settings.DEFAULT_PRIVACY_MODE}")
    yield
    # Shutdown
    await engine.dispose()
    print("[KVT-AI] Backend stopped")


app = FastAPI(
    title="KVT-AI",
    description="AI Studio - Chat, Code, 3D, Video, GitHub Integrated",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(project.router, prefix="/api/project", tags=["Project"])
app.include_router(github.router, prefix="/api/github", tags=["GitHub"])
app.include_router(providers.router, prefix="/api/providers", tags=["Providers"])
app.include_router(settings_route.router, prefix="/api/settings", tags=["Settings"])


@app.get("/api/health")
async def health_check():
    return {
        "status": "running",
        "app": "KVT-AI",
        "version": "1.0.0",
        "privacy_mode": settings.DEFAULT_PRIVACY_MODE,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=settings.APP_DEBUG,
    )
