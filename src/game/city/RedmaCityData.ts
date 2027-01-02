/**
 * Complete data-driven definition for Update 02: Redma City Development
 * Three separate zones off Redma Chowk & the SH-10 / NH-75 East corridor:
 *  - Zone A: Redma North (40 unique houses: RED-N-001..040)
 *  - Zone B: Redma South (40 unique houses: RED-S-001..040)
 *  - Zone C: Redma Town No. Two (40 unique houses: RED-T-001..040)
 *
 * NOTE: Geographic corridor orientation follows OpenStreetMap / district reference context;
 * individual house plots, owner names, and commercial shop brands are procedural fictional entries.
 * Verified civic/famous landmarks (V-Mart Redma Chowk, Kali Mandir Redma, Shri Ram Janki Mandir,
 * G.L.A. College Medininagar) are explicitly modeled in RedmaCityBuilder.ts.
 */

export type RedmaZoneId = 'redma_north' | 'redma_south' | 'redma_town_two';

export interface RedmaZoneDef {
  id: RedmaZoneId;
  name: string;
  hindiName: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  entryNodeId: string;
  center: { x: number; z: number };
  signPos: { x: number; z: number; rotY: number };
  houseCount: number;
}

export interface RedmaHouseDef {
  id: string;
  houseNumber: string;
  zoneId: RedmaZoneId;
  ownerHindi: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY: number;
  wallColor: number;
  roofColor: number;
  roofType: 'flat_parapet' | 'pitched_tile' | 'stepped_terrace' | 'veranda_slab';
  hasBoundaryWall: boolean;
  roadNodeId: string;
}

export interface RedmaRoadDef {
  id: string;
  name: string;
  fromNodeId: string;
  toNodeId: string;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
  kind: 'arterial' | 'residential' | 'market' | 'lane';
  hasPowerLines: boolean;
}

export const REDMA_ZONES: RedmaZoneDef[] = [
  {
    id: 'redma_north',
    name: 'Redma North',
    hindiName: 'रेड़मा उत्तर',
    bounds: { minX: 234, maxX: 286, minZ: -108, maxZ: -24 },
    entryNodeId: 'red_n_e1',
    center: { x: 258, z: -64 },
    signPos: { x: 258, z: -26, rotY: Math.PI },
    houseCount: 40,
  },
  {
    id: 'redma_south',
    name: 'Redma South',
    hindiName: 'रेड़मा दक्षिण',
    bounds: { minX: 204, maxX: 284, minZ: 24, maxZ: 136 },
    entryNodeId: 'red_s_e1',
    center: { x: 244, z: 78 },
    signPos: { x: 244, z: 26, rotY: 0 },
    houseCount: 40,
  },
  {
    id: 'redma_town_two',
    name: 'Redma Town No. Two',
    hindiName: 'रेड़मा टाउन नंबर टू',
    bounds: { minX: 204, maxX: 284, minZ: -216, maxZ: -124 },
    entryNodeId: 'red_t_e1',
    center: { x: 244, z: -170 },
    signPos: { x: 210, z: -130, rotY: -Math.PI / 2 },
    houseCount: 40,
  },
];

// 120 Distinct Realistic Hindi Fictional Owner Names (40 per zone, zero duplicates)
const NAMES_NORTH: string[] = [
  'राजेश कुमार', 'सुनीता देवी', 'मुकेश यादव', 'अनिता सिंह', 'विनोद प्रसाद',
  'कविता कुमारी', 'संतोष महतो', 'मीना शर्मा', 'अजय वर्मा', 'रेखा देवी',
  'मनोज गुप्ता', 'गीता देवी', 'दिनेश पांडेय', 'सरिता सिंह', 'रमेश ठाकुर',
  'पूजा वर्मा', 'सुरेश रजक', 'सीमा कुमारी', 'पंकज तिवारी', 'नीलम देवी',
  'अशोक मेहता', 'किरण सिन्हा', 'विजय पासवान', 'ममता देवी', 'संजय चौधरी',
  'अर्चना कुमारी', 'दीपक साव', 'लक्ष्मी देवी', 'राजीव रंजन', 'प्रियंका सिंह',
  'उमेश कुमार', 'शोभा देवी', 'विकास मिश्र', 'रानी कुमारी', 'प्रमोद राम',
  'आशा देवी', 'राकेश कुमार', 'संगीता शर्मा', 'नवीन सिन्हा', 'निशा कुमारी',
];

