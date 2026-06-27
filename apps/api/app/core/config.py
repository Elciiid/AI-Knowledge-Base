import os
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, SecretStr, field_validator


def _load_local_env() -> None:
    env_path = Path(__file__).resolve().parents[2] / ".env"
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        cleaned = line.strip()
        if not cleaned or cleaned.startswith("#") or "=" not in cleaned:
            continue

        key, value = cleaned.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


_load_local_env()


def _env(name: str, default: str) -> str:
    return os.getenv(name, default)


def _csv_env(name: str, default: str) -> list[str]:
    value = os.getenv(name, default)
    return [item.strip() for item in value.split(",") if item.strip()]


def _supabase_url_env(name: str) -> str:
    value = os.getenv(name, "").strip().rstrip("/")
    for suffix in ("/rest/v1", "/auth/v1", "/storage/v1"):
        if value.endswith(suffix):
            return value[: -len(suffix)]
    return value


class Settings(BaseModel):
    api_env: Literal["development", "test", "production"] = Field(
        default_factory=lambda: _env("API_ENV", "development")
    )
    api_name: str = Field(default_factory=lambda: _env("API_NAME", "jarvis-api"))
    api_version: str = Field(default_factory=lambda: _env("API_VERSION", "0.1.0"))
    api_v1_prefix: str = Field(default_factory=lambda: _env("API_V1_PREFIX", "/api/v1"))
    cors_origins: list[str] = Field(
        default_factory=lambda: _csv_env("API_CORS_ORIGINS", "http://localhost:3000")
    )
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = Field(
        default_factory=lambda: _env("LOG_LEVEL", "INFO").upper()
    )
    supabase_url: str = Field(default_factory=lambda: _supabase_url_env("SUPABASE_URL"))
    supabase_publishable_key: str = Field(
        default_factory=lambda: _env("SUPABASE_PUBLISHABLE_KEY", "")
    )
    supabase_secret_key: SecretStr | None = Field(
        default_factory=lambda: (
            SecretStr(os.environ["SUPABASE_SECRET_KEY"])
            if os.getenv("SUPABASE_SECRET_KEY")
            else None
        )
    )
    document_storage_bucket: str = Field(
        default_factory=lambda: _env("DOCUMENT_STORAGE_BUCKET", "company-documents")
    )
    gemini_api_key: SecretStr | None = Field(
        default_factory=lambda: (
            SecretStr(os.environ["GEMINI_API_KEY"])
            if os.getenv("GEMINI_API_KEY")
            else None
        )
    )
    gemini_embedding_model: str = Field(
        default_factory=lambda: _env("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2")
    )
    gemini_embedding_dimension: int = Field(
        default_factory=lambda: int(_env("GEMINI_EMBEDDING_DIMENSION", "768"))
    )
    gemini_chat_model: str = Field(
        default_factory=lambda: _env("GEMINI_CHAT_MODEL", "gemini-2.5-flash")
    )

    @field_validator(
        "api_name",
        "api_version",
        "api_v1_prefix",
        "document_storage_bucket",
        "gemini_embedding_model",
        "gemini_chat_model",
    )
    @classmethod
    def require_non_empty(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("configuration value cannot be empty")
        return value

    @field_validator("api_v1_prefix")
    @classmethod
    def require_api_prefix(cls, value: str) -> str:
        if not value.startswith("/"):
            raise ValueError("API prefix must start with /")
        return value.rstrip("/") or "/"

    @field_validator("cors_origins")
    @classmethod
    def require_cors_origins(cls, value: list[str]) -> list[str]:
        if not value:
            raise ValueError("API_CORS_ORIGINS must include at least one origin")
        return value

    @field_validator("gemini_embedding_dimension")
    @classmethod
    def require_positive_embedding_dimension(cls, value: int) -> int:
        if value <= 0:
            raise ValueError("GEMINI_EMBEDDING_DIMENSION must be positive")
        return value

    @property
    def is_supabase_configured(self) -> bool:
        return bool(
            self.supabase_url
            and self.supabase_publishable_key
            and "your-project-ref" not in self.supabase_url
            and "replace_me" not in self.supabase_publishable_key
        )

    @property
    def is_supabase_server_configured(self) -> bool:
        return bool(
            self.is_supabase_configured
            and self.supabase_secret_key
            and "replace_me" not in self.supabase_secret_key.get_secret_value()
        )

    @property
    def is_gemini_configured(self) -> bool:
        return bool(
            self.gemini_api_key
            and "replace_me" not in self.gemini_api_key.get_secret_value()
        )


settings = Settings()
