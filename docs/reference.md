# Game and source reference

## Game paths

The links use the [quickstart server](../README.md#quickstart).

| Path | Edition | Session behavior |
| --- | --- | --- |
| [`/`](http://127.0.0.1:5179/) | The missing payload | Switching modes returns to the first step and keeps the repair. Restart clears attempts across the case. Reloading starts a new session. |
| [`/night/`](http://127.0.0.1:5179/night/) | Night Shift | Each order starts with three queued parcels. Restart run returns to parcel selection. |
| [`/arcade/`](http://127.0.0.1:5179/arcade/) | Patch Arcade | Unfinished rounds survive switching games in the same page. Only cleared game IDs persist after reload, in `localStorage` under `aftermerge.arcade.v1` when available. |
| [`/arcade/#files`](http://127.0.0.1:5179/arcade/#files) | Case files | Advisory links, upstream changes and the connection between each game and its source. |

## Controls

| View | Action | Input |
| --- | --- | --- |
| Simulation and Timelines | Step through the trace | Left and right arrows, step buttons or drag the timeline |
| Simulation and Timelines | Toggle playback | Play button or Space outside a focused control |
| Simulation and Timelines | Change speed | Speed button cycles through 1×, 2× and 0.5× |
| Simulation | Inspect a station | Select a building, or press Enter or Space on a focused building |
| Investigation | Review five files and identify a component | Evidence tabs and answer buttons |
| Timelines | Unlock playback and compare versions | Make a prediction, then use **Alternative B** |
| Night Shift | Choose two parcels | 1, 2 and 3 toggle parcels 41, 42 and 43 |
| Night Shift | Make a prediction, choose a repair or compare results | Left and right arrows or the on-screen choices |
| Night Shift | Advance or skip travel | Space or the action button where available |
| Night Shift | Change camera or pause | C for camera, Esc for pause |
| Patch Arcade | Use a control | Tap, click or focus with Tab and press Enter |
| Backstage and Switchyard | Toggle a post or switch | Select a letter on the board or the matching button |

## Arcade cases

| Game | Rounds | Advisory | Related change |
| --- | ---: | --- | --- |
| [Bot Factory](http://127.0.0.1:5179/arcade/#factory) | 2 | [React, CVE-2025-55182](https://github.com/advisories/GHSA-fv66-9v8q-g76r) | [PR #35277](https://github.com/react/react/pull/35277) |
| [Backstage](http://127.0.0.1:5179/arcade/#backstage) | 3 | [marimo, CVE-2026-39987](https://github.com/advisories/GHSA-2679-6mx9-h9xc) | [PR #9098](https://github.com/marimo-team/marimo/pull/9098) |
| [Switchyard](http://127.0.0.1:5179/arcade/#rail) | 3 | [node-tar, CVE-2026-140247](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | [Commit 23b3681](https://github.com/isaacs/node-tar/commit/23b368128b6cf7d4c26f2e302c0e4a82f70a6e3d) |
| [Flood Control](http://127.0.0.1:5179/arcade/#flood) | 3 | [Axios, CVE-2026-44488](https://github.com/advisories/GHSA-777c-7fjr-54vf) | [PR #10795](https://github.com/axios/axios/pull/10795) |
| [Orbit Lock](http://127.0.0.1:5179/arcade/#orbit) | 3 | [n8n, CVE-2026-1470](https://github.com/advisories/GHSA-5xrp-6693-jjx9) | [Commit 30383d8](https://github.com/n8n-io/n8n/commit/30383d86139f3279a698df8d229eadfefe8627f4) |

Each row identifies one related upstream change. The n8n advisory lists several. The [game catalog](../arcade/games.ts) supplies the in-game credits and case summaries.

## The Axios case

The missing payload and Night Shift draw on the same Axios DELETE shortcut regression. Flood Control covers a separate Axios advisory.

| Evidence | Source |
| --- | --- |
| Merge behavior changed | [Axios refactor #2844](https://github.com/axios/axios/pull/2844) |
| Body missing on DELETE | [Issue #3220](https://github.com/axios/axios/issues/3220) and [maintainer explanation](https://github.com/axios/axios/issues/3220#issuecomment-678643888) |
| Downstream effect | [Report of six failing mocked tests](https://github.com/axios/axios/issues/3220#issuecomment-691517681) |
| Repair | [PR #3282](https://github.com/axios/axios/pull/3282) and [release 0.21.0](https://github.com/axios/axios/releases/tag/v0.21.0) |

## Third-party notices

The [build](../package.json) creates these files from the installed dependencies.

| Output | Contents |
| --- | --- |
| `dist/THIRD_PARTY.txt` and `dist/play.html` | Lucide icons and the three font licenses |
| `dist/night/LICENSES.txt` | Three.js and the three font licenses |
| `dist/arcade/LICENSES.txt` | The three font licenses |

The [shared fonts](../fonts.css) are Inter, JetBrains Mono and Space Grotesk. All three are served locally.

[Back to Aftermerge](../README.md)
