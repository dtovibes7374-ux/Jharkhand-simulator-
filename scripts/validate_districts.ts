import fs from 'fs';
import path from 'path';
import { ROAD_GRAPH_EDGES, ROAD_GRAPH_NODES } from '../src/game/city/RoadGraph';
import { DISTRICT_REGISTRY_24, getDistrictSummaryStats } from '../src/game/districts/DistrictRegistry';
import { PALAMU_DISTRICT_CONFIG } from '../src/game/districts/configs/palamuDistrictConfig';
import { RANCHI_DISTRICT_CONFIG } from '../src/game/districts/configs/ranchiDistrictConfig';
import { GARHWA_DISTRICT_CONFIG } from '../src/game/districts/configs/garhwaDistrictConfig';
import { CHATRA_DISTRICT_CONFIG } from '../src/game/districts/configs/chatraDistrictConfig';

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

console.log(`\nValidation Summary: ${failed === 0 ? 'ALL CHECKS PASSED' : `${failed} CHECK(S) FAILED`}`);
if (failed > 0) process.exit(1);
