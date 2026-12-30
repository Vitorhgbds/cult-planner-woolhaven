'use strict';
const GUIDE='https://teemo.dev/game-design/cult-of-the-lamb/systems/buildings-rooms-and-resources-reference/';
const WIKI='https://cultofthelamb.wiki/wiki/entry/buildings/';
const PLAYER='https://www.reddit.com/r/CultOfTheLamb/comments/1kis79x/';
const HEAT_REPORT='https://www.tumgik.com/tag/cotl%20Zawa';
const EFFECTS={
 farm:{label:"Farming",color:'#43c7ae',target:'plots',w:6,h:6,note:"6 × 6 according to a player survey; includes the station footprint.",source:PLAYER},
 birds:{label:"Birds",color:'#eac66b',target:'plots',w:9,h:9,note:"Sources differ: 9 × 9 (Game Design Lab) / 11 × 11 (player). Conservative default: 9 × 9.",source:GUIDE,other:PLAYER},
 growth:{label:"Growth",color:'#c28beb',target:'plots',w:7,h:7,note:"3-tile radius; 7 × 7 model (also reported by a player). +33% speed.",source:GUIDE,other:PLAYER},
 devotion:{label:"Devotion",color:'#ed9eb6',target:'buildings',w:11,h:11,note:"11 × 11 reported by a player; geometric coverage only.",source:PLAYER},
 speakers:{label:'Propaganda',color:'#fa987a',target:'buildings',w:null,h:null,note:"7.5 × 7.5 area reported; boundaries cut through tiles. Enter a whole-tile measured area for simulation.",source:PLAYER},
 heat:{label:"Snow",color:'#ff8559',target:'buildings',w:14,h:14,note:"14 × 14 reported by a player; another source states a range of 15 tiles without defining the geometry. Provisional model. Requires a fueled furnace.",source:GUIDE,other:HEAT_REPORT},
 lightning:{label:"Lightning",color:'#77b6ff',target:'buildings',w:null,h:null,note:"10-tile range reported for level I; unclear whether this is radius or width. Enter measured width and height.",source:GUIDE},
 lightning2:{label:"Lightning II",color:'#b5d8ff',target:'buildings',w:null,h:null,note:"Larger area than level I; exact dimensions not found.",source:WIKI},
 thaw:{label:"Cold-weather farming",color:'#a0e5ed',target:'plots',w:null,h:null,note:"Protects crops from cold. Exact range not found.",source:WIKI},
 nature:{label:"Resources",color:'#8add8a',target:'buildings',w:null,h:null,note:"Shrine speeds up gathering; spatial range not found.",source:WIKI},
 surveillance:{label:"Surveillance",color:'#c5beba',target:'buildings',w:null,h:null,note:"Surveillance area not confirmed.",source:WIKI}
};
const GROUP_COLORS={"Farming":'#87b98e',"Housing":'#c7b39a',"Food":'#dc956f',"Faith":'#c6a7db',"Services":'#9fc2d2',"Production":'#cdb17b',"Sin":'#d58da9',"Woolhaven · weather":'#92bce2',"Woolhaven · ranch":'#b6c88a',"Woolhaven · services":'#9eb5d7',"Decorations":'#b8a68f',"Floors":'#8ba6a1',"Custom":'#ba9dd2'};
const C=[];
function add(id,name,en,w,h,icon,group,desc,effect=null,src='guide',note='',fixed=false){C.push({id,name,en,w,h,icon,group,color:GROUP_COLORS[group],desc,effect,source:src==='wiki'?"Community wiki":src==='player'?"Player survey":'Game Design Lab · v1.5.25',url:src==='wiki'?WIKI:src==='player'?PLAYER:GUIDE,note,fixed})}
const A="Farming",M="Housing",F="Food",R="Faith",S="Services",P="Production",V="Sin",I="Woolhaven · weather",N="Woolhaven · ranch",W="Woolhaven · services";
add('plot',"Farm Plot",'Farm Plot',1,1,'♧',A,"Individual plot for sowing and growing crops.");
add('farm',"Farmer Station I",'Farmer Station',2,2,'F1',A,"Assigns a follower to water nearby crops.",'farm');
add('farm2',"Farmer Station II",'Farmer Station II',2,2,'F2',A,"The farmer also harvests and stores produce.",'farm');
add('scare',"Scarecrow",'Scarecrow',1,1,'✛',A,"Prevents birds from stealing seeds from protected plots.",'birds');
add('trap',"Trap Scarecrow",'Trap Scarecrow',1,1,'✛+',A,"Protects seeds and traps birds for meat.",'birds','guide',"Trap version range modeled after the ordinary scarecrow; verify in game.");
add('seed',"Seed Silo",'Seed Silo',2,2,'S',A,"Holds up to 15 seeds for followers to plant.");
add('fert',"Fertiliser Silo",'Fertiliser Silo',2,2,'Fe',A,"Holds up to 15 fertiliser units for farm plots.");
add('compost',"Compost Bin",'Compost Bin',2,2,'Co',A,"Converts grass into fertiliser.");
add('totem',"Harvest Totem",'Harvest Totem',1,1,'✣',A,"Speeds up growth of nearby crops by 33%.",'growth');
add('totem2',"Devotion Harvest Totem",'Devotion Harvest Totem',1,1,'✣+',A,"Speeds up growth and produces devotion.",'growth');
add('seedstore',"Seed Storage",'Seed Storage',null,null,'AS',A,"Automatically distributes received seeds to silos.",null,'wiki');
add('fertstore',"Fertiliser Storage",'Fertiliser Storage',null,null,'AF',A,"Distributes stored fertiliser to silos.",null,'wiki');
add('thaw',"Thawing Harvest Totem",'Thawing Harvest Totem',null,null,'❄',A,"Allows crops to grow in the protected area during cold weather.",'thaw','wiki');
add('sleep',"Sleeping Bag",'Sleeping Bag',2,2,'Z1',M,"Basic bed for one follower; requires frequent repairs.");
add('bed',"Shelter",'Shelter',2,2,'Z2',M,"Single accommodation more durable than the sleeping bag.");
add('grand',"Grand Shelter",'Grand Shelter',2,2,'Z3',M,"Single accommodation that generates devotion during sleep.",null,'player');
add('shelter',"Shared Shelter",'Shared Shelter',2,2,'Z+',M,"Houses several followers and does not collapse.");
add('leader',"Leader Tent",'Leader Tent',2,2,'⌂',M,"Lets the Lamb rest and advance through the night.",null,'player');
add('fire',"Cooking Fire",'Cooking Fire',4,4,'♨',F,"Manual meal preparation station.");
add('kitchen',"Kitchen",'Kitchen',3,3,'K1',F,"Assigns a follower to cook.");
add('kitchen2',"Kitchen II",'Kitchen II',null,null,'K2',F,"Upgraded kitchen; the wiki states that it can cook without a furnace.",null,'wiki');
add('foodstore',"Food Storage Container",'Food Storage Container',null,null,'AC',F,"Stores meals; availability and footprint require confirmation.",null,'wiki');
add('foodstore2',"Food Storage Container II",'Food Storage Container II',null,null,'A2',F,"Upgraded meal storage; availability needs confirmation.",null,'wiki');
add('feast',"Feasting Table",'Feasting Table',null,null,'FT',F,"Place to offer a feast to followers; availability needs verification.",null,'wiki');
add('temple',"Temple",'Temple',5,5,'♜',R,"Sermons, rituals, doctrines and Crown upgrades.");
add('confess',"Confession Booth",'Confession Booth',3,3,'✚',R,"Hearing confessions increases one follower's loyalty per day.");
add('mission',"Missionary I",'Missionary',3,3,'M1',R,"Sends followers on resource expeditions.");
add('mission2',"Missionary II",'Missionary II',3,3,'M2',R,"Allows two simultaneous expeditions and improves gathering options.");
add('mission3',"Missionary III",'Missionary III',3,3,'M3',R,"Allows three simultaneous expeditions and better odds.");
add('tab',"Tabernacle I",'Tabernacle',2,2,'D1',R,"Collects devotion from followers passing by.");
add('tab2',"Tabernacle II",'Tabernacle II',2,2,'D2',R,"Tabernacle with increased capacity.",null,'player');
add('tab3',"Tabernacle III",'Tabernacle III',2,2,'D3',R,"Tabernacle with greater capacity.",null,'player');
add('offer',"Offering Statue",'Offering Statue',2,2,'O',R,"Receives gifts and resources left by followers.");
add('empowered',"Empowered Shrine of Disciples",'Empowered Shrine of Disciples',2,2,'EP',R,"Disciples pray to grant the Lamb bonuses on crusades.");
add('collected',"Collecting Shrine of Disciples",'Collected Shrine of Disciples',2,2,'DC',R,"Disciples collect devotion from nearby structures.",'devotion');
add('shrine',"Central Devotion Shrine",'Shrine',null,null,'★',R,"Fixed monument where followers pray. The plaza is already blocked on the floor plan.",null,'guide',"This is not a movable structure.",true);
add('shrinewood',"Lumber Shrine",'Lumber Shrine',null,null,'LM',R,"When lit, speeds up wood gathering.",'nature','wiki');
add('shrinestone',"Stone Shrine",'Stone Shrine',null,null,'ST',R,"When lit, speeds up stone gathering.",'nature','wiki');
add('shrineforage',"Gathering Shrine",'Foraging Shrine',null,null,'FG',R,"When lit, speeds up gathering of natural resources.",'nature','wiki');
add('toilet',"Outhouse I",'Outhouse',2,2,'B1',S,"Collects follower waste and helps maintain hygiene.");
add('toilet2',"Outhouse II",'Outhouse II',2,2,'B2',S,"Higher-capacity outhouse.");
add('janitor',"Janitor Station I",'Janitor Station',2,2,'L1',S,"A follower removes waste and vomit from the cult.");
add('janitor2',"Janitor Station II",'Janitor Station II',2,2,'L2',S,"Also empties outhouses.");
add('prison',"Prison",'Prison',2,2,'▣',S,"Isolates a follower and helps with re-education.");
add('speaker',"Propaganda Speaker",'Propaganda Speakers',1,1,'♪',S,"Increases nearby work and prayer speed by 20%; consumes gold.",'speakers');
add('demon1',"Demonic Summoning Circle I",'Demonic Summoning Circle',3,3,'Δ1',S,"Turns a follower into a crusade companion.");
add('demon2',"Demonic Summoning Circle II",'Demonic Summoning Circle II',3,3,'Δ2',S,"Allows two demons to accompany the Lamb.");
add('demon3',"Demonic Summoning Circle III",'Demonic Summoning Circle III',3,3,'Δ3',S,"Allows three demons to accompany the Lamb.");
add('heal',"Healing Bay I",'Healing Bay',3,3,'H1',S,"Treats sick or injured followers.");
add('heal2',"Healing Bay II",'Healing Bay II',null,null,'H2',S,"Treatment consumes fewer resources.",null,'guide');
add('body',"Body Pit",'Body Pit',1,1,'†',S,"Burial site that prevents outdoor decomposition.");
add('grave',"Grave",'Grave',1,1,'⚰',S,"Memorial and burial site for a deceased follower.");
add('burial',"Natural Burial",'Natural Burial',2,2,'EN',S,"Converts bodies into fertiliser.");
add('morgue',"Morgue I",'Morgue',3,3,'N1',S,"Temporarily stores bodies; must be emptied.",null,'player');
add('morgue2',"Morgue II",'Morgue II',3,3,'N2',S,"Higher-capacity morgue.",null,'player',"Player survey groups morgues together; confirm level II.");
add('crypt',"Crypt I",'Crypt',2,2,'C1',S,"Stores multiple bodies.");
add('crypt2',"Crypt II",'Crypt II',2,2,'C2',S,"Crypt with more space.",null,'player');
add('crypt3',"Crypt III",'Crypt III',2,2,'C3',S,"Higher-capacity crypt.",null,'player');
add('tailor',"Tailor",'Tailor',3,3,'✂',S,"Produces clothing for followers.");
add('dice',"Knucklebones Table",'Knucklebones Table',2,2,'⚄',S,"Play dice with followers; wins can increase loyalty.");
add('watch',"Watchtower",'Surveillance Tower',null,null,'TV',S,"Surveillance entry listed by the wiki; mechanics and availability require verification.",'surveillance','wiki');
add('lumber',"Lumberyard I",'Lumberyard',3,3,'P1',P,"A follower produces wood until the structure is depleted.");
add('lumber2',"Lumberyard II",'Lumberyard II',3,3,'P2',P,"Produces more wood before depletion.");
add('mine',"Stone Mine I",'Stone Mine',3,3,'◆1',P,"A follower extracts stone until the mine is depleted.");
add('mine2',"Stone Mine II",'Stone Mine II',3,3,'◆2',P,"Increases total stone production.");
add('refine',"Refinery I",'Refinery',2,2,'R1',P,"Converts raw materials into refined materials.");
add('refine2',"Refinery II",'Refinery II',2,2,'R2',P,"Refines faster and supports more orders.");
add('drink',"Drinkhouse I",'Drinkhouse',4,4,'G1',V,"Produces drinks that generate Sin; queue of three drinks.");
add('drink2',"Drinkhouse II",'Drinkhouse II',4,4,'G2',V,"Upgraded bar with a queue of six drinks.");
add('mating',"Mating Tent",'Mating Tent',2,2,'♥',V,"Two followers can produce an egg using Sin.");
add('hatch',"Hatchery I",'Hatchery',2,2,'I1',V,"Houses an egg until it hatches.",null,'player');
add('hatch2',"Hatchery II",'Hatchery II',2,2,'I2',V,"Accelerates egg hatching.",null,'player');
add('nursery',"Nursery",'Nursery',2,2,'BB',V,"Keeps young followers together and facilitates daily care.");
add('drum',"Drum Circle",'Drum Circle',4,4,'♫',V,"Rhythm minigame that produces Sin.");
add('sintotem',"Sin Totem",'Sin Totem',null,null,'Σ',V,"Gathers followers who generated Sin for collection.",null,'wiki');
add('indoctrinate',"Reindoctrination Stone",'Re-Indoctrination Stone',null,null,'RI',V,"Allows a follower to be modified through indoctrination.",null,'wiki',"Movable availability not confirmed.",true);
add('furnace',"Rotburn Furnace I",'Rotburn Furnace',2,2,'♨1',I,"Burns Rotburn during winter to keep followers warm.",null,'guide',"Cult-wide effect; no local radius documented.");
add('furnace2',"Rotburn Furnace II",'Rotburn Furnace II',null,null,'♨2',I,"Keeps the cult warm and can dispel blizzards.",null,'guide',"Furnace upgrade; footprint not published.");
add('furnace3',"Rotburn Furnace III",'Rotburn Furnace III',null,null,'♨3',I,"Larger fuel reserve and unlocks heaters.",null,'guide',"Furnace upgrade; footprint not published.");
add('heater',"Heater",'Heater',1,1,'☀',I,"Prevents snow buildup on nearby structures while the furnace is fueled.",'heat');
add('lightning',"Lightning Rod I",'Lightning Rod',1,1,'ϟ1',I,"Protects followers and structures from lightning and collects charged shards.",'lightning');
add('lightning2',"Lightning Rod II",'Lightning Rod II',null,null,'ϟ2',I,"Version with a larger protection area.",'lightning2','wiki');
add('weather',"Weather Vane",'Weather Vane',2,2,'↗',I,"Reports the start, duration and intensity of the next winter.");
add('bath',"Baptismal Bath",'Baptismal Bath',3,3,'≈',I,"Warms a freezing follower.");
add('rotmine',"Rotburn Mine I",'Rotburn Mine',3,3,'RM',I,"A follower extracts Rotburn fuel.");
add('rotmine2',"Rotburn Mine II",'Rotburn Mine II',null,null,'R+',I,"Upgraded version that produces more fuel.");
add('ranch',"Ranch I",'Ranch',null,null,'RA',N,"Houses animals. Requires a closed pen with at least eight free tiles.");
add('ranch2',"Ranch II",'Ranch II',null,null,'RA2',N,"Assigns a follower to care for animals.");
add('fence',"Ranch Fence",'Ranch Fence',1,1,'│',N,"Defines the pen; connects to adjacent posts.",null,'wiki',"1 × 1 observed in the player's fence selection photo."); C.at(-1).source="Player photo · observed footprint";
add('trough',"Trough",'Trough',null,null,'CA',N,"Stores food for ranch animals.");
add('hutch',"Breeding Hutch",'Hutch',null,null,'AR',N,"Allows two animals to breed.");
add('wolftrap',"Wolf Trap",'Wolf Trap',1,1,'WL',N,"Traps wolves before they reach the ranch, with a local area of 7 × 7.",'wolftrap','wiki',"Footprint and range confirmed by the player.");
Object.assign(C.at(-1),{measured:true,source:"Player-confirmed measurement",url:null});
EFFECTS.wolftrap={label:"Ranch protection",color:'#8fbb59',target:'ranch',w:7,h:7,confirmed:true,note:"7 × 7 confirmed by the player. The 1 × 1 trap occupies the central tile; geometric coverage of ranch objects does not guarantee capture of every wolf.",source:'https://cult-of-the-lamb.fandom.com/wiki/Wolf_Trap'};
add('race',"Race Gate",'Racing Gate',null,null,'PG',N,"Posts that define an animal racing track.");
add('butcher',"Butcher Block",'Butcher’s Block',null,null,'BA',N,"Processes animals for meat.");
add('wooly',"Wool Hut",'Wooly Shack',null,null,'CL',N,"Structure listed among Woolhaven unlocks; function and footprint require verification.",null,'wiki');
add('work',"Work Tent",'Work Tent',3,3,'↔',W,"Links source and destination structures for followers to transport materials.");
add('medic',"Medical Station",'Medic Station',null,null,'EM',W,"Assigns a follower to bring the sick to the Healing Bay.");
add('carpentry',"Carpentry Station",'Carpentry Station',null,null,'CP',W,"Assigns a follower to repair structures.");
add('exorcism',"Exorcism Altar I",'Exorcism Altar',2,2,'E1',W,"Randomly changes a follower's traits.");
add('exorcism2',"Exorcism Altar II",'Exorcism Altar II',null,null,'E2',W,"Allows a trait to be removed.");
add('exorcism3',"Exorcism Altar III",'Exorcism Altar III',null,null,'E3',W,"Allows a trait to be added.");
// Footprints confirmed by the player (27/12/2026). Keep coverage separate.
const confirmedByPlayer={
 seedstore:[2,2],fertstore:[2,2],kitchen:[3,3],kitchen2:[3,3],
 furnace2:[2,2],furnace3:[2,2],lightning2:[1,1],rotmine2:[3,3],
 ranch:[2,2],ranch2:[2,2],trough:[1,1],hutch:[2,2],
 hatch:[2,2],hatch2:[2,2],medic:[1,1],carpentry:[2,2]
};
for(const [id,[w,h]] of Object.entries(confirmedByPlayer)){
 const t=C.find(t=>t.id===id);
 Object.assign(t,{w,h,measured:true,source:"Player-confirmed measurement · Dec 27, 2026",url:null,note:id==='rotmine2'?"Same footprint as Stone Mine II (3 × 3), as reported by the player.":id==='lightning2'?"Same footprint as level I; level II protection range has not been measured.":id==='hutch'?"Ranch breeding hutch; dimensions supplied by the player.":"Footprint confirmed by the player."});
}
for(const id of ['exorcism2','exorcism3']){
 const t=C.find(t=>t.id===id);
 Object.assign(t,{w:2,h:2,source:"Cult of the Lamb Wiki · Exorcism Altar page",url:'https://cult-of-the-lamb.fandom.com/wiki/Exorcism_Altar',note:"Footprint for each level published on the structure's individual page."});
}
Object.assign(EFFECTS.birds,{label:"Birds · ordinary",source:'https://cult-of-the-lamb.fandom.com/wiki/Scarecrow',other:GUIDE,note:"9 × 9 documented on the standard scarecrow page."});
EFFECTS.birdsTrap={label:"Birds · trap",color:'#e99b4b',target:'plots',w:11,h:11,confirmed:true,note:"11 × 11 with the structure in the center. Measured by the player on Dec 27, 2026.",source:'https://cult-of-the-lamb.fandom.com/wiki/Trap_Scarecrow'};
Object.assign(C.find(t=>t.id==='trap'),{effect:'birdsTrap',note:"Different range from the ordinary scarecrow: 11 × 11 confirmed by the player."});
Object.assign(EFFECTS.growth,{confirmed:true,note:"7 × 7, player-confirmed for the devotion totem and documented for the ordinary totem. +33% speed."});
Object.assign(EFFECTS.heat,{w:14,h:14,confirmed:true,source:'https://cult-of-the-lamb.fandom.com/wiki/Heater',note:"14 × 14 measured by the player. Requires a fueled furnace. Because range is even and footprint is 1 × 1, the model uses the nearest central tile (half-tile offset)."});delete EFFECTS.heat.other;
Object.assign(EFFECTS.lightning,{w:10,h:10,confirmed:true,source:'https://cult-of-the-lamb.fandom.com/wiki/Lightning_Rod',note:"10 × 10 confirmed by the player. Even area: uses one of the central tiles for the structure."});
Object.assign(EFFECTS.speakers,{w:7,h:7,confirmed:true,note:"7 × 7 with the speaker in the center. Measured by the player on Dec 27, 2026."});
for(const id of ['lightning2','shrinewood','shrinestone','shrineforage']){
 const t=C.find(t=>t.id===id);
 Object.assign(t,{w:null,h:null,fixed:true,measured:false,effect:null,source:"Data wiki · availability unverified",url:'https://cultofthelamb.wiki/wiki/entry/upgrades/',note:"Not located in the player's game. Reference only, not placeable; inclusion in the data index does not prove a playable unlock."});
}
delete EFFECTS.lightning2;delete EFFECTS.nature;
EFFECTS.furnaceThaw={label:"Thawing · furnace",color:'#e96b36',target:'buildings',w:15,h:15,confirmed:true,note:"15 × 15 observed by the player. Local thawing range is distinct from the cult-wide effect on the heating network, which is independent of distance. Model applies to the furnace family; levels were not measured separately. A 2 × 2 structure in an odd-sized area requires a half-tile adjustment to represent whole tiles.",source:'https://cult-of-the-lamb.fandom.com/wiki/Rotburn_Furnace'};
for(const id of ['furnace','furnace2','furnace3']){
 const t=C.find(t=>t.id===id);
 Object.assign(t,{effect:'furnaceThaw',note:[t.note?.replace("Cult-wide effect; no local radius documented.",''), "Local thawing of 15 × 15 reported by the player; global effect on the cult and other heating structures. Range applied to the family, not individually confirmed for each level."].filter(Boolean).join(' ')});
}

