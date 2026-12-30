# Simulation model

## Overview and time scale

The engine is a deterministic, approximate **discrete-day, stock-and-flow model**. It represents cohorts and work capacity rather than running an individual follower AI at every frame. Numerical values may be fractional expected quantities. A seeded seasonal sequence and other deterministic decisions make comparisons reproducible for a fixed configuration.

```mermaid
flowchart TD
  A[Initial inventory, map, population, settings] --> B[Build walkable graph and coverage]
  B --> C[For each simulated day]
  C --> D[Weather, population transitions and daily needs]
  D --> E[Allocate labor and service time]
  E --> F[Farm, ranch, production and refinement]
  F --> G[Cooking, feeding, storage and trade]
  G --> H[Sin, breeding, devotion and remaining balances]
  H --> I[Record daily results and deficits]
  I -->|More days| C
  I -->|Finished| J[Aggregate production and autonomy metrics]
```

The diagram is a conceptual overview of interacting daily stages, not a strict transcription of every function call. The implementation is `synth()` in simulator.js. Each candidate receives the same initial stocks and scenario configuration. Gross production, consumption, external inflows, unmet demand and remaining stock are tracked separately. A simplified balance is:

```
closing stock = opening stock + production + external inflow - consumption
net production = gross production - consumption
```

Inputs such as seeds, food, money, wool and fuel must be available before their modeled use. No arbitrary production is attributed to inventory-only items.

## Follower labor and movement

- Starting follower count, expected new followers per day and cohort age distribution are configurable.
- Aging mode models adult service lifetime (22.5 days default), elderly period (3.5 days), mortality and immortal share. Fixed death-rate mode is also available.
- Children and eggs progress through care, hatching and maturation; adults supply production labor. Breeding includes Sin, egg type, player care budget, and maturation constraints. Demographic output includes births, deaths, adults, children and eggs.
- Sleeping, meals, personal time, cleaning, medical care, corpse handling, hauling, maintenance, and travel reduce time for production. Work is shared across job classes; idle capacity can be allocated to worship subject to shrine capacity and slots.
- Only measured blocking structure families obstruct traversal; agricultural structures and ranch fences/feeding area are treated as passable except the ranch building itself. Movement is through a logical four-neighbor graph including the bridge when accessible.
- The player-measured baseline is 18 cells in 5.3 real seconds; follower travel is estimated at twice that duration (10.6 s). Conversion to in-game time uses configurable minutes per game day and day scale. Interaction points are accessible footprint cells or neighboring cells for blocking buildings.

The model uses shortest routes and aggregate labor, not an agent-by-agent event scheduler. It cannot reproduce real follower queues, idle AI bugs or exact assignments.

## Agriculture and food

The model tracks seed types, crop growth, sowing/watering/harvest labor, fertilization, yields and seed returns. Each fertilization job includes travel to fertilizer storage and then the plot; other farm actions include travel costs. Batch restocking is accounted for separately. Initial planting is constrained by available seed and the crop cycle, not simply by the number of plots.

Food crops include berry, pumpkin, cauliflower, beetroot, chili and frost/snow fruit, plus grass as a modeled renewable resource. Non-food crops include camellia, menticide mushrooms, cotton, grapes and hops. Crop estimates are configurable; species-specific growth and yield still use common averages. Fertilizer produced from hygiene/compost or supplied externally is consumed; regular fertilizer increases modeled yield without speeding growth; rainbow fertilizer matures crops instantly, and Rotburn fertilizer allows winter cultivation. Gold, glowing and devotion fertilizers have no modeled effects. Harvest totems accelerate growth via a configurable bonus. Scarecrows reduce bird losses and are **not** a source of food in the model. Agricultural stations, harvest totems, coverage, storage and winter operation affect production.

23 recipe definitions exist in the engine, including the explicitly disabled fatal recipe. Ingredients are consumed from actual stock; recipes carry satiety values and selected illness, faith and extra-waste effects. Risky/special dishes are opt-in; Deadly Dish is excluded. The simulator chooses available recipes, subject to kitchen throughput and labor. Meals are distinguished by hunger points rather than assuming equal nutrition. Grassy Gruel uses grass and has modeled drawbacks; the grass-eater option is configurable. Hunting, fishing and other ingredients not internally produced must be provided externally or already in stock.

Cumulative food coverage is:
```
100 × total satiety points served / total follower satiety demand
```
It is distinct from the proportion of fully supplied days or the first sustained autonomy day.

## Ranching

