# Branch Conversation

**Find your way back through AI conversations.**

Branch turns long conversations into a navigable decision map: objectives, decisions, outcomes, independent checks and meaningful historical checkpoints. Instead of rereading the entire thread, return to the context that matters and prepare a continuation prompt.

![Branch sidebar showing a decision map and independent checks, using synthetic data](site/assets/sidebar.png)

[Getting started](docs/getting-started.md) · [Integrations and SDK](docs/integration.md) · [Product website source](site/index.html) · [Security](SECURITY.md)

## What it does

- **Map the work:** meaningful objectives and their branches, with evidence-based status and independent checks.
- **Inspect history:** original user requests where known, decisions, outcomes, and independently expandable checkpoints.
- **Continue deliberately:** copy a prompt from an objective or checkpoint into another conversation. Branch does not submit it or roll back files.
- **Choose your surface:** interactive MCP Apps panel, fixed inline snapshot, terminal text tree or standalone HTML export, depending on host capabilities.
- **Embed anywhere:** headless graph core, React navigator, SDK and transcript adapters for your own AI chat.

## Install and use

Requires Node.js 24+ and npm. From the repository directory:

```sh
npm ci
npm run build
npm run plugins:generate
```

For Codex:

```sh
codex plugin marketplace add "$PWD/integrations/generated"
codex plugin add branch-conversation@branch-local
```

For Claude Code:

```sh
claude --plugin-dir "$PWD/integrations/generated/claude"
```

Ask the agent to track meaningful objectives, decisions and outcomes in the current conversation. Invoke the tree skill (`$tree` in Codex), or ask to see the map. Use `$tree inline` for an inline snapshot explicitly. Retain the checkout in a stable path. Restart/reload the host after installing or updating plugins.

Claude Desktop, JetBrains Air and other agents can connect using the local stdio MCP config. See [getting started](docs/getting-started.md) and [integration guide](docs/integration.md).

## Terminal

```sh
npm run cli -- view demo
npm run cli -- import my-chat generic /absolute/chat.jsonl
npm run cli -- view my-chat
npm run cli -- watch my-chat generic /absolute/chat.jsonl
```

Use `codex`, `claude`, or `generic` as the provider. Native CLI and MCP run without a separate HTTP server or API key.

![ASCII decision tree in a terminal, using synthetic data](site/assets/terminal.png)

## Embed into your own chat

`npm run pack:libraries` creates installable tarballs in `release/`. Packages are not assumed to be published to npm.

| Package | Purpose |
| --- | --- |
| `@branch-conversation/core` | Graph, typed events, extraction, replay and continuation |
| `@branch-conversation/react` | Full navigator and composable React components |
| `@branch-conversation/sdk` | Headless calculation and authenticated HTTP client |
| `@branch-conversation/adapters` | Provider transcript normalization and capability contracts |

```tsx
import { ConversationNavigator } from '@branch-conversation/react';
import '@branch-conversation/react/style.css';

<ConversationNavigator
  conversationId={chat.id}
  messages={chat.messages}
  onContinue={(prompt) => setComposerText(prompt)}
/>
```

Normalize messages to `{id, role: 'user' | 'assistant', text}`. For richer extraction, use your existing backend model through `extractSemantic` and pass validated events to the navigator. Your app owns its composer, persistence, authorization and send action. See the [embedding guide](docs/integration.md#custom-chat-apps-including-timeact).

## Optional local companion

```sh
npm start
```

Open the local URL printed by the server. This provides a browser workspace and optional persistent background transcript capture. Follow its local token instructions; do not expose the local server directly to the internet.

## Privacy and expectations

Local data lives in `~/.branch-conversation` by default; set `BRANCH_DATA` to isolate environments. Capture is explicitly authorized and read-only. Known credential redaction is best-effort, not a guarantee. MCP rendering and placement depend on the host. Checkpoints are historical context, not filesystem rollback. Review exports before sharing.

## Development

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Browser tests use Chrome. Recreate product screenshots from synthetic fixtures with `npm run capture:site` after building. The static product site is in `site/`.

See [contributing](CONTRIBUTING.md), [architecture](docs/design.md), [UI design](docs/ui.md), [roadmap](docs/plan.md), and [implementation ledger](docs/progress.md). Screenshots use the actual widget in a simulated host; they do not represent a real user's chat or guarantee all hosts render identically.