// Only use dimensions present in cited tables or explicitly observed. Unknown stays null.
const seenDecor=new Set();
const decorPT={'Wooden Lanterns':"Wooden Lanterns",'Crown Fountain':"Crown Fountain",'Wreath':"Wreath",'Tree Stump Lamb Statue':"Tree Stump Lamb Statue",'Stonehenge':"Stonehenge",'Pond':"Pond",'Leafy Flower Sculpture':"Leafy Flower Sculpture",'Leafy Lantern':"Leafy Lantern",'Lamb Flag Statue':"Lamb Flag Statue",'Stone Candle':"Stone Candle",'Flower Arch':"Flower Arch",'Camellia Bed':"Camellia Bed",'Candle Barrel':"Candle Barrel",'Twig Wall':"Twig Wall",'Grass Wall':"Grass Wall",'Potted Bush':"Potted Bush",'Bone Arch':"Bone Arch",'Bone Wall':"Bone Wall",'Stone Wall':"Stone Wall",'Dirt Flooring':"Dirt Flooring",'Forest Flooring':"Forest Flooring",'Cobblestone Flooring':"Cobblestone Flooring",'Woolhaven Floor':"Woolhaven Floor",'Rotted Flooring':"Rotted Flooring",'Pond Tile':"Pond Tile",'Shy Bush':"Shy Bush",'Crooked Bush':"Crooked Bush",'Bell Fountain':"Bell Fountain",'Yngya Idol':"Yngya Idol",'Tall Candle':"Tall Candle",'Large Bell':"Large Bell",'Woolhaven Wall':"Woolhaven Wall",'Rotburn Wall':"Rotburn Wall",'Rotburn Altar':"Rotburn Altar",'Rotburn Candle':"Rotburn Candle",'Leafless Tree':"Leafless Tree",'Alpine Tree':"Alpine Tree",'Flower Cart':"Flower Cart",'Prayer Box':"Prayer Box"};
function decorKind(n){if(/flooring|\bfloor\b|pond tile/i.test(n))return ["Floors",'▧',"Decorative floor covering; does not occupy the structure layer."];if(/wall|fence/i.test(n))return ["Decorations",'║',"Decorative element for dividing areas."];if(/lamp|lantern|torch|candle|light|bulb/i.test(n))return ["Decorations",'✧',"Ornamental lighting element."];if(/tree|bush|plant|flower|hedge|sapling/i.test(n))return ["Decorations",'♧',"Decorative plant element."];if(/trophy|statue|idol|effigy|figure|sculpture/i.test(n))return ["Decorations",'♜',"Ornamental sculpture or trophy."];if(/fountain|pond|well/i.test(n))return ["Decorations",'≈',"Ornamental water feature."];if(/arch|gate/i.test(n))return ["Decorations",'∩',"Ornamental arch for organizing passages."];return ["Decorations",'◇',"Ornamental object with no quantified area of influence."]}
for(const row of DECOR_ROWS){let en=row.name;if(seenDecor.has(en.toLowerCase()))continue;seenDecor.add(en.toLowerCase());let [group,icon,desc]=decorKind(en),[w,h]=row.size==='n/a'?[null,null]:row.size.split('x').map(Number);const floorAssumed=group==="Floors"&&(!w||!h);if(group==="Floors"){w=1;h=1;}let id='decor-'+row.n;add(id,en,en,w,h,icon,group,desc,null,'guide',"Collection: "+row.set+(group==="Floors"?" · independent layer; one piece per tile.":''),false);if(floorAssumed)C.at(-1).floorAssumed=true;}
for(const t of C){if(t.url===PLAYER&&/II|III|Grand Shelter/.test(t.name))t.note=[t.note,"Family-level dimensions from the player survey; verify this specific upgrade."].filter(Boolean).join(' ')}
// One-per-cult limits; upgrade levels share their slot. Community reference.
const UNIQUE_GROUPS=[['fire'],['temple'],['confess'],['mating'],['drink','drink2'],['mission','mission2','mission3'],['demon1','demon2','demon3'],['heal','heal2'],['morgue','morgue2'],['dice'],['furnace','furnace2','furnace3']];
const uniqueGroup=id=>UNIQUE_GROUPS.find(g=>g.includes(id))?.[0];
for(const t of C)if(uniqueGroup(t.id)){t.unique=true;t.note=(t.note?t.note+' ':'')+"Planner limit: one per cult, including upgrades of the same structure."}
// Hitboxes de deslocamento dos seguidores, conforme levantamento do jogador.
const MOVEMENT_BLOCKERS=new Set(['temple','confess','mission','mission2','mission3','ranch','ranch2','refine','refine2','morgue','morgue2','drink','drink2','dice','bath']);
const blocksFollowerMovement=id=>MOVEMENT_BLOCKERS.has(id);
const floorColors=['#809a68','#8c7782','#a48a70','#c0b079','#a75d54','#8c9992','#ad7869','#987a5a','#c7a761','#8499a5','#72916c','#9a7385','#a8b2c7','#668da9'];let fi=0;for(const t of C)if(t.group==="Floors")t.color=floorColors[fi++%floorColors.length];
const baseCatalog=C;