Seven species are represented: Yakish, Llamaish, Cowish, Turtleish, Crabish, Spiderish, Snailish. Products and collection cadence are per species, including wool, milk, Rotburn-related materials, crystal, silk and seeds as applicable to configured species. Ranch capacity requires valid enclosed fencing, appropriate ranch infrastructure and adequate interior space; breeding and growth do not ignore that capacity. Feed is consumed; collection, shearing, care and carcass recovery consume labor or player time.

```mermaid
stateDiagram-v2
  [*] --> Young: birth or purchase
  Young --> Adult: age and care
  Adult --> Prime: aging
  Prime --> Elder: age without intervention
  Prime --> Ascended: configured strategy, eligibility, care time
  Prime --> Harvested: optional harvest strategy
  Elder --> Dead: lifespan ends
  Dead --> Recovered: carcass collection
  Ascended --> [*]
  Harvested --> [*]
  Recovered --> [*]
  Adult --> Young: breeding creates offspring
```

This is a conceptual life-cycle diagram; breeding adds a separate animal rather than making the parent young. The engine includes natural death, optional early harvest, ascension estimates and carcass meat. Ascension uses configurable eligibility, estimated bonus and collection equivalents; exact game curves are not verified. The model avoids counting the same animal twice. Default initial ranch stock is three Yakish. Fixed mode aims to maintain the requested herd; expansion mode allows additional productive animals within the configured cap, with feed reserves and replacement needs prioritized. Species can be enabled or disabled.

Scheduled crusades refresh estimated merchant opportunities. Baraq purchases consume wool; Helob purchases consume coins; rescues can add followers. Merchant offers, restock cadence, prices and unlocks are configurable defaults, not a complete representation of actual store RNG or crusade gameplay.

## Production, conversion and trade

Mining, lumber, Rotburn and refinement consume labor and/or raw materials. The conversion table includes wood to lumber, stone to blocks, gold nuggets to coins, coins to gold bars, silk to thread, charged shards plus cursed yew to pure yew, and Rotgrit to Rotburn. Configurable production rates and dependency-aware priorities allocate work. Repair and fuel costs consume stock. Externally supplied resources are tracked separately.

Market logic optionally sells surpluses from an offering chest and buys eligible crop seeds with coins, maintaining stock/reserve thresholds. Sale limits, buy limits, cadence, estimated price recovery and listed prices are adjustable; unknown purchase prices are not fabricated as free availability. Actual dynamic shop pricing and full merchant catalogs are not reproduced.

## Sin and devotion

Sin sources include drum circle cycles, configurable confession production and optional drinkhouse brewing/serving. Automatic mode can evaluate additional Sin capacity for surplus after reproduction needs. Reserve and surplus modes change priorities; manual mode uses explicit settings. Mating and ranch reproduction consume Sin. Drink inputs include hops and grapes, and befuddlement reduces labor. Sin values, birth rates, cooldown and care estimates are configurable. Other rituals and trait-specific Sin events are not exhaustively implemented.

Idle labor generates devotion with shrine capacity, refill and estimated follower loyalty multipliers. The engine tracks gross devotion; it does not implement the complete skill-tree progression or every interaction.

## Winter and protection

Warm and winter lengths, probability and seed are configurable. Warm-only, winter-only and seasonal scenarios exist. Local heaters, furnaces and lightning protection are included. Rotburn Furnace has local thaw coverage and a global furnace-network dependency. Coverage cannot extend across the base/Woolhaven boundary. Floors and decorations do not require production protection. Lightning risk is approximated spatially; actual moving followers and strikes are not individually simulated.

The conservative comparison uses a maximum-duration seasonal cycle and removes external inflows and initial food reserves (with configured grass reserve handling); it also removes mortality/replacement in the stress settings. Thus it is a particular food/heat robustness check, **not** a worst case for every mechanism.

## Autonomy

A day qualifies when satiety and animal-feed shortages are within 0.001, heating/fuel status is adequate on cold days, and the herd meets the configured starting target. An autonomy date requires a qualifying uninterrupted suffix of days, at least five days or a complete configured warm + maximum winter cycle (whichever applies/is longer), and sufficient initial herd. Optimized candidates must qualify in both normal and conservative scenarios; the combined date is the later of the two. The first KPI is the share of days qualifying in both, plus the sustained date when established.

Additional full-candidate checks include protection coverage, fuel days, beds and sanitation. Autonomy is **not** a claim of real-game independence from all purchases, raw inputs, illness or long-term stock depletion. A layout may reach the required streak after an initial deficit, hence it may show less than 100% cumulative satiety. The engine does not currently simulate deaths caused specifically by hunger or cold.
