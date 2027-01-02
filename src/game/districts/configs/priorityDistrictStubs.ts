import type { DistrictMapConfig } from '../DistrictTypes';

const BASE_NOTE =
  'Approximate center from public OpenStreetMap / geographic reference. Procedural towns, roads, and houses are fictional game representations, not exact real-world buildings.';

export const RANCHI_DISTRICT_CONFIG: DistrictMapConfig = {
  id: 'ranchi',
  name: 'Ranchi',
  hindiName: 'राँची',
  division: 'South Chotanagpur',
  headquarters: 'Ranchi',
  status: 'foundation',
  priorityTier: 1,
  bounds: { minX: 780, maxX: 1560, minZ: 340, maxZ: 1060 },
  spawn: { x: 1060, z: 620, yaw: 0 },
  attribution: {
    referenceSource: 'osm_reference',
    refLat: 23.3441,
    refLng: 85.3096,
    attributionNote: BASE_NOTE,
  },
  settlements: [],
  houses: [],
  roads: [],
  facilities: [],
  existingLandmarkIds: [
    'ranchi_hub',
    'ranchi_stadium',
    'ranchi_station_24',
    'jagannath_temple',
    'rock_garden',
    'nakshatra_van',
    'hundru_falls',
    'jonha_falls',
    'dassam_falls',
    'deori_mandir',
  ],
  checklist: [
    { id: 'rnc_core', label: 'Core highway, junction chowks & landmarks', done: true, detail: 'Ranchi Station, Stadium, Jagannath Temple, Rock Garden, Hundru/Jonha/Dassam Falls present.' },
    { id: 'rnc_road_fix', label: 'Jagannath Temple road bypass connected', done: true, detail: 'Rerouted via jagannath_west_bypass & south plaza.' },
    { id: 'rnc_village', label: '40+ unique numbered rural village houses', done: false, detail: 'Pending next district rollout.' },
    { id: 'rnc_colony', label: 'Connected residential colony & park', done: false, detail: 'Pending next district rollout.' },
    { id: 'rnc_market', label: 'Expanded Main Road / Firayalal market strip', done: false, detail: 'Pending next district rollout.' },
  ],
};

