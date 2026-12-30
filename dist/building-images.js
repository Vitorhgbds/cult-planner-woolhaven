'use strict';
// Reference thumbnails: links to public wiki illustrations, not game assets bundled with the planner.
const BUILDING_ART_SOURCE='https://cult-of-the-lamb.fandom.com/wiki/Buildings';
const ART_TEEMO='https://teemo.dev/game-design/cult-of-the-lamb/wiki/media/buildings/';
const ART_FANDOM='https://static.wikia.nocookie.net/cult-of-the-lamb/images/';
const imageNameKey=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const artNames=new Map();
const teemoImages=`Shrine
Temple
Tabernacle
Tabernacle II
Tabernacle III
Confession Booth
Missionary
Missionary II
Missionary III
Offering Statue
Empowered Shrine of Disciples
Collected Shrine of Disciples
Sleeping Bag
Shelter
Grand Shelter
Shared Shelter
Leader Tent
Healing Bay
Healing Bay II
Outhouse
Outhouse II
Janitor Station
Janitor Station II
Prison
Propaganda Speakers
Body Pit
Grave
Natural Burial
Crypt
Crypt II
Crypt III
Morgue
Morgue II
Demonic Summoning Circle
Demonic Summoning Circle II
Demonic Summoning Circle III
Tailor
Knucklebones Table
Kitchen
Cooking Fire
Farm Plot
Farmer Station
Farmer Station II
Seed Silo
Fertiliser Silo
Compost Bin
Scarecrow
Trap Scarecrow
Harvest Totem
Devotion Harvest Totem
Lumberyard
Lumberyard II
Stone Mine
Stone Mine II
Refinery
Refinery II
Drinkhouse
Drinkhouse II
Drum Circle
Mating Tent
Hatchery
Hatchery II
Nursery
Rotburn Furnace
Heater
Weather Vane
Baptismal Bath
Lightning Rod
Exorcism Altar
Exorcism Altar II
Exorcism Altar III
Work Tent`;
for(const n of teemoImages.split('\n'))artNames.set(imageNameKey(n),[ART_TEEMO+n.toLowerCase().replaceAll(' ','-')+'.webp']);
const fandomImages=`Sleeping Bag|f/f0/Icon_SleepingBag.png
Shelter|b/b1/Icon_House_1.png
Grand Shelter|e/e0/Icon_House3.png
Shared Shelter|8/83/Icon_SharedHouse.png
Cooking Fire|7/7e/Icon_CookingFire.png
Kitchen|8/89/Icon_Kitchen.png
Body Pit|0/00/Icon_BodyPit.png
Grave|3/33/Icon_Grave2.png
Outhouse|c/c1/Icon_Outhouse.png
Outhouse II|0/0a/Icon_Outhouse2.png
Janitor Station|6/65/Icon_Janitor.png
Janitor Station II|6/6b/Icon_Janitor2.png
Prison|b/bf/Icon_Prison.png
Propaganda Speakers|e/e0/Icon_PropagandaSpeaker.png
Demonic Summoning Circle|c/cc/Icon_DemonSummoner.png
Demonic Summoning Circle II|d/d7/Icon_DemonSummoner2.png
Demonic Summoning Circle III|d/dd/Icon_DemonSummoner3.png
Healing Bay|2/27/Icon_HealingBay.png
Healing Bay II|7/79/Icon_HealingBay2.png
Morgue|b/b1/Icon_Morgue.png
Morgue II|9/94/Icon_Morgue2.png
Crypt|a/a6/Icon_Crypt.png
Crypt II|6/6f/Icon_Crypt2.png
Crypt III|c/ce/Icon_Crypt3.png
Tailor|d/d9/Icon_Tailor.png
Leader Tent|5/5b/Icon_Leader_Tent.png
Knucklebones Table|9/99/Table_of_the_Knuckle.png
Farm Plot|1/11/Icon_FarmPlot.png
Farmer Station|8/8f/Icon_Farm.png
Farmer Station II|1/10/Icon_Farm2.png
Scarecrow|8/83/Icon_Scarecrow.png
Trap Scarecrow|7/76/Icon_Scarecrow2.png
Compost Bin|9/93/Icon_CompostBin.png
Natural Burial|2/2f/Icon_CompostBinBody.png
Harvest Totem|b/b5/Icon_HarvestTotem.png
Devotion Harvest Totem|d/db/Icon_HarvestTotem2.png
Seed Silo|9/96/Icon_SiloSeed.png
Fertiliser Silo|4/4f/Icon_SiloFertiliser.png
Lumberyard|8/8c/Icon_Lumberjack.png
Lumberyard II|4/4c/Icon_Lumberjack_Lvl2.png
Stone Mine|f/fb/Icon_BloodstoneMine.png
Stone Mine II|3/3a/Icon_BloodstoneMine_Lvl2.png
Refinery|2/25/Icon_Refinery.png
Refinery II|4/41/Icon_Refinery2.png
Shrine|c/cd/Icon_Shrine1.png
Temple|3/37/Icon_Temple.png
Confession Booth|9/91/Icon_ConfessionBooth.png
Missionary|8/89/Icon_Missionary.png
Missionary II|7/7b/Icon_Missionary2.png
Missionary III|3/3b/Icon_Missionary3.png
Tabernacle|a/a0/Icon_ShrinePassive1.png
Tabernacle II|5/5f/Icon_ShrinePassive2.png
Tabernacle III|b/bd/Icon_ShrinePassive3.png
Offering Statue|6/62/Icon_OfferingStatue.png
Empowered Shrine of Disciples|1/1e/Sactx-0-4096x4096-Crunch-BuildingIcons-cd00352c.png
Collected Shrine of Disciples|6/6a/Sactx-0-4096x4096-Crunch-BuildingIcons-cd00352c_%281%29.png
Drinkhouse|4/45/Icon_Drink_House.png
Drinkhouse II|5/59/Icon_Drink_House_II.png
Mating Tent|4/46/Icon_Mating_Tent.png
Hatchery|2/22/Icon_Hatchery.png
Hatchery II|7/7a/Icon_Hatchery_II.png
Nursery|f/fd/Icon_Baby_Pen.png
Drum Circle|b/b2/Icon_Drum_Circle.png
Wooden Lanterns|3/39/Icon_TwigLamp.png
Crown Fountain|e/e7/Icon_Fountain.png
Wreath|3/33/Icon_WreathStick.png
Tree Stump Lamb Statue|0/04/Icon_StumpLambStatue.png
Stonehenge|b/b9/Icon_StoneHenge.png
Pond|7/76/Icon_Pond.png
Leafy Flower Sculpture|b/b8/Icon_LeafyFlowerSculpture.png
Leafy Lantern|5/54/Icon_LeafyLantern.png
Lamb Flag Statue|0/06/Icon_LambFlagStatue.png
Stone Candle|b/b1/Icon_StoneCandle.png
Flower Arch|4/4e/Icon_FlowerArch.png
Camellia Bed|c/c3/Icon_FlowerBox1.png
Candle Barrel|0/0e/Icon_CandleBarrel.png
Small Stone Candle|c/cf/Icon_SmallStoneCandle.png
Twig Wall|3/36/Icon_WallTwigs.png
Grass Wall|d/d1/Icon_WallGrass.png
Potted Bush|f/f6/Icon_PottedBush.png
Ancient Stone|9/91/Icon_StoneDecoration1.png
Flag of the Crown|0/0a/Icon_CrownFlag.png
Bone Arch|e/eb/Icon_BoneArch.png
Barrel of Bones|6/61/Icon_BoneBarrel.png
Skull Candle|a/a7/Icon_BoneCandle.png
Skeleton Crown Flag|7/7c/Icon_BoneFlagCrown.png
Bone Lantern|5/56/Icon_BoneLantern.png
Pile O' Skulls|5/58/Icon_BonePillar.png
Bone Wall|9/95/Icon_WallBone.png
Bone Sculpture|4/4b/Icon_BoneSculpture.png
Massive Monster Shrine|7/76/Icon_MassiveMonsterShrine.png
The One Who Waits Trophy|2/2f/Icon_DeathCatShrine.png
Wall Flower Pot|c/c9/Icon_FlowerPotWall.png
Leafy Lamp Post|2/20/Icon_LeafyLampPost.png
Flower Vase|a/a2/Icon_FlowerVase.png
Watering Can|a/a2/Icon_WateringCan.png
Small Flower Cart|3/3a/Icon_FlowerCartSmall.png
Weeping Shrine|0/09/Icon_WeepingShrine.png
Flower Flooring|c/c2/Icon_Tile_Flowers.png
Gem of Gore|e/e9/Icon_OldFaith_Crystal.png
Flag of the Old Faith|7/79/Icon_OldFaith_Flag.png
Fount of Desolation|c/ce/Icon_OldFaith_Fountain.png
Iron Maiden of Old Faith|5/54/Icon_OldFaith_IronMaiden.png
Shrine of the Old Faith|4/41/Icon_OldFaith_Shrine.png
The Eternal Flame|6/65/Icon_OldFaith_Torch.png
Walls of Ruin|8/8e/Icon_OldFaith_Wall.png
Flooring of the Old Faith|1/17/Icon_Tile_OldFaith.png
Skull of Impurity|7/71/C74a646d-aeb7-4033-ac0c-1c611b5907ff.png
Flowers of Seduction|b/ba/B4bbbc99-268d-4b3c-8cc3-91861a4ee469.png
Vase of Vanity|6/6f/5a70e36d-0ce0-4fd2-8b75-c512a61db997.png
Scent of Sin Incense|3/37/5676a606-0a96-4e1a-b49c-53e54fa63bc7.png
Lamb of Gold|4/4a/963c65a3-962b-43aa-a95d-592169f9ff6d.png
Rose Covered Cross|b/b2/B26c8cf5-5544-4888-8e95-f3eb630659db.png
Small Pagoda|4/44/Smallpagoda.png
Vase of Peonies|9/94/PilgrimDecorBanner2.png
Bamboo Wall|8/85/PilgrimDecorBanner3.png
Bonsai Tree|1/14/PilgrimDecorBanner4.png
Hanging Lantern|3/36/PilgrimDecorBanner5.png
Twitch Flag of the Crown|8/88/Icon_Twitch_CrownFlag.png
Bag of Mushrooms|5/5a/Icon_Twitch_MushroomBag.png
Twitch Potted Bush|6/69/Icon_Twitch_RoseBush.png
Twitch Stone Flag|e/ea/Icon_Twitch_FlagRock.png
Stone Statue|8/8a/Icon_Twitch_StoneStatue.png
Wooden Guardian|d/dd/Icon_Twitch_WoodenGuardian.png
Flower Bottle|1/13/Leafy_Sculpture_.png
Large Mushroom Candle|e/e3/Mushroom-candle.png
Leafy Sculpture|c/ca/Leafy_Sculpture_%28the_actual_one_LOL%29.png
Pea|b/bb/Icon_Pea.png
Owe|9/91/Icon_Owe.png
Geeh|6/68/Icon_Geeh.png
The Goat Effigy|7/77/Goat_Effigy.png
The Goat Statue|1/1a/Goat-statue.png
The Goat Vase|4/41/Goat-plant.png
Manicured Hedge|3/3a/Manicured_Hedge.jpg
Whittled Lamp Post|9/98/Whittled_lamp_post.jpg
Mysterious Fruit Statue|8/82/Mysterious_fruit_statue.jpg
Lovely Arrangement|9/9c/Lovely_arrangement.jpg
Overgrown Well|f/f4/Overgrown_well.jpg
Lamb Plush Effigy|7/73/Icon_Plush.png
Blood Moon Candle|d/d6/Blood_Moon_Candle.png
Blood Moon Skull|f/fb/Blood_Moon_Skull.png
Blood Moon Tree|3/38/Blood_Moon_Tree.png
Blood Moon Pumpkin|c/c1/Blood_Moon_Pumpkin.png
Alchemy Engine|0/06/Icon_Alchemy_Engine.png
Deerclops Figure|4/41/Icon_Deerclops_Figure.png
Marble Tree|a/ab/Icon_Marble_Tree.png
Pig Head|1/1e/Icon_Pig_Head.png
Science Machine|7/73/Icon_Science_Machine.png
Potted Treeguard|c/c1/Icon_Potted_Treeguard.png
Hay Wall|0/02/Icon_Hay_Wall.png
Beefalo Skeleton|4/4a/Icon_Beefalo_Skeleton.png
Glommer Statue|2/2d/Icon_Glommer_Statue.png
Fortuitous Tree|b/bc/Icon_CNY_Tree.webp
Fortuitous Statue|3/3d/Icon_CNY_Dragon.webp
Fortuitous Lantern|a/a0/Icon_CNY_Lantern.webp
Stone Candle Lamp|1/13/Icon_StoneCandleLamp.png
Prayer Box|b/bc/Icon_PostBox.png
Flower Cart|3/36/Icon_FlowerCart.png
Dirt Flooring|9/98/Icon_Tile_Mud.png
Hay Flooring|6/6b/Icon_Tile_Hay.png
Lava Flooring|6/6f/Icon_Tile_Blood.png
Cobblestone Flooring|1/19/Icon_Tile_Rocks.png
Brick Flooring|4/49/Icon_Tile_Bricks.png
Plank Flooring|a/aa/Icon_Tile_Planks.png
Gold Flooring|8/89/Icon_Tile_Gold.png
Mosaic Flooring|3/31/Icon_Tile_Mosaic.png
Forest Flooring|0/08/Icon_Tile_FloweryRocky.png
Farm Plot Sign|0/0f/Icon_FarmPlotSign.png
Flower Barrow|7/70/Icon_Barrow.png
Stone Wall|1/1f/Icon_WallStone.png
Large Torch|5/55/Icon_TorchBig.png
Hay Bale|2/26/Icon_HayBale.png
Hay Pile|6/6b/Icon_HayPile.png
Stone Flag|a/a0/Icon_StoneFlag.png
Leshy Trophy|7/75/Icon_CrownShrine_0.png
Little Mushroom|c/c0/Icon_Mushroom1.png
Small Mushroom Candle|0/06/Icon_MushroomCandle1.png
Mushroom Flag|c/cf/Icon_FlagMushroom.png
Stone Mushroom|d/d6/Icon_StoneMushroom.png
Pumpkin Pile|f/f2/Icon_PumpkinPile.png
Carved Pumpkin|5/5b/Icon_PumpkinStool.png
Mushroom Sculpture|9/91/Icon_MushroomSculpture.png
Heket Trophy|7/7f/Icon_CrownShrine_1.png
Crystal Lamp|7/78/Icon_CrystalLamp.png
Crystal Lantern|d/d0/Icon_CrystalLight.png
Crystal Rock|a/ad/Icon_CrystalRock.png
Crystal Statue|7/72/Icon_CrystalStatue.png
Crystal Window|2/29/Icon_CrystalWindow.png
Crystal Flag|8/83/Icon_FlagCrystal.png
Crystal Tree|4/46/Icon_CrystalTree.png
Kallamar Trophy|0/04/Icon_CrownShrine_2.png
Spider Silk Wall|e/e7/Icon_WallSpider.png
Giant Skull|a/ad/Icon_BoneSkullBig.png
Skull Pile|8/82/Icon_BoneSkullPile.png
Spider Lantern|4/4c/Icon_SpiderLantern.png
Spider Pillar|4/49/Icon_SpiderPillar.png
Spider Torch|8/82/Icon_SpiderTorch.png
Web Crown Sculpture|a/a2/Icon_SpiderWebCrownSculpture.png
Shamura Trophy|f/f2/Icon_CrownShrine_3.png
Work Tent|d/d1/Work_Tent_%28Selection%29.png
Exorcism Altar|8/8c/ExorcismAlter1.webp
Exorcism Altar II|b/bf/ExorcismAlter2.webp
Exorcism Altar III|2/2c/ExorcismAlter3.webp
Weather Vane|0/00/Weather_Vane_%28Selection%29.png
Lightning Rod|2/2f/Lightning_Rod_%28Selection%29.png
Rotburn Furnace|7/72/RotburnFurnace1.webp
Heater|f/f0/Heater_%28Selection%29.png
Yngya Trophy|3/32/Yngya_Trophy_%28Selection%29.png
Large Egg|5/5d/Large_Egg.png
Effigy of the Owl|f/f5/Haro_easter_egg_Statue.png
Specimen of Turua|4/43/Specimen_of_Turua.png
Warracka's Seed|4/48/Warracka%27s_Seed.png
Hedge of Yngya|f/f6/Hedge_of_Yngya_%28Selection%29.png
Flag of Scripture|9/9c/Icon_ScriptureFlag.png
House II|b/b1/Icon_House_2.png
Food Storage|c/cf/Food_Storage.png
Food Storage II|7/7c/Food_Storage_II.png
Torch|a/a4/Icon_Torch.png
Simple Shrub|6/69/Icon_Shrub.png
Small Bell Statue|e/e8/Icon_BellStatueSmall.png
Golden Bell Statue|a/aa/Icon_BellStatue.png
Mushroom Candle Shrine|4/4c/Icon_MushroomCandle3.png
Mushroom Cluster|6/6a/Icon_Mushroom2.png
Spider Silk Sculpture|3/3c/Icon_SpiderSculpture.png
Witness’s All Seeing Eye|b/ba/Icon_DecorationVideo.png
Red Carpet Flooring|d/d9/Icon_Tile_RedGrass.png
Marked Flooring|0/05/Icon_Tile_PlanksSpooky.png
Table of Offerings|6/69/Icon_Table_of_Offerings.png
Wooly Shack|e/ea/Icon_WoolyShack.png
Thawing Harvest Totem|4/41/Icon_CropGrower.png`;
for(const line of fandomImages.split('\n')){let [name,path]=line.split('|'),key=imageNameKey(name);artNames.set(key,[ART_FANDOM+path+'/revision/latest',...(artNames.get(key)||[])]);}
// Public reference links verified in the Buildings table, including its Paths and DLC sections.
const additionalFandom=`Wooden Lanterns|3/39/Icon_TwigLamp.png
Crown Fountain|e/e7/Icon_Fountain.png
Wreath|3/33/Icon_WreathStick.png
Tree Stump Lamb Statue|0/04/Icon_StumpLambStatue.png
Stonehenge|b/b9/Icon_StoneHenge.png
Pond|7/76/Icon_Pond.png
Leafy Flower Sculpture|b/b8/Icon_LeafyFlowerSculpture.png
Leafy Lantern|5/54/Icon_LeafyLantern.png
Lamb Flag Statue|0/06/Icon_LambFlagStatue.png
Stone Candle|b/b1/Icon_StoneCandle.png
Flower Arch|4/4e/Icon_FlowerArch.png
Camellia Bed|c/c3/Icon_FlowerBox1.png
Candle Barrel|0/0e/Icon_CandleBarrel.png
Small Stone Candle|c/cf/Icon_SmallStoneCandle.png
Twig Wall|3/36/Icon_WallTwigs.png
Grass Wall|d/d1/Icon_WallGrass.png
Potted Bush|f/f6/Icon_PottedBush.png
Ancient Stone|9/91/Icon_StoneDecoration1.png
Flag of the Crown|0/0a/Icon_CrownFlag.png
Bone Arch|e/eb/Icon_BoneArch.png
Barrel of Bones|6/61/Icon_BoneBarrel.png
Skull Candle|a/a7/Icon_BoneCandle.png
Skeleton Crown Flag|7/7c/Icon_BoneFlagCrown.png
Bone Lantern|5/56/Icon_BoneLantern.png
Pile O' Skulls|5/58/Icon_BonePillar.png
Bone Wall|9/95/Icon_WallBone.png
Bone Sculpture|4/4b/Icon_BoneSculpture.png
Massive Monster Shrine|7/76/Icon_MassiveMonsterShrine.png
The One Who Waits Trophy|2/2f/Icon_DeathCatShrine.png
Wall Flower Pot|c/c9/Icon_FlowerPotWall.png
Leafy Lamp Post|2/20/Icon_LeafyLampPost.png
Flower Vase|a/a2/Icon_FlowerVase.png
Watering Can|a/a2/Icon_WateringCan.png
Small Flower Cart|3/3a/Icon_FlowerCartSmall.png
Weeping Shrine|0/09/Icon_WeepingShrine.png
Flower Flooring|c/c2/Icon_Tile_Flowers.png
Gem of Gore|e/e9/Icon_OldFaith_Crystal.png
Flag of the Old Faith|7/79/Icon_OldFaith_Flag.png
Fount of Desolation|c/ce/Icon_OldFaith_Fountain.png
Iron Maiden of Old Faith|5/54/Icon_OldFaith_IronMaiden.png
Shrine of the Old Faith|4/41/Icon_OldFaith_Shrine.png
The Eternal Flame|6/65/Icon_OldFaith_Torch.png
Walls of Ruin|8/8e/Icon_OldFaith_Wall.png
Flooring of the Old Faith|1/17/Icon_Tile_OldFaith.png
Skull of Impurity|7/71/C74a646d-aeb7-4033-ac0c-1c611b5907ff.png
Flowers of Seduction|b/ba/B4bbbc99-268d-4b3c-8cc3-91861a4ee469.png
Vase of Vanity|6/6f/5a70e36d-0ce0-4fd2-8b75-c512a61db997.png
Scent of Sin Incense|3/37/5676a606-0a96-4e1a-b49c-53e54fa63bc7.png
Lamb of Gold|4/4a/963c65a3-962b-43aa-a95d-592169f9ff6d.png
Rose Covered Cross|b/b2/B26c8cf5-5544-4888-8e95-f3eb630659db.png
Small Pagoda|4/44/Smallpagoda.png
Vase of Peonies|9/94/PilgrimDecorBanner2.png
Bamboo Wall|8/85/PilgrimDecorBanner3.png
Bonsai Tree|1/14/PilgrimDecorBanner4.png
Hanging Lantern|3/36/PilgrimDecorBanner5.png
Twitch Flag of the Crown|8/88/Icon_Twitch_CrownFlag.png
Bag of Mushrooms|5/5a/Icon_Twitch_MushroomBag.png
Twitch Potted Bush|6/69/Icon_Twitch_RoseBush.png
Twitch Stone Flag|e/ea/Icon_Twitch_FlagRock.png
Stone Statue|8/8a/Icon_Twitch_StoneStatue.png
Wooden Guardian|d/dd/Icon_Twitch_WoodenGuardian.png
Flower Bottle|1/13/Leafy_Sculpture_.png
Large Mushroom Candle|e/e3/Mushroom-candle.png
Leafy Sculpture|c/ca/Leafy_Sculpture_%28the_actual_one_LOL%29.png
Pea|b/bb/Icon_Pea.png
Owe|9/91/Icon_Owe.png
Geeh|6/68/Icon_Geeh.png
The Goat Effigy|7/77/Goat_Effigy.png
The Goat Statue|1/1a/Goat-statue.png
The Goat Vase|4/41/Goat-plant.png
Manicured Hedge|3/3a/Manicured_Hedge.jpg
Whittled Lamp Post|9/98/Whittled_lamp_post.jpg
Mysterious Fruit Statue|8/82/Mysterious_fruit_statue.jpg
Lovely Arrangement|9/9c/Lovely_arrangement.jpg
Overgrown Well|f/f4/Overgrown_well.jpg
Lamb Plush Effigy|7/73/Icon_Plush.png
Blood Moon Candle|d/d6/Blood_Moon_Candle.png
Blood Moon Skull|f/fb/Blood_Moon_Skull.png
Blood Moon Tree|3/38/Blood_Moon_Tree.png
Blood Moon Pumpkin|c/c1/Blood_Moon_Pumpkin.png
Alchemy Engine|0/06/Icon_Alchemy_Engine.png
Deerclops Figure|4/41/Icon_Deerclops_Figure.png
Marble Tree|a/ab/Icon_Marble_Tree.png
Pig Head|1/1e/Icon_Pig_Head.png
Science Machine|7/73/Icon_Science_Machine.png
Potted Treeguard|c/c1/Icon_Potted_Treeguard.png
Hay Wall|0/02/Icon_Hay_Wall.png
Beefalo Skeleton|4/4a/Icon_Beefalo_Skeleton.png
Glommer Statue|2/2d/Icon_Glommer_Statue.png
Fortuitous Tree|b/bc/Icon_CNY_Tree.webp
Fortuitous Statue|3/3d/Icon_CNY_Dragon.webp
Fortuitous Lantern|a/a0/Icon_CNY_Lantern.webp
Stone Candle Lamp|1/13/Icon_StoneCandleLamp.png
Prayer Box|b/bc/Icon_PostBox.png
Flower Cart|3/36/Icon_FlowerCart.png
Dirt Flooring|9/98/Icon_Tile_Mud.png
Hay Flooring|6/6b/Icon_Tile_Hay.png
Lava Flooring|6/6f/Icon_Tile_Blood.png
Cobblestone Flooring|1/19/Icon_Tile_Rocks.png
Brick Flooring|4/49/Icon_Tile_Bricks.png
Plank Flooring|a/aa/Icon_Tile_Planks.png
Gold Flooring|8/89/Icon_Tile_Gold.png
Mosaic Flooring|3/31/Icon_Tile_Mosaic.png
Forest Flooring|0/08/Icon_Tile_FloweryRocky.png
Farm Plot Sign|0/0f/Icon_FarmPlotSign.png
Flower Barrow|7/70/Icon_Barrow.png
Stone Wall|1/1f/Icon_WallStone.png
Large Torch|5/55/Icon_TorchBig.png
Hay Bale|2/26/Icon_HayBale.png
Hay Pile|6/6b/Icon_HayPile.png
Stone Flag|a/a0/Icon_StoneFlag.png
Leshy Trophy|7/75/Icon_CrownShrine_0.png
Little Mushroom|c/c0/Icon_Mushroom1.png
Small Mushroom Candle|0/06/Icon_MushroomCandle1.png
Mushroom Flag|c/cf/Icon_FlagMushroom.png
Stone Mushroom|d/d6/Icon_StoneMushroom.png
Pumpkin Pile|f/f2/Icon_PumpkinPile.png
Carved Pumpkin|5/5b/Icon_PumpkinStool.png
Mushroom Sculpture|9/91/Icon_MushroomSculpture.png
Heket Trophy|7/7f/Icon_CrownShrine_1.png
Crystal Lamp|7/78/Icon_CrystalLamp.png
Crystal Lantern|d/d0/Icon_CrystalLight.png
Crystal Rock|a/ad/Icon_CrystalRock.png
Crystal Statue|7/72/Icon_CrystalStatue.png
Crystal Window|2/29/Icon_CrystalWindow.png
Crystal Flag|8/83/Icon_FlagCrystal.png
Crystal Tree|4/46/Icon_CrystalTree.png
Kallamar Trophy|0/04/Icon_CrownShrine_2.png
Spider Silk Wall|e/e7/Icon_WallSpider.png
Giant Skull|a/ad/Icon_BoneSkullBig.png
Skull Pile|8/82/Icon_BoneSkullPile.png
Spider Lantern|4/4c/Icon_SpiderLantern.png
Spider Pillar|4/49/Icon_SpiderPillar.png
Spider Torch|8/82/Icon_SpiderTorch.png
Web Crown Sculpture|a/a2/Icon_SpiderWebCrownSculpture.png
Shamura Trophy|f/f2/Icon_CrownShrine_3.png
Yngya Trophy|3/32/Yngya_Trophy_%28Selection%29.png
Large Egg|5/5d/Large_Egg.png
Effigy of the Owl|f/f5/Haro_easter_egg_Statue.png
Specimen of Turua|4/43/Specimen_of_Turua.png
Warracka's Seed|4/48/Warracka%27s_Seed.png
Hedge of Yngya|f/f6/Hedge_of_Yngya_%28Selection%29.png
Flag of Scripture|9/9c/Icon_ScriptureFlag.png
Torch|a/a4/Icon_Torch.png
Simple Shrub|6/69/Icon_Shrub.png
Small Bell Statue|e/e8/Icon_BellStatueSmall.png
Golden Bell Statue|a/aa/Icon_BellStatue.png
Mushroom Candle Shrine|4/4c/Icon_MushroomCandle3.png
Mushroom Cluster|6/6a/Icon_Mushroom2.png
Spider Silk Sculpture|3/3c/Icon_SpiderSculpture.png
Witness’s All Seeing Eye|b/ba/Icon_DecorationVideo.png
Red Carpet Flooring|d/d9/Icon_Tile_RedGrass.png
Marked Flooring|0/05/Icon_Tile_PlanksSpooky.png
Table of Offerings|6/69/Icon_Table_of_Offerings.png`;
for(const line of additionalFandom.split('\n')){let [n,path]=line.split('|');let k=imageNameKey(n);if(!artNames.has(k))artNames.set(k,[ART_FANDOM+path+'/revision/latest']);}
// External reference links verified against the rendered JustGameGuides catalog.
const GUIDE_ART_SOURCE='https://justgameguides.com/game/cult-of-the-lamb/structures';
const GUIDE_ART_CDN='https://cdn.justgameguides.com/images/cult_of_the_lamb/structures/';
const guideArtNames=new Map();
const guideReferences=`Rotburn Furnace|Icon_Furnace
Rotburn Furnace II|Icon_Furnace2
Rotburn Furnace III|Icon_Furnace3
Rotburn Mine|Icon_RotstoneMine
Rotburn Mine II|Icon_RotstoneMine2
Ranch Fence|Icon_RanchFence
Lightning Rod|Icon_LightningRod
Lightning Rod II|Icon_LightningRod2
Seed Storage|Icon_DumpSeed
Fertiliser Storage|Icon_DumpFertiliser
Ranch|Icon_Ranch
Ranch II|Icon_Ranch2
Trough|Icon_RanchTrough
Medic Station|Icon_Medic
Hutch|Icon_RanchHutch
Racing Gate|Icon_RacingGate
Wolf Trap|Icon_WolfTrap
Carpentry Station|Icon_ToolShed
Butcher’s Block|Icon_ChoppingBlock
Rotted Flooring|Icon_Tile_Rot
Woolhaven Floor|Icon_Tile_Woolhaven
Pond Tile|Icon_Tile_Water
Shy Bush|Icon_Woolhaven_Bush1
Crooked Bush|Icon_Woolhaven_Bush2
Bell Fountain|Icon_Woolhaven_Fountain
Yngya Idol|Icon_Woolhaven_SmallStatue1
Bell Plinth|Icon_Woolhaven_SmallStatue2
Woolhaven Lamppost|Icon_Woolhaven_LampPost
Leafless Tree|Icon_Woolhaven_Tree
Woolhaven Wall|Icon_Woolhaven_Wall
Marchosias Trophy|Icon_Wolf_Shrine
Executioner Trophy|Icon_Executioner_Shrine
Cresent Vase|Icon_Woolhaven_Vase
Sun Rug|Icon_Woolhaven_Rug
Barrel of Swords|Icon_Woolhaven_Barrel1
Barrel of Spears|Icon_Woolhaven_Barrel2
Tall Candle|Icon_Woolhaven_Candle
Large Bell|Icon_Woolhaven_Bells
Summer Candle|Icon_Yngya_Candle
Bucket of First Blooms|Icon_Yngya_FlowerBucket
Bundle of Young Branches|Icon_Yngya_StickBundle
Potted Daisies|Icon_Yngya_TallFlowers
Summer Sapling|Icon_Yngya_Tree
Tall Chimney|Icon_SteamPunk_Chimney1
Small Chimney|Icon_SteamPunk_Chimney2
Yewbark Lampost|Icon_SteamPunk_LampPost
Yewbark Clock|Icon_SteamPunk_Clock
Yewbark Wall|Icon_SteamPunk_Wall
Yewbark Plant|Icon_SteamPunk_Plant
Spark Bulb|Icon_Wolf_Bulb
Piked Cultist I|Icon_Wolf_Cultist1
Piked Cultist II|Icon_Wolf_Cultist2
Rendering of the Mountain|Icon_Wolf_Diorama
Firepit|Icon_Wolf_FirePit
Charged Lamp|Icon_Wolf_LampPost
Sparking Pillar|Icon_Wolf_Pillar1
Static Post|Icon_Wolf_Pillar2
Faithless Altar|Icon_Wolf_Statue1
Lupine Statue|Icon_Wolf_Statue2
Alchemist's Instrument I|Icon_Wolf_Statue3
Alchemist's Instrument II|Icon_Wolf_Statue4
Alchemist's Instrument III|Icon_Wolf_Statue5
Energy Coil|Icon_Wolf_Tesla
Alpine Tree|Icon_Wolf_Tree
Wire Bundle|Icon_Wolf_Wires
Bottled Rot|Icon_Rot_Bottle
Bucket o' Guts|Icon_Rot_Bucket
Tall Cage|Icon_Rot_Cage1
Small Cage|Icon_Rot_Cage2
Flaming Cauldron|Icon_Rot_Cauldron
Rot Fountain|Icon_Rot_Diorama
Strange Machine|Icon_Rot_FireMachine
Iron Maiden of Ram Horn|Icon_Rot_IronMaiden
Wailing Bush|Icon_Rot_Lump1
Potted Eyeball|Icon_Rot_Lump2
Groaning Pillar|Icon_Rot_Pillar1
Gawking Post|Icon_Rot_Pillar2
Rotburn Altar|Icon_Rot_RotStone1
Rotburn Candle|Icon_Rot_RotStone2
Reaching Tentacle|Icon_Rot_Tentacle
Rotburn Wall|Icon_Rot_Wall`;
for(const line of guideReferences.split('\n')){const [name,file]=line.split('|'),key=imageNameKey(name),url=GUIDE_ART_CDN+file+'.webp';guideArtNames.set(key,url);artNames.set(key,[url,...(artNames.get(key)||[])]);}
function guideArtSource(t){return guideArtNames.has(imageNameKey(t?.en));}
const imageAliases={'food storage container':'food storage','food storage container ii':'food storage ii'};
// All former photo-only references now have specific catalog imagery.
const userArt={};
function artTier(t){return (String(t?.en||t?.name||'').match(/\s(II|III)$/i)||[])[1]?.toUpperCase()||''}
function buildingArt(t){let name=imageNameKey(t?.en),k=imageAliases[name]||name,base=k.replace(/\s(?:ii|iii)$/,'');return [...new Set([...(artNames.get(k)||[]),...(base!==k&&!guideArtNames.has(k)?(artNames.get(base)||[]):[]),...(userArt[t?.id]?[userArt[t.id].url]:[])])];}
function addTierBadge(span,t){const tier=artTier(t);if(tier){let b=document.createElement('b');b.className='art-tier';b.textContent=tier;span.append(b);}}

