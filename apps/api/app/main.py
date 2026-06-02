from fastapi import FastAPI

from app.routes.health import router as health_router

app = FastAPI(
    title="Orqly API",
    version="0.1.0",
    description="Operational infrastructure backend for AI workflows and autonomous agents.",
)

app.include_router(health_router, prefix="/api/v1", tags=["health"])
