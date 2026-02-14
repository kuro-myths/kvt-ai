"""
KVT-AI - Settings Route
Privacy mode, API key management, preferences.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from config import settings

router = APIRouter()


class PrivacyUpdateRequest(BaseModel):
    mode: str  # local | github | external | strict


class ApiKeyUpdateRequest(BaseModel):
    provider: str
    api_key: str


@router.get("/privacy")
async def get_privacy_mode():
    """Get current privacy mode"""
    return {
        "mode": settings.DEFAULT_PRIVACY_MODE,
        "modes": [
            {
                "id": "local",
                "label": "Local (Ollama)",
                "color": "green",
                "description": "100% private. Data tidak keluar dari device.",
                "data_sent": False,
                "data_stored": False,
            },
            {
                "id": "github",
                "label": "GitHub Copilot",
                "color": "yellow",
                "description": "Data diproses GitHub server. Tidak disimpan permanen.",
                "data_sent": True,
                "data_stored": False,
            },
            {
                "id": "external",
                "label": "External API",
                "color": "blue",
                "description": "Claude / OpenAI / Gemini. Stateless request only.",
                "data_sent": True,
                "data_stored": False,
            },
            {
                "id": "strict",
                "label": "Strict Privacy",
                "color": "red",
                "description": "Tidak simpan apapun. Hanya metadata minimal.",
                "data_sent": False,
                "data_stored": False,
            },
        ],
    }


@router.put("/privacy")
async def update_privacy_mode(req: PrivacyUpdateRequest):
    """Update privacy mode (runtime only, tidak persist ke .env)"""
    valid_modes = ["local", "github", "external", "strict"]
    if req.mode not in valid_modes:
        return {"error": f"Mode tidak valid. Available: {valid_modes}"}

    settings.DEFAULT_PRIVACY_MODE = req.mode
    return {"mode": settings.DEFAULT_PRIVACY_MODE, "status": "updated"}


@router.get("/info")
async def get_app_info():
    """Get app info and current configuration"""
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "environment": settings.APP_ENV,
        "privacy_mode": settings.DEFAULT_PRIVACY_MODE,
        "providers": {
            "ollama": {
                "configured": True,
                "url": settings.OLLAMA_BASE_URL,
            },
            "github_copilot": {
                "configured": bool(settings.GITHUB_COPILOT_TOKEN),
            },
            "openai": {
                "configured": bool(settings.OPENAI_API_KEY),
            },
            "anthropic": {
                "configured": bool(settings.ANTHROPIC_API_KEY),
            },
            "gemini": {
                "configured": bool(settings.GEMINI_API_KEY),
            },
        },
        "github_oauth": {
            "configured": bool(settings.GITHUB_CLIENT_ID),
        },
    }
