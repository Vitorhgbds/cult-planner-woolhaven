# Validation and reproducibility

## Local test

The repository includes a dependency-free Node.js smoke harness. Node 18+ is recommended.

```sh
node tests/simulation-smoke.cjs
node tests/simulation-smoke.cjs --days=50
node tests/simulation-smoke.cjs --days=100
node tests/simulation-smoke.cjs --defaults
```

The harness loads the real engine and map in an isolated VM, exposes its closure for testing only, and runs the full empty-layout optimization. It asserts the digitized terrain counts, starting seed and animal defaults, empty current layout, nonempty optimized layout, valid and disjoint footprints, required kitchen/hygiene/health/housing, requested horizon, and no mutation of the current map. It prints autonomy and timing rather than assuming that optimization always succeeds for arbitrary inputs.

## Captured result — v59

A fresh 25-follower, 30-day scenario tested using the Node VM harness on 2026-12-30:

| Metric | Observed |
|---|---:|
| Current structures | 0 |
| Suggested structures | 356 |
| Occupied buildable cells | 564 |
| Cumulative normal satiety coverage | 67.09% |
| First sustained normal autonomy day | 11 |
| First sustained conservative autonomy day | 19 |
| Combined sustained autonomy day | 19 |
| Days qualifying in both scenarios | 19 of 30 (63.33%) |
| Qualifying final streak | 12 days |
| Required minimum streak | 9 days |
| Harness elapsed time | 32.7 seconds |

All assertions passed. These are results of an estimated model with the default parameters, not gameplay measurements or a proof that the layout is ideal. The elapsed time includes the VM overhead and is **not** a browser performance measurement or a speedup claim. For other horizons, run the commands above and record actual outputs.

Syntax checks for all distribution JavaScript files also passed.

## Manual acceptance checklist

- Serve the site over HTTP; inspect desktop and mobile map editing and zoom/pan.
- Verify floors can coexist with structures, but same-layer collisions and out-of-bound placements fail.
- Lock a structure and compare the lock-preserving and unrestricted scenarios.
- Apply the selected proposal, undo, then simulate repeatedly.
- Export/import layout, initial and advanced settings on desktop and mobile.
- Recalculate only the current layout; verify optimized stages are skipped.
- Cancel a calculation or induce a worker error; verify that layout remains unchanged.
- Compare expected crop, feed, trade, Sin and population outcomes with actual game observations; adjust estimates.

These are recommended checks, not a claim that every item was rerun during this repository preparation. A formal benchmark requires repeated runs of old and new implementations on the same hardware, browser, layout, period, and seed.
