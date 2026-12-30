import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { EXAMPLES } from '../demo/examples.js';

// Runs the built server the way Claude Desktop does. Needs `pnpm build` first.
const client = new Client({ name: 'test', version: '1.0.0' });
beforeAll(() => client.connect(new StdioClientTransport({ command: 'node', args: ['dist/server.js'] })));
afterAll(() => client.close());

test('links the tool to a self-contained view', async () => {
  const { tools } = await client.listTools();
  const uri = (tools[0]!._meta as { ui: { resourceUri: string } }).ui.resourceUri;
  const { contents } = await client.readResource({ uri });
  expect(contents[0]!.mimeType).toBe('text/html;profile=mcp-app');
  expect((contents[0] as { text: string }).text).not.toMatch(/<(script|link)[^>]+(src|href)=/);
});

test('returns a valid interface to the view', async () => {
  const spec = EXAMPLES.refund!;
  const result = await client.callTool({ name: 'show_interface', arguments: { ...spec } });
  expect(result.isError).toBeFalsy();
  expect(result.structuredContent).toEqual(spec);
});

test('tells the model how to fix an invalid one', async () => {
  const result = await client.callTool({
    name: 'show_interface',
    arguments: { components: [{ id: 'root', component: 'Badge', text: 'x', variant: 'purple' }] },
  });
  expect(result.isError).toBe(true);
  expect(JSON.stringify(result.content)).toContain('purple');
});
