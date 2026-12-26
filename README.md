# Aftermerge

Aftermerge is a browser game about how real software changes affect people. Investigate a lost HTTP payload, drive a courier truck or play five short security puzzles. The stories and their consequences are fictional. Each case links to public sources.

## Play locally

Use Node.js 22.18 or later and npm. From the project directory, run the following commands.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

- [The missing payload](http://127.0.0.1:5173/) has three ways to investigate an Axios regression.
- [Night Shift](http://127.0.0.1:5173/night/) follows the same case in a 3D port. It needs WebGL 2.
- [Patch Arcade](http://127.0.0.1:5173/arcade/) has five 2D games based on public security advisories.

To play the original case offline, run `npm run build` and open `dist/play.html` in a browser. Night Shift and Patch Arcade need a local server. Following a source link opens GitHub.

## The missing payload

Pick **Investigation** first for a mystery. Inspect five pieces of evidence and identify where the parcel IDs disappear. **Simulation** follows a packet through an isometric depot, lets you inspect each building and lets you choose a repair. In **Timelines**, predict where two versions diverge and scrub them together. Play progresses in simulated time. Reloading clears the session.

The simulation uses original SVG illustrations, TypeScript and a deterministic five-step model in `case.ts`. There is no 3D runtime. The HTTP behavior is distilled from the Axios DELETE shortcut. The depot, parcels, queue rules, messages and timings illustrate the consequences in a fictional application. No production loss is asserted. The comparison covers only the fields and inputs shown.

### Historical sources (spoilers)

- [Axios refactor #2844](https://github.com/axios/axios/pull/2844)
- [Reported regression #3220](https://github.com/axios/axios/issues/3220) and [maintainer explanation](https://github.com/axios/axios/issues/3220#issuecomment-678643888)
- [Six downstream mocked tests](https://github.com/axios/axios/issues/3220#issuecomment-691517681)
- [Repair #3282](https://github.com/axios/axios/pull/3282) and [release 0.21.0](https://github.com/axios/axios/releases/tag/v0.21.0)

## Development

After installing the dependencies, build the site and run the test suites. The browser checks use one worker here to keep CPU usage down.

```sh
npm run build
npm test
npx playwright install chromium
npm run test:e2e -- --workers=1
```

`npm run build` checks types, generates the static site in `dist/` and creates a standalone `dist/play.html` with embedded fonts, icons and attribution. Serve the full site at the origin root with `npm run preview` or use the standalone file from any directory. The Playwright suite uses the existing build and starts its own local preview on port 5288. It checks Chromium desktop and emulated mobile viewports.

Lucide icons and the Inter, JetBrains Mono and Space Grotesk fonts are bundled locally. Their licenses are included in `dist/THIRD_PARTY.txt` and in the standalone file.

## Night Shift (3D)

Night Shift turns a DELETE request into a courier trip. Choose two of three shipments to cancel. The list you create appears on the truck. Predict what happens at the relay, watch the depot process the request, and rewind to patch the way the relay fills the second argument. Compare your patch against the broken relay, then try the same patch with a different slip. Each order starts with all three parcels queued. The hardcoded stamp is a fictional alternative used to teach why a single passing example may mislead.

Use 1, 2 and 3 to select parcels, left and right to predict or choose a patch, C to cycle cameras, Space to advance or skip travel, and Esc to pause. All actions also have visible controls. Driving is a short automatic transition. On systems with reduced motion, the camera shows the stops as stills.

The truck, stations and harbor are original procedural Three.js meshes. Static geometry uses baked vertex colors, and the renderer caps its resolution and schedules at most 20 frames per second during a trip. It rests at each stop and pauses when the page is hidden. Third-party notices are in `dist/night/LICENSES.txt`.

`npm run build` builds the whole site. For a smaller rebuild of just the 3D version, use `npm run build:night`. Run the driving scenario with `npm run test:e2e -- test/night.spec.ts --project=desktop --workers=1` after building.

## Patch Arcade (2D)

Open `/arcade/` on the local server. The five games have 14 rounds. Each round puts a security decision on screen and shows the consequence of a mistake. Each case file pairs a fictional puzzle with a public advisory and a related upstream change. The games simulate defensive decisions locally. They use fictional inputs and never contact live targets.

| Game | What you control | Advisory | Related change |
| --- | --- | --- | --- |
| [Bot Factory](http://127.0.0.1:5173/arcade/#factory) | Sort printed art from trusted robot orders | [React, CVE-2025-55182](https://github.com/advisories/GHSA-fv66-9v8q-g76r) | [PR #35277](https://github.com/react/react/pull/35277) |
| [Backstage](http://127.0.0.1:5173/arcade/#backstage) | Place inspectors on every route to a sound desk | [marimo, CVE-2026-39987](https://github.com/advisories/GHSA-2679-6mx9-h9xc) | [PR #9098](https://github.com/marimo-team/marimo/pull/9098) |
| [Switchyard](http://127.0.0.1:5173/arcade/#rail) | Route freight through changing tracks to a safe destination | [node-tar, CVE-2026-140247](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | [Commit 23b3681](https://github.com/isaacs/node-tar/commit/23b368128b6cf7d4c26f2e302c0e4a82f70a6e3d) |
| [Flood Control](http://127.0.0.1:5173/arcade/#flood) | Set water limits for a whole storm | [Axios, CVE-2026-44488](https://github.com/advisories/GHSA-777c-7fjr-54vf) | [PR #10795](https://github.com/axios/axios/pull/10795) |
| [Orbit Lock](http://127.0.0.1:5173/arcade/#orbit) | Set a rover’s boundaries before running a mission | [n8n, CVE-2026-1470](https://github.com/advisories/GHSA-5xrp-6693-jjx9) | [Commit 30383d8](https://github.com/n8n-io/n8n/commit/30383d86139f3279a698df8d229eadfefe8627f4), one of the changes linked to the advisory |

Use the buttons or focus them with Tab and press Enter. In Backstage and Switchyard you can also tap the letters on the board. The console keeps unfinished games in memory while switching between them. The browser saves only completed game IDs across reloads. Sound effects are optional. The illustrations are original SVGs. There is no continuous rendering loop.

Run `npm run build:arcade` for the arcade alone or `npm run build` for all editions. Run `node --test test/arcade.test.mjs` for the puzzles and `npm run test:e2e -- test/arcade.spec.ts --workers=1` after a full build for browser coverage. Font licenses are included in `dist/arcade/LICENSES.txt`.
