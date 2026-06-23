# Adding a Node

Orqly nodes are defined in three layers for Phase 1:

1. **Catalog metadata** in `@orqly/nodes`
2. **Editor implementation** in `apps/web`
3. **Backend validation** via the shared JSON Schema in the catalog

## 1. Add catalog metadata

Edit [`packages/nodes/src/catalog/built-in-nodes.json`](../../packages/nodes/src/catalog/built-in-nodes.json) and add an entry with:

- `id` — stable identifier (`orqly.node.my-node`)
- `type` — React Flow node type key
- `label`, `description`, `icon`, `sidebarGroup`, `accent`
- `executionMetadata` — input/output ports
- `defaultConfig` — defaults for new nodes
- `configJsonSchema` — JSON Schema used by the API validator
- optional `ui.fields` — properties panel hints

## 2. Add editor implementation

In `apps/web/components/workflow/nodes/`:

1. Create `my-node.tsx` with a React Flow component using `BaseNode`
2. Add Zod schema + component mapping in [`built-in-implementations.ts`](../../apps/web/components/workflow/registry/built-in-implementations.ts)
3. Add icon mapping in [`node-icons.tsx`](../../apps/web/components/workflow/registry/node-icons.tsx) if needed

Registration happens automatically through [`register-built-in-nodes.ts`](../../apps/web/components/workflow/registry/register-built-in-nodes.ts).

## 3. Verify

- Node appears in the sidebar library
- Drag onto canvas and configure in the properties panel
- Save workflow to API — backend validates config against `configJsonSchema`
- `GET /api/v1/nodes` lists the new node

## Notes

- Keep Zod schemas in the web app aligned with `configJsonSchema`
- Dynamic plugin loading is planned for a later phase
- Execution handlers belong in `@orqly/workflow-engine` (Phase 2)
