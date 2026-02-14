"""
KVT-AI - GitHub Routes
GitHub OAuth + Repository API integration.
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
import httpx

from config import settings

router = APIRouter()


@router.get("/login")
async def github_login():
    """Redirect URL untuk GitHub OAuth login"""
    client_id = settings.GITHUB_CLIENT_ID
    if not client_id:
        raise HTTPException(status_code=500, detail="GitHub Client ID belum dikonfigurasi")

    redirect_uri = settings.GITHUB_REDIRECT_URI
    scope = "user repo read:org"

    return {
        "url": (
            f"https://github.com/login/oauth/authorize"
            f"?client_id={client_id}"
            f"&redirect_uri={redirect_uri}"
            f"&scope={scope}"
        )
    }


@router.get("/callback")
async def github_callback(code: str = Query(...)):
    """Handle GitHub OAuth callback, tukar code dengan access token"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://github.com/login/oauth/access_token",
                data={
                    "client_id": settings.GITHUB_CLIENT_ID,
                    "client_secret": settings.GITHUB_CLIENT_SECRET,
                    "code": code,
                },
                headers={"Accept": "application/json"},
            )
            token_data = response.json()

        if "error" in token_data:
            raise HTTPException(status_code=400, detail=token_data.get("error_description", "OAuth failed"))

        access_token = token_data.get("access_token")

        # Ambil user info
        async with httpx.AsyncClient() as client:
            user_response = await client.get(
                "https://api.github.com/user",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Accept": "application/vnd.github.v3+json",
                },
            )
            user_data = user_response.json()

        return {
            "access_token": access_token,
            "user": {
                "id": user_data.get("id"),
                "login": user_data.get("login"),
                "name": user_data.get("name"),
                "email": user_data.get("email"),
                "avatar_url": user_data.get("avatar_url"),
                "bio": user_data.get("bio"),
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub OAuth error: {str(e)}")


@router.get("/repos")
async def list_repos(token: str = Query(...), page: int = 1, per_page: int = 30):
    """List user repositories dari GitHub"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.github.com/user/repos",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github.v3+json",
                },
                params={
                    "page": page,
                    "per_page": per_page,
                    "sort": "updated",
                    "direction": "desc",
                },
            )
            repos = response.json()

        return {
            "repos": [
                {
                    "id": r.get("id"),
                    "name": r.get("name"),
                    "full_name": r.get("full_name"),
                    "description": r.get("description"),
                    "language": r.get("language"),
                    "private": r.get("private"),
                    "html_url": r.get("html_url"),
                    "clone_url": r.get("clone_url"),
                    "updated_at": r.get("updated_at"),
                    "stargazers_count": r.get("stargazers_count"),
                }
                for r in repos
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub API error: {str(e)}")


@router.get("/repo/{owner}/{repo}/contents")
async def get_repo_contents(
    owner: str, repo: str, path: str = "", token: str = Query(...)
):
    """Ambil isi file/folder dari repository"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}/contents/{path}",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github.v3+json",
                },
            )
            return response.json()

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub API error: {str(e)}")


class CreateRepoRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    private: bool = False
    token: str


@router.post("/repo/create")
async def create_repo(req: CreateRepoRequest):
    """Buat repository baru di GitHub"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.github.com/user/repos",
                headers={
                    "Authorization": f"Bearer {req.token}",
                    "Accept": "application/vnd.github.v3+json",
                },
                json={
                    "name": req.name,
                    "description": req.description,
                    "private": req.private,
                    "auto_init": True,
                },
            )
            return response.json()

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub API error: {str(e)}")


class PushFileRequest(BaseModel):
    owner: str
    repo: str
    path: str
    content: str
    message: str = "Auto-generated by KVT-AI"
    token: str


@router.post("/repo/push")
async def push_file(req: PushFileRequest):
    """Push file ke GitHub repository"""
    import base64

    try:
        encoded_content = base64.b64encode(req.content.encode()).decode()

        # Check if file exists (untuk update)
        async with httpx.AsyncClient() as client:
            existing = await client.get(
                f"https://api.github.com/repos/{req.owner}/{req.repo}/contents/{req.path}",
                headers={
                    "Authorization": f"Bearer {req.token}",
                    "Accept": "application/vnd.github.v3+json",
                },
            )

            body = {
                "message": req.message,
                "content": encoded_content,
            }

            if existing.status_code == 200:
                body["sha"] = existing.json().get("sha")

            response = await client.put(
                f"https://api.github.com/repos/{req.owner}/{req.repo}/contents/{req.path}",
                headers={
                    "Authorization": f"Bearer {req.token}",
                    "Accept": "application/vnd.github.v3+json",
                },
                json=body,
            )
            return response.json()

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GitHub push error: {str(e)}")
