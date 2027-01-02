import { JHARKHAND_DISTRICTS_24 } from '../city/Districts24';
import type { DistrictMapConfig } from './DistrictTypes';
import { PALAMU_DISTRICT_CONFIG } from './configs/palamuDistrictConfig';
import { RANCHI_DISTRICT_CONFIG } from './configs/ranchiDistrictConfig';
import { GARHWA_DISTRICT_CONFIG } from './configs/garhwaDistrictConfig';
import { CHATRA_DISTRICT_CONFIG } from './configs/chatraDistrictConfig';

// Approximate real-world reference coordinates for honest OSM source attribution only.
// Procedural game worlds are fictional approximations, never exact real-world building maps.
const REF_COORDS: Record<string, [number, number]> = {
  palamu: [24.0398, 84.0748],
  garhwa: [24.167, 83.808],
  latehar: [23.744, 84.502],
  chatra: [24.205, 84.872],
  hazaribagh: [23.992, 85.363],
  koderma: [24.467, 85.593],
  ramgarh: [23.63, 85.519],
  giridih: [24.191, 86.3],
  bokaro: [23.669, 86.151],
  dhanbad: [23.795, 86.43],
  deoghar: [24.482, 86.695],
  dumka: [24.267, 87.249],
  jamtara: [23.962, 86.802],
  godda: [24.828, 87.213],
  pakur: [24.633, 87.849],
  sahibganj: [25.243, 87.641],
  ranchi: [23.344, 85.309],
  lohardaga: [23.433, 84.683],
  gumla: [23.043, 84.542],
  simdega: [22.615, 84.502],
  khunti: [23.076, 85.278],
  east_singhbhum: [22.804, 86.202],
  seraikela: [22.701, 85.932],
  west_singhbhum: [22.551, 85.808],
};

const DETAILED_CONFIGS: Record<string, DistrictMapConfig> = {
  palamu: PALAMU_DISTRICT_CONFIG,
  ranchi: RANCHI_DISTRICT_CONFIG,
  garhwa: GARHWA_DISTRICT_CONFIG,
  chatra: CHATRA_DISTRICT_CONFIG,
};

function buildStubConfig(d: (typeof JHARKHAND_DISTRICTS_24)[number]): DistrictMapConfig {
  const [refLat, refLng] = REF_COORDS[d.id] ?? [23.61, 85.28];
  const isPriority = d.id === 'palamu' || d.id === 'ranchi' || d.id === 'garhwa' || d.id === 'chatra';
  return {
    id: d.id,
    name: d.name,
    hindiName: d.hindiName,
    division: d.division,
    headquarters: d.name,
    status: 'stub',
    priorityTier: isPriority ? 1 : 2,
    bounds: {
      minX: d.spawnX - 240,
      maxX: d.spawnX + 240,
      minZ: d.spawnZ - 240,
      maxZ: d.spawnZ + 240,
    },
    spawn: { x: d.spawnX, z: d.spawnZ, yaw: 0 },
    attribution: {
      referenceSource: 'osm_reference',
      refLat,
      refLng,
      attributionNote:
        'Approximate center from public OpenStreetMap reference. Full village, colony, and market build is pending.',
    },
    settlements: [],
    houses: [],
    roads: [],
    facilities: [],
    existingLandmarkIds: [d.id],
    checklist: [
      { id: `${d.id}_hw`, label: 'Highway node registered & connected', done: true, detail: `Connected at (${d.spawnX}, ${d.spawnZ}).` },
      { id: `${d.id}_vlg`, label: '40+ unique numbered village houses', done: false, detail: 'Pending future district phase.' },
      { id: `${d.id}_col`, label: 'Connected residential colony & market', done: false, detail: 'Pending future district phase.' },
    ],
  };
}

/** Complete reusable registry of all 24 Jharkhand districts with honest completion statuses. */
export const DISTRICT_REGISTRY_24: DistrictMapConfig[] = JHARKHAND_DISTRICTS_24.map(
  (d) => DETAILED_CONFIGS[d.id] ?? buildStubConfig(d)
);

export function getDistrictConfigById(id: string): DistrictMapConfig | undefined {
  return DISTRICT_REGISTRY_24.find((d) => d.id === id);
}

export function getDistrictSummaryStats() {
  const total = DISTRICT_REGISTRY_24.length;
  const complete = DISTRICT_REGISTRY_24.filter((d) => d.status === 'complete').length;
  const foundation = DISTRICT_REGISTRY_24.filter((d) => d.status === 'foundation').length;
  const stub = DISTRICT_REGISTRY_24.filter((d) => d.status === 'stub').length;
  const totalHouses = DISTRICT_REGISTRY_24.reduce((sum, d) => sum + d.houses.length, 0);
  return { total, complete, foundation, stub, totalHouses };
}
