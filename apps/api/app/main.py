import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.config import get_settings
from app.core.logging import configure_logging
from app.routes.health import router as health_router

settings = get_settings()
configure_logging(settings.log_level)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def app_lifespan(_: FastAPI):
    logger.info(
        "api_starting",
        extra={
            "tenant_id": settings.default_tenant_id,
            "workflow_id": "system",
            "execution_id": "startup",
            "node_id": "api",
        },
    )
    yield
    logger.info(
        "api_stopping",
        extra={
            "tenant_id": settings.default_tenant_id,
            "workflow_id": "system",
            "execution_id": "shutdown",
            "node_id": "api",
        },
    )


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Operational infrastructure backend for AI workflows and autonomous agents.",
    lifespan=app_lifespan,
)

app.include_router(health_router, prefix="/api/v1", tags=["health"])
