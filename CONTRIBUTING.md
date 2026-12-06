# Contributing

Use Node.js 24+, npm, and Chrome for browser tests. Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` before proposing a change. Keep the event contracts backward compatible and test historical replay. Do not include real chat logs, private paths, generated plugin configuration, credentials or user data in commits.

For UI changes, test both wide and narrow layouts and reduced motion. The native widget is in `widget/`; the embeddable React library is in `packages/react/`. Update public docs when host capabilities or integration instructions change.

Marketing screenshots are reproducible from the synthetic `fixtures/launch-demo.json` fixture: run `npm run build && npm run capture:site`. Never capture personal chats for public assets.

Report security concerns privately rather than including sensitive details in a public issue.
