'use strict';

const regions=['Base',"South · expansion 1","West · expansion 2","Full Woolhaven · stage 3","Fixed / blocked area","Uncertain boundary"], colors=['#739a81','#9e865c','#6c83a9','#a682b1','#b16f65','#8e999e'];
const blank=()=>({...createFixedTerrain(),objects:[],custom:[],farmrange:6,scareRange:9,coverage:true,mapArt:"images",effectOverrides:{},effectVisibility:{},measurements:{}});
let state=blank(), legacy=null;
try{legacy=localStorage.getItem('cult-planner-legacy-backup');let raw=localStorage.getItem('cult-planner-v1'), saved=JSON.parse(raw);if(saved){
 if(saved.mapVersion===FIXED_TERRAIN.mapVersion){state={...blank(),...saved,...createFixedTerrain(),phase:[0,3].includes(saved.phase)?saved.phase:3};}
 else {if(saved.objects?.length){legacy=raw;localStorage.setItem('cult-planner-legacy-backup',raw);}if(Array.isArray(saved.custom))state.custom=saved.custom;}
}}catch{}
for(const t of state.custom||[]){t.group="Custom";if(t.desc==="Construção personalizada.")t.desc="Custom structure.";if(t.source==="Medida informada pelo jogador")t.source="Player-reported measurement";}
let selectedType=null,selectedId=null,zoom=1,unit=14,originX=0,originY=0,drag=null,hover=null,history=[];
const key=(x,y)=>x+','+y, parse=k=>k.split(',').map(Number);
const baseMap=new Map(baseCatalog.map(t=>[t.id,t]));
const resolved=t=>{if(!t)return t;let m=state.measurements?.[t.id];return !t.fixed&&validDims(m)?{...t,w:m.w,h:m.h,measured:true}:t};
const types=()=>[...baseCatalog.map(resolved),...state.custom], type=id=>resolved(baseMap.get(id))||state.custom.find(t=>t.id===id);
function validDims(m){return m&&Number.isInteger(m.w)&&Number.isInteger(m.h)&&m.w>=1&&m.h>=1&&m.w<=50&&m.h<=50}
const placeable=t=>!!t&&!t.fixed&&validDims(t);
function cleanMeasurements(m){return Object.fromEntries(Object.entries(m||{}).filter(([id,d])=>baseCatalog.some(t=>t.id===id&&!t.fixed)&&validDims(d)).map(([id,d])=>[id,{w:d.w,h:d.h}]))}
function cleanEffects(m){return Object.fromEntries(Object.entries(m||{}).filter(([id,d])=>Object.hasOwn(EFFECTS,id)&&validDims(d)).map(([id,d])=>[id,{w:d.w,h:d.h}]))}
// Preserve compatible layouts from the previous catalog by mapping the unconfirmed upgrade to the normal rod.
function migrateUnavailable(o){return o.type==='lightning2'&&o.w===1&&o.h===1?{...o,type:'lightning'}:o}
if(state.objects.some(o=>['lightning2','shrinewood','shrinestone','shrineforage'].includes(o.type))){try{legacy=JSON.stringify(state);localStorage.setItem('cult-planner-legacy-backup',legacy)}catch{}}
state.objects=state.objects.map(o=>({...migrateUnavailable(o),protected:o.protected===true}));
state.mapArt='images';state.measurements=cleanMeasurements(state.measurements);state.effectVisibility=state.effectVisibility||{};state.effectOverrides=cleanEffects(state.effectOverrides);
let editLayer='structures';
const isFloorType=t=>t?.group==="Floors", isFloor=o=>isFloorType(type(o.type)), onLayer=o=>isFloor(o)===(editLayer==='floors');
let filterGroup='all',knownOnly=false,detailType=null,protectMode=false,eraseMode=false;
// Dense immutable terrain lookup, preserving the original coordinate and phase rules.
const GRID_W=FIXED_TERRAIN.cols,GRID_H=FIXED_TERRAIN.rows;
const terrainGrid=new Int8Array(GRID_W*GRID_H);terrainGrid.fill(-1);
for(const [k,v] of Object.entries(FIXED_TERRAIN.tiles)){const [x,y]=parse(k);if(x>=0&&x<GRID_W&&y>=0&&y<GRID_H)terrainGrid[y*GRID_W+x]=v}
const tilePhase=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<GRID_W&&y>=0&&y<GRID_H?terrainGrid[y*GRID_W+x]:-1;
const active=(x,y)=>{const t=tilePhase(x,y);return t>=0&&t<=state.phase};
const span=(x,y,w,h)=>{let arr=[];for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)arr.push([i,j]);return arr};
const footprint=o=>span(o.x,o.y,o.w,o.h), visible=o=>footprint(o).every(([x,y])=>active(x,y));
const objAt=(x,y)=>state.objects.find(o=>onLayer(o)&&visible(o)&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
const valid=(o,ignore=null)=>validDims(o)&&(!uniqueGroup(o.type)||!state.objects.some(p=>p.id!==ignore&&uniqueGroup(p.type)===uniqueGroup(o.type)))&&footprint(o).every(([x,y])=>active(x,y)&&!state.objects.some(p=>p.id!==ignore&&isFloor(p)===isFloor(o)&&x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h));
const seen=new Set();state.objects=state.objects.filter(o=>{let t=type(o.type);if(!placeable(t)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||!((o.w===t.w&&o.h===t.h)||(o.w===t.h&&o.h===t.w)))return false;let cells=footprint(o).map(([x,y])=>key(x,y));let layer=isFloor(o)?'floor:':'structure:';if(cells.some(k=>!Object.hasOwn(FIXED_TERRAIN.tiles,k)||FIXED_TERRAIN.tiles[k]>3||seen.has(layer+k)))return false;cells.forEach(k=>seen.add(layer+k));if(isFloor(o))o.protected=false;return true});
function effectSize(id){let d=state.effectOverrides?.[id];if(validDims(d))return d;let e=EFFECTS[id];if(id==='farm'&&Number.isInteger(state.farmrange))return {w:state.farmrange,h:state.farmrange};if(id==='birds'&&Number.isInteger(state.scareRange))return {w:state.scareRange,h:state.scareRange};return e&&validDims(e)?{w:e.w,h:e.h}:null}
// Local effects cannot cross the bridge or cover a different buildable region.
const terrainArea=(x,y)=>{const area=tilePhase(x,y);return area===0||area===3?area:null};
const sameTerrainArea=(a,b)=>terrainArea(a.x,a.y)!==null&&terrainArea(a.x,a.y)===terrainArea(b.x,b.y);
function range(o,w,h){const area=terrainArea(o.x,o.y);if(area===null||area>state.phase)return [];const x0=o.x-Math.floor((w-o.w)/2),y0=o.y-Math.floor((h-o.h)/2),out=[];for(let x=Math.max(0,x0);x<Math.min(GRID_W,x0+w);x++)for(let y=Math.max(0,y0);y<Math.min(GRID_H,y0+h);y++)if(terrainGrid[y*GRID_W+x]===area)out.push([x,y]);return out}
function coverageSets(preview=null){let sets=Object.fromEntries(Object.keys(EFFECTS).map(id=>[id,new Set()]));let objs=state.objects.filter(visible);if(preview)objs=[...objs.filter(o=>o.id!==preview.id),preview];for(let o of objs){let id=type(o.type)?.effect,e=effectSize(id);if(id&&e&&sets[id])for(let [x,y] of range(o,e.w,e.h))if(active(x,y))sets[id].add(key(x,y))}return sets}
function coverageCount(set,objs){return objs.filter(o=>footprint(o).every(([x,y])=>set.has(key(x,y)))).length}
function effectSummary(t){if(!t.effect)return t.id.startsWith('furnace')?"Global effect • no local radius":t.fixed?"Not applicable":"No documented local coverage";let e=effectSize(t.effect);return e?e.w+' × '+e.h+" tiles"+(state.effectOverrides?.[t.effect]?" (custom model)":EFFECTS[t.effect].confirmed?" (player-confirmed)":" (model)"):"Range not confirmed"}
