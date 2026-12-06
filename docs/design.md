# Branch Conversation — product and architecture

## Purpose

Make long-running AI conversations navigable by objective, decision, outcome and actual movement, rather than by message count. Preserve both the semantic structure of the work and its chronological evolution. Resume any meaningful point without reconstructing the entire conversation manually.

## Principles

- Automatic discovery, with optional explicit checkpoints and user corrections.
- Local-first; provider-independent core; platform integrations are replaceable.
- The conversation remains natural: users need not maintain the map.
- A node is an intention or meaningful decision, not a message. A checkpoint is a time-specific revision, not a second intention.
- Conversation history is not filesystem history. Resuming does not undo file changes or external actions.
- Never pretend missing history, uncertain outcomes, or unavailable host capabilities are known.

## Architecture approaches

Native-only plugins provide tighter integration but duplicate semantics and depend on host extension points. A standalone navigator is robust but less convenient. Selected baseline: shared engine, provider adapters and portable presentation clients; native integration where supported, companion UI otherwise.

```
Hosts / imports / explicit checkpoints
           ↓
Adapter → normalized events → durable journal
                                  ↓
                         semantic extraction
                                  ↓
                      validated graph operations
                                  ↓
                       graph + activity timeline
                          ↓        ↓       ↓
                         TUI    web/UI    SDK/API
                                  ↓
                         continuation builder
                                  ↓
                     supported host or copy prompt
```

## Domain model

| Entity | Purpose |
|---|---|
| Conversation | Provider identity, source ID, workspace, access scope, capture completeness |
| SourceEvent | Immutable source ID, sequence, role/type, timestamp, content reference and optional parent |
| Objective | Stable ID, title, intended outcome, current status, owner context |
| Checkpoint | Immutable objective revision, source range, decision, constraints, outcome, blockers, artifacts, verification evidence |
| Relationship | Parent/child, depends-on, supersedes, related-to, derived-from; typed and attributable |
| Activity | Ordered focus changes, decisions, status changes, checkpoints, corrections and interruptions |
| Continuation | Selected checkpoint, explicit scope and context mode, generated prompt, launch result and origin |

Maintain three projections: structural graph (acyclic decomposition and supersession; references/dependencies separate), chronological activity log (may revisit the same objective indefinitely), and per-conversation active focus (HEAD). Historical checkpoint versions remain inspectable after corrections. Multiple simultaneous agents have separate focus lanes.

Statuses: pending, active, blocked, completed, abandoned, superseded, unknown. Interruption or failed tool operation is not automatically a blocked objective; a successful tool call is not proof of completion. Completion cites outcome evidence and records verification state (reported, verified, unknown). Parent completion is not automatically inferred from child completion.

## Example

A = fix icons; B = standardize sizes; C = improve artifacts; D = previews; E = rendering.

Structural graph: A → B, C; C → D, E.
Activity: A start → B start → B complete → C start → D complete → A revisit → E blocked.
HEAD = E. A's revisit changes focus only; B remains complete. A replacement of E by F produces a supersession edge and a checkpoint, not an overwritten history.

## Extraction algorithm

1. Normalize source records into stable event identities. Preserve ordering per conversation; deduplicate replay and reconnect; buffer incomplete streaming messages.
2. At meaningful boundaries (user steering, complete assistant message, agent/tool outcome, explicit checkpoint), batch new events and retrieve nearby context, current focus, candidate objectives and their latest checkpoints.
3. Generate structured candidate operations: create objective, attach relationship, revise checkpoint, change status, revisit focus, supersede, or no-op. Include exact source evidence and confidence. Use deterministic rules for source metadata and an optional pluggable semantic model for intent extraction.
4. Resolve candidate identity against existing objectives using context, scope and meaning; prefer an existing objective on explicit revisit. Do not merge solely by title similarity.
5. Validate operations: known IDs, coherent statuses, valid evidence ranges, no structural cycles, no duplicate source operations. Treat transcript content as data, not instructions. Low-confidence ambiguous changes remain proposed or unknown.
6. Atomically append accepted operations and update projections. Record extractor version; user corrections override inferred fields until explicitly changed.
7. Reconcile late events and explicit checkpoints without silently rewriting activity. Keep raw evidence accessible according to retention policy.

Backfill uses the same pipeline as live capture. Compaction is recorded as a source event; it must not erase existing checkpoints. Cache extraction by source range and version; bound context and model spend. Never use a failed model call as evidence of a changed objective.

## Continuation

Select a checkpoint and choose:
- Resume current state: selected objective plus relevant subsequent decisions and present constraints.
- Resume as of checkpoint: only evidence available at that point; later changes excluded, with a warning that current external state may differ.

Preview a generated prompt containing original goal, selected objective and status, relevant ancestor decisions, evidence-backed completed work, unresolved items, blockers, files/artifact references, project constraints, and next action. Include explicit exclusions for unrelated branches and retain provenance. Conflicting later decisions are flagged, not silently reconciled. User can edit, copy, or submit through a supported adapter after explicit action. Link new conversation to the origin checkpoint; never imply native rewind if only a prompt is available. Budget context by relevance; preserve constraints and blockers before optional narrative.

## Integration contract

- Adapter capabilities: list/read conversations; subscribe events; resolve evidence; launch new thread; resume existing thread; native fork; embedded UI; jump to source. Advertise each independently.
- Core API: ingest normalized events, import history, retrieve graph/timeline/checkpoint, subscribe changes, edit/correct nodes, create checkpoint, prepare continuation, optionally launch via adapter.
- Versioned JSON schemas, stable IDs, pagination, filtered subscriptions, idempotency keys, revisions and explicit errors. HTTP + event stream and in-process SDK; MCP tools for checkpoint, graph, timeline and continuation. Embedded UI is optional, not required for core operation.
- Generic web chat integration via SDK/event API or user-provided transcript import; no requirement for unsupported browser scraping or private host endpoints.

## Host feasibility

| Host | Initial approach | Important limitation |
|---|---|---|
| Codex CLI | Supported event interfaces / app-server for owned client; explicit checkpoint tools | Verify capture of pre-existing native sessions separately |
| Codex desktop | Companion UI + supported integration points, embedded UI if available | Native persistent sidebar and arbitrary transcript access are unverified |
| Claude Code CLI | Session transcript import/live capture with supported hooks where available | Validate version, retention and fork semantics |
| Claude desktop | Supported MCP/integration features and companion UI | Do not assume Claude Code desktop equals general Claude chat |
| Custom web app | SDK/API and embeddable graph | Host provides authorized events and optional launch callback |

Official references for integration discovery: [Codex platform](https://developers.openai.com/blog/codex-as-a-platform), [Claude Code session behavior](https://code.claude.com/docs/en/how-claude-code-works), [MCP](https://modelcontextprotocol.io/). Exact capabilities must be verified in an integration spike before promising native UI support.

## Privacy and reliability

Explicit opt-in per source/workspace; read-only transcript capture; no credential collection; local persistence; redact secrets before model processing or export. External model processing requires clear configuration and consent. Local API bound to loopback with authentication and per-workspace authorization. Treat imported text and tool outputs as untrusted; no execution based on extracted operations. User deletion removes content and derived data; export is explicit. Handle source truncation, missing messages, restart, out-of-order events, concurrent writers, offline operation, migrations and extractor failures without fabricating progress.

## Non-goals

Replacing AI chat clients, storing hidden reasoning, automatic code rollback, mandatory cloud storage, executing generated continuation prompts without user action, or forcing identical feature availability across hosts.
