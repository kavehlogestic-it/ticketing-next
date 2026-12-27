# Deployment

Pushing or merging to `main` on GitLab deploys to the Windows server. Other branches are never deployed.
`.gitlab-ci.yml` runs `scripts/deploy.ps1`, which:

1. Installs the locked packages, runs the tests and builds, using the settings from the deploy folder.
2. Prepares the complete release in `<deploy folder>\.release` and starts it once on a spare port.
3. Stops the service, swaps the files and starts the service again.
4. Puts the previous release back if the service doesn't start.

The site keeps running during steps 1 and 2. If either fails, nothing on it changes.

## Server requirements

- Node.js 20.9 or newer, and access to the npm registry. pnpm is fetched by the script.
- A Windows service that runs `next start` (or `npm start`) in the deploy folder.
- A GitLab runner that may stop and start that service and write to the deploy folder.
- Free disk space for three copies of the app.

## Settings

Keep `.env.local` in the deploy folder (`.env.example` lists the variables). Deployments read it and never replace it.
`API_BASE_URL` is built into the app, so run the pipeline again after changing it.

| CI variable | Meaning |
| :--- | :--- |
| `DEPLOY_DIR` | Folder the service runs from |
| `SERVICE_NAME` | Name of the Windows service |
| `HEALTH_URL` | Optional. The site's address on the server. When set, a release that doesn't answer there is undone |

Without `HEALTH_URL`, the last check is only that the service is running.

## Going back to the previous release

It is kept in `<deploy folder>\.previous` until the next deployment. Stop the service, move the items in `.previous`
back over the ones in the deploy folder, and start the service. To go back further, revert the commit on `main`.
