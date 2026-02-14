"""
KVT-AI - GitHub Copilot AI Provider
Data diproses di GitHub server, tidak disimpan permanen di KVT-AI.
Privacy Level: GITHUB (Kuning)
"""

import httpx
import json
from typing import AsyncGenerator, Optional

from providers.base_provider import AIProvider, ChatRequest, ChatResponse
from config import settings


class GitHubProvider(AIProvider):
    name = "github_copilot"
    display_name = "GitHub Copilot"
    privacy_level = "github"
    is_free = False  # Free untuk student & OSS maintainer
    requires_api_key = True

    def __init__(self, token: Optional[str] = None):
        self.token = token or settings.GITHUB_COPILOT_TOKEN
        self.api_url = "https://api.githubcopilot.com"

    async def generate(self, request: ChatRequest) -> ChatResponse:
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.api_url}/chat/completions",
                headers=headers,
                json={
                    "messages": messages,
                    "model": request.model or "copilot-chat",
                    "temperature": request.temperature,
                    "max_tokens": request.max_tokens,
                    "stream": False,
                },
            )
            data = response.json()

        choice = data.get("choices", [{}])[0]
        return ChatResponse(
            content=choice.get("message", {}).get("content", ""),
            model=data.get("model", "copilot-chat"),
            provider=self.name,
            tokens_used=data.get("usage", {}).get("total_tokens"),
            finish_reason=choice.get("finish_reason"),
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "Accept": "text/event-stream",
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                f"{self.api_url}/chat/completions",
                headers=headers,
                json={
                    "messages": messages,
                    "model": request.model or "copilot-chat",
                    "temperature": request.temperature,
                    "max_tokens": request.max_tokens,
                    "stream": True,
                },
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: ") and line != "data: [DONE]":
                        data = json.loads(line[6:])
                        delta = data.get("choices", [{}])[0].get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            yield content

    async def is_available(self) -> bool:
        return bool(self.token)

    async def analyze_code(self, code: str, language: str = "python") -> str:
        """Analisis code menggunakan Copilot"""
        request = ChatRequest(
            messages=[
                {"role": "system", "content": f"You are a code analyzer. Analyze {language} code."},
                {"role": "user", "content": f"Analyze this code:\n```{language}\n{code}\n```"},
            ]
        )
        response = await self.generate(request)
        return response.content
