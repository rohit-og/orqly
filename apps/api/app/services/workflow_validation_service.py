from jsonschema import Draft202012Validator

from app.schemas.nodes import WorkflowValidationErrorSchema
from app.schemas.workflows import WorkflowGraphSchema
from app.services.node_catalog_service import node_catalog_service


class WorkflowValidationService:
    def validate_graph(self, graph: WorkflowGraphSchema) -> list[WorkflowValidationErrorSchema]:
        errors: list[WorkflowValidationErrorSchema] = []

        for node in graph.nodes:
            node_type = node.type
            if not node_type:
                errors.append(
                    WorkflowValidationErrorSchema(
                        nodeId=node.id,
                        message="Node is missing a type.",
                    )
                )
                continue

            catalog_entry = node_catalog_service.get_node(node_type)
            if catalog_entry is None:
                errors.append(
                    WorkflowValidationErrorSchema(
                        nodeId=node.id,
                        message=f"Unknown node type '{node_type}'.",
                    )
                )
                continue

            config = node.data.config if node.data else {}
            if not isinstance(config, dict):
                config = {}

            validator = Draft202012Validator(catalog_entry.configJsonSchema)
            for error in sorted(validator.iter_errors(config), key=lambda e: list(e.path)):
                field = ".".join(str(part) for part in error.path) or None
                errors.append(
                    WorkflowValidationErrorSchema(
                        nodeId=node.id,
                        field=field,
                        message=error.message,
                    )
                )

        return errors


workflow_validation_service = WorkflowValidationService()
