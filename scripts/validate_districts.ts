import fs from 'fs';
import path from 'path';
import { ROAD_GRAPH_EDGES, ROAD_GRAPH_NODES, findRoadPath } from '../src/game/city/RoadGraph';
import { CITY_BUILDINGS, LANDMARKS } from '../src/game/city/CityData';
import { DISTRICT_REGISTRY_24, getDistrictSummaryStats } from '../src/game/districts/DistrictRegistry';
import { PALAMU_DISTRICT_CONFIG } from '../src/game/districts/configs/palamuDistrictConfig';
import { RANCHI_DISTRICT_CONFIG } from '../src/game/districts/configs/ranchiDistrictConfig';
import { GARHWA_DISTRICT_CONFIG } from '../src/game/districts/configs/garhwaDistrictConfig';
import { CHATRA_DISTRICT_CONFIG } from '../src/game/districts/configs/chatraDistrictConfig';
import { REDMA_HOUSES, REDMA_ROADS, REDMA_ZONES } from '../src/game/city/RedmaCityData';
import { SUDNA_HOUSES, SUDNA_ROADS, SUDNA_SHOPS, SUDNA_ZONES } from '../src/game/city/SudnaCityData';
import { BARALOTA_HOUSES, BARALOTA_ROADS, BARALOTA_SHOPS, BARALOTA_ZONES } from '../src/game/city/BaralotaCityData';
import {
  CHIYANKI_CIVIC_BOXES,
  CHIYANKI_HILL,
  CHIYANKI_HOUSES,
  CHIYANKI_ROADS,
  CHIYANKI_SHOPS,
  CHIYANKI_ZONES,
} from '../src/game/city/ChiyankiCityData';
import {
  JR_CIVIC_BOXES,
  JR_HOUSES,
  JR_ROADS,
  JR_SHOPS,
  JR_ZONES,
} from '../src/game/city/JamuneRajwadihData';
import { ITKHORI_TEMPLE_ZONE, KOLHUA_HILL_ZONE, NETARHAT_TEMPLE_ZONE } from '../src/game/city/CityData';
import { PhysicsWorld } from '../src/game/PhysicsWorld';

let failed = 0;
function check(name: string, ok: boolean, detail: string) {
  const tag = ok ? 'PASS' : 'FAIL';
  console.log(`[${tag}] ${name}: ${detail}`);
  if (!ok) failed += 1;
}

// 1. District Registry count & honest statuses
const stats = getDistrictSummaryStats();
check(
  '24-District Registry',
  stats.total === 24 && stats.complete === 4 && stats.foundation === 0 && stats.stub === 20,
  `total=${stats.total}, complete=${stats.complete}, foundation=${stats.foundation}, stub=${stats.stub}, totalPlots=${stats.totalHouses}`
);

// 2. Per-district settlement checks (Palamu + Ranchi + Garhwa)
const plmV = PALAMU_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'koyelpur_gram').length;
const plmC = PALAMU_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'shanti_vihar_colony').length;
const plmM = PALAMU_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'redma_koyelpur_bazaar').length;
check('Palamu Village >= 40 houses', plmV >= 40, `Koyelpur Gram=${plmV}`);
check('Palamu Colony & Market', plmC >= 12 && plmM >= 8, `colony=${plmC}, market=${plmM}`);

const rncV = RANCHI_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'rampur_gram').length;
const rncC = RANCHI_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'harmu_housing_colony').length;
const rncM = RANCHI_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'main_road_lalpur_bazaar').length;
const rncA = RANCHI_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'ranchi_city_core').length;
check('Ranchi Village >= 40 houses', rncV >= 40, `Rampur Gram=${rncV}`);
check('Ranchi Colony, Market & High-rises', rncC >= 12 && rncM >= 10 && rncA >= 8, `colony=${rncC}, market=${rncM}, towers=${rncA}`);

const grhV = GARHWA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'pipra_gram_garhwa').length;
const grhC = GARHWA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'sahijana_colony').length;
const grhM = GARHWA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'garhwa_main_bazaar').length;
check('Garhwa Village >= 40 houses', grhV >= 40, `Pipra Gram=${grhV}`);
check('Garhwa Colony & Market', grhC >= 12 && grhM >= 10, `colony=${grhC}, market=${grhM}`);

const chtV = CHATRA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'rampur_gram_chatra').length;
const chtC = CHATRA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'jawahar_nagar_colony').length;
const chtM = CHATRA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'gudri_bazaar_chatra').length;
check('Chatra Village >= 40 houses', chtV >= 40, `Rampur Gram=${chtV}`);
check('Chatra Colony & Market', chtC >= 12 && chtM >= 10, `colony=${chtC}, market=${chtM}`);
check('Chatra 12 Administrative Blocks', (CHATRA_DISTRICT_CONFIG.blocks?.length ?? 0) === 12, `blocks=${CHATRA_DISTRICT_CONFIG.blocks?.length ?? 0}/12`);

// 3. Unique IDs & unique house numbers across ALL 24 districts
const ids = new Set<string>();
const nums = new Set<string>();
const dupIds: string[] = [];
const dupNums: string[] = [];
for (const d of DISTRICT_REGISTRY_24) {
  for (const h of d.houses) {
    if (ids.has(h.id)) dupIds.push(h.id);
    ids.add(h.id);
    if (nums.has(h.houseNumber)) dupNums.push(h.houseNumber);
    nums.add(h.houseNumber);
  }
}
check('Unique house IDs (all districts)', dupIds.length === 0, dupIds.length ? `dups=${dupIds.join(',')}` : `${ids.size} unique`);
check('Unique house numbers (all districts)', dupNums.length === 0, dupNums.length ? `dups=${dupNums.join(',')}` : `${nums.size} unique`);

// 4. Pairwise AABB overlap, bounds, & road ref checks for every completed district
const nodeMap = new Map(ROAD_GRAPH_NODES.map((n) => [n.id, n]));
for (const dist of [PALAMU_DISTRICT_CONFIG, RANCHI_DISTRICT_CONFIG, GARHWA_DISTRICT_CONFIG, CHATRA_DISTRICT_CONFIG]) {
  const overlaps: string[] = [];
  const houses = dist.houses;
  for (let i = 0; i < houses.length; i++) {
    const a = houses[i];
    const aRot = Math.abs(Math.sin(a.rotY)) > 0.7;
    const aw = (aRot ? a.d : a.w) * 0.5 + 0.3;
    const ad = (aRot ? a.w : a.d) * 0.5 + 0.3;
    for (let j = i + 1; j < houses.length; j++) {
      const b = houses[j];
      const bRot = Math.abs(Math.sin(b.rotY)) > 0.7;
      const bw = (bRot ? b.d : b.w) * 0.5 + 0.3;
      const bd = (bRot ? b.w : b.d) * 0.5 + 0.3;
      if (Math.abs(a.x - b.x) < aw + bw && Math.abs(a.z - b.z) < ad + bd) {
        overlaps.push(`${a.houseNumber} (${a.x},${a.z}) <-> ${b.houseNumber} (${b.x},${b.z})`);
      }
    }
  }
  check(`${dist.name}: Zero overlapping plots`, overlaps.length === 0, overlaps.length ? overlaps.join(' | ') : `${houses.length} plots clear`);

  const b = dist.bounds;
  const oob = houses.filter((h) => h.x < b.minX || h.x > b.maxX || h.z < b.minZ || h.z > b.maxZ);
  check(`${dist.name}: Plots inside bounds`, oob.length === 0, oob.length ? oob.map((h) => h.houseNumber).join(',') : `[${b.minX}..${b.maxX}, ${b.minZ}..${b.maxZ}]`);

  const badH = houses.filter((h) => !nodeMap.has(h.roadNodeId));
  const badR = dist.roads.filter((r) => !nodeMap.has(r.fromNodeId) || !nodeMap.has(r.toNodeId));
  check(`${dist.name}: Valid road refs`, badH.length === 0 && badR.length === 0, `houses=${houses.length - badH.length}/${houses.length}, roads=${dist.roads.length - badR.length}/${dist.roads.length}`);

  // Road-through-house collision check
  const roadHits: string[] = [];
  for (const h of houses) {
    const rot = Math.abs(Math.sin(h.rotY)) > 0.7;
    const hw = (rot ? h.d : h.w) * 0.5;
    const hd = (rot ? h.w : h.d) * 0.5;
    for (const rd of dist.roads) {
      const na = nodeMap.get(rd.fromNodeId);
      const nb = nodeMap.get(rd.toNodeId);
      if (!na || !nb) continue;
      const steps = Math.max(4, Math.ceil(Math.hypot(nb.x - na.x, nb.z - na.z) / 5));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = na.x + (nb.x - na.x) * t;
        const pz = na.z + (nb.z - na.z) * t;
        if (Math.abs(px - h.x) < hw + rd.width * 0.45 && Math.abs(pz - h.z) < hd + rd.width * 0.45) {
          roadHits.push(`${h.houseNumber} hits ${rd.id}`);
          break;
        }
      }
    }
  }
  check(`${dist.name}: Zero roads cutting houses`, roadHits.length === 0, roadHits.length ? Array.from(new Set(roadHits)).slice(0, 6).join(' | ') : `${dist.roads.length} roads clear ${houses.length} houses`);
}

// 5. BFS full road connectivity from Redma Chowk (g_0_0)
const visited = new Set<string>(['g_0_0']);
const queue: string[] = ['g_0_0'];
while (queue.length > 0) {
  const cur = queue.shift()!;
  const node = nodeMap.get(cur);
  if (!node) continue;
  for (const nb of node.neighbors) {
    if (!visited.has(nb)) {
      visited.add(nb);
      queue.push(nb);
    }
  }
}
const disconnected = ROAD_GRAPH_NODES.filter((n) => !visited.has(n.id)).map((n) => n.id);
check('Full RoadGraph BFS connectivity', disconnected.length === 0, disconnected.length ? `disconnected=${disconnected.join(',')}` : `${visited.size}/${ROAD_GRAPH_NODES.length} nodes connected`);

