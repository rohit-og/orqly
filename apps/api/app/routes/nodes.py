from fastapi import APIRouter, HTTPException, status

from app.schemas.nodes import NodeCatalogEntrySchema, NodeCatalogResponseSchema
from app.services.node_catalog_service import node_catalog_service

router = APIRouter()


@router.get("/nodes", response_model=NodeCatalogResponseSchema)
async def list_nodes() -> NodeCatalogResponseSchema:
    return node_catalog_service.list_nodes()


@router.get("/nodes/{node_type}", response_model=NodeCatalogEntrySchema)
async def get_node(node_type: str) -> NodeCatalogEntrySchema:
    entry = node_catalog_service.get_node(node_type)
    if entry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Node type not found.")
    return entry
