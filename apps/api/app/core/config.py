from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Orqly API"
    app_version: str = "0.1.0"
    environment: str = "development"
    log_level: str = "INFO"

    # Multi-tenant ready defaults; tenant context can be carried in app layers.
    default_tenant_id: str = Field(default="public")

    database_url: str = Field(
        default="postgresql+asyncpg://orqly:orqly@localhost:5432/orqly"
    )
    database_echo: bool = Field(default=False)

    redis_url: str = Field(default="redis://localhost:6379/0")

    web_base_url: str = Field(default="http://localhost:3000")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