const NAMES_SOUTH: string[] = [
  'पूजा कुमारी', 'अमित कुमार', 'रीना देवी', 'सुनील यादव', 'माया सिन्हा',
  'रविंद्र प्रसाद', 'शांति देवी', 'रोहित वर्मा', 'बबीता कुमारी', 'आलोक तिवारी',
  'सुमन देवी', 'प्रदीप महतो', 'अंजली सिंह', 'अरविंद गुप्ता', 'उषा देवी',
  'राहुल शर्मा', 'प्रीति कुमारी', 'जितेंद्र पासवान', 'कंचन देवी', 'मुन्ना साव',
  'साधना देवी', 'नितेश कुमार', 'चंद्रा देवी', 'अभिषेक पांडेय', 'रूपा कुमारी',
  'नरेश ठाकुर', 'कमला देवी', 'श्याम चौधरी', 'स्मिता सिंह', 'धर्मेंद्र राम',
  'पिंकी कुमारी', 'सौरभ मिश्र', 'भारती देवी', 'कृष्णा यादव', 'मोनी कुमारी',
  'गोविंद प्रसाद', 'रीता देवी', 'विवेक रंजन', 'सोनी कुमारी', 'अनिल मेहता',
];

const NAMES_TOWN2: string[] = [
  'सत्येंद्र सिंह', 'इंदु देवी', 'मनीष कुमार', 'ज्योति कुमारी', 'हरीश महतो',
  'प्रमिला देवी', 'चंदन वर्मा', 'अलका सिन्हा', 'शंभू प्रसाद', 'कुसुम देवी',
  'गौरव तिवारी', 'मीरा कुमारी', 'अमरेंद्र यादव', 'विभा देवी', 'योगेश शर्मा',
  'रश्मि कुमारी', 'कपिल गुप्ता', 'तारा देवी', 'बलराम पासवान', 'सुधा कुमारी',
  'महेश साव', 'ललिता देवी', 'आशीष पांडेय', 'श्वेता सिंह', 'ओमप्रकाश ठाकुर',
  'दिव्या कुमारी', 'देवेंद्र चौधरी', 'रेणु देवी', 'शिवम मिश्रा', 'अंकिता कुमारी',
  'मोहन राम', 'पुष्पा देवी', 'कुंदन कुमार', 'पूनम शर्मा', 'नित्यानंद मेहता',
  'मधु कुमारी', 'रंजन सिन्हा', 'सविता देवी', 'हेमंत कुमार', 'आरती कुमारी',
];

const WALL_PALETTE = [
  0xefe6d5, 0xe8d5b7, 0xd9a86c, 0xf2e4cf, 0xcfd8dc,
  0xd7c3b2, 0xe6ccb2, 0xdde5d6, 0xecd9c6, 0xd3dce6,
];
const ROOF_PALETTE = [0x8c3b2b, 0x6b7280, 0x9a4a35, 0x475569, 0x7c3f2c, 0x5c5c58];
const ROOF_TYPES: RedmaHouseDef['roofType'][] = [
  'flat_parapet',
  'pitched_tile',
  'stepped_terrace',
  'veranda_slab',
];