const artCache=new Map();
let artFrame=0;
function requestArtRedraw(){if(artFrame)return;artFrame=requestAnimationFrame(()=>{artFrame=0;if(typeof draw==='function')draw();window.dispatchEvent(new Event('cult-art-ready'));});}
function artImage(t){
 const sources=buildingArt(t);if(!sources.length)return null;
 let k=sources[0],record=artCache.get(k);if(record)return record;
 let img=new Image(),attempt=0;record={img,ready:false,failed:false};artCache.set(k,record);
 img.referrerPolicy='no-referrer';img.decoding='async';
 img.onload=()=>{record.ready=img.naturalWidth>0;requestArtRedraw()};
 img.onerror=()=>{if(++attempt<sources.length)img.src=sources[attempt];else{record.failed=true;requestArtRedraw()}};
 img.src=sources[0];return record;
}
function paintBuildingArt(g,t,x,y,w,h){
 let entry=artImage(t);if(!entry?.ready)return false;
 const im=entry.img,crop=userArt[t?.id]?.crop||[0,0,im.naturalWidth,im.naturalHeight],scale=Math.min(w/crop[2],h/crop[3]),iw=crop[2]*scale,ih=crop[3]*scale;
 g.drawImage(im,...crop,x-iw/2,y-ih/2,iw,ih);const tier=artTier(t);if(tier&&w>=13){g.save();const font=Math.max(7,Math.min(13,h*.38));g.font='bold '+font+'px system-ui';g.textBaseline='middle';g.textAlign='center';const tw=g.measureText(tier).width+3,bx=x+w*.15,by=y+h*.19;g.fillStyle='#17221d';g.fillRect(bx-tw/2,by-font*.6,tw,font*1.2);g.fillStyle='#fff0c5';g.fillText(tier,bx,by);g.restore();}return true;
}
function artThumbnail(t,cls='tileicon'){
 let span=document.createElement('span');span.className=cls;span.textContent=t?.icon||'◇';
 span.style.background=t?.color||'#b598bf';span.style.color='#15251e';addTierBadge(span,t);
 const urls=buildingArt(t);if(!urls.length){span.title="Reference image not yet available";return span}
 let img=document.createElement('img'),i=0;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onload=()=>{span.classList.add('has-art');let photo=userArt[t?.id];if(photo){let [x,y,w,h]=photo.crop;span.replaceChildren();span.style.backgroundImage='url("'+photo.url+'")';span.style.backgroundSize=(img.naturalWidth/w*100)+'% '+(img.naturalHeight/h*100)+'%';span.style.backgroundPosition=(x/(img.naturalWidth-w)*100)+'% '+(y/(img.naturalHeight-h)*100)+'%';span.style.backgroundRepeat='no-repeat';span.title=photo.label}else span.replaceChildren(img);addTierBadge(span,t)};
 img.onerror=()=>{if(++i<urls.length)img.src=urls[i];else span.title="Reference image currently unavailable"};
 // Keep in DOM for native lazy loading and show the existing symbol during loading.
 span.append(img);img.className='building-thumb';img.src=urls[0];return span;
}
