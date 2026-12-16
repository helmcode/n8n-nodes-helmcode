# Publishing and submitting for verification

n8n verifies community nodes through its Creator Portal. Requirements checked on 2026-12-14 against n8n's verification guidelines and submission page.

## What n8n asks for, and where this package stands

| Requirement | Status |
|---|---|
| Name starts with `@<scope>/n8n-nodes-`, keyword `n8n-community-node-package` | Done |
| MIT licence | Done (`LICENSE`, `package.json`) |
| TypeScript, built with the `n8n-node` CLI | Done |
| No runtime dependencies | Done: only peer dependencies on `n8n-workflow` and `@n8n/ai-node-sdk` |
| No environment variables, no file access | Done |
| Interface and documentation in English | Done |
| `npm run lint` passes | Done |
| Public GitHub repository whose URL matches `repository` in `package.json` | Done (public since 2026-12-16) |
| Published on npm from GitHub Actions with a provenance statement (required since 2026-05-01; a package published from a laptop is not accepted) | Done (0.1.0, 2026-12-16) |
| `npx @n8n/scan-community-package @helmcode/n8n-nodes-helmcode` passes | Done (0.1.0, 2026-12-16) |
| One third-party service per package; not a copy of an existing node | Yes: this is Helmcode's own node for its own API |

## Publishing to npm

The package belongs to the `helmcode` organisation on npmjs.com. n8n treats a node as the vendor's official one when the npm scope, the email domain and the GitHub organisation match the service.

To release a version, run `npm run release` on a clean `main`. It lints, builds, asks for the version, tags and pushes; the tag triggers `publish.yml`, which publishes with provenance. A new package or version can take a few minutes to show up on npm.

0.1.0 was published with the `NPM_TOKEN` repository secret (option B in `publish.yml`). The token expires, and no version can be published without a valid one.

### Moving to a Trusted Publisher

With a Trusted Publisher (option A in `publish.yml`) no token is stored. Checked on 2026-12-15 against [npm's docs](https://docs.npmjs.com/trusted-publishers):

- **Allow `npm publish`.** New configurations only allow `npm stage publish` by default, and `publish.yml` runs `npm publish`.
- **Set it up just before a release.** A new configuration expires if it has no successful publish within 2 days. It cannot be edited: delete it and create it again.
- **Remove the `NPM_TOKEN` secret before that release**, so that the workflow uses the Trusted Publisher, and revoke the token on npmjs.com once the release works.

## Submitting

1. Run the scanner on the published package.
2. Sign up or log in at https://creators.n8n.io/nodes with a helmcode.com address and submit `@helmcode/n8n-nodes-helmcode`. Tick the box that says you are an official representative of the service.
3. Reviews can take up to four weeks.

## Not known yet

- n8n's pages do not say whether AI sub-nodes built with `@n8n/ai-node-sdk` are eligible for verification, or whether each new npm version is reviewed again. Ask in the portal when submitting.
- n8n reserves the right to reject nodes that compete with its paid features. A provider's chat model node does not look like one, but the decision is theirs.
