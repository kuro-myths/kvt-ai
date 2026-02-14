"""
KVT-AI - Database Models
"""

import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean, Text, Integer, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import enum

from database import Base


class PrivacyMode(str, enum.Enum):
    LOCAL = "local"
    GITHUB = "github"
    EXTERNAL = "external"
    STRICT = "strict"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    github_id = Column(String(50), unique=True, nullable=True)
    username = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    github_token = Column(String(500), nullable=True)
    privacy_mode = Column(SQLEnum(PrivacyMode), default=PrivacyMode.LOCAL)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    projects = relationship("Project", back_populates="user")
    chat_sessions = relationship("ChatSession", back_populates="user")


class Project(Base):
    __tablename__ = "projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    project_type = Column(String(50), nullable=False)  # laravel, nextjs, fullstack, vtuber, ai_saas
    github_repo = Column(String(300), nullable=True)
    status = Column(String(30), default="created")  # created, generating, ready, pushed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="projects")


class ChatSession(Base):
    """
    Hanya menyimpan metadata jika privacy_mode bukan strict.
    Prompt dan response TIDAK disimpan jika strict mode.
    """
    __tablename__ = "chat_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(300), nullable=True)
    model_used = Column(String(100), nullable=True)
    provider_used = Column(String(50), nullable=True)
    privacy_mode = Column(SQLEnum(PrivacyMode), default=PrivacyMode.LOCAL)
    message_count = Column(Integer, default=0)
    # Tidak ada kolom prompt/response disimpan
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="chat_sessions")
