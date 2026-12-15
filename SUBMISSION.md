# Publishing and submitting for verification

n8n verifies community nodes through its Creator Portal. Requirements checked on 2026-12-14 against n8n's verification guidelines and submission page.

## What n8n asks for, and where this package stands

| Requirement | Status |
|---|---|
| Name starts with `n8n-nodes-`, keyword `n8n-community-node-package` | Done |
| MIT licence | Done (`LICENSE`, `package.json`) |
| TypeScript, built with the `n8n-node` CLI | Done |
| No runtime dependencies | Done: only peer dependencies on `n8n-workflow` and `@n8n/ai-node-sdk` |
| No environment variables, no file access | Done |
| Interface and documentation in English | Done |
| `npm run lint` passes | Done |
| Public GitHub repository whose URL matches `repository` in `package.json` | **To do**: the repository is private until the team has reviewed it |
| Published on npm from GitHub Actions with a provenance statement (required since 2026-05-01; a package published from a laptop is not accepted) | **To do**: see below |
| `npx @n8n/scan-community-package n8n-nodes-helmcode` passes | **To do**: it scans the published package |
| One third-party service per package; not a copy of an existing node | Yes: this is Helmcode's own node for its own API |

## Publishing to npm

1. Decide the npm account that owns the package. n8n treats a node as the vendor's official one when the npm author, the email domain and the GitHub organisation match the service; a scope such as `@helmcode/` also counts. If Helmcode has or creates an npm organisation, rename the package to `@helmcode/n8n-nodes-helmcode` in `package.json`, in the codex file and in this README before the first release. The name cannot change afterwards without a new package.
2. On npmjs.com, add this repository and `publish.yml` as a Trusted Publisher for the package (the steps are at the top of `.github/workflows/publish.yml`). No token is stored anywhere.
3. Make the repository public.
4. Run `npm run release` on a machine with the repository cloned. It lints, builds, asks for the version, tags and pushes; the tag triggers `publish.yml`, which publishes with provenance.

### Before the first release

Checked on 2026-12-15 against npm's docs on [trusted publishers](https://docs.npmjs.com/trusted-publishers) and [provenance](https://docs.npmjs.com/generating-provenance-statements):

- **Allow `npm publish` in the Trusted Publisher.** New configurations only allow `npm stage publish` by default, and `publish.yml` runs `npm publish`.
- **Configure it just before releasing.** A new configuration expires if it has no successful publish within 2 days. It cannot be edited afterwards: delete it and create it again.
- **Make the repository public before pushing the tag.** npm does not generate provenance from a private repository.
- **The first publish may need a token.** npm's docs do not say whether a Trusted Publisher can be set up for a package that does not exist yet. If it cannot, publish the first version with option B in `publish.yml` (the `NPM_TOKEN` secret), then set up the Trusted Publisher and delete the token, in npm and in GitHub.

## Submitting

1. Run the scanner on the published package.
2. Sign up or log in at https://creators.n8n.io/nodes with a helmcode.com address and submit `n8n-nodes-helmcode`. Tick the box that says you are an official representative of the service.
3. Reviews can take up to four weeks.

## Not known yet

- n8n's pages do not say whether AI sub-nodes built with `@n8n/ai-node-sdk` are eligible for verification, or whether each new npm version is reviewed again. Ask in the portal when submitting.
- n8n reserves the right to reject nodes that compete with its paid features. A provider's chat model node does not look like one, but the decision is theirs.
