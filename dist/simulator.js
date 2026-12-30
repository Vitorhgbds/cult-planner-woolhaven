(() => {
'use strict';
const RES={devotion:"Devotion",wood:"Wood",stone:"Stone",rot:"Rotburn",crop:"Harvest (food)",seed:"Seeds",fert:"Regular fertilizer",fertRainbow:"Rainbow fertilizer",fertRotburn:"Rotburn fertilizer",grass:"Grass",plank:"Lumber",block:"Stone blocks",coin:"Coins",nugget:"Gold nuggets",gold:"Gold bars",wool:"Wool",milk:"Milk",silk:"Spider silk",thread:"Silk thread",crystal:"Crystal",shard:"Charged shard",grit:'Rotgrit',yew:"Cursed yew",pure:"Pure yew",meal:"Meals",meat:"Meat"};
// Ingredient-specific culinary inventory. Generic crop/seed inputs are legacy, not extra inventory.
const CROPS={berry:"Berry",pumpkin:"Pumpkin",cauliflower:"Cauliflower",beet:"Beetroot",chilli:"Chili",snowFruit:"Snow fruit"};
const COMMON=['berry','pumpkin','cauliflower','beet'], CROP_KEYS=Object.keys(CROPS);
const seedKey=r=>'seed_'+r, SEED_KEYS=CROP_KEYS.map(seedKey);
Object.assign(RES,CROPS,Object.fromEntries(CROP_KEYS.map(r=>[seedKey(r),"Seed · "+CROPS[r]])),{morsel:"Meat morsel",followerMeat:"Follower meat",bone:"Bone",minnow:"Minnow",salmon:"Salmon",tuna:"Tuna",squid:"Squid",octopus:"Octopus",blowfish:"Blowfish",swordfish:"Swordfish",crab:"Crab",lobster:"Lobster",eggYolk:"Egg yolk"});
Object.assign(RES,{menticide:"Menticide mushroom",camellia:"Camellia",seed_camellia:"Camellia seed",seed_menticide:"Menticide mushroom seed",fertGold:"Gold fertilizer",fertGlow:"Glowing fertilizer",fertDevotion:"Devotion fertilizer",egg:"Egg",sin:"Sin",});
Object.assign(RES,{cotton:"Cotton",grapes:"Grapes",hops:"Hops",seed_cotton:"Cotton seed",seed_grapes:"Grape seed",seed_hops:"Hops seed",seed_sozo:"Sozo seed (quest)",snowdrop:"Snowdrop flower",forgetMeNot:"Forget-me-not",shell:"Shell",hereticHeart:"Heart of a Heretic",witnessEye:"Eye of Witness",rottenWitnessEye:"Rotten Eye of Witness",godTear:"God Tear",lostSouls:"Lost souls",commandment:"Commandment Stone",forgottenCommandment:"Forgotten Commandment Stone",talisman:"Holy Talisman fragment",smallGift:"Small gift",bigGift:"Large gift",chargedRotburn:"Charged Rotburn",rottenMeat:"Rotten follower meat",charcoal:"Coal",discipleWool:"Disciple wool"});
const necklaceItems={skull:"Skull",nature:"Nature",moon:"Moon",flower:"Flower",feather:"Feather",missionary:"Missionary",goldenSkull:"Golden Skull",demonic:"Demon",loyalty:"Loyalty",light:"Light",dark:"Darkness",regrowth:"Regrowth",winter:"Winter",warming:'Aquecimento',unlucky:"Unlucky",abnormal:"Abnormal"};
Object.assign(RES,Object.fromEntries(Object.entries(necklaceItems).map(([id,name])=>['necklace_'+id,"Necklace · "+name])));
RES.seed_snowFruit="Frost seed";RES.seedOther="Non-food seeds";RES.meal="Meals (servings)";RES.crop="Total harvest (legacy input: pumpkin)";RES.seed="Food seeds (generic input: 4 common crops)";
// [name, ingredients, illness probability, faith change, immediate extra waste probability, hunger points (community)]
const MEALS=[
 ['Snow Fruit Sundae',{snowFruit:1},0,0,0,100],
 ['Shepherd’s Pie',{milk:1,cauliflower:3,beet:3},0,0,0,100],
 ['Magnificent Mixed Meal',{beet:4,tuna:2,meat:2},0,0,0,100],
 ['Splendid Vegetable Feast',{beet:6,pumpkin:2,cauliflower:2},0,5,0,100],
 ['Delicious Fish Feast',{squid:1,octopus:1,blowfish:1,swordfish:1},0,5,0,100],
 ['Mighty Meat Feast',{meat:4,crab:1,lobster:1},0,0,0,100],
 ['Hearty Meat Broth',{meat:2},0,0,.15,75],
 ['Tasty Fish Meal',{salmon:3},0,0,0,75],
 ['Modest Mixed Meal',{pumpkin:4,salmon:2,meat:2},0,0,0,75],
 ['Meager Mixed Meal',{berry:4,minnow:2,morsel:2},0,0,0,60],
 ['Hot Chilli Mash',{chilli:5},0,0,0,75],
 ['Basic Berry Bowl',{berry:6},0,0,.15,60],
 ['Cheery Cauliflower Chowder',{cauliflower:4},.05,0,0,75],
 ['Paltry Pumpkin Soup',{pumpkin:4},.05,0,.05,60],
 ['Cheese Fondue',{milk:1,pumpkin:3},.10,0,0,75],
 ['Pungent Fish Stew',{minnow:3},.10,0,0,60],
 ['Stringy Meat Gruel',{morsel:3},0,0,0,60],
 ['Grassy Gruel',{grass:5},.25,-5,0,60],
 ['Spoiled Milk Curd',{milk:1},.30,0,0,60],
 ['Egg Meal',{eggYolk:1},0,0,0,100,'special'],
 ['Minced Follower Meat',{followerMeat:3,bone:5},.75,0,0,60,'risky'],
 ['Bowl of Poop',{fert:3},.50,-20,.50,60,'risky'],
 ['Deadly Dish',{followerMeat:1,fert:1,grass:1},0,0,0,60,'fatal']
];
const recipeName=n=>n;
const MEAL_INPUTS=[...new Set(MEALS.flatMap(m=>Object.keys(m[1])))];
const satiety=m=>Math.max(1,Math.min(200,num(cfg.satietyOverrides[m[0]]??m[5],m[5])));
const recipeEnabled=m=>m[6]!=='fatal'&&(cfg.mealChoices[m[0]]??(!m[6]));
function seedInventory(input,minimum=0,expansion=true){
 let inv=Object.fromEntries(SEED_KEYS.map(k=>[k,num(input[k])]));
 for(let r of COMMON)inv[seedKey(r)]+=num(input.seed)/COMMON.length;
 for(let r of (expansion?CROP_KEYS:COMMON))inv[seedKey(r)]=Math.max(inv[seedKey(r)],minimum);
 return inv;
}
// Documented Offering Chest starting prices (coins/item). No unverified DLC prices.
const MARKET_SELL={wood:1,stone:1,plank:8,block:8,bone:3,gold:10,yew:4,pure:10,shard:3,grit:5,wool:8,camellia:3,menticide:3,cotton:4,snowdrop:2,forgetMeNot:2};
const MARKET_BUY={berry:2,pumpkin:3,cauliflower:4,beet:5,chilli:0,snowFruit:0};
const MARKET_RESERVE={wood:30,stone:30,plank:12,block:12,bone:30,gold:10,yew:12,pure:8,shard:12,grit:30,wool:10,camellia:10,menticide:10,cotton:10,snowdrop:10,forgetMeNot:10};
const marketPriceKey=(side,r)=>'market'+side+'_'+r;
const MARKET_DEFAULT={marketEnabled:true,marketSell:true,marketBuy:true,marketPostgame:true,marketCoins:0,marketInterval:1,marketBuyLimit:100,marketSellLimit:150,marketReserveDays:3,marketSeedBuffer:20,marketDiscountUnits:5,marketRecovery:1,...Object.fromEntries(Object.entries(MARKET_SELL).map(([r,v])=>[marketPriceKey('Sale',r),v])),...Object.fromEntries(Object.entries(MARKET_BUY).map(([r,v])=>[marketPriceKey('Buy',r),v])),...Object.fromEntries(Object.entries(MARKET_RESERVE).map(([r,v])=>[marketPriceKey('Reserve',r),v]))};
const REC={plank:{wood:3},block:{stone:3},coin:{nugget:7},gold:{coin:10},thread:{silk:10},pure:{shard:2,yew:2},rot:{grit:7}};
const RATES={lumber:10,lumber2:16,mine:10,mine2:16,rotmine:10,rotmine2:16,refine:9.375,refine2:12.5,compost:45};
const SPECIES={yakish:['Yakish','wool',2],llamaish:['Llamaish','wool',2],cowish:['Cowish','wool',2],turtleish:['Turtleish','rot',2],crabish:['Crabish','crystal',2],spiderish:['Spiderish','silk',2],snailish:['Snailish','seed',1]};
const DEFAULT={...MARKET_DEFAULT,ranchMode:"expand",animalEndMode:"auto",ascendMeatBonus:20,ascendYieldCollections:1.2,ascendMinLevel:1,ascendMin:10,sinMode:"auto",sinReserveDays:7,sinReserveMin:2,sinAutoConfession:.25,ranchMax:24,ranchGrowthDays:3,ranchFeedReserve:2,carcassCareMin:10,primeHarvest:false,primeMeatBonus:30,primeHarvestMin:15,...Object.fromEntries(Object.keys(SPECIES).map(id=>["ranchUnlocked_"+id,true])),runsPerPeriod:1,runEveryDays:2,runRescues:0,helobBuy:true,helobGrow:false,helobPrice:100,baraqBuy:true,baraqDailyRestock:false,baraqSlots:3,baraqMatch:100,...Object.fromEntries(Object.keys(SPECIES).map(id=>["baraqPrice_"+id,10])),simRevision:23,timingRevision:22,hungerPerDay:60,externalMealSatiety:60,satietyOverrides:{},grassEater:false,grassGrowthDays:2,grassYield:3.5,grassFertYield:5.5,grassReserve:10,grassShare:20,mealChoices:{},foodSeedEach:10,cookSeconds:5,foodMargin:10,deathMode:'aging',adultDays:22.5,elderDays:3.5,immortalShare:0,demographyRevision:1,breeding:true,initialElderShare:0,initialChildShare:0,initialAgeSpread:100,elderDailyCap:1,childDays:5,childAdultDays:29.5,childHungerShare:0,childWaste:1,childCareMin:8,eggCareMin:5,hatchDays:2,goldenHatchDays:5,hatchUpgradeDays:2,goldenEggChance:20,matingChance:85,matingDaily:2,matingMin:15,matureDaily:2,playerCareMin:120,barSin:false,barSinPerDrink:.25,barDrinkLimit:3,barBefuddledHours:6,barBrewMin:12,barCropShare:5,drumSin:1,drumInterval:2,drumMin:30,confessionSin:0,confessionMin:10,bornSin:0,ranchBreeding:true,ranchBreedMin:10,eggRejuvenation:false,growthDays:2,cropYield:3.5,fertYield:5.5,totemBonus:33,plantMin:12,waterMin:9,harvestMin:12,fertilizeMin:9,siloBatch:15,restockMin:5,manualRestock:false,shearDays:2,collectDays:1,shearYield:1,collectYield:1,primeBonus:30,cookVeg:42,cookMeat:36,cookMilk:36,nativeDayMinutes:1200,kitchen2Bonus:0,winterFarm:false,fertPerClean:1,compostCycle:1/3,compostBatch:15,compostGrass:50,mineWood:1,mineStone:1,mineRot:1,animals:{yakish:3},bedMode:'shared',animalLife:20,primeDays:3,carcassMeat:2,meatMeal:2,ranchCare:24,replaceAnimals:false,recoverCarcass:true,customDays:false,days:30,followers:25,popMin:20,popMax:30,popStep:5,popMetric:'net',sleep:6,mealsTime:.5,personal:.75,other:2,walkTiles:18,walkSeconds:5.3,followerTimeFactor:2,realDayMinutes:8,trips:2,cleanMin:12,poop:1,death:0.1,bodyMin:18,repairMin:30,repairDays:0.05,medicalMin:15,haulMin:30,ill:0,mealPer:1,cropMeal:4,seedReturn:0.8,cropSeed:0.5,birdLoss:15,feed:1,ranchAnimals:4,ranchRate:0.5,ranchOutput:'wool',fertCost:50/15,rotFuel:5,rot2Rate:16,repairWood:9,repairStone:0,repairRot:0,bonus:0,protectedLoss:50,stock:{},supply:{},priorities:['wood','stone','rot'],seasonMode:'random',winter:false,warmDays:4,winterMin:5,winterMax:5,winterChance:50,weatherSeed:42,shrineSlots:10,shrineRate:20,loyalty:1,shrineCapacity:175,refill:true,priority:'goals',rates:{},recipes:{}};
let cfg=structuredClone(DEFAULT);try{let old=JSON.parse(localStorage.getItem('cult-simulator-v1'));if(old)cfg={...cfg,...old,stock:old.stock||{},supply:old.supply||{},rates:old.rates||{},priorities:Array.isArray(old.priorities)?old.priorities:Object.keys(old.goals||DEFAULT.priorities.reduce((a,r)=>(a[r]=true,a),{})),recipes:old.recipes||{}};
 if(old&&!(old.timingRevision>=18)){
 const previous={sleep:8,mealsTime:1,personal:1.5,cleanMin:4,bodyMin:12,repairMin:15,repairDays:.5,medicalMin:20,haulMin:0,cropMeal:3,ranchCare:15,fertCost:4};
 for(let k in previous)if(old[k]===undefined||old[k]===previous[k])cfg[k]=DEFAULT[k];
 if(old.rates?.plot!==undefined&&old.rates.plot!==1.5&&old.rates.plot>0)cfg.growthDays=Math.max(.25,cfg.cropYield/old.rates.plot);
 if(old.cropSeed!==undefined&&old.cropSeed!==.5&&old.cropSeed>0)cfg.growthDays=Math.max(.25,1/old.cropSeed);
 if(old.rates?.compost!==undefined&&old.rates.compost!==4&&old.rates.compost>0)cfg.compostCycle=15/old.rates.compost;
 if(old.fertCost!==undefined&&old.fertCost!==4)cfg.compostGrass=15*old.fertCost;
 if(old.death!==undefined&&old.death!==.1)cfg.deathMode='fixed';cfg.timingRevision=19;
 }
 if(old&&!(old.timingRevision>=19)){cfg.timingRevision=19;if(!Object.hasOwn(old.stock||{},'seed'))cfg.stock.seed=40;}
 if(old&&old.hungerPerDay===undefined)cfg.hungerPerDay=Math.max(0,Number(old.mealPer??1)||0)*60;cfg.timingRevision=22;
 if(old&&!(old.simRevision>=23)){cfg.customDays=false;cfg.days=30;if(old.popMin===5&&old.popMax===50&&old.popStep===5){cfg.popMin=20;cfg.popMax=30;cfg.popStep=5;}}
 cfg.simRevision=23;
}catch{}
const initialSeedDefaults=Object.fromEntries([...SEED_KEYS.filter(k=>k!=='seed_snowFruit'),'seed_camellia','seed_menticide','seed_cotton','seed_grapes','seed_hops'].map(k=>[k,10]));
if(!cfg.initialInventoryRevision){
 const oldStock={...cfg.stock};cfg.stock={...initialSeedDefaults,grass:10,...oldStock};
 // Migrate legacy generic seeds without silently increasing existing specific holdings.
 if(oldStock.seed){for(const r of COMMON)if(oldStock[seedKey(r)]===undefined)cfg.stock[seedKey(r)]=Math.max(10,oldStock.seed/COMMON.length);delete cfg.stock.seed}
 if(oldStock.crop){cfg.stock.pumpkin=(cfg.stock.pumpkin||0)+oldStock.crop;delete cfg.stock.crop}cfg.initialInventoryRevision=1;cfg.autoSustain=true;cfg.winterCycles=true;cfg.comparePopulation=false;cfg.newFollowers=0;cfg.structureOverrides={};cfg.customDays=true;
}
if(!Object.hasOwn(cfg.stock,'grass'))cfg.stock.grass=10;
for(const k of ['seed_cotton','seed_grapes','seed_hops'])if(!Object.hasOwn(cfg.stock,k))cfg.stock[k]=10;if(!cfg.sozoDefaultRevision){if(cfg.stock.seed_sozo===10||cfg.stock.seed_sozo===undefined)cfg.stock.seed_sozo=0;cfg.sozoDefaultRevision=1;}cfg.structureOverrides=cfg.structureOverrides||{};cfg.autoSustain=cfg.autoSustain!==false;cfg.winterCycles=cfg.winterCycles!==false;cfg.comparePopulation=!!cfg.comparePopulation;cfg.newFollowers=numSafe(cfg.newFollowers);
function numSafe(v){return Number.isFinite(+v)?Math.max(0,+v):0}
cfg.mealChoices=cfg.mealChoices||{};cfg.satietyOverrides=cfg.satietyOverrides||{};
if(!cfg.ranchDefaultRevision){if(!Object.values(cfg.animals||{}).some(v=>+v>0))cfg.animals={yakish:3};cfg.ranchDefaultRevision=1;}
cfg.animals={...Object.fromEntries(Object.keys(SPECIES).map(id=>[id,0])),...(cfg.animals||{})};
const ranchTarget=()=>state.phase===3?animalTotal():0;
const animalTotal=()=>Object.keys(SPECIES).reduce((n,id)=>n+Math.min(60,Math.floor(+cfg.animals[id]||0)),0);
const ranchExpands=()=>cfg.ranchMode==='expand'&&state.phase===3;
const ranchLimit=()=>ranchExpands()?Math.max(ranchTarget(),Math.min(180,Math.max(0,Math.floor(num(cfg.ranchMax))))):ranchTarget();
const ranchSpecies=()=>Object.keys(SPECIES).filter(id=>num(cfg.animals[id])>0||ranchExpands()&&cfg['ranchUnlocked_'+id]);

// Per-species values. Community guide documents base yield 1, 2-day shearing,
// 1-day interaction products, and +30% prime; exact curves and species-specific
// lifespans/care costs are not documented. Preserve old user-entered defaults.
const animalFields={
 cycle:["Product interval (days)",1,30,1],
 yield:["Units per collection at level 1",0,50,.1],
 life:["Adult lifespan (days) †",1,180,1],
 primeDays:["Final Prime duration (days) †",0,30,1],
 primeBonus:["Prime bonus (%)",0,300,1],
 feed:["Food per animal/day †",0,20,.1],
 care:["Care (game min/day) †",0,180,1],
 meat:["Meat per carcass †",0,30,.1],
 starveMeat:["Meat from starvation †",0,30,.1],
 loyalty:["Initial loyalty level",1,100,1],
 loyaltyBonus:["Bonus per extra level (%) †",0,100,1],
 loyaltyGrowth:["Levels/day from manual interaction †",0,2,.5],
 starveDays:["Food deficit threshold (days) †",1,30,1],
 milkCycle:["Milk interval (days)",1,30,1],
 milkYield:["Milk per collection at level 1",0,50,.1],
 foodShare:["Food seeds (%) †",0,100,.1]
};
function animalDefaults(id){
 const interaction=SPECIES[id][2]===1;
 return {cycle:interaction?cfg.collectDays:cfg.shearDays,yield:interaction?cfg.collectYield:cfg.shearYield,life:cfg.animalLife,primeDays:cfg.primeDays,primeBonus:cfg.primeBonus,feed:cfg.feed,care:cfg.ranchCare,meat:cfg.carcassMeat,starveMeat:Math.min(1,cfg.carcassMeat),loyalty:1,loyaltyBonus:15,loyaltyGrowth:0,starveDays:3,...(id==='cowish'?{milkCycle:cfg.collectDays,milkYield:cfg.collectYield}:{}),...(id==='snailish'?{foodShare:100*5/9}:{})}
}
const animalSettings=cfg.animalProfiles||{};
cfg.animalProfiles=Object.fromEntries(Object.keys(SPECIES).map(id=>[id,Object.fromEntries(Object.entries(animalDefaults(id)).map(([k,v])=>{const [,min,max]=animalFields[k],saved=Number(animalSettings[id]?.[k]??v);return [k,Math.max(min,Math.min(max,Number.isFinite(saved)?saved:v))]}))]));
const animalProfile=id=>cfg.animalProfiles[id];
const animalFeedTotal=()=>state.phase!==3?0:Object.keys(SPECIES).reduce((n,id)=>n+Math.min(60,Math.max(0,Math.floor(+cfg.animals[id]||0)))*animalProfile(id).feed,0);
const animalConfigUI=()=>Object.entries(SPECIES).map(([id,[label,r]])=>`<details class="sim-animal-config"><summary>${label} · ${RES[r]}${id==='cowish'?' + leite':''}</summary><div class="sim-grid">${Object.entries(animalProfile(id)).map(([k,v])=>{const [label,min,max,step]=animalFields[k];return `<label>${label}<input type="number" min="${min}" max="${max}" step="${step}" data-species="${id}" data-animal-field="${k}" value="${v}"></label>`}).join('')}</div></details>`).join('');

const $s=id=>document.getElementById(id), fmt=v=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:1}):'—', num=(v,d=0)=>Number.isFinite(+v)?Math.max(0,+v):d;
const family={wood:['lumber','lumber2'],stone:['mine','mine2'],rot:['rotmine','rotmine2'],crop:['plot'],fert:['compost'],meal:['kitchen','kitchen2'],wool:['ranch2','ranch'],milk:['ranch2','ranch'],silk:['ranch2','ranch'],crystal:['ranch2','ranch'],seed:['ranch2','ranch'],shard:['lightning'],plank:['refine','refine2'],block:['refine','refine2'],coin:['refine','refine2'],gold:['refine','refine2'],thread:['refine','refine2'],pure:['refine','refine2']};
const goalsList=Object.keys(RES);
// Fixed production-chain order; food, fuel and care are reserved before this list.
const priorities=()=>['wood','stone','rot','fert','grass','seed','crop','meat','milk','wool','silk','crystal','shard','plank','block','coin','gold','thread','pure'];
const scoreResources=()=>['wood','stone','rot','fert','fertRainbow','fertRotburn','grass',...CROP_KEYS,...SEED_KEYS,'meat','milk','wool','silk','crystal','shard','plank','block','coin','gold','thread','pure','grit','yew','nugget','bone'];
const rawResourceTotal=q=>scoreResources().reduce((sum,r)=>sum+resourceNet(q,r),0);
// Weighted, dimensionless utility. Each resource is normalized by a reference
// daily output; diminishing returns reward closing gaps instead of flooding one resource.
// Reference scales and weights are planner preferences, not official game values.
const productionTiers=[
 {name:'Survival and renewal',weight:4,items:{crop:10,grass:10,seed:2,fert:2,rot:5,meat:2,milk:1}},
 {name:'Expansion and maintenance',weight:3,items:{wood:10,stone:10,coin:10,wool:1}},
 {name:'Refinement',weight:2,items:{plank:2,block:2,gold:1,thread:1,pure:1}},
 {name:'Specialized resources',weight:1,items:{silk:1,crystal:1,shard:1,grit:2,yew:2,nugget:2,bone:2}},
 {name:'Sin reserve and renewal',weight:1.5,items:{sin:.5}},
 {name:'Faith',weight:.5,items:{devotion:20}}
];
const resourceNet=(q,r)=>(q.gross[r]||0)-(q.consume[r]||0)-(q.market?.sold[r]||0)+(r==='coin'?(q.market?.income||0)-(q.market?.expense||0):0);
const relevantResource=r=>state.phase===3||!['rot','wool','milk','silk','crystal','shard','grit','yew','pure','thread'].includes(r);
const chainScores=q=>productionTiers.map(t=>{const items=Object.entries(t.items).filter(([r])=>relevantResource(r));return {name:t.name,weight:t.weight,score:items.reduce((sum,[r,unit])=>sum+Math.asinh(resourceNet(q,r)/(Math.max(1,q.D)*unit)),0)/Math.max(1,items.length)}});
const resourceScore=q=>chainScores(q).reduce((s,t)=>s+t.weight*t.score,0);

const season=()=>cfg.winterCycles?cfg.seasonMode:'warm';
// Evenly spaced integer completed crusades; one per two days completes on days 2, 4, 6...
const runPeriod=()=>Math.max(1,Math.round(num(cfg.runEveryDays,2)));
const runCount=()=>Math.max(0,Math.min(10,Math.round(num(cfg.runsPerPeriod))));
const completedRuns=days=>Math.floor(Math.max(0,days)*runCount()/runPeriod());
const runOnDay=day=>completedRuns(day+1)-completedRuns(day);
const projectedPop=()=>Math.min(300,Math.ceil(cfg.followers+cfg.newFollowers*Math.max(0,simDays()-1)+completedRuns(simDays())*Math.floor(num(cfg.runRescues))+(cfg.helobBuy&&cfg.helobGrow?Math.min(simDays(),completedRuns(simDays())):0)));

const labels={mineWood:"Lumberyards II",mineStone:"Stone mines II",mineRot:"Rotburn Mines II",animalLife:"Average adult lifespan (days) †",primeDays:"Final Prime production days †",carcassMeat:"Meat per carcass †",meatMeal:"Meat per meal †",ranchCare:"Care minutes / animal / day †",days:"Period (game days)",followers:"Initial cult population",popMin:"Minimum followers",popMax:"Maximum followers",popStep:"Interval between scenarios",warmDays:"Minimum days without winter (or fixed duration)",winterMin:"Minimum duration (days)",winterMax:"Maximum duration (days)",winterChance:"Daily start chance (%)",weatherSeed:"Calendar seed",shrineSlots:"Simultaneous shrine slots",shrineRate:"Devotion per worker/day (level 1)",loyalty:"Average loyalty level",shrineCapacity:"Shrine/collection capacity",sleep:"Sleep (h/day)",mealsTime:"Eating (h/day)",personal:"Personal hygiene (h/day)",other:"Prayer, leisure and other breaks (h/day)",walkTiles:"Test distance (tiles)",walkSeconds:"Lamb travel time (real seconds)",followerTimeFactor:"Follower time / Lamb time",realDayMinutes:"Day + night duration (real min)",trips:"Round trips per worker/day",cleanMin:"Minutes per cleaning",poop:"Waste/follower/day",death:"Expected deaths/day",bodyMin:"Minutes per body collection",repairMin:"Minutes per repair",repairDays:"Downtime days per repair",ill:"Followers unavailable due to illness",medicalMin:"Care minutes/sick follower/day",haulMin:"Transport minutes/tent/day",hungerPerDay:"Hunger consumed per follower/day (points) †",externalMealSatiety:"Satiety of stock/input servings (points)",cropMeal:"Ingredients per reference soup (nominal sizing)",seedReturn:"Seeds recovered/planting",cropSeed:"Plantings per plot/day",birdLoss:"Loss without scarecrow (%)",feed:"Food/animal/day",ranchAnimals:"Animals/ranch",ranchRate:"Output/animal/day",fertCost:"Grass per fertilizer",rotFuel:"Rotburn/day per furnace",repairWood:"Wood per lumberyard repair",repairStone:"Stone per mine repair",repairRot:"Stone per Rotburn Mine repair",bonus:"Average work bonus (%)",protectedLoss:"Snow loss without protection (%)"};
Object.assign(labels,{newFollowers:"Expected new followers per day",foodSeedEach:"Starting seeds per food crop (proposal)",cookSeconds:"Real seconds per kitchen serving †",foodMargin:"Food safety margin (%)",adultDays:"Average adult time after recruitment (days) †",elderDays:"Elderly time (days)",immortalShare:"Immortal adults (%)",growthDays:"Base growth (days) †",cropYield:"Harvest per unfertilized plot",fertYield:"Harvest per fertilized plot",totemBonus:"Harvest totem growth bonus (%)",plantMin:"Planting (model min) †",waterMin:"Daily watering (model min) †",harvestMin:"Harvesting (model min) †",fertilizeMin:"Fertilizing (model min) †",shearDays:"Shearing interval (days)",collectDays:"Milk/seed interval (days)",shearYield:"Units per shearing †",collectYield:"Units per collection †",primeBonus:"Prime bonus (%) †",cookVeg:"Cooking pumpkin soup (game clock min)",cookMeat:"Meat broth (game clock min)",cookMilk:"Cheese fondue (game clock min)",nativeDayMinutes:"Game clock minutes per day †",kitchen2Bonus:"Kitchen II speed bonus (%) †",fertPerClean:"Fertilizer per collected waste",compostCycle:"Composting cycle duration (days)",compostBatch:"Fertilizer per batch",compostGrass:"Grass per batch",siloBatch:"Units per silo refill †",restockMin:"Manual refill handling minutes †"});
Object.assign(labels,{grassGrowthDays:"Grass: growth (days) †",grassYield:"Grass: units per harvest †",grassFertYield:"Grass: fertilized harvest †",grassReserve:"Grass: replanting reserve",grassShare:"Grass: target share of plots (%)"});
Object.assign(labels,{marketCoins:"Minimum coin reserve",marketInterval:"Visit interval (days) †",marketBuyLimit:"Max seeds per visit †",marketSellLimit:"Max items sold per visit †",marketReserveDays:"Days of maintenance and supply reserves †",marketSeedBuffer:"Seed reserve (% of normal plots) †",marketDiscountUnits:"Items sold to lower price by 1 coin †",marketRecovery:"Price recovery (coins/day) †"});
for(const r of Object.keys(MARKET_SELL)){labels[marketPriceKey('Sale',r)]=RES[r]+" · starting price";labels[marketPriceKey('Reserve',r)]=RES[r]+" · minimum reserve"}
for(const r of CROP_KEYS)labels[marketPriceKey('Buy',r)]=RES[seedKey(r)]+" · pre-postgame price";
function marketUI(){
 const check=(k,label)=>'<label class="sim-options"><input type="checkbox" data-cfg="'+k+'" '+(cfg[k]?'checked':'')+'> '+label+'</label>';
 return "<div class=\"sim-card\"><details><summary>Economy · selling surplus and buying seeds</summary>"+check('marketEnabled',"Enable automatic trading in the model")+check('marketSell',"Sell surplus at the Offering Chest")+check('marketBuy',"Buy seeds from Rakshasa")+check('marketPostgame',"Postgame: double purchase prices")+
 "<p>Trading represents manual purchases and sales by the Lamb; no free coins or seeds. The model only sells surplus to fund necessary seeds after reserving maintenance, supplies and coins. It does not sell food, fertilizer, seeds or fuel. Sale prices fall to 1 coin per item; exact decline and recovery rates are undocumented and adjustable (†). Visit schedules and limits are planning assumptions, not official limits.</p>"+
 group([['marketCoins',1000000,1],['marketInterval',90,1],['marketBuyLimit',10000,1],['marketSellLimit',10000,1],['marketReserveDays',90,1],['marketSeedBuffer',100,1],['marketDiscountUnits',10000,1],['marketRecovery',100,1]])+
 "<details><summary>Purchase prices (coins per seed)</summary><p>Beetroot: 5 before postgame, confirmed. Berry 2, pumpkin 3 and cauliflower 4 are editable estimates within the published range. Chili and frost seeds: regular sales unconfirmed; 0 disables purchases. Automatic trading buys only simulated food crop seeds.</p>"+group(CROP_KEYS.map(r=>[marketPriceKey('Buy',r),1000,1]))+'</details>'+
 "<details><summary>Sale prices and reserves by resource</summary><p>Starting values documented in the wiki; price 0 disables sales. Reserves are planning parameters, not game rules.</p>"+group(Object.keys(MARKET_SELL).flatMap(r=>[[marketPriceKey('Sale',r),1000,1],[marketPriceKey('Reserve',r),1000000,1]]))+'</details>'+
 "<p><a href=\"https://cult-of-the-lamb.fandom.com/wiki/Offering_Chest\" target=\"_blank\" rel=\"noopener\">Wiki: Offering Chest and prices</a> · <a href=\"https://cult-of-the-lamb.fandom.com/wiki/Rakshasa\" target=\"_blank\" rel=\"noopener\">Wiki: Rakshasa</a> · <a href=\"https://teemo.dev/game-design/cult-of-the-lamb/wiki/characters/rakshasa/\" target=\"_blank\" rel=\"noopener\">Price range</a> · <a href=\"https://vgkami.com/cult-of-the-lamb-where-to-find-beetroot/\" target=\"_blank\" rel=\"noopener\">Beetroot price</a></p></details></div>";
}
const grassCycle=kind=>kind==='grass'?Math.max(.25,cfg.grassGrowthDays):Math.max(.25,cfg.growthDays);
const cropSeedItem=kind=>kind==='grass'?'grass':seedKey(kind);
const stressGrass=stock=>cfg.grassShare>0?Math.min(num(stock.grass),num(cfg.grassReserve)):0;
const nominalCrop=()=>cfg.cropYield/Math.max(.25,cfg.growthDays);
Object.assign(labels,{initialElderShare:'Initial elderly (%) †',initialChildShare:'Initial children (%) †',initialAgeSpread:'Initial adult age spread (%) †',elderDailyCap:'Maximum new elders/day',childDays:'Days from hatching to adulthood',childAdultDays:'Adult lifespan of born followers (days) †',childHungerShare:'Child hunger relative to adult (%)',childWaste:'Waste per child/day †',matureDaily:'Maximum children maturing/day',hatchDays:'Normal egg hatch days',goldenHatchDays:'Golden egg hatch days',hatchUpgradeDays:'Hatchery II days saved †',goldenEggChance:'Golden egg chance (%)',matingChance:'Successful mating (%) †',matingDaily:'Maximum mating attempts/day †',matingMin:'Mating action (model min) †',childCareMin:'Child care (model min/day) †',eggCareMin:'Egg care (model min/day) †',playerCareMin:'Player manual care budget (model min/day) †',drumSin:'Sin per Drum Circle session',drumInterval:'Drum Circle interval (days) †',drumMin:'Drum Circle (model min) †',confessionSin:'Sin per confession, if doctrine enabled †',confessionMin:'Confession (model min) †',bornSin:'Sin per hatch, if doctrine enabled',ranchBreedMin:'Hutch breeding (model min) †',barSinPerDrink:'Sin equivalent per drink †',barDrinkLimit:'Maximum drinks/day †',barBefuddledHours:'Befuddled hours per affected follower †',barBrewMin:'Brewing per drink (model min) †',barCropShare:'Plots reserved for hops/grapes (%) †'});
Object.assign(labels,{runsPerPeriod:"Crusades per interval",runEveryDays:"Interval (game days)",runRescues:"Followers rescued per completed crusade †",helobPrice:"Helob price (coins / follower)",baraqSlots:"Maximum animals offered / refresh",baraqMatch:"Chance an offer matches requested species (%) †"});
for(const [id,[name]] of Object.entries(SPECIES))labels["baraqPrice_"+id]=name+" · Wool / animal †";
Object.assign(labels,{ascendMeatBonus:"Ascension meat bonus (%) †",ascendYieldCollections:"Ascension product reward (normal collection equivalents) †",ascendMinLevel:"Minimum affection level for ascension †",ascendMin:"Manual ascension time (game min) †",sinReserveDays:"Sin reserve horizon (days)",sinReserveMin:"Minimum Sin reserve",sinAutoConfession:"Automatic confession Sin per session †",ranchMax:"Maximum herd size (planning cap)",ranchGrowthDays:"Consecutive fully fed days before expansion",ranchFeedReserve:"Feed reserve for added animals (days)",carcassCareMin:"Manual carcass collection (game min) †",primeMeatBonus:"Prime slaughter meat bonus (%) †",primeHarvestMin:"Prime slaughter handling (game min) †"});
const positiveCfg={ranchMax:1,runEveryDays:1,childDays:1,childAdultDays:1,hatchDays:1,goldenHatchDays:1,drumInterval:1,days:1,externalMealSatiety:1,cookSeconds:.5,adultDays:1,elderDays:.5,growthDays:.25,grassGrowthDays:.25,plantMin:.1,waterMin:.1,harvestMin:.1,fertilizeMin:.1,siloBatch:1,cookVeg:1,cookMeat:1,cookMilk:1,nativeDayMinutes:1,shearDays:1,collectDays:1,compostCycle:.01,compostBatch:1,walkTiles:.1,walkSeconds:.1,followerTimeFactor:.1,realDayMinutes:.1};
const moveCalibration=()=>{let tiles=Math.max(.1,num(cfg.walkTiles,18)),seconds=Math.max(.1,num(cfg.walkSeconds,5.3)),factor=Math.max(.1,num(cfg.followerTimeFactor,2)),day=Math.max(.1,num(cfg.realDayMinutes,8));let realSpeed=tiles/(seconds*factor);return {tiles,seconds,factor,day,realSpeed,gameSpeed:realSpeed*day*60/1440}};
const moveText=()=>{let m=moveCalibration();return `Lamb: ${(m.tiles/m.seconds).toLocaleString('en-US',{maximumFractionDigits:3})} tiles/real s · Follower: ${m.realSpeed.toLocaleString('en-US',{maximumFractionDigits:3})} tiles/real s (${m.gameSpeed.toLocaleString('en-US',{maximumFractionDigits:3})} tiles/game min). Distance of ${fmt(m.tiles)} tiles: ${fmt(m.seconds*m.factor)} s reais.`};
const MAX_SIM_DAYS=180;
const simDays=()=>Math.max(1,Math.min(MAX_SIM_DAYS,Math.round(cfg.days||30)));
const durationHorizons=()=>[simDays()];
const field=(id,max=10000,step=1)=>'<label>'+labels[id]+'<input data-cfg="'+id+'" type="number" min="'+(positiveCfg[id]||0)+'" max="'+max+'" step="'+step+'" value="'+cfg[id]+'"'+'></label>';
const group=(ids)=>'<div class="sim-grid">'+ids.map(([id,max,step])=>field(id,max,step)).join('')+'</div>';
const persist=()=>{try{localStorage.setItem('cult-simulator-v1',JSON.stringify(cfg));scheduleMapProduction();return true}catch{return false}};
const inSimulationWorker=typeof document==='undefined';
const dialog=inSimulationWorker?null:document.createElement('dialog');if(dialog){dialog.id='simDialog';document.body.append(dialog)}
let last=null,recs=[],focusRec=0,proposal=null,proposedResult=null,freeResult=null,comparisonMeta=null,simulationSignature='',simulationLayoutSignature='';
function makeUI(){
dialog.innerHTML=`<div class="sim-head"><div><h2>Production simulator</h2><p>Resource planning · current layout · time in game days</p></div><button id="simClose">Back to map</button></div><div class="sim-nav"><button id="simConfigTab" class="active">Settings</button><button id="simResultTab">Results</button></div><div class="sim-body" data-view="config"><section class="sim-controls">
<div class="sim-card"><h3>Automatic simulation</h3>${group([['followers',300,1]])}<p>Simulates the selected duration (1–180 game days; default 30). Priorities: achieve food autonomy sooner, maximize resources, and minimize buildings and tiles without losing protection.</p><details ${cfg.customDays?'open':''}><summary>Customize period and conditions</summary><label class="sim-options"><input type="checkbox" data-cfg="customDays" ${cfg.customDays?'checked':''}> Use custom duration</label>${group([['days',MAX_SIM_DAYS,1],['ill',300,1],['bonus',200,1]])}</details><button class="sim-run" id="simRun">Simulate layouts</button><p>Jobs and recipes are assigned automatically. In an occupied map, proposals preserve inventory; configured mines and housing are used for initial empty layouts. Lock buildings on the map before simulating.</p></div>
<div class="sim-card"><h3>Automatic layout · food first</h3>${group([['mineWood',30,1],['mineStone',30,1],['mineRot',30,1]])}<label class="sim-field">Housing<select data-cfg="bedMode"><option value="shared" ${cfg.bedMode==='shared'?'selected':''}>Shared (3) + individual</option><option value="single" ${cfg.bedMode==='single'?'selected':''}>Individual only</option></select></label><h4>Animals by species</h4><div class="sim-grid">${Object.entries(SPECIES).map(([id,[label,r]])=>`<label>${label} · ${RES[r]}${id==='cowish'?' + leite':''}<input type="number" min="0" max="60" step="1" data-animal="${id}" value="${cfg.animals[id]||0}"></label>`).join('')}</div><p>One kitchen, beds and mandatory services. The generator attempts to meet all meal demand before adding resource production capacity. Configured mine quantities are preserved; no extra mines are added by the optimizer. If seeds or food are insufficient, the deficit is shown without assuming external supplies.</p></div>
<div class="sim-card"><h3>Food self-sufficiency</h3>${group([['foodSeedEach',10000,1],['cookSeconds',120,.5],['foodMargin',100,1],['hungerPerDay',300,1],['externalMealSatiety',200,1]])}<div class="sim-grid"><label>Grass in starting inventory<input type="number" data-stock="grass" min="0" max="1000000" value="${cfg.stock.grass||0}"></label><label>Grass collected per day<input type="number" data-supply="grass" min="0" max="100000" step=".1" value="${cfg.supply.grass||0}"></label></div><p>Proposal: one kitchen. 5 real seconds per serving is an adjustable assumption based on your report of fast cooking. The scenario starts with the specified inventory, without adding seeds automatically. Each ingredient and seed is tracked separately. Starting stock is separate from output. Scarecrows and trap scarecrows only protect crops; no bird meat is counted. The safety margin increases desired nominal farm capacity. Meals provide 60/75/100 satiety points depending on the recipe (editable community values). Daily hunger of 60 points is an assumption equivalent to one basic meal/day; adjust to your experience. External servings use the specified satiety. Serving count is not equivalent to food demand met.</p></div>
<div class="sim-card"><h3>Weather calendar</h3><label class="sim-field">Mode<select data-cfg="seasonMode">${[['random',"Probabilistic"],['fixed',"Fixed cycle"],['warm',"Always without winter"],['cold',"Always winter"]].map(([v,l])=>`<option value="${v}" ${cfg.seasonMode===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="sim-field">Starting season<select data-cfg="winter"><option value="false">No winter</option><option value="true" ${cfg.winter?'selected':''}>Winter</option></select></label>${group([['warmDays',90,1],['winterMin',90,1],['winterMax',90,1],['winterChance',100,1],['weatherSeed',999999,1]])}<p>Community report: 5 + 5 days. In fixed mode, use 5 days without winter and a minimum duration of 5. In probabilistic mode, after the minimum mild days, the daily chance is tested; duration is uniformly sampled between minimum and maximum. Official probability unconfirmed: 50% is a starting assumption, not game data.</p><button id="simReseed">Generate another calendar</button></div>
<div class="sim-card"><details><summary>Compare populations (optional)</summary><p>Change the numbers to estimate production for different cult sizes without changing the layout.</p>${group([['popMin',300,1],['popMax',300,1],['popStep',300,1]])}<p>The current scenario is always included. Up to 12 populations per calculation. Default: 20, 25 and 30.</p></details></div>

<div class="sim-card"><details><summary>Worship and devotion</summary>${group([['shrineSlots',30,1],['shrineRate',1000,.1],['loyalty',10,.1],['shrineCapacity',10000,1]])}<p>Community reference: 4–10 slots, capacity 50–175 depending on cult level, and devotion proportional to loyalty. The workday rate is an adjustable approximation. 20 is a reference for pulses per game day, not a confirmed shift duration. Daily collection in the model when replenishment/collection is active.</p></details></div>
<div class="sim-card"><details open><summary>Speed and time scale</summary>${group([['walkTiles',1000,.1],['walkSeconds',600,.1],['followerTimeFactor',20,.1],['realDayMinutes',120,.1]])}<p id="simMoveCalibration" aria-live="polite">${moveText()}</p><p>Player test: 18 tiles in 5.3 real seconds. Factor 2 is an estimate, not a follower measurement. An 8-real-minute day (day + night) is an adjustable community reference, unconfirmed for Woolhaven. Travel is converted to game minutes before subtracting it from work time.</p><p><a href="https://www.fanatical.com/en/blog/what-is-cult-of-the-lambs-daynight-cycle-and-what-does-it-affect" target="_blank" rel="noopener">Daily cycle reference</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/items/feather-necklace/" target="_blank" rel="noopener">Feather Necklace (+25% movement)</a></p></details></div>
<div class="sim-card"><details><summary>Routine and care</summary>${group([['sleep',24,.5],['mealsTime',24,.25],['personal',24,.25],['other',24,.25],['trips',50,.5],['poop',10,.1],['cleanMin',120,1],['death',30,.1],['bodyMin',120,1],['repairMin',120,1],['repairDays',10,.01],['medicalMin',180,1],['haulMin',1440,1],['cropMeal',20,1]])}<label class="sim-field">Mortality<select data-cfg="deathMode"><option value="aging" ${cfg.deathMode==='aging'?'selected':''}>Automatic aging (age cohorts)</option><option value="fixed" ${cfg.deathMode==='fixed'?'selected':''}>Fixed deaths/day (field above)</option></select></label>${group([['adultDays',180,.5],['elderDays',30,.5],['immortalShare',100,1]])}<details><summary>Population, birth and Sin</summary>
 <label class="sim-options"><input type="checkbox" data-cfg="breeding" ${cfg.breeding?'checked':''}> Replace lost followers through breeding</label>
 ${group([['initialElderShare',100,1],['initialChildShare',100,1],['initialAgeSpread',100,1],['elderDailyCap',10,.5],['childDays',30,1],['childAdultDays',180,.5],['childHungerShare',100,1],['childWaste',10,.1],['matureDaily',10,1],['hatchDays',30,1],['goldenHatchDays',30,1],['hatchUpgradeDays',10,1],['goldenEggChance',100,1],['matingChance',100,1],['matingDaily',10,1],['matingMin',180,1],['childCareMin',180,1],['eggCareMin',180,1],['playerCareMin',1440,1],['drumSin',2,.1],['drumInterval',30,1],['drumMin',180,1],['sinReserveDays',90,1],['sinReserveMin',1000,1],['sinAutoConfession',1,.05],['confessionSin',1,.05],['confessionMin',180,1],['bornSin',1,.1]])}
 <label class="sim-options"><input type="checkbox" data-cfg="barSin" ${cfg.barSin?'checked':''}> Brew surplus hops and grapes for Sin after food needs</label>
 ${group([['barSinPerDrink',1,.05],['barDrinkLimit',6,1],['barBefuddledHours',24,.5],['barBrewMin',180,1],['barCropShare',30,1]])}
 <p>Automatic Sin management considers follower and ranch replacement demand, keeps an editable reserve, then tests extra confession and drinkhouse capacity. Manual mode uses only the explicit source settings. Brog Brew uses 3 hops, Grape Nectar uses 5 grapes. Both have a 75% chance of befuddlement; the estimated Sin gain and work time lost can be edited. Other drinks and rituals are not simulated; use external Sin only if you expect those activities. The reserve is a production target, not a hard spending floor; an indivisible collection can slightly exceed it.</p><label class="sim-options"><input type="checkbox" data-cfg="ranchBreeding" ${cfg.ranchBreeding?'checked':''}> Replace ranch animals through the Hutch (1 Sin per offspring)</label>
 ${group([['ranchBreedMin',180,1]])}
 <label class="sim-options"><input type="checkbox" data-cfg="eggRejuvenation" ${cfg.eggRejuvenation?'checked':''}> Use available egg yolks to rejuvenate elders (manual)</label>
 <p>One Sin per mating attempt, even if unsuccessful. Eggs require daily care; normal/golden eggs take about 2/5 days, Hatchery II shortens the time, children mature in about five days (up to two daily). Children do not work or require adult beds or food by default. † Estimated: fertility, action durations, child waste, initial age mix and Drum Circle cooldown. Confession requires Doctrinal Extremist; Born of Sin and confession are disabled by default because doctrines may differ. Drum score and safe rotation of followers are assumed. Player care budget includes these manual actions. No risky rituals or automatic external Sin are assumed. <a href="https://teemo.dev/game-design/cult-of-the-lamb/systems/followers-doctrines-and-rituals-reference/" target="_blank" rel="noopener">Follower reference</a> · <a href="https://www.gamepur.com/guides/how-to-get-a-hatchery-hatch-an-egg-in-cult-of-the-lamb" target="_blank" rel="noopener">Egg timing</a>.</p></details><p>Community reference: recruited at 20–30, elderly at 40–55, death after 3.5 elderly days without working. Adult cohorts age independently, with at most one new elder per day by default. Initial age distribution is configurable below. Immortals do not age in this model. <a href="https://teemo.dev/game-design/cult-of-the-lamb/systems/followers-doctrines-and-rituals-reference/#aging-elders-and-the-death-clock" target="_blank" rel="noopener">Source</a>.</p><p>Sleep: 6 model hours (2 real minutes at night in an 8-minute day). Other routine and care times are animation + break assumptions, not measurements; 1 model minute equals ${fmt(moveCalibration().day*60/1440)} real seconds. Cleaning produces fertilizer (manual work assumed without an automatic station). A 12-minute cleaning equals 4 real seconds with an 8-minute day, before travel. Deaths, meals and waste are adjustable assumptions. Expected deaths reduce population over time. Average distance between cleaning and toilets, and beds and body destinations, is added to these times (approximation).</p></details></div>
<div class="sim-card"><details><summary>Crops: cycles, yield and labor</summary>${group([['growthDays',30,.25],['cropYield',30,.1],['fertYield',30,.1],['seedReturn',1,.05],['totemBonus',200,1],['plantMin',180,1],['waterMin',180,1],['harvestMin',180,1],['fertilizeMin',180,1],['siloBatch',15,1],['restockMin',180,1],['fertPerClean',10,.1],['compostCycle',30,.01],['compostBatch',100,1],['compostGrass',1000,1]])}<h4>Grass cultivation</h4>${group([['grassGrowthDays',30,.25],['grassYield',100,.1],['grassFertYield',100,.1],['grassReserve',10000,1],['grassShare',100,1]])}<p>Grass itself is planted. There is no separate grass seed inventory. Reserve protects replanting from meals, animal feed and composting. Cycle and yield † are estimates by analogy with common crops, not official measurements. <a href="https://justgameguides.com/game/cult-of-the-lamb/items/grass" target="_blank" rel="noopener">Grass reference</a>.</p><label class="sim-options"><input type="checkbox" data-cfg="winterFarm" ${cfg.winterFarm?'checked':''}> Use Rotburn fertilizer in winter (finite stock below)</label><label class="sim-options"><input type="checkbox" data-cfg="manualRestock" ${cfg.manualRestock?'checked':''}> Simulate manual transport even with distribution storage</label><p>Farm routes: every planting fetches a seed from the silo; every fertilizing fetches one fertilizer unit; watering starts at the last visited tile and each harvest returns to the farm station. Batch refills start at farm stations, composting or janitor stations if available; warehouses distribute automatically by default. Global stock limits each use; batches of up to 15 approximate restocking, not measured load sizes. With no known physical source, available stock is treated as prepositioned. Handling times are adjustable.</p><p>Wiki: 3–4 per harvest, 4–7 fertilized, 80% seed return, one fertilization per plant, +33% growth from the totem. A two-day cycle is a community estimate; actions † are estimated. Crops start empty, consume seeds when planted, and yield only after maturity. A +33% totem reduces a two-day cycle to about 1.5 days, excluding action delays. Watering and harvesting reserve labor; frozen ground stops common crops. Snow fruit grows only in winter on reserved plots; other crops freeze. Regular fertilizer increases average yield without speeding growth; rainbow fertilizer makes plants mature instantly, and Rotburn fertilizer allows winter cultivation. Each application consumes one corresponding unit and labor time. Special fertilizer stocks and daily inputs are configurable under stocks and external inputs (zero by default; no special generation assumed). Species-specific growth and yields still use common averages. Gold, glowing and devotion fertilizers have no simulated effects.</p><p><a href="https://cult-of-the-lamb.fandom.com/wiki/Farm_Plot" target="_blank" rel="noopener">Plot</a> · <a href="https://cult-of-the-lamb.fandom.com/wiki/Harvest_Totem" target="_blank" rel="noopener">Totem</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/compost-bin/" target="_blank" rel="noopener">Composting</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/systems/buildings-rooms-and-resources-reference/" target="_blank" rel="noopener">Fertilizer types</a></p></details></div>
<div class="sim-card"><details><summary>Ranch · production by species</summary><p>Community references: shearing every 2 days after last collection; milk and seeds every day; yield of 1 at starting level, with a 30% Prime bonus. The Wiki does not publish yields by level or exact lifespan/care times by species. Values † are adjustable assumptions; equal defaults do not imply equal species in-game.</p>
${animalConfigUI()}
<p>Loyalty: linear bonus per level (15% per extra level as an approximation, not an official formula). Growth starts at zero to avoid assuming manual Lamb interaction. If configured, it represents petting/walking/favorite food by the player, not a follower; Lamb time is not deducted. The Wiki reports +0.5 level per daily interaction. Loyalty does not stop aging in this model. Adjust each species' yield and bonus if you measure actual output.</p>
<p>Collecting starts the next cycle. Hunger and missing care delay progress; carcasses yield meat according to species. The feeder supplies grass, berries, pumpkins, cauliflower and beetroot; food is not free. Snailish: 5 food seed types out of 9 documented seeds; default fraction assumes equal chances, unconfirmed.</p>
<label class="sim-options"><input type="checkbox" data-cfg="recoverCarcass" ${cfg.recoverCarcass?'checked':''}> Recover meat from carcasses (manual collection)</label><label class="sim-options"><input type="checkbox" data-cfg="replaceAnimals" ${cfg.replaceAnimals?'checked':''}> Legacy scenario: replace dead animals immediately for free (overrides Baraq; not realistic)</label>
<p><a href="https://cult-of-the-lamb.fandom.com/wiki/Animals" target="_blank" rel="noopener">Wiki: ranch, cycles, loyalty and death</a> · <a href="https://www.neoseeker.com/cult-of-the-lamb/guides/Woolhaven-Sidequests" target="_blank" rel="noopener">Guide: starting yield and Prime</a> · <a href="https://www.reddit.com/r/CultOfTheLamb/comments/1qtayo8" target="_blank" rel="noopener">Reports of variable yield and lifespan</a>.</p></details></div>
<div class="sim-card"><details><summary>Winter and maintenance</summary>${group([['birdLoss',100,1],['rotFuel',100,1],['protectedLoss',100,1],['repairWood',100,1],['repairStone',100,1],['repairRot',100,1]])}<label class="sim-options"><input type="checkbox" data-cfg="refill" ${cfg.refill?'checked':''}> Refill production queues and collect stocks regularly</label><p>Confirm closed pen capacity. Fuel and snow loss are scenario parameters.</p></details></div>
<div class="sim-card"><details><summary>Stocks and external inputs</summary><p>Inputs from manual collection, crusades or trade. Grass can grow from its own stock; external gathering is optional. Legacy generic harvest and seed fields are converted to pumpkin and seeds for the four common crops, respectively; specific stocks are not duplicated.</p><div class="sim-table-wrap"><table class="sim-table"><tr><th>Resource</th><th>Initial</th><th>/day</th></tr>${goalsList.map(r=>`<tr><td>${RES[r]}</td><td><input data-stock="${r}" type="number" min="0" max="1000000" value="${cfg.stock[r]??0}"></td><td><input data-supply="${r}" type="number" min="0" max="100000" step=".1" value="${cfg.supply[r]??0}"></td></tr>`).join('')}</table></div></details></div>
<div class="sim-card"><details><summary>Rates and recipes</summary><p>Nominal shift rates: community references, not official timings; travel and maintenance reduce output. † estimate.</p>${group([['kitchen2Bonus',300,1]])}<p>23 documented recipes with specific ingredients. The kitchen automatically selects available dishes to meet demand, prioritizing simple dishes that yield more per ingredient and using Grassy Gruel as a supplement. Grassy Gruel uses 5 grass. Drinks and burnt food are excluded. Each serving provides adjustable satiety points. Starting values of 60/75/100 are community references; the precise hunger curve per follower and population remains unconfirmed. <a href="https://justgameguides.com/game/cult-of-the-lamb/meals" target="_blank" rel="noopener">Satiety reference</a>. <a href="https://cultofthelamb.wiki/wiki/entry/cooking/" target="_blank" rel="noopener">Recipe source</a>.</p><label class="sim-options"><input type="checkbox" data-cfg="grassEater" ${cfg.grassEater?'checked':''}> Grass Eater doctrine: eliminates illness and faith loss from Grassy Gruel</label><div class="sim-table-wrap"><table class="sim-table"><tr><th>Automatic</th><th>Recipe</th><th>Ingredients</th><th>Satiety / serving</th><th>Illness risk</th></tr>${MEALS.map(m=>`<tr><td><input type="checkbox" data-meal-choice="${m[0]}" ${recipeEnabled(m)?'checked':''} ${m[6]==='fatal'?'disabled':''}></td><td>${recipeName(m[0])}${m[6]==='fatal'?" (lethal; excluded)":''}</td><td>${Object.entries(m[1]).map(([r,n])=>n+' × '+RES[r]).join(' · ')}</td><td><input type="number" min="1" max="200" step="1" data-satiety="${m[0]}" value="${satiety(m)}" aria-label="Satiety points for ${recipeName(m[0])}"></td><td>${fmt((m[0]==='Grassy Gruel'&&cfg.grassEater?0:m[2])*100)}%</td></tr>`).join('')}</table></div><p>Special and risky dishes start disabled; lethal dishes are excluded from automatic cooking. Time per serving follows the real-seconds setting, with a shared queue of 30.</p><div class="sim-table-wrap"><table class="sim-table"><tr><th>Structure</th><th>Rate</th></tr>${Object.entries(RATES).filter(([id])=>id!=='compost').map(([id,v])=>`<tr><td>${type(id)?.name||id}${['rotmine2'].includes(id)?' †':''}</td><td><input type="number" data-rate="${id}" min="0" step=".125" max="1000" value="${cfg.rates[id]??v}"></td></tr>`).join('')}</table></div><p>Refinery recipes are selected automatically according to needed resources and inputs.</p></details></div>
</section></div>`;
 const cards=[...dialog.querySelectorAll('.sim-controls>.sim-card')];
 const controls=dialog.querySelector('.sim-controls');
 const byTitle=t=>cards.find(c=>(c.querySelector('h3,summary')?.textContent||'').startsWith(t));
 const fold=(card,title)=>{if(!card)return null;let d=card.querySelector(':scope>details');if(!d){d=document.createElement('details');let h=card.querySelector('h3');h?.remove();let sum=document.createElement('summary');sum.textContent=title;d.append(sum,...card.childNodes);card.append(d)}d.open=false;if(title)d.querySelector('summary').textContent=title;return card};
 const food=byTitle("Food self-sufficiency");food.querySelector('[data-cfg="foodSeedEach"]').closest('label').remove();food.querySelector('[data-stock="grass"]').closest('.sim-grid').remove();food.querySelector('p').textContent="Food capacity accounts for satiety, kitchen time, safety margin, actual seed inventory, protection and harvest. Scarecrows do not produce meat.";
 const pop=byTitle("Compare populations");pop.querySelector('details').insertAdjacentHTML('afterbegin',"<summary>Compare populations</summary><label class=\"sim-options\"><input type=\"checkbox\" data-cfg=\"comparePopulation\" "+(cfg.comparePopulation?'checked':'')+"> Enable population comparison</label>");pop.querySelectorAll('summary')[1]?.remove();pop.querySelectorAll('[data-cfg^="pop"]').forEach(el=>el.disabled=!cfg.comparePopulation);
 const rates=byTitle("Rates and recipes"),meals=cards.find(c=>c===rates);const mealCard=document.createElement('div');mealCard.className='sim-card';const mealDetails=document.createElement('details');mealDetails.innerHTML="<summary>Meals</summary>";const rateDetail=rates.querySelector('details');const mealTable=rateDetail.querySelector('.sim-table-wrap');const mealLabel=rateDetail.querySelector('[data-cfg="grassEater"]').closest('label');const mealIntro=mealLabel.previousElementSibling;const mealAfter=mealTable.nextElementSibling;mealDetails.append(mealIntro,mealLabel,mealTable,mealAfter);mealCard.append(mealDetails);
 const supply=byTitle("Stocks and external inputs");supply.querySelector('summary').textContent="External inputs";supply.querySelector('p').textContent="Daily external inputs. They do not count as own production or toward the autonomy test.";supply.querySelectorAll('tr').forEach(tr=>tr.children[1]?.remove());
 const followers=document.createElement('div');followers.className='sim-advanced-followers';followers.innerHTML="<h3>Follower parameters</h3>";
 const routine=byTitle("Routine and care");routine.querySelector('details').insertAdjacentHTML('beforeend',group([['ill',300,1],['bonus',200,1]]));
 const ranch=byTitle("Ranch · production by species");const initial=byTitle("Automatic layout");ranch.querySelector('details').insertAdjacentHTML('beforeend',initial.querySelector('.sim-grid:nth-of-type(2)')?.outerHTML||'');
 // Animals and housing stay available on the main page.
 ranch.querySelectorAll('[data-animal]').forEach(el=>el.closest('label').remove());
 followers.append(fold(pop,"Compare populations"),fold(byTitle("Speed and time scale"),"Speed and time scale"),fold(routine,"Routine and care"),fold(food,"Food self-sufficiency"),fold(rates,"Rates and recipes"));
 controls.replaceChildren(followers,mealCard,fold(supply,"External inputs"),fold(byTitle("Worship and devotion"),"Worship and devotion"),fold(byTitle("Weather calendar"),"Weather calendar"),fold(byTitle("Crops: cycles, yield and labor"),"Crops: cycles, yield and labor"),fold(ranch,"Ranch · production by species"),fold(byTitle("Winter and maintenance"),"General maintenance and winter"));
 controls.insertAdjacentHTML('beforeend',marketUI()+crusadeSettingsUI()+ranchExpansionUI());
 controls.insertAdjacentHTML('beforeend',"<div class=\"sim-save\"><button id=\"simCancelSettings\" type=\"button\">Cancel</button><button id=\"simSaveSettings\" type=\"button\" class=\"active\">Save settings</button></div>");
 $s('simClose').onclick=()=>closeSettings(false);$s('simCancelSettings').onclick=()=>closeSettings(false);$s('simSaveSettings').onclick=()=>closeSettings(true);
 $s('simConfigTab').onclick=()=>openSettings();$s('simResultTab').onclick=()=>selectView('results');
 $s('simReseed').onclick=()=>{dialog.querySelector('[data-cfg="weatherSeed"]').value=Math.floor(Math.random()*999999)+1};
 dialog.onchange=e=>{const t=e.target;if(t.dataset.cfg==='comparePopulation')dialog.querySelectorAll('[data-cfg^="pop"]').forEach(el=>el.disabled=!t.checked)};
}
function readFields(root,target){
 for(const t of root.querySelectorAll('input,select')){
  const d=t.dataset;if(t.disabled&&d.mealChoice)continue;if(d.cfg==='days'&&!t.disabled&&(!Number.isInteger(Number(t.value))||Number(t.value)<1||Number(t.value)>MAX_SIM_DAYS))throw Error('Simulation period must be a whole number from 1 to '+MAX_SIM_DAYS+' game days.');if(t.type==='number'&&!t.disabled&&(t.validity.badInput||t.validity.rangeUnderflow||t.validity.rangeOverflow||t.value===''))throw Error("Review the value of "+(t.closest('label')?.textContent||t.closest('tr')?.firstElementChild?.textContent||"a numeric field")+'.');
  if(d.cfg){const k=d.cfg;target[k]=t.type==='checkbox'?t.checked:k==='winter'?t.value==='true':t.tagName==='SELECT'?t.value:Math.max(positiveCfg[k]||0,Math.min(+t.max||1e9,num(t.value)));if(t.type==='number'&&(t.validity.badInput||t.validity.rangeUnderflow||t.validity.rangeOverflow||t.value===''))throw Error("Review numerical values.");}
  if(d.mealChoice)target.mealChoices[d.mealChoice]=t.checked;
  if(d.satiety)target.satietyOverrides[d.satiety]=Math.max(1,Math.min(200,num(t.value,60)));
  if(d.animal)target.animals[d.animal]=Math.min(60,Math.floor(num(t.value)));
  if(d.species&&d.animalField){const [,min,max]=animalFields[d.animalField];target.animalProfiles[d.species][d.animalField]=Math.max(min,Math.min(max,num(t.value,min)))}
  for(const k of ['stock','supply','rate'])if(d[k])target[k==='rate'?'rates':k][d[k]]=num(t.value);
 }
 return target;
}
let settingsOpen=false;
function feedback(message,ok=true){let e=$s('simMainFeedback');e.textContent=message;e.className=ok?'sim-good':'sim-bad'}
function openSettings(){if(settingsOpen)return;makeUI();settingsOpen=true;dialog.querySelector('.sim-head h2').textContent="Advanced settings";dialog.querySelector('.sim-nav').hidden=true;selectView('config',false);if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function closeSettings(save){if(!settingsOpen){dialog.close();return}if(save){try{const old=cfg,next=readFields(dialog.querySelector('.sim-controls'),structuredClone(cfg));cfg=next;if(!persist()){cfg=old;throw Error("Could not save to the browser.")}feedback("Settings saved successfully.");}catch(e){feedback("Save failed: "+e.message,false);settingsOpen=false;dialog.close();return}}settingsOpen=false;dialog.close()}
dialog?.addEventListener('cancel',()=>{settingsOpen=false});
const objs=()=>state.objects.filter(o=>visible(o)&&!isFloor(o));
const cells=o=>footprint(o).map(([x,y])=>key(x,y));
const ctr=o=>[o.x+(o.w-1)/2,o.y+(o.h-1)/2];
const man=(a,b)=>Math.abs((a.x+(a.w-1)/2)-(b.x+(b.w-1)/2))+Math.abs((a.y+(a.h-1)/2)-(b.y+(b.h-1)/2));
const is=(o,ids)=>ids.includes(o.type);
const passable=o=>!blocksFollowerMovement(o.type);
const inventoryGroups=[
 ["Coins and devotion",['coin','nugget','gold','devotion','sin']],
 ["Plantables and seeds",['grass',...SEED_KEYS,'seed_camellia','seed_menticide','seed_cotton','seed_grapes','seed_hops','seed_sozo','seedOther']],
 ["Fertilizers",['fert','fertRainbow','fertRotburn','fertGold','fertGlow','fertDevotion']],
 ["Food · plants and mushrooms",[...CROP_KEYS,'menticide','camellia','cotton','grapes','hops']],
 ["Food · meat, fish and animal products",['meal','meat','morsel','followerMeat','rottenMeat','milk','egg','eggYolk','minnow','salmon','tuna','squid','octopus','blowfish','swordfish','crab','lobster']],
 ["Raw resources",['wood','stone','rot','bone','wool','silk','crystal','shard','grit','yew','snowdrop','forgetMeNot','chargedRotburn','charcoal']],
 ["Refined resources",['plank','block','thread','pure']],
 ["Offerings, gifts and special items",['shell','hereticHeart','witnessEye','rottenWitnessEye','godTear','lostSouls','commandment','forgottenCommandment','talisman','smallGift','bigGift','discipleWool']],
 ["Necklaces",Object.keys(necklaceItems).map(id=>'necklace_'+id)]
];
const escText=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const countsOnMap=()=>objs().reduce((a,o)=>(a[o.type]=(a[o.type]||0)+1,a),{});
const initialCounts=()=>({...countsOnMap(),...cfg.structureOverrides});
const animalIcons={yakish:'🐂',llamaish:'🦙',cowish:'🐄',turtleish:'🐢',crabish:'🦀',spiderish:'🕷️',snailish:'🐌'};
function quantityRow(name,meta,attr,id,value,max,icon){
 return '<div class="item quantity-row"><span class="quantity-icon" '+(attr==='structure'?'data-art="'+escText(id)+'"':'')+'>'+icon+'</span><div class="quantity-label"><strong>'+escText(name)+'</strong><small class="quantity-meta">'+escText(meta)+"</small></div><div class=\"quantity-controls\"><button type=\"button\" data-qty-step=\"-1\" aria-label=\"Decrease "+escText(name)+"\">−</button><input type=\"number\" inputmode=\"numeric\" aria-label=\"Quantity of "+escText(name)+'" min="0" max="'+max+'" step="1" data-'+attr+'="'+escText(id)+'" value="'+value+"\"><button type=\"button\" data-qty-step=\"1\" aria-label=\"Increase "+escText(name)+'">+</button></div></div>';
}
function structureInputs(){const counts=countsOnMap(),all=types().filter(t=>placeable(t)&&!isFloorType(t)),groups=[...new Set(all.map(t=>t.group))];return groups.map(g=>'<details><summary>'+escText(g)+'</summary><div class="quantity-list">'+all.filter(t=>t.group===g).map(t=>quantityRow(t.name,t.w+' × '+t.h+" · map: "+(counts[t.id]||0),'structure',t.id,cfg.structureOverrides[t.id]??counts[t.id]??0,uniqueGroup(t.id)?1:1973,escText(t.icon||'◇'))).join('')+'</div></details>').join('')}
function hydrateQuantityArt(){for(const slot of $s('simStructureList').querySelectorAll('[data-art]')){let t=type(slot.dataset.art);if(t)slot.replaceChildren(artThumbnail(t));}}
function updateStructureInputs(){const box=$s('simStructureList');if(!box)return;const counts=countsOnMap();for(const t of box.querySelectorAll('[data-structure]')){if(!type(t.dataset.structure))continue;if(!Object.hasOwn(cfg.structureOverrides,t.dataset.structure))t.value=counts[t.dataset.structure]||0;t.closest('.quantity-row').querySelector('.quantity-meta').textContent=type(t.dataset.structure).w+' × '+type(t.dataset.structure).h+" · map: "+(counts[t.dataset.structure]||0)}}
function crusadeSettingsUI(){
 const check=(k,label)=>'<label class="sim-options"><input type="checkbox" data-cfg="'+k+'" '+(cfg[k]?'checked':'')+'> '+label+'</label>';
 return '<div class="sim-card"><details><summary>Crusades, Helob and Baraq</summary>'+group([['runRescues',10,1],['helobPrice',1000,1]])+check('helobBuy','Buy followers from Helob when below the initial population')+check('helobGrow','Buy even above the initial population (growth)')+check('baraqBuy','Buy missing ranch animals from Baraq using Wool')+check('baraqDailyRestock','Baraq refreshes daily instead of after a crusade')+group([['baraqSlots',3,1],['baraqMatch',100,1]])+'<details><summary>Animal prices by species (Wool)</summary>'+group(Object.keys(SPECIES).map(id=>['baraqPrice_'+id,1000,1]))+'</details><p>Each completed crusade refreshes an estimated shop offer. Helob offers at most one follower per day; the postgame default is 100 coins (editable). Baraq sells up to three animals daily, for Wool. By default, following player observations, refresh is tied to completed crusades; reports also suggest daily/random restocking. The match probability (100% by default, optimistic) and 10 Wool per animal are scenario assumptions, not verified game prices. Only requested species are considered unlocked, and actual offers can differ. Unbought stock remains until the next refresh. Purchases use existing stock after essential food, respect ranch capacity and do not create free resources. The seed market does not sell materials specifically to finance Helob; use starting coins or daily external inputs if desired. Set rescues to zero if already included in daily new followers. No crusade loot or lost player-care time is assumed.</p><p><a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/characters/helob/" target="_blank" rel="noopener">Helob reference</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/characters/baraq/" target="_blank" rel="noopener">Baraq reference</a></p></details></div>';
}
function strategyModesUI(){
 const select=(key,title,opts)=>'<label class="sim-field">'+title+'<select data-cfg="'+key+'">'+opts.map(([v,l])=>'<option value="'+v+'" '+(cfg[key]===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 return select('animalEndMode','Animal life-cycle strategy',[['auto','Automatic (recommended)'],['ascend','Ascension'],['natural','Natural death'],['butcher','Butchering']])+'<p class="help">Automatic compares lifetime-end rewards; no premature removal of productive animals. Ascension uses the last eligible Prime day and available manual care. Butchering requires a reachable measured Butcher’s Block.</p>'+select('sinMode','Sin management',[['auto','Automatic (reserve + surplus)'],['reserve','Reproduction and reserve only'],['surplus','Maximize surplus after essentials'],['manual','Manual source settings']])+'<p class="help">Sin funds reproduction first. Automatic tests additional sources and uses remaining time without delaying sustained food autonomy.</p>';
}
const autoSin=()=>cfg.sinMode!=='manual';
const barEnabled=()=>num(cfg.barSinPerDrink)>0&&(autoSin()||cfg.barSin);
const confessionRate=()=>autoSin()?(num(cfg.confessionSin)||num(cfg.sinAutoConfession)):num(cfg.confessionSin);
function ranchModeUI(){return '<h3>Ranch strategy</h3><label class="sim-field">Herd management<select data-cfg="ranchMode"><option value="expand" '+(cfg.ranchMode==='expand'?'selected':'')+'>Automatic expansion (recommended)</option><option value="fixed" '+(cfg.ranchMode==='fixed'?'selected':'')+'>Fixed herd · replace losses only</option></select></label><p class="help">Initial animals are actual starting stock. Automatic mode searches additional enclosed ranch capacity and grows the herd only with paid purchases or Sin, food reserves and safe protection. Fixed mode keeps the specified species and numbers as targets.</p>';}
function ranchExpansionUI(){return '<div class="sim-card"><details><summary>Ranch expansion and animal availability</summary>'+group([['ranchMax',180,1],['ranchGrowthDays',30,1],['ranchFeedReserve',30,1],['carcassCareMin',180,1]])+'<p>Only mark species unlocked at Baraq. Starting animals remain eligible for replacement. By default all species are assumed unlocked (editable). Growth requires full daily meals, animal feed, winter fuel and local wolf protection. Reserve is measured using available grass and food crops. A planning cap is not a guaranteed target. The optimizer compares the earliest sustained autonomy before net resource score; startup food deficits may differ between equally autonomous layouts.</p>'+Object.entries(SPECIES).map(([id,[name]])=>'<label class="sim-options"><input type="checkbox" data-cfg="ranchUnlocked_'+id+'" '+(cfg['ranchUnlocked_'+id]?'checked':'')+'> '+name+' unlocked</label>').join('')+'<label class="sim-options"><input type="checkbox" data-cfg="primeHarvest" '+(cfg.primeHarvest?'checked':'')+'> Allow automatic butchering preference when food is short (requires placed Butcher’s Block)</label>'+group([['primeMeatBonus',300,1],['primeHarvestMin',180,1],['ascendMeatBonus',300,1],['ascendYieldCollections',20,.1],['ascendMinLevel',100,1],['ascendMin',180,1]])+'<p>Automatic retirement uses the last Prime day when eligible and feasible; the optional butcher preference requires a reachable measured Butcher’s Block. Ascension rewards, affection threshold and duration are editable estimates, not verified game formulas. Natural deaths require manual carcass recovery. <a href="https://www.reddit.com/r/CultOfTheLamb/comments/1rar80y" target="_blank" rel="noopener">Community ascension observation</a>.</p></details></div>';}
function mainUI(){
 const box=$s('simMain');box.innerHTML="<div class=\"summary-heading\"><button id=\"simAdvanced\" type=\"button\">Advanced settings</button></div>"+group([['followers',300,1],['newFollowers',300,.1],['days',MAX_SIM_DAYS,1]])+'<p class="help">Period: 1–180 game days. Daily new followers are independent of crusade recruits.</p><h3>Crusade frequency</h3>'+group([['runsPerPeriod',10,1],['runEveryDays',90,1]])+'<p class="help">Example: 1 crusade every 2 game days refreshes merchant offers on days 2, 4, 6… Set 0 to disable crusades. Purchase rules and prices are in Advanced settings.</p>'+
 "<h3>Simulation modes</h3><label class=\"sim-options\"><input data-cfg=\"autoSustain\" type=\"checkbox\" "+(cfg.autoSustain?'checked':'')+"> Ensure self-sufficiency</label><p class=\"help\">Allows adding structures and choosing higher tiers when needed. If disabled, only the specified initial quantities are rearranged.</p><label class=\"sim-options\"><input data-cfg=\"winterCycles\" type=\"checkbox\" "+(cfg.winterCycles?'checked':'')+"> Winter cycles</label><p class=\"help\">Includes weather calendar, fuel, furnaces, heaters and lightning rods.</p>"+
 ranchModeUI()+strategyModesUI()+"<details><summary>Initial inventory</summary><p class=\"help\">Quantities available on day one. Items without simulated mechanics remain in stock; no fictional production is generated. <a href=\"https://teemo.dev/game-design/cult-of-the-lamb/wiki/items/\" target=\"_blank\" rel=\"noopener\">Item reference</a>.</p>"+inventoryGroups.map(([g,rs])=>'<details><summary>'+g+'</summary><div class="sim-grid">'+rs.map(r=>'<label>'+RES[r]+'<input type="number" min="0" max="1000000" step="any" data-stock="'+r+'" value="'+(cfg.stock[r]??0)+'"></label>').join('')+'</div></details>').join('')+'</details>'+
 "<details><summary>Initial structures</summary><p class=\"help\">Each quantity follows the map automatically unless edited. Edited quantities are tested without changing the map until a result is applied. Locked structures are preserved.</p><button id=\"simResetStructures\" type=\"button\">Use map quantities</button><div id=\"simStructureList\">"+structureInputs()+"</div><h4>Initial animals by species</h4><div class=\"quantity-list\">"+Object.entries(SPECIES).map(([id,[label,r]])=>quantityRow(label,RES[r]+(id==='cowish'?' + leite':''),'animal',id,cfg.animals[id]||0,60,animalIcons[id])).join('')+"</div><label class=\"sim-field\">Preferred housing<select data-cfg=\"bedMode\"><option value=\"shared\" "+(cfg.bedMode==='shared'?'selected':'')+">Shared + individual</option><option value=\"single\" "+(cfg.bedMode==='single'?'selected':'')+'>Individual</option></select></label></details>'+
 '<p id="simMainFeedback" role="status" aria-live="polite"></p>';
 hydrateQuantityArt();box.onclick=e=>{const b=e.target.closest('[data-qty-step]');if(!b)return;const input=b.parentElement.querySelector('input');input.value=Math.max(0,Math.min(Number(input.max),Math.floor(Number(input.value)||0)+Number(b.dataset.qtyStep)));input.dispatchEvent(new Event('change',{bubbles:true}));};
 box.onchange=e=>{let t=e.target;try{if(t.dataset.structure){if(!t.checkValidity())throw Error("Invalid quantity.");cfg.structureOverrides[t.dataset.structure]=Math.floor(num(t.value));}else cfg=readFields(box,structuredClone(cfg));if(!persist())throw Error("Could not save to browser.");feedback("Parameters saved. Click Simulate to calculate.")}catch(e){feedback(e.message,false)}};
 $s('simResetStructures').onclick=()=>{cfg.structureOverrides={};$s('simStructureList').innerHTML=structureInputs();hydrateQuantityArt();persist();feedback("Structures synced with map.")};
 $s('simAdvanced').onclick=openSettings;$s('simMainRun').onclick=()=>{try{cfg=readFields(box,structuredClone(cfg));if(!persist())throw Error("Save failed.");execute(true)}catch(e){$s('simMainFold').open=true;feedback(e.message,false);$s('simStatus').textContent=e.message;$s('simMainFold').scrollIntoView({block:'start',behavior:'smooth'})}};

}
function network(os){
 const occupied=new Set(os.filter(o=>!passable(o)).flatMap(cells)), walk=new Set([...new Set([...Object.keys(state.tiles),...Object.keys(state.fixed)])].filter(k=>{let [x,y]=parse(k);return (active(x,y)||state.fixed[k]?.startsWith("Fixed plaza")||state.phase===3&&state.fixed[k]?.startsWith("Fixed bridge"))&&!occupied.has(k)}));
 const aroundCache=new Map();const around=o=>{if(aroundCache.has(o.id))return aroundCache.get(o.id);const result=computeAround(o);aroundCache.set(o.id,result);return result};const computeAround=o=>{if(passable(o))return cells(o).filter(k=>walk.has(k));let a=[];for(let x=o.x;x<o.x+o.w;x++)a.push(key(x,o.y-1),key(x,o.y+o.h));for(let y=o.y;y<o.y+o.h;y++)a.push(key(o.x-1,y),key(o.x+o.w,y));return a.filter(k=>walk.has(k));};
 // Dense distance tables retain the same BFS distances and neighbor order, with much less memory.
 const points=[...walk],index=new Map(points.map((k,i)=>[k,i])),adj=new Int32Array(points.length*4);adj.fill(-1);
 for(let i=0;i<points.length;i++){const [x,y]=parse(points[i]);[key(x+1,y),key(x-1,y),key(x,y+1),key(x,y-1)].forEach((k,j)=>{adj[i*4+j]=index.get(k)??-1})}
 const cache=new Map();
 function bfs(o){
  if(cache.has(o.id))return cache.get(o.id);
  const dist=new Int16Array(points.length);dist.fill(-1);const q=new Int32Array(points.length);let tail=0;
  for(const k of around(o)){const i=index.get(k);if(i!==undefined&&dist[i]<0){dist[i]=0;q[tail++]=i}}
  for(let i=0;i<tail;i++){const at=q[i],n=dist[at]+1;for(let j=0;j<4;j++){const p=adj[at*4+j];if(p>=0&&dist[p]<0){dist[p]=n;q[tail++]=p}}}
  const arrival=new Int32Array(points.length);arrival.fill(-1);
  for(let i=0;i<tail;i++){const at=q[i];if(dist[at]===0)arrival[at]=at;else for(let j=0;j<4;j++){const p=adj[at*4+j];if(p>=0&&dist[p]===dist[at]-1){arrival[at]=arrival[p];break}}}
  const map={dist,arrival,get(k){const i=index.get(k);return i===undefined||dist[i]<0?undefined:dist[i]}};
  cache.set(o.id,map);return map;
 }
 function near(o,targets){if(!targets.length)return {d:0,missing:true};let map=bfs(o),best=Infinity,target=null;for(let t of targets)if(t.id!==o.id)for(let k of around(t)){let d=map.get(k);if(d!==undefined&&d+(passable(o)&&passable(t)?0:1)<best){best=d+(passable(o)&&passable(t)?0:1);target=t}}return {d:best,target,missing:false}}
 // Reverse BFS: exact logical cell of arrival, retained between actions.
 function leg(from,to){if(!from||!to)return {d:Infinity,end:null};const i=index.get(from);if(i===undefined)return {d:Infinity,end:null};const map=bfs(to),d=map.dist[i];return d<0?{d:Infinity,end:null}:{d,end:points[map.arrival[i]]}}
 return {near,around,walk,leg,release:()=>{cache.clear();aroundCache.clear()}};
}
function covered(o,set){return !!set&&cells(o).every(k=>set.has(k))}
 // Exact geometric test for already validated target footprints. No temporary range sets.
 function coverageHits(o,e,targets){
  const area=terrainArea(o.x,o.y);if(area===null)return 0;
  const x=o.x-Math.floor((e.w-o.w)/2),y=o.y-Math.floor((e.h-o.h)/2),right=x+e.w,bottom=y+e.h;
  let count=0;for(const p of targets){if(p.x<x||p.y<y||p.x+p.w>right||p.y+p.h>bottom||terrainArea(p.x,p.y)!==area)continue;
   let valid=true;for(let a=p.x;a<p.x+p.w&&valid;a++)for(let b=p.y;b<p.y+p.h;b++)if(!active(a,b)||terrainArea(a,b)!==area){valid=false;break}if(valid)count++;
  }return count;
 }
function weatherCalendar(D){
 let randState=(Math.round(num(cfg.weatherSeed))>>>0)||1;
 const rand=()=>{randState=(Math.imul(1664525,randState)+1013904223)>>>0;return randState/4294967296};
 const lo=Math.max(1,Math.round(Math.min(num(cfg.winterMin,5),num(cfg.winterMax,5)))),hi=Math.max(lo,Math.round(Math.max(num(cfg.winterMin,5),num(cfg.winterMax,5))));
 const duration=()=>season()==='fixed'?lo:lo+Math.floor(rand()*(hi-lo+1));
 let cold=!!cfg.winter,remaining=cold?duration():0,elapsed=0,days=[];
 for(let d=0;d<D;d++){
  if(season()==='warm'){days.push(false);continue}
  if(season()==='cold'){days.push(true);continue}
  if(!cold&&elapsed>=Math.max(1,Math.round(cfg.warmDays))&&(season()==='fixed'||rand()<Math.max(0,Math.min(100,cfg.winterChance))/100)){cold=true;remaining=duration();elapsed=0}
  days.push(cold);if(cold){remaining--;if(remaining<=0){cold=false;elapsed=0}}else elapsed++;
 }
 return days;
}
const PROF={wood:"Lumberjack",stone:"Miner",rot:"Rotburn miner",crop:"Farmer",fert:"Composting",meal:"Cook"};
function synth(followers=cfg.followers,shared=null){
 followers=Math.max(0,Math.min(300,Math.round(num(followers))));
 const listCache=new Map();const os=shared?.os||uniqueObjects(objs()), net=shared?.net||network(os), base=shared?.base||coverageFor(os), get=ids=>{const k=ids.join('|');if(!listCache.has(k))listCache.set(k,os.filter(o=>is(o,ids)));return listCache.get(k)}, D=shared?.calendar?.length||simDays(), pop=followers, workH=Math.max(0,24-cfg.sleep-cfg.mealsTime-cfg.personal-cfg.other), workMin=workH*60;
 const calendar=shared?.calendar||weatherCalendar(D),winterDays=calendar.filter(Boolean).length,chosen=new Set(priorities());
 const beds=get(['sleep','bed','grand','shelter']), farms=get(['farm2']), plots=get(['plot']), silos=get(['seed']), fSilos=get(['fert']), seedStores=get(['seedstore']), fertStores=get(['fertstore']), heat=get(['furnace','furnace2','furnace3']), ranches=get(['ranch','ranch2']), speakers=get(['speaker']), jan=get(['janitor','janitor2']), toilets=get(['toilet','toilet2']), corpse=get(['morgue','morgue2','crypt','crypt2','crypt3','body','grave','burial']), carp=get(['carpentry']), kitchens=get(['kitchen','kitchen2']);
 const rows=[], warnings=[], jobs=[], stock={},gross={},consume={},external={},unmet={}, coverage={farm:0,birds:0,growth:0,heat:0,lightning:0,wolf:0,accessible:0};
 for(let r in RES){stock[r]=num((shared?.stock||cfg.stock)[r]);gross[r]=0;consume[r]=0;external[r]=0;unmet[r]=0}
 Object.assign(stock,seedInventory(shared?.stock||cfg.stock));stock.seed=SEED_KEYS.reduce((n,r)=>n+stock[r],0);
 stock.pumpkin+=stock.crop;stock.crop=CROP_KEYS.reduce((n,r)=>n+stock[r],0);
 const mealReport=Object.fromEntries(MEALS.map(m=>[m[0],0]));let foodIllness=0,foodFaith=0,foodPoop=0,extraPoop=0,mealEnergy=stock.meal*cfg.externalMealSatiety,producedEnergy=0;
 const push=(o,out,rate,input={},extra={})=>{let targets=extra.targets||[],bed=net.near(o,beds),dep=net.near(o,targets),access=net.around(o).length>0,dist=(bed.missing?0:bed.d)+(dep.missing?0:dep.d),travel=2*dist*(extra.plots?1:cfg.trips)/moveCalibration().gameSpeed,factor=access&&Number.isFinite(travel)&&workMin?Math.max(0,1-travel/workMin):0;
 jobs.push({o,out,rate,input,travel,factor,dist,bed,dep,extra,hot:covered(o,base.heat)||covered(o,base.furnaceThaw),speaker:covered(o,base.speakers),actual:0,alloc:0});};
 const assigned=new Map(farms.map(f=>[f,[]])), e=effectSize('farm'), farmRanges=new Map(farms.map(f=>[f,new Set(e?range(f,e.w,e.h).map(([x,y])=>key(x,y)):[])]));
 const plotFlags=new Map();
 for(let p of plots){const k=key(p.x,p.y);let f=null,best=Infinity;for(const station of farms){if(!farmRanges.get(station).has(k))continue;const d=man(p,station);if(d<best){best=d;f=station}}if(f){coverage.farm++;assigned.get(f).push(p)}const birds=covered(p,base.birds)||covered(p,base.birdsTrap),growth=covered(p,base.growth);plotFlags.set(p.id,{birds,growth});if(birds)coverage.birds++;if(growth)coverage.growth++}
 for(let [f,ps] of assigned){if(!ps.length)continue;let output=ps.reduce((acc,p)=>acc+nominalCrop()*(covered(p,base.growth)?1+cfg.totemBonus/100:1)*(covered(p,base.birds)||covered(p,base.birdsTrap)?1:1-cfg.birdLoss/100),0);push(f,'crop',output,{},{plots:ps,by:{seed:0}})}

 const snowSlots=calendar.some(Boolean)&&(stock.seed_snowFruit>0||num((shared?.supply||cfg.supply).seed_snowFruit)>0||cfg.marketEnabled&&cfg.marketBuy&&num(cfg.marketBuy_snowFruit)>0)?Math.min(plots.length,Math.max(Math.ceil(plots.length*(calendar.every(Boolean)?1:.25)),Math.ceil(stock.seed_snowFruit))):0;
 let grassGrowing=0,brewGrowing=0;const plantStates=new Map(plots.map((p,i)=>[p.id,{progress:0,planted:false,fertilized:false,fertilizer:null,watered:-1,snowSlot:i<snowSlots,kind:null}]));
 const farmReport={planted:0,grassPlanted:0,grassHarvests:0,grassYield:0,harvests:0,fertilized:0,fertilizedHarvests:0,extraYield:0,rainbow:0,rotburn:0,watering:0,frozenDays:0,refills:0,automaticRefills:0,routeTiles:{plant:0,fertilize:0,water:0,harvest:0,refill:0,commute:0},routeMinutes:{plant:0,fertilize:0,water:0,harvest:0,refill:0,commute:0}};
 const bins=new Map(),batch=Math.max(1,Math.min(15,Math.floor(cfg.siloBatch))),compostSources=get(['compost']);
 for(let o of os){const id=o.type,R=cfg.rates[id]??RATES[id];if(['lumber','lumber2','mine','mine2','rotmine','rotmine2'].includes(id)){let out=id.startsWith('lumber')?'wood':id.startsWith('mine')?'stone':'rot',cap=id.endsWith('2')?100:50,cost=out==='wood'?{wood:cfg.repairWood}:out==='stone'?{stone:cfg.repairStone}:{stone:cfg.repairRot};push(o,out,R,{}, {cap,cost,targets:out==='rot'?heat:[],extraction:true})}
 else if(['refine','refine2'].includes(id)){
 let options=new Set([...chosen].filter(r=>REC[r]));if(winterDays&&heat.length)options.add('rot');if(speakers.length)options.add('gold');if(options.has('gold'))options.add('coin');
 for(let out of options){let inputs=REC[out],target=get(Object.keys(inputs).flatMap(r=>family[r]||[]));push(o,out,R*(out==='gold'?2:out==='coin'?5:1),out==='coin'?{nugget:7/5}:inputs,{targets:target,queue:id==='refine2'?10:5,refine:true})}
 }
 else if(['kitchen','kitchen2'].includes(id)){
  const rate=workMin/(Math.max(.5,cfg.cookSeconds)*1440/(moveCalibration().day*60))*(id==='kitchen2'?1+cfg.kitchen2Bonus/100:1);
  // Preserve ingredients for efficient single-ingredient meals; use mixed meals and grass as fallback.
  const rank=m=>m[6]==='risky'?100:m[6]==='special'?80:m[0]==='Spoiled Milk Curd'?60:m[0]==='Grassy Gruel'?50:(Object.keys(m[1]).length>1?30:0)+Object.values(m[1]).reduce((a,b)=>a+b,0)*60/satiety(m)+m[2]*10;
  const ordered=MEALS.filter(recipeEnabled).sort((a,b)=>rank(a)-rank(b));
  for(let m of ordered)push(o,'meal',rate,m[1],{targets:[...farms,...ranches],queue:30,recipe:m});
 }
 else if(id==='compost')push(o,'fert',cfg.compostBatch/Math.max(.01,cfg.compostCycle),{grass:cfg.compostGrass/Math.max(1,cfg.compostBatch)},{targets:fSilos,passive:true});

 }

 for(let j of [...new Map(jobs.map(j=>[j.o.id,j])).values()]){if(j.hot)coverage.heat++;if(covered(j.o,base.lightning))coverage.lightning++;if(j.factor>0)coverage.accessible++}
 coverage.wolf=ranches.filter(o=>covered(o,base.wolftrap)).length;
 if(!beds.length)warnings.push("No shelters in the layout: travel from beds not counted.");
 else if(beds.reduce((a,o)=>a+(o.type==='shelter'?3:1),0)<followers)warnings.push("Apparently insufficient sleeping capacity (shared shelters modeled with 3 slots).");
 if(cfg.ill>0&&!get(['medic','heal','heal2']).length)warnings.push("Sick followers without a medical station or healing bay. No automatic recovery simulated.");
 if(!toilets.length)warnings.push("No outhouse: waste still requires cleaning; illness risk is not quantified.");
 if(!jan.length)warnings.push("No janitor station: cleaning time reserved, but automatic execution is not guaranteed.");
 if(!corpse.length&&cfg.death>0)warnings.push("No body destination: collection time reserved, but storage/burial must be resolved.");
 if(!carp.length&&jobs.some(j=>j.extra.extraction))warnings.push("No carpenter: repairs reserved as manual labor; mining may stop without your intervention.");
 if(jobs.filter(j=>j.extra.cap||j.out==='meal'||j.out==='fert').length>1&&!get(['work']).length)warnings.push("No work tent: resupply and transport may require manual intervention. Routes are calculated but connections are not set automatically.");
 if(plots.length&&!farms.length)warnings.push("No Farming Station II: plots do not produce automatic harvests in this model. Station I and manual harvesting are excluded.");
 if(coverage.farm<plots.length)warnings.push((plots.length-coverage.farm)+" plot(s) outside Station II coverage.");
 if(plots.length&&!silos.length)warnings.push("No seed silo: automatic planting unavailable; warehouse only distributes to silos.");
 if(ranches.length>get(['ranch2']).length)warnings.push("Ranch I requires manual care; only Ranch II counts toward automatic production.");
 if(ranches.length&&coverage.wolf<ranches.length)warnings.push("Ranch(es) without full geometric trap coverage; attack risk not quantified. Check closed fences and space.");
 if(ranches.length&&!get(['trough']).length)warnings.push("No feeder: automatic ranch output is zero.");
 if(winterDays&&!heat.length)warnings.push("Winter without a furnace: heater protection inactive; freezing and death risk not estimated.");
 if(!kitchens.length&&cfg.hungerPerDay>0)warnings.push("No kitchen: meals must come from stock or manual inputs.");
 const ranchPaths=ranches.filter(r=>r.type==='ranch2').map(r=>{let b=net.near(r,beds),f=net.near(r,get(['trough']));return net.around(r).length&&!f.missing&&Number.isFinite(b.d+f.d)?2*(b.d+f.d)/moveCalibration().gameSpeed:Infinity});
 const reachableRanchPaths=ranchPaths.filter(Number.isFinite);
 const capacityR=ranchCapacity(os);if(capacityR.invalid)warnings.push(capacityR.invalid+" ranch(es) without a closed pen connected to both sides of the building or without 8 free spaces; zero capacity.");if(capacityR.manual)warnings.push(capacityR.manual+" valid pen(s) without Ranch II or internal feeder: automatic production not counted.");
 const livestock=[];let free=capacityR.capacity;
 const animalReport={mode:cfg.ranchMode,endMode:cfg.animalEndMode,purchased:0,woolSpent:0,peak:0,slaughtered:0,ascended:0,ascensionMeat:0,ascensionProducts:0,uncollected:0,requested:ranchTarget(),targetLimit:Math.min(capacityR.capacity,ranchLimit()),capacity:capacityR.capacity,initial:0,final:0,deaths:0,feed:0,feedMissing:0,carcass:0,products:Object.fromEntries(Object.keys(SPECIES).map(id=>[id,0])),bySpecies:Object.fromEntries(Object.keys(SPECIES).map(id=>[id,{initial:0,final:0,days:0,adultDays:0,feed:0,feedMissing:0,care:0,travel:0,deaths:0,starved:0,purchased:0,bred:0,woolSpent:0,slaughtered:0,ascended:0,ascensionMeat:0,ascensionProducts:0,uncollected:0,main:0,milk:0,meat:0,foodSeeds:0,otherSeeds:0,harvests:0,milkCollections:0}]))};
 const newAnimal=(id,age,initial=true)=>{const p=animalProfile(id);return {id,age,alive:true,level:initial?p.loyalty:1,progress:age<0?Math.max(0,p.cycle-1):age===0?Math.max(0,p.cycle-1):age%p.cycle,milkProgress:age<=0?Math.max(0,(p.milkCycle||1)-1):age%(p.milkCycle||1),hungerDebt:0}};
 for(let id of Object.keys(SPECIES)){const p=animalProfile(id),n=Math.min(free,Math.max(0,Math.min(60,Math.floor(cfg.animals[id]||0))));for(let i=0;i<n;i++)livestock.push(newAnimal(id,Math.floor(i*p.life/Math.max(1,n))));free-=n;animalReport.bySpecies[id].initial=n;}
 animalReport.initial=livestock.length;animalReport.peak=livestock.length;
 if(animalReport.initial<animalReport.requested)warnings.push("Insufficient Ranch II capacity with closed pen and feeder: "+animalReport.initial+'/'+animalReport.requested+" animals in scenario.");
 if(jan.some(o=>o.type==='janitor')&&!jan.some(o=>o.type==='janitor2'))warnings.push("Janitor Station I does not empty outhouses automatically; keep manual collection.");
 if(!shared&&os.length<objs().length)warnings.push("Duplicate unique buildings in previous layout; only the first is counted. Remove duplicates on the map.");
 let foodDemand=0,foodServed=0,population=pop;
 const demographic={sinMode:cfg.sinMode,births:0,matured:0,recruited:0,deaths:0,attempts:0,eggs:0,failed:0,rejuvenated:0,sinDrum:0,sinBar:0,drinks:0,sinConfession:0,sinBirth:0,sinMating:0,sinRanch:0,careMissing:0,childDays:0,playerMinutes:0,finalAdults:0,finalElders:0,finalChildren:0};
 let adultQueue=[],elderQueue=[],children=[],eggs=[],immortal=0,eggCarry=0,goldenCarry=0;
 const crusades={completed:0,helobOffers:0,baraqOffers:0,followersBought:0,followersRescued:0,coinsSpent:0,animalsBought:0,woolSpent:0,days:[]};
 let helobOffer=false,baraqOffers=[],pendingFollowers=0,offerIndex=0;
 const requestedSpecies=ranchSpecies();
 const limit=animalReport.targetLimit,initialFor=id=>Math.max(0,Math.floor(num(cfg.animals[id])));
 const liveFor=id=>livestock.reduce((n,a)=>n+Number(a.alive&&a.id===id),0),liveCount=()=>livestock.reduce((n,a)=>n+Number(a.alive),0);
 const needed=()=>requestedSpecies.reduce((n,id)=>n+Math.max(0,initialFor(id)-liveFor(id)),0);
 const wolfSafe=!ranchExpands()||!capacityR.capacity||protectionReport(os).filter(r=>r.id==='wolf').every(r=>r.covered===r.total);
 let goodGrowthDays=0,carcasses=[];
 // Marginal daily yield / care cost, declining as a species becomes common.
 // Wool is privileged until it can fund renewal. Then diversify by resource gaps.
 function growthValue(id){const p=animalProfile(id),r=SPECIES[id][1],count=liveFor(id),wool=r==='wool',value=(wool&&stock.wool<2*num(cfg['baraqPrice_'+id])?3:1)*(r==='rot'&&winterDays?2:1)*(id==='cowish'?1.5:1)*(id==='snailish'?1.4:1);
  return (value*(p.yield/Math.max(1,p.cycle)+(id==='cowish'?p.milkYield/Math.max(1,p.milkCycle):0)))/(1+count)/(1+p.feed*.25+p.care/60);
 }
 const edibleReserve=()=>Math.max(0,stock.grass-num(cfg.grassReserve))+COMMON.reduce((n,r)=>n+stock[r],0);
 const canGrow=(id)=>ranchExpands()&&wolfSafe&&goodGrowthDays>=Math.max(0,Math.floor(num(cfg.ranchGrowthDays)))&&liveCount()+needed()<limit&&edibleReserve()>=Math.max(0,num(cfg.ranchFeedReserve))*(livestock.reduce((n,a)=>n+(a.alive?animalProfile(a.id).feed:0),0)+animalProfile(id).feed);
 // Deterministic availability, shared by all candidate layouts for fair comparison.
 const stockRandom=(day,slot)=>{let n=Math.imul(day+1,0x9e3779b1)^Math.imul(slot+1,0x85ebca6b)^Math.floor(cfg.weatherSeed);n=Math.imul(n^(n>>>16),0x7feb352d);return ((n^(n>>>15))>>>0)/4294967296};
 const cohortSum=q=>q.reduce((n,a)=>n+a.n,0);
 const countAdults=()=>cohortSum(adultQueue)+immortal;
 const addAdult=(n,day,born=false,allowImmortal=false)=>{const im=allowImmortal?n*Math.min(100,cfg.immortalShare)/100:0;immortal+=im;if(n>im)adultQueue.push({n:n-im,due:day+Math.max(1,born?cfg.childAdultDays:cfg.adultDays)})};
 const initialChild=Math.min(pop,pop*cfg.initialChildShare/100),initialElder=Math.min(pop-initialChild,pop*cfg.initialElderShare/100),initialAdult=pop-initialChild-initialElder;
 immortal=initialAdult*Math.min(100,cfg.immortalShare)/100;
 const distribute=(q,n,duration,spread=100)=>{let slots=Math.max(1,Math.ceil(duration*spread/100));for(let i=0;i<slots;i++)if(n>0)q.push({n:n/slots,due:Math.max(1,duration-i)})};
 distribute(adultQueue,initialAdult-immortal,cfg.adultDays,cfg.initialAgeSpread);distribute(elderQueue,initialElder,cfg.elderDays);distribute(children,initialChild,cfg.childDays);
 const mating=get(['mating']),hatcheries=get(['hatch','hatch2']).filter(o=>net.around(o).length),nurseries=get(['nursery']),drums=get(['drum']).filter(o=>net.around(o).length),confessions=get(['confess']).filter(o=>net.around(o).length),hutches=get(['hutch']).filter(o=>net.around(o).length),bars=get(['drink','drink2']).filter(o=>net.around(o).length);

 let hours=0,labor=0,service=0,travelTotal=0,repairTime=0,deathTotal=0,fuelDays=0,hunger=0,cleanTotal=0,bodyTotal=0,maintenance=0,worship=0,shrineHeld=0;
 const professions={},queueUse=new Map(),daily=[],seasonGross={cold:Object.fromEntries(Object.keys(RES).map(r=>[r,0])),warm:Object.fromEntries(Object.keys(RES).map(r=>[r,0]))};
 const credit=(name,m)=>{professions[name]=(professions[name]||0)+m};
 const aggregate=r=>CROP_KEYS.includes(r)?'crop':SEED_KEYS.includes(r)?'seed':null;
 const availableStock=(r,plant=false)=>r==='grass'&&!plant&&cfg.grassShare>0&&plots.length&&farms.length&&silos.length?Math.max(0,stock.grass-cfg.grassReserve):stock[r];
 function getStock(r,n,plant=false){
  if(r==='crop'||r==='seed'){let paid=0;for(let k of (r==='crop'?['berry','beet','pumpkin','cauliflower','chilli','snowFruit']:SEED_KEYS))paid+=getStock(k,Math.max(0,n-paid));return paid}
  let v=Math.min(availableStock(r,plant),Math.max(0,n));stock[r]-=v;consume[r]+=v;let a=aggregate(r);if(a){stock[a]-=v;consume[a]+=v}return v;
 }
 function make(r,n){
  if(r==='seed'){for(let k of COMMON)make(seedKey(k),n/COMMON.length);return}
  if(r==='crop'){make('pumpkin',n);return}
  stock[r]+=n;gross[r]+=n;let a=aggregate(r);if(a){stock[a]+=n;gross[a]+=n}
 }
 function incoming(r,n){
  if(r==='seed'){for(let k of COMMON)incoming(seedKey(k),n/COMMON.length);return}
  if(r==='crop'){incoming('pumpkin',n);return}
  if(r==='meal')mealEnergy+=n*cfg.externalMealSatiety;
  stock[r]+=n;external[r]+=n;let a=aggregate(r);if(a){stock[a]+=n;external[a]+=n}
 }
 const market={enabled:!!cfg.marketEnabled,visits:0,income:0,expense:0,sold:{},bought:{},in:{},out:{},days:[],prices:{}};
 const marketPressure={},marketBuyPrice=r=>Math.round(num(cfg[marketPriceKey('Buy',r)])*(cfg.marketPostgame?2:1));
 const transfer=(r,n,receive)=>{if(n<=0)return;const table=receive?market.in:market.out;const a=aggregate(r);stock[r]+=receive?n:-n;table[r]=(table[r]||0)+n;if(a){stock[a]+=receive?n:-n;table[a]=(table[a]||0)+n}};
 // Purchase with current coins, selling only above conservative demand reserves.
 // Prices decay in steps; all transfers are separate from production and external inflows.
 function trade(day,cold,remainingDays){
  if(!cfg.marketEnabled||!cfg.marketBuy||!farms.length||!silos.length||!plots.length||day%Math.max(1,Math.round(cfg.marketInterval))||remainingDays<=0)return;
  const normal=plots.length-snowSlots, grassTarget=Math.ceil(normal*cfg.grassShare/100);
  const states=[...plantStates.values()],empty=states.filter(a=>!a.snowSlot&&!a.planted).length;
  const warmAhead=calendar.slice(day,day+Math.max(1,Math.round(cfg.marketInterval))+1).some(v=>!v);
  const normalTarget=warmAhead?Math.min(Math.max(0,normal-grassTarget),Math.max(0,empty-grassTarget)+Math.ceil(normal*num(cfg.marketSeedBuffer)/100)):0;
  const choices=['pumpkin','cauliflower','berry','beet','chilli'].filter(r=>marketBuyPrice(r)>0&& (r==='chilli'?state.phase===3:true));
  const energy={pumpkin:60/4,cauliflower:75/4,berry:60/6,beet:60/6,chilli:75/5,snowFruit:100};
  choices.sort((a,b)=>marketBuyPrice(a)/energy[a]-marketBuyPrice(b)/energy[b]);
  let targets=[];if(choices.length)targets.push([choices[0],Math.max(0,normalTarget-CROP_KEYS.filter(r=>r!=='snowFruit').reduce((n,r)=>n+Math.floor(stock[seedKey(r)]),0))]);
  if(cold&&snowSlots&&marketBuyPrice('snowFruit')>0)targets.push(['snowFruit',Math.max(0,states.filter(a=>a.snowSlot&&!a.planted).length-Math.floor(stock.seed_snowFruit))]);
  const limit=Math.floor(num(cfg.marketBuyLimit)),salesLimit=Math.floor(num(cfg.marketSellLimit));let bought=0,sold=0,earned=0,spent=0;
  const price=r=>Math.max(1,Math.floor(num(cfg[marketPriceKey('Sale',r)]))-Math.floor(Math.max(0,(marketPressure[r]||0)-num(cfg.marketRecovery)*day*Math.max(1,num(cfg.marketDiscountUnits)))/Math.max(1,num(cfg.marketDiscountUnits))));
  const reserve=r=>{const base=num(cfg[marketPriceKey('Reserve',r)]),consumed=consume[r]/Math.max(1,day),maintenance=jobs.reduce((n,j)=>n+(j.extra.cap?(j.extra.cost?.[r]||0)*j.rate/j.extra.cap:0),0);return Math.max(base,(consumed+maintenance)*num(cfg.marketReserveDays),r==='gold'?speakers.length/3*num(cfg.marketReserveDays):0,r==='wool'&&cfg.baraqBuy&&!cfg.replaceAnimals&&requestedSpecies.length&&(runCount()>0||cfg.baraqDailyRestock)?Math.max(...requestedSpecies.map(id=>num(cfg['baraqPrice_'+id])))*Math.min(ranchExpands()?ranchLimit():ranchTarget(),Math.floor(num(cfg.baraqSlots))):0)};
  const coins=()=>Math.max(0,Math.floor(stock.coin-num(cfg.marketCoins)));
  for(const [r,target] of targets){
   const unit=marketBuyPrice(r),qty=Math.min(Math.floor(target),limit-bought);if(qty<=0||unit<=0)continue;
   if(cfg.marketSell)while(coins()<qty*unit&&sold<salesLimit){
    const options=Object.keys(MARKET_SELL).filter(k=>num(cfg[marketPriceKey('Sale',k)])>0&&stock[k]-reserve(k)>=1-1e-9).sort((a,b)=>price(b)-price(a));
    if(!options.length)break;let k=options[0],v=price(k);transfer(k,1,false);transfer('coin',v,true);market.sold[k]=(market.sold[k]||0)+1;marketPressure[k]=Math.max(marketPressure[k]||0,num(cfg.marketRecovery)*day*Math.max(1,num(cfg.marketDiscountUnits)))+1;earned+=v;sold++;
   }
   const n=Math.min(qty,Math.floor(coins()/unit));if(n>0){transfer('coin',n*unit,false);transfer(seedKey(r),n,true);market.bought[seedKey(r)]=(market.bought[seedKey(r)]||0)+n;bought+=n;spent+=n*unit}
  }
  if(bought||sold){market.visits++;market.income+=earned;market.expense+=spent;market.days.push({day:day+1,bought,sold,earned,spent});}
  for(const k of Object.keys(MARKET_SELL))market.prices[k]=price(k);
 }
 const serviceDistance=(from,to)=>{let ds=from.map(o=>net.near(o,to)).filter(r=>!r.missing&&Number.isFinite(r.d));return ds.length?ds.reduce((a,r)=>a+r.d,0)/ds.length:0};
 const cleanRoute=serviceDistance(jan,toilets.length?toilets:beds),bodyRoute=serviceDistance(beds,corpse);
 for(let day=0;day<D;day++){
 const cold=calendar[day], untilCold=calendar.slice(day).findIndex(Boolean);let disappeared=0,births=0,matured=0,recruited=0,playerLeft=Math.max(0,cfg.playerCareMin);
 const manual=m=>{if(m>playerLeft+1e-9)return false;playerLeft-=m;demographic.playerMinutes+=m;return true};
 const before={...gross};
 const runs=runOnDay(day);crusades.completed+=runs;
 const event={day:day+1,runs,helob:0,rescued:0,animals:0,coins:0,wool:0};
 if(runs>0){helobOffer=true;crusades.helobOffers++}
 if(state.phase===3&&(runs>0||cfg.baraqDailyRestock)){
  baraqOffers=[];const limit=Math.min(3,Math.floor(num(cfg.baraqSlots)));
  for(let i=0;i<limit&&requestedSpecies.length;i++){
   if(stockRandom(day,i)*100>=num(cfg.baraqMatch))continue;
   const id=requestedSpecies[(offerIndex++)%requestedSpecies.length];baraqOffers.push(id);crusades.baraqOffers++;
  }
 }
 // Paid followers join the work force on the following day, never retrospectively.
 const arrivals=pendingFollowers;pendingFollowers=0;
 // Complete daily egg care before hatching; no free progress on missed care.
 for(const egg of eggs){if(egg.remaining>0){if(manual(cfg.eggCareMin))egg.remaining--;else demographic.careMissing+=cfg.eggCareMin}}
 let hatching=eggs.filter(e=>e.remaining<=0);eggs=eggs.filter(e=>e.remaining>0);
 for(const e of hatching){births+=e.n;children.push({n:e.n,due:day+cfg.childDays})}
 if(births&&cfg.bornSin>0){let n=births*cfg.bornSin;make('sin',n);demographic.sinBirth+=n}
 let matureRoom=Math.max(0,cfg.matureDaily);for(const c of children)if(c.due<=day&&matureRoom>0){let n=Math.min(c.n,matureRoom);c.n-=n;matureRoom-=n;matured+=n}
 children=children.filter(c=>c.n>1e-8);if(matured)addAdult(matured,day,true);
 if(cfg.deathMode==='aging'){
  let due=elderQueue.filter(e=>e.due<=day);disappeared=cohortSum(due);elderQueue=elderQueue.filter(e=>e.due>day);
  let room=Math.max(0,cfg.elderDailyCap);for(const a of adultQueue)if(a.due<=day&&room>0){let n=Math.min(room,a.n);a.n-=n;room-=n;elderQueue.push({n,due:day+cfg.elderDays})}adultQueue=adultQueue.filter(a=>a.n>1e-8);
 }else{
  let remaining=day===0?0:Math.max(0,cfg.death);
  for(const q of [elderQueue,adultQueue,children])for(const a of q){let n=Math.min(a.n,remaining);a.n-=n;remaining-=n;disappeared+=n}
  let n=Math.min(immortal,remaining);immortal-=n;disappeared+=n;
 }
 let childCount=cohortSum(children),elderly=cohortSum(elderQueue);
 if(day>0){recruited=Math.min(Math.max(0,300-countAdults()-elderly-childCount),cfg.newFollowers);addAdult(recruited,day,false,true)}
 const arrivalCount=Math.min(arrivals,Math.max(0,300-countAdults()-elderly-childCount));if(arrivalCount){addAdult(arrivalCount,day,false,true);recruited+=arrivalCount}
 const adults=countAdults(),p=adults+elderly+childCount;population=p;
 demographic.births+=births;demographic.matured+=matured;demographic.recruited+=recruited;demographic.deaths+=disappeared;demographic.childDays+=childCount;
 let workers=Math.max(0,adults-cfg.ill),h=workers*workMin;hours+=h;deathTotal+=disappeared;
let avail=h,used=new Map(),dailyProf={};if(cfg.refill)queueUse.clear();
 function assign(name,m){m=Math.min(Math.max(0,m),avail);avail-=m;credit(name,m);dailyProf[name]=(dailyProf[name]||0)+m;return m}
 let dailyPoop=(adults+elderly)*cfg.poop+childCount*cfg.childWaste+extraPoop;extraPoop=0;let clean=dailyPoop*(cfg.cleanMin+2*cleanRoute/moveCalibration().gameSpeed),body=disappeared*(cfg.bodyMin+2*bodyRoute/moveCalibration().gameSpeed),repair=jobs.filter(j=>j.extra.extraction&&(chosen.has(j.out)||j.out==='rot'&&winterDays||jobs.some(q=>chosen.has(q.out)&&q.input[j.out]))).reduce((a,j)=>a+j.rate/j.extra.cap*cfg.repairMin,0);
 cleanTotal+=clean;bodyTotal+=body;repairTime+=repair;let cleaned=assign("Janitor",clean);service+=cleaned+assign("Body collection",body)+assign("Carpenter",repair);if(clean>0)make('fert',dailyPoop*cleaned/clean*cfg.fertPerClean);if(get(['medic','heal','heal2']).length)service+=assign("Medic",Math.min(p,cfg.ill)*cfg.medicalMin);if(get(['work']).length)service+=assign("Transporter",get(['work']).length*cfg.haulMin);
 for(let r in RES){let v=num((shared?.supply||cfg.supply)[r]);incoming(r,v)}
 // Daily care is manual even with a nursery; nursery reduces walking/handling.
 const childCare=childCount*cfg.childCareMin*(nurseries.length?.75:1);let paidCare=Math.min(playerLeft,childCare);manual(paidCare);demographic.careMissing+=childCare-paidCare;
 // Rotating adults are assumed for Sin collection; no repeated damnation or risky rituals.
 const reachable=(list)=>list.length>0&&workers>=1;
 // Reproduction reserve is a planning estimate, not a restriction on spending.
 const followerNeed=cfg.breeding&&cfg.deathMode==='aging'?p/Math.max(1,num(cfg.adultDays)+num(cfg.elderDays))/Math.max(.05,num(cfg.matingChance)/100):0;
 const ranchNeed=cfg.ranchBreeding?livestock.reduce((n,a)=>n+(a.alive?1/Math.max(1,animalProfile(a.id).life):0),0):0;
 const sinTarget=Math.max(num(cfg.sinReserveMin),Math.ceil((followerNeed+ranchNeed)*num(cfg.sinReserveDays)));
 const sinRoom=()=>cfg.sinMode==='reserve'?Math.max(0,sinTarget-stock.sin):Infinity;
 let drumDone=false,confessionDone=false;
 const drumDue=()=>reachable(drums)&&cfg.drumSin>0&&day%Math.max(1,Math.round(cfg.drumInterval))===0;
 function collectDrum(){if(drumDone||!drumDue()||sinRoom()<=1e-8||avail<cfg.drumMin||!manual(cfg.drumMin))return;drumDone=true;make('sin',cfg.drumSin);demographic.sinDrum+=cfg.drumSin;service+=assign("Drum Circle",cfg.drumMin)}
 function collectConfession(){const n=confessionRate();if(confessionDone||!reachable(confessions)||n<=0||sinRoom()<=1e-8||avail<cfg.confessionMin||!manual(cfg.confessionMin))return;confessionDone=true;make('sin',n);demographic.sinConfession+=n;service+=assign("Confession",cfg.confessionMin)}

 if(cfg.sinMode==='manual'||stock.sin<sinTarget){collectDrum();if(cfg.sinMode==='manual'||stock.sin<sinTarget)collectConfession()}
 // Optional rejuvenation consumes actual yolks (not eggs committed to hatching).
 if(cfg.eggRejuvenation&&kitchens.length&&stock.egg>=1&&stock.eggYolk<1&&elderly>=1){getStock('egg',1);make('eggYolk',1)}
 if(cfg.eggRejuvenation&&kitchens.length&&stock.eggYolk>=1&&elderly>=1&&manual(cfg.matingMin)){let n=1;for(const e of elderQueue){let take=Math.min(n,e.n);e.n-=take;n-=take;if(n<=0)break}getStock('eggYolk',1);addAdult(1,day);demographic.rejuvenated++;elderly-=1;workers+=1;avail+=workMin;hours+=workMin;}

 let needFuel=cold?heat.length*cfg.rotFuel:0, warm=!cold||heat.length&&stock.rot>=needFuel;
 if(cold&&heat.length){let paid=getStock('rot',needFuel);unmet.rot+=needFuel-paid;if(warm)fuelDays++}
 let speakerNeeded=speakers.length/3,speakerPaid=getStock('gold',speakerNeeded);let propaganda=speakerNeeded>0&&speakerPaid>=speakerNeeded;unmet.gold+=speakerNeeded-speakerPaid;
 const mealNeed=((adults+elderly)+childCount*cfg.childHungerShare/100)*cfg.hungerPerDay, nextCold=calendar.slice(day+1).findIndex(Boolean), fuelReserve=(cold||nextCold>=0)?heat.length*cfg.rotFuel*Math.min(3,Math.max(1,cfg.winterMin)):0;
 const capacity=j=>{let weather=cold&&!warm?1-cfg.protectedLoss/100:cold&&!j.hot?1-cfg.protectedLoss/100:1;
 if(j.extra.plots&&cold&&warm)weather=j.extra.plots.reduce((a,p)=>a+(covered(p,base.heat)||covered(p,base.furnaceThaw)||covered(p,base.thaw)?1:1-cfg.protectedLoss/100),0)/j.extra.plots.length;
 if(j.extra.plots&&!silos.length||j.extra.animals&&!get(['trough']).length)return 0;
 let rate=j.rate*j.factor*(1+cfg.bonus/100)*(j.speaker&&propaganda?1.2:1)*weather;
 if(j.extra.cap)rate/=1+j.rate/j.extra.cap*cfg.repairDays;return rate};
 function work(j,n){
  let {o,extra}=j;if(extra.plots||extra.passive)return;let rate=capacity(j);if(rate<=0||workMin<=0||avail<=0||n<=0)return;
  let room=Math.max(0,1-(used.get(o.id)||0)),amount=Math.min(n,rate*room,rate*avail/workMin);
  if(!cfg.refill&&extra.cap)amount=Math.min(amount,Math.max(0,extra.cap-j.actual));
  if(extra.queue&&!cfg.refill)amount=Math.min(amount,Math.max(0,extra.queue-(queueUse.get(o.id)||0))*(j.out==='coin'?5:1));
  let inputs={...j.input};if(extra.cap)for(let [r,v] of Object.entries(extra.cost))if(r!==j.out)inputs[r]=(inputs[r]||0)+v/extra.cap;
  for(let [r,v] of Object.entries(inputs))if(v>0){let required=amount*v;if(availableStock(r)<required&&j.out!=='meal')unmet[r]+=required-availableStock(r);amount=Math.min(amount,availableStock(r)/v)}
  if(amount<=0)return;for(let [r,v] of Object.entries(inputs))getStock(r,amount*v);make(j.out,amount);if(extra.cap&&extra.cost[j.out])getStock(j.out,amount*extra.cost[j.out]/extra.cap);for(let [r,v] of Object.entries(extra.by||{}))make(r,amount*v);
  if(extra.recipe){let m=extra.recipe,safeGrass=m[0]==='Grassy Gruel'&&cfg.grassEater;mealReport[m[0]]+=amount;const energy=amount*satiety(m);mealEnergy+=energy;producedEnergy+=energy;foodIllness+=amount*(safeGrass?0:m[2]);foodFaith+=amount*(safeGrass?0:m[3]);let waste=amount*m[4];extraPoop+=waste;foodPoop+=waste;}
  j.actual+=amount;let use=amount/rate;j.alloc+=use;used.set(o.id,(used.get(o.id)||0)+use);if(extra.queue)queueUse.set(o.id,(queueUse.get(o.id)||0)+amount/(j.out==='coin'?5:1));let m=assign(extra.refine?"Refiner":extra.animals?"Ranch":PROF[j.out]||"Production",use*workMin);labor+=m;travelTotal+=Math.min(m,Number.isFinite(j.travel)?j.travel*use:0);if(extra.cap)maintenance+=amount/extra.cap;
 }
 const produce=(r,target)=>{
  for(let j of jobs.filter(j=>j.out===r)){
   // Target for meals is hunger points, but work/ingredient/queue limits stay in physical portions.
   const needed=r==='meal'?Math.max(0,target-mealEnergy)/satiety(j.extra.recipe):Math.max(0,target-stock[r]);
   if(needed>1e-9)work(j,needed);
  }
 };
 // Cook after today's harvest; never count scarecrow captures.
 // Passive compost, batched with the documented duration and finite input supply.
 for(let j of jobs.filter(j=>j.extra.passive)){
  if(!net.around(j.o).length||!cfg.refill&&day>0)continue;
  const batch=Math.max(1,cfg.compostBatch), grass=Math.max(0,cfg.compostGrass), count=Math.max(0,Math.floor((day+1)/cfg.compostCycle+1e-8)-Math.floor(day/cfg.compostCycle+1e-8));
  const rounds=Math.min(cfg.refill?count:Math.min(1,count),grass>0?Math.floor(Math.max(0,availableStock('grass')-(recipeEnabled(MEALS.find(m=>m[0]==='Grassy Gruel'))?Math.max(0,mealNeed-mealEnergy)*5/satiety(MEALS.find(m=>m[0]==='Grassy Gruel')):0))/grass):count);
  if(rounds>0){getStock('grass',rounds*grass);make('fert',rounds*batch);j.actual+=rounds*batch}
 }
 const plannedFeed=livestock.reduce((n,a)=>n+(a.alive?animalProfile(a.id).feed:0),0);
 // Feed from stored ingredients before assigning cooking and farming.
 let morningFeed=getStock('grass',plannedFeed,true);for(const r of COMMON)morningFeed+=getStock(r,Math.max(0,plannedFeed-morningFeed));
 produce('meal',mealNeed);
 const mealRates=jobs.filter(j=>j.out==='meal').map(j=>capacity(j)*satiety(j.extra.recipe)).filter(v=>v>0);
 const foodLabor=mealRates.length?Math.min(avail,Math.max(0,mealNeed-mealEnergy)*workMin/Math.min(...mealRates)):0;
 trade(day,cold,D-day);
 // Four substeps per day preserve the growth lag and fractional totem acceleration.
 // Each station has a single worker budget; plot actions also consume global labor.
 if(plots.length&&cold&&plots.some(p=>{const a=plantStates.get(p.id);return !a.snowSlot&&a.fertilizer!=='fertRotburn'}))farmReport.frozenDays++;
 if(silos.length)for(let j of jobs.filter(j=>j.extra.plots&&net.around(j.o).length)){
  const weather=cold&&(!warm||!j.hot)?1-cfg.protectedLoss/100:1, speed=Math.max(.001, (1+cfg.bonus/100)*(j.speaker&&propaganda?1.2:1));
  const move=moveCalibration().gameSpeed,home=j.bed.target||j.o;
  let position=net.around(home)[0],spent=0,budget=Math.min(Math.max(0,avail-foodLabor),workMin*weather);
  if(!position)continue;
  const record=(name,d)=>{farmReport.routeTiles[name]+=d;farmReport.routeMinutes[name]+=d/move;travelTotal+=d/move};
  const action=(name,p,min,resource=null)=>{
   let legs=[],refill=null,end=position;
   const go=(target,tag=name)=>{let l=net.leg(end,target);legs.push({tag,d:l.d});end=l.end;return l.d};
   if(name==='plant'||name==='fertilize'){
    const seed=name==='plant',containers=seed?silos:fSilos,stores=seed?seedStores:fertStores;
    let best=null;
    for(const silo of containers){
     const empty=!(bins.get(silo.id)?.remaining>0),auto=empty&&stores.length>0&&!cfg.manualRestock;
     const sources=stores.length?stores:seed?[j.o]:resource==='fert'?[...compostSources,...jan,...toilets]:[];
     let chain=[],at=position,ref=null;
     if(empty&&!auto&&sources.length){
      let chosen=null;
      for(const src of sources){const a=net.leg(position,src),b=net.leg(a.end,silo);if(Number.isFinite(a.d+b.d)&&(!chosen||a.d+b.d<chosen.d))chosen={d:a.d+b.d,end:b.end}}
      if(!chosen)continue;
      chain.push({tag:'refill',d:chosen.d});at=chosen.end;ref={silo,auto:false,handling:cfg.restockMin};
     }else {
      const a=net.leg(at,silo);chain.push({tag:name,d:a.d});at=a.end;
      if(empty)ref={silo,auto:true,handling:0};
     }
     const b=net.leg(at,p);chain.push({tag:name,d:b.d});
     const cost=chain.reduce((sum,l)=>sum+l.d/move,0)+(ref?.handling||0)/speed;
     if(Number.isFinite(cost)&&(!best||cost<best.cost))best={cost,legs:chain,end:b.end,ref,silo};
    }
    if(!best)return false;
    legs=best.legs;end=best.end;refill=best.ref;
    const back=net.leg(end,home).d/move,time=min/speed+best.cost;
    if(time+back>budget+1e-9||time+back>avail+1e-9)return false;
    if(refill){bins.set(refill.silo.id,{remaining:batch});farmReport.refills++;if(refill.auto)farmReport.automaticRefills++}
    bins.get(best.silo.id).remaining--;
    budget-=time;spent+=time;labor+=assign("Farmer",time);legs.forEach(l=>record(l.tag,l.d));position=end;return true;
   }
   go(p);if(name==='harvest')go(j.o);
   const travel=legs.reduce((sum,l)=>sum+l.d/move,0),time=min/speed+travel,back=net.leg(end,home).d/move;
   if(!Number.isFinite(time+back)||time+back>budget+1e-9||time+back>avail+1e-9)return false;
   budget-=time;spent+=time;labor+=assign("Farmer",time);legs.forEach(l=>record(l.tag,l.d));position=end;return true;
  };
  for(let tick=0;tick<4;tick++){
   for(let plot of [...j.extra.plots.slice(day%j.extra.plots.length),...j.extra.plots.slice(0,day%j.extra.plots.length)]){
    let a=plantStates.get(plot.id);
    const canRotburn=cfg.winterFarm&&state.phase===3&&fSilos.length&&stock.fertRotburn>=1;
    const allowed=r=>r==='snowFruit'?cold:(!cold||a.fertilizer==='fertRotburn');
    // A normal crop freezes unless it already has Rotburn fertilizer.
    // Only an unfertilized plant may receive a different fertilizer now.
    if(a.planted&&!allowed(a.kind)&&!(a.kind!=='snowFruit'&&!a.fertilized&&canRotburn))continue;
    if(a.planted&&allowed(a.kind)&&a.progress+1e-9>=grassCycle(a.kind)&&action('harvest',plot,cfg.harvestMin)){
     let protection=plotFlags.get(plot.id).birds?1:Math.max(0,1-cfg.birdLoss/100);
     let rawYield=a.kind==='grass'?cfg.grassYield:cfg.cropYield,boostedYield=a.kind==='grass'?cfg.grassFertYield:cfg.fertYield;let yieldCount=(a.fertilized?boostedYield:rawYield)*protection;
     if(a.fertilized){farmReport.fertilizedHarvests++;farmReport.extraYield+=(boostedYield-rawYield)*protection}
     make(a.kind,yieldCount);if(a.kind==='grass'){farmReport.grassHarvests++;farmReport.grassYield+=yieldCount}else make(seedKey(a.kind),cfg.seedReturn*protection);j.actual+=yieldCount;farmReport.harvests++;if(a.kind==='grass')grassGrowing--;if(a.kind==='hops'||a.kind==='grapes')brewGrowing--;a.planted=false;a.progress=0;a.fertilized=false;a.fertilizer=null;a.watered=-1;
    }
    if(!a.planted){
     let choices=(a.snowSlot?['snowFruit']:['pumpkin','cauliflower','berry','chilli','beet']).filter(r=>(r==='snowFruit'?cold:!cold||canRotburn)&&stock[cropSeedItem(r)]>=1);

     const brewTarget=barEnabled()&&bars.length&&sinRoom()>0?Math.ceil((plots.length-snowSlots)*cfg.barCropShare/100):0;
     if(!a.snowSlot&&!cold&&brewGrowing<brewTarget){let brew=['hops','grapes'].filter(r=>stock[seedKey(r)]>=1).sort((a,b)=>stock[a]-stock[b]);if(brew.length)choices.unshift(brew[0])}

     const grassTarget=Math.ceil((plots.length-snowSlots)*cfg.grassShare/100);
     if(!a.snowSlot&&(!cold||canRotburn)&&stock.grass>=1+Math.max(0,plannedFeed*Math.max(0,Math.ceil(cfg.grassGrowthDays)-1)-COMMON.reduce((n,r)=>n+stock[r],0))&&cfg.grassShare>0&&(grassGrowing<grassTarget||!choices.length))choices.unshift('grass');
     if(choices.length&&action('plant',plot,cfg.plantMin,cropSeedItem(choices[0]))){let kind=choices[0];getStock(cropSeedItem(kind),1,true);a.kind=kind;a.planted=true;farmReport.planted++;if(kind==='grass'){farmReport.grassPlanted++;grassGrowing++}if(kind==='hops'||kind==='grapes')brewGrowing++;}
    }
    if(!a.planted||a.progress>=grassCycle(a.kind))continue;
    if(!a.fertilized&&fSilos.length){
     const winterSoon=untilCold>=0&&untilCold<=Math.ceil(grassCycle(a.kind));
     const fertilizer=a.kind!=='snowFruit'&&canRotburn&&(cold||winterSoon)?'fertRotburn':allowed(a.kind)&&stock.fertRainbow>=1?'fertRainbow':allowed(a.kind)&&stock.fert>=1?'fert':null;
     if(fertilizer&&action('fertilize',plot,cfg.fertilizeMin,fertilizer)){
      getStock(fertilizer,1);a.fertilized=true;a.fertilizer=fertilizer;farmReport.fertilized++;
      if(fertilizer==='fertRainbow'){a.progress=grassCycle(a.kind);farmReport.rainbow++}
      if(fertilizer==='fertRotburn')farmReport.rotburn++;
     }
    }
    if(!allowed(a.kind)||a.progress>=grassCycle(a.kind))continue;
    if(a.watered!==day&&action('water',plot,cfg.waterMin)){a.watered=day;farmReport.watering++}
    if(a.watered===day)a.progress+=.25*(plotFlags.get(plot.id).growth?1+cfg.totemBonus/100:1);
   }
  }
  if(spent>0){const back=net.leg(position,home).d;if(Number.isFinite(back)){const t=back/move;spent+=t;labor+=assign("Farmer",t);record('commute',back)}}
  j.alloc+=workMin?spent/workMin:0;used.set(j.o.id,workMin?spent/workMin:0);
 }
 // Essential food and fuel first. Refinery alternatives use the same physical station time.

 const living=livestock.filter(a=>a.alive),feedNeed=living.reduce((n,a)=>n+animalProfile(a.id).feed,0);
 let fed=morningFeed+getStock('grass',Math.max(0,feedNeed-morningFeed),true);for(const crop of COMMON)fed+=getStock(crop,Math.max(0,feedNeed-fed));
 animalReport.feed+=fed;animalReport.feedMissing+=feedNeed-fed;
 let ranchWorkers=Math.min(capacityR.ranches,reachableRanchPaths.length),ranchTravel=living.length?Math.min(avail,ranchWorkers*workMin,reachableRanchPaths.slice(0,ranchWorkers).reduce((a,b)=>a+b,0)):0;
 let travelPaid=assign("Rancher",ranchTravel);labor+=travelPaid;travelTotal+=travelPaid;
 const careNeed=living.reduce((n,a)=>n+animalProfile(a.id).care,0),care=Math.min(avail,Math.max(0,ranchWorkers*workMin-travelPaid),careNeed),cared=assign("Rancher",care);labor+=cared;
 const feedFactor=feedNeed?Math.min(1,fed/feedNeed):1,careFactor=ranchWorkers?(careNeed?Math.min(1,cared/careNeed):1):0;
 for(const a of living){
  const p=animalProfile(a.id),stat=animalReport.bySpecies[a.id],[,r]=SPECIES[a.id],fedRatio=p.feed?feedFactor:1,careRatio=p.care?careFactor:(ranchWorkers?1:0),factor=Math.min(fedRatio,careRatio);
  stat.days++;stat.feed+=p.feed*fedRatio;stat.feedMissing+=p.feed*(1-fedRatio);stat.care+=p.care*careRatio;stat.travel+=travelPaid*(careNeed?p.care/careNeed:1/living.length);
  a.hungerDebt=fedRatio>=1-1e-9?0:a.hungerDebt+(1-fedRatio);
  const deadHungry=a.hungerDebt>=p.starveDays-1e-9;
  if(a.age>=0&&!deadHungry){
   stat.adultDays++;
   const prime=a.age>=Math.max(0,p.life-p.primeDays)?1+p.primeBonus/100:1,loyalty=1+Math.max(0,a.level-1)*p.loyaltyBonus/100;
   // Growth is delayed by unmet food/cleaning labor, not an age-modulo harvest.
   // Work and food are group-proportional expected values, with no free collection.
   if(factor>0){
    a.progress=Math.min(p.cycle,a.progress+factor);
    if(a.progress>=p.cycle-1e-9){
     const quantity=p.yield*prime*loyalty;
     if(r==='seed'){
      const edible=quantity*p.foodShare/100,other=quantity-edible;
      for(const k of ['berry','pumpkin','cauliflower','beet','chilli'])make(seedKey(k),edible/5);
      make('seedOther',other);stat.foodSeeds+=edible;stat.otherSeeds+=other;
     }else make(r,quantity);
     stat.main+=quantity;animalReport.products[a.id]+=quantity;stat.harvests++;a.progress=0;
    }
    if(a.id==='cowish'){
     a.milkProgress=Math.min(p.milkCycle,a.milkProgress+factor);
     if(a.milkProgress>=p.milkCycle-1e-9){const milk=p.milkYield*prime*loyalty;make('milk',milk);stat.milk+=milk;stat.milkCollections++;a.milkProgress=0;}
    }
   }
   if(fedRatio>=1-1e-9)a.level=Math.min(100,a.level+p.loyaltyGrowth);
  }
  a.age++;
  const retiring=!deadHungry&&a.age>=p.life&&fedRatio>=1-1e-9;
  if(retiring&&cfg.animalEndMode!=='natural'){
   const butcher=(cfg.animalEndMode==='butcher'||cfg.animalEndMode==='auto'&&cfg.primeHarvest&&mealEnergy<mealNeed&&num(cfg.primeMeatBonus)>num(cfg.ascendMeatBonus))&&get(['butcher']).some(o=>net.around(o).length);
   const ascend=!butcher&&p.primeDays>0&&a.level>=num(cfg.ascendMinLevel)&&(cfg.animalEndMode==='auto'||cfg.animalEndMode==='ascend');
   if((butcher||ascend)&&manual(num(butcher?cfg.primeHarvestMin:cfg.ascendMin))){
    const meat=p.meat*(1+num(butcher?cfg.primeMeatBonus:cfg.ascendMeatBonus)/100);make('meat',meat);stat.meat+=meat;
    if(butcher){animalReport.slaughtered++;stat.slaughtered++}
    else{
     const qty=p.yield*num(cfg.ascendYieldCollections)*(1+Math.max(0,a.level-1)*p.loyaltyBonus/100);
     if(r==='seed'){const edible=qty*p.foodShare/100;for(const k of ['berry','pumpkin','cauliflower','beet','chilli'])make(seedKey(k),edible/5);make('seedOther',qty-edible);stat.foodSeeds+=edible;stat.otherSeeds+=qty-edible}
     else make(r,qty);
     stat.main+=qty;animalReport.products[a.id]+=qty;stat.ascensionProducts+=qty;animalReport.ascensionProducts+=qty;
     if(a.id==='cowish'){const milk=p.milkYield*num(cfg.ascendYieldCollections);make('milk',milk);stat.milk+=milk}
     animalReport.ascended++;stat.ascended++;animalReport.ascensionMeat+=meat;stat.ascensionMeat+=meat;
    }
    if(cfg.replaceAnimals)Object.assign(a,newAnimal(a.id,-1,false));else a.alive=false;
    continue;
   }
  }
  if(deadHungry||a.age>=p.life){
   animalReport.deaths++;stat.deaths++;if(deadHungry)stat.starved++;
   if(cfg.recoverCarcass)carcasses.push({id:a.id,meat:deadHungry?p.starveMeat:p.meat});
   if(cfg.replaceAnimals)Object.assign(a,newAnimal(a.id,-1,false));else a.alive=false;
  }
 }
 // Clear animal carcasses with the remaining manual care budget. Uncollected
 // carcasses persist; every recovered unit becomes real meat before cooking.
 while(carcasses.length&&manual(num(cfg.carcassCareMin))){const c=carcasses.shift();make('meat',c.meat);animalReport.carcass+=c.meat;animalReport.bySpecies[c.id].meat+=c.meat}
 produce('meal',mealNeed);
 // After food is available, collect Sin for essential reproduction before any excess.
 if(autoSin()&&mealEnergy+1e-8>=mealNeed&&fed+1e-8>=feedNeed&&(!cold||warm)&&(stock.sin<sinTarget||cfg.sinMode==='surplus')){collectDrum();if(stock.sin<sinTarget||cfg.sinMode==='surplus')collectConfession()}
 // Safe optional Drinkhouse production using documented recipes, after feeding.
 // Sin gain and befuddlement duration are estimates; ingredients and queue limits are explicit.
 if(barEnabled()&&bars.length&&mealEnergy>=mealNeed&&fed+1e-8>=feedNeed&&workers>=1&&sinRoom()>0){
  let remaining=Math.min(Math.ceil(sinRoom()/Math.max(.01,cfg.barSinPerDrink)),Math.floor(cfg.barDrinkLimit),bars.reduce((n,o)=>n+(o.type==='drink2'?6:3),0),Math.floor(workers));
  for(const [ingredient,cost] of [['hops',3],['grapes',5]]){
   const time=cfg.barBrewMin+cfg.barBefuddledHours*60*.75,n=Math.max(0,Math.min(remaining,Math.floor(stock[ingredient]/cost),Math.floor(avail/Math.max(1,time))));
   if(n>0){getStock(ingredient,n*cost);service+=assign("Drinkhouse and befuddlement",n*time);make('sin',n*cfg.barSinPerDrink);demographic.drinks+=n;demographic.sinBar+=n*cfg.barSinPerDrink;remaining-=n}
  }
 }
 // Replace livestock before extinction when a free pen space and two adults exist.
 if(cfg.ranchBreeding&&hutches.length&&capacityR.capacity>0&&stock.sin>=1&&livestock.filter(a=>a.alive&&a.age>=0).length>=2){
  for(const id of Object.keys(SPECIES)){const target=Math.floor(num(cfg.animals[id])),live=livestock.filter(a=>a.alive&&a.id===id).length;if(live>0&&live<target&&livestock.filter(a=>a.alive).length<limit&&stock.sin>=1&&manual(cfg.ranchBreedMin)){getStock('sin',1);demographic.sinRanch++;livestock.push(newAnimal(id,0,false));animalReport.bred=(animalReport.bred||0)+1;animalReport.bySpecies[id].bred++;break}}
 }
 // Breed toward replacement need, taking future recruits and existing eggs/children into account.
 // No mating when stress testing with fixed zero mortality, or when food is short.
 if(cfg.breeding&&mating.some(o=>net.around(o).length)&&hatcheries.length&&workers>=2&&mealEnergy+1e-8>=mealNeed&&cfg.deathMode==='aging'){
  const horizon=cfg.childDays+Math.max(cfg.hatchDays,cfg.goldenHatchDays),expectedLoss=cohortSum(elderQueue.filter(e=>e.due<=day+horizon))+Math.min(cfg.elderDailyCap*horizon,cohortSum(adultQueue.filter(a=>a.due+cfg.elderDays<=day+horizon)));
  const desired=Math.max(0,pop-p+expectedLoss-cohortSum(eggs)-cfg.newFollowers*horizon-(completedRuns(day+horizon+1)-completedRuns(day+1))*Math.floor(num(cfg.runRescues)));
  let room=Math.max(0,hatcheries.length-eggs.length),attempts=Math.min(Math.floor(cfg.matingDaily),Math.floor(workers/2));
  for(let i=0;i<attempts&&room>0&&stock.sin>=1&&desired>cohortSum(eggs.filter(e=>e.started===day))+1e-8;i++){
   if(!manual(cfg.matingMin))break;getStock('sin',1);demographic.attempts++;demographic.sinMating++;service+=assign("Mating",2*cfg.matingMin);
   eggCarry+=Math.max(0,Math.min(100,cfg.matingChance))/100;if(eggCarry+1e-9<1){demographic.failed++;continue}eggCarry-=1;
   goldenCarry+=cfg.goldenEggChance/100;const golden=goldenCarry+1e-9>=1;if(golden)goldenCarry-=1;
   const occupied=new Set(eggs.map(e=>e.slot)),slot=hatcheries.find(o=>!occupied.has(o.id));if(!slot)break;
   const remaining=Math.max(1,Math.round((golden?cfg.goldenHatchDays:cfg.hatchDays)-(slot.type==='hatch2'?cfg.hatchUpgradeDays:0)));
   eggs.push({n:1,remaining,slot:slot.id,started:day});demographic.eggs++;room--;
  }
 }
 produce('rot',fuelReserve);if(speakers.length){produce('coin',speakerNeeded*10);produce('gold',speakerNeeded)}
 // Priorities are rotated daily to distribute scarce workforce fairly. Inputs are attempted recursively.
 const raw=[...chosen].filter(r=>!REC[r]), refined=[...chosen].filter(r=>REC[r]);if(raw.length)raw.push(...raw.splice(0,day%raw.length));if(refined.length)refined.push(...refined.splice(0,day%refined.length));const order=[...refined,...raw];
 function chain(r,target,seen=new Set()){if(seen.has(r)||avail<=0)return;let next=new Set(seen).add(r);for(let j of jobs.filter(j=>j.out===r)){let cap=capacity(j)*Math.max(0,1-(used.get(j.o.id)||0)),quantity=Math.min(cap,Math.max(0,target-stock[r]));if(quantity<=0)continue;for(let [input,v] of Object.entries(j.input))if(v>0&&stock[input]<quantity*v)chain(input,quantity*v,next);work(j,Math.max(0,target-stock[r]))}}
 for(let r of order){if(r==='meal')continue;if(r==='seed')for(let j of jobs.filter(j=>j.extra.by?.seed))chain(j.out,Infinity);chain(r,Infinity)}

 // Group-average meal flow: convert consumed points back to real dishes without counting points as portions.
 let served=Math.min(mealNeed,Math.max(0,mealEnergy)),eaten=mealEnergy>1e-9?stock.meal*served/mealEnergy:0;
 getStock('meal',eaten);mealEnergy=Math.max(0,mealEnergy-served);let missing=Math.max(0,mealNeed-served);
 foodDemand+=mealNeed;foodServed+=served;hunger+=missing;unmet.meal+=missing/Math.max(1,cfg.externalMealSatiety);
 // Merchant buying occurs after essential daily food, with real inventory deductions.
 // No budget, no space or no matching offer means no purchase. New animals are
 // placed at the end of this day and become adults at the next simulation dawn.
 const rescued=Math.min(Math.max(0,Math.floor(300-p+1e-8)),runs*Math.floor(num(cfg.runRescues)));pendingFollowers+=rescued;event.rescued=rescued;crusades.followersRescued+=rescued;
 if(cfg.helobBuy&&helobOffer&&missing<=.001&&p+pendingFollowers<300&&(cfg.helobGrow||p+pendingFollowers+1<=pop+1e-8)&&stock.coin>=num(cfg.helobPrice)+num(cfg.marketCoins)-1e-8){
  const price=num(cfg.helobPrice);getStock('coin',price);helobOffer=false;pendingFollowers++;event.helob=1;event.coins=price;crusades.followersBought++;crusades.coinsSpent+=price;
 }
 const foodSafe=missing<=.001&&feedNeed-fed<=.001&&(!cold||warm);
 goodGrowthDays=foodSafe?goodGrowthDays+1:0;
 if(cfg.baraqBuy&&!cfg.replaceAnimals&&state.phase===3&&foodSafe&&baraqOffers.length){
  let size=liveCount();const keep=[];const offers=ranchExpands()?[...baraqOffers].sort((a,b)=>Number(liveFor(b)<initialFor(b))-Number(liveFor(a)<initialFor(a))||growthValue(b)-growthValue(a)):baraqOffers;
  for(const id of offers){const count=liveFor(id),price=num(cfg['baraqPrice_'+id]),replacement=count<initialFor(id);
   if(size>=limit||!replacement&&!canGrow(id)||stock.wool<price-1e-8){keep.push(id);continue}
   getStock('wool',price);livestock.push(newAnimal(id,0,false));size++;event.animals++;event.wool+=price;crusades.animalsBought++;crusades.woolSpent+=price;animalReport.purchased++;animalReport.woolSpent+=price;animalReport.bySpecies[id].purchased++;animalReport.bySpecies[id].woolSpent+=price;
  }baraqOffers=keep;
 }
 // Breeding expansion consumes Sin and requires a living parent of that species
 // plus a second adult. No offspring of an unowned species is created.
 if(ranchExpands()&&foodSafe&&cfg.ranchBreeding&&hutches.length&&stock.sin>=1&&livestock.filter(a=>a.alive&&a.age>=0).length>=2){
  const id=requestedSpecies.filter(id=>livestock.some(a=>a.alive&&a.id===id&&a.age>=0)&&canGrow(id)).sort((a,b)=>growthValue(b)-growthValue(a))[0];
  if(id&&manual(cfg.ranchBreedMin)){getStock('sin',1);demographic.sinRanch++;livestock.push(newAnimal(id,0,false));animalReport.bred=(animalReport.bred||0)+1;animalReport.bySpecies[id].bred++}
 }
 // Surplus low-risk Sin only after meals, replacements, and manual animal care.
 if(autoSin()&&foodSafe&&stock.sin<sinTarget){collectDrum();if(stock.sin<sinTarget)collectConfession()}
 if((cfg.sinMode==='auto'||cfg.sinMode==='surplus')&&foodSafe){collectDrum();collectConfession()}
 animalReport.peak=Math.max(animalReport.peak,liveCount());
 if(runs||event.helob||event.rescued||event.animals)crusades.days.push(event);
 // Idle workers worship, limited by slots, loyalty, weather and shrine storage.
 let prayerRate=cfg.shrineRate*cfg.loyalty*(1+cfg.bonus/100)*(cold&&!warm?1-cfg.protectedLoss/100:1);
 if(cfg.refill)shrineHeld=0;
 let pray=Math.min(avail,workMin*Math.max(0,cfg.shrineSlots));
 if(prayerRate>0&&workMin>0)pray=Math.min(pray,Math.max(0,cfg.shrineCapacity-shrineHeld)*workMin/prayerRate);else pray=0;
 let prayerHours=assign("Worshipper",pray),dev=workMin?prayerHours/workMin*prayerRate:0;worship+=prayerHours;shrineHeld+=dev;make('devotion',dev);
 let delta=Object.fromEntries(Object.keys(RES).map(r=>[r,gross[r]-before[r]]));for(let r in delta)seasonGross[cold?'cold':'warm'][r]+=delta[r];
 daily.push({day:day+1,cold,warm,p,workers,adults:countAdults(),elderly:cohortSum(elderQueue),children:childCount,births,matured,recruited,deaths:disappeared,runs,helobBought:event.helob,animalsBought:event.animals,runRescued:event.rescued,birthRate:p?100*births/p:0,sinStock:stock.sin,sinReserve:sinTarget,eggs:cohortSum(eggs),delta,prof:dailyProf,rot:stock.rot,food:stock.meal,short:missing,foodServed:served,foodDemand:mealNeed,feedShort:feedNeed-fed,herd:livestock.filter(a=>a.alive).length,satietyStock:mealEnergy,idle:avail});
 if(shared?.progress)shared.progress(day+1,D);
 }
 if(plots.length&&cfg.growthDays>0&&!SEED_KEYS.some(k=>num((shared?.stock||cfg.stock)[k])||num((shared?.supply||cfg.supply)[k]))&&!num((shared?.stock||cfg.stock).seed)&&!gross.seed&&!num((shared?.stock||cfg.stock).grass)&&!num((shared?.supply||cfg.supply).grass))warnings.push("No initial seeds or seed inputs. Specify starting stock to begin cultivation.");
 if(plots.length&&farmReport.harvests===0)warnings.push("No mature harvest in the period: check duration, seeds, watering, labor and winter.");
 if(plots.length&&farmReport.frozenDays)warnings.push("Common crops frozen for "+farmReport.frozenDays+" days; Rotburn fertilizer allows each fertilized plant to continue if stock is available.");
 if(hunger>.001)warnings.push("Shortage of "+fmt(hunger)+" satiety points during the period. No exact hunger effect on productivity is assumed; risk scenario.");
 if(winterDays&&fuelDays<winterDays)warnings.push("Furnace supplied for "+fuelDays+'/'+winterDays+" winter days; the model applies configured winter loss, not cold-related deaths.");
 if(ranches.length&&reachableRanchPaths.length===0)warnings.push("Ranch has no accessible route to housing and feeder; care limited.");
 if(jobs.some(j=>!Number.isFinite(j.dist)||!net.around(j.o).length))warnings.push("Some stations have blocked access or no route to dependencies; their estimated output is zero.");
 if(workMin===0)warnings.push("Review hours and speed: no productive time or positive speed.");
 animalReport.uncollected=carcasses.length;for(const c of carcasses)animalReport.bySpecies[c.id].uncollected++;if(carcasses.length)warnings.push(carcasses.length+" animal carcass(es) awaiting manual collection; hygiene risk.");animalReport.final=livestock.filter(a=>a.alive).length;for(const a of livestock)if(a.alive)animalReport.bySpecies[a.id].final++;const starved=Object.values(animalReport.bySpecies).reduce((n,v)=>n+v.starved,0);if(starved)warnings.push(starved+" animal deaths from food shortage (estimated threshold).");if(animalReport.initial>animalReport.final)warnings.push("The herd shrank over the period; without replacement, rates are not sustainable indefinitely.");if(animalReport.feedMissing>.01)warnings.push("Shortage of "+fmt(animalReport.feedMissing)+" animal food units.");
 crusades.pendingFollowers=pendingFollowers;demographic.finalAdults=countAdults();demographic.finalElders=cohortSum(elderQueue);demographic.finalChildren=cohortSum(children);
 if(demographic.careMissing>0)warnings.push("Manual egg/child care budget was insufficient; egg hatching delayed. Neglect-related departure is not quantified.");
 if(cfg.breeding&&(!mating.length||!hatcheries.length)&&cfg.deathMode==='aging')warnings.push("No accessible mating tent and hatchery: no new children from breeding.");
 if(demographic.finalAdults+demographic.finalElders<pop)warnings.push("Adult and elderly population declined; recruitment or reproduction may be insufficient.");
 return {crusades,demographic,market,farmReport,animalReport,mealReport,foodIllness,foodFaith,foodPoop,foodDemand,foodServed,producedEnergy,mealEnergy,os,net,base,get,D,pop,followers,beds,farms,plots,silos,heat,ranches,speakers,jan,toilets,corpse,carp,jobs,gross,consume,external,stock,unmet,warnings,coverage,workH,hours,labor,service,travelTotal,repairTime,cleanTotal,bodyTotal,maintenance,deathTotal,fuelDays,hunger,worship,professions,calendar,winterDays,daily,seasonGross};
}
function uniqueObjects(os){let seen=new Set();return os.filter(o=>{let u=uniqueGroup(o.type);if(!u)return true;if(seen.has(u))return false;seen.add(u);return true})}
function coverageFor(os){let sets=Object.fromEntries(Object.keys(EFFECTS).map(id=>[id,new Set()]));for(let o of os){let id=type(o.type)?.effect,e=effectSize(id);if(id&&e&&sets[id])for(let [x,y] of range(o,e.w,e.h))if(active(x,y))sets[id].add(key(x,y))}return sets}
function ranchCapacity(os){
 const fences=new Set(os.filter(o=>o.type==='fence').flatMap(cells)), buildings=os.filter(o=>is(o,['ranch','ranch2'])), walls=new Set([...fences,...buildings.flatMap(cells)]), occupied=new Set(os.flatMap(cells)), seen=new Set();let capacity=0,ranches=0,invalid=0,manual=0,pens=[];
 for(let r of buildings){
  // The ranch itself closes the upper corner of the pen. Both forward sides
  // must touch fence posts; diagonal corner-only contact is not a link.
  const sideX=Array.from({length:r.h},(_,i)=>key(r.x+r.w,r.y+i)).some(k=>fences.has(k)),sideY=Array.from({length:r.w},(_,i)=>key(r.x+i,r.y+r.h)).some(k=>fences.has(k));
  let start=key(r.x+r.w,r.y+r.h);
  if(!sideX||!sideY||walls.has(start)||!active(r.x+r.w,r.y+r.h)||seen.has(start)){invalid++;continue}
  let area=new Set([start]),queue=[start],leak=false;
  for(let i=0;i<queue.length&&!leak;i++){let [x,y]=parse(queue[i]);for(let [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){let k=key(a,b);if(walls.has(k)||area.has(k))continue;if(!active(a,b)){leak=true;break}area.add(k);queue.push(k)}}
  let free=[...area].filter(k=>!occupied.has(k)).length;
  if(leak||free<8){invalid++;continue}
  for(let k of area)seen.add(k);pens.push({ranch:r,area});
  // A trough is needed for simulated automatic feeding; ranch I is manual.
  if(r.type!=='ranch2'||!os.some(o=>o.type==='trough'&&cells(o).every(k=>area.has(k)))){manual++;continue}
  capacity+=Math.min(16,Math.floor(free/3));ranches++;
 }
 return {capacity,ranches,invalid,manual,pens};
}
function generateBase(options={}){
 let os=[], used=new Set(), blocked=new Set(), reserved=new Set(), penReserved=new Set(), paths=new Set(), warnings=[], seq=0, points=Object.keys(state.tiles).map(parse).filter(([x,y])=>active(x,y));
 const make=(id,x,y)=>{let t=type(id);return placeable(t)?{id:'base-'+(++seq),type:id,x,y,w:t.w,h:t.h}:null};
 const fits=(x,y,w,h,extra=reserved)=>{for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){const k=key(a,b);if(!active(a,b)||used.has(k)||extra.has(k))return false}return true};
 // Summed-area tables: exact free-cell count per rectangular farm effect, clipped to the same region.
 function freeAreaIndex(){
  const W=state.cols+1,H=state.rows+1, tables=[new Int32Array(W*H),new Int32Array(W*H)];
  for(const [x,y] of points){const k=key(x,y);if(!used.has(k)&&!penReserved.has(k)){const area=terrainArea(x,y);if(area!==null)tables[area===3?1:0][(y+1)*W+x+1]=1}}
  for(const table of tables)for(let y=1;y<H;y++){let row=0;for(let x=1;x<W;x++){const i=y*W+x;row+=table[i];table[i]=row+table[i-W]}}
  return (o,e)=>{const region=terrainArea(o.x,o.y);if(region===null)return 0;const t=tables[region===3?1:0],l=o.x-Math.floor((e.w-o.w)/2),u=o.y-Math.floor((e.h-o.h)/2),x=Math.max(0,l),y=Math.max(0,u),r=Math.min(W-1,l+e.w),b=Math.min(H-1,u+e.h);return r<=x||b<=y?0:t[b*W+r]-t[y*W+r]-t[b*W+x]+t[y*W+x]};
 }
 const commit=o=>{os.push(o);cells(o).forEach(k=>{used.add(k);if(!passable(o))blocked.add(k)});return o};
 const center=points.reduce((a,[x,y])=>[a[0]+x/points.length,a[1]+y/points.length],[0,0]);
 const anchor={x:center[0],y:center[1],w:1,h:1};
 let neighbors=o=>{let a=passable(o)?footprint(o):[];for(let x=o.x;x<o.x+o.w;x++)a.push([x,o.y-1],[x,o.y+o.h]);for(let y=o.y;y<o.y+o.h;y++)a.push([o.x-1,y],[o.x+o.w,y]);return a.filter(([x,y])=>active(x,y)&&!blocked.has(key(x,y)))};
 // Preserve a linked pedestrian network between planned stations.
 function connect(o){
  const barrier=new Set(passable(o)?[]:cells(o)),walk=k=>{let [a,b]=parse(k);return !barrier.has(k)&&!blocked.has(k)&&(active(a,b)||state.fixed[k]?.startsWith("Fixed plaza")||state.phase===3&&state.fixed[k]?.startsWith("Fixed bridge"))};
  let starts=neighbors(o).map(([a,b])=>key(a,b)).filter(walk);if(!starts.length)return null;
  if(!paths.size)return [starts[0]];
  let queue=[...starts],prev=new Map(starts.map(k=>[k,null]));
  for(let i=0;i<queue.length;i++){let k=queue[i];if(paths.has(k)){let out=[];for(let p=k;p!==null;p=prev.get(p))out.push(p);return out}let [a,b]=parse(k);for(let v of [key(a+1,b),key(a-1,b),key(a,b+1),key(a,b-1)])if(!prev.has(v)&&walk(v)){prev.set(v,k);queue.push(v)}}
  return null;
 }
 function link(path){for(let k of path){paths.add(k);reserved.add(k)}}
 function place(id,targets=[anchor],mode='near',test=null,spacing=true){
  let t=type(id);if(!placeable(t)||isFloorType(t)||uniqueGroup(id)&&os.some(o=>uniqueGroup(o.type)===uniqueGroup(id)))return null;
  let best=null,bestScore=-Infinity,candidates=[];
  for(let [x,y] of points){let o={type:id,x,y,w:t.w,h:t.h};if(!fits(x,y,t.w,t.h,passable(o)?penReserved:reserved))continue;if(test&&!test(o))continue;let exits=neighbors(o);if(!exits.length)continue;let d=targets.reduce((v,q)=>v+man(o,q),0)/Math.max(1,targets.length),hit=0;if(mode==='cover'){let e=effectSize(t.effect);if(e){hit=coverageHits(o,e,targets)}} if(mode==='cover'&&!hit)continue;let score=hit*100-d+exits.length*.04;candidates.push({o,score})}
  candidates.sort((a,b)=>b.score-a.score);let route=null;for(let c of candidates){route=connect(c.o);if(route){best=c.o;break}}
  if(!best)return null;link(route);let o=commit(make(id,best.x,best.y));if(spacing&&!passable(o)){let exits=neighbors(o);exits.sort((a,b)=>Math.abs(a[0]-center[0])+Math.abs(a[1]-center[1])-Math.abs(b[0]-center[0])-Math.abs(b[1]-center[1]));for(let [x,y] of exits.slice(0,Math.min(2,exits.length)))reserved.add(key(x,y))}
  return o;
 }
 const add=(id,n=1,targets=[anchor])=>{let arr=[];for(let i=0;i<n;i++){let o=place(id,targets);if(!o)break;arr.push(o)}if(arr.length<n)warnings.push((type(id)?.name||id)+': '+arr.length+'/'+n+' posicionadas.');return arr};
 let bedN=projectedPop(),shared=cfg.bedMode==='single'?0:Math.floor(bedN/3),single=bedN-shared*3;
 const kitchen=add('kitchen')[0],hub=kitchen?[kitchen]:[anchor];
 add('temple');add('heal',1,hub);add('medic',1,hub);add('toilet',1,hub);add('janitor2',1,hub);add('morgue',1,hub);
 if(cfg.breeding){add('mating',1,hub);add('hatch2',1,hub);add('nursery',1,hub)}if((cfg.breeding||cfg.ranchBreeding&&ranchTarget()||cfg.sinMode==='auto'||cfg.sinMode==='surplus')&&cfg.drumSin>0)add('drum',1,hub);if(cfg.confessionSin>0)add('confess',1,hub);if(cfg.barSin)add('drink2',1,hub);if(cfg.ranchBreeding&&ranchTarget())add('hutch',1,hub);

 const beds=[...add('shelter',shared,hub),...add('bed',single,hub)];
 // A rectangular fenced pen reserves its full interior, with ranch and feed trough inside.
 let animalRemaining=ranchTarget();
 while(animalRemaining>0){
  let n=Math.min(animalRemaining,16),done=false;
  while(n>0&&!done){
   let space=Math.max(8,3*n)+5,iw=Math.max(4,Math.ceil(Math.sqrt(space))),ih=Math.max(3,Math.ceil(space/iw)),w=iw+2,h=ih+2,best=null,score=Infinity;
   for(let [x,y] of points)if(fits(x,y,w,h)){let d=man({x,y,w,h},kitchen||anchor);if(d<score){score=d;best=[x,y]}}
   if(!best){n=Math.floor(n/2);continue}
   let [x,y]=best;
   // Ranch occupies the upper corner: fences attach to its two forward sides.
   let r=commit(make('ranch2',x,y));for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){if(a<x+2&&b<y+2)continue;if(a===x||a===x+w-1||b===y||b===y+h-1)commit(make('fence',a,b));else {reserved.add(key(a,b));penReserved.add(key(a,b))}}
   commit(make('trough',x+iw,y+1));let wt=place('wolftrap',[r],'cover');if(!wt)warnings.push("No space for a wolf trap near the ranch.");animalRemaining-=n;done=true;
  }
  if(!done){warnings.push(animalRemaining+" animals without space for a complete pen.");break}
 }
 // Size the farm from daily food needs, nominal crop yield and animal feed; cap by the real terrain.
 let rate=Math.max(.01,nominalCrop()),desired=Math.min(450,Math.max(1,Math.ceil(options.plots??((bedN*cfg.hungerPerDay/satiety(MEALS.find(m=>m[0]==='Paltry Pumpkin Soup'))*Math.max(1,cfg.cropMeal)+animalFeedTotal())/rate)))),remaining=desired,farmCount=0;
 while(remaining>0&&farmCount<30){
  let e=effectSize('farm');if(!e)break;
  // Prefer farm sites with enough free cells for the entire coverage.
  let t=type('farm2'),best=null,score=-Infinity,candidates=[],existingFarms=os.filter(v=>v.type==='farm2'),freeArea=freeAreaIndex();
  for(let [x,y] of points){if(!fits(x,y,t.w,t.h,penReserved))continue;let o={type:"farm2",x,y,w:t.w,h:t.h};let area=freeArea(o,e),nearFarm=existingFarms.reduce((d,v)=>Math.min(d,man(o,v)),Infinity),sc=options.clustered?area*5-4*(Number.isFinite(nearFarm)?nearFarm:man(o,kitchen||anchor))-.35*man(o,kitchen||anchor):area*12-man(o,kitchen||anchor);candidates.push({o,sc})}
  candidates.sort((a,b)=>b.sc-a.sc);for(let c of candidates){let route=connect(c.o);if(route){best=c.o;score=c.sc;link(route);break}}
  if(!best||score<-100)break;
  let f=commit(make('farm2',best.x,best.y));farmCount++;
  let zone=new Set(range(f,e.w,e.h).map(([x,y])=>key(x,y))),inside=o=>cells(o).every(k=>zone.has(k));
  let targets=[f],coverNow=coverageFor(os),area=range(f,e.w,e.h).filter(([x,y])=>active(x,y)).map(([x,y])=>key(x,y));if(!area.every(k=>coverNow.birdsTrap.has(k)))place('trap',targets,'near',inside)||place('trap',targets);if(!area.every(k=>coverNow.growth.has(k)))place('totem',targets,'near',inside)||place('totem',targets);
  if(farmCount===1){add('seed',1,[f]);add('seedstore',1,[f]);add('fert',1,[f]);add('fertstore',1,[f]);add('compost',1,[f]);}
  let placed=0;
  let spots=range(f,e.w,e.h).sort((a,b)=>Math.abs(a[0]-f.x)+Math.abs(a[1]-f.y)-Math.abs(b[0]-f.x)-Math.abs(b[1]-f.y));
  // Followers can cross fields and farm buildings. Do not reserve artificial corridors.
  for(let [x,y] of spots){if(remaining<=0)break;if(fits(x,y,1,1,penReserved)){commit(make('plot',x,y));remaining--;placed++}}
  if(!placed)break;
 }
 if(remaining)warnings.push("Plots: "+(desired-remaining)+'/'+desired+" placed in available space (nominal capacity, not guaranteed meals).");
 // Remove redundant scarecrows if their removal does not reduce crop protection.
 const fieldPlots=os.filter(o=>o.type==='plot');
 for(let trap of os.filter(o=>o.type==='trap')){
  const before=coverageFor(os),without=os.filter(o=>o!==trap),after=coverageFor(without);
  if(fieldPlots.every(p=>!(covered(p,before.birds)||covered(p,before.birdsTrap))||covered(p,after.birds)||covered(p,after.birdsTrap))){
   os=without;cells(trap).forEach(k=>used.delete(k));
  }
 }
 let built=os.filter(o=>o.type==='trap').length;
 const mines=[...add('lumber2',Math.floor(cfg.mineWood),hub),...add('mine2',Math.floor(cfg.mineStone),hub),...add('rotmine2',Math.floor(cfg.mineRot),hub)];
 if(mines.length){add('carpentry',1,mines);add('work',1,mines)}
 if(priorities().some(r=>REC[r]&&r!=='rot')||num(cfg.stock.grit)||num(cfg.supply.grit))add('refine2',1,mines.length?mines:hub);
 if(state.phase===3&&season()!=='warm'){
  let prod=os.filter(o=>['farm2','plot','kitchen','ranch2','lumber2','mine2','rotmine2'].includes(o.type));
  let furnace=place('furnace3',kitchen?[kitchen,...prod]:prod.length?prod:hub,'cover');if(!furnace)warnings.push("No space for a furnace.");
  for(let i=0;i<20;i++){let set=coverageFor(os);let cold=prod.filter(o=>!covered(o,set.heat)&&!covered(o,set.furnaceThaw));if(!cold.length)break;if(!place('heater',cold,'cover'))break;}
  add('lightning',1,prod.length?prod:hub);
 }
 return {os,warnings,desired,remaining,built,protectedPaths:new Set([...paths,...reserved]),beds:os.filter(o=>['shelter','bed'].includes(o.type)).reduce((n,o)=>n+(o.type==='shelter'?3:1),0)};
}

// Shared coverage is a set-cover problem on real buildable cells, not a
// requirement to place one protection building beside every producer.
const PROTECTION_GROUPS=[
 {id:'birds',name:"Bird protection",providers:['trap','scare'],build:'trap',effects:['birds','birdsTrap'],unit:'canteiros'},
 {id:'growth',name:"Crop growth",providers:['totem','totem2'],build:'totem',effects:['growth'],unit:'canteiros'},
 {id:'wolf',name:"Wolf protection",providers:['wolftrap'],build:'wolftrap',effects:['wolftrap'],unit:"pen tiles"},
 {id:'heat',name:"Local heat",providers:['heater'],build:'heater',effects:['heat','furnaceThaw'],unit:"usable tiles"},
 {id:'lightning',name:"Lightning protection",providers:['lightning'],build:'lightning',effects:['lightning'],unit:"usable tiles"}
];
const protectionIds=new Set(PROTECTION_GROUPS.flatMap(g=>g.providers));
const occupiedSpaces=os=>os.reduce((sum,o)=>sum+o.w*o.h,0);
function protectionTargets(os){
 const plots=new Set(os.filter(o=>o.type==='plot').flatMap(cells)),pens=ranchCapacity(os).pens;
 const penCells=new Set(pens.flatMap(p=>[...p.area,...cells(p.ranch)]));
 // Model all useful buildings, including beds/services and fields. Exclude
 // the protection devices, fences, decorative items and fixed scenery.
 const useful=new Set(os.filter(o=>!protectionIds.has(o.type)&&o.type!=='fence'&&!["Floors","Decorations"].includes(type(o.type)?.group)).flatMap(cells));
 const climate=state.phase===3&&season()!=='warm';
 return {birds:plots,growth:plots,wolf:penCells,heat:climate?useful:new Set(),lightning:climate?useful:new Set(),penCells};
}
function coveredCells(group,os,targets,sets=coverageFor(os)){
 const union=new Set(group.effects.flatMap(e=>[...(sets[e]||[])]));
 return new Set([...targets].filter(k=>union.has(k)));
}
function protectionReport(os,targets=protectionTargets(os)){
 const sets=coverageFor(os);return PROTECTION_GROUPS.filter(g=>targets[g.id].size||os.some(o=>g.providers.includes(o.type))).map(g=>{
  const providers=os.filter(o=>g.providers.includes(o.type));
  return {id:g.id,name:g.name,unit:g.unit,count:providers.length,spaces:occupiedSpaces(providers),covered:coveredCells(g,os,targets[g.id],sets).size,total:targets[g.id].size};
 });
}
function sameProtection(before,after,targets=protectionTargets(before)){
 const pre=coverageFor(before),post=coverageFor(after);return PROTECTION_GROUPS.every(g=>{const a=coveredCells(g,before,targets[g.id],pre),b=coveredCells(g,after,targets[g.id],post);return [...a].every(k=>b.has(k))});
}
function setCoverGroup(os,g,targets,paths,keepLocked=false){
 const movable=o=>g.providers.includes(o.type)&&!(keepLocked&&o.protected);
 const previous=os.filter(movable),rest=os.filter(o=>!movable(o)),t=type(g.build),e=t&&effectSize(t.effect);
 if(!targets[g.id].size||!placeable(t)||!e)return os;
 const occupied=new Set(rest.flatMap(cells)),priorPositions=new Set(previous.flatMap(cells)),existingByPosition=new Map(previous.map(o=>[key(o.x,o.y),o]));
 // Fixed contribution, e.g. the furnace itself covers some heated tiles.
 const fixed=coveredCells(g,rest,targets[g.id]),uncovered=new Set([...targets[g.id]].filter(k=>!fixed.has(k)));
 let candidates=[];
 for(const [k,phase] of Object.entries(state.tiles)){
  if(phase>state.phase)continue;let [x,y]=parse(k),o={id:'opt-'+g.build+'-'+x+'-'+y,type:g.build,x,y,w:t.w,h:t.h};
  if(!cells(o).every(k=>{const [a,b]=parse(k);return active(a,b)&&!occupied.has(k)&&!targets.penCells.has(k)&&(passable(o)||!paths?.has(k)||priorPositions.has(k))}))continue;
  const hit=range(o,e.w,e.h).map(([a,b])=>key(a,b)).filter(k=>uncovered.has(k));
  if(hit.length)candidates.push({o,foot:cells(o),hit,hitSet:new Set(hit),previous:existingByPosition.has(k)});
 }
 // Pick largest new coverage per structure. Keep an existing location on
 // ties, then a deterministic map order. Greedy, not an exact global solver.
 // Incremental greedy set cover: inverted index updates marginal gains only for newly covered cells.
 const reverse=new Map();for(const c of candidates){c.gain=c.hit.length;for(const k of c.hit){let a=reverse.get(k);if(!a)reverse.set(k,a=[]);a.push(c)}}
 const picked=[];while(uncovered.size){
  let best=null,n=0;
  for(const c of candidates){if(c.gain===0||c.foot.some(k=>occupied.has(k)))continue;const hit=c.gain;if(hit>n||hit===n&&hit>0&&c.previous&&!best?.previous){best=c;n=hit}}
  if(!best)break;const o=best.o;picked.push(existingByPosition.get(key(o.x,o.y))?.type===o.type?existingByPosition.get(key(o.x,o.y)):o);best.foot.forEach(k=>occupied.add(k));for(const k of best.hit)if(uncovered.delete(k))for(const c of reverse.get(k))c.gain--;
 }
 // A greedy solution may still contain two placements that can be replaced
 // by one different placement. Merge pairs while preserving the exact union.
 const required=[...targets[g.id]].filter(k=>!fixed.has(k)&&!uncovered.has(k));
 const byPos=new Map(candidates.map(c=>[key(c.o.x,c.o.y),c]));
 let improved=true;while(improved&&picked.length>1){
  improved=false;
  const counts=new Map(),allBusy=new Set(rest.flatMap(cells)),selected=picked.map(o=>byPos.get(key(o.x,o.y)));
  for(let i=0;i<picked.length;i++){for(const k of selected[i]?.hit||[])counts.set(k,(counts.get(k)||0)+1);for(const k of cells(picked[i]))allBusy.add(k)}
  pair:for(let i=0;i<picked.length;i++)for(let j=i+1;j<picked.length;j++){
   const retained=picked.filter((_,k)=>k!==i&&k!==j),a=selected[i]?.hitSet,b=selected[j]?.hitSet;
   const missing=required.filter(k=>(counts.get(k)||0)-Number(a?.has(k)||false)-Number(b?.has(k)||false)===0),released=new Set([...cells(picked[i]),...cells(picked[j])]);
   const replacement=missing.length?candidates.find(c=>!c.foot.some(k=>allBusy.has(k)&&!released.has(k))&&missing.every(k=>c.hitSet.has(k))):null;
   if(missing.length&&!replacement)continue;
   picked.splice(0,picked.length,...retained,...(replacement?[replacement.o]:[]));improved=true;break pair;
  }
 }
 // Keep original IDs on moved providers of the same type; do not report a move as a build.
 const reused=new Set(picked.map(o=>o.id));
 for(let i=0;i<picked.length;i++){const o=picked[i];if(previous.some(p=>p.id===o.id))continue;
  const old=previous.filter(p=>p.type===o.type&&!reused.has(p.id)).sort((a,b)=>man(a,o)-man(b,o))[0];
  if(old){picked[i]={...old,x:o.x,y:o.y};reused.add(old.id)}
 }
 let proposed=[...rest,...picked];
 // Reject losses even if the total count is unchanged; a different tile
 // becoming uncovered is not a valid substitute for existing protection.
 if(!sameProtection(os,proposed,targets))return os;
 const oldCount=coveredCells(g,os,targets[g.id]).size,newCount=coveredCells(g,proposed,targets[g.id]).size;
 if(newCount===oldCount&&picked.length>=previous.length&&occupiedSpaces(picked)>=occupiedSpaces(previous))return os;
 return proposed;
}
function compactProtection(plan,preserveOnly=false){
 let os=plan.os,targets=protectionTargets(os);
 if(preserveOnly){for(const g of PROTECTION_GROUPS)targets[g.id]=coveredCells(g,os,targets[g.id])}
 for(const g of PROTECTION_GROUPS)os=setCoverGroup(os,g,targets,plan.protectedPaths);
 // Remove redundant providers left by greedy placement without relocating.
 for(const o of os.filter(o=>protectionIds.has(o.type))){
  const next=os.filter(p=>p!==o);if(sameProtection(os,next,targets))os=next;
 }
 return {...plan,os,built:os.filter(o=>o.type==='trap').length};
}
function preservesPerformance(a,b){
 // Removing protection/optional stations must not cost food, livestock,
 // heat fuel days or net output in either the normal or conservative run.
 if((a.autonomy.day??Infinity)>(b.autonomy.day??Infinity)||a.autonomy.streak<b.autonomy.streak)return false;
 const good=(x,y)=>x.foodServed+1e-5>=y.foodServed&&x.animalReport.feedMissing<=y.animalReport.feedMissing+1e-5&&x.animalReport.initial>=y.animalReport.initial&&x.animalReport.capacity>=y.animalReport.capacity&&x.animalReport.final>=y.animalReport.final&&x.demographic.finalAdults+1e-5>=y.demographic.finalAdults&&x.fuelDays>=y.fuelDays&&priorities().every(r=>x.gross[r]-x.consume[r]+1e-5>=y.gross[r]-y.consume[r]);
 return good(a.result,b.result)&&good(a.stress,b.stress)&&sameProtection(b.plan.os,a.plan.os);
}
function autonomyDayOK(d){return !!d&&d.short<=.001&&d.feedShort<=.001&&(!d.cold||d.warm)&&d.herd>=ranchTarget()}
function autonomyCheck(q){
 const minDays=season()==='warm'||season()==='cold'?5:Math.max(5,Math.max(1,Math.round(cfg.warmDays))+Math.max(1,Math.round(cfg.winterMax),Math.round(cfg.winterMin)));
 let streak=0;for(let i=q.daily.length-1;i>=0;i--){if(!autonomyDayOK(q.daily[i]))break;streak++}
 const day=streak>=minDays&&q.animalReport.initial>=ranchTarget()?q.D-streak+1:null;
 return {day,streak,minDays,qualifiedDays:q.daily.filter(autonomyDayOK).length,periodDays:q.D};
}
function combinedAutonomy(result,stress){
 const a=autonomyCheck(result),b=autonomyCheck(stress);
 return {day:a.day!==null&&b.day!==null?Math.max(a.day,b.day):null,streak:Math.min(a.streak,b.streak),minDays:Math.max(a.minDays,b.minDays),normalDay:a.day,stressDay:b.day,qualifiedDays:result.daily.reduce((n,d,i)=>n+Number(autonomyDayOK(d)&&autonomyDayOK(stress.daily[i])),0),periodDays:result.D};
}
function betterCandidate(a,b){
 const tol=1e-6,ad=a.autonomy.day??Infinity,bd=b.autonomy.day??Infinity;
 const cov=c=>{const rows=c.protection||protectionReport(c.plan.os);return rows.length?rows.reduce((n,r)=>n+(r.total?r.covered/r.total:1),0)/rows.length:1};
 {
  const full=c=>c.autonomy.day!==null&&cov(c)>=1-tol&&c.stress.fuelDays>=c.stress.winterDays&&c.plan.os.filter(o=>['bed','sleep','grand','shelter'].includes(o.type)).reduce((n,o)=>n+(o.type==='shelter'?3:1),0)>=projectedPop()&&c.plan.os.some(o=>['toilet','toilet2'].includes(o.type))&&c.plan.os.some(o=>['janitor','janitor2'].includes(o.type));
  if(full(a)!==full(b))return full(a);
  if(ad!==bd)return ad<bd;
  if(!full(a)||!full(b)){if(Math.abs(a.ratio-b.ratio)>tol)return a.ratio>b.ratio;if(Math.abs(cov(a)-cov(b))>tol)return cov(a)>cov(b);if(a.autonomy.streak!==b.autonomy.streak)return a.autonomy.streak>b.autonomy.streak;}
 }
 if((a.autonomy.day===null||b.autonomy.day===null)&&Math.abs(a.actualRatio-b.actualRatio)>tol&&Math.min(a.actualRatio,b.actualRatio)<1-tol)return a.actualRatio>b.actualRatio;
 if(cfg.breeding&&Math.abs(a.result.demographic.finalAdults-b.result.demographic.finalAdults)>tol&&Math.min(a.result.demographic.finalAdults,b.result.demographic.finalAdults)<Math.min(a.result.pop,b.result.pop))return a.result.demographic.finalAdults>b.result.demographic.finalAdults;
 if(Math.abs(a.score-b.score)>tol)return a.score>b.score;
 if(Math.abs(cov(a)-cov(b))>tol)return cov(a)>cov(b);
 if(a.plan.os.length!==b.plan.os.length)return a.plan.os.length<b.plan.os.length;
 if(occupiedSpaces(a.plan.os)!==occupiedSpaces(b.plan.os))return occupiedSpaces(a.plan.os)<occupiedSpaces(b.plan.os);
 return a.result.travelTotal+tol<b.result.travelTotal;
}
// Add silos in valid unoccupied cells, favouring plots far from existing silos.
function extraSilo(plan,id){
 const os=plan.os,plots=os.filter(o=>o.type==='plot'),silos=os.filter(o=>o.type===id),t=type(id);
 if(!plots.length||!silos.length||!placeable(t))return null;
 const occupied=new Set(os.flatMap(cells)),reserved=plan.protectedPaths||new Set();
 const distance=(a,b)=>Math.max(0,a.x-b.x-b.w+1,b.x-a.x-a.w+1)+Math.max(0,a.y-b.y-b.h+1,b.y-a.y-a.h+1);
 const nearest=plots.map(p=>Math.min(...silos.map(q=>distance(p,q))));
 let best=null,gain=0;
 for(const k of Object.keys(state.tiles)){const [x,y]=parse(k),o={id:'extra-'+id+'-'+x+'-'+y,type:id,x,y,w:t.w,h:t.h};
  if(!cells(o).every(v=>{const [a,b]=parse(v);return active(a,b)&&!occupied.has(v)&&!reserved.has(v)}))continue;
  const score=plots.reduce((sum,p,i)=>sum+Math.max(0,nearest[i]-distance(p,o)),0);
  if(score>gain){gain=score;best=o}
 }
 return best?{...plan,os:[...os,best]}:null;
}
function optimizeBase(step=()=>{}){
 const n=Math.max(0,Math.round(cfg.followers)), demand=projectedPop()*cfg.hungerPerDay, seedStock=seedInventory(cfg.stock,0,state.phase===3),seedStart=Object.values(seedStock).reduce((a,b)=>a+b,0)+stressGrass(cfg.stock);
 const warmFraction=season()==='warm'?1:season()==='cold'?0:Math.max(1,cfg.warmDays)/(Math.max(1,cfg.warmDays)+Math.max(1,cfg.winterMax,cfg.winterMin));
 const dailyIngredients=demand/satiety(MEALS.find(m=>m[0]==='Paltry Pumpkin Soup'))*Math.max(1,cfg.cropMeal)+animalFeedTotal();
 const netHarvestRate=Math.max(.01,nominalCrop()*(1+cfg.totemBonus/100)*Math.max(.1,warmFraction));
 const desired=Math.min(450,Math.max(1,Math.ceil(dailyIngredients/netHarvestRate*(1+cfg.foodMargin/100))));
 const compact=Math.max(1,Math.min(desired,Math.ceil(seedStart)));
 const start={...cfg.stock,...seedStock,seed:0}, zeroInputs={};
 const evaluated=new Map();
 const assess=(plan,label)=>{
  const signature=plan.os.map(o=>[o.id,o.type,o.x,o.y,o.w,o.h].join(':')).join('|');const cached=evaluated.get(signature);if(cached)return {...cached,label,plan};
  const net=network(plan.os),base=coverageFor(plan.os);
  const result=synth(n,{os:plan.os,net,base,stock:start});
  const length=simDays(),warm=Math.max(1,Math.round(cfg.warmDays)),cold=Math.max(1,Math.round(cfg.winterMax),Math.round(cfg.winterMin));
  const calendar=Array.from({length},(_,i)=>season()==='warm'?false:season()==='cold'?true:(i+(cfg.winter?warm:0))%(warm+cold)>=warm);
  const stressStock={...start,...Object.fromEntries(['meal','crop',...MEAL_INPUTS,...CROP_KEYS].map(r=>[r,0])),grass:stressGrass(cfg.stock)};
  let oldMode=cfg.deathMode,oldDeath=cfg.death,oldReplace=cfg.replaceAnimals,stress;
  try{cfg.deathMode='fixed';cfg.death=0;cfg.replaceAnimals=false;stress=synth(n,{os:plan.os,net,base,calendar,stock:stressStock,supply:zeroInputs});}finally{cfg.deathMode=oldMode;cfg.death=oldDeath;cfg.replaceAnimals=oldReplace;net.release();}
  const score=resourceScore(result);
  const value={label,plan,result,stress,score,protection:protectionReport(plan.os),autonomy:combinedAutonomy(result,stress),ratio:stress.foodDemand?stress.foodServed/stress.foodDemand:1,actualRatio:result.foodDemand?result.foodServed/result.foodDemand:1};if(evaluated.size>=8)evaluated.delete(evaluated.keys().next().value);evaluated.set(signature,value);return value;
 };
 step("Generating farm and service alternatives",.08);
 const baselines=[assess(generateBase({plots:compact,clustered:true}),"Compact · available seeds"),assess(generateBase({plots:desired,clustered:true}),"Food capacity · clustered farms")];
 let extraAfterSuccess=false;for(const level of [1.4,1.8,2.3,3]){
  const feasible=baselines.filter(c=>c.autonomy.day!==null);if(feasible.length){const earliest=feasible.reduce((a,b)=>a.autonomy.day<b.autonomy.day?a:b);const earlyTarget=2*earliest.autonomy.minDays+Math.ceil(cfg.growthDays)+1;if(earliest.autonomy.day<=earlyTarget||extraAfterSuccess)break;extraAfterSuccess=true}
  const size=Math.min(450,Math.ceil(desired*level));if(size<=baselines.at(-1).plan.desired)break;
  baselines.push(assess(generateBase({plots:size,clustered:true}),"Seasonal food reserve · "+size+" plots"));if(size===450)break;
 }
 // Test optimized coverage on every candidate; retain its original
 // production/coverage when the new variant fails the safety checks.
 step("Testing coverage and compactness",.32);
 const candidates=[...baselines];const shortlist=[...baselines].sort((a,b)=>betterCandidate(a,b)?-1:betterCandidate(b,a)?1:0).slice(0,baselines.some(c=>c.autonomy.day!==null)?1:2);for(const baseline of shortlist){
  const signature=os=>os.map(o=>o.type+':'+o.x+':'+o.y+':'+o.w+':'+o.h).sort().join('|'),seen=new Set([signature(baseline.plan.os)]);
  let accepted=false;
  for(const preserveOnly of [true,false]){
   const plan=compactProtection(baseline.plan,preserveOnly),sig=signature(plan.os);
   if(seen.has(sig))continue;seen.add(sig);
   const optimized=assess(plan,baseline.label+(preserveOnly?" · preserve coverage":" · expanded protection"));
   if(preservesPerformance(optimized,baseline)){optimized.original=baseline;candidates.push(optimized);accepted=true}
  }
  if(!accepted){
   // Fall back to safe removal from the original positions, without
   // relocation or new solid climate obstacles.
   let os=baseline.plan.os,targets=protectionTargets(os);
   for(const o of os.filter(o=>protectionIds.has(o.type))){const next=os.filter(p=>p!==o);if(sameProtection(os,next,targets))os=next}
   if(os.length<baseline.plan.os.length){const reduced=assess({...baseline.plan,os,built:os.filter(o=>o.type==='trap').length},baseline.label+" · no redundancy");if(preservesPerformance(reduced,baseline)){reduced.original=baseline;candidates.push(reduced)}}
  }
 }
 step("Comparing seed and fertilizer refills",.55);
 let best=candidates.reduce((a,b)=>betterCandidate(b,a)?b:a);
 // Evaluate single and combined extra silos using both climate runs; never
 // select extras merely for reduced geometric distance.
 for(let round=0;round<2;round++){
  const prior=best, seed=extraSilo(prior.plan,'seed'),fert=extraSilo(prior.plan,'fert');
  const both=seed&&extraSilo(seed,'fert');
  for(const [plan,label] of [[seed,"+1 seed silo"],[fert,"+1 fertilizer silo"],[both,"+1 silo of each"]]){
   if(!plan)continue;
   const measured=assess(plan,prior.label+' · '+label);candidates.push(measured);
   if(sameProtection(prior.plan.os,plan.os)&&betterCandidate(measured,best)){measured.original=prior.original||prior;best=measured}
  }
  if(best===prior)break;
 }

 // Test overlapping farmer stations without dropping any previously
 // served plot or reducing output. Other mandatory structures and the
 // configured mines, beds and closed animal pens are not removed.
 for(const o of best.plan.os.filter(o=>o.type==='farm2')){
  const before=coverageFor(best.plan.os),os=best.plan.os.filter(p=>p!==o),after=coverageFor(os);
  if(!best.plan.os.filter(p=>p.type==='plot').every(p=>!covered(p,before.farm)||covered(p,after.farm)))continue;
  const slim=assess({...best.plan,os},best.label+" · redundant station removed");
  if(preservesPerformance(slim,best)&&betterCandidate(slim,best)){slim.original=best.original||best;candidates.push(slim);best=slim}
 }
 // If full food/coverage is preserved, test further producers rather than stopping at the basic inventory.
 step("Optimizing production and shared coverage",.78);
 const assessExtra=(os,label)=>{const a=assess({...best.plan,os,desired:os.filter(o=>o.type==="plot").length,remaining:0},label);candidates.push(a);return a};
 best=optimizeProducerCapacity(best,assessExtra,os=>changedPlanValid([],os,false),false,true);
 best=optimizeJointCoverage(best,assessExtra,os=>changedPlanValid([],os,false),false,true);
 best=optimizeGrowth(best,assessExtra,os=>changedPlanValid([],os,false));
 if(!changedPlanValid([],best.plan.os,false))best=candidates.filter(c=>changedPlanValid([],c.plan.os,false)).reduce((a,b)=>betterCandidate(b,a)?b:a);
 const {plan,result,stress}=best,original=best.original||best;
 plan.foodCheck={stress,seedStart,ratio:best.ratio,score:best.score,autonomy:best.autonomy,protection:best.protection,compaction:{before:original.plan.os.length,after:plan.os.length,spacesBefore:occupiedSpaces(original.plan.os),spacesAfter:occupiedSpaces(plan.os),beforeProtection:original.protection,afterProtection:best.protection},candidates:candidates.map(c=>({label:c.label,day:c.autonomy.day,ratio:c.ratio,score:c.score,plots:c.plan.os.filter(o=>o.type==='plot').length,structures:c.plan.os.length,spaces:occupiedSpaces(c.plan.os),seedSilos:c.plan.os.filter(o=>o.type==='seed').length,fertSilos:c.plan.os.filter(o=>o.type==='fert').length,farmTravel:Object.values(c.stress.farmReport.routeMinutes).reduce((a,b)=>a+b,0)/60,protection:c.protection.filter(r=>r.total).map(r=>r.covered/r.total),winner:c===best})),actualRatio:best.actualRatio,initialStock:start,externalFood:false,dailyIngredients,warmFraction,nominalPlots:desired};
 return {plan,result};
}
// Existing-layout optimization: preserve the entire active inventory, including
// object identity, dimensions and rotation. Valid pens travel as a rigid unit.
function relocateInventory(original, respect, variant){
 const os=original.map(o=>({...o})),points=Object.keys(state.tiles).map(parse).filter(([x,y])=>active(x,y)),busy=new Set(os.flatMap(cells)),locked=new Set(respect?os.filter(o=>o.protected).map(o=>o.id):[]),claimed=new Set();
 const penSpace=new Set(),groups=[];
 for(const pen of ranchCapacity(os).pens){
  const area=new Set([...pen.area,...cells(pen.ranch)]);
  const edge=new Set([...area].flatMap(k=>{let [x,y]=parse(k);return [key(x+1,y),key(x-1,y),key(x,y+1),key(x,y-1)]}));
  const members=os.filter(o=>o.id===pen.ranch.id||cells(o).some(k=>area.has(k))||o.type==='fence'&&cells(o).some(k=>edge.has(k)));
  if(members.some(o=>claimed.has(o.id))){members.forEach(o=>locked.add(o.id));continue}
  members.forEach(o=>claimed.add(o.id));const footprintSet=new Set([...area,...members.flatMap(cells)]);groups.push({members,footprintSet});footprintSet.forEach(k=>penSpace.add(k));
 }
 // Invalid pens cannot safely be split; keep shared fences and ranch/trough
 // geometry as a group rather than inventing a valid enclosure.
 const loose=os.filter(o=>['ranch','ranch2','fence','trough'].includes(o.type)&&!claimed.has(o.id));
 if(loose.length){loose.forEach(o=>claimed.add(o.id));groups.push({members:loose,footprintSet:new Set(loose.flatMap(cells))})}
 const center=points.reduce((s,[x,y])=>[s[0]+x/points.length,s[1]+y/points.length],[0,0]);
 const anchor={x:center[0],y:center[1],w:1,h:1};
 const indexed=new Map();for(const o of os){if(!indexed.has(o.type))indexed.set(o.type,[]);indexed.get(o.type).push(o)}
 const typeLists=new Map();const of=ids=>{const k=ids.join('|');if(!typeLists.has(k))typeLists.set(k,ids.flatMap(id=>indexed.get(id)||[]));return typeLists.get(k)},nearest=(o,targets)=>targets.length?targets.reduce((d,t)=>Math.min(d,man(o,t)),Infinity):man(o,anchor);
 const within=(provider,target,e)=>{if(!e||!sameTerrainArea(provider,target))return false;let x=provider.x-Math.floor((e.w-provider.w)/2),y=provider.y-Math.floor((e.h-provider.h)/2);return target.x>=x&&target.y>=y&&target.x+target.w<=x+e.w&&target.y+target.h<=y+e.h};
 const effectCache=new Map();const effectOf=o=>{if(!effectCache.has(o.type))effectCache.set(o.type,effectSize(type(o.type)?.effect));return effectCache.get(o.type)};const effects=(id,target)=>of(id).some(o=>within(o,target,effectOf(o)));
 const climate=state.phase===3&&season()!=='warm';
 const beds=()=>of(['bed','sleep','grand','shelter']),kitchens=()=>of(['kitchen','kitchen2']),farms=()=>of(['farm2','farm']),plots=()=>of(['plot']),heat=()=>of(['heater','furnace','furnace2','furnace3']);
 const can=o=>canPlaceFootprint(o.x,o.y,o.w,o.h,busy,penSpace);
 const exits=o=>passable(o)||[[o.x-1,o.y],[o.x+o.w,o.y],[o.x,o.y-1],[o.x,o.y+o.h]].some(([x,y])=>active(x,y)&&!busy.has(key(x,y)));
 function move(o,score){
  if(locked.has(o.id)||claimed.has(o.id))return;
  cells(o).forEach(k=>busy.delete(k));let best={...o},value=score(o);
  for(let [x,y] of points){let p={...o,x,y};if(!can(p)||!exits(p))continue;let v=score(p);if(v>value+1e-6){best=p;value=v}}
  Object.assign(o,best);cells(o).forEach(k=>busy.add(k));
 }
 function moveGroup(g){
  if(g.members.some(o=>locked.has(o.id)))return;
  const base=g.members.find(o=>['ranch','ranch2'].includes(o.type))||g.members[0],coords=[...g.footprintSet].map(parse);
  const old=[base.x,base.y],targets=[...kitchens(),...beds()],originalKeys=g.members.flatMap(cells);
  originalKeys.forEach(k=>busy.delete(k));g.footprintSet.forEach(k=>penSpace.delete(k));
  let best=[0,0],score=-nearest(base,targets)+(climate&&effects(['heater','furnace3'],base)?8:0);
  // Full reserved interior must fit, not just the walls and buildings.
  for(let [x,y] of points){let dx=x-old[0],dy=y-old[1],p={...base,x,y};let val=-nearest(p,targets)+(climate&&effects(['heater','furnace3'],p)?8:0);if(val<=score+1e-6)continue;if(coords.every(([a,b])=>active(a+dx,b+dy)&&!busy.has(key(a+dx,b+dy))&&!penSpace.has(key(a+dx,b+dy)))){best=[dx,dy];score=val}}
  g.members.forEach(o=>{o.x+=best[0];o.y+=best[1];cells(o).forEach(k=>busy.add(k))});g.footprintSet=new Set(coords.map(([x,y])=>key(x+best[0],y+best[1])));g.footprintSet.forEach(k=>penSpace.add(k));
 }
 const production=o=>!["Floors","Decorations"].includes(type(o.type)?.group)&&o.type!=='fence';
 const general=o=>-nearest(o,[...beds(),...kitchens()])+(climate&&effects(['heater','furnace3'],o)?10:0);
 // Shift nonproductive decoration toward the perimeter to open useful cells.
 for(let o of os.filter(o=>!production(o)))move(o,p=>man(p,anchor)-.15*man(p,o));
 if(variant===1)for(let o of kitchens())move(o,p=>-nearest(p,farms())-nearest(p,beds())-.1*man(p,anchor));
 for(let g of groups)moveGroup(g);
 if(variant!==2)for(let o of farms()){
  const targets=plots(),e=effectSize('farm');move(o,p=>targets.reduce((n,t)=>n+(within(p,t,e)?18:0),0)-nearest(p,kitchens())-nearest(p,beds())*.3);
 }
 // Farm supports do not move during this pass. Each footprint/position score
 // is therefore immutable until the next pass, regardless of plot occupancy.
 const plotFields=new Map(),fs=farms(),silos=of(['seed','fert']),e=effectSize('farm');
 const plotScore=p=>{
  const shape=p.w+'x'+p.h;let field=plotFields.get(shape);
  if(!field){field=new Float64Array(state.cols*state.rows);field.fill(NaN);plotFields.set(shape,field)}
  const i=p.y*state.cols+p.x;let v=field[i];
  if(Number.isNaN(v)||v===undefined){v=(fs.some(f=>within(f,p,e))?110:0)+(effects(['trap','scare'],p)?20:0)+(effects(['totem','totem2'],p)?20:0)+(climate&&effects(['heater','furnace3'],p)?15:0)-nearest(p,fs)*2-nearest(p,silos)*.6;field[i]=v}
  return v;
 };
 for(let o of plots())move(o,plotScore);
 for(let o of os.filter(o=>['seed','fert','seedstore','fertstore','compost'].includes(o.type))){
  const targets=plots(),other=of([o.type]).filter(p=>p.id!==o.id);move(o,p=>-targets.reduce((sum,t)=>sum+Math.min(nearest(t,[p]),other.length?nearest(t,other):Infinity),0)/Math.max(1,targets.length)-nearest(p,farms())*.15);
 }
 for(let o of os.filter(o=>['trap','scare','totem','totem2','heater','furnace3','lightning','wolftrap','speaker'].includes(o.type))){
  const effect=type(o.type)?.effect,e=effectSize(effect),targets=['birds','birdsTrap','growth'].includes(effect)?plots():effect==='wolftrap'?of(['ranch','ranch2']):os.filter(p=>p.id!==o.id&&production(p)),alternatives=os.filter(p=>p.id!==o.id&&type(p.type)?.effect===effect);
  const uncovered=targets.filter(t=>!alternatives.some(p=>within(p,t,e)));
  move(o,p=>uncovered.reduce((n,t)=>n+(within(p,t,e)?15:0),0)-.25*nearest(p,targets));
 }
 for(let o of os.filter(o=>!claimed.has(o.id)&&!['plot','farm2','farm','seed','fert','seedstore','fertstore','compost','trap','scare','totem','totem2','heater','furnace3','lightning','wolftrap','speaker','kitchen','kitchen2'].includes(o.type)&&production(o))){
  const targets=['bed','sleep','grand','shelter'].includes(o.type)?[...kitchens(),...farms()]:o.type.startsWith('refine')?of(['mine','mine2','lumber','lumber2','rotmine','rotmine2']):o.type==='carpentry'?of(['mine','mine2','lumber','lumber2','rotmine','rotmine2']):[];
  move(o,p=>general(p)-(targets.length?nearest(p,targets):0));
 }
 if(variant!==1)for(let o of kitchens())move(o,p=>-nearest(p,farms())-nearest(p,beds())-nearest(p,of(['ranch','ranch2']))*.25+(climate&&effects(['heater','furnace3'],p)?10:0));
 return os;
}
function inventoryValid(original,os,respect){
 const byId=new Map(original.map(o=>[o.id,o])),used=new Set(),ids=new Set();
 if(os.length!==original.length)return false;
 return os.every(o=>{const a=byId.get(o.id);if(!a||ids.has(o.id)||a.type!==o.type||a.w!==o.w||a.h!==o.h||respect&&a.protected&&(a.x!==o.x||a.y!==o.y))return false;ids.add(o.id);return cells(o).every(k=>{let [x,y]=parse(k);if(!active(x,y)||used.has(k))return false;used.add(k);return true})});
}
function scenarioStock(){return {...cfg.stock,...seedInventory(cfg.stock,0,state.phase===3),seed:0}}
// Quantity overrides are a scenario, not a mutation of the map. Existing
// protected objects and hidden terrain remain untouched until explicit apply.
function canPlaceFootprint(x,y,w,h,used,pen,allowed){for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){const k=key(a,b);if(!active(a,b)||used.has(k)||pen.has(k)||allowed&&!allowed.has(k))return false}return true}
function planBuilder(original){
 let os=original.map(o=>({...o})), used=new Set(os.flatMap(cells)),seq=0,warnings=[];
 const points=Object.keys(state.tiles).map(parse).filter(([x,y])=>active(x,y)), anchor={x:points.reduce((a,p)=>a+p[0],0)/points.length,y:points.reduce((a,p)=>a+p[1],0)/points.length,w:1,h:1};
 const count=id=>os.filter(o=>o.type===id).length, of=ids=>os.filter(o=>ids.includes(o.type)), reserved=()=>new Set(ranchCapacity(os).pens.flatMap(p=>[...p.area]));
 function add(id,targets=[],mode='near',allowed=null,skipPen=false){
  const t=type(id);if(!placeable(t)||isFloorType(t)||uniqueGroup(id)&&state.objects.filter(o=>!visible(o)).concat(os).some(o=>uniqueGroup(o.type)===uniqueGroup(id)))return null;
  const pen=skipPen?new Set():reserved(),effect=mode==='cover'?effectSize(t.effect):null;
  const target=targets.length?targets:[anchor];let best=null,score=-Infinity;
  const avg=target.reduce((a,o)=>[a[0]+ctr(o)[0]/target.length,a[1]+ctr(o)[1]/target.length],[0,0]);
  for(const [x,y] of points){let o={id:'scenario-'+id+'-'+x+'-'+y+'-'+seq,type:id,x,y,w:t.w,h:t.h};
   if(!canPlaceFootprint(x,y,t.w,t.h,used,pen,allowed))continue;
   if(!passable(o)&&![[x-1,y],[x+t.w,y],[x,y-1],[x,y+t.h]].some(([a,b])=>active(a,b)&&!used.has(key(a,b))))continue;
   let q=-Math.abs(ctr(o)[0]-avg[0])-Math.abs(ctr(o)[1]-avg[1]);
   if(effect){const hits=coverageHits(o,effect,target);if(!hits)continue;q+=100*hits}
   if(q>score){best=o;score=q}
  }
  if(best){seq++;os.push(best);cells(best).forEach(k=>used.add(k))}return best;
 }
 function remove(o){os=os.filter(q=>q.id!==o.id);cells(o).forEach(k=>used.delete(k))}
 function ensure(id,n,targets=[],mode='near'){for(let i=count(id);i<n;i++)if(!add(id,targets,mode)){warnings.push((type(id)?.name||id)+": could not place all requested units.");break}}
 function familyEnsure(ids,preferred,n=1,targets=[]){let missing=n-of(ids).length;while(missing-->0)if(!add(preferred,targets)){warnings.push((type(preferred)?.name||preferred)+": insufficient space.");break}}
 // New ranches include a physically closed enclosure; never disperse fence pieces.
 function pen(n,targets){const t=type('ranch2');if(!placeable(t)||t.w!==2||t.h!==2)return false;const space=Math.max(8,3*n)+5,iw=Math.max(4,Math.ceil(Math.sqrt(space))),ih=Math.max(3,Math.ceil(space/iw)),w=iw+2,h=ih+2,penCells=reserved();let best=null,score=Infinity;
  for(const [x,y] of points){if(!canPlaceFootprint(x,y,w,h,used,penCells))continue;const q=man({x,y,w,h},targets[0]||anchor);if(q<score){score=q;best=[x,y]}}
  if(!best)return false;const [x,y]=best,put=(id,a,b)=>{let t=type(id),o={id:'scenario-'+id+'-'+a+'-'+b+'-'+seq++,type:id,x:a,y:b,w:t.w,h:t.h};os.push(o);cells(o).forEach(k=>used.add(k))};
  put('ranch2',x,y);for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++){if(a<x+2&&b<y+2)continue;if(a===x||a===x+w-1||b===y||b===y+h-1)put('fence',a,b)}put('trough',x+iw,y+1);return true
 }
 return {get os(){return os},count,of,add,remove,ensure,familyEnsure,pen,warnings};
}
function configuredLayout(original){
 const b=planBuilder(original), counts=initialCounts();
 for(const [id,n0] of Object.entries(counts)){
  if(!placeable(type(id)))continue;const n=Math.max(0,Math.min(1973,Math.floor(num(n0)))),existing=b.of([id]),protectedN=existing.filter(o=>o.protected).length,target=Math.max(n,protectedN);
  if(target>n)b.warnings.push(type(id).name+': '+protectedN+" locked structure(s) preserved.");
  for(const o of existing.filter(o=>!o.protected).slice(0,Math.max(0,existing.length-target)))b.remove(o);
 }
 const entries=Object.entries(counts).sort(([a],[b])=>(a==='plot')-(b==='plot'));
 for(const [id,n] of entries){if(!placeable(type(id)))continue;b.ensure(id,Math.min(1973,Math.floor(num(n))),b.of(id==='plot'?['farm2','farm']:['shelter','bed','kitchen','kitchen2']))}
 return {os:b.os,warnings:b.warnings};
}
function augmentLayout(os,level=1){
 const b=planBuilder(os),hub=()=>b.of(['kitchen','kitchen2','bed','shelter','grand','sleep']);
 b.familyEnsure(['kitchen','kitchen2'],'kitchen',1,hub());b.familyEnsure(['temple'],'temple',1,hub());
 for(const [ids,id] of [[['heal','heal2'],'heal'],[['medic'],'medic'],[['toilet','toilet2'],'toilet'],[['janitor','janitor2'],'janitor2'],[['morgue','morgue2'],'morgue']])b.familyEnsure(ids,id,1,hub());
 if(cfg.breeding){b.familyEnsure(['mating'],'mating',1,hub());b.familyEnsure(['hatch','hatch2'],'hatch2',1,hub());b.familyEnsure(['nursery'],'nursery',1,hub())}if((cfg.breeding||cfg.ranchBreeding&&ranchTarget()||cfg.sinMode==='auto'||cfg.sinMode==='surplus')&&cfg.drumSin>0)b.familyEnsure(['drum'],'drum',1,hub());if(cfg.barSin)b.familyEnsure(['drink','drink2'],'drink2',1,hub());if(cfg.confessionSin>0)b.familyEnsure(['confess'],'confess',1,hub());if(cfg.ranchBreeding&&ranchTarget())b.familyEnsure(['hutch'],'hutch',1,hub());
 let capacity=b.of(['sleep','bed','grand','shelter']).reduce((n,o)=>n+(o.type==='shelter'?3:1),0);while(capacity<projectedPop()){let id=cfg.bedMode==='shared'&&projectedPop()-capacity>=3?'shelter':'bed';if(!b.add(id,hub()))break;capacity+=id==='shelter'?3:1}
 if(state.phase===3){let missing=animalTotal()-ranchCapacity(b.os).capacity;while(missing>0){let n=Math.min(16,missing);if(!b.pen(n,hub())){b.warnings.push("No space for an additional pen.");break}missing-=n}}
 const fraction=season()==='warm'?1:season()==='cold'?.1:Math.max(.1,cfg.warmDays/(cfg.warmDays+Math.max(cfg.winterMin,cfg.winterMax,1)));
 const rate=Math.max(.01,nominalCrop()*(1+cfg.totemBonus/100)*fraction);
 const desired=Math.min(450,Math.max(1,Math.ceil((projectedPop()*cfg.hungerPerDay/60*cfg.cropMeal+animalFeedTotal())/rate*(1+cfg.foodMargin/100)*level)));
 // Build complete farm clusters, then cover them. Reserve only real fences/footprints.
 const e=effectSize('farm');
 if(e){let plots=b.of(['plot']);let seeds=b.of(['seed','seedstore']),fert=b.of(['fert','fertstore']);if(!seeds.length)b.add('seed',hub());if(!fert.length)b.add('fert',hub());b.familyEnsure(['seedstore'],'seedstore',1,hub());b.familyEnsure(['fertstore'],'fertstore',1,hub());b.familyEnsure(['compost'],'compost',1,hub());
  for(let round=0;round<30;round++){
   const farms=b.of(['farm2']),set=new Set(farms.flatMap(f=>range(f,e.w,e.h).map(([x,y])=>key(x,y))));
   const uncovered=plots.filter(p=>!covered(p,set));if(uncovered.length){if(b.add('farm2',uncovered,'cover'))continue}
   if(plots.length>=desired)break;
   const next=b.add('plot',farms.length?farms:hub(),'near',set);if(next){plots.push(next);round--;continue}
   if(!b.add('farm2',hub()))break;
  }
 }
 // One producer per chain if absent; stronger variants when new construction is authorized.
 for(const [ids,id] of [[['lumber','lumber2'],'lumber2'],[['mine','mine2'],'mine2'],[['refine','refine2'],'refine2'],[['carpentry'],'carpentry'],[['work'],'work']])b.familyEnsure(ids,id,1,hub());
 if(state.phase===3&&season()!=='warm'){b.familyEnsure(['rotmine','rotmine2'],'rotmine2',1,hub());b.familyEnsure(['furnace','furnace2','furnace3'],'furnace3',1,hub())}
 // Greedy set cover of remaining needs; never deletes requested structures.
 for(const g of PROTECTION_GROUPS){if(!placeable(type(g.build)))continue;for(let i=0;i<20;i++){const targets=protectionTargets(b.os),hit=coveredCells(g,b.os,targets[g.id]),missing=[...targets[g.id]].filter(k=>!hit.has(k));if(!missing.length)break;
  const cellsAsTargets=missing.map(k=>{const [x,y]=parse(k);return {x,y,w:1,h:1}});if(!b.add(g.build,cellsAsTargets,'cover'))break;
 }}
 return {os:b.os,warnings:b.warnings};
}
function changedPlanValid(original,os,respect){
 const ids=new Set(),busy=new Set(),groups=new Set(),byId=new Map(os.map(o=>[o.id,o]));
 if(original.some(o=>o.protected&&(!byId.has(o.id)||byId.get(o.id).type!==o.type||respect&&(byId.get(o.id).x!==o.x||byId.get(o.id).y!==o.y))))return false;
 return os.every(o=>{const t=type(o.type),g=uniqueGroup(o.type);if(!placeable(t)||ids.has(o.id)||g&&groups.has(g)||!visible(o)||!((o.w===t.w&&o.h===t.h)||(o.w===t.h&&o.h===t.w)))return false;ids.add(o.id);if(g)groups.add(g);return cells(o).every(k=>{if(busy.has(k))return false;busy.add(k);return true})})
}
// Test capacity one family at a time. A poorly located station is first
// evaluated on its own, with its original ID and without changing inventory.
// The full simulation decides; geometric positioning merely suggests candidates.
const producerFamilies=[['lumber','lumber2'],['mine','mine2'],['refine','refine2'],['rotmine','rotmine2']];
function optimizeProducerCapacity(start,assess,validPlan,respect,allowAdd){
 let best=start;
 const hub=os=>os.filter(o=>['sleep','bed','grand','shelter','kitchen','kitchen2'].includes(o.type));
 const sameOrBetterCoverage=(a,b)=>PROTECTION_GROUPS.every(g=>{
  const x=a.protection.find(r=>r.id===g.id),y=b.protection.find(r=>r.id===g.id);
  return (!y||!y.total)||!!x&&x.covered/Math.max(1,x.total)+1e-6>=y.covered/y.total;
 });
 const choose=(os,label,base)=>{
  if(!validPlan(os))return base;
  const a=assess(os,label);
  return sameOrBetterCoverage(a,base)&&a.result.animalReport.capacity>=base.result.animalReport.capacity&&betterCandidate(a,base)?a:base;
 };
 const placeMoved=(os,old,targets)=>{
  const b=planBuilder(os);b.remove(b.of([old.type]).find(o=>o.id===old.id));
  const p=b.add(old.type,targets);
  if(!p||p.w!==old.w||p.h!==old.h)return null;
  return os.map(o=>o.id===old.id?{...old,x:p.x,y:p.y}:o);
 };
 for(const family of producerFamilies){
  // A rot mine already placed is still eligible for relocation in warm weather.
  const original=best,os=original.plan.os,stations=os.filter(o=>family.includes(o.type));
  const movable=stations.filter(o=>!respect||!o.protected);
  const pens=ranchCapacity(os).pens;
  const reserved=new Set(pens.flatMap(p=>[...p.area,...cells(p.ranch)]));
  const candidates=movable.filter(o=>!cells(o).some(k=>reserved.has(k))).map(o=>{
   const js=original.result.jobs.filter(j=>j.o.id===o.id);
   const dist=js.reduce((d,j)=>Math.max(d,j.dist),0);
   return {o,dist};
  }).sort((a,b)=>b.dist-a.dist).slice(0,2);
  for(const {o} of candidates){
   const current=best.plan.os,base=best,old=current.find(p=>p.id===o.id);
   if(!old)continue;
   const jobs=base.result.jobs.filter(j=>j.o.id===old.id),beds=jobs.flatMap(j=>j.bed.target?[j.bed.target]:[]),deps=jobs.flatMap(j=>j.dep.target?[j.dep.target]:[]);
   const targets=[...beds,...deps];const nearHub=hub(current);
   const uniqueTargets=[...new Map(targets.map(t=>[t.id,t])).values()];
   // Isolated move to the actual nearest bed/dependency; alternate shared hub.
   for(const t of [uniqueTargets.length?uniqueTargets:nearHub,nearHub]){
    if(!t.length)continue;const trial=placeMoved(base.plan.os,old,t);
    if(!trial||trial.every((q,i)=>q.x===base.plan.os[i].x&&q.y===base.plan.os[i].y))continue;
    const proposal=choose(trial,"Reposition "+type(old.type).name,base);
    if(proposal!==base&&betterCandidate(proposal,best))best=proposal;
   }
  }
 }
 if(!allowAdd)return best;
 for(const family of producerFamilies){
  const id=family.at(-1);if(id==='rotmine2'&&(state.phase!==3||season()==='warm'))continue;
  const base=best,b=planBuilder(base.plan.os),p=b.add(id,hub(base.plan.os));
  if(!p||!validPlan(b.os))continue;
  // The proposed new footprint is also a direct relocation alternative:
  // compare moving an existing station there instead of duplicating it.
  for(const old of base.plan.os.filter(o=>o.type===id&&(!respect||!o.protected)).filter(o=>o.w===p.w&&o.h===p.h).sort((x,y)=>man(y,p)-man(x,p)).slice(0,2)){
   const trial=base.plan.os.map(o=>o.id===old.id?{...old,x:p.x,y:p.y}:o);
   const proposal=choose(trial,"Reuse "+type(id).name,base);
   if(proposal!==base&&betterCandidate(proposal,best))best=proposal;
  }
  // A new station must earn its place relative to the best tested move.
  // Rebuild from that move; no additions bundled with unrelated producers.
  const add=planBuilder(best.plan.os);if(!add.add(id,hub(best.plan.os)))continue;
  if(!validPlan(add.os))continue;
  const a=assess(add.os,"Additional capacity · "+type(id).name);
  const genuineGain=a.score>best.score+1e-6||a.ratio>best.ratio+1e-6||(a.autonomy.day??Infinity)<(best.autonomy.day??Infinity)||a.autonomy.streak>best.autonomy.streak;
  if(genuineGain&&a.actualRatio+1e-6>=best.actualRatio&&a.ratio+1e-6>=best.ratio&&a.stress.fuelDays>=best.stress.fuelDays&&sameOrBetterCoverage(a,best)&&sameProtection(best.plan.os,a.plan.os)&&a.result.animalReport.capacity>=best.result.animalReport.capacity&&betterCandidate(a,best))best=a;
 }
 return best;
}
// Joint search: first move a whole dependency cluster, then solve shared coverage
// on its new footprint. An intermediate move may temporarily leave coverage
// incomplete; only the complete candidate is scored by the simulation.
const INDUSTRY=['lumber','lumber2','mine','mine2','rotmine','rotmine2','refine','refine2','carpentry','work'];
const SERVICES=['bed','sleep','grand','shelter','kitchen','kitchen2','toilet','toilet2','janitor','janitor2','heal','heal2','medic','morgue','morgue2'];
function clusterAround(os,ids,anchor,respect){
 const pen=ranchCapacity(os).pens,penCells=new Set(pen.flatMap(p=>[...p.area,...cells(p.ranch)]));
 const cluster=os.filter(o=>ids.includes(o.type)&&(!respect||!o.protected)&&!cells(o).some(k=>penCells.has(k)));
 if(!cluster.length||!anchor)return os;
 const b=planBuilder(os);for(const o of cluster)b.remove(b.os.find(p=>p.id===o.id));
 const replacements=new Map();
 // Larger footprints first; leave small slots for later buildings.
 for(const old of [...cluster].sort((a,b)=>b.w*b.h-a.w*a.h||Number(INDUSTRY.includes(a.type))-Number(INDUSTRY.includes(b.type)))){
  const p=b.add(old.type,[anchor]);if(!p||p.w!==old.w||p.h!==old.h)return os;
  replacements.set(old.id,{...old,x:p.x,y:p.y});
 }
 return os.map(o=>replacements.get(o.id)||o);
}
function repackJoint(os,allowChanges){
 let next=os;const targets=protectionTargets(os);
 for(const g of PROTECTION_GROUPS){
  const old=next;let trial=setCoverGroup(next,g,targets,null,true);
  const counts=a=>Object.fromEntries(g.providers.map(id=>[id,a.filter(o=>o.type===id).length]));
  const before=counts(old),after=counts(trial);
  if(g.providers.some(id=>!allowChanges&&before[id]!==after[id]||allowChanges&&after[id]<Math.max(0,Math.floor(num(cfg.structureOverrides[id])))))continue;
  next=trial;
 }
 return next;
}
// Bounded expansion search after sustained autonomy: full two-calendar
// evaluation, no projected free animals, no regression in required protection.
function optimizeGrowth(base,assess,valid){
 if(base.autonomy.day===null)return base;
 let best=base;
 const safe=(a,b)=>a.autonomy.day!==null&&a.autonomy.day<=b.autonomy.day&&a.stress.fuelDays>=b.stress.fuelDays&&a.result.animalReport.feedMissing<=b.result.animalReport.feedMissing+1e-6&&a.stress.animalReport.feedMissing<=b.stress.animalReport.feedMissing+1e-6&&a.result.animalReport.final>=b.result.animalReport.final&&a.protection.every(r=>r.covered===r.total);
 function tryPlan(os,label){
  if(!valid(os))return;
  const candidate=repackJoint(os,true);if(!valid(candidate))return;
  const a=assess(candidate,label);
  if(safe(a,base)&&safe(a,best)&&a.score>best.score+1e-6&&betterCandidate(a,best))best=a;
 }
 const addPlots=(os,n)=>{
  const b=planBuilder(os), farms=b.of(['farm2','farm']), cover=coverageFor(os).farm;
  if(!farms.length||!cover.size)return os;
  for(let i=0;i<n;i++)if(!b.add('plot',farms,'near',cover))break;
  return b.os;
 };
 if(ranchExpands()&&(cfg.baraqBuy&&(num(cfg.runsPerPeriod)>0||cfg.baraqDailyRestock)||cfg.ranchBreeding&&ranchTarget()>=2)){
  const remaining=Math.max(0,ranchLimit()-base.result.animalReport.capacity);
  const hub=base.plan.os.filter(o=>['farm2','kitchen','kitchen2','ranch2'].includes(o.type));
  for(const extra of [...new Set([Math.min(4,remaining),Math.min(10,remaining)])].filter(n=>n>0)){
   const b=planBuilder(base.plan.os);if(!b.pen(extra,hub))continue;
   tryPlan(b.os,'Expanded closed ranch · +'+extra+' animals');
   if(best.result.animalReport.capacity===base.result.animalReport.capacity)tryPlan(addPlots(b.os,12),'Expanded ranch + feed cultivation');
  }
 }
 if(autoSin()){
  const hub=best.plan.os.filter(o=>['shelter','kitchen','kitchen2','drum','mating','hutch'].includes(o.type));
  for(const id of ['confess','drink2']){
   const b=planBuilder(best.plan.os);if(b.of(id==='drink2'?['drink','drink2']:[id]).length)continue;
   if(b.add(id,hub))tryPlan(b.os,'Sin capacity · '+type(id).name);
  }
 }
 const p=addPlots(best.plan.os,12);
 if(p.length>best.plan.os.length)tryPlan(p,'Additional covered cultivation');
 return best;
}
function optimizeJointCoverage(base,assess,valid,respect,allowChanges){
 let best=base;const os=base.plan.os,climate=state.phase===3&&season()!=='warm';
 const center=arr=>arr.length?{x:arr.reduce((n,o)=>n+ctr(o)[0],0)/arr.length,y:arr.reduce((n,o)=>n+ctr(o)[1],0)/arr.length,w:1,h:1}:null;
 const homes=os.filter(o=>SERVICES.includes(o.type)),industry=os.filter(o=>INDUSTRY.includes(o.type)),heaters=os.filter(o=>['heater','furnace','furnace2','furnace3'].includes(o.type));
 const anchors=[center(homes),center(industry),climate?center(heaters):null].filter(Boolean);
 const coverOK=(a,b)=>PROTECTION_GROUPS.every(g=>{const x=a.protection.find(q=>q.id===g.id),y=b.protection.find(q=>q.id===g.id);return !y?.total||!!x&&(!x.total||x.covered/x.total+1e-6>=y.covered/y.total)});
 const consider=(layout,label)=>{
  if(!valid(layout))return;
  const a=assess(layout,label);
  const earlier=(a.autonomy.day??Infinity)<(base.autonomy.day??Infinity)&&a.protection.every(r=>r.covered===r.total);
  if(coverOK(a,base)&&a.result.animalReport.capacity>=base.result.animalReport.capacity&&(earlier||a.actualRatio+1e-6>=base.actualRatio&&a.ratio+1e-6>=base.ratio)&&a.stress.fuelDays>=base.stress.fuelDays&&betterCandidate(a,best))best=a;
 };
 // Repack only, then compete against dependency groups packed around shared hubs.
 consider(repackJoint(os,allowChanges),"Shared protection");
 for(const a of anchors){
  const industryPacked=clusterAround(os,INDUSTRY,a,respect);
  consider(repackJoint(industryPacked,allowChanges),"Industrial clustering + coverage");
  if(climate){const together=clusterAround(industryPacked,SERVICES,a,respect);consider(repackJoint(together,allowChanges),"Production and service clustering + coverage");}
 }
 // Existing farm/ranch relocation preserves closed pens and moves farm supports together.
 const regional=relocateInventory(os,respect,1);
 consider(repackJoint(regional,allowChanges),"Farm, ranch and services + coverage");
 return best;
}
function optimizeInventory(original,current,onStage=()=>{}){
 const calendar=weatherCalendar(simDays()), stressCalendar=Array.from({length:simDays()},(_,i)=>{const w=Math.max(1,Math.round(cfg.warmDays)),c=Math.max(1,Math.round(cfg.winterMax),Math.round(cfg.winterMin));return season()==='warm'?false:season()==='cold'?true:(i+(cfg.winter?w:0))%(w+c)>=w}), cache=new Map(), examined=new Set(), priority=priorities(),n=cfg.followers;
 const signature=os=>os.map(o=>o.id+':'+o.x+':'+o.y+':'+o.type).join('|');
 const assess=(os,label,q=null)=>{
  const sig=signature(os);if(cache.has(sig)){const hit=cache.get(sig);cache.delete(sig);cache.set(sig,hit);return hit}examined.add(sig);
  const net=q?.net||network(os),base=q?.base||coverageFor(os), result=q||synth(n,{os,net,base,calendar,stock:scenarioStock()});
  const stressStock={...scenarioStock(),...Object.fromEntries(['meal','crop',...MEAL_INPUTS,...CROP_KEYS].map(r=>[r,0])),grass:stressGrass(cfg.stock)};
  let mode=cfg.deathMode,death=cfg.death,replace=cfg.replaceAnimals,stress;
  try{cfg.deathMode='fixed';cfg.death=0;cfg.replaceAnimals=false;stress=synth(n,{os,net,base,calendar:stressCalendar,stock:stressStock,supply:{}})}finally{cfg.deathMode=mode;cfg.death=death;cfg.replaceAnimals=replace;net.release()}
  const protection=protectionReport(os),score=resourceScore(result);
  const out={label,plan:{os,inventory:true,allowChanges:true,warnings:[]},result,stress,score,protection,autonomy:combinedAutonomy(result,stress),ratio:stress.foodDemand?stress.foodServed/stress.foodDemand:1,actualRatio:result.foodDemand?result.foodServed/result.foodDemand:1};cache.set(sig,out);if(cache.size>12)cache.delete(cache.keys().next().value);return out;
 };
 const base=assess(original,"Current positions",current), configured=configuredLayout(original);
 const hasOverrides=Object.keys(cfg.structureOverrides).length>0;
 function search(respect,baseline){
  const step=(label,f)=>onStage(respect?"protected":"free",label,f);
  const validPlan=os=>changedPlanValid(original,os,respect)&&(!cfg.autoSustain||Object.entries(cfg.structureOverrides).every(([id,n])=>!placeable(type(id))||isFloorType(type(id))||os.filter(o=>o.type===id).length>=Math.min(Math.max(0,Math.floor(num(n))),configured.os.filter(o=>o.type===id).length)));
  const start=configured.os;let best=validPlan(start)?assess(start,"Initial structures"):baseline;
  const bootstrap=original.length===0&&cfg.autoSustain;
  if(bootstrap){
   const initial=augmentLayout(start,1);
   if(validPlan(initial.os)&&initial.os.length){best=assess(initial.os,"Initial layout · essential structures");best.plan.warnings=initial.warnings;}
  }else if((!hasOverrides||!respect)&&betterCandidate(baseline,best))best=baseline;
  step("Configured inventory; testing repositioning",.15);
  for(let variant=0;variant<2;variant++){
   const source=bootstrap?best.plan.os:start;const os=relocateInventory(source,respect,variant);if(!validPlan(os)||ranchCapacity(os).capacity<ranchCapacity(source).capacity)continue;
   const a=assess(os,"Rearrangement "+(variant+1));if(betterCandidate(a,best))best=a;
  }
  step("Optimizing production capacity",.3);
  best=optimizeProducerCapacity(best,assess,validPlan,respect,false);
  step("Clustering chains and local protection",.48);
  best=optimizeJointCoverage(best,assess,validPlan,respect,cfg.autoSustain);
  if(cfg.autoSustain){
   step("Testing self-sufficiency and expansion",.65);
   const seed=best;
   for(const level of [1,1.4,1.8,2.3,3]){
    if(best.autonomy.day!==null&&level>1)break;const addition=augmentLayout(seed.plan.os,level);
    if(!validPlan(addition.os))continue;const a=assess(addition.os,"Self-sufficiency · expansion "+level);a.plan.warnings=addition.warnings;
    if(betterCandidate(a,best))best=a;
   }
   // Reuse existing producers after essential expansion, then evaluate individual additions.
   best=optimizeProducerCapacity(best,assess,validPlan,respect,true);
   best=optimizeJointCoverage(best,assess,validPlan,respect,true);
   best=optimizeGrowth(best,assess,validPlan);
  }
  step("Removing redundant structures",.88);
  if(cfg.autoSustain){const initialIds=new Set(start.map(o=>o.id));for(const o of best.plan.os.filter(o=>!initialIds.has(o.id)&&(protectionIds.has(o.type)||producerFamilies.some(f=>f.includes(o.type))))){const os=best.plan.os.filter(p=>p.id!==o.id);if(!validPlan(os)||!sameProtection(best.plan.os,os))continue;const a=assess(os,"Redundant additional structure removed");if(preservesPerformance(a,best)&&betterCandidate(a,best))best=a;}}
  best.plan.warnings=[...configured.warnings,...(best.plan.warnings||[])];return best;
 }
 const hasLocks=original.some(o=>o.protected);
 let protectedBest=null,freeBest;
 if(hasLocks){onStage('protected',"Rearranging with locks",0);protectedBest=search(true,base);onStage('protected',"Locked layout complete",1)}
 onStage('free',"Rearranging without locks",0);freeBest=search(false,protectedBest||base);onStage('free',"Unlocked layout complete",1);
 if(!hasLocks)protectedBest=freeBest;
 return {protectedBest,freeBest,base,examined:examined.size};
}

function candidate(id,targets,mode='near',effect=null,existing=null,reserved=[]){
 let t=type(id);if(!placeable(t)||isFloorType(t)||uniqueGroup(id)&&objs().some(o=>o.id!==existing?.id&&uniqueGroup(o.type)===uniqueGroup(id)))return null;let e=effect&&effectSize(effect),others=[...objs().filter(o=>o.id!==existing?.id),...reserved],occupied=new Set(others.flatMap(cells)),blocking=new Set(others.filter(o=>!passable(o)).flatMap(cells)), best=null,score=-Infinity;
 for(let [k,v] of Object.entries(state.tiles)){if(v>state.phase)continue;let [x,y]=parse(k),o={type:id,x,y,w:existing?.w??t.w,h:existing?.h??t.h,id:existing?.id||'candidate'};
 if(!cells(o).every(k=>{let [a,b]=parse(k);return active(a,b)&&!occupied.has(k)}))continue;
 let border=[];for(let a=x;a<x+o.w;a++)border.push(key(a,y-1),key(a,y+o.h));for(let b=y;b<y+o.h;b++)border.push(key(x-1,b),key(x+o.w,b));let exits=border.filter(k=>{let [a,b]=parse(k);return active(a,b)&&!blocking.has(k)}).length;if(!passable(o)&&exits<1)continue;
 let near=targets.length?targets.reduce((a,p)=>a+man(o,p),0)/targets.length:Math.abs(x-state.cols/2)+Math.abs(y-state.rows/2);
 let hit=0;if(e){hit=coverageHits(o,e,targets)}
 let val=mode==='cover'?hit*100-near+exits*.025:-near+exits*.025;if(val>score){score=val;best={...o,hit,near,exits}}
 }return best;
}
function recommendations(s){
 let out=[],initial=!s.os.length,add=(id,targets,reason,mode='near',effect=null,existing=null)=>{let reserved=initial?out.map(r=>r.o):[];let o=candidate(id,targets,mode,effect,existing,reserved);if(!o||existing&&o.x===existing.x&&o.y===existing.y||mode==='cover'&&!o.hit)return;out.push({o,existing,reason:reason+(mode==='cover'?' · cobre '+o.hit+" target(s) on the list.":targets.length?" · average geometric distance "+fmt(o.near)+" tiles.":" · starting position free."),name:type(id).name})};
 let {plots,base,farms,heat,jobs,ranches}=s;
 if(cfg.followers&&!s.beds.length)add('shelter',[],"Start housing; each shared shelter accommodates 3 followers in the model");
 if(cfg.followers&&cfg.hungerPerDay>0&&!s.get(['kitchen','kitchen2']).length)add('kitchen',farms.length?farms:s.beds,"Produce meals required by followers");
 if(cfg.followers&&cfg.hungerPerDay>0&&!farms.length&&!plots.length){add('farm2',s.get(['kitchen','kitchen2']),"Create a station for the first plots");add('plot',s.get(['kitchen','kitchen2']),"First plot; add more after building the farm station");add('seed',s.get(['kitchen','kitchen2']),"Supply seeds for farming")}
 let unprotected=plots.filter(p=>!covered(p,base.birds)&&!covered(p,base.birdsTrap)), unserved=plots.filter(p=>!covered(p,base.farm)||!farms.length), slow=plots.filter(p=>!covered(p,base.growth));
 if(unserved.length)add('farm2',unserved,"Automate uncovered plots",'cover','farm');
 if(unprotected.length)add('trap',unprotected,"Protect seeds from birds",'cover','birdsTrap');
 if(slow.length)add('totem',slow,"Speed up crop growth",'cover','growth');
 if(plots.length&&!s.silos.length)add('seed',farms.length?farms:plots,"Supply seeds near farms");
 if(s.winterDays){let cold=jobs.map(j=>j.o).filter(p=>!covered(p,base.heat)&&!covered(p,base.furnaceThaw));if(!heat.length)add('furnace3',jobs.map(j=>j.o),"Activate global heating network; additional local effect",jobs.length?'cover':'near','furnaceThaw');else if(cold.length)add('heater',cold,"Cover production structures exposed to snow",'cover','heat');if(!s.get(['rotmine','rotmine2']).length)add('rotmine',heat,"Produce fuel to keep the furnace running")}
 if(ranches.length){let risk=ranches.filter(o=>!covered(o,base.wolftrap));if(risk.length)add('wolftrap',risk,"Protect ranches from wolves",'cover','wolftrap');if(!s.get(['trough']).length)add('trough',ranches,"Feed animals near the ranch")}
 if(cfg.followers&& !s.jan.length)add('janitor2',s.beds.length?s.beds:jobs.map(j=>j.o),"Automate cleaning and emptying outhouses");if(cfg.followers&&!s.toilets.length)add('toilet2',s.beds,"Reduce waste scattered near housing");if(cfg.death&&!s.corpse.length)add('morgue',s.beds,"Create a body collection destination");if(jobs.some(j=>j.extra.extraction)&&!s.carp.length)add('carpentry',jobs.filter(j=>j.extra.extraction).map(j=>j.o),"Support maintenance of gathering structures");

 for(let r of (s.hunger>.01?[]:priorities().filter(r=>r!=='meal'))){let net=s.gross[r]-s.consume[r],fs=family[r];if(!fs||net>0&&s.hours-s.labor-s.service-s.worship<60)continue;let id=fs.at(-1);if(r==='crop'&&plots.length)id='farm2';if(r==='crop'&&!plots.length)id='plot';if(['wool','milk','silk','crystal','seed'].includes(r))id='ranch2';if(r==='shard')continue;let target=REC[r]?s.get(Object.keys(REC[r]).flatMap(k=>family[k]||[])):r==='rot'?heat:r==='crop'?plots:r==='meal'?farms:s.beds; if(!out.some(a=>a.o.type===id))add(id,target,"Resource: "+RES[r]+"; consider additional capacity if labor and inputs are available"+(REC[r]?" (automatic recipe)":'')+(r==='crop'&&id==='plot'?" and Farming Station II":''));
 }
 for(let j of jobs.filter(j=>j.dep.target&&Number.isFinite(j.dist)).sort((a,b)=>b.travel-a.travel).slice(0,3)){if(j.travel<10)continue;let targets=[j.dep.target,...(j.bed.target?[j.bed.target]:[])];let c=candidate(j.o.type,targets,'near',null,j.o);if(c&&c.near+3<targets.reduce((a,p)=>a+man(j.o,p),0)/targets.length&&type(j.o.type).group!=="Farming")out.push({o:c,existing:j.o,name:type(j.o.type).name,reason:"Move closer to dependency "+type(j.dep.target.type).name+"; estimated current route "+fmt(j.dist)+" tiles. Heuristic suggestion; recalculate after moving."})}
 return out.slice(0,16);
}
if(!inSimulationWorker)window.addEventListener('cult-art-ready',()=>mapDraw());
function mapDraw(){drawMap('simMap',last?.os||[],true);drawMap('simCurrentMap',last?.os||[],false);drawMap('simBaseMap',proposal?.os||[],false);drawMap('simFreeMap',freeResult?.os||[],false)}
const simMapViews=new WeakMap();
function previewView(c){
 if(simMapViews.has(c))return simMapViews.get(c);
 const v={zoom:1,x:0,y:0};simMapViews.set(c,v);
 function change(a,b,factor){
  const r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,z=Math.max(1,Math.min(6,v.zoom*factor)),scale=z/v.zoom;
  v.x=Math.max(-r.width*(z-1)/2,Math.min(r.width*(z-1)/2,b.x-cx-(a.x-cx-v.x)*scale));
  v.y=Math.max(-r.height*(z-1)/2,Math.min(r.height*(z-1)/2,b.y-cy-(a.y-cy-v.y)*scale));
  v.zoom=z;mapDraw();
 }
 installMapGestures(c,{begin(){},transform(a,b){change(a,b,b.d/a.d)}});
 installMapMouse(c,{pan(a,b){change(a,b,1)},zoom(factor,p){change(p,p,factor)}});
 const toolbar=c.nextElementSibling;
 if(toolbar?.classList.contains('sim-map-tools')){
  toolbar.addEventListener('click',e=>{
   let action=e.target.dataset.mapZoom;if(!action)return;
   if(action==='fit'){v.zoom=1;v.x=v.y=0;mapDraw();return}
   const r=c.getBoundingClientRect(),center={x:r.left+r.width/2,y:r.top+r.height/2};change(center,center,action==='in'?1.25:.8);
  });
 }
 return v;
}
const previewTools=()=>"<div class=\"sim-map-tools\"><span class=\"map-mouse-hint\">Mouse wheel: zoom · Middle button: drag.</span><span class=\"map-touch-hint\">Use two fingers to zoom or pan.</span><div><button type=\"button\" data-map-zoom=\"out\" aria-label=\"Zoom out\">−</button><button type=\"button\" data-map-zoom=\"fit\">Fit</button><button type=\"button\" data-map-zoom=\"in\" aria-label=\"Zoom in\">+</button></div></div>";
function drawMap(id,objects,showRecs){let c=$s(id);if(!c||!last||!c.getBoundingClientRect().width)return;let v=previewView(c),box=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.max(1,box.width*dpr);c.height=Math.max(1,box.height*dpr);let g=c.getContext('2d');g.scale(dpr,dpr);g.translate(box.width/2+v.x,box.height/2+v.y);g.scale(v.zoom,v.zoom);g.translate(-box.width/2,-box.height/2);let all=Object.entries(state.tiles).filter(([k,v])=>v<=state.phase||state.fixed[k]?.startsWith("Fixed plaza")||state.phase===3&&state.fixed[k]?.startsWith("Fixed bridge")), ps=all.map(([k])=>{let [x,y]=parse(k);return [x-y,(x+y)*.55]}),xmin=Math.min(...ps.map(p=>p[0])),xmax=Math.max(...ps.map(p=>p[0])),ymin=Math.min(...ps.map(p=>p[1])),ymax=Math.max(...ps.map(p=>p[1])),u=Math.min((box.width-25)/(xmax-xmin+2),(box.height-25)/(ymax-ymin+1.1)),ox=(box.width-(xmax+xmin)*u)/2,oy=(box.height-(ymax+ymin)*u)/2;
 const p=(x,y)=>[ox+(x-y)*u,oy+(x+y)*u*.55];function poly(o,color,line){g.beginPath();[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]].forEach(([x,y],i)=>{let q=p(x,y);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.fillStyle=color;g.fill();if(line){g.strokeStyle=line;g.lineWidth=1;g.stroke()}}
 all.forEach(([k,v])=>{let [x,y]=parse(k);poly({x,y,w:1,h:1},v===0?'#344d3c':v===3?'#554862':'#7d6e58','#222e29')});objects.forEach(o=>{let t=type(o.type);poly(o,t?.color||'#8fa899',o.protected&&id!=='simFreeMap'?'#ffd36f':'#111b16');let [x,y]=p(o.x+o.w/2,o.y+o.h/2);g.save();g.clip();let shown=paintBuildingArt(g,t,x,y,(o.w+o.h)*u*.86,(o.w+o.h)*u*.55*.94);g.restore();if(!shown&&v.zoom*u>7){g.fillStyle='#15251e';g.font='bold '+Math.max(5,u*.8)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(t?.icon||'◇',x,y,(o.w+o.h)*u*.8)}});if(!showRecs)return;
 if(!last.os.length)recs.forEach((r,i)=>{if(i!==focusRec)poly(r.o,type(r.o.type)?.color||'#8fa899','#b6b49b')});
 let r=recs[focusRec];if(r){poly(r.o,'#e6be74','#fff0bf');let [x,y]=p(r.o.x+r.o.w/2,r.o.y+r.o.h/2);g.beginPath();g.arc(x,y,Math.max(7,u*1.2),0,Math.PI*2);g.strokeStyle='#ffefbc';g.lineWidth=2;g.stroke();if(r.existing){let [a,b]=p(r.existing.x+r.existing.w/2,r.existing.y+r.existing.h/2);g.setLineDash([4,4]);g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();g.setLineDash([])}}
}
function populationCounts(){
 const clean=n=>Math.max(0,Math.min(300,Math.round(num(n))));
 const current=clean(cfg.followers),lo=Math.min(clean(cfg.popMin),clean(cfg.popMax)),hi=Math.max(clean(cfg.popMin),clean(cfg.popMax)),step=Math.max(1,clean(cfg.popStep));
 const requested=[];for(let n=lo;n<=hi;n+=step)requested.push(n);if(requested.at(-1)!==hi)requested.push(hi);
 // Keep the entire interval visible even when many increments were requested.
 const limited=requested.length>11?Array.from({length:11},(_,i)=>requested[Math.round(i*(requested.length-1)/10)]):requested;
 return {counts:[...new Set([...limited,current])].sort((a,b)=>a-b),reduced:requested.length>11};
}
function populationData(s,selected,shown,initialStock=cfg.stock){
 const range=populationCounts(),resources=[...new Set([...(selected.length?selected:shown),'devotion'])];
 const scenarios=range.counts.map(n=>n===s.followers?s:synth(n,{os:s.os,net:s.net,base:s.base,calendar:s.calendar,stock:initialStock,supply:cfg.supply}));
 const met=q=>selected.filter(r=>q.gross[r]-q.consume[r]>1e-9).length;
 const satisfactory=selected.length?scenarios.find(q=>met(q)===selected.length&&q.hunger<1e-8):null;
 return {scenarios,resources,met,satisfactory,reduced:range.reduced};
}
function populationTable(data,selected){
 const metric=['net','gross','per'].includes(cfg.popMetric)?cfg.popMetric:'net';
 const value=(q,r)=>metric==='gross'?q.gross[r]:metric==='per'?(q.followers?(q.gross[r]-q.consume[r])/q.followers:null):q.gross[r]-q.consume[r];
 const name=metric==='gross'?'bruta':metric==='per'?"net per initial follower":"net";
 const q=data.satisfactory;
 return `<p>Production ${name} over the period of ${last.D} day(s). ${data.reduced?"The range was sampled at up to 11 points, plus the current scenario. ":''}Followers unavailable due to illness still consume meals and generate hygiene needs.</p>
 <div class="sim-table-wrap"><table class="sim-table sim-pop-table"><thead><tr><th>Followers</th>${data.resources.map(r=>'<th>'+RES[r]+'</th>').join('')}<th>Resources with gains</th><th>Missing satiety points</th><th>Idle hours*</th><th></th></tr></thead><tbody>${data.scenarios.map(q=>`<tr class="${q.followers===last.followers?'sim-current-pop':''}"><td><strong>${q.followers}</strong>${q.followers===last.followers?" <small>current</small>":''}</td>${data.resources.map(r=>{let v=value(q,r),net=q.gross[r]-q.consume[r];return `<td class="${net<0?'sim-bad':''}" title="Gross: ${fmt(q.gross[r])} · Used: ${fmt(q.consume[r])} · Net: ${fmt(net)}">${v===null?'—':fmt(v)}</td>`}).join('')}<td class="${data.met(q)===selected.length?'sim-good':'sim-warn'}">${selected.length?data.met(q)+'/'+selected.length:'—'}</td><td class="${q.hunger>1e-8?'sim-bad':'sim-good'}">${fmt(q.hunger)}</td><td>${fmt(Math.max(0,q.hours-q.labor-q.service-q.worship)/60)}</td><td><button data-pop-use="${q.followers}" ${q.followers===last.followers?'disabled':''}>Use</button></td></tr>`).join('')}</tbody></table></div>
 <p>${q?"Lowest tested population with net gains in all productive resources and meal demand met: <strong>"+q.followers+" followers</strong>.":selected.length?"No tested population has net gains in all productive resources and enough meals. Adjust capacity or stocks.":"No priorities: maintenance and worship are the goals."}</p>
 <p>* Work hours remaining after production, services and worship. More followers can increase consumption without increasing output when stations or inputs are limited. The result does not confirm complete sustainability: mortality, illness and climate remain estimates.</p>`;
}
function animalProductionHTML(current,proposal=null){
 const activeIds=Object.keys(SPECIES).filter(id=>current.animalReport.bySpecies[id].initial||(proposal?.animalReport.bySpecies[id].initial)||current.animalReport.bySpecies[id].final||current.animalReport.bySpecies[id].purchased||current.animalReport.bySpecies[id].bred||proposal?.animalReport.bySpecies[id].final||proposal?.animalReport.bySpecies[id].purchased||proposal?.animalReport.bySpecies[id].bred||cfg.animals[id]);
 if(!activeIds.length)return "<p>No animals requested or housed.</p>";
 const row=(q,id)=>{const r=q.animalReport.bySpecies[id],p=animalProfile(id),[,product]=SPECIES[id],prodLabel=id==='snailish'?"Seeds (all)":RES[product],unit=(n)=>fmt(n),per=(v,d)=>d>0?fmt(v/d):'—',metrics=(v)=>`${per(v,r.days)} / ${per(v,r.days*3)} / ${per(v,(r.care+r.travel)/60)}`;const items=[[prodLabel,r.main,r.harvests]];if(id==='cowish')items.push(["Milk",r.milk,r.milkCollections]);return `<tr><td><strong>${SPECIES[id][0]}</strong><small> · ${proposal?(q===proposal?"Proposal":"Current"):"Current"}</small><br>${r.initial} → ${r.final}</td><td>${items.map(([l,v,h])=>`${l}: ${unit(v)} (${unit(h)} collections)`).join('<br>')}${id==='snailish'?"<br>Food seeds: "+unit(r.foodSeeds)+' · other seeds: '+unit(r.otherSeeds):''}</td><td>${items.map(([l,v])=>`${l}: ${metrics(v)}`).join('<br>')}</td><td>${unit(r.feed)} used · ${unit(r.feedMissing)} missing</td><td>${fmt((r.care+r.travel)/60)} h</td><td>${r.deaths} (${r.starved} from starvation) · ${r.slaughtered||0} slaughtered · ${r.ascended||0} ascended · ${unit(r.meat)} meat</td><td>${r.purchased||0} purchased · ${r.bred||0} bred · ${fmt(r.woolSpent||0)} Wool</td></tr>`};
 return `<p>Herd: ${current.animalReport.initial} → ${current.animalReport.final} · peak ${current.animalReport.peak} · capacity ${current.animalReport.capacity} ${proposal?" | Proposed: "+proposal.animalReport.initial+" → "+proposal.animalReport.final+" · peak "+proposal.animalReport.peak+" · capacity "+proposal.animalReport.capacity:""}</p><div class="sim-table-wrap"><table class="sim-table"><tr><th>Species · initial → final</th><th>Production</th><th>Units per animal-day / tile-day / labor hour</th><th>Food</th><th>Labor</th><th>Deaths and meat</th><th>Replacement</th></tr>${activeIds.map(id=>row(current,id)+(proposal?row(proposal,id):'')).join('')}</table></div>`;
}
function baseReport(s,p,plan){
 const compare=(title,a,b,unit='')=>`<tr><td>${title}</td><td>${fmt(a)}${unit}</td><td>${fmt(b)}${unit}</td></tr>`;
 const demand=q=>q.foodDemand?q.foodServed/q.foodDemand*100:100;
 const rows=['wood','stone','rot','crop','meat','meal','seed','wool','milk','silk','crystal','devotion',...priorities()].filter((v,i,a)=>a.indexOf(v)===i);
 const count=Object.entries(plan.os.reduce((a,o)=>(a[o.type]=(a[o.type]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]);
 return `<div class="sim-card sim-base" id="simBaseSection"><h3>Recommended base layout</h3><p>${plan.os.length} structures · ${plan.beds}/${cfg.followers} sleeping slots · ${plan.desired-plan.remaining}/${plan.desired} planned plots. One kitchen; outhouse, Janitor Station II, Healing Bay, medical station and essential services. Plots are filled without artificial farm corridors; remaining free spaces may be outside station coverage or unnecessary for the calculated target. The optimizer prioritizes the first day of sustained food autonomy, then net productive resource output, then fewer buildings and tiles while preserving protection and performance. Configured mines are retained. Farming Station II, Ranch II and tier II mines are selected for automation and capacity.</p>
 <canvas id="simBaseMap" class="sim-map" aria-label="Full proposed layout map"></canvas>${previewTools()}
 <button class="sim-run" id="simApplyBase" ${plan.os.length?'':'disabled'}>Apply base layout to map</button><p>The specified initial inventory is unchanged. Only currently unlocked land is used. Applying replaces movable buildings after confirmation if a layout exists; you can undo.</p>
 <details open><summary>Building list</summary><div class="sim-building-list">${count.map(([id,n])=>`<div><span style="color:${type(id).color}">${type(id).icon}</span> ${type(id).name} <b>×${n}</b></div>`).join('')}</div></details>
 ${plan.warnings.length?'<ul class="sim-list sim-warn">'+plan.warnings.map(w=>'<li>'+w+'</li>').join('')+'</ul>':''}
 <h4>Coverage and structure optimization</h4>
 ${plan.foodCheck?.compaction?(()=>{const c=plan.foodCheck.compaction;return `<div class="sim-food"><div><small>Structures before → after</small><strong>${c.before} → ${c.after}</strong><small>${c.before>=c.after?(c.before-c.after)+" net structures saved":(c.after-c.before)+" extra structures for protection or supply"}</small></div><div><small>Occupied tiles before → after</small><strong>${c.spacesBefore} → ${c.spacesAfter}</strong><small>${c.spacesBefore>=c.spacesAfter?(c.spacesBefore-c.spacesAfter)+" net tiles saved":(c.spacesAfter-c.spacesBefore)+" additional tiles for protection or supply"}</small></div></div><div class="sim-table-wrap"><table class="sim-table"><tr><th>Coverage</th><th>Providers before → after</th><th>Covered targets before → after</th></tr>${c.afterProtection.map(r=>{let b=c.beforeProtection.find(p=>p.id===r.id);return `<tr><td>${r.name}<small> · ${r.unit}</small></td><td>${b?.count??0} → ${r.count}</td><td class="${r.covered===r.total?'sim-good':'sim-warn'}">${b?.covered??0} → ${r.covered}/${r.total}</td></tr>`}).join('')}</table></div><p>The greedy search shares coverage areas, tests replacing provider pairs with one and checks individual targets. It compares clustered, dense farms without artificial plot corridors, and variants preserving or expanding coverage; furnace heat already counts. Ranch protection includes the pen interior. Required services, mines, beds and pens are retained. Compaction is accepted only if normal and conservative simulations preserve food coverage, net productive resources, animal capacity and protection. Incomplete coverage indicates uncovered targets; not a guarantee of total protection. This is a heuristic search, not a mathematical global minimum.</p>`;})():''}
 <h4>Estimated production: current vs proposal</h4><p>Same calendar and population. The proposal uses ${fmt(plan.foodCheck?.seedStart??0)} initial food seeds (settings); other stocks and inputs follow the scenario. First fruits appear only after maturation; adjust starting stock and external inputs in settings. Values per game day; net deducts consumption including food and maintenance. Stock and external inputs are not production.</p>
 <div class="sim-table-wrap"><table class="sim-table"><tr><th>Resource</th><th>Current gross/day</th><th>Current net/day</th><th>Base gross/day</th><th>Base net/day</th></tr>${rows.map(r=>`<tr><td>${RES[r]}</td><td>${fmt(s.gross[r]/s.D)}</td><td>${fmt((s.gross[r]-s.consume[r])/s.D)}</td><td>${fmt(p.gross[r]/p.D)}</td><td>${fmt((p.gross[r]-p.consume[r])/p.D)}</td></tr>`).join('')}</table></div>
 <h4>Automatic layout ranking</h4>
 ${plan.foodCheck?(()=>{const f=plan.foodCheck;return `<div class="sim-food"><div><small>Sustained food autonomy</small><strong class="${f.autonomy.day===null?'sim-warn':'sim-good'}">${f.autonomy.day===null?"Not demonstrated":"Day "+f.autonomy.day}</strong><small>${f.autonomy.streak} final days without shortage · minimum of ${f.autonomy.minDays} consecutive days · actual: ${f.autonomy.normalDay??"—"} · conservative: ${f.autonomy.stressDay??"—"}</small></div><div><small>Balanced production score</small><strong>${fmt(f.score)}</strong><small>Normalized, weighted net output</small></div></div><div class="sim-table-wrap"><table class="sim-table"><tr><th>Layout</th><th>Plots</th><th>Autonomy (day)</th><th>Demand met</th><th>Production score*</th><th>Silos (seed/fertilizer)</th><th>Farm walking (h)</th><th>Structures</th><th>Tiles</th><th>Average coverage</th></tr>${f.candidates.map(c=>`<tr><td>${c.winner?'✓ ':''}${c.label}</td><td>${c.plots}</td><td>${c.day??'—'}</td><td>${fmt(c.ratio*100)}%</td><td>${fmt(c.score)}</td><td>${c.seedSilos} / ${c.fertSilos}</td><td>${fmt(c.farmTravel)}</td><td>${c.structures}</td><td>${c.spaces}</td><td>${c.protection.length?fmt(100*c.protection.reduce((a,b)=>a+b,0)/c.protection.length)+'%':'—'}</td></tr>`).join('')}</table></div><p>Food autonomy = the later of the actual and conservative tests’ first days of the final uninterrupted interval with full satiety, animal feed, target herd size and winter fuel, lasting at least one weather cycle (or 5 days in constant weather). This does not imply a stable follower population. If no candidate qualifies, highest food coverage wins, then final streak and production. Ties favor coverage and fewer structures and tiles. * Weighted mean of normalized net production per chain with diminishing returns. Survival 4, expansion 3, refinement 2, specialized 1, faith/Sin 0.5; reference scales are planner assumptions, not market prices. Average coverage is the mean of applicable protection fractions, not survival probability. Does not guarantee infinite autonomy, animal breeding or absence of deaths.</p><h4>Evaluation horizons</h4><div class="sim-table-wrap"><table class="sim-table"><tr><th>Days</th><th>Proposal food demand met</th><th>Test without external inputs</th></tr>${durationHorizons().map(n=>{const pct=q=>{let d=q.daily.slice(0,n),need=d.reduce((a,v)=>a+v.foodDemand,0);return fmt(need?100*d.reduce((a,v)=>a+v.foodServed,0)/need:100)+'%'};return `<tr><td>${n}</td><td>${pct(p)}</td><td>${pct(f.stress)}</td></tr>`}).join('')}</table></div>`;})():''}
 <h4>Food self-sufficiency test</h4>
 ${plan.foodCheck?(()=>{let q=plan.foodCheck.stress,pct=q.foodDemand?q.foodServed/q.foodDemand*100:100,missing=q.daily.filter(d=>d.short>.001).length;return `<div class="sim-food"><div><small>No external resource inputs · configured recruitment, no mortality · ${q.D} days</small><strong class="${pct>=99.999?'sim-good':'sim-bad'}">${fmt(pct)}%</strong><small>${fmt(q.foodServed)} / ${fmt(q.foodDemand)} points · ${missing} days with shortage</small></div><div><small>Protective scarecrows / initial seeds</small><strong>${plan.built} / ${fmt(plan.foodCheck.seedStart)}</strong><small>1 kitchen · ${q.winterDays} winter days · final seed balance: ${fmt(q.stock.seed)}</small></div></div><p>${plan.foodCheck.autonomy.day!==null?"Sustained food autonomy demonstrated from day "+plan.foodCheck.autonomy.day+". Cumulative coverage includes initial shortages.":pct>=99.999?"Food demand met, but sustained autonomy is not demonstrated.":"Could not demonstrate sustained food autonomy. Check food stock, seed replacement, cultivation, animals and kitchen capacity."} Scarecrows generate no meat or bird collection labor. The test uses a conservative climate cycle and configured recruitment without mortality; no free animal replacement or Rotburn fertilizer is assumed. Deficit of ${fmt(q.hunger)} satiety points in the test. For a reference vegetable soup menu, nominal demand is ${fmt(plan.foodCheck.dailyIngredients)} ingredients/day (including animal feed). Reserve for a winter of ${fmt(cfg.winterMax)} days is up to ${fmt(plan.foodCheck.dailyIngredients*cfg.winterMax)} ingredients if there is no production in cold weather. For this reference menu, with a yield of ${fmt(cfg.cropYield)}–${fmt(cfg.fertYield)} per harvest and seed return of ${fmt(cfg.seedReturn*100)}%, average reference replenishment is ${fmt(plan.foodCheck.dailyIngredients/Math.max(.1,cfg.fertYield)*Math.max(0,1-cfg.seedReturn))}–${fmt(plan.foodCheck.dailyIngredients/Math.max(.1,cfg.cropYield)*Math.max(0,1-cfg.seedReturn))} seeds/day before additional losses. These are reference calculations, not automatic inputs.</p>`;})():''}
 <h4>Prepared recipes · satiety per dish</h4><div class="sim-table-wrap"><table class="sim-table"><tr><th>Recipe</th><th>Points / serving</th><th>Current servings</th><th>Proposed servings</th><th>Proposal points</th></tr>${MEALS.filter(m=>s.mealReport[m[0]]||p.mealReport[m[0]]).map(m=>`<tr><td>${recipeName(m[0])}</td><td>${fmt(satiety(m))}</td><td>${fmt(s.mealReport[m[0]])}</td><td>${fmt(p.mealReport[m[0]])}</td><td>${fmt(p.mealReport[m[0]]*satiety(m))}</td></tr>`).join('')||"<tr><td colspan=\"5\">No recipes prepared</td></tr>"}<tr><th>Total produced</th><td>—</td><td>${fmt(s.gross.meal)}</td><td>${fmt(p.gross.meal)}</td><td>${fmt(p.producedEnergy)}</td></tr></table></div><p>Daily target: ${fmt(cfg.hungerPerDay)} points per follower. Sum is capped at daily hunger; kitchen uses time and ingredients per serving, not per point. The model uses fractional population averages, not individual hunger bars.</p><div class="sim-table-wrap"><table class="sim-table"><tr><th>Expected effects</th><th>Current</th><th>Proposal</th></tr>${compare("Expected illness occurrences",s.foodIllness,p.foodIllness)}${compare("Estimated faith change (before limit)",s.foodFaith,p.foodFaith)}${compare("Expected additional waste",s.foodPoop,p.foodPoop)}</table></div><p>Illness and faith show expected impacts, not individual simulation; additional waste is collected the following day. Special effects such as rejuvenation, cold protection and loyalty do not change production in this version.</p>
 <h4>Animal feeding and survival</h4><div class="sim-food"><div><small>Current · satiety met</small><strong class="${demand(s)<99.99?'sim-bad':'sim-good'}">${fmt(demand(s))}%</strong><small>${fmt(s.foodServed)} / ${fmt(s.foodDemand)} points</small></div><div><small>Proposal · satiety met</small><strong class="${demand(p)<99.99?'sim-bad':'sim-good'}">${fmt(demand(p))}%</strong><small>${fmt(p.foodServed)} / ${fmt(p.foodDemand)} points</small></div></div>
 <div class="sim-table-wrap"><table class="sim-table"><tr><th>Over the period</th><th>Current</th><th>Proposal</th></tr>${compare("Nominal harvest/day (unconstrained)",s.jobs.filter(j=>j.out==='crop').reduce((n,j)=>n+j.rate,0),p.jobs.filter(j=>j.out==='crop').reduce((n,j)=>n+j.rate,0))}${compare("Average harvest/day",s.gross.crop/s.D,p.gross.crop/p.D)}${compare("Plantings completed",s.farmReport.planted,p.farmReport.planted)}${compare("Plots harvested",s.farmReport.harvests,p.farmReport.harvests)}${compare("Fertilized crops",s.farmReport.fertilized,p.farmReport.fertilized)}${['plant','fertilize','water','harvest','refill','commute'].map((k,i)=>compare(["Walking: planting","Walking: fertilizing","Walking: watering","Walking: harvesting","Walking: manual refills","Walking: daily return"][i]+" (tiles)",s.farmReport.routeTiles[k],p.farmReport.routeTiles[k])).join('')}${compare("Total farm walking time (game h)",Object.values(s.farmReport.routeMinutes).reduce((a,b)=>a+b,0)/60,Object.values(p.farmReport.routeMinutes).reduce((a,b)=>a+b,0)/60)}${compare("Silo refills",s.farmReport.refills,p.farmReport.refills)}${compare("Automatic or prepositioned refills",s.farmReport.automaticRefills,p.farmReport.automaticRefills)}${compare("Fertilized harvests",s.farmReport.fertilizedHarvests,p.farmReport.fertilizedHarvests)}${compare("Additional harvest from fertilizer",s.farmReport.extraYield,p.farmReport.extraYield)}${compare("Rainbow fertilizer used",s.farmReport.rainbow,p.farmReport.rainbow)}${compare("Rotburn fertilizer used",s.farmReport.rotburn,p.farmReport.rotburn)}${compare("Days with frozen crops",s.farmReport.frozenDays,p.farmReport.frozenDays)}${compare("Servings prepared/day",s.gross.meal/s.D,p.gross.meal/p.D)}${compare("Satiety points produced/day",s.producedEnergy/s.D,p.producedEnergy/p.D)}${compare("Meat from dead animals",s.animalReport.carcass,p.animalReport.carcass)}${compare("Animals initially housed",s.animalReport.initial,p.animalReport.initial)}${compare("Calculated ranch capacity",s.animalReport.capacity,p.animalReport.capacity)}${compare("Animals at end",s.animalReport.final,p.animalReport.final)}${compare("Animal deaths",s.animalReport.deaths,p.animalReport.deaths)}${compare("Food consumed by animals",s.animalReport.feed,p.animalReport.feed)}${compare("Animal food shortage",s.animalReport.feedMissing,p.animalReport.feedMissing)}${compare("Missing satiety points",s.hunger,p.hunger)}</table></div>
 <details open><summary>Animal output by species</summary>${animalProductionHTML(s,p)}<p>Units per live animal-day including juveniles, and estimated capacity tile-day (3 per animal); per labor hour includes allocated care and travel. Different products are not summed as if equally valuable. Carcass meat is manual recovery; acquisition, breeding and ascension costs are not assumed. External replacement, if enabled, does not equal ranch autonomy.</p></details>
 <p>Feeding: selects available recipes, prioritizing ingredient efficiency and avoiding high-risk dishes when possible. Grassy Gruel is an alternative; the Grass Eater doctrine removes negative effects. No scarecrow meat. Animals eat available grass before berries, pumpkins, cauliflower or beetroot; lack of food or care delays each collection. Each species has adjustable consumption, lifespan, meat and output. Pens require a closed perimeter with posts connected to both sides of the ranch, at least 8 free spaces and around 3 per animal (estimated maximum of 16 per ranch). <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/ranch-fence/" target="_blank" rel="noopener">Fence source</a> · <a href="https://www.destructoid.com/how-to-unlock-the-ranch-and-raise-livestock-in-cult-of-the-lamb-woolhaven/" target="_blank" rel="noopener">Post connection</a>. The model uses orthogonal logical-grid connections (diagonal in isometric view); followers pass through fences, plots and other ranch and farm items; only the Ranch I/II building blocks them. Fences still contain animals. Carcass meat is an assumption, not an official measurement. Scarecrows only protect crops.</p>
 ${p.hunger>.01?"<p class=\"sim-bad\">The proposal does not sustain the population in this scenario. Check seed stock, fuel, kitchen capacity, rates, external food and workload. Adjust real preparation time or capacity if kitchen is the bottleneck. 100% cannot be guaranteed when parameters make the scenario infeasible.</p>":"<p class=\"sim-good\">Satiety demand was met in this scenario; also check the test without external inputs and with configured recruitment, without mortality above.</p>"}
 ${p.warnings.length?"<details><summary>Proposal bottlenecks</summary><ul class=\"sim-list\">"+p.warnings.map(w=>'<li>'+w+'</li>').join('')+'</ul></details>':''}
 </div>`;
}

function overviewCharts(qs,names,checks=null){
 const styles=['current','protected','free'],colors=qs.length===2?['current','free']:styles;
 const m=(q,k)=>q.market?.[k]||0;
 const metrics=[
  ["Food demand met (cumulative)","% of satiety met over all simulated days",q=>q.foodDemand?100*q.foodServed/q.foodDemand:100,100,'%'],
  ["Food produced","Meals prepared",q=>q.gross.meal||0],
  ["Harvest produced","Units of cultivated foods including grass",q=>(q.gross.crop||0)+(q.farmReport.grassYield||0)],
  ["Plantables consumed","Food seeds + grass used for planting",q=>(q.consume.seed||0)+(q.farmReport.grassPlanted||0)],
  ["Plantables acquired","Seeds produced + purchased; grass harvested",q=>(q.gross.seed||0)+(q.market?.in?.seed||0)+(q.farmReport.grassYield||0)],
  ["Coins earned","Refining + surplus sales",q=>(q.gross.coin||0)+m(q,'income')],
  ["Coins used","Internal consumption, Helob and seed purchases",q=>(q.consume.coin||0)+m(q,'expense')],
  ["Devotion produced","Total over the period",q=>q.gross.devotion||0],
  ["Birth rate","Births per 100 residents per game day",q=>{const days=q.daily.reduce((n,d)=>n+d.p,0);return days?100*(q.demographic?.births||0)/days:0}],
  ["Children reaching adulthood","New workers from hatching",q=>q.demographic?.matured||0],
  ["Deaths","Followers lost",q=>q.demographic?.deaths||0],
  ["Sin produced","Total generated, not external supplies",q=>q.gross.sin||0],
  ["Sin used","Mating + ranch and other consumption",q=>q.consume.sin||0],
  ["Sin spent on followers","Mating",q=>q.demographic.sinMating||0],
  ["Sin spent on animals","Ranch reproduction",q=>q.demographic.sinRanch||0],
  ["Sin balance","Final stock including starting stock and external inputs",q=>q.stock.sin||0],
  ["Animals ascended","Eligible animals retired through ascension",q=>q.animalReport.ascended||0],
  ["Ascension meat","Meat generated by ascension",q=>q.animalReport.ascensionMeat||0],
  ["Ascension materials","Primary products recovered by ascension",q=>q.animalReport.ascensionProducts||0],
  ["Crusades completed","Completed run events",q=>q.crusades?.completed||0],
  ["Followers bought","Helob purchases",q=>q.crusades?.followersBought||0],
  ["Animals bought","Baraq purchases",q=>q.crusades?.animalsBought||0],
  ["Wool spent","Wool paid to Baraq",q=>q.crusades?.woolSpent||0],
  ["Final herd","Living ranch animals",q=>q.animalReport.final],
  ["Final population","Adults, elders and children",q=>q.daily.at(-1)?.p||0],
  ["Balanced production score","Weighted normalized output; higher is better",q=>resourceScore(q)],
  ["Peak herd","Largest living herd during the simulation",q=>q.animalReport.peak],
  ["Ranch capacity","Enclosed and fed animal spaces",q=>q.animalReport.capacity],
  ["Net resource units","Raw units for reference, not the optimization objective",q=>rawResourceTotal(q)],
  ["Structures","Number of structures",q=>q.os.length],
  ["Occupied tiles","Area occupied by structures",q=>occupiedSpaces(q.os)],
  ["Travel","Game hours",q=>q.travelTotal/60]
 ];
 const autonomy='<article class="overview-chart overview-autonomy"><h4>Self-sufficiency</h4><small>Fully supplied days · food, animal feed, herd replacement and winter fuel. A sustained result requires consecutive shortage-free days through the end of the simulation.</small>'+qs.map((q,i)=>{
  const check=checks?.[i]?.autonomy,a=check||autonomyCheck(q),both=check&&Object.hasOwn(check,'stressDay'),coverage=protectionReport(q.os).every(r=>r.covered>=r.total);
  const days=a.qualifiedDays??autonomyCheck(q).qualifiedDays,period=a.periodDays??q.D,pct=period?100*days/period:0,achieved=a.day!=null&&coverage;
  let status=achieved?'100% · Achieved from day '+a.day+(both?'':' (normal only)'):a.day!=null?'Food autonomy · Day '+a.day+' · incomplete protection':'Not achieved';
  return '<div class="overview-row autonomy-row"><div class="overview-label"><span>'+names[i]+'</span><strong>'+fmt(pct)+'% of days</strong></div><div class="overview-track" role="img" aria-label="'+names[i]+': '+fmt(pct)+' percent of days fully supplied"><i class="'+colors[i]+'" style="left:0;width:'+pct+'%"></i></div><div class="autonomy-status '+(achieved?'sim-good':'sim-warn')+'">'+status+'</div><small>'+(a.day!=null?'100% supplied from day '+a.day+' to '+q.D+' · ':'')+days+'/'+period+' fully supplied days · '+a.streak+' consecutive days (minimum '+a.minDays+') · '+(both?'normal + conservative calendars':'normal calendar only; conservative test not run')+'</small></div>';
 }).join('')+'<small>Not the same as cumulative satiety below. A partial percentage counts earlier shortages; 100% from the achievement day refers only to the sustained interval.</small></article>';
 const legend=qs.length>1?'<div class="overview-legend">'+names.map((n,i)=>'<span><i class="'+colors[i]+'"></i>'+n+'</span>').join('')+'</div>':'';
 return '<div class="overview-charts">'+legend+'<div class="overview-grid">'+autonomy+(metrics).map(([title,sub,calc,max,suffix=''])=>{
  const v=qs.map(q=>calc(q)),negative=Math.min(0,...v),positive=max??Math.max(0,...v),scale=Math.max(1,positive-negative),zero=(-negative/scale)*100;
  return '<article class="overview-chart"><h4>'+title+'</h4><small>'+sub+'</small>'+v.map((n,i)=>'<div class="overview-row"><div class="overview-label"><span>'+names[i]+'</span><strong>'+fmt(n)+suffix+'</strong></div><div class="overview-track" role="img" aria-label="'+names[i]+': '+fmt(n)+suffix+'"><i class="'+colors[i]+'" style="left:'+Math.max(0,(Math.min(n,0)-negative)/scale*100)+'%;width:'+Math.min(100,Math.abs(n)/scale*100)+'%"></i>'+(negative<0?'<b style="left:'+zero+'%"></b>':'')+'</div></div>').join('')+'</article>';
 }).join('')+"</div>"+demographyCharts(qs,names,colors)+herdTimeline(qs,names,colors)+sinTimeline(qs,names,colors)+productionChainReport(qs,names)+crusadeReport(qs,names)+"<p class=\"help\">Totals over the simulated period; each chart has its own scale. Trade acquisitions are not own production. Cumulative food coverage includes startup deficits. Sustained food autonomy is separate from population replacement and requires adequate food, feed, herd size and winter fuel in both calendars.</p></div>";
}
function demographyCharts(qs,names,colors){
 const max=Math.max(1,...qs.flatMap(q=>q.daily.map(d=>d.birthRate||0)));
 const series=qs.map((q,i)=>'<div class="demo-series"><strong>'+names[i]+'</strong><div class="demo-timeline" role="img" aria-label="'+names[i]+' daily birth rate">'+q.daily.map(d=>'<div title="Day '+d.day+' · '+fmt(d.birthRate||0)+' births / 100 residents"><i class="'+colors[i]+'" style="height:'+((d.birthRate||0)/max*100)+'%"></i></div>').join('')+'</div><small>Day 1 — '+q.D+' · peak scale '+fmt(max)+' / 100</small></div>').join('');
 return '<article class="overview-chart demo-chart"><h4>Daily birth rate</h4><small>Actual hatch events; recruits are not births. Same vertical scale across layouts.</small>'+series+'</article><details class="map-prod-farm"><summary><strong>Population and Sin details</strong></summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Metric</th>'+names.map(n=>'<th>'+n+'</th>').join('')+'</tr>'+[['Births','births'],['New adults','matured'],['External recruits','recruited'],['Deaths','deaths'],['Final adults','finalAdults'],['Final elders','finalElders'],['Final children','finalChildren'],['Mating attempts','attempts'],['Eggs produced','eggs'],['Sin from drinks','sinBar'],['Drinks brewed','drinks'],['Sin from drums','sinDrum'],['Sin from confessions','sinConfession'],['Sin from births','sinBirth'],['Sin spent on mating','sinMating'],['Sin spent on ranch','sinRanch'],['Rejuvenated elders','rejuvenated'],['Manual care minutes','playerMinutes'],['Unmet care minutes','careMissing']].map(([l,k])=>'<tr><th>'+l+'</th>'+qs.map(q=>'<td>'+fmt(q.demographic?.[k]||0)+'</td>').join('')+'</tr>').join('')+'<tr><th>Ranch offspring</th>'+qs.map(q=>'<td>'+fmt(q.animalReport.bred||0)+'</td>').join('')+'</tr></table></div></details>';
}
function herdTimeline(qs,names,colors){
 const max=Math.max(1,...qs.map(q=>q.animalReport.peak));
 const rows=qs.map((q,i)=>'<div class="demo-series"><strong>'+names[i]+' · '+q.animalReport.initial+' → '+q.animalReport.final+' · peak '+q.animalReport.peak+'</strong><div class="demo-timeline" role="img" aria-label="'+names[i]+' daily living herd">'+q.daily.map(d=>'<div title="Day '+d.day+' · '+d.herd+' animals"><i class="'+colors[i]+'" style="height:'+(d.herd/max*100)+'%"></i></div>').join('')+'</div><small>Day 1 — '+q.D+' · capacity '+q.animalReport.capacity+' · '+q.animalReport.purchased+' purchases · '+(q.animalReport.bred||0)+' births · '+q.animalReport.deaths+' natural/starvation deaths · '+(q.animalReport.ascended||0)+' ascended · '+q.animalReport.uncollected+' uncollected carcasses</small></div>').join('');
 return '<article class="overview-chart demo-chart"><h4>Living herd over time</h4><small>Shared scale: 0–'+max+' animals. Fixed mode replaces losses; automatic mode may grow.</small>'+rows+'</article>';
}
function sinTimeline(qs,names,colors){
 const max=Math.max(1,...qs.flatMap(q=>q.daily.map(d=>Math.max(d.sinStock||0,d.sinReserve||0))));
 return '<article class="overview-chart demo-chart"><h4>Sin reserve over time</h4><small>Daily available Sin; shared scale 0–'+fmt(max)+'. Hover or tap a day to see its reserve target.</small>'+qs.map((q,i)=>'<div class="demo-series"><strong>'+names[i]+' · final '+fmt(q.stock.sin)+'</strong><div class="demo-timeline" role="img" aria-label="'+names[i]+' Sin balance">'+q.daily.map(d=>'<div title="Day '+d.day+' · '+fmt(d.sinStock||0)+' Sin / target '+fmt(d.sinReserve||0)+'"><i class="'+colors[i]+'" style="height:'+((d.sinStock||0)/max*100)+'%"></i></div>').join('')+'</div><small>Generated '+fmt(q.gross.sin)+' · consumed '+fmt(q.consume.sin)+' · final reserve target '+fmt(q.daily.at(-1)?.sinReserve||0)+'</small></div>').join('')+'</article>';
}
function productionChainReport(qs,names){
 const sc=qs.map(chainScores);
 return '<details class="map-prod-farm"><summary><strong>Balanced production by chain</strong></summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Chain · weight</th>'+names.map(n=>'<th>'+n+'</th>').join('')+'</tr>'+productionTiers.map((t,i)=>'<tr><th>'+t.name+' · '+t.weight+'</th>'+sc.map(a=>'<td>'+fmt(a[i].score)+'</td>').join('')+'</tr>').join('')+'<tr><th>Total weighted score</th>'+qs.map(q=>'<td>'+fmt(resourceScore(q))+'</td>').join('')+'</tr></table></div><p>Net units per day normalized to reference rates; diminishing returns encourage diversification. Food autonomy and required protections are evaluated before production. Units and rates are still shown in the production report.</p></details>';
}
function crusadeReport(qs,names){
 const rows=[['Completed crusades','completed'],['Helob refreshes','helobOffers'],['Followers purchased','followersBought'],['Followers rescued','followersRescued'],['Followers arriving next day','pendingFollowers'],['Coins spent at Helob','coinsSpent'],['Matching Baraq offers','baraqOffers'],['Animals purchased','animalsBought'],['Wool spent at Baraq','woolSpent']];
 return '<details class="map-prod-farm"><summary><strong>Crusades and merchant purchases</strong></summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Metric</th>'+names.map(n=>'<th>'+n+'</th>').join('')+'</tr>'+rows.map(([l,k])=>'<tr><th>'+l+'</th>'+qs.map(q=>'<td>'+fmt(q.crusades?.[k]||0)+'</td>').join('')+'</tr>').join('')+'</table></div><p>Purchases consume actual currency after essential meals; no guaranteed purchase on each refresh. Rescues are external recruits and arrive next day. Prices and matching stock are configurable assumptions.</p>'+qs.map((q,i)=>'<details><summary>'+names[i]+' · daily transactions</summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Day</th><th>Runs</th><th>Followers bought</th><th>Rescued</th><th>Animals bought</th><th>Coins</th><th>Wool</th></tr>'+q.crusades.days.map(d=>'<tr>'+[d.day,d.runs,d.helob,d.rescued,d.animals,d.coins,d.wool].map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('')+'</table></div></details>').join('')+'</details>';
}
function marketReport(q){
 const m=q.market;if(!m?.enabled)return '';
 const rows=[...Object.entries(m.sold).map(([r,n])=>[RES[r],"Sale",n]),...Object.entries(m.bought).map(([r,n])=>[RES[r],"Purchase",n])];
 return "<details class=\"map-prod-farm\"><summary><strong>Trade · seeds and surplus</strong></summary><p>"+m.visits+' visitas · '+fmt(m.income)+' moedas recebidas · '+fmt(m.expense)+' moedas gastas · '+fmt(q.stock.coin)+" coins in final balance.</p>"+(rows.length?"<div class=\"sim-table-wrap\"><table class=\"sim-table\"><tr><th>Item</th><th>Transaction</th><th>Units</th></tr>"+rows.map(([r,op,n])=>'<tr><td>'+r+'</td><td>'+op+'</td><td>'+fmt(n)+'</td></tr>').join('')+'</table></div>':"<p>No necessary or affordable transactions in this scenario.</p>")+"<p>Trade is not gross production or free input. Final balance = initial + output − use + external inputs + purchases/revenue − sales/expenses.</p></details>";
}
function comparisonReport(s,locked,free,meta){
 const protectedN=s.os.filter(o=>o.protected).length,scenarios=protectedN?[s,locked.result,free.result]:[s,free.result],names=protectedN?["Current","Optimized with locks","Optimized without locks"]:["Current","Optimized"];
 const pct=q=>q.foodDemand?100*q.foodServed/q.foodDemand:100, moved=q=>q.os.filter(o=>{let a=s.os.find(p=>p.id===o.id);return a&&(a.x!==o.x||a.y!==o.y)}).length;
 const resources=Object.keys(RES).filter(r=>priorities().includes(r)||scenarios.some(q=>q.gross[r]||q.consume[r]||q.stock[r]||q.external[r]));
 const row=(label,f)=>'<tr><th>'+label+'</th>'+scenarios.map((q,i)=>'<td>'+f(q,i)+'</td>').join('')+'</tr>';
 const reportsByScenario=scenarios.map(q=>protectionReport(q.os));const checks=protectedN?[meta?.base,locked,free]:[meta?.base,free],days=(q,i)=>q?.autonomy?.day==null?"Not demonstrated":reportsByScenario[i].some(r=>r.covered<r.total)?"Day "+q.autonomy.day+" · incomplete protection":"Day "+q.autonomy.day;
 return `<div class="sim-card" id="simCompare"><h3>Layout comparison</h3><p>${s.followers} followers · ${s.D} days · same calendar, specified starting stock, rates, animals and dependency chain. ${s.os.length?"Proposals consider initial quantities and selected mode; they can add structures if self-sufficiency is enabled.":"Empty map: proposals start from specified initial structures and selected mode."} ${protectedN} locked structure(s).</p>
 <div class="comparison-maps"><div><h4>Current layout</h4><canvas id="simCurrentMap" class="sim-map" aria-label="Current layout"></canvas>${previewTools()}</div>${protectedN?`<div><h4>Optimal layout with locks</h4><canvas id="simBaseMap" class="sim-map" aria-label="Optimized layout with locks"></canvas>${previewTools()}<button class="sim-run" type="button" id="simApplyBase" ${locked.result.os.length||locked.plan?.allowChanges?'':'disabled'}>Apply layout with locks</button><p>Locked structures stay in their original positions. You can undo.</p><p class="sim-apply-feedback" id="simApplyBaseFeedback" role="status" hidden></p></div>`:''}<div><h4>${protectedN?"Optimal layout without locks":"Optimal layout"}</h4><canvas id="simFreeMap" class="sim-map" aria-label="Optimized layout without locks"></canvas>${previewTools()}<button class="sim-run" type="button" id="simApplyFree" ${free.result.os.length||free.plan?.allowChanges?'':'disabled'}>${protectedN?"Apply optimal layout without locks":"Apply optimal layout"}</button>${protectedN?"<p>Locked positions may change; locks are retained at the new positions.</p>":''}<p class="sim-apply-feedback" id="simApplyFreeFeedback" role="status" hidden></p><div class="sim-apply-confirm" id="simApplyFreeConfirm" hidden><p id="simApplyFreeMessage"></p><div><button type="button" class="active" id="simApplyFreeYes">Confirm and apply</button><button type="button" id="simApplyFreeNo">Cancel</button></div></div></div></div>
 <details class="sim-detail-fold"><summary>Comparison details · metrics and resources</summary>
 <div class="sim-table-wrap"><table class="sim-table compare-table"><thead><tr><th>Metric</th>${names.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>
 ${row("Structures",q=>q.os.length)}${row("Protective structures",q=>q.os.filter(o=>protectionIds.has(o.type)).length)}${row("Grass harvested",q=>fmt(q.farmReport.grassYield))}${row("Grass used for planting",q=>fmt(q.farmReport.grassPlanted))}${row("Occupied tiles",q=>occupiedSpaces(q.os))}${row("Balanced production score",q=>fmt(resourceScore(q)))}${row("Net resources (units)",q=>fmt(rawResourceTotal(q)))}${row("Structures moved",q=>moved(q))}${row("New structures",q=>q.os.filter(o=>!s.os.some(p=>p.id===o.id)).length)}${row("Structures removed",q=>s.os.filter(o=>!q.os.some(p=>p.id===o.id)).length)}${row("Satiety met",q=>fmt(pct(q))+'%')}${row("Sustained autonomy*",(q,i)=>days(checks[i],i))}${row("Missing satiety points",q=>fmt(q.hunger))}${row("Travel hours",q=>fmt(q.travelTotal/60))}${row("Ranch capacity",q=>fmt(q.animalReport.capacity))}${row("Days with fueled furnace",q=>q.fuelDays+'/'+q.winterDays)}${row("Devotion/day",q=>fmt(q.gross.devotion/q.D))}${cfg.marketEnabled?row("Coins received from sales",q=>fmt(q.market.income))+row("Coins spent on seeds",q=>fmt(q.market.expense))+row("Seeds purchased",q=>fmt(Object.values(q.market.bought).reduce((a,b)=>a+b,0)))+row("Final coin balance",q=>fmt(q.stock.coin)):''}
 </tbody></table></div>
 ${cfg.marketEnabled?scenarios.map((q,i)=>'<h4>'+names[i]+" · trade</h4>"+marketReport(q)).join(''):''}
 <label class="sim-field">Production by resource<select id="simCompareMetric"><option value="net">Net per day</option><option value="gross">Gross per day</option><option value="total">Net over period</option><option value="stock">Final balance</option></select></label><div class="sim-table-wrap"><table class="sim-table compare-table"><thead><tr><th>Resource</th>${names.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody id="simCompareRows"></tbody></table></div>
 <p>* Autonomy tested without external inputs or initial food stock, without mortality and with configured recruitment, requiring consecutive days without deficit. The algorithm compares ${meta?.examined??1} distinct arrangements by heuristic search; it does not prove a global optimum. A scenario can retain original positions if no alternative improves ranking. Production ranking uses normalized net resource balances and weighted chain utility, deducting sold materials and excluding purchases as production; it does not represent economic value. Building costs are not deducted (no verified cost table).</p>
 ${[...new Set([...(locked.plan?.warnings||[]),...(free.plan?.warnings||[])])].map(w=>'<p class="sim-warn">'+escText(w)+'</p>').join('')}<p class="help">The search also compares production chain clusters with shared coverage; protection is recalculated after moves, separately for base and Woolhaven. Self-sufficiency is a search goal, not a guarantee: when stocks, time, space or rates prevent demand being met, deficits remain visible.</p><h4>Protection and coverage</h4><div class="sim-table-wrap"><table class="sim-table"><tr><th>Coverage</th>${names.map(n=>'<th>'+n+'</th>').join('')}</tr>${PROTECTION_GROUPS.map(g=>{let reports=reportsByScenario.map(rows=>rows.find(r=>r.id===g.id));return '<tr><td>'+g.name+'</td>'+reports.map(r=>'<td>'+(r?r.covered+'/'+r.total:'—')+'</td>').join('')+'</tr>'}).join('')}</table></div>

 <details><summary>Changes by structure type</summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Structure</th>${protectedN?"<th>With locks</th>":''}<th>Optimized${protectedN?" without locks":''}</th></tr>${[...new Set(scenarios.flatMap(q=>q.os.map(o=>o.type)))].map(id=>{const orig=s.os.filter(o=>o.type===id),diff=q=>{const now=q.os.filter(o=>o.type===id),added=now.filter(o=>!orig.some(p=>p.id===o.id)).length,removed=orig.filter(o=>!now.some(p=>p.id===o.id)).length,moved=now.filter(o=>orig.some(p=>p.id===o.id&&(p.x!==o.x||p.y!==o.y))).length;return {added,removed,moved,text:[added?('+'+added+" new"):'',removed?('−'+removed+' removida(s)'):'',moved?(moved+" moved"):''].filter(Boolean).join(' · ')||"No changes"}};const a=diff(locked.result),b=diff(free.result);return a.added||a.removed||a.moved||b.added||b.removed||b.moved?'<tr><td>'+escText(type(id)?.name||id)+'</td>'+ (protectedN?'<td>'+a.text+'</td>':'')+'<td>'+b.text+'</td></tr>':''}).join('')}</table></div><p>Moved: existing structures reused. New: additional units tested separately. They are included only if they improve ranking compared with tested repositioning alternatives.</p></details><p>Closed pens move together with ranch, fences and interior items. A lock inside this group keeps the entire pen immobile to avoid breaking the fence. Structures outside the visible area are not changed.</p></details>
 </div>`;
}
function bindComparison(s,p,f){
 const qs=s.os.some(o=>o.protected)?[s,p,f]:[s,f],select=$s('simCompareMetric'),rows=$s('simCompareRows');
 const render=()=>{const mode=select.value;rows.innerHTML=Object.keys(RES).map(r=>{if(!priorities().includes(r)&&!qs.some(q=>q.gross[r]||q.consume[r]||q.stock[r]||q.external[r]))return '';return '<tr><td>'+RES[r]+'</td>'+qs.map(q=>{const net=q.gross[r]-q.consume[r],v=mode==='stock'?q.stock[r]:mode==='gross'?q.gross[r]/q.D:mode==='total'?net:net/q.D;return '<td class="'+(v<-.001?'sim-bad':'')+'">'+fmt(v)+'</td>'}).join('')+'</tr>'}).join('')};select.onchange=render;render();
}

function layoutSignature(){
 return JSON.stringify([state.phase,state.objects.filter(o=>!isFloor(o)).map(o=>[o.id,o.type,o.x,o.y,o.w,o.h,!!o.protected]),state.measurements]);
}
function applyFeedback(respect,message){
 const box=$s(respect?'simApplyBaseFeedback':'simApplyFreeFeedback');
 if(box){box.hidden=false;box.textContent=message}
}
function prepareLayoutApplication(respect){
 if(!proposal||!proposedResult||!freeResult)return {error:"Run the simulation before applying."};
 if(simulationLayoutSignature!==layoutSignature())return {error:"The map changed after simulation. Return to settings and simulate again."};
 const plan=respect?proposal:(comparisonMeta?.freeBest?.plan||proposal);
 const result=respect?proposedResult:freeResult;
 if(!plan?.os||(!plan.os.length&&!plan.allowChanges))return {error:"The proposal is empty."};
 const current=objs(),byId=new Map(current.map(o=>[o.id,o])),hidden=state.objects.filter(o=>!visible(o)||isFloor(o));
 if(plan.inventory&&!(plan.allowChanges?changedPlanValid(current,plan.os,respect):inventoryValid(current,plan.os,respect)))return {error:"The proposal does not preserve inventory or required positions. Simulate again."};
 if(!plan.inventory&&current.length)return {error:"The initial layout is intended for an empty map. Simulate again."};
 const occupied=new Set(hidden.filter(o=>!isFloor(o)).flatMap(cells)),groups=new Set(hidden.map(o=>uniqueGroup(o.type)).filter(Boolean));
 const ids=new Set(hidden.map(o=>o.id)),next=[];
 for(const o of plan.os){
  const t=type(o.type),g=uniqueGroup(o.type),old=byId.get(o.id);
  if(!placeable(t)||!validDims(o)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||!((o.w===t.w&&o.h===t.h)||(o.w===t.h&&o.h===t.w)))return {error:"A building has invalid dimensions. Review measurements and simulate again."};
  if(g&&groups.has(g))return {error:"The proposal contains an existing unique structure, possibly in the hidden area. Show all terrain and simulate again."};
  const ks=cells(o);if(!visible(o)||ks.some(k=>occupied.has(k)))return {error:"The proposal conflicts with another structure or the terrain boundary. Show all terrain and simulate again."};
  let id=o.id;if(!plan.inventory){let n=next.length;do{id='sim-'+Date.now().toString(36)+'-'+n++}while(ids.has(id))}
  if(ids.has(id))return {error:"Duplicate identifier. Simulate again."};
  ids.add(id);if(g)groups.add(g);ks.forEach(k=>occupied.add(k));
  next.push({...o,id,protected:!!old?.protected});
 }
 const moved=plan.inventory?next.filter(o=>{const old=byId.get(o.id);return old&&(old.x!==o.x||old.y!==o.y)}):[];
 return {next:[...hidden,...next],result,moved:moved.length,protectedMoved:moved.filter(o=>o.protected).length,paramsMatch:simulationSignature===mapSignature()};
}
function applyRecommendedLayout(respect,confirmed=false){
 const prepared=prepareLayoutApplication(respect);
 const confirmation=$s('simApplyFreeConfirm');
 if(prepared.error){if(confirmation)confirmation.hidden=true;applyFeedback(respect,prepared.error);return false}
 if(!respect&&prepared.protectedMoved&&!confirmed){
  $s('simApplyFreeMessage').textContent=prepared.protectedMoved+" locked structure(s) will move. Locks will remain marked. Apply anyway?";
  confirmation.hidden=false;return false;
 }
 if(confirmation)confirmation.hidden=true;
 checkpoint();state.objects=prepared.next;cfg.structureOverrides={};persist();updateStructureInputs();
 protectMode=false;selectedType=null;selectedId=null;detailType=null;drag=null;hover=null;
 // Commit the geometry before refreshing optional report/UI. No native alert/confirm.
 sync();
 dialog.close();
 const name=respect?"Layout with locks":"Optimal layout without locks";
 status(name+' aplicado · '+(prepared.moved?prepared.moved+" structure(s) moved.":"Positions updated.")+" Use Undo to go back.");
 if(prepared.paramsMatch){try{showMapProduction(prepared.result)}catch(e){console.error("Production summary:",e);scheduleMapProduction()}}
 else scheduleMapProduction();
 requestAnimationFrame(()=>board.scrollIntoView({block:'center',behavior:'auto'}));
 return true;
}
function bindLayoutApply(){
 if($s('simApplyBase'))$s('simApplyBase').onclick=()=>applyRecommendedLayout(true);
 $s('simApplyFree').onclick=()=>applyRecommendedLayout(false);
 $s('simApplyFreeYes').onclick=()=>applyRecommendedLayout(false,true);
 $s('simApplyFreeNo').onclick=()=>{$s('simApplyFreeConfirm').hidden=true};
}
function calculateLayouts(onStage=()=>{}){
 const original=objs().map(o=>({...o})),hasLocks=original.some(o=>o.protected);
 onStage('current',"Calculating current layout production",0);
 let current=synth(cfg.followers,{os:original,stock:scenarioStock(),progress:(day,D)=>onStage('current',"Simulating day "+day+" of "+D,day/D)}),locked,free,meta=null;
 onStage('current',"Current layout complete",1);
 if(original.length||Object.values(cfg.structureOverrides).some(n=>Number(n)>0)||!cfg.autoSustain||state.objects.some(o=>!visible(o)&&!isFloor(o))){
  meta=optimizeInventory(original,current,onStage);locked=meta.protectedBest;free=meta.freeBest;
 } else {
  onStage('free',"Preparing initial layout",0);
  const optimized=optimizeBase((label,f)=>onStage('free',label,f));
  locked=free={plan:optimized.plan,result:optimized.result,autonomy:optimized.plan.foodCheck.autonomy};
  onStage('free',"Initial layout complete",1);
 }
 onStage('report',"Preparing charts and reports",0);
 const suggestions=current.os.length?recommendations(current).filter(r=>!r.existing?.protected&&(cfg.autoSustain||r.existing)):[];
 const selected=priorities().filter(r=>[current,locked.result,free.result].some(q=>q.gross[r]||q.consume[r]||q.stock[r]||q.external[r])),shown=Object.keys(RES).filter(r=>selected.includes(r)||current.gross[r]||current.consume[r]||current.external[r]||current.stock[r]||current.unmet[r]);
 const pop=cfg.comparePopulation?populationData(current.os.length?current:locked.result,selected,shown,scenarioStock()):null;
 for(const q of [current,locked.result,free.result,...(pop?.scenarios||[])])q.net.release();
 const pack=q=>{if(!q)return null;const {net,get,...plain}=q;return plain};
 const packPlan=plan=>plan.foodCheck?{...plan,foodCheck:{...plan.foodCheck,stress:pack(plan.foodCheck.stress)}}:plan;
 const packCandidate=c=>({plan:packPlan(c.plan),result:pack(c.result),autonomy:c.autonomy});
 return {current:pack(current),locked:packCandidate(locked),free:packCandidate(free),hasLocks,suggestions,selected,shown,meta:meta?{base:{autonomy:meta.base.autonomy},examined:meta.examined}:null,pop:pop?{...pop,met:undefined,scenarios:pop.scenarios.map(pack),satisfactory:pack(pop.satisfactory)}:null};
}
function run(payload=calculateLayouts()){
 const {current,locked,free,hasLocks,suggestions,selected,shown,pop,meta}=payload;
 last=current;proposal=locked.plan;proposedResult=locked.result;freeResult=free.result;comparisonMeta={...meta,freeBest:free,hasLocks};
 recs=suggestions;focusRec=0;
 showMapProduction(last);simulationSignature=mapSignature();simulationLayoutSignature=layoutSignature();let s=last;let totalReach=selected.filter(r=>s.gross[r]-s.consume[r]>0).length;
 const kpi=(v,l)=>`<div class="sim-kpi"><strong>${v}</strong><small>${l}</small></div>`;
 $s('simResults').innerHTML=`<div class="sim-result-heading"><div><h3>Overview</h3><p>${s.os.length} structures in layout · ${s.followers} followers · ${s.D} game days</p></div><button id="simJumpRecs">View suggestions on the map</button></div>
 ${overviewCharts(hasLocks?[s,proposedResult,freeResult]:[s,freeResult],hasLocks?["Current","With locks","Without locks"]:["Current","Optimized"],hasLocks?[meta?.base,locked,free]:[meta?.base,free])}
 ${!hasLocks?"<p class=\"help\">No locked structures: the locked scenario was skipped because it is equivalent to the optimized layout.</p>":''}
 ${s.os.length===0?`<div class="sim-empty"><strong>Your layout is empty.</strong><p>The current scenario remains empty: no building will be added to the map until you apply the suggestion.</p>${proposal.os.length?`<p>Recommended initial layout: <strong>${proposal.os.length} structures</strong> · satiety met: ${fmt(proposedResult.foodDemand?100*proposedResult.foodServed/proposedResult.foodDemand:100)}%. Check the results and proposed map.</p><button id="simStartRec" class="active">View full base layout</button> <button id="simStartApply" class="sim-run" type="button">Apply initial layout</button><p id="simStartFeedback" role="status" hidden></p>`:`<p>${cfg.autoSustain?"No valid structures could be placed. Check unlocked area and dimensions.":"Self-sufficiency is disabled and no initial structures were specified. Enable it or enter quantities to generate a layout."}</p>`}</div>`:''}
 ${comparisonReport(s,locked,free,comparisonMeta)}<details class="sim-detail-fold sim-card"><summary>Technical simulation details</summary>${!proposal.foodCheck?'':baseReport(s,proposedResult,proposal).replace(/<canvas id="simBaseMap"[\s\S]*?<details open>/,'<details open>')}
 <div class="sim-note"><strong>Estimated scenario · unofficial.</strong> Community rates and editable parameters. Resources count only visible layout structures; stock and external inputs are separate. Recommendations are heuristic, not a guaranteed global optimum.</div>
 <div class="sim-stats">${kpi(totalReach+'/'+selected.length,"Productive resources with net gains")}${kpi(fmt(s.workH)+' h',"Available work / follower / day")}${kpi(fmt(s.labor/60)+' h',"Hours allocated to production over period")}${kpi(fmt(s.service/60)+' h',"Service and maintenance hours")}${kpi(fmt(s.travelTotal/60)+' h',"Travel (game h)")}${kpi(fmt(s.hunger),"Missing satiety points")}${kpi(fmt(s.gross.devotion),"Devotion generated")}${kpi(fmt(s.worship/60)+' h',"Worship hours")}${kpi(s.winterDays+'/'+s.D,"Winter days")}</div>
 <div class="sim-card"><h3>Production in ${s.D} game day(s)</h3><div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Resource</th><th>Gross</th><th>Used</th><th>Net</th><th>External input</th><th>Final balance</th><th>Allocation</th></tr></thead><tbody>${shown.map(r=>{let n=s.gross[r]-s.consume[r];return `<tr><td>${RES[r]}</td><td>${fmt(s.gross[r])}</td><td>${fmt(s.consume[r])}</td><td class="${n<0?'sim-bad':'sim-good'}">${fmt(n)}<small> · ${fmt(n/s.D)}/day</small></td><td>${fmt(s.external[r])}</td><td>${fmt(s.stock[r])}</td><td>${selected.includes(r)?"Yes":r==='devotion'?"Surplus":'—'}</td></tr>`}).join('')}</tbody></table></div><p>Net = structure output − consumption. Final balance includes starting stock, external inputs and trade transactions. Net gain deducts internal consumption; allocation follows resource chain dependencies.</p></div>
 <div class="sim-card"><h3>Calendar and daily progression</h3><div class="sim-season-strip">${s.daily.map(d=>`<span class="${d.cold?'cold':'warm'}" title="Day ${d.day} · ${d.cold?(d.warm?"Winter, fueled furnace":"Winter, insufficient fuel"):"No winter"}">${d.day}</span>`).join('')}</div><p><span class="sim-cold-label">■ Winter</span> · <span class="sim-warm-label">■ No winter</span> · ${s.fuelDays}/${s.winterDays} cold days with fueled furnace. All populations use the same sequence generated by the calendar seed. Fuel is consumed at the start of the day; production replenishes stocks for subsequent days.</p><details><summary>Production by season and day</summary><div class="sim-table-wrap"><table class="sim-table"><tr><th>Resource</th><th>Winter / day</th><th>No winter / day</th></tr>${[...new Set([...selected,'meal','rot','devotion'])].map(r=>`<tr><td>${RES[r]}</td><td>${s.winterDays?fmt(s.seasonGross.cold[r]/s.winterDays):'—'}</td><td>${s.D-s.winterDays?fmt(s.seasonGross.warm[r]/(s.D-s.winterDays)):'—'}</td></tr>`).join('')}</table></div><div class="sim-table-wrap"><table class="sim-table"><tr><th>Day</th><th>Season</th><th>Followers</th>${selected.map(r=>'<th>'+RES[r]+'</th>').join('')}<th>Devotion</th><th>Rotburn stock</th><th>Missing satiety points</th></tr>${s.daily.map(d=>`<tr><td>${d.day}</td><td>${d.cold?"Winter":"No winter"}</td><td>${fmt(d.p)}</td>${selected.map(r=>'<td>'+fmt(d.delta[r])+'</td>').join('')}<td>${fmt(d.delta.devotion)}</td><td>${fmt(d.rot)}</td><td>${fmt(d.short)}</td></tr>`).join('')}</table></div></details></div>
 <div class="sim-card"><h3>Automatic professions</h3><p>Time allocated over the period and equivalent full-shift followers, averaged per day.</p><div class="sim-table-wrap"><table class="sim-table"><tr><th>Profession</th><th>Hours</th><th>Equivalent followers/day</th></tr>${Object.entries(s.professions).sort((a,b)=>b[1]-a[1]).map(([p,m])=>`<tr><td>${p}</td><td>${fmt(m/60)}</td><td>${fmt(s.workH?m/(s.workH*60*s.D):0)}</td></tr>`).join('')}</table></div><p>Not fixed individuals: the model redistributes time each day. Surplus goes to devotion up to shrine slots and capacity.</p></div>
 <div class="sim-card" ${cfg.comparePopulation?'':'hidden'}><h3>Production by follower count</h3><p>${s.os.length?"Current layout":"Recommended layout (current map empty)"} · same initial stock in every scenario.</p><label class="sim-field sim-pop-metric">Show<select id="simPopMetric"><option value="net">Net production</option><option value="gross">Gross production</option><option value="per">Net production per initial follower</option></select></label><div id="simPopResult"></div></div>
 <div class="sim-card"><h3>Routine, protection and bottlenecks</h3><p>Grass: ${fmt(s.farmReport.grassPlanted)} plantings · ${fmt(s.farmReport.grassHarvests)} harvests · ${fmt(s.farmReport.grassYield)} units produced · ${fmt(s.stock.grass)} in final stock (desired reserve: ${fmt(cfg.grassReserve)}).</p><div class="sim-split"><div><h4>Cult care</h4><ul class="sim-list"><li>Cleaning: ${fmt(s.cleanTotal/60)} h required</li><li>Body collection: ${fmt(s.bodyTotal/60)} h · ${fmt(s.deathTotal)} expected deaths</li><li>Maintenance: ${fmt(s.repairTime/60)} h reservadas · ${fmt(s.maintenance)} equivalent repair cycles</li><li>Remaining capacity after production, services and worship: ${fmt(Math.max(0,s.hours-s.labor-s.service-s.worship)/60)} h</li></ul></div><div><h4>Layout coverage</h4><ul class="sim-list"><li>Farming Station II: ${s.coverage.farm}/${s.plots.length} canteiros</li><li>Scarecrows: ${s.coverage.birds}/${s.plots.length}</li><li>Growth totems: ${s.coverage.growth}/${s.plots.length}</li><li>Local heat: ${s.coverage.heat}/${new Set(s.jobs.map(j=>j.o.id)).size} production stations</li><li>Lightning rods: ${s.coverage.lightning}/${new Set(s.jobs.map(j=>j.o.id)).size}</li><li>Trap: ${s.coverage.wolf}/${s.ranches.length} ranches</li></ul></div></div><h4>Warnings</h4><ul class="sim-list">${[...s.warnings,...Object.keys(s.unmet).filter(r=>s.unmet[r]>.01&&r!=='meal').map(r=>"Input pressure: "+RES[r]+" (request deficits over scenario).")].map(w=>'<li>'+w+'</li>').join('')||"<li>No bottlenecks identified under current parameters.</li>"}</ul></div>
 <div class="sim-card" id="simRecSection"><h3>Where to place</h3><p>Select a suggestion to locate it. The gold tile shows the suggested position; applying changes only the indicated structure and can be undone.</p><canvas id="simMap" class="sim-map" aria-label="Position suggestion map"></canvas>${previewTools()}<div id="simRecList">${recs.map((r,i)=>`<div class="sim-rec"><div><b>${r.existing?"Move":"Add"} ${r.name}</b><p>${r.reason}</p><small>x ${r.o.x+1}, y ${r.o.y+1} · ${r.o.w} × ${r.o.h}</small></div><div class="sim-rec-actions"><button data-focus="${i}">Locate</button><button data-apply="${i}">Apply</button></div></div>`).join('')||"<p>No suggestions for current priorities and layout.</p>"}</div><p>Searches valid positions, proximity and target coverage. Does not guarantee every follower path stays clear: recalculate after applying. Original map unchanged.</p></div>
 <div class="sim-card"><h3>Workstations</h3><div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Season</th><th>Resource</th><th>Route*</th><th>Travel/day (game)</th><th>Travel/day (real)</th><th>Production</th></tr></thead><tbody>${s.jobs.map(j=>`<tr><td>${type(j.o.type).name} · ${j.o.x+1},${j.o.y+1}</td><td>${RES[j.out]}</td><td>${Number.isFinite(j.dist)?fmt(j.dist):"Blocked"}</td><td>${fmt(j.travel)} min</td><td>${fmt(j.travel*moveCalibration().day*60/1440)} s</td><td>${fmt(j.actual)}</td></tr>`).join('')||"<tr><td colspan=\"6\">Add structures to the planner.</td></tr>"}</tbody></table></div><p>* Paths across walkable tiles. According to player testing, only temple, missionary, confession booth, ranch building, refinery, morgue, drinkhouse, knucklebones table and hot spring block followers; all other structures are walkable. Nearest bed and nearest dependency are used when present. Uses four orthogonal logical-grid neighbors; illustrative bridge is walkable. Building entrances are approximated on all sides. Calibrated speed: ${moveText()} Real-to-game clock conversion is linear in the model.</p></div>
 <div class="sim-card"><details><summary>Methodology and sources</summary><p><a href="https://teemo.dev/game-design/cult-of-the-lamb/systems/buildings-rooms-and-resources-reference/" target="_blank" rel="noopener">Community building reference (v1.5.25)</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/refinery/" target="_blank" rel="noopener">Refinery recipes</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/rotburn-mine/" target="_blank" rel="noopener">Rotburn Mine</a>.</p><p>Lumberyard and mine I: 10/day and capacity 50; II: 16/day and capacity 100, per community research. Rotburn Mine II: tier II rates and capacity assumed by analogy. Refinery I/II: 9.375/12.5 recipes/day; gold bar twice as fast; coins yield 5 per recipe. Nominal rates are reduced by available time and travel. Farming, ranch, kitchen, composting, feeding, speed, break time, death, repairs and fuel consumption are editable assumptions. Totem +33%, propaganda +20%, 1 bar/3 days. Fueled furnace enables heaters globally; 15×15 local thawing, no furnace-heater proximity requirement. Local ranges are restricted to their own area (base or Woolhaven): they do not cross the bridge. Ranges follow the player-confirmed catalog.</p><p>Fractional daily flow model: does not reproduce AI, schedules, precise queues, weather events, exact pen mechanics, faith, illness, accidents, real automation or work tent connections. Hunger and death effects are not invented: food shortages are flagged and population reduced by configured rates. Queues and collection are replenished if enabled; service time is reserved even without structures. Seed, fuel, food and recipe stocks may limit production. Construction costs excluded. Medic and transporter reserve configurable time with available buildings; exact healing and connections are not simulated. Probabilistic calendar uses configurable daily chance and uniformly sampled duration; not an official distribution. <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/shrine/" target="_blank" rel="noopener">Shrine</a> · <a href="https://teemo.dev/game-design/cult-of-the-lamb/wiki/buildings/weather-vane/" target="_blank" rel="noopener">Weather indicator</a> · <a href="https://www.reddit.com/r/CultOfTheLamb/comments/1qzz2fn" target="_blank" rel="noopener">5 + 5 day cycle report</a>. Does not simulate manual harvesting, fishing, missions, crusade loot, lightning collection or gold, glowing and devotion fertilizer effects. Ranch and follower breeding are estimated. Crusade events and purchases use the configured schedule, actual currency and available capacity.</p></details></div></details>`;
 bindLayoutApply();
 const comparison=pop?{...pop,met:q=>selected.filter(r=>q.gross[r]-q.consume[r]>1e-9).length}:null;
 const drawPopulation=()=>{$s('simPopResult').innerHTML=comparison?populationTable(comparison,selected):"<p>Comparison disabled. Enable in Advanced settings.</p>"};
 $s('simPopMetric').value=cfg.popMetric;
 $s('simPopMetric').onchange=e=>{cfg.popMetric=e.target.value;persist();drawPopulation()};
 $s('simPopResult').onclick=e=>{if(e.target.dataset.popUse!==undefined){cfg.followers=Number(e.target.dataset.popUse);$s('simMain').querySelector('[data-cfg="followers"]').value=cfg.followers;$s('simStatus').textContent="Population changed · click Simulate";persist();dialog.close();feedback("Parameters changed. Click Simulate.")}};
 drawPopulation();bindComparison(s,proposedResult,freeResult);
 $s('simJumpRecs').onclick=()=>{if(!s.os.length)$s('simCompare').scrollIntoView({block:'start',behavior:'smooth'});else {$s('simRecSection')?.closest('.sim-detail-fold')?.setAttribute('open','');jumpRecommendations()}};
 if($s('simStartRec'))$s('simStartRec').onclick=()=>($s('simBaseMap')||$s('simFreeMap'))?.scrollIntoView({block:'center',behavior:'smooth'});
 if($s('simStartApply'))$s('simStartApply').onclick=()=>{if(!applyRecommendedLayout(hasLocks)){const msg=$s(hasLocks?'simApplyBaseFeedback':'simApplyFreeFeedback'),out=$s('simStartFeedback');out.hidden=false;out.textContent=msg?.textContent||"Could not apply proposal.";}};
 $s('simRecList').onclick=e=>{let t=e.target;if(t.dataset.focus!==undefined){focusRec=+t.dataset.focus;mapDraw()}if(t.dataset.apply!==undefined){let r=recs[+t.dataset.apply];if(simulationSignature!==mapSignature()||!r||state.objects.find(o=>o.id===r.existing?.id)?.protected||!valid(r.o,r.existing?.id)){alert("Position unavailable. Recalculate.");return}checkpoint();if(r.existing){let o=state.objects.find(o=>o.id===r.existing.id);if(o)Object.assign(o,{x:r.o.x,y:r.o.y})}else{let id=globalThis.crypto?.randomUUID?.()||'sim-'+Date.now();state.objects.push({...r.o,id});}sync();$s('simStatus').textContent="Layout changed · click Simulate";$s('simMainFold').open=true;$s('simMainFold').scrollIntoView({block:'start',behavior:'smooth'})}};
 for(const d of $s('simResults').querySelectorAll('details'))d.addEventListener('toggle',()=>{if(d.open)requestAnimationFrame(mapDraw)});
 requestAnimationFrame(mapDraw);
}
// Below-map report always describes the current layout, not a previous
// proposal. It is recomputed from the persisted layout/config on reload,
// and debounced after edits; the optimizer itself is not rerun.
let mapProductionTimer=0,mapProductionKey='';
function mapSignature(){return JSON.stringify([state.phase,objs().map(o=>[o.id,o.type,o.x,o.y,o.w,o.h,!!o.protected]),state.effectOverrides,state.farmrange,state.scareRange,{...cfg,popMetric:undefined}])}
function mapProductionHTML(q){
 const coverage=q.foodDemand?100*q.foodServed/q.foodDemand:100,resources=Object.keys(RES).filter(r=>priorities().includes(r)||q.gross[r]||q.consume[r]||q.external[r]||q.stock[r]);
 const priorityRank=r=>priorities().includes(r)?0: ['meal','crop','seed','fert','fertRainbow','fertRotburn','devotion'].includes(r)?1:2;
 resources.sort((a,b)=>priorityRank(a)-priorityRank(b)||RES[a].localeCompare(RES[b],'en-US'));
 const food=q.farmReport, kpi=(v,l)=>`<div class="map-prod-kpi"><strong>${v}</strong><small>${l}</small></div>`;
 return `<p class="map-prod-sub">${q.followers} followers · ${q.D} game days · ${q.winterDays} winter days · ${state.phase===3?'Base + Woolhaven':"Base only"}. Projection using saved simulator settings.</p>
 ${overviewCharts([q],["Current"])}
 <details class="sim-detail-fold"><summary>Current production details · farm and resources</summary><div class="map-prod-grid">${kpi(fmt(coverage)+'%',"Satiety met")}${kpi(fmt(q.gross.meal/q.D),"Meals/day")}${kpi(fmt(q.gross.crop/q.D),"Harvest/day")}${kpi(fmt(q.gross.devotion/q.D),"Devotion/day")}</div>
 <p class="${q.hunger>.01?'sim-bad':'sim-good'}">${q.hunger>.01?"Deficit of "+fmt(q.hunger)+" satiety points during period.":"Satiety demand met during period."}</p>
 <div class="map-prod-farm"><strong>Farm</strong><span>${food.harvests} harvests · ${food.fertilizedHarvests} fertilized harvests · ${fmt(food.extraYield)} extra food from fertilizer</span><span>${food.rainbow} rainbow fertilizers · ${food.rotburn} Rotburn fertilizers used</span><span>${fmt(food.routeTiles.plant)} tiles planting · ${fmt(food.routeTiles.fertilize)} fertilizing · ${fmt(food.routeTiles.water)} watering · ${fmt(food.routeTiles.harvest)} harvesting</span><span>${food.refills} refills (${food.automaticRefills} automatic/prepositioned) · ${fmt(food.routeTiles.refill)} manual refill tiles · ${fmt(Object.values(food.routeMinutes).reduce((a,b)=>a+b,0)/60)} game h in farm routes</span></div>
 ${marketReport(q)}
 ${q.animalReport.requested?"<details class=\"map-prod-farm\"><summary><strong>Ranch · production by species</strong></summary>"+animalProductionHTML(q)+'</details>':''}
 <div class="map-prod-table"><table><thead><tr><th>Resource</th><th>Gross/day</th><th>Used/day</th><th>Net/day</th><th>Total net</th><th>Final balance</th></tr></thead><tbody>${resources.map(r=>{const net=q.gross[r]-q.consume[r];return `<tr><td>${RES[r]}</td><td>${fmt(q.gross[r]/q.D)}</td><td>${fmt(q.consume[r]/q.D)}</td><td class="${net<-.001?'sim-bad':net>.001?'sim-good':''}">${fmt(net/q.D)}</td><td>${fmt(net)}</td><td>${fmt(q.stock[r])}</td></tr>`}).join('')}</tbody></table></div>
 <p class="help">Net = production minus internal consumption; final balance also includes initial stock, external inputs and trade. Estimated values, not real-time measured production.</p></details><button type="button" id="mapProductionDetails">Open simulator</button>`;
}
function showMapProduction(q){
 const body=$s('mapProductionBody');if(!body)return;clearTimeout(mapProductionTimer);mapProductionTimer=0;mapProductionKey=mapSignature();
 body.innerHTML=mapProductionHTML(q);
 $s('mapProductionDetails').onclick=()=>$s('simOpen').click();
}
function scheduleMapProduction(force=false){
 const body=$s('mapProductionBody');if(!body)return;
 if(!force){if(mapSignature()!==mapProductionKey){let notice=body.querySelector('.map-prod-stale');if(!notice){body.querySelector('.help')?.remove();notice=document.createElement('p');notice.className='map-prod-stale help';notice.textContent="Estimate outdated or not calculated. Click Recalculate or Simulate.";body.prepend(notice)}}return}
 executeCurrent()
}
let running=false;
function selectView(view,scroll=true){
 const body=dialog.querySelector('.sim-body');if(!body)return;
 body.dataset.view=view;
 $s('simConfigTab').textContent="Advanced settings";$s('simConfigTab').classList.toggle('active',view==='config');
 $s('simResultTab').classList.toggle('active',view==='results');
 $s('simConfigTab').setAttribute('aria-pressed',String(view==='config'));$s('simResultTab').setAttribute('aria-pressed',String(view==='results'));
 if(scroll){if(window.matchMedia('(max-width:760px)').matches)dialog.scrollTop=0;else if(view==='results')$s('simResults').scrollIntoView({block:'start',behavior:'smooth'});else dialog.scrollTop=0}
 requestAnimationFrame(mapDraw);
}
function jumpRecommendations(){requestAnimationFrame(()=>{$s('simRecSection')?.scrollIntoView({block:'start',behavior:'smooth'});mapDraw()})}
function startWorker(mode,show=true){
 if(running)return;
 const btn=$s('simMainRun'),currentBtn=$s('mapProductionRefresh'),hasLocks=objs().some(o=>o.protected),stages=mode==='current'?['current','report']:hasLocks?['current','protected','free','report']:['current','free','report'];
 const labels={current:"Current layout",protected:"Optimized with locks",free:"Optimized without locks",report:"Prepare results"};
 const progress=document.createElement('dialog');progress.className='sim-progress';progress.setAttribute('aria-labelledby','progressTitle');
 progress.innerHTML="<h2 id=\"progressTitle\">Calculating "+(mode==='current'?"current production":'layouts')+"</h2><div class=\"progress-track\"><progress max=\"100\" value=\"0\"></progress><strong>0%</strong></div><p class=\"progress-message\" aria-live=\"polite\">Preparing calculation…</p><ol>"+['current','protected','free','report'].map(k=>'<li data-stage="'+k+'" class="'+(stages.includes(k)?'waiting':'skipped')+'"><span>'+labels[k]+'</span><small>'+(stages.includes(k)?"Waiting":"Skipped")+'</small></li>').join('')+"</ol><p class=\"help\">Percentage of completed steps, not a time estimate.</p><p class=\"progress-error\" role=\"alert\" hidden></p><div class=\"progress-actions\"><button type=\"button\" class=\"progress-retry\" hidden>Try again</button><button type=\"button\" class=\"progress-cancel\">Cancel</button></div>";
 const oldBtn=btn.textContent,oldCurrent=currentBtn.textContent,started=performance.now();
 let worker=null,finished=false,percent=0,stageNow=stages[0],startupTimeout=0,doneTimeout=0,attempt=0,ready=false;
 const cancelButton=progress.querySelector('.progress-cancel'),retryButton=progress.querySelector('.progress-retry');
 const stop=()=>{clearTimeout(startupTimeout);clearTimeout(doneTimeout);if(worker){worker.onmessage=worker.onerror=worker.onmessageerror=null;worker.terminate();worker=null}};
 const reset=()=>{running=false;btn.disabled=currentBtn.disabled=false;btn.textContent=oldBtn;currentBtn.textContent=oldCurrent};
 const close=()=>{stop();reset();if(progress.open)progress.close();progress.remove()};
 const setStatus=msg=>{if(mode==='full'){$s('simStatus').textContent=msg;feedback(msg,false)}else{const box=$s('mapProductionBody');let note=box.querySelector('.map-prod-error');if(!note){note=document.createElement('p');note.className='map-prod-error sim-bad';box.prepend(note)}note.textContent=msg}};
 const fail=(reason)=>{
  if(finished)return;finished=true;stop();reset();
  const message="Failure in "+labels[stageNow]+'. '+String(reason||"Calculation was interrupted.").split('\n')[0].slice(0,220);
  setStatus(message);
  const el=progress.querySelector('[data-stage="'+stageNow+'"]');if(el){el.className='error';el.querySelector('small').textContent="Failed"}
  progress.querySelector('.progress-message').textContent="Could not finish simulation.";
  const error=progress.querySelector('.progress-error');error.textContent=message+" Your layout was preserved.";error.hidden=false;
  retryButton.hidden=false;cancelButton.textContent="Close";
 };
 const cancel=()=>{if(!finished){finished=true;setStatus("Calculation canceled.")}close()};
 cancelButton.onclick=cancel;
 retryButton.onclick=()=>{close();if(mode==='current')executeCurrent();else btn.click()};
 progress.addEventListener('cancel',e=>{e.preventDefault();cancel()});
 // If another browser event closes the dialog, the run is always cleaned up.
 progress.addEventListener('close',()=>{if(!finished){finished=true;stop();reset()}progress.remove()});
 const update=(stage,label,f=0)=>{
  const i=stages.indexOf(stage);if(i<0)return;stageNow=stage;
  percent=Math.max(percent,Math.min(99,Math.floor(100*(i+Math.max(0,Math.min(1,f)))/stages.length)));
  progress.querySelector('progress').value=percent;progress.querySelector('.progress-track strong').textContent=percent+'%';progress.querySelector('.progress-message').textContent=label;
  for(const k of stages){const el=progress.querySelector('[data-stage="'+k+'"]'),j=stages.indexOf(k);el.className=j<i||j===i&&f>=1?'done':j===i?'working':'waiting';el.querySelector('small').textContent=el.className==='done'?"Complete":el.className==='working'?"Running":"Waiting"}
 };
 function launch(){
  attempt++;ready=false;
  try{
   const instance=new Worker('sim-worker.js?v=59'+(attempt>1?'&retry=1':''));worker=instance;
   const startupFailed=reason=>{if(finished||worker!==instance)return;if(!ready&&attempt<2){stop();progress.querySelector('.progress-message').textContent="Restarting calculation engine…";setTimeout(()=>{if(!finished)launch()},300)}else fail(reason)};
   startupTimeout=setTimeout(()=>startupFailed("Calculation engine did not start. Check your connection and try again."),20000);
   instance.onmessage=e=>{
    if(finished||worker!==instance)return;const d=e.data;
    try{
     if(d.kind==='ready'){ready=true;clearTimeout(startupTimeout);instance.postMessage({mode,state:structuredClone(state),cfg:structuredClone(cfg)});return}
     if(d.kind==='progress'){update(d.stage,d.label,d.fraction);return}
     if(d.kind==='error'){console.error("Simulator:",d.error);fail(d.error);return}
     if(d.kind==='result'){
      // Release the background heap before constructing the new report.
      stop();update('report',"Updating charts and tables",.7);
      if(mode==='current')showMapProduction(d.payload);else{run(d.payload);$s('simStatus').textContent="Complete · "+last.os.length+" current / "+freeResult.os.length+" suggested · "+last.D+" days";feedback("Simulation complete. Compare and apply your preferred layout.")}
      update('report',"Complete",1);progress.querySelector('progress').value=100;progress.querySelector('.progress-track strong').textContent='100%';progress.querySelector('.progress-message').textContent="Complete";
      finished=true;doneTimeout=setTimeout(()=>{close();if(mode==='full'&&show)$s('simResultTitle').scrollIntoView({block:'start',behavior:'smooth'})},Math.max(300,700-(performance.now()-started)));
     }
    }catch(err){console.error(err);fail(err.message||err)}
   };
   instance.onerror=e=>{e.preventDefault?.();console.error("Simulator worker",e);startupFailed(e.message||"The browser interrupted the calculation engine. Try again.")};
   instance.onmessageerror=()=>fail("Could not receive calculation results.");
  }catch(err){console.error(err);fail(err.message||err)}
 }
 try{
  document.body.append(progress);progress.showModal();running=true;btn.disabled=currentBtn.disabled=true;
  if(mode==='full'){btn.textContent="Simulating…";$s('simResultFold').open=true;$s('simStatus').textContent="Calculating…";feedback("Simulation in progress…")}else currentBtn.textContent="Calculating…";
  launch();
 }catch(err){console.error(err);fail(err.message||err);if(!progress.open)close()}
}

// A portable backup contains the saved simulator configuration, never cached results.
const backupNumberLimits={ascendMeatBonus:300,ascendYieldCollections:20,ascendMinLevel:100,ascendMin:180,sinReserveDays:90,sinReserveMin:1000,sinAutoConfession:1,ranchMax:180,ranchGrowthDays:30,ranchFeedReserve:30,carcassCareMin:180,primeMeatBonus:300,primeHarvestMin:180,runsPerPeriod:10,runEveryDays:90,runRescues:10,helobPrice:1000,baraqSlots:3,baraqMatch:100,...Object.fromEntries(Object.keys(SPECIES).map(id=>["baraqPrice_"+id,1000])),barSinPerDrink:1,barDrinkLimit:6,barBefuddledHours:24,barBrewMin:180,barCropShare:30,initialElderShare:100,initialChildShare:100,initialAgeSpread:100,elderDailyCap:10,childDays:30,childAdultDays:180,childHungerShare:100,childWaste:10,matureDaily:10,hatchDays:30,goldenHatchDays:30,hatchUpgradeDays:10,goldenEggChance:100,matingChance:100,matingDaily:10,matingMin:180,childCareMin:180,eggCareMin:180,playerCareMin:1440,drumSin:2,drumInterval:30,drumMin:180,confessionSin:1,confessionMin:180,bornSin:1,ranchBreedMin:180,"marketCoins":1000000,"marketInterval":90,"marketBuyLimit":10000,"marketSellLimit":10000,"marketReserveDays":90,"marketSeedBuffer":100,"marketDiscountUnits":10000,"marketRecovery":100,"followers":300,"days":MAX_SIM_DAYS,"ill":300,"bonus":200,"mineWood":30,"mineStone":30,"mineRot":30,"foodSeedEach":10000,"cookSeconds":120,"foodMargin":100,"hungerPerDay":300,"externalMealSatiety":200,"warmDays":90,"winterMin":90,"winterMax":90,"winterChance":100,"weatherSeed":999999,"popMin":300,"popMax":300,"popStep":300,"shrineSlots":30,"shrineRate":1000,"loyalty":10,"shrineCapacity":10000,"walkTiles":1000,"walkSeconds":600,"followerTimeFactor":20,"realDayMinutes":120,"sleep":24,"mealsTime":24,"personal":24,"other":24,"trips":50,"poop":10,"cleanMin":120,"death":30,"bodyMin":120,"repairMin":120,"repairDays":10,"medicalMin":180,"haulMin":1440,"cropMeal":20,"adultDays":180,"elderDays":30,"immortalShare":100,"growthDays":30,"cropYield":30,"fertYield":30,"seedReturn":1,"totemBonus":200,"plantMin":180,"waterMin":180,"harvestMin":180,"fertilizeMin":180,"siloBatch":15,"restockMin":180,"fertPerClean":10,"compostCycle":30,"compostBatch":100,"compostGrass":1000,"grassGrowthDays":30,"grassYield":100,"grassFertYield":100,"grassReserve":10000,"grassShare":100,"birdLoss":100,"rotFuel":100,"protectedLoss":100,"repairWood":100,"repairStone":100,"repairRot":100,"kitchen2Bonus":300,"newFollowers":300};
const backupExtraDefaults={autoSustain:true,winterCycles:true,comparePopulation:false,newFollowers:0,initialInventoryRevision:1,sozoDefaultRevision:1,ranchDefaultRevision:1,structureOverrides:{},animalProfiles:{}};
const backupConfigSchema={...DEFAULT,...backupExtraDefaults};
function backupRecord(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function backupNumber(x,min,max,label){if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error('Invalid simulator value: '+label+'.');return x}
function validateSimulatorBackup(input,layout){
 if(!backupRecord(input))throw Error('Simulator settings are missing or invalid.');
 const required=['followers','days','stock','supply','animals','animalProfiles','structureOverrides','mealChoices','satietyOverrides','autoSustain','winterCycles'];
 if(required.some(k=>!Object.hasOwn(input,k)))throw Error('Simulator settings are incomplete.');
 const next=structuredClone(backupConfigSchema),enums={animalEndMode:['auto','ascend','natural','butcher'],sinMode:['auto','reserve','surplus','manual'],ranchMode:['expand','fixed'],bedMode:['shared','single'],seasonMode:['random','fixed','warm','cold'],deathMode:['aging','fixed'],popMetric:['net','gross','per'],priority:['goals','auto'],ranchOutput:Object.keys(RES)};
 for(const [k,d] of Object.entries(backupConfigSchema)){
  if(!Object.hasOwn(input,k)||typeof d==='object')continue;
  const v=input[k];if(typeof d==='number'){
   let max=backupNumberLimits[k]??(k.startsWith('marketBuy_')||k.startsWith('marketSale_')?1000:k.startsWith('marketReserve_')?1000000:1e9);
   next[k]=backupNumber(v,positiveCfg[k]||0,max,k);
  }else if(typeof d==='boolean'){if(typeof v!=='boolean')throw Error('Invalid simulator option: '+k+'.');next[k]=v}
  else if(enums[k]){if(!enums[k].includes(v)){if(k==='priority'||k==='ranchOutput')continue;throw Error('Invalid simulator option: '+k+'.')}next[k]=v}
 }
 function numericMap(k,allowed,max,min=0,integer=false){
  const src=input[k]??{};if(!backupRecord(src))throw Error('Invalid simulator section: '+k+'.');
  return Object.fromEntries(Object.entries(src).filter(([id])=>allowed(id)).map(([id,val])=>{const n=backupNumber(val,min,typeof max==='function'?max(id):max,k+' / '+id);if(integer&&!Number.isInteger(n))throw Error('Invalid quantity: '+id+'.');return [id,n]}));
 }
 next.stock=numericMap('stock',id=>Object.hasOwn(RES,id),1000000);
 next.supply=numericMap('supply',id=>Object.hasOwn(RES,id),100000);
 next.rates=numericMap('rates',id=>baseMap.has(id),1000000);
 next.animals={...Object.fromEntries(Object.keys(SPECIES).map(id=>[id,0])),...numericMap('animals',id=>Object.hasOwn(SPECIES,id),60,0,true)};
 const available=new Map([...baseCatalog,...layout.custom].map(t=>[t.id,t]));
 next.structureOverrides=numericMap('structureOverrides',id=>available.has(id)&&!isFloorType(available.get(id)),id=>uniqueGroup(id)?1:1973,0,true);
 next.satietyOverrides=numericMap('satietyOverrides',id=>MEALS.some(m=>m[0]===id),200,1);
 if(!backupRecord(input.mealChoices))throw Error('Invalid meal choices.');
 next.mealChoices=Object.fromEntries(Object.entries(input.mealChoices).filter(([id])=>MEALS.some(m=>m[0]===id)).map(([id,val])=>{if(typeof val!=='boolean')throw Error('Invalid meal choice.');return [id,val]}));
 if(!backupRecord(input.animalProfiles))throw Error('Invalid animal profiles.');
 next.animalProfiles=Object.fromEntries(Object.keys(SPECIES).map(id=>{
  const src=input.animalProfiles[id];if(!backupRecord(src))throw Error('Missing animal profile: '+id+'.');
  const keys=Object.keys(animalDefaults(id));return [id,Object.fromEntries(keys.map(k=>[k,backupNumber(src[k],animalFields[k][1],animalFields[k][2],id+' / '+k)]))];
 }));
 // Retain the legacy knobs that are still part of the configuration schema.
 if(Array.isArray(input.priorities))next.priorities=input.priorities.filter(k=>typeof k==='string'&&Object.hasOwn(RES,k));
 if(backupRecord(input.recipes))next.recipes=Object.fromEntries(Object.entries(input.recipes).filter(([k,v])=>Object.hasOwn(RES,k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0));
 next.simRevision=23;next.timingRevision=22;next.initialInventoryRevision=1;next.sozoDefaultRevision=1;next.ranchDefaultRevision=1;
 return next;
}
function resetBackupResults(){
 last=null;recs=[];proposal=null;proposedResult=null;freeResult=null;comparisonMeta=null;simulationSignature='';simulationLayoutSignature='';mapProductionKey='';
 $s('simStatus').textContent='Awaiting simulation';
 $s('simResults').innerHTML='<p class="help">Click Simulate layouts to compare the available scenarios.</p>';
 $s('simResultFold').open=false;
 $s('mapProductionBody').innerHTML='<p class="help">Click Recalculate to estimate production.</p>';
}

function execute(show=true){startWorker('full',show)}
function executeCurrent(){try{cfg=readFields($s('simMain'),structuredClone(cfg));if(!persist())throw Error("Save failed");startWorker('current',false)}catch(e){feedback(e.message,false)}}
if(inSimulationWorker){
 self.onmessage=e=>{
  try{
   state=e.data.state;cfg=e.data.cfg;
   const report=(stage,label,fraction)=>self.postMessage({kind:'progress',stage,label,fraction});
   let payload;
   if(e.data.mode==='current'){
    report('current',"Calculating current layout production",0);
    const {net,get,...q}=synth(cfg.followers,{os:objs(),stock:scenarioStock(),progress:(day,D)=>report('current',"Simulating day "+day+" of "+D,day/D)});net.release();
    report('current',"Current layout complete",1);report('report',"Preparing current layout metrics",0);payload=q;
   }else payload=calculateLayouts(report);
   self.postMessage({kind:'result',payload});
  }catch(err){self.postMessage({kind:'error',error:err?.stack||String(err)})}
 };
}else{
 window.cultPlannerBackup={
  snapshot:()=>structuredClone(cfg),
  validate:validateSimulatorBackup,
  setConfig:next=>{cfg=structuredClone(next);resetBackupResults();mainUI();},
  busy:()=>running||settingsOpen
 };
$s('simOpen').onclick=()=>{$s('simMainFold').open=true;$s('simMainFold').scrollIntoView({block:'start',behavior:'smooth'})};mainUI();
window.addEventListener('resize',()=>{if(last)mapDraw()});
window.addEventListener('cult-layout-changed',()=>{updateStructureInputs();scheduleMapProduction()});
$s('simResultFold').addEventListener('toggle',()=>{if($s('simResultFold').open&&last)requestAnimationFrame(mapDraw)});
$s('mapProductionRefresh').onclick=()=>scheduleMapProduction(true);scheduleMapProduction();
}
})();
