# Configuration

All parameters are editable through the planner; advanced settings persist locally and are exported with the map. The following are fresh-install defaults, not authoritative game constants. The exact initialized engine configuration is available in [default-settings.json](default-settings.json).

| Group | Representative defaults |
|---|---|
| Scenario | 25 followers, 0 expected new followers/day, 30 game days |
| Population comparison | Off, range 20–30, step 5 |
| Modes | Automatic self-sufficiency and winter cycles enabled |
| Inventory | 10 seeds of each modeled ordinary plantable type; frost and Sozo seeds start at zero; 10 grass; no initial meals |
| Buildings | Existing map counts; default requested production: one wood, stone and Rotburn site |
| Ranch | Three Yakish, expansion mode, maximum 24, species unlock assumptions enabled |
| Travel | 18 tiles in 5.3 seconds (player observation), follower factor 2, 8 real minutes per game day |
| Daily routine | Sleep 6 h, eating 0.5 h, personal time 0.75 h, other 2 h, poop 1/day |
| Hunger | 60 satiety points per follower/day; configurable recipe satiety |
| Demography | Aging, adult lifetime 22.5 days, elder lifetime 3.5 days, breeding enabled |
| Crops | 2-day generic growth, ordinary yield 3.5, fertilized yield 5.5, seed return 0.8; crop-specific changes possible |
| Weather | Random seasonal mode, 4 warm days, 5–5 winter days, 50% transition chance, seed 42 |
| Trade | Enabled, sell and buy enabled, stock buffers and configurable prices/limits |
| Crusades | One run every two days; rescued followers 0; estimated merchant restocks |
| Sin | Automatic, reserve 7 days / minimum 2; optional explicit drinkhouse source, default flag off |
| Ranch life-cycle | Automatic end strategy; ascension estimates adjustable |
| Devotion | 10 shrine slots, rate 20, capacity 175 |

## Input interpretation

- Changing the number of followers affects consumption and available production time, not only output.
- Inventory values are initial stock; external inflows are separate per-day inputs.
- Structure quantities define the starting scenario, not automatically a change to the visible map. Locks preserve the selected positions only in the locked optimization scenario.
- The period can be customized. A short horizon may not establish the required uninterrupted autonomy streak.
- The conservative stress check intentionally differs from the normal scenario; read its assumptions before interpreting the combined result.
- Enabling winter triggers climatic needs, not just a cosmetic change.
- Ranch expansion aims beyond the starting count if capacity, feed, resources and objective score justify it.
- Some older keys remain for backup migration. The JSON includes internal and legacy fields, not all direct user controls.

Change estimates in the advanced configuration to calibrate against your own game measurements. Use the exported backup to reproduce a scenario. Do not share a backup containing a layout or settings you want to keep private.
