# Release and distribution

Conversation Tree is local-first: the plugin packages contain a relocatable, bundled stdio MCP server and interactive widget. Only Node.js 24+ on PATH is required; users do not need the source checkout or npm installation. No account, API key or external HTTP server is required for native agent use.

## Prepare a release

1. Choose the distribution license and approve the publisher privacy policy and usage terms.
2. Set the package version in the root package.json and synchronize the lockfile.
3. Run the verification commands below. Review generated assets, manifests and notices. Do not include real conversations, credentials, private data files or personal configuration.
4. Commit the source, generated `plugins/` packages, root marketplace manifests, and public site. GitHub installs use these committed packages directly.
5. Publish the repository under `sxpm-dev/conversation-map`. Enable Pages using GitHub Actions; the site will publish the static examples and documentation.
6. Create a version tag or dispatch **Build release packages** to generate separate plugin ZIPs and SDK tarballs. Download the workflow artifact and attach reviewed files to a GitHub release. Do not claim a registry listing until it exists.

The plugin bundles are generated from the same source for both hosts. Their MCP configurations resolve paths through the host's plugin-root variable. The root marketplace catalog is `sxpm-tools`. SDK tarballs are separate from the native plugin version and do not require npm publication.

## Verify

```sh
npm ci
npm run typecheck
npm run build
npm run build:site
npm run plugins:generate
npm test
npm run test:e2e
node scripts/pack-libraries.mjs
```

Tests start the actual bundled MCP servers from relocated directories, read widget resources, export HTML and prepare a continuation prompt without source dependencies. CI also verifies the generated site. Optional `npm run capture:site` refreshes synthetic README screenshots.

## Claude community directory

Validate `plugins/claude` with the Claude CLI, including the directory review profile. Submit the plugin from the public GitHub repository through [Claude's submission portal](https://claude.ai/directory/manage). Confirm the license, publisher identity and supported host surfaces before submission. See [community directory](https://github.com/anthropics/claude-plugins-community).

## Codex public directory

The plugin uses a local stdio MCP server, so [desktop-only submission](https://developers.openai.com/plugins/deploy/desktop-only) requires OpenAI partner approval and submitting-organization eligibility. Complete identity verification, obtain approval, then upload the Codex ZIP through the plugin submission portal. Resolve findings and finish review; do not replace local execution with an unprotected remote server.

The GitHub marketplace can be distributed independently of directory approval. See [OpenAI packaging guidance](https://developers.openai.com/plugins/build/plugins) and the [submission workflow](https://developers.openai.com/plugins/deploy/submission).

## Limits

Graphical placement depends on host support. Terminal and standalone HTML alternatives are available. The optional HTTP companion is not a public multi-tenant service. A custom chat integration owns authorization, persistence, model configuration and prompt sending.
