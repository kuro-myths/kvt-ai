"""
KVT-AI - Local AI Provider (Ollama)
100% private, tidak kirim data ke server luar.
Privacy Level: LOCAL (Hijau)
"""

import httpx
import json
from typing import AsyncGenerator

from providers.base_provider import AIProvider, ChatRequest, ChatResponse
from config import settings


class LocalProvider(AIProvider):
    name = "ollama"
    display_name = "Ollama (Local AI)"
    privacy_level = "local"
    is_free = True
    requires_api_key = False

    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.default_model = settings.OLLAMA_MODEL

    async def generate(self, request: ChatRequest) -> ChatResponse:
        model = request.model or self.default_model
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": model,
                    "messages": messages,
                    "stream": False,
                    "options": {
                        "temperature": request.temperature,
                        "num_predict": request.max_tokens,
                    },
                },
            )
            data = response.json()

        return ChatResponse(
            content=data.get("message", {}).get("content", ""),
            model=model,
            provider=self.name,
            tokens_used=data.get("eval_count"),
            finish_reason="stop",
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        model = request.model or self.default_model
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/api/chat",
                json={
                    "model": model,
                    "messages": messages,
                    "stream": True,
                    "options": {
                        "temperature": request.temperature,
                        "num_predict": request.max_tokens,
                    },
                },
            ) as response:
                async for line in response.aiter_lines():
                    if line:
                        data = json.loads(line)
                        content = data.get("message", {}).get("content", "")
                        if content:
                            yield content

    async def is_available(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{self.base_url}/api/tags")
                return response.status_code == 200
        except Exception:
            return False

    async def list_models(self) -> list[str]:
        """List model yang tersedia di Ollama"""
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{self.base_url}/api/tags")
                data = response.json()
                return [m["name"] for m in data.get("models", [])]
        except Exception:
            return []