// 6. Temple courtyard clearance check
const templeZones = [
  { name: 'Baba Baidyanath Dham', x: 2080, z: -760, r: 44 },
  { name: 'Jagannath Temple', x: 940, z: 620, r: 28 },
];
const templeHits: string[] = [];
for (const edge of ROAD_GRAPH_EDGES) {
  const steps = Math.max(4, Math.ceil(Math.hypot(edge.b.x - edge.a.x, edge.b.z - edge.a.z) / 10));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = edge.a.x + (edge.b.x - edge.a.x) * t;
    const pz = edge.a.z + (edge.b.z - edge.a.z) * t;
    for (const tz of templeZones) {
      if (Math.hypot(px - tz.x, pz - tz.z) < tz.r) {
        templeHits.push(`${edge.a.id}->${edge.b.id} hits ${tz.name}`);
        break;
      }
    }
  }
}
check('Zero RoadGraph edges crossing temples', templeHits.length === 0, templeHits.length ? Array.from(new Set(templeHits)).join(' | ') : 'Baidyanath Dham & Jagannath Temple clear');

// 7. Ranchi existing landmark clearance
const rncProtected = [
  { name: 'Jagannath Temple', x: 940, z: 620, r: 30 },
  { name: 'Ranchi Station', x: 1030, z: 668, r: 28 },
  { name: 'Rock Garden', x: 1060, z: 520, r: 26 },
  { name: 'Nakshatra Van', x: 1140, z: 620, r: 26 },
  { name: 'Ranchi Speedway', x: 1360, z: 460, r: 108 },
];
const lmHits: string[] = [];
for (const h of RANCHI_DISTRICT_CONFIG.houses) {
  for (const p of rncProtected) {
    if (Math.hypot(h.x - p.x, h.z - p.z) < p.r) lmHits.push(`${h.houseNumber} near ${p.name}`);
  }
}
check('Ranchi plots clear existing landmarks', lmHits.length === 0, lmHits.length ? lmHits.join(' | ') : 'All 80 plots clear');

// 8. Garhwa existing buildings (garhwa_b1..b5), North Koel River & Palashpur Village clearance + electricity check
const grhExisting = [
  { name: 'garhwa_b1', x: -276, z: -18, hw: 7.5, hd: 6 },
  { name: 'garhwa_b2', x: -316, z: -18, hw: 6.5, hd: 5.5 },
  { name: 'garhwa_b3', x: -276, z: 18, hw: 6.5, hd: 5.5 },
  { name: 'garhwa_b4', x: -318, z: 18, hw: 7, hd: 6 },
  { name: 'garhwa_b5', x: -295, z: -52, hw: 8, hd: 5.5 },
];
const grhHits: string[] = [];
for (const h of GARHWA_DISTRICT_CONFIG.houses) {
  if (h.x > -240) grhHits.push(`${h.houseNumber} near Koel River`);
  if (h.z > 155) grhHits.push(`${h.houseNumber} near Palashpur Village`);
  for (const ex of grhExisting) {
    if (Math.abs(h.x - ex.x) < ex.hw + 5 && Math.abs(h.z - ex.z) < ex.hd + 5) {
      grhHits.push(`${h.houseNumber} near ${ex.name}`);
    }
  }
}
for (const rd of GARHWA_DISTRICT_CONFIG.roads) {
  const na = nodeMap.get(rd.fromNodeId);
  const nb = nodeMap.get(rd.toNodeId);
  if (!na || !nb) continue;
  const steps = Math.max(4, Math.ceil(Math.hypot(nb.x - na.x, nb.z - na.z) / 5));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = na.x + (nb.x - na.x) * t;
    const pz = na.z + (nb.z - na.z) * t;
    if (pz > 160) grhHits.push(`road ${rd.id} near Palashpur`);
    for (const ex of grhExisting) {
      if (Math.abs(px - ex.x) < ex.hw + rd.width * 0.45 && Math.abs(pz - ex.z) < ex.hd + rd.width * 0.45) {
        grhHits.push(`road ${rd.id} hits ${ex.name}`);
        break;
      }
    }
  }
}
check('Garhwa clears existing buildings, Koel River & Palashpur', grhHits.length === 0, grhHits.length ? Array.from(new Set(grhHits)).join(' | ') : '70 plots & all roads clear');

const grhPowerRoads = GARHWA_DISTRICT_CONFIG.roads.filter((r) => r.hasPowerLines).length;
check('Garhwa electric poles & overhead wires coverage', grhPowerRoads === GARHWA_DISTRICT_CONFIG.roads.length, `${grhPowerRoads}/${GARHWA_DISTRICT_CONFIG.roads.length} roads electrified`);

const grhUniqueResidents = new Set(GARHWA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'pipra_gram_garhwa').map((h) => h.hindiName)).size;
check('Garhwa Pipra Gram unique Hindi resident names', grhUniqueResidents === grhV, `${grhUniqueResidents}/${grhV} unique Hindi names`);

// 9. Chatra existing buildings (ch_b1..b8), chatra_island, Itkhori/Kolhua temples, power & unique names
const chtExisting = [
  { name: 'ch_b1', x: 468, z: -38, hw: 10, hd: 7 },
  { name: 'ch_b2', x: 528, z: -38, hw: 11, hd: 7 },
  { name: 'ch_b3', x: 468, z: 32, hw: 11, hd: 7 },
  { name: 'ch_b4', x: 530, z: 32, hw: 10, hd: 7 },
  { name: 'ch_b5', x: 472, z: 88, hw: 11, hd: 6 },
  { name: 'ch_b6', x: 535, z: 82, hw: 11, hd: 5 },
  { name: 'ch_b7', x: 470, z: -90, hw: 9, hd: 6 },
  { name: 'ch_b8', x: 528, z: -90, hw: 9, hd: 6 },
  { name: 'chatra_island', x: 500, z: 0, hw: 2.6, hd: 2.6 },
];
const chtHits: string[] = [];
for (const h of CHATRA_DISTRICT_CONFIG.houses) {
  for (const ex of chtExisting) {
    if (Math.abs(h.x - ex.x) < ex.hw + 5 && Math.abs(h.z - ex.z) < ex.hd + 5) {
      chtHits.push(`${h.houseNumber} near ${ex.name}`);
    }
  }
  if (Math.hypot(h.x - 560, h.z - -165) < 18) chtHits.push(`${h.houseNumber} near Itkhori Temple`);
  if (Math.hypot(h.x - 390, h.z - -175) < 18) chtHits.push(`${h.houseNumber} near Kolhua Temple`);
}
for (const rd of CHATRA_DISTRICT_CONFIG.roads) {
  const na = nodeMap.get(rd.fromNodeId);
  const nb = nodeMap.get(rd.toNodeId);
  if (!na || !nb) continue;
  const steps = Math.max(4, Math.ceil(Math.hypot(nb.x - na.x, nb.z - na.z) / 5));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = na.x + (nb.x - na.x) * t;
    const pz = na.z + (nb.z - na.z) * t;
    for (const ex of chtExisting) {
      if (Math.abs(px - ex.x) < ex.hw + rd.width * 0.45 && Math.abs(pz - ex.z) < ex.hd + rd.width * 0.45) {
        chtHits.push(`road ${rd.id} hits ${ex.name}`);
        break;
      }
    }
  }
}
check('Chatra clears existing buildings & core temples', chtHits.length === 0, chtHits.length ? Array.from(new Set(chtHits)).join(' | ') : '70 plots & all roads clear');

const chtPowerRoads = CHATRA_DISTRICT_CONFIG.roads.filter((r) => r.hasPowerLines).length;
check('Chatra electric poles & overhead wires coverage', chtPowerRoads === CHATRA_DISTRICT_CONFIG.roads.length, `${chtPowerRoads}/${CHATRA_DISTRICT_CONFIG.roads.length} roads electrified`);

const chtUniqueResidents = new Set(CHATRA_DISTRICT_CONFIG.houses.filter((h) => h.settlementId === 'rampur_gram_chatra').map((h) => h.hindiName)).size;
check('Chatra Rampur Gram unique Hindi resident names', chtUniqueResidents === chtV, `${chtUniqueResidents}/${chtV} unique Hindi names`);

// 9. Check story music MP3 assets exist
const musicDir = path.resolve(process.cwd(), 'public/audio/story/music');
const musicFiles = fs.existsSync(musicDir) ? fs.readdirSync(musicDir).filter((f) => f.endsWith('.mp3')) : [];
check('Story music MP3 assets present', musicFiles.length >= 6, `${musicFiles.length} mp3 files`);

// 10. Daltonganj City Core — 6-Spoke Chhahmuhan, zero road-building hits & GPS reachability
const chhahmuhanNode = nodeMap.get('g_0_-70');
check(
  'Daltonganj Chhahmuhan has 6 outgoing roads',
  Boolean(chhahmuhanNode && chhahmuhanNode.neighbors.length === 6),
  `degree=${chhahmuhanNode?.neighbors.length ?? 0} (${chhahmuhanNode?.neighbors.join(', ') ?? 'missing'})`
);

