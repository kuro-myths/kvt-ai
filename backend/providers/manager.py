"""
KVT-AI - Provider Manager
Mengelola semua AI providers dan switch antar provider.
"""

from typing import Optional

from providers.base_provider import AIProvider, ChatRequest, ChatResponse
from providers.local_provider import LocalProvider
from providers.github_provider import GitHubProvider
from providers.external_provider import OpenAIProvider, AnthropicProvider, GeminiProvider
from providers.demo_provider import DemoProvider
from config import settings


class ProviderManager:
    """Manager untuk switch antar AI providers"""

    def __init__(self):
        self._providers: dict[str, AIProvider] = {}
        self._register_providers()

    def _register_providers(self):
        """Register semua available providers"""
        self._providers["demo"] = DemoProvider()
        self._providers["ollama"] = LocalProvider()
        self._providers["github_copilot"] = GitHubProvider()
        self._providers["openai"] = OpenAIProvider()
        self._providers["anthropic"] = AnthropicProvider()
        self._providers["gemini"] = GeminiProvider()

    def get_provider(self, name: str) -> AIProvider:
        """Ambil provider by name"""
        provider = self._providers.get(name)
        if not provider:
            raise ValueError(f"Provider '{name}' tidak ditemukan. Available: {list(self._providers.keys())}")
        return provider

    def get_default_provider(self) -> AIProvider:
        """Ambil default provider berdasarkan privacy mode"""
        mode = settings.DEFAULT_PRIVACY_MODE

        if mode == "local":
            # Try Ollama first, fallback to demo
            ollama = self._providers["ollama"]
            return ollama if settings.OLLAMA_BASE_URL else self._providers["demo"]
        elif mode == "github":
            return self._providers["github_copilot"]
        elif mode == "external":
            # Prioritas: Claude > OpenAI > Gemini > Demo
            if settings.ANTHROPIC_API_KEY:
                return self._providers["anthropic"]
            elif settings.OPENAI_API_KEY:
                return self._providers["openai"]
            elif settings.GEMINI_API_KEY:
                return self._providers["gemini"]
            else:
                return self._providers["demo"]  # Fallback to demo
        else:
            return self._providers["demo"]

    async def list_available(self) -> list[dict]:
        """List semua providers dan availability-nya"""
        result = []
        for name, provider in self._providers.items():
            available = await provider.is_available()
            info = provider.get_info()
            info["available"] = available
            result.append(info)
        return result

    async def generate(
        self, request: ChatRequest, provider_name: Optional[str] = None
    ) -> ChatResponse:
        """Generate response - auto-select provider jika tidak di-specify"""
        if provider_name:
            provider = self.get_provider(provider_name)
        else:
            provider = self.get_default_provider()

        return await provider.generate(request)


# Singleton instance
provider_manager = ProviderManager()
