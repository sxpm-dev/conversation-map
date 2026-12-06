# Implementation ledger

- Running directly in requested new directory (no existing Git repository, no commits).
- Feasibility: local Codex CLI 0.172.0 has app-server; Claude Code 2.1.336 has resume/fork flags. Desktop embedding still requires host capability verification.
- Core initial event reducer and continuation: tests red (missing module), then green.
- Initial normalized transcript adapter and deterministic baseline extraction pass revisit and outcome tests. Semantic model integration and live capture remain.
- Durable atomic JSON journal and authenticated loopback HTTP API, import/export, continuation and live event stream. Tests red then green.
- User clarification: TS libraries and directly embeddable React feature for custom chats. Migrated engine to typed browser-safe core, added workspace SDK/adapters/react packages, UI shells and build tooling. Build and existing tests pass.
- Added interactive ASCII terminal view, import/watch for explicitly selected transcripts, host-provided semantic model pipeline with evidence validation, and MCP checkpoint/read/continuation tools. Tests pass.
- Desktop MCP App: standalone HTML bundle uses the same React components; embedded sandbox/protocol browser test verified graph and prompt generation.
- Host packaging: generated Claude plugin passes local validator; Codex marketplace discovery and installation verified with isolated CODEX_HOME. Real stdio process launched from generated host config and exercised against HTTP service. Personal host settings unchanged.
- Persistent capture registry, opt-in UI and CLI attach/detach, credential-shape redaction, correction, supersession and typed relationship edges, commit strip and embeddable ConversationNavigator implemented.
- Local distribution: four library tarballs built and installed together into a separate temporary React project; package exports load correctly.
- Verification: 25 unit/integration tests, four browser tests, TypeScript checks, app + widget build. Scale fixture exercises 251 objectives and 2501 activity events.
- Rulings: atomic local JSON journal rather than SQLite for first release; provider-owned semantic callback rather than mandatory paid AI provider; copy/host callback continuation rather than automatic submission; portable MCP Apps UI plus companion rather than unsupported always-on native sidebar. Personal application installation and full native desktop rendering require the user's host, and are not represented as verified.

- Public preview preparation: initialized local Git repository; created public README, onboarding and integration documentation, security/contribution guidance, CI and GitHub Pages workflows, synthetic screenshots rendered from the real widget, interactive offline demo, responsive static product site, and a Pages-subpath browser smoke test.
