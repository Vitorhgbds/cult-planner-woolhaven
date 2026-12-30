# Optimization and algorithm design

## Problem definition

Let a placement have a type, logical coordinates, and a footprint. The search chooses an arrangement of placements and, when automatic self-sufficiency is enabled, may also choose permitted extra buildings. Each candidate has a simulated daily stock and labor trajectory. A separate normal and conservative evaluation tests robustness.

**Hard constraints:** footprints must fit real unlocked cells; structures cannot overlap one another or fixed areas; floors occupy a separate layer; unique building families may not be duplicated; protected placements remain in their original positions in the locked scenario; enclosed ranches and accessible interactions must be preserved. Without automatic augmentation, the search rearranges the configured inventory rather than freely constructing additional buildings. Candidate application rechecks the actual layout.

**Objectives:** the implementation is a lexicographic comparator, not a single arbitrary sum of food, wood and space.

1. Prefer candidates with sustained autonomy in both scenarios, full target protection, sufficient winter fuel days, beds for projected followers and sanitation. Among candidates with a date, earlier is better. If no complete answer exists, prefer greater conservative food coverage, protection and sustained streak; normal food coverage is an additional fallback.
2. Prefer adult-workforce continuity in the relevant breeding scenario, then maximize weighted net production. Resource-chain categories normalize net quantities by horizon and reference rates, applying an inverse hyperbolic sine transformation to reduce dominance by high-volume resources. The heuristic score sums category averages weighted by importance: survival/renewal (4), expansion/maintenance (3), refinement (2), specialized (1), Sin (1.5), devotion (0.5). The exact categories and weights live in simulator.js.
3. Break remaining ties by coverage, fewer structures, fewer occupied cells and less travel. Protection compaction trials also explicitly reject losses in coverage, food, herd, fuel, workforce or prioritized net production.

This ordering means a layout with higher cumulative food coverage can lose to a candidate with an earlier sustained autonomy date. Resource weights are modeling decisions, not game-defined exchange rates. The search does not certify that its result is globally optimal.

## Search pipeline

```mermaid
flowchart TD
  A[Snapshot map and initial inventory] --> B{Empty layout and no overrides?}
  B -->|Yes| C[Construct essential services and farm templates]
  B -->|No| D[Evaluate current and configured inventory]
  C --> E[Bounded agricultural sizing candidates]
  D --> F[Relocate existing inventory in two variants]
  E --> G[Evaluate normal and conservative scenarios]
  F --> G
  G --> H[Cluster production and shared dependencies]
  H --> I[Greedy set cover and redundancy checks]
  I --> J[Trial extra capacity, silos, herd and Sin sources]
  J --> K[Re-evaluate and compare objective hierarchy]
  K --> L[Best feasible candidate found]
  L --> M[Render, then explicit apply]
```

### Constructive heuristics

The empty-layout search creates essential buildings (kitchen, health, sanitation, beds, configured production and ranch, agricultural infrastructure and protection as appropriate). Initial food demand, seed stock, nominal yields and season fraction guide plot counts. It explores a bounded series of compact and larger agricultural layouts, rather than blindly filling every cell. Shared shelters house three followers each; the selected bed mode can alter housing.

Existing inventories are first candidates for relocation, not automatic duplication. Two rearrangement variants and dependency clusters attempt to reduce long paths and the number of separate protection providers. Inventory quantity overrides are scenario inputs. Growth trials for plots, herd capacity, production and Sin compare actual simulated output rather than geometry alone. The engine may add structures in self-sufficiency mode to improve production or close deficits. Layout changes are never applied just because the search ran.

### Geometry and protection

Packing uses free-cell membership, rectangular footprints and candidate anchors. A summed-area table (integral image) supports fast rectangular availability/coverage checks in appropriate placement routines. Walkable corridors are reserved near blocking buildings; passable farms do not need artificial paths between every plot.

Protection selection resembles **weighted greedy set cover**: choose a feasible provider with large marginal coverage of currently uncovered target cells; test replacement/compaction and discard redundant providers while preserving the actual covered set. Region boundaries restrict effects, so a provider in the other terrain is not counted. Joint clustering tries to bring production and service structures together before selecting coverage providers. Set cover is NP-hard in general; the placement version also has collision, lock and economic constraints, so no standard approximation ratio is claimed.

### Graph routing

The engine builds a graph of traversable cells, including fixed walkable areas and the bridge. A four-neighbor **multi-source breadth-first search** starts at valid interaction cells near/within a structure. For equal-cost edges, BFS gives shortest path distances. One distance map can answer many route queries to the same target. Unreachable interactions are distinguished from long routes. Manhattan distance is used as a fast spatial heuristic in placement; it is not the final routed distance.

```mermaid
flowchart LR
  A[Walkability mask] --> B[Dense adjacency]
  C[Target interaction cells] --> D[Multi-source BFS]
  B --> D
  D --> E[Distance and arrival arrays]
  E --> F[Memoized route queries]
  F --> G[Travel-adjusted work budget]
```

## Computational strategies

| Strategy | Role | Trade-off |
|---|---|---|
| Greedy placement | Find workable nearby footprints quickly | Locally attractive positions can block better future positions |
| Greedy set cover | Share effects and eliminate redundant providers | No global proof of smallest provider set |
| Bounded candidate search | Test plot sizes, rearrangements, growth and capacity | Can miss superior candidates outside the explored neighborhood |
| Shortest path BFS | Route labor and interaction distances on the grid | Ignores crowd queues and individual AI behavior |
| Memoization | Reuse per-target distance maps and candidate results | Bounded cache evicts entries; result depends on fixed scenario configuration |
| Typed arrays | Dense terrain, adjacency, distance and arrival maps | Performance depends on fixed-grid coordinate encoding |
| Shared precomputation | Reuse route/coverage geometry for normal and stress evaluations | Must invalidate when placement changes |
| Early stop and shortlist | Stop exploring unpromising larger layouts and limit expensive compaction trials | Search completeness is traded for responsiveness |
| Web Worker | Keep UI responsive and isolate each run's memory | Does not itself accelerate arithmetic; runtime varies by device |

For a graph of V walkable cells and E adjacency edges, each BFS costs O(V + E) time and O(V) memory. With K independently queried target structures, uncached route precomputation can approach O(K(V + E)). A cached route lookup is constant-time for a known target and cell. Each candidate has a cost scaling with simulated days and evaluated jobs/resources, in addition to geometry. Total search runtime is a product of evaluation cost and the number of tested candidates; bounding the latter matters more than optimizing only one inner loop.

The current source uses bounded candidate caches (up to 8 or 12 depending on search path), releases distance maps, shares geometry across scenarios, avoids the duplicate locked comparison when no locks exist, and terminates workers after shipping results. Progress indicates stages completed, not a wall-time prediction.

## Alternatives not adopted

- Exhaustive enumeration is combinatorially infeasible for thousands of cells.
- MILP/CP-SAT could encode geometry and some coverage constraints, but the nonlinear simulation and time-dependent inventory make a complete exact model substantially harder.
- Genetic algorithms, simulated annealing, tabu search and Monte Carlo tree search are possible future approaches; none is claimed as implemented.
- A discrete-event or agent-based simulator could improve fidelity but would be slower and require game-level timings and AI data.

No historical speedup ratio is asserted without matched benchmark conditions. The smoke harness reports its own elapsed time, and the validation document distinguishes functional checks from performance claims.
