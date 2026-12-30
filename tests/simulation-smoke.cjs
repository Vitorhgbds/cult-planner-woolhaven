'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { performance } = require('node:perf_hooks');
const dist = path.join(__dirname, '..', 'dist');
const context = vm.createContext({
  console, structuredClone, performance, localStorage: {getItem: () => null, setItem() {}},
  self: {postMessage() {}}
});
for (const name of ['terrain.js', 'decorations-data.js', 'catalog.js', 'map-core.js']) {
  vm.runInContext(fs.readFileSync(path.join(dist, name), 'utf8'), context, {filename: name});
}
const sim = fs.readFileSync(path.join(dist, 'simulator.js'), 'utf8');
// Instrument the test copy only to access the engine closure; no production changes.
const marker = sim.lastIndexOf('})();');
assert(marker > 0);
vm.runInContext(sim.slice(0, marker) +
  'globalThis.harness={cfg,calculateLayouts,autonomyCheck,getState:()=>state,setState:s=>{state=s}};\n' +
  sim.slice(marker), context, {filename: 'simulator.js'});
const h = context.harness;
if (process.argv.includes('--defaults')) {
  console.log(JSON.stringify(h.cfg, null, 2));
  process.exit(0);
}
const dayArg = process.argv.find(x => /^--days=\d+$/.test(x));
h.cfg.days = dayArg ? Number(dayArg.split('=')[1]) : 30;
h.cfg.customDays = true;
const st = h.getState();
assert.equal(Object.values(st.tiles).filter(x => x === 0).length, 1223);
assert.equal(Object.values(st.tiles).filter(x => x === 3).length, 750);
assert.equal(h.cfg.stock.seed_berry, 10);
assert.equal(h.cfg.stock.seed_sozo, 0);
assert.equal(h.cfg.animals.yakish, 3);
const start = performance.now();
const result = h.calculateLayouts();
const best = result.free;
assert.equal(result.current.os.length, 0);
assert.equal(result.hasLocks, false);
assert(best.plan.os.length > 0, 'empty map should suggest an initial layout');
const used = new Set();
for (const o of best.plan.os) {
  for (let x = o.x; x < o.x + o.w; x++) for (let y = o.y; y < o.y + o.h; y++) {
    const k = x + ',' + y;
    assert([0, 3].includes(st.tiles[k]), 'all footprints on real buildable tiles');
    assert(!used.has(k), 'no overlapping structures');
    used.add(k);
  }
}
const types = best.plan.os.map(o => o.type);
assert(types.includes('kitchen'));
assert(types.some(t => ['toilet','toilet2'].includes(t)));
assert(types.some(t => ['janitor','janitor2'].includes(t)));
assert(types.some(t => ['heal','heal2'].includes(t)));
assert(types.reduce((a,t)=>a+(t==='shelter'?3:['bed','sleep','grand'].includes(t)?1:0),0)>=25);
assert.equal(best.result.daily.length, h.cfg.days);
assert.equal(h.getState().objects.length, 0, 'search must not mutate the map');
console.log(JSON.stringify({
  horizon: h.cfg.days, elapsedMs: Math.round(performance.now()-start),
  structures: best.plan.os.length, occupiedCells: used.size,
  currentStructures: result.current.os.length,
  foodCoverage: 100*best.result.foodServed/best.result.foodDemand,
  autonomy: best.autonomy, currentAutonomy: h.autonomyCheck(result.current)
}, null, 2));
