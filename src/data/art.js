import {swordIcon} from '../ui/sword-icons.js';
import {swordArts,swordTraits} from './swords.js';
import {frontierBosses} from './frontier-enemies.js';
import {vehicles,largeObstacles} from './wrecks.js';
import {textures} from './spell-art.js';
const root = new URL('../../assets/', import.meta.url);

export const art = {
  coral:'world/frontiers/coral.svg',iceShard:'world/frontiers/iceShard.svg',
  kiln:'world/frontiers/kiln.svg',lotus:'world/frontiers/lotus.svg',
  slimeRuby:'actors/player/ruby.png',slimeGale:'actors/player/gale.png',slimeMoon:'actors/player/moon.png',slimeBloom:'actors/player/bloom.png',
  amethyst:'actors/bosses/amethyst.png',
  orbit:'actors/bosses/orbit.png',
  luna:'actors/bosses/luna.png',
  eclipse:'actors/bosses/eclipse.png',
  selene:'actors/bosses/selene.png',
  moonJelly:'actors/enemies/moonJelly.png',
  moonEye:'actors/enemies/moonEye.png',
  moonRock:'actors/enemies/moonRock.png',
  lander:'world/extra/lander.png',
  crystal:'world/extra/crystal.png',
  moonStone:'world/extra/moonStone.png',
  lodgeReefShell:'world/houses/lodgeReefShell.svg',
  lodgeReefNautilus:'world/houses/lodgeReefNautilus.svg',
  lodgeReefKelp:'world/houses/lodgeReefKelp.svg',
  lodgeFrostSpire:'world/houses/lodgeFrostSpire.svg',
  lodgeFrostDome:'world/houses/lodgeFrostDome.svg',
  lodgeFrostGable:'world/houses/lodgeFrostGable.svg',
  lodgeForgeHearth:'world/houses/lodgeForgeHearth.svg',
  lodgeForgeCupola:'world/houses/lodgeForgeCupola.svg',
  lodgeForgeAnvil:'world/houses/lodgeForgeAnvil.svg',
  lodgeForestCap:'world/houses/cap.png',lodgeForestOak:'world/houses/hollow.png',
  lodgeDesertTent:'world/houses/tent.png',lodgeDesertGate:'world/houses/gate.png',
  lodgeCityBank:'world/houses/bank.png',lodgeCityDepot:'world/houses/depot.png',
  lodgeMoonBase:'world/houses/base.png',lodgeMoonSpire:'world/houses/spire.png',
  oak:'world/props/oak.png',willow:'world/props/willow.png',
  maple:'world/props/maple.png',jacaranda:'world/props/jacaranda.png',
  lodgeForest:'world/houses/forest.png',lodgeDesert:'world/houses/desert.png',
  lodgeCity:'world/houses/city.png',lodgeMoon:'world/houses/moon.png',palaceFloor:'world/houses/palace.webp',
  temple:'world/extra/temple.png',
  pyramid:'world/extra/pyramid.png',
  moonFlower:'world/extra/moonFlower.png',
  chip:'world/detail/chip.png',
  geode:'world/detail/geode.png',
  forestBox:'ui/items/forestBox.png',
  desertBox:'ui/items/desertBox.png',
  cityBox:'ui/items/cityBox.png',
  moonBox:'ui/items/moonBox.png',
  relicBox:'ui/items/relicBox.png',
  slime:'actors/player/slime.png',
  slimePearl:'actors/player/pearl.svg',slimeQuartz:'actors/player/quartz.svg',
  slimeZest:'actors/player/zest.svg',slimeInk:'actors/player/ink.svg',
  slimeMoss:'actors/player/moss.png', slimeAmber:'actors/player/amber.png',
  slimeLilac:'actors/player/lilac.png', slimeIce:'actors/player/ice.png',
  mushroom:'actors/enemies/mushroom.png', wisp:'actors/enemies/wisp.png', golem:'actors/enemies/golem.png',
  scarlet:'actors/bosses/scarlet.png', hollow:'actors/bosses/hollow.png', dusk:'actors/bosses/dusk.png',
  bramble:'actors/bosses/bramble.png', ancient:'actors/bosses/ancient.png',
  pine:'world/props/pine.png', stone:'world/props/stone.png', fern:'world/props/fern.png', mushrooms:'world/props/mushrooms.png',
  chest:'ui/items/chest.png', bomb:'ui/items/bomb.png', magnet:'ui/items/magnet.png', gem:'ui/items/gem.png',
  lantern:'ui/camp/lantern.png',
  sandstone:'world/desert/sandstone.png', cactus:'world/desert/cactus.png',
  tower:'world/city/tower.png', rubble:'world/city/rubble.png',
  apartment:'world/city/apartment.png', spire:'world/city/spire.png',
  car:'world/city/car.png', shelter:'world/city/shelter.png',
  monolith:'world/city/monolith.png', crown:'world/city/crown.png',
  van:'world/city/van.png', barricade:'world/city/barricade.png',
  scorpion:'actors/enemies/scorpion.png', drone:'actors/enemies/drone.png',
  mirage:'actors/enemies/mirage.png', sandstoneGuard:'actors/enemies/sandstone-guard.png',
  staticRelay:'actors/enemies/static-relay.png', sweeper:'actors/enemies/sweeper.png',
  sphinx:'actors/bosses/sphinx.png', sentinel:'actors/bosses/sentinel.png',
  duneScorpion:'actors/bosses/dune-scorpion.png', sunWarden:'actors/bosses/sun-warden.png',
  mirageKing:'actors/bosses/mirage-king.png', sandOracle:'actors/bosses/sand-oracle.png',
  overseer:'actors/bosses/overseer.png', streetCrusher:'actors/bosses/street-crusher.png',
  runner:'actors/bosses/runner.png', coil:'actors/bosses/coil.png',
  weaponBolt:'weapons/models/bolt.png', weaponRing:'weapons/models/ring.png',
  weaponSpark:'weapons/models/spark.png', weaponMine:'weapons/models/mine.png',
  weaponSprite:'weapons/models/sprite.png', weaponStorm:'weapons/models/storm.png',
  weaponGrove:'weapons/models/grove.png', waterBolt:'weapons/models/projectile.png',
  weaponNeedle:'weapons/models/needle.png', weaponFrost:'weapons/models/frost.png',
  weaponPrism:'weapons/models/prism.png', weaponBloom:'weapons/models/bloom.png',
  weaponMoth:'weapons/models/moth.png', weaponWinter:'weapons/models/winter.png',
  weaponFlock:'weapons/models/flock.png', needleShot:'weapons/models/needle-shot.png',
  weaponChill:'weapons/models/chill.png', weaponRepeater:'weapons/models/repeater.png',
  weaponChime:'weapons/models/chime.png', weaponBeacon:'weapons/models/beacon.png',
  fxSigil:'effects/ground/sigil.png', fxLeaves:'effects/ground/leaves.png',
  fxWater:'effects/ground/water.png', fxImpact:'effects/ground/impact.png',
  fxArc:'effects/attack/arc.png', fxEmber:'effects/attack/ember.png',
  fxSlash:'effects/attack/slash.png', fxDust:'effects/attack/dust.png',
  fxSplash:'effects/signatures/splash.png', fxLeafSweep:'effects/signatures/leaf-sweep.png',
  fxIceCrown:'effects/signatures/ice-crown.png', fxPrism:'effects/signatures/prism.png',
  fxFernJet:'effects/signatures/fern-jet.png', fxWing:'effects/signatures/wing.png',
  fxStormRibbon:'effects/signatures/storm-ribbon.png', fxBlossom:'effects/signatures/blossom.png',
  fxFrozenFork:'effects/signatures/frozen-fork.png'
};

