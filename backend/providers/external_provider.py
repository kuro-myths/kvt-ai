"""
KVT-AI - External AI Provider (Claude / OpenAI / Gemini)
Data dikirim ke API server, tidak disimpan di database KVT-AI.
Privacy Level: EXTERNAL (Biru)
Stateless request only.
"""

import httpx
import json
from typing import AsyncGenerator, Optional

from providers.base_provider import AIProvider, ChatRequest, ChatResponse
from config import settings


class OpenAIProvider(AIProvider):
    name = "openai"
    display_name = "OpenAI (GPT)"
    privacy_level = "external"
    is_free = False
    requires_api_key = True

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.OPENAI_API_KEY
        self.default_model = settings.OPENAI_MODEL

    async def generate(self, request: ChatRequest) -> ChatResponse:
        model = request.model or self.default_model
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": request.temperature,
                    "max_tokens": request.max_tokens,
                    "stream": False,
                },
            )
            data = response.json()

        choice = data.get("choices", [{}])[0]
        return ChatResponse(
            content=choice.get("message", {}).get("content", ""),
            model=model,
            provider=self.name,
            tokens_used=data.get("usage", {}).get("total_tokens"),
            finish_reason=choice.get("finish_reason"),
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        model = request.model or self.default_model
        messages = [{"role": m.role, "content": m.content} for m in request.messages]

        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": messages,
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
        return bool(self.api_key)


class AnthropicProvider(AIProvider):
    name = "anthropic"
    display_name = "Anthropic (Claude)"
    privacy_level = "external"
    is_free = False
    requires_api_key = True

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.ANTHROPIC_API_KEY
        self.default_model = settings.ANTHROPIC_MODEL

    async def generate(self, request: ChatRequest) -> ChatResponse:
        model = request.model or self.default_model

        # Separate system message
        system_msg = ""
        messages = []
        for m in request.messages:
            if m.role == "system":
                system_msg = m.content
            else:
                messages.append({"role": m.role, "content": m.content})

        body = {
            "model": model,
            "messages": messages,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
        }
        if system_msg:
            body["system"] = system_msg

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": self.api_key,
                    "Content-Type": "application/json",
                    "anthropic-version": "2023-06-01",
                },
                json=body,
            )
            data = response.json()

        content_blocks = data.get("content", [])
        content = "".join(b.get("text", "") for b in content_blocks if b.get("type") == "text")

        return ChatResponse(
            content=content,
            model=model,
            provider=self.name,
            tokens_used=data.get("usage", {}).get("input_tokens", 0) + data.get("usage", {}).get("output_tokens", 0),
            finish_reason=data.get("stop_reason"),
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        model = request.model or self.default_model

        system_msg = ""
        messages = []
        for m in request.messages:
            if m.role == "system":
                system_msg = m.content
            else:
                messages.append({"role": m.role, "content": m.content})

        body = {
            "model": model,
            "messages": messages,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "stream": True,
        }
        if system_msg:
            body["system"] = system_msg

        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": self.api_key,
                    "Content-Type": "application/json",
                    "anthropic-version": "2023-06-01",
                },
                json=body,
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = json.loads(line[6:])
                        if data.get("type") == "content_block_delta":
                            text = data.get("delta", {}).get("text", "")
                            if text:
                                yield text

    async def is_available(self) -> bool:
        return bool(self.api_key)


class GeminiProvider(AIProvider):
    name = "gemini"
    display_name = "Google Gemini"
    privacy_level = "external"
    is_free = False
    requires_api_key = True

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.default_model = settings.GEMINI_MODEL
        self.api_url = "https://generativelanguage.googleapis.com/v1beta"

    async def generate(self, request: ChatRequest) -> ChatResponse:
        model = request.model or self.default_model

        # Convert messages to Gemini format
        contents = []
        for m in request.messages:
            role = "user" if m.role in ("user", "system") else "model"
            contents.append({"role": role, "parts": [{"text": m.content}]})

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.api_url}/models/{model}:generateContent?key={self.api_key}",
                headers={"Content-Type": "application/json"},
                json={
                    "contents": contents,
                    "generationConfig": {
                        "temperature": request.temperature,
                        "maxOutputTokens": request.max_tokens,
                    },
                },
            )
            data = response.json()

        candidates = data.get("candidates", [{}])
        content = ""
        if candidates:
            parts = candidates[0].get("content", {}).get("parts", [])
            content = "".join(p.get("text", "") for p in parts)

        return ChatResponse(
            content=content,
            model=model,
            provider=self.name,
            tokens_used=data.get("usageMetadata", {}).get("totalTokenCount"),
            finish_reason=candidates[0].get("finishReason") if candidates else None,
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        model = request.model or self.default_model

        contents = []
        for m in request.messages:
            role = "user" if m.role in ("user", "system") else "model"
            contents.append({"role": role, "parts": [{"text": m.content}]})

        async with httpx.AsyncClient(timeout=60.0) as client:
            async with client.stream(
                "POST",
                f"{self.api_url}/models/{model}:streamGenerateContent?alt=sse&key={self.api_key}",
                headers={"Content-Type": "application/json"},
                json={
                    "contents": contents,
                    "generationConfig": {
                        "temperature": request.temperature,
                        "maxOutputTokens": request.max_tokens,
                    },
                },
            ) as response:
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = json.loads(line[6:])
                        candidates = data.get("candidates", [])
                        if candidates:
                            parts = candidates[0].get("content", {}).get("parts", [])
                            for part in parts:
                                text = part.get("text", "")
                                if text:
                                    yield text

    async def is_available(self) -> bool:
        return bool(self.api_key)
