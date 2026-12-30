# Runtime UI prototype

An AI agent sends JSON, and Lucent components appear in the chat. Button clicks go back to the agent.

- **Format:** [A2UI](https://a2ui.org) 1.0 with a custom Lucent catalog of 12 components.
- **Delivery:** an [MCP App](https://modelcontextprotocol.io): one tool, `show_interface`, and one self-contained HTML view.
- **Status:** an experiment. It is not published, and Lucent's own dependencies are unchanged.

## Try it in a browser

From this folder:

```bash
pnpm install && pnpm demo
```

This opens a stand-in for a chat app. It runs the view in a sandbox with no network access and prints the messages the view sends back. Add `&theme=dark` to the address for dark mode.

## Try it in Claude Desktop

Run `pnpm install && pnpm build`, add this to `claude_desktop_config.json`, and restart Claude:

```json
{
  "mcpServers": {
    "lucent-runtime-ui": {
      "command": "node",
      "args": ["/absolute/path/to/lucent-ui/prototypes/runtime-ui/dist/server.js"]
    }
  }
}
```

Then ask: "Compare three hosting plans and let me pick one. Show it as an interface."

ChatGPT needs a server it can reach over HTTPS. This one only runs locally over stdio.

## How it works

| File | Role |
| --- | --- |
| `src/catalog.ts` | Builds the schemas and the text the model reads from Lucent's manifests |
| `src/protocol.ts` | Wraps and checks the JSON, with errors the model can act on |
| `src/components.tsx` | Connects each catalog entry to the Lucent component |
| `src/server.ts` | The MCP server |
| `src/view.tsx` | The page that runs inside the chat |
| `demo/agent-written/` | First attempts by an agent that saw only the tool description, unedited |

## What we learned

- **Manifests cover most of a catalog.** 41 of the 56 props come straight from them. The other 15 need a runtime shape: child ids, named actions, bound values and table or chart data.
- **An agent could use it from the description alone.** It wrote six screens. Two were valid as written. The other four failed only because A2UI forbids hyphens in ids, so the prototype now rewrites those ids. That is one agent and six requests, not a benchmark.
- **What the agent missed:** multi-line text, row selection and buttons in tables, status badges in cells, showing or hiding by condition, required fields, and a time picker.
- **Known rough edges:** cards in a `Row` don't share the width equally, `BarChart` doesn't tell the model its color names, and the view is 1.1 MB (about 306 kB gzipped).
- **Lucent issue found:** `Alert` text has low contrast in dark mode.
