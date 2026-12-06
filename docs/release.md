# Launch and release

## Public site

The static site is `site/` and uses only local assets: product overview, installation docs, an interactive synthetic demo and reproducible screenshots. The GitHub Pages workflow publishes this directory directly under a project URL; no build service or runtime secrets are needed by Pages.

1. Review the source and choose repository visibility and license.
2. Push the initial commit to the intended GitHub repository.
3. In Settings → Pages, set the source to GitHub Actions, then run the **GitHub Pages** workflow.
4. Open the deployed project URL, confirm navigation, screenshots and the interactive demo.
5. Add the final repository and Pages links to the README and repository metadata.

Do not publish any real conversation screenshots or HTML exports without explicit review. Replace the synthetic screenshot files under `site/assets/` when approved real assets are available; update their dimensions and alt text as needed.

## Verification

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run capture:site
npm run test:e2e
npm run pack:libraries
```

The generated native plugin packages contain machine-specific paths; regenerate them on each user's machine rather than committing those files. The published library tarballs are separate from the native plugin version; they are currently distributed locally. Do not claim npm publication until it exists.

## Release positioning

This is the initial public preview. The local MCP service, graph library, terminal and simulated embedded surfaces are covered by automated tests; graphical placement on individual AI hosts depends on their capabilities. Production integration into a multi-tenant chat requires the host's own authentication, persistence, model configuration and authorization. The optional loopback companion is not designed to be an internet-facing multi-tenant service.
