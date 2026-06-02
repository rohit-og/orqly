from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.schemas.health import HealthResponse
from app.services.health_service import get_health_status

router = APIRouter()


@router.get("/health", summary="Health check", response_model=HealthResponse)
async def health_check(
    db_session: Annotated[AsyncSession, Depends(get_db_session)],
) -> HealthResponse:
    return await get_health_status(db_session=db_session)
