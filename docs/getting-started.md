# User guide

Conversation Tree helps you see where an AI conversation went, what you decided, and where to pick up again.

## Install

Install **Conversation Tree** from the sxpm tools marketplace. Node.js 24+ must be available on your device; no project build or npm install is needed. Search for the listing in your agent’s public directory when it is approved.

- Codex: run `codex plugin marketplace add sxpm-dev/conversation-map`, then open Plugins → sxpm tools → Conversation Tree.
- Claude Code: enter `/plugin marketplace add sxpm-dev/conversation-map`, then `/plugin install conversation-tree@sxpm-tools`.

Try the [interactive examples](https://sxpm-dev.github.io/conversation-map/demo.html).

## Start a conversation

Ask your AI:

> Use Conversation Tree to keep track of the topics and decisions in this conversation.

Keep chatting normally. Ask to see your conversation map whenever you want to understand where you are.

### Everyday examples

- **Weekend trip:** choose a destination, compare hotels and travel options, plan activities while waiting for the forecast, then return to hotels.
- **Community event:** pick a date and venue, work on food, invitations, activities and budget in parallel, then revisit the venue when attendance is clearer.
- **Many topics in one chat:** plan your week, switch to gift ideas, prepare a presentation, and return to the weekly plan when gift pickup and rehearsal both need Thursday evening. The threads meet at a shared decision.

Select a topic to see what was decided and what remains open. Expand earlier checkpoints to see how the topic changed. Copy a prompt to continue from a chosen point; paste it into an existing or new conversation and send it when ready.

## Use with your AI

- **Codex:** install the skill when available and ask for a map. Use the map skill (`$map`) for a dedicated view or `$map inline` for a snapshot in the conversation.
- **Claude:** use `/conversation-tree:map` after installing. Install the compatible plugin or extension when available. Ask Claude to show the conversation map. The terminal uses text; graphical views depend on the client.
- **Other assistants:** install Conversation Tree where skills/plugins are supported. Request an interactive map, text tree, or exported HTML if the app cannot display a widget.

Conversation Tree does not undo completed work or submit messages automatically. Review what you copy or share; your AI app's data policies still apply.

For custom chat applications and developer setup, see the [integration guide](integration.md).

Map cards show a short recorded outcome, decision, or request beneath the title when available. Select a card to read the full context and checkpoints.

Use `$inline-map` or `$map inline` for inline maps in Codex; use `$ascii` for an ASCII tree regardless of the host. In Claude Code, the corresponding commands are `/conversation-tree:inline-map` and `/conversation-tree:ascii`.

## Reply to a topic

Click a topic’s reply icon to prepare a short prefix such as “Regarding ‘Find a place to stay’: ”. In the website demo it fills the editable chat composer; in native hosts without a draft-prefill API it copies the prefix for pasting. Add your own text. No message is sent automatically and no separate AI generation call is needed.
