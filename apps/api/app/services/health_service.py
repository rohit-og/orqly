from datetime import UTC, datetime

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.schemas.health import HealthResponse


async def get_health_status(db_session: AsyncSession | None = None) -> HealthResponse:
    settings = get_settings()

    database_status = "unknown"
    if db_session is not None:
        try:
            await db_session.execute(text("SELECT 1"))
            database_status = "ok"
        except Exception:
            database_status = "error"

    # Redis connectivity check can be expanded with redis.asyncio client later.
    redis_status = "configured" if settings.redis_url else "not_configured"

    return HealthResponse(
        status="ok",
        service=settings.app_name,
        timestamp=datetime.now(UTC),
        database=database_status,
        redis=redis_status,
    )