export const url = path => new URL(path, root).href;
export const awakenedArt=id=>'ascend_'+(frontierBosses[id]?.model||id);
for(const id of Object.keys(art)){
  if(art[id].startsWith('actors/bosses/'))art[awakenedArt(id)]='actors/ascended/'+id+'.png';
}
export const artUrl = id => url(art[id]);

// Frames are optional. Add individual transparent PNG paths and set fps here.
export const animations = {
  slime:{ idle:{fps:6}, move:{fps:10}, dash:{fps:12}, attack:{fps:10}, hurt:{fps:10}, defeat:{fps:8} },
  default:{ spawn:{fps:8}, idle:{fps:6}, move:{fps:8}, turn:{fps:10},
    charge:{fps:10}, attack:{fps:10}, recover:{fps:9}, hurt:{fps:10}, defeat:{fps:8} }
};

export const propSizes = {
  coral:92,iceShard:91,kiln:105,lotus:82,
  lander:119,crystal:73,moonStone:68,
  pine:158, stone:73, fern:52, mushrooms:48,
  sandstone:103, cactus:63, tower:164, rubble:100,
  apartment:185, spire:168, car:98, shelter:69,
  monolith:186, crown:176, van:109, barricade:91
};

// Footprints are relative to the displayed width. Y starts at the bottom of
// the sprite, so a tall façade can cover much more screen space than its base.
export const propFootprints = {
  coral:[.31,.28],iceShard:[.34,.34],kiln:[.39,.38],lotus:[.25,.24],
  moonStone:[.40,.47],lander:[.36,.25],crystal:[.29,.24],
  pine:[.15,.29], stone:[.39,.39], sandstone:[.38,.46], cactus:[.24,.27],
  tower:[.43,.54], apartment:[.45,.48], spire:[.41,.44], monolith:[.43,.51], crown:[.42,.49],
  rubble:[.39,.44], car:[.39,.32], van:[.40,.35], shelter:[.37,.40], barricade:[.40,.33]
};

