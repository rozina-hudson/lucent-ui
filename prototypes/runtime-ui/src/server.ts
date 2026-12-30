import { readFile } from 'node:fs/promises';
import { RESOURCE_MIME_TYPE, registerAppResource, registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { describeCatalog } from './catalog.js';
import { validateSpec } from './protocol.js';

const VIEW_URI = 'ui://lucent/view.html';

export const TOOL_DESCRIPTION = `Shows the user an interactive interface built from Lucent UI components.
Use it when a table, chart, form or set of actions is clearer than text.

"components" is a flat list. Each item has a unique "id", a "component" name, and that component's props as sibling keys. Exactly one item has the id "root". Containers list the ids of their children.

Any string, number or boolean prop, and any table or chart data, can be a literal or a binding to "data": {"@path": "/customer/name"}. Inputs write back to the path they are bound to.

A button's action is {"event": {"name": "save", "context": {"email": {"@path": "/email"}}}}. When it is clicked you receive a user message with the name and the current values.

Example:
{"components": [
  {"id": "root", "component": "Card", "children": ["form"]},
  {"id": "form", "component": "Stack", "gap": "4", "children": ["email", "save"]},
  {"id": "email", "component": "Input", "label": "Email", "type": "email", "value": {"@path": "/email"}},
  {"id": "save", "component": "Button", "text": "Save", "action": {"event": {"name": "save", "context": {"email": {"@path": "/email"}}}}}
], "data": {"email": ""}}

Components:

${describeCatalog()}`;

const server = new McpServer({ name: 'lucent-runtime-ui', version: '0.0.1' });

registerAppTool(
  server,
  'show_interface',
  {
    title: 'Show interface',
    description: TOOL_DESCRIPTION,
    inputSchema: z.object({
      components: z.array(z.looseObject({ id: z.string(), component: z.string() })).min(1),
      data: z.record(z.string(), z.unknown()).optional(),
    }),
    annotations: { readOnlyHint: true },
    _meta: { ui: { resourceUri: VIEW_URI } },
  },
  async (spec) => {
    const problems = validateSpec(spec);
    if (problems.length > 0) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Nothing was shown. Fix these and call again:\n- ${problems.join('\n- ')}` }],
      };
    }
    return {
      content: [{ type: 'text', text: 'The interface is on screen. Wait for the user to act on it.' }],
      structuredContent: spec,
    };
  },
);

registerAppResource(server, 'Lucent runtime UI', VIEW_URI, {}, async () => ({
  contents: [
    {
      uri: VIEW_URI,
      mimeType: RESOURCE_MIME_TYPE,
      text: await readFile(new URL('./view.html', import.meta.url), 'utf8'),
    },
  ],
}));

await server.connect(new StdioServerTransport());
