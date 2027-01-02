/**
 * Complete data-driven definition for Update 06:
 * Chiyanki Village + Chiyanki Pahad + Hilltop Shiva Temple + Chiyanki Hill Park
 * + Panchayat Sachivalaya + HPCL Mahamaya Automobiles + Krishi Vigyan Kendra, Palamu
 * + Pt. Jag Narayan Tripathi B.Ed College (Bahimagara approach) + NH-75 / Ranchi Road.
 *
 * Placement sits in the verified flat SE corridor (x: 214..468, z: 242..406) between
 * Latehar / Redma South (north), Palamu Fort / Daltonganj No. 2 Town Link (west),
 * and the NH-75 / Ranchi Road corridor (east), preserving all prior updates.
 * Note: Individual plot coordinates, Hindi owner names, and local shop names are
 * procedural representations aligned along the verified corridor layout.
 */

export type ChiyankiZoneId =
  | 'chiyanki_north_hamlet'
  | 'chiyanki_village_core'
  | 'chiyanki_nh75_strip'
  | 'chiyanki_hill_park'
  | 'chiyanki_pahad';

export interface ChiyankiZoneDef {
  id: ChiyankiZoneId;
  name: string;
  hindiName: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  entryNodeId: string;
  center: { x: number; z: number };
  houseCount: number;
  padColor: number;
}

export interface ChiyankiHouseDef {
  id: string;
  houseNumber: string;
  zoneId: 'chiyanki_north_hamlet' | 'chiyanki_village_core';
  ownerHindi: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY: number;
  wallColor: number;
  trimColor: number;
  roofColor: number;
  roofType: 'khaprail_tin' | 'pitched_tile' | 'flat_parapet' | 'veranda_slab' | 'courtyard_brick';
  hasBoundaryWall: boolean;
  hasCourtyard: boolean;
  roadNodeId: string;
}

export interface ChiyankiShopDef {
  id: string;
  category:
    | 'grocery'
    | 'tea'
    | 'restaurant'
    | 'workshop'
    | 'hardware'
    | 'medical'
    | 'stationery'
    | 'mobile';
  nameHindi: string;
  nameEnglish: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  facing: 'S' | 'N' | 'W' | 'E';
  wallColor: number;
  signBg: string;
  signFg: string;
  tarpColor: number;
  roadNodeId: string;
}

export interface ChiyankiRoadDef {
  id: string;
  name: string;
  fromNodeId: string;
  toNodeId: string;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
  kind: 'highway' | 'arterial' | 'village' | 'hill' | 'park';
  hasPowerLines: boolean;
}

export const CHIYANKI_HILL = {
  id: 'chiyanki_pahad',
  cx: 408,
  cz: 358,
  outerR: 48,
  flatR: 14,
  peak: 21,
  sx: 1.04,
  sz: 0.94,
} as const;

export const CHIYANKI_ZONES: ChiyankiZoneDef[] = [
  {
    id: 'chiyanki_north_hamlet',
    name: 'Chiyanki North Tola',
    hindiName: 'चियांकी उत्तर टोला',
    bounds: { minX: 258, maxX: 334, minZ: 242, maxZ: 268 },
    entryNodeId: 'chy_nh75_w',
    center: { x: 296, z: 255 },
    houseCount: 16,
    padColor: 0x6b6b49,
  },
  {
    id: 'chiyanki_village_core',
    name: 'Satyari Tola & Ganke Village',
    hindiName: 'सत्यारी टोला · गनके ग्राम (चियांकी)',
    bounds: { minX: 254, maxX: 356, minZ: 288, maxZ: 358 },
    entryNodeId: 'chy_satyari',
    center: { x: 305, z: 323 },
    houseCount: 28,
    padColor: 0x6c6848,
  },
  {
    id: 'chiyanki_nh75_strip',
    name: 'NH-75 / Ranchi Road Strip',
    hindiName: 'NH-75 / राँची मार्ग बाजार',
    bounds: { minX: 256, maxX: 440, minZ: 252, maxZ: 306 },
    entryNodeId: 'chy_chowk',
    center: { x: 348, z: 278 },
    houseCount: 0,
    padColor: 0x736950,
  },
  {
    id: 'chiyanki_hill_park',
    name: 'Chiyanki Hill Park',
    hindiName: 'चियांकी पार्क',
    bounds: { minX: 312, maxX: 362, minZ: 360, maxZ: 396 },
    entryNodeId: 'chy_park_gate',
    center: { x: 337, z: 378 },
    houseCount: 0,
    padColor: 0x4f7240,
  },
  {
    id: 'chiyanki_pahad',
    name: 'Chiyanki Pahad',
    hindiName: 'चियांकी पहाड़',
    bounds: { minX: 358, maxX: 458, minZ: 312, maxZ: 404 },
    entryNodeId: 'chy_hill_top',
    center: { x: 408, z: 358 },
    houseCount: 0,
    padColor: 0x7a6549,
  },
];

