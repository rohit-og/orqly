from fastapi import Header

from app.core.config import get_settings

settings = get_settings()


def get_tenant_id(x_tenant_id: str | None = Header(default=None, alias="X-Tenant-Id")) -> str:
    return x_tenant_id or settings.default_tenant_id
