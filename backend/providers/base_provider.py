"""
KVT-AI - Base AI Provider
Abstract class untuk semua AI provider.
"""

from abc import ABC, abstractmethod
from typing import AsyncGenerator, Optional
from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant" | "system"
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    model: Optional[str] = None
    temperature: float = 0.7
    max_tokens: int = 4096
    stream: bool = False


class ChatResponse(BaseModel):
    content: str
    model: str
    provider: str
    tokens_used: Optional[int] = None
    finish_reason: Optional[str] = None


class AIProvider(ABC):
    """Base class untuk semua AI providers di KVT-AI"""

    name: str = "base"
    display_name: str = "Base Provider"
    privacy_level: str = "unknown"  # local | github | external
    is_free: bool = False
    requires_api_key: bool = False

    @abstractmethod
    async def generate(self, request: ChatRequest) -> ChatResponse:
        """Generate response dari AI provider"""
        raise NotImplementedError

    @abstractmethod
    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        """Stream response dari AI provider"""
        raise NotImplementedError

    @abstractmethod
    async def is_available(self) -> bool:
        """Cek apakah provider tersedia dan bisa digunakan"""
        raise NotImplementedError

    def get_info(self) -> dict:
        """Return info provider"""
        return {
            "name": self.name,
            "display_name": self.display_name,
            "privacy_level": self.privacy_level,
            "is_free": self.is_free,
            "requires_api_key": self.requires_api_key,
        }
