"""
KVT-AI - Providers Route
List dan manage AI providers.
"""

from fastapi import APIRouter

from providers.manager import provider_manager

router = APIRouter()


@router.get("/")
async def list_providers():
    """List semua AI providers dan status availability"""
    providers = await provider_manager.list_available()
    return {"providers": providers}


@router.get("/{provider_name}")
async def get_provider_info(provider_name: str):
    """Detail info satu provider"""
    try:
        provider = provider_manager.get_provider(provider_name)
        available = await provider.is_available()
        info = provider.get_info()
        info["available"] = available
        return info
    except ValueError as e:
        return {"error": str(e)}