// 44 Distinct Fictional Hindi Male & Female Owner Names (Chiyanki Village)
const CHIYANKI_OWNERS: string[] = [
  'रामप्रवेश साव', 'गीता देवी', 'सुरेंद्र महतो', 'रीता कुमारी', 'वीरेंद्र यादव',
  'संगीता देवी', 'दिनेश पासवान', 'लक्ष्मी देवी', 'महेश तिवारी', 'सुमन कुमारी',
  'रमेश कुमार', 'कविता देवी', 'जितेंद्र सिंह', 'रेखा शर्मा', 'संतोष प्रसाद',
  'मीना देवी', 'राजकुमार राम', 'पूजा कुमारी', 'विजय मेहता', 'नीलम सिन्हा',
  'अनिल वर्मा', 'शोभा देवी', 'अशोक ठाकुर', 'प्रिया गुप्ता', 'नरेश साव',
  'अनीता देवी', 'मुकेश महतो', 'सरिता कुमारी', 'संजय यादव', 'ममता देवी',
  'दीपक पासवान', 'चंदा कुमारी', 'राकेश तिवारी', 'सुनीता शर्मा', 'प्रदीप सिंह',
  'किरण देवी', 'धर्मेंद्र प्रसाद', 'अलका कुमारी', 'उमेश राम', 'बबीता देवी',
  'शंकर मेहता', 'पुष्पा देवी', 'गोविंद वर्मा', 'आरती कुमारी',
];

const VILLAGE_WALLS = [0xe6dac6, 0xd8dfd2, 0xd5dfe8, 0xe8d5ba, 0xd1b8a5, 0xede6d9];
const VILLAGE_TRIMS = [0x8b3a2b, 0x2f6b55, 0x2d5b88, 0x7c4a21, 0x5c3737];
const VILLAGE_ROOFS = [0x8c3b28, 0x5f656b, 0x9a4b32, 0x4f555c, 0x7a3925];

