# Aftermerge

A playable history of software regressions.

## Overview

Two parcels should leave the queue. The client sends a cancellation request, the server receives it, and both parcels stay put. Follow the IDs through a 2D depot or carry the same order across a 3D port in **Night Shift**.

**Patch Arcade** turns five security advisories into 14 puzzle rounds. Route a train, inspect backstage passes or set limits on a rover. Each game shows what your decision changed and links to the upstream work.

![Patch Arcade with Bot Factory, Backstage, Switchyard, Flood Control and Orbit Lock](docs/images/patch-arcade.png)

## Table of contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Install](#install)
- [Quickstart](#quickstart)
- [Documentation](#documentation)
- [Feedback](#feedback)
- [License](#license)

## Prerequisites

Install [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/en/download) and [npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm). Use a browser with [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) for Night Shift.

> [!NOTE]
> The [package manifest](package.json) requires Node.js 22.18 or later. The build and unit tests ran on Node.js 26.15.1 with npm 12.2.3.

## Install

```sh
git clone https://github.com/frangonf/aftermerge.git
cd aftermerge
npm ci
```

npm installs the locked dependencies in `node_modules/`.

## Quickstart

```sh
npm run dev -- --host 127.0.0.1 --port 5179 --strictPort
```

Open [The missing payload](http://127.0.0.1:5179/). When **Request created** appears, select **Next step** twice. **Payload missing** means you reproduced the regression. [Finish the case](docs/tutorial.md#repair-the-request) to see the corrected queue.

For a different starting point, open [Patch Arcade](http://127.0.0.1:5179/arcade/) or [Night Shift](http://127.0.0.1:5179/night/). Press Ctrl+C in the terminal to stop the server.

## Documentation

| What you want to do | Guide |
| --- | --- |
| Play a case from the first clue to a verified repair | [Tutorial](docs/tutorial.md) |
| Build an offline copy, serve the games or run tests | [How-to guides](docs/how-to.md) |
| Look up controls, saved progress, CVEs and patches | [Reference](docs/reference.md) |
| Understand why the IDs disappear and what the puzzles model | [Explanation](docs/explanation.md) |

## Feedback

[Open an issue](https://github.com/frangonf/aftermerge/issues) for bugs or suggestions. Pull requests are disabled. [CI](.github/workflows/ci.yml) runs only on pushes to `main` in this repository.

## License

[MIT](LICENSE) covers the original code, documentation and artwork. Bundled libraries, icons and fonts retain their [third-party licenses](docs/reference.md#third-party-notices).
