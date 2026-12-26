# How-to guides

These guides assume you have [installed Aftermerge](../README.md#install). Run shell commands from the repository root.

## Test a repair with a different order

1. [Start the local server](../README.md#quickstart) and open [Night Shift](http://127.0.0.1:5179/night/).
2. Pick **#43**, then **#41**. Select **Send cancellation**. At the relay, predict what the depot will cancel.
3. At **Nothing cancelled**, choose **Rewind to relay**. Select the stamp that repeats the first pair and choose **Run this patch**. Check that only #42 ships.
4. Choose **Test a new order**, then **Send new order**. The second order calls for #41 and #42. Check which parcel the stamp cancels by mistake.
5. Choose **Rewind to relay**, **Copy the incoming slip**, then **Run this patch**. Look for **Both orders passed**. Only #43 should ship on the second order.

## Share a case without a server

Run the full build.

```sh
npm run build
```

Copy `dist/play.html` to the destination and open it directly in a browser. That file contains the three modes of **The missing payload**, including the illustrations, fonts and notices. Links to GitHub need a connection.

## Serve the full collection

Build the site and preview it locally.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open the [depot](http://127.0.0.1:4173/), [arcade](http://127.0.0.1:4173/arcade/) and [port](http://127.0.0.1:4173/night/). Stop the preview with Ctrl+C.

For static hosting, serve the contents of `dist/` at the origin root. Keep the `assets/`, `arcade/` and `night/` directories and generated license files together. The main page uses root-relative asset URLs.

## Rebuild one edition

After a full build, choose the command for the edition you changed.

| Edition | Command | Replaced directory |
| --- | --- | --- |
| Patch Arcade | `npm run build:arcade` | `dist/arcade/` |
| Night Shift | `npm run build:night` | `dist/night/` |

Run `npm run build` after editing shared files. It also checks TypeScript and regenerates the standalone file.

## Run the checks

Install the [Playwright](https://playwright.dev/docs/browsers) Chromium binary once, then run the checks.

```sh
npx playwright install chromium
npm run build
npm test
npm run test:e2e -- --workers=1
```

The browser suite starts a preview on `127.0.0.1:5288`. Keep that port free. The Night Shift test uses one WebGL context and resizes it for the phone layout, so the second project reports that test as skipped.

For a faster check after changing an arcade puzzle, run just the puzzle tests. Rebuild before checking the browser flow.

```sh
node --test test/arcade.test.mjs
npm run build
npm run test:e2e -- test/arcade.spec.ts --workers=1
```

## Check GitHub Actions locally

Use [mise](https://mise.jdx.dev/) to run the same workflow checks as CI. Review `mise.toml` before trusting it.

```sh
mise trust
mise install --locked
mise run actions:lint
mise run actions:audit
```

The lint task runs actionlint with ShellCheck. The audit task runs zizmor in pedantic mode with ignores disabled. For online checks, run `ZIZMOR_GITHUB_TOKEN="$(gh auth token)" mise run actions:audit` from an authenticated GitHub CLI session.

## Recover from a port conflict

If the development command reports that port 5179 is in use, choose a free port, for example `npm run dev -- --host 127.0.0.1 --port 5180 --strictPort`. Use the URL printed by the server with the same [game paths](reference.md#game-paths).

[Back to Aftermerge](../README.md)
