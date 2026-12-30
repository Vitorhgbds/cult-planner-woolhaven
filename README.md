# Cult Planner — Woolhaven

An unofficial, community-oriented isometric cult layout planner and resource simulator for **Cult of the Lamb** and its Woolhaven expansion. It began as a personal project to explore the trade-offs between food security, follower labor, resource production, protection coverage and the amount of space occupied.

[Live planner](https://woolhaven-cult-planner.zippyboard16.chatgpt.site/)

## Run locally

No build step, backend, account, framework or package installation is required. Serve the static files over HTTP (opening the HTML directly may prevent Web Workers from loading):

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. For deployment, serve the contents of `dist/` on any static host. Internet access is needed for externally hosted structure images; a symbol fallback remains available.

## What the planner does

- Fixed, isometric map digitized from community drawings: 1,223 buildable cells in the base area and 750 in Woolhaven. The plaza and bridge cannot be built upon. These are digitization counts, not official dimensions.
- Place, move, erase, lock and undo structures; separate floor and structure layers; zoom and pan on desktop and mobile; inspect coverage.
- Compare the current layout, an optimized layout preserving locks, and an optimized layout without locks. Identical unlocked scenarios are not repeated. An empty map can receive an initial layout.
- Configure population, horizon, inventory, building counts, livestock, crusade cadence, seasonal cycles and advanced rates. Save locally and import/export a JSON backup.
- Estimate daily labor, path distances, crops, seed renewal, feeding, hygiene, aging, ranch production, trade, Sin, devotion and resource conversion. Review production, population, autonomy and resource charts.
- Explicitly apply a candidate; a simulation does not edit the map.

## How the problem is approached

This is a **constrained multi-objective spatial planning problem** with an approximate, discrete-day resource and population simulation as its evaluator. The optimizer uses constructive heuristics, greedy spatial placement, set-cover approximations, graph search, bounded candidate exploration and memoization. It does not solve a mixed-integer program or guarantee a global optimum.

Its objective hierarchy is:

1. Reach sustained self-sufficiency as early as possible, with necessary protection and services.
2. Increase weighted net resource production, keeping self-sufficiency and prioritizing essential dependency chains.
3. Reduce structure count and occupied cells while preserving production and coverage; prefer shorter travel as a final tie-breaker.

The exact comparator and autonomy definition are documented in [Optimization](docs/OPTIMIZATION.md) and [Simulation](docs/SIMULATION.md). A 30-day cumulative food coverage percentage is **not** the same as achieving sustained autonomy near the end of that period.

## Documentation — Part I

| Document | Scope |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Components, data model, workflows, persistence and sequence diagrams |
| [Simulation](docs/SIMULATION.md) | Daily mechanics, equations, inventories, people, farming, ranching, Sin and winter |
| [Optimization](docs/OPTIMIZATION.md) | Problem formulation, objective ordering, algorithms, complexity and performance strategies |
| [Configuration](docs/CONFIGURATION.md) | Input groups, defaults and scenario interpretation |
| [Limitations](docs/LIMITATIONS.md) | Implemented vs approximate vs absent mechanics |
| [Validation](docs/VALIDATION.md) | Reproducible smoke tests and interpretation |
| [References](docs/REFERENCES.md) | Sources, measurements, artwork and acknowledgments |

## Source layout

`dist/index.html` is the entry point; `dist/simulator.js` holds the simulation and optimizer. No generated production bundle is required. Run `node tests/simulation-smoke.cjs` to exercise the engine without a browser.

## Credits and status

Special thanks to the [r/CultOfTheLamb](https://www.reddit.com/r/CultOfTheLamb/) community. While browsing the subreddit, I found community floor plans that inspired this project. Their authors are credited beneath the respective images in the reference viewer. Thanks also to the Cult of the Lamb Wiki, Just Game Guides and the other reference sources. The planner is unofficial and not endorsed by Massive Monster or Devolver Digital. The project is a model, not an authoritative recreation of game mechanics. Third-party game artwork and community references retain their respective rights; no third-party license is implied.

This repository captures the existing v59 site source. The original hosting-specific project identity and third-party/reference photographs are not included in the public repository. The public viewer loads the reference images from the existing published collection; authorized local copies are supported. See the asset instructions.
