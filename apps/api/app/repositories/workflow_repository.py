import uuid
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.workflow import Workflow, WorkflowVersion


class WorkflowRepository:
    async def create_workflow_with_version(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        name: str,
        description: str,
        schema_version: int,
        graph: dict,
    ) -> tuple[Workflow, WorkflowVersion]:
        workflow = Workflow(
            tenant_id=tenant_id,
            name=name,
            description=description,
        )
        session.add(workflow)
        await session.flush()

        graph = dict(graph)
        metadata = dict(graph.get("metadata") or {})
        metadata["id"] = str(workflow.id)
        graph["metadata"] = metadata

        version = WorkflowVersion(
            workflow_id=workflow.id,
            version_number=1,
            schema_version=schema_version,
            graph=graph,
        )
        session.add(version)
        await session.flush()

        workflow.current_version_id = version.id
        await session.commit()
        await session.refresh(workflow)
        await session.refresh(version)
        return workflow, version

    async def append_version(
        self,
        session: AsyncSession,
        workflow: Workflow,
        *,
        schema_version: int,
        graph: dict,
        name: str | None = None,
        description: str | None = None,
    ) -> WorkflowVersion:
        result = await session.execute(
            select(WorkflowVersion.version_number)
            .where(WorkflowVersion.workflow_id == workflow.id)
            .order_by(WorkflowVersion.version_number.desc())
            .limit(1)
        )
        latest_version_number = result.scalar_one_or_none() or 0

        graph = graph.copy()
        graph["metadata"] = {**graph.get("metadata", {}), "id": str(workflow.id)}

        version = WorkflowVersion(
            workflow_id=workflow.id,
            version_number=latest_version_number + 1,
            schema_version=schema_version,
            graph=graph,
        )
        session.add(version)
        await session.flush()

        workflow.current_version_id = version.id
        if name is not None:
            workflow.name = name
        if description is not None:
            workflow.description = description

        await session.commit()
        await session.refresh(workflow)
        await session.refresh(version)
        return version

    async def get_workflow(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        workflow_id: uuid.UUID,
    ) -> Workflow | None:
        result = await session.execute(
            select(Workflow)
            .options(selectinload(Workflow.current_version))
            .where(
                Workflow.id == workflow_id,
                Workflow.tenant_id == tenant_id,
                Workflow.deleted_at.is_(None),
            )
        )
        return result.scalar_one_or_none()

    async def list_workflows(self, session: AsyncSession, *, tenant_id: str) -> list[Workflow]:
        result = await session.execute(
            select(Workflow)
            .options(selectinload(Workflow.current_version))
            .where(Workflow.tenant_id == tenant_id, Workflow.deleted_at.is_(None))
            .order_by(Workflow.updated_at.desc())
        )
        return list(result.scalars().all())

    async def list_versions(
        self,
        session: AsyncSession,
        *,
        workflow_id: uuid.UUID,
    ) -> list[WorkflowVersion]:
        result = await session.execute(
            select(WorkflowVersion)
            .where(WorkflowVersion.workflow_id == workflow_id)
            .order_by(WorkflowVersion.version_number.desc())
        )
        return list(result.scalars().all())

    async def soft_delete(
        self,
        session: AsyncSession,
        workflow: Workflow,
    ) -> Workflow:
        workflow.deleted_at = datetime.now(UTC)
        await session.commit()
        await session.refresh(workflow)
        return workflow
