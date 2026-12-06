# Development setup

For contributors only. End users install the bundled plugin from the [user guide](getting-started.md).

```sh
npm ci
npm run typecheck
npm run build
npm run build:site
npm run plugins:generate
npm test
npm run test:e2e
```

The packaged directories in `plugins/` are relocatable and are the source of the GitHub marketplaces. To test before publishing, run the appropriate marketplace-add command against the repository root, not a generated machine-specific configuration. See [release](release.md) for distribution and review.
