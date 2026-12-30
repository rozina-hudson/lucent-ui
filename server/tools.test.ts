import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { beforeAll, describe, expect, test } from 'vitest';
import { registerTools } from './tools.js';

const client = new Client({ name: 'test', version: '1.0.0' });

async function call(name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  const [content] = result.content as { text: string }[];
  return { isError: result.isError === true, body: JSON.parse(content!.text) };
}

beforeAll(async () => {
  const server = new McpServer({ name: 'test', version: '1.0.0' });
  registerTools(server);
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
});

describe('MCP tools', () => {
  test.each(['DataTable', 'Tabs', 'PageLayout', 'Toast'])('returns the %s manifest', async (componentName) => {
    const { isError, body } = await call('get_component_manifest', { componentName });
    expect(isError).toBe(false);
    expect(body.name).toBe(componentName);
  });

  test.each([
    ['sortable table of customers', 'DataTable'],
    ['loading indicator', 'Spinner'],
    ['toasts', 'Toast'],
  ])('finds "%s"', async (query, expected) => {
    const { body } = await call('search_components', { query });
    expect(body.components.slice(0, 3).map((c: { name: string }) => c.name)).toContain(expected);
  });

  test('returns nothing for a query that matches nothing', async () => {
    const { body } = await call('search_components', { query: 'xylophone' });
    expect(body).toMatchObject({ components: [], patterns: [] });
  });
});