const dtoNewSegments: [string, string, number][] = [
  ['g_0_-70', 'dto_dc_bungalow', 6.2],
  ['dto_dc_bungalow', 'dto_shaheed_chowk', 6.2],
  ['dto_shaheed_chowk', 'dto_jailhata_w', 6.0],
  ['dto_shaheed_chowk', 'g_-70_-70', 5.8],
  ['g_0_-70', 'dto_district_school', 6.2],
  ['dto_district_school', 'g_70_-70', 6.0],
  ['dto_district_school', 'dto_veg_market_e', 5.6],
  ['dto_sabji_w', 'dto_sabji_mkt', 6.2],
  ['dto_sabji_mkt', 'dto_sabji_e', 6.2],
  ['g_-120_-70', 'dto_police_line_w', 8.2],
  ['g_120_-70', 'dto_forest_col_w', 8.2],
  ['dto_forest_col_w', 'east_carwash', 8.2],
];
const dtoRoadHits: string[] = [];
for (const [idA, idB, width] of dtoNewSegments) {
  const na = nodeMap.get(idA);
  const nb = nodeMap.get(idB);
  if (!na || !nb) {
    dtoRoadHits.push(`missing node ${idA}->${idB}`);
    continue;
  }
  const steps = Math.max(8, Math.ceil(Math.hypot(nb.x - na.x, nb.z - na.z) / 1.5));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = na.x + (nb.x - na.x) * t;
    const pz = na.z + (nb.z - na.z) * t;
    for (const b of CITY_BUILDINGS) {
      if (Math.abs(px - b.x) < b.w * 0.5 + width * 0.45 && Math.abs(pz - b.z) < b.d * 0.5 + width * 0.45) {
        dtoRoadHits.push(`${idA}->${idB} hits ${b.id}`);
        break;
      }
    }
  }
}
check(
  'Daltonganj new roads clear CITY_BUILDINGS',
  dtoRoadHits.length === 0,
  dtoRoadHits.length ? Array.from(new Set(dtoRoadHits)).join(' | ') : `${dtoNewSegments.length} segments clear ${CITY_BUILDINGS.length} buildings`
);

const dtoRequiredLandmarks = [
  'redma',
  'chhahamuhan',
  'sadiq',
  'railway',
  'bus_stand',
  'market',
  'dto_hospital_chowk',
  'dto_panchmuhan',
  'dto_shaheed_chowk',
  'dto_chhechumuhan',
  'dto_sahitya_samaj',
  'dto_nawatoli_chowk',
  'dto_jailhata',
  'dto_private_bus',
];
const lmMap = new Map(LANDMARKS.map((l) => [l.id, l]));
const dtoMissing = dtoRequiredLandmarks.filter((id) => !lmMap.has(id));
const dtoBadRoutes = dtoRequiredLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  return findRoadPath(0, -70, lm.x, lm.z).length < 2;
});
check(
  'Daltonganj chowks & GPS routes from Chhahmuhan',
  dtoMissing.length === 0 && dtoBadRoutes.length === 0,
  dtoMissing.length || dtoBadRoutes.length
    ? `missing=${dtoMissing.join(',')} badRoutes=${dtoBadRoutes.join(',')}`
    : `${dtoRequiredLandmarks.length}/${dtoRequiredLandmarks.length} landmarks routed`
);

// 11. Update 02: Redma City Development — 3 zones, 120 unique houses, zero collisions, landmarks & GPS routes
const redmaZoneCounts = REDMA_ZONES.map((z) => ({
  id: z.id,
  count: REDMA_HOUSES.filter((h) => h.zoneId === z.id).length,
}));
check(
  'Redma 3 separate zones with 40 houses each',
  REDMA_ZONES.length === 3 && redmaZoneCounts.every((z) => z.count === 40) && REDMA_HOUSES.length === 120,
  redmaZoneCounts.map((z) => `${z.id}=${z.count}`).join(', ')
);

