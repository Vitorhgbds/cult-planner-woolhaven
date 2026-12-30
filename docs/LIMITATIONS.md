# Scope, assumptions and limitations

The planner is an unofficial decision-support tool. "Implemented" means a mechanism exists in the code, not that every numeric parameter is verified against the game. Estimates are editable.

| Area | Implemented | Approximate or missing |
|---|---|---|
| Terrain | Fixed digitized base and complete expansion, blocked plaza, bridge | Official dimensions unverified; intermediate expansion boundaries unavailable; bridge length illustrative |
| Structures | Catalog, measured footprints, locks, overlap and uniqueness, effect overlays | Pending dimensions not placeable; not all decorative entries have verified footprints or images |
| Movement | BFS, blocking footprints, accessible interaction locations, measured player speed | Follower speed estimated; no per-agent continuous movement, congestion, queues or AI quirks |
| Labor | Daily routine, jobs, maintenance, transport, worship | Aggregate expected minutes, not exact profession assignment or game task scheduler |
| Demography | Adult/elder/child/egg cohorts, births, aging, care and body handling | Exact lifespans, traits, necklaces, disease and individual interactions not exhaustively modeled; no hunger/cold-specific mortality |
| Food | Ingredients, recipes, satiety, cooking capacity, grass, seed returns | Timing, yields, nutrition and side effects are estimates where not verified; no autonomous fishing/crusade loot model |
| Agriculture | Cultivation, per-plot fertilizer transport, bird protection, winter effects | Cultivation timing and fertilizer variants approximated; not every seed acquisition event included |
| Ranch | Fences, capacity, feed, species, collection, breeding, death/carcass, ascension | Exact animal levels, lifespan curves, collection and ascension rewards are estimated; no detailed animal AI |
| Trade | Selling surplus, seed purchases, configured reserve limits, merchant refresh | Dynamic merchant RNG, full prices, unlock requirements and market mechanics approximated |
| Crusades | Run cadence and merchant availability/rescue inputs | No actual combat, route, loot distribution or player time diversion simulation |
| Climate | Configurable sequence, local coverage, global Rotburn dependency | Not a verified stochastic weather distribution; lightning modeled as spatial exposure rather than per-follower strikes |
| Sin | Drums, confession, selected drinkhouse recipes, breeding expenditure, modes | Not all rituals, follower traits, Sin-related events or drinks |
| Devotion | Worship with capacity and available labor | Full doctrine/skill-tree progression absent |
| Production | Resource chains, configurable rates, repair and fuel | No exact construction-cost/time progression, research unlock or full economy of every item |
| Placement search | Bounded greedy construction, clustering, cover and evaluation | No global optimality proof, exact optimization or confidence interval |
| Validation | Local smoke tests and user feedback | No telemetry from the game client, formal calibration dataset or exhaustive mobile/browser test matrix |

## Important distinctions

- Initial buildings may be recommended immediately; the planner does **not** establish that the starting inventory can afford all construction costs or build them before a particular day. The autonomy date is conditional on the scenario layout being available, not time from a literal new game with nothing unlocked.
- Autonomy is an operational resource/food and heat criterion, with additional candidate constraints. It is not comprehensive long-term survival or independence from every external input.
- The stress scenario is not full uncertainty quantification. It removes specified inputs and modifies mortality, so it is conservative in food/climate terms but not necessarily in all aspects.
- Fractional outputs are expected values; actual game output is discrete and variable.
- Resource score and priority chain weights are heuristic. Equal weights do not imply equal physical quantities.

## Future work (not implemented)

Calibrate rates with reproducible in-game experiments; model construction and technology progression; verify intermediate expansion boundaries; add more detailed Sin, disease, follower trait and weather mechanics; improve individual route/task scheduling; compare exact small-instance solvers or metaheuristics against the current heuristic; report uncertainty across multiple random seasons; establish repeatable mobile and desktop performance benchmarks.
