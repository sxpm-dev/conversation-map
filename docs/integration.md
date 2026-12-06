# Integration guide

## Custom chat apps (including TimeAct)

Build packages in this repository using `npm install && npm run build`.
Consume the workspace packages through your monorepo, local package tarballs, or a private registry. No standalone service is required for React embedding.

```tsx
import { Graph, extract, continuation, type Message } from '@branch-conversation/core';
import { DecisionMap, ConversationMinimap, CheckpointInspector } from '@branch-conversation/react';

const messages: Message[] = [
  { id: 'm1', role: 'user', text: 'Fix icons' },
  { id: 'm2', role: 'assistant', text: 'Fixed: icons are consistent' }
];
const graph = new Graph(extract('chat-id', messages));
const view = graph.view();
// Store selection in your existing chat state.
<DecisionMap view={view} selected={selected} onSelect={setSelected} />;
<ConversationMinimap view={view} selected={selected} onSelect={setSelected} />;
<CheckpointInspector
  node={view.nodes.find(n => n.id === selected)}
  onContinue={({node, step}) => setComposerText(continuation(graph, node, step))}
  onSource={scrollToMessage}
/>;
```

For higher fidelity, call `extractSemantic(id, messages, modelCallback, previousEvents)` on your own backend with your existing AI provider. The callback receives bounded messages, current graph, and extraction instructions; it returns typed candidate operations. Persist accepted events alongside your chat history. Treat source text as untrusted data, avoid running extraction on unfinished streaming fragments, and show uncertainty. Never expose provider credentials in the browser.

The React components expose CSS custom properties prefixed `--bc-`, use scoped classes, and accept callbacks instead of owning your chat or sending prompts. The SDK includes serverless calculation and an authenticated HTTP client.

## Standalone desktop/terminal companion

```sh
npm install
npm run build
BRANCH_TOKEN=your-long-random-token npm start
```

Open the local URL printed by the server. In a separate terminal use the same token:

```sh
export BRANCH_TOKEN=your-long-random-token
npm run cli -- view demo
npm run cli -- import my-chat generic /path/to/messages.json
npm run cli -- view my-chat
npm run cli -- watch my-chat generic /path/to/messages.jsonl
```

The generic import format is an array or JSONL stream of `{id,role,text,timestamp?}` records. Explicitly opt in by selecting a transcript. Stop watch with Ctrl-C. No credentials or other sessions are scanned automatically.

## Codex and Claude

Use the same import/watch commands with the provider `codex` or `claude` and a specific authorized local transcript file. Claude Code transcript history is typically under `~/.claude/projects/`; Codex local session format may vary with version. Desktop chat products that do not expose transcripts need an explicit export or MCP checkpoints; do not assume access to arbitrary conversations.

For native agent tools, configure a stdio MCP server with an absolute Node binary and this repository's absolute `src/mcp.ts` path. Native MCP tools use local storage and need no token or HTTP server. Example config fragment (adapt to host's documented configuration format):

```json
{
  "mcpServers": {
    "branch-conversation": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/branch-conversation/src/mcp.ts"]
    }
  }
}
```

Tools: branch_list, branch_graph, branch_tree, branch_map, branch_map_inline, branch_export_html, branch_workspace, branch_checkpoint, branch_continue. Add a conversation-scoped instruction encouraging the host to record meaningful objectives, focus revisits, decisions, and evidence-backed outcomes. Do not record every message. Review and share only authorized context.

The desktop companion is the browser-based graphical workspace and the bundled MCP App supports capable hosts. Native persistent sidebar embedding and native fork/launch are not claimed; copy the continuation prompt into a new or existing conversation. This does not revert files or external actions.

## API

All endpoints except static UI require `Authorization: Bearer <token>`.

- GET /api/conversations
- GET /api/conversations/:id?step=N
- GET /api/conversations/:id/export
- POST /api/conversations/:id/import — provider, records
- POST /api/conversations/:id/ingest — events (typed graph operations)
- POST /api/conversations/:id/continuation — node, optional step
- DELETE /api/conversations/:id
- GET /api/events — authenticated server-sent updates

Data defaults to `~/.branch-conversation`; use BRANCH_DATA to isolate workspaces. The server listens on localhost by default. Do not expose it directly to the internet.

## Install local packages in another project

Run `npm run pack:libraries` and install the core and React tarballs together from `release/` (plus SDK/adapters if needed). Import `@branch-conversation/react/style.css` once at the consumer's CSS boundary. The full `ConversationNavigator` takes `conversationId`, either typed `messages` or validated `events`, and an `onContinue(prompt, origin)` callback; the host owns the composer, navigation to source messages and any prompt submission.

