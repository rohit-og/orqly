from app.services.node_catalog_service import node_catalog_service


def test_list_nodes_includes_built_ins() -> None:
    response = node_catalog_service.list_nodes()
    types = {entry.type for entry in response.nodes}
    assert types == {"input", "prompt", "llm", "condition", "http", "output"}


def test_get_node_returns_llm_metadata() -> None:
    entry = node_catalog_service.get_node("llm")
    assert entry is not None
    assert entry.id == "orqly.node.llm"
    assert entry.configJsonSchema["type"] == "object"