for(const [id,[width,depth]] of Object.entries(largeObstacles)){
  if(vehicles[id])art[id]='world/wrecks/'+id+'.png';
  propSizes[id]=width;
  propFootprints[id]=[.44,depth];
}

export const weaponModels = {
  bolt:'weaponBolt', ring:'weaponRing', spark:'weaponSpark', mine:'weaponMine',
  sprite:'weaponSprite', storm:'weaponStorm', grove:'weaponGrove',
  needle:'weaponNeedle', frost:'weaponFrost', prism:'weaponPrism', bloom:'weaponBloom',
  moth:'weaponMoth', winter:'weaponWinter', flock:'weaponFlock',
  chill:'weaponChill', repeater:'weaponRepeater', chime:'weaponChime', beacon:'weaponBeacon'
};
for(const id of ['starbow','comet','tuning','obelisk','drake','petal','supernova','relay','faerie','crescent','vortex','thorn','spring','fox','owl','echo','cyclone','rose','glacier','sun','stars']){
  weaponModels[id]='weapon'+id[0].toUpperCase()+id.slice(1);
  art[weaponModels[id]]='weapons/models/'+id+'.png';
}
// Five visible equipment mounts, in slot order. Coordinates are CSS-world
// offsets relative to the slime's feet; the whole rig mirrors when it turns.
export const weaponMounts = [
  [34,-19,30],[ -34,-21,29],[29,-46,28],[-29,-48,27],[3,-66,26]
];
// 矢量装备在小图标和战斗挂点复用同一轮廓，避免预载两份资源。
const vectorWeapons=new Set(['shard','gong','hail','silk','snare','cocoon','finch','scythe','reaper']);
for(const id of vectorWeapons){
  weaponModels[id]='weapon'+id[0].toUpperCase()+id.slice(1);
  art[weaponModels[id]]='weapons/models/'+id+'.svg';
}
export const weaponIcon = id => (id==='royalWhirl'||swordArts[id])?swordIcon(id):vectorWeapons.has(id)?artUrl(weaponModels[id]):url('weapons/icons/'+id+'.png');
export const passiveIcon = id => swordTraits[id]?swordIcon(id):url('weapons/icons/passive/'+id+'.png');
for(const name of textures)art['fxInk_'+name]='effects/glint/'+name+'.png';
for(const id of ['forest','desert','city','moon']){
  art['floor_'+id]='world/arena/'+id+'-floor.webp';
  art['rail_'+id]='world/arena/'+id+'-rail.png';
}
for(const id of ['reef','frost','forge','grove'])art[id+'Box']='ui/items/'+id+'Box.svg';
export const effectsArt = Object.keys(art).filter(id=>id.startsWith('fx'));