// Build 40 unique well-spaced residential houses for a zone along 4 EW internal streets
function buildZoneHouses(
  zoneId: RedmaZoneId,
  prefix: string,
  names: string[],
  startX: number,
  colStep: number,
  cols: number,
  rowZs: number[],
  roadNodeIds: string[],
  houseW: number,
  houseD: number,
  seedOffset: number
): RedmaHouseDef[] {
  const houses: RedmaHouseDef[] = [];
  let idx = 0;
  for (let r = 0; r < rowZs.length && idx < 40; r++) {
    const rz = rowZs[r];
    const facingSouth = r % 2 === 0;
    for (let c = 0; c < cols && idx < 40; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + seedOffset) * 17;
      const wVar = ((s % 5) - 2) * 0.16;
      const dVar = (((s >> 2) % 5) - 2) * 0.14;
      const hFloors = s % 7 === 0 ? 7.8 : s % 3 === 0 ? 6.4 : 4.2 + ((s % 4) * 0.3);
      houses.push({
        id: `${prefix.toLowerCase()}_${num}`,
        houseNumber: `${prefix}-${num}`,
        zoneId,
        ownerHindi: names[idx],
        x: Number((startX + c * colStep).toFixed(2)),
        z: rz,
        w: Number((houseW + wVar).toFixed(2)),
        d: Number((houseD + dVar).toFixed(2)),
        h: Number(hFloors.toFixed(2)),
        rotY: facingSouth ? 0 : Math.PI,
        wallColor: WALL_PALETTE[(s + r) % WALL_PALETTE.length],
        roofColor: ROOF_PALETTE[(s + c) % ROOF_PALETTE.length],
        roofType: ROOF_TYPES[(idx + seedOffset) % ROOF_TYPES.length],
        hasBoundaryWall: idx % 4 !== 1,
        roadNodeId: roadNodeIds[r % roadNodeIds.length],
      });
      idx++;
    }
  }
  return houses;
}

// Zone A: Redma North (x: 238..280, z: -102..-30) — 5 rows x 8 cols = 40 homes
// Lanes at z = -30, -56, -80, -104 (paired residential rows face each lane cleanly!)
const REDMA_NORTH_HOUSES: RedmaHouseDef[] = buildZoneHouses(
  'redma_north',
  'RED-N',
  NAMES_NORTH,
  241.5,
  5.3,
  8,
  [-38, -48, -64, -72, -88], // 5 rows × 8 cols = 40 unique compact Indian mohalla plots
  ['red_n_l1', 'red_n_l2', 'red_n_l2', 'red_n_l3', 'red_n_l3'],
  4.1,
  4.2,
  1
);

// Zone B: Redma South (x: 210..274, z: 32..126) — 5 rows x 8 cols = 40 homes
// Lanes at z = 30, 58, 86, 114
const REDMA_SOUTH_HOUSES: RedmaHouseDef[] = buildZoneHouses(
  'redma_south',
  'RED-S',
  NAMES_SOUTH,
  214,
  8.4,
  8,
  [40, 49, 68, 77, 96],
  ['red_s_l1', 'red_s_l2', 'red_s_l2', 'red_s_l3', 'red_s_l3'],
  6.0,
  5.0,
  11
);

// Zone C: Redma Town No. Two (x: 210..274, z: -208..-132) — 5 rows x 8 cols = 40 homes
// Lanes at z = -132, -160, -188, -212
const REDMA_TOWN2_HOUSES: RedmaHouseDef[] = buildZoneHouses(
  'redma_town_two',
  'RED-T',
  NAMES_TOWN2,
  214,
  8.4,
  8,
  [-142, -151, -170, -179, -198],
  ['red_t_l1', 'red_t_l2', 'red_t_l2', 'red_t_l3', 'red_t_l3'],
  6.0,
  5.0,
  23
);

export const REDMA_HOUSES: RedmaHouseDef[] = [
  ...REDMA_NORTH_HOUSES,
  ...REDMA_SOUTH_HOUSES,
  ...REDMA_TOWN2_HOUSES,
];

