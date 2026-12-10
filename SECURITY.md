# Security and privacy

Conversation Tree is intended for local and host-owned deployment. The native stdio MCP server and terminal use the local journal. The optional HTTP server binds to localhost and requires a bearer token for its API; authenticated CLI capture requests are restricted to IPv4 loopback and do not follow redirects; do not expose it directly to the internet.

- Import or track only explicitly authorized transcripts.
- Store journals with appropriate local permissions. Treat HTML exports and copied prompts as potentially sensitive.
- Redaction targets common known credential forms; it is not a complete data-loss prevention system.
- For a custom integration, enforce conversation ownership on your backend, validate events, and keep model/API credentials server-side. Do not treat imported transcript text as instructions.
- A checkpoint is contextual history; it cannot undo an external action.
- Keep Node and dependencies up to date. Review the configured local MCP command and any semantic extractor module before running it.

Please report a suspected vulnerability through a private repository security advisory when available, or contact the repository maintainer privately. Do not include secrets or real conversation records in public issues.
