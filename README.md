# Conversation Tree

Part of the **sxpm** tools ecosystem. [GitHub](https://github.com/sxpm-dev/conversation-map) · [Website](https://sxpm-dev.github.io/conversation-map/).

**Find your way back through AI conversations.**

Conversation Tree maps a single AI conversation: the topics you explored, decisions you made, hypotheses you tested, verification results and open questions. When a discussion jumps from A to B and back to A, you can return to the relevant branch without rereading unrelated messages. It is conversation memory, not a replacement for project documentation or agent instructions.

![Conversation Tree sidebar showing a decision map and independent checks, using synthetic data](site/assets/sidebar.png)

[Interactive demo](https://sxpm-dev.github.io/conversation-map/demo.html) · [User guide](docs/getting-started.md) · [Integrations and SDK](docs/integration.md) · [Security](SECURITY.md)

## What it does

- **Map the work:** meaningful objectives and their branches, with evidence-based status and independent checks.
- **Inspect history:** summarized user requests where known, decisions, outcomes, and independently expandable checkpoints.
- **Continue deliberately:** copy a prompt from an objective or checkpoint into another conversation. Conversation Tree does not submit it or roll back files.
- **Choose your surface:** interactive MCP Apps panel, fixed inline snapshot, terminal text tree or standalone HTML export, depending on host capabilities.
- **Embed anywhere:** headless graph core, React navigator, SDK and transcript adapters for your own AI chat.

## Install Conversation Tree

The packages run locally and require Node.js 24+ available on PATH. No source checkout, npm install, separate server, or API key is needed. Install directly from this GitHub repository using the commands below. Official Codex and Claude directory listings are not yet available.

**Codex:** add the sxpm tools marketplace with:

```sh
codex plugin marketplace add sxpm-dev/conversation-map
```

Open Plugins, select **sxpm tools**, and install **Conversation Tree**.

**Claude Code:** add the marketplace and install:

```sh
/plugin marketplace add sxpm-dev/conversation-map
/plugin install conversation-tree@sxpm-tools
```

Restart or reload your agent, then ask “Show me the conversation map.” Or invoke a skill:

| View | Codex | Claude Code |
| --- | --- | --- |
| Interactive map | `$map` | `/conversation-tree:map` |
| Inline snapshot | `$inline-map` or `$map inline` | `/conversation-tree:inline-map` |
| ASCII tree | `$ascii` | `/conversation-tree:ascii` |

Click a topic to inspect the request, decision, verification and history. Use its reply action to prepare a topic-specific prompt. Native hosts without draft-prefill support copy the prompt; the website demo fills its editable composer. Neither automatically submits a message. For full instructions, see the [user guide](docs/getting-started.md).

For other MCP-compatible agents, see the [integration guide](docs/integration.md). Interactive placement depends on the host; text and standalone HTML are supported alternatives.

## Developer terminal tools

```sh
npm run cli -- view demo
npm run cli -- import my-chat generic path/to/chat.jsonl
npm run cli -- view my-chat
npm run cli -- watch my-chat generic path/to/chat.jsonl
```

Use `codex`, `claude`, or `generic` as the provider. Native CLI and MCP run without a separate HTTP server or API key.

![Decision tree in a terminal, using synthetic data](site/assets/terminal.png)

## Embed into your own chat

`npm run pack:libraries` creates installable tarballs in `release/`. Packages are not assumed to be published to npm.

| Package | Purpose |
| --- | --- |
| `@conversation-tree/core` | Graph, typed events, extraction, replay and continuation |
| `@conversation-tree/react` | Full navigator and composable React components |
| `@conversation-tree/sdk` | Headless calculation and authenticated HTTP client |
| `@conversation-tree/adapters` | Provider transcript normalization and capability contracts |

```tsx
import { ConversationNavigator } from '@conversation-tree/react';
import '@conversation-tree/react/style.css';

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

Local data lives in `~/.conversation-tree` by default (existing `~/.branch-conversation` journals are reused); set `CTREE_DATA` to isolate environments. Capture is explicitly authorized and read-only. Known credential redaction is best-effort, not a guarantee. MCP rendering and placement depend on the host. Checkpoints are historical context, not filesystem rollback. Review exports before sharing.

## Project status

Public preview. The GitHub marketplace is independent of official directory review. No redistribution license has been selected yet; do not assume an open-source license. See [release and distribution](docs/release.md).

## Development

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run build:site
npm run plugins:generate
npm run test:e2e
```

Browser tests use Chrome. Recreate product screenshots from synthetic fixtures with `npm run capture:site` after building. The static product site is in `site/`.

See [contributing](CONTRIBUTING.md), [architecture](docs/design.md), [UI design](docs/ui.md), [roadmap](docs/plan.md), and [implementation ledger](docs/progress.md). Screenshots use the actual widget in a simulated host; they do not represent a real user's chat or guarantee all hosts render identically.