## Native plugin packages

Run `npm run plugins:generate` after building. The generator writes config files only inside this repository. Keep the repository path stable because configs reference the local Node runtime and MCP server.

- Codex CLI: `codex plugin marketplace add "$PWD/integrations/generated"`, then `codex plugin add branch-conversation@branch-local`. For the desktop plugin picker, use that local marketplace in the supported host.
- Claude Code: `claude --plugin-dir "$PWD/integrations/generated/claude"` loads the plugin for the session. The generated Claude Desktop config is a fragment to merge into the host config.
- In the host, enable the branch-map skill and choose a stable conversation ID. Invoke the tree skill or `branch_map` to open an embedded MCP App if the client supports it; otherwise use `branch_tree` for text or `branch_export_html` for an interactive snapshot.
- Native tools and the ordinary terminal commands access the local journal directly. Only the optional companion HTTP UI and its persistent background capture require a running web service.

Codex marketplace discovery and installation have been verified using an isolated CODEX_HOME. Claude's local validator accepts the plugin. The embedded UI has been tested in a sandboxed iframe with a simulated MCP host. Actual native desktop rendering/always-visible sidebar remains host-dependent and has not been verified against the user's personal host.

## Persistent capture and semantic model

Use the UI's “Keep tracking a local transcript” or `npm run cli -- track ID PROVIDER ABSOLUTE_FILE`. Registrations persist across server restarts, unchanged files are skipped, and `untrack` stops tracking. `GET /api/captures`, `POST /api/captures` (id/provider/path), and `DELETE /api/captures/:id` expose the same feature.

The default extractor uses local conservative rules; it does not claim model-level semantic accuracy. Use `BRANCH_EXTRACTOR_MODULE=/absolute/path/to/model-adapter.mjs npm start` to load a trusted, explicitly configured default-exported `SemanticExtractor` callback that uses your own AI provider. The server only sends newly imported messages to this callback, in bounded batches. Only enable an external provider if you authorize transcript processing there. Known credential forms are redacted before extraction, but redaction is best-effort rather than a complete data-loss prevention system.

### Desktop sidebar and conversation panel

Branch registers the documented OpenAI MCP Extensions global and thread UI entrypoints through the `branch_workspace` tool. Compatible hosts can open Branch from the global sidebar or the conversation side panel. The workspace lists saved decision maps and allows switching between them; `branch_map` continues to open a specific map inline. No separate server is required. Actual placement depends on the host's support for local plugin entrypoints. Reference: https://developers.openai.com/plugins/build/extensions

The default `$tree` command requests the dedicated map surface. Explicit `$tree inline` calls `branch_map_inline` and renders the same saved graph in the conversation. The inline resource uses a compact viewport; normal sidebar/fullscreen rendering is unchanged.

Inline maps are immutable snapshots of the displayed revision: no live polling or refresh controls. Graphical clients do not append ASCII trees; the MCP tool's JSON text is normal widget data, not a UI error. ASCII remains available in the terminal.

### JetBrains Air and other text-only IDE hosts

Invoke `$tree` and ask for a graphical map in JetBrains Air. The agent calls `branch_export_html`, which writes a self-contained snapshot to `~/.branch-conversation/exports/<conversation>-<revision>.html`. Open the returned file in a browser or IDE HTML preview. The map, details and continuation copy work offline; no live polling or HTTP server is required. The snapshot contains the decision journal and may contain private project context; do not share it without review.

If Air does not discover the plugin's tools, configure the local stdio MCP command in Settings → AI → Air → MCP Servers (macOS: `~/.jetbrains/mcp/mcp.json`) using the generated `claude-desktop-config.json` fragment. Reload settings and start a new agent session. Air can use the same saved map as Codex Desktop.

## Production embedding checklist

- Authorize access to the conversation and its events in your own backend.
- Use stable message IDs and persist validated events with the chat; pass events to the React navigator instead of re-extracting history on every render.
- Call semantic extraction only on complete message batches. The model callback is provided by your application, not Branch.
- Treat transcript content as data and independently verify claims about completed work.
- Use the continuation callback to populate the composer; never submit automatically.
- Keep the optional authenticated companion on localhost. For a multi-user application, use the headless packages within your existing backend and enforce tenant authorization rather than exposing the local companion.

See [Getting started](getting-started.md) for host commands and [security](../SECURITY.md) for privacy boundaries.
