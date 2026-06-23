from pathlib import Path

from app.schemas.nodes import NodeCatalogEntrySchema, NodeCatalogResponseSchema


def _catalog_path() -> Path:
    return (
        Path(__file__).resolve().parents[4]
        / "packages"
        / "nodes"
        / "src"
        / "catalog"
        / "built-in-nodes.json"
    )


class NodeCatalogService:
    def __init__(self) -> None:
        self._entries: list[NodeCatalogEntrySchema] | None = None

    def _load_entries(self) -> list[NodeCatalogEntrySchema]:
        if self._entries is None:
            import json

            raw = json.loads(_catalog_path().read_text(encoding="utf-8"))
            self._entries = [NodeCatalogEntrySchema.model_validate(item) for item in raw]
        return self._entries

    def list_nodes(self) -> NodeCatalogResponseSchema:
        return NodeCatalogResponseSchema(nodes=self._load_entries())

    def get_node(self, node_type: str) -> NodeCatalogEntrySchema | None:
        for entry in self._load_entries():
            if entry.type == node_type:
                return entry
        return None

    def has_node_type(self, node_type: str) -> bool:
        return any(entry.type == node_type for entry in self._load_entries())


node_catalog_service = NodeCatalogService()
