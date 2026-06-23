import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.workflow import Workflow, WorkflowVersion
from app.repositories.workflow_repository import WorkflowRepository
from app.schemas.workflows import (
    CreateWorkflowRequestSchema,
    UpdateWorkflowRequestSchema,
    WorkflowGraphSchema,
    WorkflowListResponseSchema,
    WorkflowResponseSchema,
    WorkflowSummarySchema,
    WorkflowVersionListResponseSchema,
    WorkflowVersionSummarySchema,
)
from app.services.workflow_validation_service import workflow_validation_service


class WorkflowService:
    def __init__(self, repository: WorkflowRepository | None = None) -> None:
        self.repository = repository or WorkflowRepository()

    def _validate_or_raise(self, graph: WorkflowGraphSchema) -> None:
        errors = workflow_validation_service.validate_graph(graph)
        if errors:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={
                    "message": "Workflow graph validation failed.",
                    "errors": [error.model_dump(by_alias=True) for error in errors],
                },
            )

    def _to_summary(
        self,
        workflow: Workflow,
        version: WorkflowVersion | None,
    ) -> WorkflowSummarySchema:
        return WorkflowSummarySchema(
            id=str(workflow.id),
            tenantId=workflow.tenant_id,
            name=workflow.name,
            description=workflow.description,
            currentVersionNumber=version.version_number if version else 0,
            createdAt=workflow.created_at.isoformat(),
            updatedAt=workflow.updated_at.isoformat(),
        )

    def _sync_graph_metadata(
        self,
        workflow: Workflow,
        graph: WorkflowGraphSchema,
    ) -> WorkflowGraphSchema:
        graph_dict = graph.model_dump()
        graph_dict["metadata"]["id"] = str(workflow.id)
        return WorkflowGraphSchema.model_validate(graph_dict)

    async def create_workflow(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        payload: CreateWorkflowRequestSchema,
    ) -> WorkflowResponseSchema:
        self._validate_or_raise(payload.graph)
        workflow, version = await self.repository.create_workflow_with_version(
            session,
            tenant_id=tenant_id,
            name=payload.graph.metadata.name,
            description=payload.graph.metadata.description,
            schema_version=payload.graph.schemaVersion,
            graph=payload.graph.model_dump(),
        )
        return WorkflowResponseSchema(
            workflow=self._to_summary(workflow, version),
            graph=WorkflowGraphSchema.model_validate(version.graph),
        )

    async def update_workflow(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        workflow_id: uuid.UUID,
        payload: UpdateWorkflowRequestSchema,
    ) -> WorkflowResponseSchema:
        self._validate_or_raise(payload.graph)
        workflow = await self.repository.get_workflow(
            session, tenant_id=tenant_id, workflow_id=workflow_id
        )
        if workflow is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workflow not found.")

        synced_graph = self._sync_graph_metadata(workflow, payload.graph)
        version = await self.repository.append_version(
            session,
            workflow,
            schema_version=synced_graph.schemaVersion,
            graph=synced_graph.model_dump(),
            name=synced_graph.metadata.name,
            description=synced_graph.metadata.description,
        )
        return WorkflowResponseSchema(
            workflow=self._to_summary(workflow, version),
            graph=WorkflowGraphSchema.model_validate(version.graph),
        )

    async def get_workflow(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        workflow_id: uuid.UUID,
    ) -> WorkflowResponseSchema:
        workflow = await self.repository.get_workflow(
            session, tenant_id=tenant_id, workflow_id=workflow_id
        )
        if workflow is None or workflow.current_version is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workflow not found.")

        graph = WorkflowGraphSchema.model_validate(workflow.current_version.graph)
        return WorkflowResponseSchema(
            workflow=self._to_summary(workflow, workflow.current_version),
            graph=self._sync_graph_metadata(workflow, graph),
        )

    async def list_workflows(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
    ) -> WorkflowListResponseSchema:
        workflows = await self.repository.list_workflows(session, tenant_id=tenant_id)
        summaries = [
            self._to_summary(workflow, workflow.current_version)
            for workflow in workflows
            if workflow.current_version is not None
        ]
        return WorkflowListResponseSchema(workflows=summaries)

    async def list_versions(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        workflow_id: uuid.UUID,
    ) -> WorkflowVersionListResponseSchema:
        workflow = await self.repository.get_workflow(
            session, tenant_id=tenant_id, workflow_id=workflow_id
        )
        if workflow is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workflow not found.")

        versions = await self.repository.list_versions(session, workflow_id=workflow_id)
        return WorkflowVersionListResponseSchema(
            versions=[
                WorkflowVersionSummarySchema(
                    id=str(version.id),
                    workflowId=str(version.workflow_id),
                    versionNumber=version.version_number,
                    schemaVersion=version.schema_version,
                    createdAt=version.created_at.isoformat(),
                )
                for version in versions
            ]
        )

    async def delete_workflow(
        self,
        session: AsyncSession,
        *,
        tenant_id: str,
        workflow_id: uuid.UUID,
    ) -> None:
        workflow = await self.repository.get_workflow(
            session, tenant_id=tenant_id, workflow_id=workflow_id
        )
        if workflow is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workflow not found.")
        await self.repository.soft_delete(session, workflow)


workflow_service = WorkflowService()