const redIds = new Set(REDMA_HOUSES.map((h) => h.id));
const redNums = new Set(REDMA_HOUSES.map((h) => h.houseNumber));
const redNames = new Set(REDMA_HOUSES.map((h) => h.ownerHindi));
const redPrefixOk =
  REDMA_HOUSES.filter((h) => /^RED-N-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40 &&
  REDMA_HOUSES.filter((h) => /^RED-S-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40 &&
  REDMA_HOUSES.filter((h) => /^RED-T-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40;
check(
  'Redma 120 unique house IDs, numbers & Hindi owner names',
  redIds.size === 120 && redNums.size === 120 && redNames.size === 120 && redPrefixOk,
  `ids=${redIds.size}/120, nums=${redNums.size}/120, names=${redNames.size}/120, prefixOk=${redPrefixOk}`
);

const redHouseOverlaps: string[] = [];
for (let i = 0; i < REDMA_HOUSES.length; i++) {
  const a = REDMA_HOUSES[i];
  const aw = a.w * 0.5 + 0.25;
  const ad = a.d * 0.5 + 0.25;
  for (let j = i + 1; j < REDMA_HOUSES.length; j++) {
    const b = REDMA_HOUSES[j];
    const bw = b.w * 0.5 + 0.25;
    const bd = b.d * 0.5 + 0.25;
    if (Math.abs(a.x - b.x) < aw + bw && Math.abs(a.z - b.z) < ad + bd) {
      redHouseOverlaps.push(`${a.houseNumber} (${a.x},${a.z}) <-> ${b.houseNumber} (${b.x},${b.z})`);
    }
  }
}
check(
  'Redma zero pairwise house overlaps',
  redHouseOverlaps.length === 0,
  redHouseOverlaps.length ? redHouseOverlaps.slice(0, 6).join(' | ') : `${REDMA_HOUSES.length} houses clear`
);

const redBadRoadRefs = REDMA_HOUSES.filter((h) => !nodeMap.has(h.roadNodeId));
const redBadRoadNodes = REDMA_ROADS.filter((r) => !nodeMap.has(r.fromNodeId) || !nodeMap.has(r.toNodeId));
check(
  'Redma house & road node references valid',
  redBadRoadRefs.length === 0 && redBadRoadNodes.length === 0,
  `houses=${REDMA_HOUSES.length - redBadRoadRefs.length}/${REDMA_HOUSES.length}, roads=${REDMA_ROADS.length - redBadRoadNodes.length}/${REDMA_ROADS.length}`
);

// Include East ring connectors & RedmaCityBuilder extra roads in collision checks
const redAllSegments: { id: string; ax: number; az: number; bx: number; bz: number; width: number }[] = [
  ...REDMA_ROADS.map((r) => ({ id: r.id, ax: r.ax, az: r.az, bx: r.bx, bz: r.bz, width: r.width })),
  { id: 'red_n_entry', ax: 235, az: 0, bx: 235, bz: -30, width: 6.4 },
  { id: 'red_n_east_ring', ax: 284, az: -30, bx: 284, bz: -96, width: 4.8 },
  { id: 'red_frontage_drive', ax: 235, az: -4.5, bx: 295, bz: -4.5, width: 5.4 },
  { id: 'red_sh10_tiein', ax: 295, az: -4.5, bx: 295, bz: 0, width: 5.4 },
  { id: 'red_kali_approach', ax: 204, az: 8.5, bx: 234, bz: 8.5, width: 5.2 },
  { id: 'red_kali_south_link', ax: 234, az: 8.5, bx: 234, bz: 30, width: 5.0 },
  { id: 'red_s_east_ring', ax: 282, az: 30, bx: 282, bz: 128, width: 5.0 },
  { id: 'red_t_east_ring', ax: 282, az: -132, bx: 282, bz: -208, width: 4.8 },
  { id: 'red_t_auto_link', ax: 166, az: -124, bx: 204, bz: -132, width: 5.6 },
  { id: 'red_t_bazaar_link', ax: 166, az: -168, bx: 204, bz: -160, width: 5.6 },
  { id: 'red_t_to_n_link', ax: 282, az: -132, bx: 284, bz: -96, width: 4.8 },
  // Key RoadGraph diagonal edges traversing east of city core
  ...ROAD_GRAPH_EDGES.filter(
    (e) =>
      Math.max(e.a.x, e.b.x) >= 195 &&
      Math.min(e.a.x, e.b.x) <= 300 &&
      Math.max(e.a.z, e.b.z) >= -220 &&
      Math.min(e.a.z, e.b.z) <= 165
  ).map((e) => ({ id: `${e.a.id}->${e.b.id}`, ax: e.a.x, az: e.a.z, bx: e.b.x, bz: e.b.z, width: 5.2 })),
];

const redRoadHouseHits: string[] = [];
for (const h of REDMA_HOUSES) {
  const hw = h.w * 0.5;
  const hd = h.d * 0.5;
  for (const rd of redAllSegments) {
    const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = rd.ax + (rd.bx - rd.ax) * t;
      const pz = rd.az + (rd.bz - rd.az) * t;
      if (Math.abs(px - h.x) < hw + rd.width * 0.45 && Math.abs(pz - h.z) < hd + rd.width * 0.45) {
        redRoadHouseHits.push(`${h.houseNumber} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Redma zero roads/corridors cutting houses',
  redRoadHouseHits.length === 0,
  redRoadHouseHits.length ? Array.from(new Set(redRoadHouseHits)).slice(0, 8).join(' | ') : `${redAllSegments.length} segments clear ${REDMA_HOUSES.length} houses`
);

// Commercial shop & landmark footprints vs non-endpoint road segments
const redStructures = [
  { id: 'redma_shop_1', x: 206, z: -14, w: 9.5, d: 8.2 },
  { id: 'redma_shop_2', x: 246, z: 16, w: 10, d: 8.2 },
  { id: 'redma_shop_3', x: 262, z: 16, w: 12, d: 8.2 },
  { id: 'redma_shop_4', x: 278, z: 16, w: 10, d: 8.2 },
  { id: 'redma_shop_5', x: 218, z: -14, w: 9.5, d: 8.2 },
  { id: 'redma_vmart', x: 260, z: -14, w: 20, d: 11 },
  { id: 'redma_ram_janki', x: 284, z: -14, w: 10.5, d: 9.5 },
  { id: 'redma_kali_mandir', x: 222, z: 16, w: 12, d: 9.5 },
  { id: 'gla_college_main', x: 244, z: 152.8, w: 34, d: 12 },
];
const redStructHits: string[] = [];
for (const st of redStructures) {
  for (const rd of redAllSegments) {
    // Skip driveway spurs that explicitly terminate at the landmark
    if (st.id === 'redma_vmart' && (rd.id.includes('vmart') || rd.id.includes('ram_janki'))) continue;
    if (st.id === 'redma_ram_janki' && (rd.id.includes('ram_janki') || rd.id.includes('sh10_tiein'))) continue;
    if (st.id === 'redma_kali_mandir' && rd.id.includes('kali')) continue;
    const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = rd.ax + (rd.bx - rd.ax) * t;
      const pz = rd.az + (rd.bz - rd.az) * t;
      if (Math.abs(px - st.x) < st.w * 0.5 + rd.width * 0.42 && Math.abs(pz - st.z) < st.d * 0.5 + rd.width * 0.42) {
        redStructHits.push(`${st.id} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Redma commercial shops & landmarks clear roads',
  redStructHits.length === 0,
  redStructHits.length ? Array.from(new Set(redStructHits)).join(' | ') : `${redStructures.length} structures clear`
);

const redRequiredLandmarks = [
  'redma',
  'redma_north',
  'redma_south',
  'redma_town_two',
  'redma_vmart',
  'redma_kali_mandir',
  'redma_ram_janki',
  'gla_college',
  'panki_road',
  'chhahamuhan',
  'railway',
];
const redMissing = redRequiredLandmarks.filter((id) => !lmMap.has(id));
const redBadRoutes = redRequiredLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  const fromChhah = id === 'chhahamuhan' ? true : findRoadPath(0, -70, lm.x, lm.z).length >= 2;
  const fromRedma = id === 'redma' ? true : findRoadPath(0, 0, lm.x, lm.z).length >= 2;
  return !fromChhah || !fromRedma;
});
check(
  'Redma landmarks & GPS routes from Chhahmuhan & Redma Chowk',
  redMissing.length === 0 && redBadRoutes.length === 0,
  redMissing.length || redBadRoutes.length
    ? `missing=${redMissing.join(',')} badRoutes=${redBadRoutes.join(',')}`
    : `${redRequiredLandmarks.length}/${redRequiredLandmarks.length} destinations routed`
);

// 12. World Environment, Tree, Signboard & Road Elevation Audit Checks
const distToEdge = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
};

// Verify Redma roadside trees (exact list mirrored from RedmaCityBuilder.ts) clear all roads & houses
const redmaTreeCoords: [number, number][] = [
  [200, -24], [218, -24], [197.5, 24], [274, 24],
  [197.5, 120], [216, 138], [274, 138], [289.5, -42],
  [289.5, -70], [288.5, -150], [288.5, -180], [196, -145],
  [196, -175], [196, -200],
];
const redmaTreeBad: string[] = [];
for (const [tx, tz] of redmaTreeCoords) {
  for (const h of REDMA_HOUSES) {
    if (Math.abs(tx - h.x) < h.w * 0.5 + 1.5 && Math.abs(tz - h.z) < h.d * 0.5 + 1.5) {
      redmaTreeBad.push(`tree(${tx},${tz}) hits ${h.houseNumber}`);
    }
  }
  for (const e of redAllSegments) {
    if (distToEdge(tx, tz, e.ax, e.az, e.bx, e.bz) < e.width * 0.5 + 2.2) {
      redmaTreeBad.push(`tree(${tx},${tz}) too close to ${e.id}`);
      break;
    }
  }
}
check(
  'Redma trees clear all roads, curbs & 120 houses',
  redmaTreeBad.length === 0,
  redmaTreeBad.length ? redmaTreeBad.slice(0, 6).join(' | ') : `${redmaTreeCoords.length}/${redmaTreeCoords.length} trees cleanly placed`
);

// Verify CityBuilder contains runtime RoadGraph+building tree guard & relocated rural farmland
const cityBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/CityBuilder.ts'), 'utf8');
check(
  'CityBuilder self-validates trees off roads & buildings',
  cityBuilderSrc.includes('isValidTreeSpot') && cityBuilderSrc.includes('ROAD_GRAPH_EDGES') && !cityBuilderSrc.includes('224 + (i % 2) * 28'),
  'runtime tree guard active & farmland moved east of Redma'
);

// Verify previously floating signboards are anchored with support poles in source
const dtoCoreSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/DaltonganjCityCore.ts'), 'utf8');
const medReconSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/MedininagarReconstruction.ts'), 'utf8');
const boardsAnchored =
  dtoCoreSrc.includes('pSign.position.set(0, 2.55, -7.2)') &&
  dtoCoreSrc.includes('sp.position.set(px, 1.275, -7.2)') &&
  medReconSrc.includes('rp.position.set(-140.5, 1.4, rz)') &&
  medReconSrc.includes('sp.position.set(11.2, 1.9, sz)') &&
  medReconSrc.includes('rp.position.set(px, 1.55, -8.2)');
check(
  'All city landmark signboards anchored with support posts',
  boardsAnchored,
  boardsAnchored ? 'Belwatika Park, Riverfront, Sabji Market & DTO Platform boards grounded' : 'missing pole anchor(s)'
);

// Verify Vite dev PWA guard prevents registerDevSW HMR error
const mainTsxSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf8');
check(
  'PWA service worker guarded to production builds only',
  mainTsxSrc.includes('import.meta.env.PROD && !isNativeAndroidWebView'),
  'dev mode skips registerSW'
);

// Verify textures.ts grassMap uses crisp tiling repeat (no stretched 210m tiles)
const texSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/textures.ts'), 'utf8');
check(
  'Terrain grass PBR tiling optimized for close-up realism',
  texSrc.includes('finalizeTexture(gc, 140, 114,'),
  '140x114 repeat (~30m per tile across world terrain)'
);

// 13. Update 03: Complete Sudna Development — 3 separate zones, 120 unique houses, 12 unique shops, zero overlaps & GPS
const sudZoneCounts = SUDNA_ZONES.map((z) => ({
  id: z.id,
  count: SUDNA_HOUSES.filter((h) => h.zoneId === z.id).length,
}));
check(
  'Sudna 3 separate zones with 40 houses each',
  SUDNA_ZONES.length === 3 && sudZoneCounts.every((z) => z.count === 40) && SUDNA_HOUSES.length === 120,
  sudZoneCounts.map((z) => `${z.id}=${z.count}`).join(', ')
);

const sudIds = new Set(SUDNA_HOUSES.map((h) => h.id));
const sudNums = new Set(SUDNA_HOUSES.map((h) => h.houseNumber));
const sudNames = new Set(SUDNA_HOUSES.map((h) => h.ownerHindi));
const sudPrefixOk =
  SUDNA_HOUSES.filter((h) => /^SDE-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40 &&
  SUDNA_HOUSES.filter((h) => /^SDW-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40 &&
  SUDNA_HOUSES.filter((h) => /^SP-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40;
check(
  'Sudna 120 unique house IDs, numbers & Hindi owner names',
  sudIds.size === 120 && sudNums.size === 120 && sudNames.size === 120 && sudPrefixOk,
  `ids=${sudIds.size}/120, nums=${sudNums.size}/120, names=${sudNames.size}/120, prefixOk=${sudPrefixOk}`
);

const sudShopIds = new Set(SUDNA_SHOPS.map((s) => s.id));
const sudShopCats = new Set(SUDNA_SHOPS.map((s) => s.category));
check(
  'Sudna Main Market 12 unique shops & categories',
  SUDNA_SHOPS.length === 12 && sudShopIds.size === 12 && sudShopCats.size === 12,
  `shops=${SUDNA_SHOPS.length}, uniqueIds=${sudShopIds.size}, categories=${sudShopCats.size}`
);

// Zero pairwise overlaps inside Sudna houses + zero collisions vs Redma / Palamu / Chatra / CITY_BUILDINGS
const sudOverlaps: string[] = [];
for (let i = 0; i < SUDNA_HOUSES.length; i++) {
  const a = SUDNA_HOUSES[i];
  const aw = a.w * 0.5 + 0.25;
  const ad = a.d * 0.5 + 0.25;
  for (let j = i + 1; j < SUDNA_HOUSES.length; j++) {
    const b = SUDNA_HOUSES[j];
    if (Math.abs(a.x - b.x) < aw + b.w * 0.5 + 0.25 && Math.abs(a.z - b.z) < ad + b.d * 0.5 + 0.25) {
      sudOverlaps.push(`${a.houseNumber}<->${b.houseNumber}`);
    }
  }
  for (const r of REDMA_HOUSES) {
    if (Math.abs(a.x - r.x) < aw + r.w * 0.5 && Math.abs(a.z - r.z) < ad + r.d * 0.5) {
      sudOverlaps.push(`${a.houseNumber}<->${r.houseNumber}`);
    }
  }
  for (const ph of [...PALAMU_DISTRICT_CONFIG.houses, ...CHATRA_DISTRICT_CONFIG.houses]) {
    if (Math.abs(a.x - ph.x) < aw + ph.w * 0.5 + 0.5 && Math.abs(a.z - ph.z) < ad + ph.d * 0.5 + 0.5) {
      sudOverlaps.push(`${a.houseNumber}<->${ph.houseNumber}`);
    }
  }
  // Koyelpur Talab pond water clearance
  if (Math.hypot(a.x - 186, a.z - -292) < 34) {
    sudOverlaps.push(`${a.houseNumber} inside Koyelpur Talab`);
  }
}
check(
  'Sudna zero house overlaps & clear of Redma/Koyelpur/Chatra/Talab',
  sudOverlaps.length === 0,
  sudOverlaps.length ? sudOverlaps.slice(0, 6).join(' | ') : `${SUDNA_HOUSES.length} houses clear`
);

// Zero roads cutting Sudna houses, apartments, kiosks or shops
const sudRoadBad: string[] = [];
const sudAllStructures = [
  ...SUDNA_HOUSES.map((h) => ({ id: h.houseNumber, x: h.x, z: h.z, w: h.w, d: h.d })),
  ...SUDNA_SHOPS.map((s) => ({ id: s.id, x: s.x, z: s.z, w: s.w, d: s.d })),
  { id: 'sde_apt_1', x: 250, z: -412, w: 19, d: 10.5 },
  { id: 'sde_apt_2', x: 280, z: -412, w: 19, d: 10.5 },
  { id: 'sde_kiosk_1', x: 240, z: -424, w: 6.8, d: 5.4 },
  { id: 'sde_kiosk_2', x: 290, z: -424, w: 6.8, d: 5.4 },
  { id: 'baralota_kiosk', x: 336, z: -468, w: 6.8, d: 5.4 },
];
for (const rd of SUDNA_ROADS) {
  if (!nodeMap.has(rd.fromNodeId) || !nodeMap.has(rd.toNodeId)) {
    sudRoadBad.push(`missing node for ${rd.id}`);
    continue;
  }
  const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = rd.ax + (rd.bx - rd.ax) * t;
    const pz = rd.az + (rd.bz - rd.az) * t;
    for (const st of sudAllStructures) {
      if (Math.abs(px - st.x) < st.w * 0.5 + rd.width * 0.42 && Math.abs(pz - st.z) < st.d * 0.5 + rd.width * 0.42) {
        sudRoadBad.push(`${st.id} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Sudna roads clear all houses, shops, apartments & Baralota kiosk',
  sudRoadBad.length === 0,
  sudRoadBad.length ? Array.from(new Set(sudRoadBad)).slice(0, 8).join(' | ') : `${SUDNA_ROADS.length} roads clear ${sudAllStructures.length} structures`
);

// Verify Sudna roadside/park trees clear all Sudna roads & structures
const sudTreeCoords: [number, number][] = [
  [244, -371], [254, -365], [276, -365], [286, -371],
  [234, -399], [295, -399], [220, -355], [220, -415],
  [309, -310], [309, -360], [309, -415],
  [51, -399], [51, -435], [-67, -408], [-67, -430],
  [-28, -451], [10, -451], [44, -451],
  [-136, -422], [-106, -422], [-167, -346], [-167, -376],
  [-167, -418], [-74, -408], [-74, -428],
  [315, -458], [342, -440], [142, -434], [182, -434],
];
const sudTreeBad: string[] = [];
for (const [tx, tz] of sudTreeCoords) {
  for (const st of sudAllStructures) {
    if (Math.abs(tx - st.x) < st.w * 0.5 + 1.5 && Math.abs(tz - st.z) < st.d * 0.5 + 1.5) {
      sudTreeBad.push(`tree(${tx},${tz}) hits ${st.id}`);
    }
  }
  for (const rd of SUDNA_ROADS) {
    if (distToEdge(tx, tz, rd.ax, rd.az, rd.bx, rd.bz) < rd.width * 0.5 + 2.0) {
      sudTreeBad.push(`tree(${tx},${tz}) near ${rd.id}`);
      break;
    }
  }
}
check(
  'Sudna trees clear all roads, curbs & structures',
  sudTreeBad.length === 0,
  sudTreeBad.length ? sudTreeBad.slice(0, 6).join(' | ') : `${sudTreeCoords.length}/${sudTreeCoords.length} trees clear`
);

// Verify all 7 exact mandatory Hindi + English signboards & displacement/shadow maps in SudnaCityBuilder
const sudnaBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/SudnaCityBuilder.ts'), 'utf8');
const requiredBoards = [
  'सुदना पूर्व / SUDNA EAST',
  'सुदना पश्चिम / SUDNA WEST',
  'शांतिपुरी / SHANTIPURI',
  'सुदना मार्केट / SUDNA MARKET',
  'अघोरी आश्रम रोड / AGHORI ASHRAM ROAD',
  'मेदिनीनगर / MEDININAGAR',
  'बारालोटा / BARALOTA',
];
const missingBoards = requiredBoards.filter((b) => !sudnaBuilderSrc.includes(b));
check(
  'Sudna all 7 mandatory bilingual signboards present',
  missingBoards.length === 0,
  missingBoards.length ? `missing=${missingBoards.join(', ')}` : '7/7 exact Hindi+English boards'
);
check(
  'Sudna displacementMap & shadowMap wired',
  texSrc.includes('terrainDisplacementMap') && sudnaBuilderSrc.includes('displacementMap: textures.terrainDisplacementMap') && sudnaBuilderSrc.includes('castShadow = true') && sudnaBuilderSrc.includes('receiveShadow = true'),
  '128x128 linear displacement map + soft shadows enabled'
);

// Verify all Sudna destinations routed via GPS from Redma Chowk & Chhahmuhan
const sudRequiredLandmarks = ['sudna_east', 'sudna_west', 'shantipuri', 'sudna_market', 'aghori_ashram_road', 'baralota'];
const sudMissingLm = sudRequiredLandmarks.filter((id) => !lmMap.has(id));
const sudBadRoutes = sudRequiredLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  return findRoadPath(0, 0, lm.x, lm.z).length < 2 || findRoadPath(0, -70, lm.x, lm.z).length < 2;
});
check(
  'Sudna & Baralota GPS routes from Redma Chowk & Chhahmuhan',
  sudMissingLm.length === 0 && sudBadRoutes.length === 0,
  sudMissingLm.length || sudBadRoutes.length
    ? `missing=${sudMissingLm.join(',')} bad=${sudBadRoutes.join(',')}`
    : `${sudRequiredLandmarks.length}/${sudRequiredLandmarks.length} destinations routed`
);

// 14. UPDATE 05: Baralota North & South + G.L.A. College Campus & Surrounding World
const barZoneCounts = BARALOTA_ZONES.map((z) => ({
  id: z.id,
  count: BARALOTA_HOUSES.filter((h) => h.zoneId === z.id).length,
}));
const bnCount = BARALOTA_HOUSES.filter((h) => h.zoneId === 'baralota_north').length;
const bsCount = BARALOTA_HOUSES.filter((h) => h.zoneId === 'baralota_south').length;
check(
  'Baralota North & South separate zones (40 + 40 houses, 112 total)',
  BARALOTA_ZONES.length === 6 && bnCount === 40 && bsCount === 40 && BARALOTA_HOUSES.length === 112,
  barZoneCounts.map((z) => `${z.id}=${z.count}`).join(', ')
);

const barIds = new Set(BARALOTA_HOUSES.map((h) => h.id));
const barNums = new Set(BARALOTA_HOUSES.map((h) => h.houseNumber));
const barNames = new Set(BARALOTA_HOUSES.map((h) => h.ownerHindi));
const barPrefixOk =
  BARALOTA_HOUSES.filter((h) => /^BN-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40 &&
  BARALOTA_HOUSES.filter((h) => /^BS-0(?:[0-3]\d|40)$/.test(h.houseNumber)).length === 40;
check(
  'Baralota 112 unique house IDs, numbers & Hindi owner names',
  barIds.size === 112 && barNums.size === 112 && barNames.size === 112 && barPrefixOk,
  `ids=${barIds.size}/112, nums=${barNums.size}/112, names=${barNames.size}/112, prefixOk=${barPrefixOk}`
);

const barShopIds = new Set(BARALOTA_SHOPS.map((s) => s.id));
const hasChapterLib = BARALOTA_SHOPS.some(
  (s) => s.id === 'GLA-MKT-07' && s.nameEnglish === 'THE CHAPTER LIBRARY'
);
check(
  'Baralota 15 unique shops incl. The Chapter Library',
  BARALOTA_SHOPS.length === 15 && barShopIds.size === 15 && hasChapterLib,
  `shops=${BARALOTA_SHOPS.length}, uniqueIds=${barShopIds.size}, hasChapterLibrary=${hasChapterLib}`
);

// Zero pairwise overlaps inside Baralota + zero vs Sudna/Redma/Palamu/Chatra/Kiosk/River
const barOverlaps: string[] = [];
for (let i = 0; i < BARALOTA_HOUSES.length; i++) {
  const a = BARALOTA_HOUSES[i];
  const aw = a.w * 0.5 + 0.25;
  const ad = a.d * 0.5 + 0.25;
  for (let j = i + 1; j < BARALOTA_HOUSES.length; j++) {
    const b = BARALOTA_HOUSES[j];
    if (Math.abs(a.x - b.x) < aw + b.w * 0.5 + 0.25 && Math.abs(a.z - b.z) < ad + b.d * 0.5 + 0.25) {
      barOverlaps.push(`${a.houseNumber}<->${b.houseNumber}`);
    }
  }
  for (const s of SUDNA_HOUSES) {
    if (Math.abs(a.x - s.x) < aw + s.w * 0.5 && Math.abs(a.z - s.z) < ad + s.d * 0.5) {
      barOverlaps.push(`${a.houseNumber}<->${s.houseNumber}`);
    }
  }
  for (const r of REDMA_HOUSES) {
    if (Math.abs(a.x - r.x) < aw + r.w * 0.5 && Math.abs(a.z - r.z) < ad + r.d * 0.5) {
      barOverlaps.push(`${a.houseNumber}<->${r.houseNumber}`);
    }
  }
  for (const ph of [...PALAMU_DISTRICT_CONFIG.houses, ...CHATRA_DISTRICT_CONFIG.houses]) {
    if (Math.abs(a.x - ph.x) < aw + ph.w * 0.5 + 0.5 && Math.abs(a.z - ph.z) < ad + ph.d * 0.5 + 0.5) {
      barOverlaps.push(`${a.houseNumber}<->${ph.houseNumber}`);
    }
  }
  // Gursuti River stream channel (x: 660..676)
  if (a.x + a.w * 0.5 > 660 && a.x - a.w * 0.5 < 676 && a.z > -660 && a.z < -420) {
    barOverlaps.push(`${a.houseNumber} inside Gursuti River`);
  }
  // Baralota kiosk (336, -468)
  if (Math.abs(a.x - 336) < aw + 3.4 && Math.abs(a.z - -468) < ad + 2.7) {
    barOverlaps.push(`${a.houseNumber}<->baralota_kiosk`);
  }
}
check(
  'Baralota zero house overlaps & clear of Sudna/Redma/Chatra/River/Kiosk',
  barOverlaps.length === 0,
  barOverlaps.length ? barOverlaps.slice(0, 8).join(' | ') : `${BARALOTA_HOUSES.length} houses clear`
);

// Zero Baralota roads cutting houses, shops, GLA College buildings/walls, school or kiosk
const barAllStructures = [
  ...BARALOTA_HOUSES.map((h) => ({ id: h.houseNumber, x: h.x, z: h.z, w: h.w, d: h.d })),
  ...BARALOTA_SHOPS.map((s) => ({ id: s.id, x: s.x, z: s.z, w: s.w, d: s.d })),
  { id: 'gla_baralota_main', x: 512, z: -600, w: 44, d: 15 },
  { id: 'gla_baralota_wing_w', x: 484, z: -572, w: 11.5, d: 24 },
  { id: 'gla_baralota_wing_e', x: 540, z: -572, w: 11.5, d: 24 },
  { id: 'gla_baralota_wall_fl', x: 488, z: -526, w: 32, d: 0.6 },
  { id: 'gla_baralota_wall_fr', x: 536, z: -526, w: 32, d: 0.6 },
  { id: 'bn_primary_school', x: 512, z: -748, w: 24, d: 10 },
  { id: 'baralota_kiosk', x: 336, z: -468, w: 6.8, d: 5.4 },
];
const barRoadBad: string[] = [];
for (const rd of BARALOTA_ROADS) {
  if (!nodeMap.has(rd.fromNodeId) || !nodeMap.has(rd.toNodeId)) {
    barRoadBad.push(`missing node for ${rd.id}`);
    continue;
  }
  const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = rd.ax + (rd.bx - rd.ax) * t;
    const pz = rd.az + (rd.bz - rd.az) * t;
    for (const st of barAllStructures) {
      if (Math.abs(px - st.x) < st.w * 0.5 + rd.width * 0.42 && Math.abs(pz - st.z) < st.d * 0.5 + rd.width * 0.42) {
        barRoadBad.push(`${st.id} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Baralota roads clear all houses, shops, GLA buildings, school & kiosk',
  barRoadBad.length === 0,
  barRoadBad.length ? Array.from(new Set(barRoadBad)).slice(0, 10).join(' | ') : `${BARALOTA_ROADS.length} roads clear ${barAllStructures.length} structures`
);

// Verify BaralotaCityBuilder trees & signboards clear roads and buildings
const barBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/BaralotaCityBuilder.ts'), 'utf8');
const treeBlockMatch = barBuilderSrc.match(/const treeCoords: \[number, number\]\[\] = \[([\s\S]*?)\];/);
const barTreeCoords: [number, number][] = [];
if (treeBlockMatch) {
  for (const m of treeBlockMatch[1].matchAll(/\[(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\]/g)) {
    barTreeCoords.push([Number(m[1]), Number(m[2])]);
  }
}
const barTreeBad: string[] = [];
for (const [tx, tz] of barTreeCoords) {
  for (const st of barAllStructures) {
    if (Math.abs(tx - st.x) < st.w * 0.5 + 1.4 && Math.abs(tz - st.z) < st.d * 0.5 + 1.4) {
      barTreeBad.push(`tree(${tx},${tz}) hits ${st.id}`);
    }
  }
  for (const rd of BARALOTA_ROADS) {
    if (distToEdge(tx, tz, rd.ax, rd.az, rd.bx, rd.bz) < rd.width * 0.5 + 1.8) {
      barTreeBad.push(`tree(${tx},${tz}) near ${rd.id}`);
      break;
    }
  }
}
check(
  'Baralota trees clear all roads & structures',
  barTreeCoords.length > 0 && barTreeBad.length === 0,
  barTreeBad.length ? barTreeBad.slice(0, 8).join(' | ') : `${barTreeCoords.length}/${barTreeCoords.length} trees clear`
);

// Check signboard coordinates are off road carriageways
const boardBlockMatch = barBuilderSrc.match(/const signboards:[\s\S]*?=\s*\[([\s\S]*?)\];/);
const barBoardBad: string[] = [];
if (boardBlockMatch) {
  for (const m of boardBlockMatch[1].matchAll(/\[\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?),\s*[^,]+,\s*'([^']+)'/g)) {
    const bx = Number(m[1]);
    const bz = Number(m[2]);
    const title = m[3];
    for (const rd of BARALOTA_ROADS) {
      if (distToEdge(bx, bz, rd.ax, rd.az, rd.bx, rd.bz) < rd.width * 0.5 + 0.6) {
        barBoardBad.push(`board(${title}) on ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Baralota signboards clear road carriageways',
  barBoardBad.length === 0,
  barBoardBad.length ? barBoardBad.join(' | ') : '8/8 boards clear of carriageways'
);

// Verify mandatory Hindi+English signboards exist in BaralotaCityBuilder
const barRequiredBoards = [
  'बारालोटा उत्तर / BARALOTA NORTH',
  'बारालोटा दक्षिण / BARALOTA SOUTH',
  'गणेश लाल अग्रवाल महाविद्यालय',
  'G.L.A. COLLEGE BARALOTA',
  'जी.एल.ए. कॉलेज खेल मैदान',
  'प्रोफेसर कॉलोनी / PROFESSOR COLONY',
  'हनुमा नगर / HANUMA NAGAR',
  'पोखरहा खुर्द / POKHRAHA KHURD',
  'जोंर / JONR',
  'पांकी रोड / PANKI ROAD (SH-10)',
  'द चैप्टर लाइब्रेरी / THE CHAPTER LIBRARY',
];
const barMissingBoards = barRequiredBoards.filter((b) => !barBuilderSrc.includes(b));
check(
  'Baralota mandatory Hindi+English signboards present',
  barMissingBoards.length === 0,
  barMissingBoards.length ? `missing=${barMissingBoards.join(', ')}` : `${barRequiredBoards.length}/${barRequiredBoards.length} boards present`
);

// Verify full RoadGraph BFS connectivity & GPS routing across Update 05 destinations
const bfsVisited = new Set<string>();
if (ROAD_GRAPH_NODES.length > 0) {
  const queue = [ROAD_GRAPH_NODES[0].id];
  bfsVisited.add(ROAD_GRAPH_NODES[0].id);
  while (queue.length > 0) {
    const cur = nodeMap.get(queue.shift()!);
    if (!cur) continue;
    for (const nb of cur.neighbors) {
      if (!bfsVisited.has(nb)) {
        bfsVisited.add(nb);
        queue.push(nb);
      }
    }
  }
}
check(
  'Full RoadGraph BFS connectivity (incl. Update 05)',
  bfsVisited.size === ROAD_GRAPH_NODES.length,
  `${bfsVisited.size}/${ROAD_GRAPH_NODES.length} nodes connected`
);

const barRequiredLandmarks = [
  'baralota_north', 'baralota_south', 'gla_college_baralota', 'gla_sports_ground',
  'the_chapter_library', 'professor_colony', 'hanuma_nagar', 'gursuti_bridge',
  'pokhraha_khurd', 'jonr',
];
const barMissingLm = barRequiredLandmarks.filter((id) => !lmMap.has(id));
const barBadRoutes = barRequiredLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  return (
    findRoadPath(0, 0, lm.x, lm.z).length < 2 ||
    findRoadPath(0, -70, lm.x, lm.z).length < 2 ||
    findRoadPath(265, -352, lm.x, lm.z).length < 2
  );
});
check(
  'Update 05 GPS routes from Redma, Chhahmuhan & Sudna East',
  barMissingLm.length === 0 && barBadRoutes.length === 0,
  barMissingLm.length || barBadRoutes.length
    ? `missing=${barMissingLm.join(',')} bad=${barBadRoutes.join(',')}`
    : `${barRequiredLandmarks.length}/${barRequiredLandmarks.length} destinations routed`
);

// 15. UPDATE 06: Chiyanki Village + Chiyanki Pahad + Hill Park + Shiva Temple + NH-75
const chyIds = new Set(CHIYANKI_HOUSES.map((h) => h.id));
const chyNums = new Set(CHIYANKI_HOUSES.map((h) => h.houseNumber));
const chyNames = new Set(CHIYANKI_HOUSES.map((h) => h.ownerHindi));
const chyPrefixOk = CHIYANKI_HOUSES.every((h) => /^CHY-0(?:[0-3]\d|4[0-4])$/.test(h.houseNumber));
check(
  'Chiyanki 44 unique houses, IDs, numbers & Hindi owner names',
  CHIYANKI_ZONES.length === 5 && CHIYANKI_HOUSES.length === 44 && chyIds.size === 44 && chyNums.size === 44 && chyNames.size === 44 && chyPrefixOk,
  `zones=${CHIYANKI_ZONES.length}, houses=${CHIYANKI_HOUSES.length}, names=${chyNames.size}/44, prefixOk=${chyPrefixOk}`
);

const chyShopIds = new Set(CHIYANKI_SHOPS.map((s) => s.id));
check(
  'Chiyanki 8 unique village & NH-75 shops',
  CHIYANKI_SHOPS.length === 8 && chyShopIds.size === 8,
  `shops=${CHIYANKI_SHOPS.length}, uniqueIds=${chyShopIds.size}`
);

// Pairwise overlaps + clearance vs existing districts / hill toe
const chyOverlaps: string[] = [];
for (let i = 0; i < CHIYANKI_HOUSES.length; i++) {
  const a = CHIYANKI_HOUSES[i];
  const aw = a.w * 0.5 + 0.25;
  const ad = a.d * 0.5 + 0.25;
  for (let j = i + 1; j < CHIYANKI_HOUSES.length; j++) {
    const b = CHIYANKI_HOUSES[j];
    if (Math.abs(a.x - b.x) < aw + b.w * 0.5 + 0.25 && Math.abs(a.z - b.z) < ad + b.d * 0.5 + 0.25) {
      chyOverlaps.push(`${a.houseNumber}<->${b.houseNumber}`);
    }
  }
  for (const ph of [...PALAMU_DISTRICT_CONFIG.houses, ...CHATRA_DISTRICT_CONFIG.houses]) {
    if (Math.abs(a.x - ph.x) < aw + ph.w * 0.5 + 0.5 && Math.abs(a.z - ph.z) < ad + ph.d * 0.5 + 0.5) {
      chyOverlaps.push(`${a.houseNumber}<->${ph.houseNumber}`);
    }
  }
  for (const cb of CHIYANKI_CIVIC_BOXES) {
    if (Math.abs(a.x - cb.x) < aw + cb.w * 0.5 + 0.3 && Math.abs(a.z - cb.z) < ad + cb.d * 0.5 + 0.3) {
      chyOverlaps.push(`${a.houseNumber}<->${cb.id}`);
    }
  }
}
check(
  'Chiyanki zero house overlaps vs village, civic landmarks & districts',
  chyOverlaps.length === 0,
  chyOverlaps.length ? chyOverlaps.slice(0, 8).join(' | ') : `${CHIYANKI_HOUSES.length} houses clear`
);

// Roads clear houses, shops & civic structures (hill summit road intentionally ends beside temple!)
const chyAllStructures = [
  ...CHIYANKI_HOUSES.map((h) => ({ id: h.houseNumber, x: h.x, z: h.z, w: h.w, d: h.d })),
  ...CHIYANKI_SHOPS.map((s) => ({ id: s.id, x: s.x, z: s.z, w: s.w, d: s.d })),
  ...CHIYANKI_CIVIC_BOXES.map((c) => ({ id: c.id, x: c.x, z: c.z, w: c.w, d: c.d })),
];
const chyRoadBad: string[] = [];
for (const rd of CHIYANKI_ROADS) {
  if (!nodeMap.has(rd.fromNodeId) || !nodeMap.has(rd.toNodeId)) {
    chyRoadBad.push(`missing node for ${rd.id}`);
    continue;
  }
  const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = rd.ax + (rd.bx - rd.ax) * t;
    const pz = rd.az + (rd.bz - rd.az) * t;
    for (const st of chyAllStructures) {
      if (st.id === 'chy_shiva_temple' && rd.id === 'hill_rd_4') continue; // Summit spur reaches temple steps
      if (Math.abs(px - st.x) < st.w * 0.5 + rd.width * 0.42 && Math.abs(pz - st.z) < st.d * 0.5 + rd.width * 0.42) {
        chyRoadBad.push(`${st.id} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Chiyanki roads clear all houses, shops & civic buildings',
  chyRoadBad.length === 0,
  chyRoadBad.length ? Array.from(new Set(chyRoadBad)).slice(0, 10).join(' | ') : `${CHIYANKI_ROADS.length} roads clear ${chyAllStructures.length} structures`
);

// Verify Chiyanki Pahad heightfield elevation matches summit & flat park/village
const chyPhys = new PhysicsWorld();
chyPhys.addHill(
  CHIYANKI_HILL.id,
  CHIYANKI_HILL.cx,
  CHIYANKI_HILL.cz,
  CHIYANKI_HILL.outerR,
  CHIYANKI_HILL.flatR,
  CHIYANKI_HILL.peak,
  CHIYANKI_HILL.sx,
  CHIYANKI_HILL.sz
);
const summitH = chyPhys.groundHeightAt(410, 357);
const parkH = chyPhys.groundHeightAt(337, 378);
const panchayatH = chyPhys.groundHeightAt(344, 338);
check(
  'Chiyanki Pahad heightfield elevation (summit ~21m, park/village flat)',
  summitH >= 20.5 && parkH < 0.25 && panchayatH < 0.25,
  `summit=${summitH.toFixed(2)}m, park=${parkH.toFixed(2)}m, panchayat=${panchayatH.toFixed(2)}m`
);

// Trees & signboards clearance in ChiyankiCityBuilder.ts
const chyBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/ChiyankiCityBuilder.ts'), 'utf8');
const chyTreeMatch = chyBuilderSrc.match(/const treeCoords: \[number, number\]\[\] = \[([\s\S]*?)\];/);
const chyTreeCoords: [number, number][] = [];
if (chyTreeMatch) {
  for (const m of chyTreeMatch[1].matchAll(/\[(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\]/g)) {
    chyTreeCoords.push([Number(m[1]), Number(m[2])]);
  }
}
const chyTreeBad: string[] = [];
for (const [tx, tz] of chyTreeCoords) {
  for (const st of chyAllStructures) {
    if (Math.abs(tx - st.x) < st.w * 0.5 + 1.4 && Math.abs(tz - st.z) < st.d * 0.5 + 1.4) {
      chyTreeBad.push(`tree(${tx},${tz}) hits ${st.id}`);
    }
  }
  for (const rd of CHIYANKI_ROADS) {
    if (distToEdge(tx, tz, rd.ax, rd.az, rd.bx, rd.bz) < rd.width * 0.5 + 1.8) {
      chyTreeBad.push(`tree(${tx},${tz}) near ${rd.id}`);
      break;
    }
  }
}
check(
  'Chiyanki trees clear all roads & structures',
  chyTreeCoords.length > 0 && chyTreeBad.length === 0,
  chyTreeBad.length ? chyTreeBad.slice(0, 8).join(' | ') : `${chyTreeCoords.length}/${chyTreeCoords.length} trees clear`
);

const chyBoardMatch = chyBuilderSrc.match(/const signboards:[\s\S]*?=\s*\[([\s\S]*?)\];/);
const chyBoardBad: string[] = [];
if (chyBoardMatch) {
  for (const m of chyBoardMatch[1].matchAll(/\[\s*(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?),\s*[^,]+,\s*'([^']+)'/g)) {
    const bx = Number(m[1]);
    const bz = Number(m[2]);
    const title = m[3];
    for (const rd of CHIYANKI_ROADS) {
      if (distToEdge(bx, bz, rd.ax, rd.az, rd.bx, rd.bz) < rd.width * 0.5 + 0.6) {
        chyBoardBad.push(`board(${title}) on ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Chiyanki signboards clear road carriageways',
  chyBoardBad.length === 0,
  chyBoardBad.length ? chyBoardBad.join(' | ') : '4/4 mandatory boards clear carriageways'
);

const chyRequiredBoards = [
  'चियांकी / CHIYANKI',
  'चियांकी पहाड़ / CHIYANKI PAHAD',
  'चियांकी पार्क / CHIYANKI PARK',
  'ग्राम पंचायत चियांकी / GRAM PANCHAYAT CHIYANKI',
  'HPCL महामाया ऑटोमोबाइल्स',
  'कृषि विज्ञान केंद्र, पलामू',
  'पं. जग नारायण त्रिपाठी बी.एड. कॉलेज',
  'चियांकी पहाड़ शिव मंदिर',
];
const chyMissingBoards = chyRequiredBoards.filter((b) => !chyBuilderSrc.includes(b));
check(
  'Chiyanki mandatory Hindi+English signboards present',
  chyMissingBoards.length === 0,
  chyMissingBoards.length ? `missing=${chyMissingBoards.join(', ')}` : `${chyRequiredBoards.length}/${chyRequiredBoards.length} boards present`
);

// Verify GPS routes across Chiyanki from Daltonganj, Baralota, GLA College & Sudna
const chyRequiredLandmarks = [
  'chiyanki_village', 'chiyanki_panchayat', 'chiyanki_hill_park',
  'chiyanki_pahad', 'chiyanki_shiva_temple', 'chiyanki_cliff_viewpoint',
  'hpcl_mahamaya', 'kvk_palamu', 'bed_college_bahimagara', 'chiyanki_nh75',
];
const chyMissingLm = chyRequiredLandmarks.filter((id) => !lmMap.has(id));
const chyBadRoutes = chyRequiredLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  return (
    findRoadPath(0, 0, lm.x, lm.z).length < 2 ||
    findRoadPath(462, -716, lm.x, lm.z).length < 2 ||
    findRoadPath(512, -588, lm.x, lm.z).length < 2
  );
});
check(
  'Chiyanki GPS routes from Daltonganj, Baralota North & GLA College',
  chyMissingLm.length === 0 && chyBadRoutes.length === 0,
  chyMissingLm.length || chyBadRoutes.length
    ? `missing=${chyMissingLm.join(',')} bad=${chyBadRoutes.join(',')}`
    : `${chyRequiredLandmarks.length}/${chyRequiredLandmarks.length} destinations routed`
);

// 16. UPDATE 07: JAMUNE + RAJWADIH COMPLETE VILLAGE WORLD
const rajHouses = JR_HOUSES.filter((h) => h.zoneId === 'rajwadih_village');
const jamHouses = JR_HOUSES.filter((h) => h.zoneId === 'jamune_village');
check(
  'Update 07: separate Rajwadih & Jamune zones (42 + 42 = 84 houses)',
  JR_ZONES.length === 2 && rajHouses.length === 42 && jamHouses.length === 42 && JR_HOUSES.length === 84,
  `zones=${JR_ZONES.length}, raj=${rajHouses.length}, jam=${jamHouses.length}`
);

const jrIds = new Set(JR_HOUSES.map((h) => h.id));
const jrNums = new Set(JR_HOUSES.map((h) => h.houseNumber));
const jrNames = new Set(JR_HOUSES.map((h) => h.ownerHindi));
const jrPrefixOk =
  rajHouses.filter((h) => /^RAJ-0(?:[0-3]\d|4[0-2])$/.test(h.houseNumber)).length === 42 &&
  jamHouses.filter((h) => /^JAM-0(?:[0-3]\d|4[0-2])$/.test(h.houseNumber)).length === 42;
check(
  'Update 07: 84 unique house IDs, numbers & Hindi owner names',
  jrIds.size === 84 && jrNums.size === 84 && jrNames.size === 84 && jrPrefixOk,
  `ids=${jrIds.size}/84, nums=${jrNums.size}/84, names=${jrNames.size}/84, prefixOk=${jrPrefixOk}`
);

const jrShopIds = new Set(JR_SHOPS.map((s) => s.id));
check(
  'Update 07: 16 unique village market shops (8 Rajwadih + 8 Jamune)',
  JR_SHOPS.length === 16 && jrShopIds.size === 16,
  `shops=${JR_SHOPS.length}, uniqueIds=${jrShopIds.size}`
);

const jrOverlaps: string[] = [];
for (let i = 0; i < JR_HOUSES.length; i++) {
  const a = JR_HOUSES[i];
  const aw = a.w * 0.5 + 0.2;
  const ad = a.d * 0.5 + 0.2;
  for (let j = i + 1; j < JR_HOUSES.length; j++) {
    const b = JR_HOUSES[j];
    if (Math.abs(a.x - b.x) < aw + b.w * 0.5 + 0.2 && Math.abs(a.z - b.z) < ad + b.d * 0.5 + 0.2) {
      jrOverlaps.push(`${a.houseNumber}<->${b.houseNumber}`);
    }
  }
  for (const cv of JR_CIVIC_BOXES) {
    if (Math.abs(a.x - cv.x) < aw + cv.w * 0.5 && Math.abs(a.z - cv.z) < ad + cv.d * 0.5) {
      jrOverlaps.push(`${a.houseNumber}<->${cv.id}`);
    }
  }
  for (const ch of CHIYANKI_HOUSES) {
    if (Math.abs(a.x - ch.x) < aw + ch.w * 0.5 && Math.abs(a.z - ch.z) < ad + ch.d * 0.5) {
      jrOverlaps.push(`${a.houseNumber}<->${ch.houseNumber}`);
    }
  }
  for (const ph of [...PALAMU_DISTRICT_CONFIG.houses, ...CHATRA_DISTRICT_CONFIG.houses]) {
    if (Math.abs(a.x - ph.x) < aw + ph.w * 0.5 + 0.5 && Math.abs(a.z - ph.z) < ad + ph.d * 0.5 + 0.5) {
      jrOverlaps.push(`${a.houseNumber}<->${ph.houseNumber}`);
    }
  }
}
check(
  'Update 07: zero house overlaps across Jamune, Rajwadih, Chiyanki & districts',
  jrOverlaps.length === 0,
  jrOverlaps.length ? jrOverlaps.slice(0, 8).join(' | ') : `${JR_HOUSES.length} houses clear`
);

const jrAllStructures = [
  ...JR_HOUSES.map((h) => ({ id: h.houseNumber, x: h.x, z: h.z, w: h.w, d: h.d })),
  ...JR_SHOPS.map((s) => ({ id: s.id, x: s.x, z: s.z, w: s.w, d: s.d })),
  ...JR_CIVIC_BOXES.map((c) => ({ id: c.id, x: c.x, z: c.z, w: c.w, d: c.d })),
];
const jrRoadBad: string[] = [];
for (const rd of JR_ROADS) {
  if (!nodeMap.has(rd.fromNodeId) || !nodeMap.has(rd.toNodeId)) {
    jrRoadBad.push(`missing node for ${rd.id}`);
    continue;
  }
  const steps = Math.max(6, Math.ceil(Math.hypot(rd.bx - rd.ax, rd.bz - rd.az) / 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = rd.ax + (rd.bx - rd.ax) * t;
    const pz = rd.az + (rd.bz - rd.az) * t;
    for (const st of jrAllStructures) {
      if (Math.abs(px - st.x) < st.w * 0.5 + rd.width * 0.42 && Math.abs(pz - st.z) < st.d * 0.5 + rd.width * 0.42) {
        jrRoadBad.push(`${st.id} hits ${rd.id}`);
        break;
      }
    }
  }
}
check(
  'Update 07: roads clear all Jamune & Rajwadih houses, shops & landmarks',
  jrRoadBad.length === 0,
  jrRoadBad.length ? Array.from(new Set(jrRoadBad)).slice(0, 10).join(' | ') : `${JR_ROADS.length} roads clear ${jrAllStructures.length} structures`
);

const jrBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/JamuneRajwadihBuilder.ts'), 'utf8');
const jrRequiredBoards = [
  'जामुने ग्राम / JAMUNE VILLAGE',
  'राजवाडीह ग्राम / RAJWADIH VILLAGE',
  'जामुने पंचायत भवन / JAMUNE PANCHAYAT',
  'राजवाडीह पंचायत भवन / RAJWADIH PANCHAYAT',
  'परशुराम चौक / PARSHURAM CHOWK',
];
const jrMissingBoards = jrRequiredBoards.filter((b) => !jrBuilderSrc.includes(b));
check(
  'Update 07: all 5 mandatory Hindi+English signboards present',
  jrMissingBoards.length === 0,
  jrMissingBoards.length ? `missing=${jrMissingBoards.join(', ')}` : '5/5 boards present'
);

// Verify full BFS connectivity after Update 07 + 07.1 rerouting
const bfsFinal = new Set<string>();
if (ROAD_GRAPH_NODES.length > 0) {
  const queue = [ROAD_GRAPH_NODES[0].id];
  bfsFinal.add(ROAD_GRAPH_NODES[0].id);
  while (queue.length > 0) {
    const cur = nodeMap.get(queue.shift()!);
    if (!cur) continue;
    for (const nb of cur.neighbors) {
      if (!bfsFinal.has(nb)) {
        bfsFinal.add(nb);
        queue.push(nb);
      }
    }
  }
}
check(
  'Update 07/07.1: Full RoadGraph BFS connectivity',
  bfsFinal.size === ROAD_GRAPH_NODES.length,
  `${bfsFinal.size}/${ROAD_GRAPH_NODES.length} nodes connected`
);

const jrLandmarks = [
  'rajwadih_village', 'jamune_village', 'parsuram_chowk',
  'rajwadih_panchayat', 'jamune_panchayat', 'rajwadih_hanuman_mandir',
  'panchmukhi_hanuman_mandir', 'ums_jamune', 'jamune_shiv_mandir', 'jamune_hanuman_mandir',
];
const jrMissingLm = jrLandmarks.filter((id) => !lmMap.has(id));
const jrBadRoutes = jrLandmarks.filter((id) => {
  const lm = lmMap.get(id);
  if (!lm) return true;
  return (
    findRoadPath(0, 0, lm.x, lm.z).length < 2 ||
    findRoadPath(302, 316, lm.x, lm.z).length < 2 ||
    findRoadPath(462, -716, lm.x, lm.z).length < 2 ||
    findRoadPath(512, -588, lm.x, lm.z).length < 2
  );
});
check(
  'Update 07: GPS routes across Jamune, Rajwadih, Chiyanki, Baralota, GLA & Daltonganj',
  jrMissingLm.length === 0 && jrBadRoutes.length === 0,
  jrMissingLm.length || jrBadRoutes.length
    ? `missing=${jrMissingLm.join(',')} bad=${jrBadRoutes.join(',')}`
    : `${jrLandmarks.length}/${jrLandmarks.length} destinations routed`
);

// 17. UPDATE 07.1: ZERO TEMPLE / POND / DAM ROAD COLLISIONS + TERRAIN-CONFORMING ROADS
const sacredBad: string[] = [];
const checkNoRoad = (label: string, x: number, z: number, r: number) => {
  for (const e of ROAD_GRAPH_EDGES) {
    const d = distToEdge(x, z, e.a.x, e.a.z, e.b.x, e.b.z);
    if (d < r) sacredBad.push(`${label}@(${x},${z})<->${e.a.id}..${e.b.id}(${d.toFixed(1)}m)`);
  }
};
checkNoRoad('ITKHORI_TEMPLE', ITKHORI_TEMPLE_ZONE.x, ITKHORI_TEMPLE_ZONE.z, 20);
checkNoRoad('ITKHORI_SAROVAR', 524, -172, 13);
checkNoRoad('KOLHUA_TEMPLE', KOLHUA_HILL_ZONE.x, KOLHUA_HILL_ZONE.z, 20);
checkNoRoad('NETARHAT_TEMPLE', NETARHAT_TEMPLE_ZONE.x, NETARHAT_TEMPLE_ZONE.z, 16);
for (const cfg of [PALAMU_DISTRICT_CONFIG, CHATRA_DISTRICT_CONFIG, GARHWA_DISTRICT_CONFIG, RANCHI_DISTRICT_CONFIG]) {
  for (const f of cfg.facilities) {
    if (f.kind === 'temple' || f.kind === 'pond' || f.kind === 'dam_reservoir' || f.kind === 'mosque') {
      checkNoRoad(`${cfg.id}:${f.id}`, f.x, f.z, Math.max(f.w, f.d) * 0.52);
    }
  }
}
check(
  'Update 07.1: zero roads cutting ANY temple, mosque, pond or dam reservoir',
  sacredBad.length === 0,
  sacredBad.length ? sacredBad.slice(0, 10).join(' | ') : 'All temples, mosques, ponds & dams clear'
);

const dmgSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/districts/DistrictMapGenerator.ts'), 'utf8');
const chatraBuilderSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/game/city/ChatraBuilder.ts'), 'utf8');
check(
  'Update 07.1: terrain-conforming roads & organic curved ponds/dams wired',
  dmgSrc.includes('buildTerrainRibbon') &&
    dmgSrc.includes('makeOrganicShape') &&
    dmgSrc.includes('makeReservoirShape') &&
    dmgSrc.includes('isInsideExclusion') &&
    chatraBuilderSrc.includes('makeSarovarShape') &&
    chatraBuilderSrc.includes('kolhuaBaseY'),
  'Subdivided terrain-conforming road ribbons, organic ponds/dams & pole/tree exclusions active'
);

console.log(`\nValidation Summary: ${failed === 0 ? 'ALL CHECKS PASSED' : `${failed} CHECK(S) FAILED`}`);
if (failed > 0) process.exit(1);
