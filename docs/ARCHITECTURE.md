# Architecture

## Component view

A browser-only application, with one authoritative map state and separate simulation settings. The rendering and calculation code are ordinary JavaScript scripts rather than framework components.

```mermaid
flowchart TB
  U[Player] --> UI[HTML and CSS]
  UI --> A[app.js: canvas, editing, catalog]
  UI --> S[simulator.js: settings and reports]
  A --> M[map-core.js: geometry and state]
  M --> T[terrain.js: fixed cells]
  M --> C[catalog.js and decorations-data.js]
  A --> I[building-images.js: image lookup]
  A --> L[(Browser localStorage)]
  S --> L
  B[backup.js: JSON import/export] <--> A
  B <--> S
  S -->|structured clone: state + config| W[sim-worker.js]
  W --> E[simulator.js: simulation and search]
  E --> G[map-core.js: graph geometry]
  G --> T
  G --> C
  W -->|progress and serialized results| S
  S -->|explicit apply| A
  R[references.js and refs/] --> UI
```

| File | Responsibility |
|---|---|
| index.html, style.css, simulator.css | Responsive interface, dialogs, canvas containers, charts, forms |
| terrain.js | Fixed terrain mask and phases; digitized outline and no-build area |
| catalog.js, decorations-data.js | Stable IDs, footprint, effects, sources and decorative entries |
| map-core.js | Shared geometry, terrain lookup, footprint validation, layers and state |
| app.js | Isometric canvas, pointer input, selection, locks, editing, undo, summary |
| building-images.js | Remote image mappings and fallback presentation |
| simulator.js | Config, economic/demographic evaluator, candidate generation, scoring, reports |
| sim-worker.js | Worker entry point; loads engine and shared geometry |
| backup.js | Validated layout/settings backup, import/export and rollback |
| references.js, refs/ | Reference viewer and supplied images |

## Domain model

```mermaid
erDiagram
  MAP ||--o{ CELL : contains
  MAP ||--o{ PLACEMENT : contains
  STRUCTURE_TYPE ||--o{ PLACEMENT : defines
  STRUCTURE_TYPE ||--o{ EFFECT : provides
  SCENARIO ||--|| CONFIG : uses
  SCENARIO ||--|| MAP : snapshots
  SCENARIO ||--o{ DAILY_RESULT : produces
  DAILY_RESULT ||--o{ RESOURCE_BALANCE : records
  DAILY_RESULT ||--o{ POPULATION_COHORT : tracks
  CANDIDATE ||--|| SCENARIO : evaluates
  CELL {
    int x
    int y
    int region
  }
  PLACEMENT {
    string id
    string type
    int x
    int y
    int w
    int h
    boolean protected
  }
  RESOURCE_BALANCE {
    string resource
    float gross
    float consumed
    float stock
    float external
  }
```

This is a conceptual model, not a database schema. Logical grid coordinates are orthogonal; drawing projects them into screen-space diamonds. A structure occupies a rectangular set of logical cells. Floors have an independent occupancy layer. Fixed terrain and protected references cannot be edited. Effect coverage is clipped at the map-region boundary; the bridge connects walking routes, not protection regions. A lock is a user instruction to preserve a placement, not an agricultural or climatic effect.

The main base and complete Woolhaven phases are represented; intermediate expansion outlines are not verified. The bridge length is illustrative. A dense terrain grid supports fast membership checks.

## Simulation sequence

```mermaid
sequenceDiagram
  actor Player
  participant UI as Browser UI
  participant Worker as Web Worker
  participant Engine as Simulation engine
  participant Search as Heuristic optimizer
  participant Store as Local storage
  Player->>UI: Click Simulate layouts
  UI->>UI: Validate and save inputs
  UI->>Worker: Start worker
  Worker-->>UI: Ready
  UI->>Worker: Snapshot map and config
  Worker->>Engine: Evaluate current layout
  Engine-->>UI: Progress by day
  alt Locked structures exist
    Worker->>Search: Optimize preserving locks
    Search->>Engine: Evaluate candidates
    Engine-->>Search: Normal and stress metrics
  end
  Worker->>Search: Optimize without locks (or build initial layout)
  Search->>Engine: Evaluate bounded candidates
  Search-->>Worker: Selected candidate
  Worker-->>UI: Serializable results
  UI->>Worker: Terminate and release resources
  UI->>UI: Render charts and maps
  Player->>UI: Apply selected layout
  UI->>UI: Revalidate and record undo
  UI->>Store: Persist map
```

Current-production recalculation evaluates only the current map; no search. Without locks, the duplicate locked scenario is skipped. Progress is a fraction of completed stages, not an estimated runtime. Worker startup retries once before displaying an error. A failure/cancellation preserves the map, and the worker is terminated. Repeated simulations create fresh workers instead of retaining previous heaps.

## Editing and persistence

```mermaid
stateDiagram-v2
  [*] --> Selection
  Selection --> Stamp: choose a structure
  Stamp --> Stamp: place on valid cell
  Stamp --> Selection: clear tool
  Selection --> Erase: choose eraser
  Erase --> Selection: clear tool
  Selection --> Locks: toggle lock mode
  Locks --> Selection: exit lock mode
  Selection --> Simulation: explicit run
  Simulation --> Results: completed
  Simulation --> Selection: canceled or failed
  Results --> Selection: apply with validation or dismiss
```

Layout and simulator config use separate localStorage records (`cult-planner-v1`, `cult-simulator-v1`). Backup import checks structure types, footprints, geometry, configuration value ranges and schema before replacing state. The export is portable JSON, not a server-side save. Browser storage may be unavailable or cleared. The import/export UI handles file/clipboard routes with fallbacks. The standalone repository deliberately omits the private hosting manifest.

## Deployment

Serve the static directory at a single origin. Worker scripts use same-origin loads; a web server is required. No API, database, build pipeline, authentication, analytics or network-based simulation is required. Remote images are the main external dependency.