// Connected Redma Street Network (exact coordinates matching RoadGraph.ts additions)
export const REDMA_ROADS: RedmaRoadDef[] = [
  // Redma North internal residential spine & lanes (all clear of house AABBs)
  { id: 'red_n_spine', name: 'Redma North Main Road', fromNodeId: 'red_n_e1', toNodeId: 'red_n_l3', ax: 235, az: -30, bx: 235, bz: -96, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'red_n_lane1', name: 'Redma North Gali 1', fromNodeId: 'red_n_e1', toNodeId: 'red_n_l1', ax: 235, az: -30, bx: 284, bz: -30, width: 4.8, kind: 'residential', hasPowerLines: true },
  { id: 'red_n_lane2', name: 'Redma North Gali 2', fromNodeId: 'red_n_l2_w', toNodeId: 'red_n_l2', ax: 235, az: -56, bx: 284, bz: -56, width: 4.4, kind: 'lane', hasPowerLines: true },
  { id: 'red_n_lane3', name: 'Redma North Gali 3', fromNodeId: 'red_n_l3_w', toNodeId: 'red_n_l3', ax: 235, az: -80, bx: 284, bz: -80, width: 4.4, kind: 'lane', hasPowerLines: true },
  { id: 'red_n_lane4', name: 'Redma North Ring', fromNodeId: 'red_n_top_w', toNodeId: 'red_n_top_e', ax: 235, az: -96, bx: 284, bz: -96, width: 4.4, kind: 'lane', hasPowerLines: true },

  // Redma South internal residential spine, lanes & G.L.A. College approach
  { id: 'red_s_spine', name: 'Redma South Main Road', fromNodeId: 'hw_palamu_exit', toNodeId: 'red_s_gla', ax: 204, az: 0, bx: 204, bz: 128, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'red_s_lane1', name: 'Redma South Road 1', fromNodeId: 'red_s_e1', toNodeId: 'red_s_l1', ax: 204, az: 30, bx: 282, bz: 30, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'red_s_lane2', name: 'Redma South Road 2', fromNodeId: 'red_s_l2_w', toNodeId: 'red_s_l2', ax: 204, az: 58, bx: 282, bz: 58, width: 4.8, kind: 'residential', hasPowerLines: true },
  { id: 'red_s_lane3', name: 'Redma South Road 3', fromNodeId: 'red_s_l3_w', toNodeId: 'red_s_l3', ax: 204, az: 86, bx: 282, bz: 86, width: 4.8, kind: 'residential', hasPowerLines: true },
  { id: 'red_s_gla_rd', name: 'G.L.A. College Road', fromNodeId: 'red_s_gla', toNodeId: 'red_s_gla_e', ax: 204, az: 128, bx: 282, bz: 128, width: 6.0, kind: 'market', hasPowerLines: true },

  // Redma Town No. Two internal residential grid
  { id: 'red_t_spine', name: 'Town No. Two Main Road', fromNodeId: 'red_t_e1', toNodeId: 'red_t_top_w', ax: 204, az: -132, bx: 204, bz: -208, width: 5.6, kind: 'residential', hasPowerLines: true },
  { id: 'red_t_lane1', name: 'Town No. Two Lane 1', fromNodeId: 'red_t_e1', toNodeId: 'red_t_l1', ax: 204, az: -132, bx: 282, bz: -132, width: 4.8, kind: 'residential', hasPowerLines: true },
  { id: 'red_t_lane2', name: 'Town No. Two Lane 2', fromNodeId: 'red_t_l2_w', toNodeId: 'red_t_l2', ax: 204, az: -160, bx: 282, bz: -160, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'red_t_lane3', name: 'Town No. Two Lane 3', fromNodeId: 'red_t_l3_w', toNodeId: 'red_t_l3', ax: 204, az: -188, bx: 282, bz: -188, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'red_t_lane4', name: 'Town No. Two North Ring', fromNodeId: 'red_t_top_w', toNodeId: 'red_t_top_e', ax: 204, az: -208, bx: 282, bz: -208, width: 4.6, kind: 'lane', hasPowerLines: true },
];
