import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.dependencies.tenant import get_tenant_id
from app.schemas.workflows import (
    CreateWorkflowRequestSchema,
    UpdateWorkflowRequestSchema,
    WorkflowListResponseSchema,
    WorkflowResponseSchema,
    WorkflowVersionListResponseSchema,
)
from app.services.workflow_service import workflow_service

router = APIRouter()


@router.post(
    "/workflows",
    response_model=WorkflowResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
async def create_workflow(
    payload: CreateWorkflowRequestSchema,
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> WorkflowResponseSchema:
    return await workflow_service.create_workflow(session, tenant_id=tenant_id, payload=payload)


@router.get("/workflows", response_model=WorkflowListResponseSchema)
async def list_workflows(
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> WorkflowListResponseSchema:
    return await workflow_service.list_workflows(session, tenant_id=tenant_id)


@router.get("/workflows/{workflow_id}", response_model=WorkflowResponseSchema)
async def get_workflow(
    workflow_id: uuid.UUID,
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> WorkflowResponseSchema:
    return await workflow_service.get_workflow(
        session, tenant_id=tenant_id, workflow_id=workflow_id
    )


@router.put("/workflows/{workflow_id}", response_model=WorkflowResponseSchema)
async def update_workflow(
    workflow_id: uuid.UUID,
    payload: UpdateWorkflowRequestSchema,
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> WorkflowResponseSchema:
    return await workflow_service.update_workflow(
        session,
        tenant_id=tenant_id,
        workflow_id=workflow_id,
        payload=payload,
    )


@router.get("/workflows/{workflow_id}/versions", response_model=WorkflowVersionListResponseSchema)
async def list_workflow_versions(
    workflow_id: uuid.UUID,
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> WorkflowVersionListResponseSchema:
    return await workflow_service.list_versions(
        session, tenant_id=tenant_id, workflow_id=workflow_id
    )


@router.delete("/workflows/{workflow_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_workflow(
    workflow_id: uuid.UUID,
    tenant_id: str = Depends(get_tenant_id),
    session: AsyncSession = Depends(get_db_session),
) -> None:
    await workflow_service.delete_workflow(session, tenant_id=tenant_id, workflow_id=workflow_id)
