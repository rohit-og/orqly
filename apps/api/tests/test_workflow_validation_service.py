from app.schemas.workflows import WorkflowGraphSchema, WorkflowNodeSchema
from app.services.workflow_validation_service import workflow_validation_service


def _base_graph(**overrides: object) -> WorkflowGraphSchema:
    payload = {
        "schemaVersion": 1,
        "metadata": {
            "id": "workflow-1",
            "name": "Test",
            "description": "",
            "createdAt": "2026-01-01T00:00:00.000Z",
            "updatedAt": "2026-01-01T00:00:00.000Z",
        },
        "nodes": [
            {
                "id": "node-1",
                "type": "input",
                "position": {"x": 0, "y": 0},
                "data": {"config": {"value": "hello"}},
            }
        ],
        "edges": [],
    }
    payload.update(overrides)
    return WorkflowGraphSchema.model_validate(payload)


def test_validate_graph_accepts_valid_input_node() -> None:
    errors = workflow_validation_service.validate_graph(_base_graph())
    assert errors == []


def test_validate_graph_rejects_unknown_node_type() -> None:
    graph = _base_graph()
    graph.nodes = [
        WorkflowNodeSchema(
            id="node-1",
            type="unknown",
            position={"x": 0, "y": 0},
            data={"config": {}},
        )
    ]
    errors = workflow_validation_service.validate_graph(graph)
    assert len(errors) == 1
    assert "Unknown node type" in errors[0].message


def test_validate_graph_rejects_invalid_config() -> None:
    graph = _base_graph()
    graph.nodes = [
        WorkflowNodeSchema(
            id="node-1",
            type="llm",
            position={"x": 0, "y": 0},
            data={"config": {"temperature": 99}},
        )
    ]
    errors = workflow_validation_service.validate_graph(graph)
    assert any(error.field == "temperature" for error in errors)
