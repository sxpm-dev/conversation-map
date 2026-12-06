# Getting started

Branch is a local-first decision map for long AI conversations. It records meaningful objectives, decisions, evidence-based outcomes, independent checks and revisits. It prepares continuation prompts; it never automatically sends them or rolls back work.

## Install

Requirements: Node.js 24+ and npm. In the repository directory:

```sh
npm ci
npm run build
npm run plugins:generate
```

Keep the checkout in a stable location because generated local plugins reference the local Node binary and source paths. See [host and embedding integration](integration.md) for details.

## Use it with your AI

Once the tool server is available, ask your agent:

> Track meaningful objectives, decisions and outcomes in this conversation using Branch. Preserve original user requests, independent checks and evidence-backed blockers. Reuse objective IDs when revisiting work. Show the decision map.

- `$tree` (or the tree skill) opens the dedicated map in a compatible graphical host.
- `$tree inline` explicitly creates a fixed inline widget snapshot.
- In a terminal, ask for the ASCII decision tree.
- In an IDE without MCP Apps, ask for `branch_export_html` and open the returned HTML file.
- Select a node to inspect its current outcome and expand any number of independent checkpoints. Copy a prompt from the chosen revision and review it before submitting.

Graphical widgets do not require a duplicate ASCII response. Live mode polls saved graph state, not every incoming AI message. The host must record events or import a transcript.

## Codex

```sh
codex plugin marketplace add "$PWD/integrations/generated"
codex plugin add branch-conversation@branch-local
```

Reload Codex and start a new session if the tools are missing. In supported desktop hosts the plugin provides dedicated and inline maps; in text-only Codex sessions use the tree. Availability depends on host support.

## Claude

```sh
claude --plugin-dir "$PWD/integrations/generated/claude"
```

Select the branch-map or tree skill, or ask for the decision history in natural language. For Claude Desktop merge the generated MCP config fragment into the existing settings and reload. MCP graphical rendering is host-dependent.

## Terminal and other agents

```sh
npm run cli -- view demo
npm run cli -- import my-chat generic /absolute/path/to/chat.jsonl
npm run cli -- view my-chat
npm run cli -- watch my-chat generic /absolute/path/to/chat.jsonl
npm run cli -- prompt my-chat NODE_ID
npm run cli -- offline generic /absolute/path/to/chat.jsonl
```

Providers: `generic`, `codex`, `claude`. Generic format: JSON array or JSONL of `{id,role,text,timestamp?}` records. The terminal viewer supports j/k select, n/p replay, /search, c continuation, q quit. Ctrl-C stops watch.

Any compatible stdio MCP host can use the server config in [integration.md](integration.md). If MCP is not available, use explicit transcript import or the headless core.

## Troubleshooting

- Skills without tools: check the absolute stdio command, Node version, built widget and the host's MCP settings; reload or start a new agent session.
- JSON payload: normal for the graphical MCP tool. Use the HTML export for clients that cannot render MCP Apps; only print ASCII in a text client.
- Stale map: have the agent record meaningful changed events using the existing node IDs or import newer transcript records; refresh the live panel or request a new inline snapshot.
- Local data: `~/.branch-conversation`, configurable with `BRANCH_DATA`. Do not publish private transcript exports.

The optional web companion supports persistent background tracking. See [integration guide](integration.md) and [privacy and security](../SECURITY.md).
