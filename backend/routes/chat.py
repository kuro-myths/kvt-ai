"""
KVT-AI - Chat Routes
Endpoint untuk AI chat dengan privacy mode support.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import json

from providers.base_provider import ChatRequest, ChatMessage
from providers.manager import provider_manager

router = APIRouter()


class SendMessageRequest(BaseModel):
    messages: list[dict]
    provider: Optional[str] = None
    model: Optional[str] = None
    temperature: float = 0.7
    max_tokens: int = 4096
    stream: bool = False
    privacy_mode: str = "local"


class SendMessageResponse(BaseModel):
    content: str
    model: str
    provider: str
    tokens_used: Optional[int] = None


@router.post("/send")
async def send_message(req: SendMessageRequest):
    """
    Kirim pesan ke AI provider.
    Privacy mode menentukan apakah data disimpan atau tidak.
    """
    try:
        chat_messages = [
            ChatMessage(role=m["role"], content=m["content"])
            for m in req.messages
        ]

        chat_request = ChatRequest(
            messages=chat_messages,
            model=req.model,
            temperature=req.temperature,
            max_tokens=req.max_tokens,
            stream=req.stream,
        )

        if req.stream:
            provider_name = req.provider
            if provider_name:
                provider = provider_manager.get_provider(provider_name)
            else:
                provider = provider_manager.get_default_provider()

            async def event_stream():
                async for chunk in provider.stream(chat_request):
                    yield f"data: {json.dumps({'content': chunk})}\n\n"
                yield "data: [DONE]\n\n"

            return StreamingResponse(
                event_stream(),
                media_type="text/event-stream",
                headers={
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                },
            )

        response = await provider_manager.generate(chat_request, req.provider)

        # Privacy: tidak menyimpan prompt/response di database
        # Hanya return langsung (stateless)
        return SendMessageResponse(
            content=response.content,
            model=response.model,
            provider=response.provider,
            tokens_used=response.tokens_used,
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        # Fallback to demo provider on error
        try:
            from providers.demo_provider import DemoProvider
            demo = DemoProvider()
            fallback_response = await demo.generate(chat_request)
            return SendMessageResponse(
                content=fallback_response.content + "\n\n---\n*⚠️ Primary provider unavailable. Response from KVT-AI Demo.*",
                model=fallback_response.model,
                provider="demo (fallback)",
                tokens_used=fallback_response.tokens_used,
            )
        except Exception:
            raise HTTPException(status_code=500, detail=f"AI Error: {str(e)}")


@router.get("/models")
async def list_models():
    """List available models dari semua provider"""
    providers = await provider_manager.list_available()
    return {"providers": providers}
