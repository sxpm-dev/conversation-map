# Delivery roadmap

## Strategy

Build a vertical slice before platform-specific polish. Suggested stack (not a requirement): TypeScript shared contracts/core, SQLite journal, React with a graph renderer for graphical clients, terminal renderer sharing the same query API. Model provider interface remains replaceable. No mandatory paid API for fixture-based development. Dependencies and host versions selected during feasibility work.

## Milestones

| Phase | Deliverables | Acceptance gate |
|---|---|---|
| 0. Integration feasibility | Capability matrix, authorized capture samples, UI embedding and launch experiments for Codex/Claude | Identify supported routes and fallback for every requested host; document versions and limitations |
| 1. Domain engine | Versioned event schemas, journal, reducer, graph, checkpoint history, focus timeline, import/export | Deterministic replay; A→B→C→A sequence retains one A and all visits; restart and duplicate import preserve graph |
| 2. Extraction | Pluggable semantic extractor, evidence and operation validation, incremental/backfill pipeline, manual corrections | Fixture conversations reproduce meaningful branching, revisits, supersession, blockers and truthful outcomes; no bogus completion |
| 3. Continuation | Context selector, historical/current mode, editable prompt, provenance, adapter launch contract | Selected checkpoint produces usable prompt; no unrelated branches or future context in historical mode; explicit launch only |
| 4. Universal interfaces | Local API, subscriptions, SDK, MCP tools, reference chat adapter, permissions | Third-party sample consumes same graph and continuation contract; capture and access scoped |
| 5. Graphical experience | Beautiful interactive graph, inspector, minimap, chronological commit lanes, replay, search, focus modes, accessibility | 200+ nodes readable, stable layout, smooth focus transitions, historical/live distinction, keyboard and reduced-motion support |
| 6. Terminal | Interactive ASCII graph and timeline, inspect/search/copy continuation, noninteractive output | Same fixture and results as graphical UI; works without color and in narrow terminals |
| 7. Host integrations | Installable Codex and Claude CLI integrations; companion desktop views; supported embedded surfaces | End-to-end live/import/restart/continue smoke tests per host; unsupported actions visibly degrade to fallback |
| 8. Hardening | Cost controls, retention, migrations, diagnostics, packaging, onboarding and documentation | Privacy review, recovery checks, performance and accessibility checks, install/uninstall without corrupting host config |

Each phase yields a testable deliverable; milestone 3 is the first complete functional kernel, phase 5 is the first compelling graphical experience. Native desktop sidebar is a feasibility-dependent enhancement rather than a false guarantee.

## Suggested package boundaries

- contracts: schemas and capabilities
- core: journal, reducer, graph queries, replay
- extraction: context selection, candidate operations, validation
- continuation: checkpoint context reconstruction, prompt generation
- adapters: host-specific capture and launch
- service: local endpoints, auth, streams
- sdk: consumer-facing API
- ui: graph, timeline, minimap, inspector
- tui: terminal interface
- fixtures: anonymized synthetic conversations and expected graph/activity outputs
- docs: integration and user guides

## Verification scenarios

- A→B→C→A revisit; C superseded by D; repeated title with distinct objective.
- Explicitly completed objective plus unrelated failed tool call; unknown status for incomplete transcript.
- User correction survives re-indexing; duplicate and out-of-order events; restart mid-ingest.
- Concurrent threads and agent focus lanes; no cross-workspace data exposure.
- Historic continuation excludes later changes; current continuation includes material updates; source missing warning.
- Long conversations with compaction and thousands of messages; graph/replay remain responsive and extraction cost is bounded.
- Host lacks native fork/embedded UI: copy and companion fallback still usable.
- Malicious instructions inside imported messages remain inert; private data stays within configured processing boundaries.

## Implementation order

First establish fixtures, capability evidence, schemas and executable tests. Implement minimal passing behavior incrementally, then graphical and terminal clients against real core queries. Integrate real hosts only after replay/continuation contracts are stable. No commits, installations, deployments or host configuration changes are authorized by this design document alone.