function buildChiyankiHouses(): ChiyankiHouseDef[] {
  const houses: ChiyankiHouseDef[] = [];
  const roofTypes: ChiyankiHouseDef['roofType'][] = [
    'khaprail_tin',
    'pitched_tile',
    'flat_parapet',
    'veranda_slab',
    'courtyard_brick',
  ];
  let idx = 0;

  // Part A: Chiyanki North Tola (16 houses, 2 rows × 8 cols, north of NH-75 z=278)
  const northRows = [
    { z: 252, rotY: 0, node: 'chy_nh75_w' },
    { z: 263, rotY: Math.PI, node: 'chy_chowk' },
  ];
  const northCols = [278, 286, 294, 302, 310, 318, 326, 334];
  for (let r = 0; r < northRows.length; r++) {
    for (let c = 0; c < northCols.length; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 5) * 19;
      houses.push({
        id: `chy_${num}`,
        houseNumber: `CHY-${num}`,
        zoneId: 'chiyanki_north_hamlet',
        ownerHindi: CHIYANKI_OWNERS[idx],
        x: northCols[c],
        z: northRows[r].z,
        w: Number((5.4 + ((s % 5) - 2) * 0.16).toFixed(2)),
        d: Number((4.6 + (((s >> 1) % 3) - 1) * 0.16).toFixed(2)),
        h: s % 4 === 0 ? 6.2 : 3.7 + (s % 3) * 0.45,
        rotY: northRows[r].rotY,
        wallColor: VILLAGE_WALLS[(s + r) % VILLAGE_WALLS.length],
        trimColor: VILLAGE_TRIMS[(s + c) % VILLAGE_TRIMS.length],
        roofColor: VILLAGE_ROOFS[(s + c + r) % VILLAGE_ROOFS.length],
        roofType: roofTypes[(idx + r) % roofTypes.length],
        hasBoundaryWall: idx % 2 === 0,
        hasCourtyard: idx % 3 === 0,
        roadNodeId: northRows[r].node,
      });
      idx++;
    }
  }

  // Part B: Satyari Tola & Ganke Road Village (28 houses, 4 rows × 7 cols, south of NH-75)
  // Cleanly split around Ganke Road spine (x = 302) and Village Cross Lane (z = 316)
  const coreRows = [
    { z: 296, rotY: 0, node: 'chy_chowk' },
    { z: 306, rotY: Math.PI, node: 'chy_satyari' },
    { z: 326, rotY: 0, node: 'chy_satyari' },
    { z: 336, rotY: Math.PI, node: 'chy_ganke' },
  ];
  const coreCols = [265, 274, 283, 292, 312, 321, 330];
  for (let r = 0; r < coreRows.length; r++) {
    for (let c = 0; c < coreCols.length; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 11) * 23;
      houses.push({
        id: `chy_${num}`,
        houseNumber: `CHY-${num}`,
        zoneId: 'chiyanki_village_core',
        ownerHindi: CHIYANKI_OWNERS[idx],
        x: coreCols[c],
        z: coreRows[r].z,
        w: Number((5.5 + ((s % 5) - 2) * 0.16).toFixed(2)),
        d: Number((4.6 + (((s >> 2) % 3) - 1) * 0.18).toFixed(2)),
        h: s % 5 === 0 ? 6.5 : 3.8 + (s % 4) * 0.35,
        rotY: coreRows[r].rotY,
        wallColor: VILLAGE_WALLS[(s + r) % VILLAGE_WALLS.length],
        trimColor: VILLAGE_TRIMS[(s + c) % VILLAGE_TRIMS.length],
        roofColor: VILLAGE_ROOFS[(s + c) % VILLAGE_ROOFS.length],
        roofType: roofTypes[(idx + r + 1) % roofTypes.length],
        hasBoundaryWall: idx % 3 !== 1,
        hasCourtyard: idx % 2 === 0,
        roadNodeId: coreRows[r].node,
      });
      idx++;
    }
  }

  return houses;
}

export const CHIYANKI_HOUSES: ChiyankiHouseDef[] = buildChiyankiHouses();

// 8 Village & NH-75 Roadside Shops (clear of HPCL Mahamaya Automobiles at 356, 260)
export const CHIYANKI_SHOPS: ChiyankiShopDef[] = [
  { id: 'CHY-SHP-01', category: 'grocery', nameHindi: 'चियांकी जनरल व किराना', nameEnglish: 'CHIYANKI KIRANA STORE', x: 382, z: 264, w: 9.8, d: 6.4, h: 5.4, facing: 'S', wallColor: 0xcedbe6, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x2f644d, roadNodeId: 'chy_hpcl_jct' },
  { id: 'CHY-SHP-02', category: 'tea', nameHindi: 'यादव टी व समोसा स्टॉल', nameEnglish: 'YADAV TEA & SNACKS', x: 394, z: 264, w: 9.2, d: 6.2, h: 4.8, facing: 'S', wallColor: 0xe6dac4, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0x995826, roadNodeId: 'chy_hpcl_jct' },
  { id: 'CHY-SHP-03', category: 'workshop', nameHindi: 'पलामू ऑटो व टायर रिपेयर', nameEnglish: 'AUTO & TYRE WORKSHOP', x: 406, z: 264, w: 10.2, d: 6.6, h: 5.6, facing: 'S', wallColor: 0xd5d8dc, signBg: '#374151', signFg: '#fde047', tarpColor: 0x475569, roadNodeId: 'chy_nh75_e' },
  { id: 'CHY-SHP-04', category: 'restaurant', nameHindi: 'NH-75 फैमिली ढाबा', nameEnglish: 'RANCHI ROAD DHABA', x: 350, z: 292, w: 10.4, d: 6.6, h: 5.2, facing: 'N', wallColor: 0xe8d0b5, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x993d24, roadNodeId: 'chy_hpcl_jct' },
  { id: 'CHY-SHP-05', category: 'hardware', nameHindi: 'महतो हार्डवेयर व सीमेंट', nameEnglish: 'MAHTO HARDWARE', x: 364, z: 292, w: 10.0, d: 6.4, h: 5.4, facing: 'N', wallColor: 0xdfd8c6, signBg: '#1e3a8a', signFg: '#ffffff', tarpColor: 0x26547c, roadNodeId: 'chy_hpcl_jct' },
  { id: 'CHY-SHP-06', category: 'medical', nameHindi: 'चियांकी मेडिकल हॉल', nameEnglish: 'CHIYANKI MEDICAL HALL', x: 378, z: 292, w: 9.6, d: 6.4, h: 5.6, facing: 'N', wallColor: 0xe7eef0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2c6b56, roadNodeId: 'chy_hpcl_jct' },
  { id: 'CHY-SHP-07', category: 'stationery', nameHindi: 'सरस्वती पुस्तक व स्टेशनरी', nameEnglish: 'SARASWATI STATIONERY', x: 392, z: 292, w: 9.4, d: 6.2, h: 5.2, facing: 'N', wallColor: 0xe9e1d2, signBg: '#0c4a6e', signFg: '#fef08a', tarpColor: 0x1e4f72, roadNodeId: 'chy_nh75_e' },
  { id: 'CHY-SHP-08', category: 'mobile', nameHindi: 'ग्रामीण मोबाइल व CSC केंद्र', nameEnglish: 'VILLAGE MOBILE & CSC', x: 244, z: 290, w: 9.2, d: 6.2, h: 5.4, facing: 'E', wallColor: 0xdce4ea, signBg: '#1d4ed8', signFg: '#ffffff', tarpColor: 0x284e7c, roadNodeId: 'chy_nh75_w' },
];

// Key verified institutional & landmark buildings (synced with validator!)
export const CHIYANKI_CIVIC_BOXES = [
  { id: 'chy_hpcl_canopy', x: 356, z: 260, w: 22, d: 14, h: 6.2 },
  { id: 'chy_panchayat_bhawan', x: 344, z: 338, w: 14, d: 9.6, h: 7.4 },
  { id: 'chy_kvk_palamu', x: 426, z: 295, w: 18, d: 11, h: 7.0 },
  { id: 'chy_bed_college', x: 224, z: 356, w: 16, d: 12, h: 7.8 },
  { id: 'chy_primary_school', x: 268, z: 352, w: 15, d: 8.6, h: 5.6 },
  { id: 'chy_shiva_temple', x: 410, z: 357, w: 9.6, d: 9.6, h: 10.5 },
  { id: 'chy_park_gazebo', x: 344, z: 382, w: 6.4, d: 6.4, h: 4.0 },
];

// Exact road network synchronized with RoadGraph.ts additions
export const CHIYANKI_ROADS: ChiyankiRoadDef[] = [
  // NH-75 / Ranchi Road corridor linking Latehar -> Chiyanki -> NH-39/Ranchi pin
  { id: 'nh75_in_w', name: 'NH-75 Approach from Latehar', fromNodeId: 'latehar_center', toNodeId: 'chy_nh75_w', ax: 295, az: 195, bx: 256, bz: 278, width: 8.4, kind: 'highway', hasPowerLines: true },
  { id: 'nh75_chy_1', name: 'NH-75 Ranchi Road (Chiyanki West)', fromNodeId: 'chy_nh75_w', toNodeId: 'chy_chowk', ax: 256, az: 278, bx: 302, bz: 278, width: 8.6, kind: 'highway', hasPowerLines: true },
  { id: 'nh75_chy_2', name: 'NH-75 Ranchi Road (HPCL Front)', fromNodeId: 'chy_chowk', toNodeId: 'chy_hpcl_jct', ax: 302, az: 278, bx: 356, bz: 278, width: 8.6, kind: 'highway', hasPowerLines: true },
  { id: 'nh75_chy_3', name: 'NH-75 Ranchi Road (KVK Palamu)', fromNodeId: 'chy_hpcl_jct', toNodeId: 'chy_nh75_e', ax: 356, az: 278, bx: 416, bz: 278, width: 8.4, kind: 'highway', hasPowerLines: true },
  { id: 'nh75_out_e', name: 'NH-75 to Ranchi Corridor', fromNodeId: 'chy_nh75_e', toNodeId: 'ranchi_pin', ax: 416, az: 278, bx: 445, bz: 215, width: 8.4, kind: 'highway', hasPowerLines: true },

  // Daltonganj No. 2 Town Link Road (from Palamu Fort junction -> Chiyanki)
  { id: 'dto_link_1', name: 'Daltonganj No. 2 Town Link Road', fromNodeId: 'fort_courtyard', toNodeId: 'chy_link_w', ax: 150, az: 310, bx: 216, bz: 316, width: 6.4, kind: 'arterial', hasPowerLines: true },
  { id: 'dto_link_2', name: 'Chiyanki West Link Road', fromNodeId: 'chy_link_w', toNodeId: 'chy_bed_jct', ax: 216, az: 316, bx: 256, bz: 316, width: 6.2, kind: 'arterial', hasPowerLines: true },

  // Road toward Pandit Jag Narayan Tripathi B.Ed College, Bahimagara
  { id: 'bed_rd_n', name: 'Chiyanki West Spine', fromNodeId: 'chy_nh75_w', toNodeId: 'chy_bed_jct', ax: 256, az: 278, bx: 256, bz: 316, width: 5.8, kind: 'arterial', hasPowerLines: true },
  { id: 'bed_rd_s', name: 'Bahimagara B.Ed College Road', fromNodeId: 'chy_bed_jct', toNodeId: 'chy_bahimagara', ax: 256, az: 316, bx: 244, bz: 356, width: 5.6, kind: 'arterial', hasPowerLines: true },

  // Ganke Road / Satyari Tola village roads
  { id: 'ganke_1', name: 'Satyari Tola Road', fromNodeId: 'chy_chowk', toNodeId: 'chy_satyari', ax: 302, az: 278, bx: 302, bz: 316, width: 5.8, kind: 'village', hasPowerLines: true },
  { id: 'ganke_2', name: 'Ganke Road', fromNodeId: 'chy_satyari', toNodeId: 'chy_ganke', ax: 302, az: 316, bx: 302, bz: 356, width: 5.6, kind: 'village', hasPowerLines: true },
  { id: 'ganke_cross', name: 'Chiyanki Village Cross Lane', fromNodeId: 'chy_bed_jct', toNodeId: 'chy_satyari', ax: 256, az: 316, bx: 302, bz: 316, width: 5.2, kind: 'village', hasPowerLines: true },
  { id: 'ganke_east', name: 'Panchayat Approach Road', fromNodeId: 'chy_satyari', toNodeId: 'chy_panchayat_jct', ax: 302, az: 316, bx: 344, bz: 316, width: 5.2, kind: 'village', hasPowerLines: true },

  // Park Access Road (kept separate from internal paver walking paths!)
  { id: 'park_access_n', name: 'Chiyanki Park Access Road', fromNodeId: 'chy_ganke', toNodeId: 'chy_park_gate', ax: 302, az: 356, bx: 302, bz: 386, width: 5.4, kind: 'park', hasPowerLines: true },
  { id: 'park_access_s', name: 'Chiyanki Park South Loop', fromNodeId: 'chy_park_gate', toNodeId: 'chy_park_s', ax: 302, az: 386, bx: 342, bz: 400, width: 5.0, kind: 'park', hasPowerLines: false },

  // Curved Hill Approach Road climbing Chiyanki Pahad smoothly to Shiva Temple summit
  { id: 'hill_rd_1', name: 'Chiyanki Pahad Base Road', fromNodeId: 'chy_panchayat_jct', toNodeId: 'chy_hill_base', ax: 344, az: 316, bx: 374, bz: 314, width: 5.2, kind: 'hill', hasPowerLines: false },
  { id: 'hill_rd_2', name: 'Chiyanki Pahad Ascent N', fromNodeId: 'chy_hill_base', toNodeId: 'chy_hill_mid', ax: 374, az: 314, bx: 416, bz: 320, width: 4.8, kind: 'hill', hasPowerLines: false },
  { id: 'hill_rd_3', name: 'Chiyanki Pahad Summit Turn', fromNodeId: 'chy_hill_mid', toNodeId: 'chy_hill_e', ax: 416, az: 320, bx: 426, bz: 344, width: 4.8, kind: 'hill', hasPowerLines: false },
  { id: 'hill_rd_4', name: 'Shiva Temple Summit Road', fromNodeId: 'chy_hill_e', toNodeId: 'chy_hill_top', ax: 426, az: 344, bx: 408, bz: 358, width: 5.0, kind: 'hill', hasPowerLines: false },
];
