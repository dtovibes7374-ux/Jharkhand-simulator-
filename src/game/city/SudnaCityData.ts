/**
 * Complete data-driven definition for Update 03: Complete Sudna Development
 * Medininagar, Palamu, Jharkhand (north of Redma Town No. Two & Koyelpur Gram, extending to Baralota)
 *
 * Separate bounded localities (ZERO merged zones):
 *  - Zone A: Sudna East (`सुदना पूर्व / SUDNA EAST`) — 40 unique houses (`SDE-001..040`)
 *  - Zone B: Sudna West (`सुदना पश्चिम / SUDNA WEST`) — 40 unique houses (`SDW-001..040`)
 *  - Zone C: Shantipuri (`शांतिपुरी / SHANTIPURI`) — 40 unique houses (`SP-001..040`)
 *  - Sudna Main Market (`सुदना मार्केट / SUDNA MARKET`) — 12 unique fictional-brand shops (`SDM-001..012`)
 *  - Aghori Ashram Road (`अघोरी आश्रम रोड / AGHORI ASHRAM ROAD`) — connecting arterial corridor
 *  - Baralota (`बारालोटा / BARALOTA`) — NE highway gateway & corridor link
 *
 * NOTE: Geographic locality order (North Redma -> Sudna / Shantipuri -> Baralota NE) follows
 * district reference context; individual plot coordinates, Hindi owner names, and shop brands
 * are procedural fictional entries, not surveyed cadastral or business listings.
 */

export type SudnaZoneId = 'sudna_east' | 'sudna_west' | 'shantipuri';

export interface SudnaZoneDef {
  id: SudnaZoneId;
  name: string;
  hindiName: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  entryNodeId: string;
  center: { x: number; z: number };
  signPos: { x: number; z: number; rotY: number };
  houseCount: number;
  padColor: number;
}

export interface SudnaHouseDef {
  id: string;
  houseNumber: string;
  zoneId: SudnaZoneId;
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
  roofType: 'flat_parapet' | 'pitched_tile' | 'stepped_terrace' | 'veranda_slab' | 'modern_duplex';
  hasBoundaryWall: boolean;
  hasGate: boolean;
  hasBalcony: boolean;
  roadNodeId: string;
}

export interface SudnaShopDef {
  id: string;
  category:
    | 'grocery'
    | 'medical'
    | 'vegetable'
    | 'clothing'
    | 'restaurant'
    | 'tea'
    | 'mobile'
    | 'electronics'
    | 'barber'
    | 'hardware'
    | 'bakery'
    | 'supermarket';
  nameHindi: string;
  nameEnglish: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  facing: 'S' | 'N';
  wallColor: number;
  signBg: string;
  signFg: string;
  tarpColor: number;
  roadNodeId: string;
}

export interface SudnaRoadDef {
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

export const SUDNA_ZONES: SudnaZoneDef[] = [
  {
    id: 'sudna_east',
    name: 'Sudna East',
    hindiName: 'सुदना पूर्व',
    bounds: { minX: 224, maxX: 306, minZ: -438, maxZ: -266 },
    entryNodeId: 'sde_entry_s',
    center: { x: 265, z: -352 },
    signPos: { x: 236, z: -268, rotY: 0 },
    houseCount: 40,
    padColor: 0x62704a,
  },
  {
    id: 'sudna_west',
    name: 'Sudna West',
    hindiName: 'सुदना पश्चिम',
    bounds: { minX: -62, maxX: 64, minZ: -446, maxZ: -388 },
    entryNodeId: 'sdw_entry_c',
    center: { x: 0, z: -417 },
    signPos: { x: -4, z: -387.5, rotY: Math.PI },
    houseCount: 40,
    padColor: 0x5c6d48,
  },
  {
    id: 'shantipuri',
    name: 'Shantipuri',
    hindiName: 'शांतिपुरी',
    bounds: { minX: -162, maxX: -80, minZ: -436, maxZ: -328 },
    entryNodeId: 'sp_entry_e',
    center: { x: -121, z: -382 },
    signPos: { x: -80, z: -359, rotY: -Math.PI / 2 },
    houseCount: 40,
    padColor: 0x646f4e,
  },
];

// 120 Distinct Realistic Hindi Fictional Owner Names (40 per zone, zero duplicates)
const NAMES_SUDNA_EAST: string[] = [
  'अमरनाथ सिंह', 'रंजना देवी', 'विपिन कुमार', 'अनिशा कुमारी', 'सुधीर प्रसाद',
  'प्रतिभा देवी', 'बृजेश यादव', 'किरण वर्मा', 'नितिन मेहता', 'रीना सिन्हा',
  'राजकिशोर साव', 'कल्पना देवी', 'विशाल तिवारी', 'सुमन कुमारी', 'संजीव पांडेय',
  'मीरा शर्मा', 'राघवेंद्र ठाकुर', 'सपना देवी', 'उपेन्द्र महतो', 'रूबी कुमारी',
  'अविनाश चौधरी', 'गायत्री देवी', 'मनमोहन गुप्ता', 'सोनाली सिंह', 'जितेश पासवान',
  'लक्ष्मी कुमारी', 'आनंद मिश्र', 'कविता साव', 'कमलेश राम', 'अनुराधा देवी',
  'तपन सिन्हा', 'पूजा मेहता', 'रविशंकर वर्मा', 'अंशु कुमारी', 'बिनोद यादव',
  'ममता शर्मा', 'सुशील प्रसाद', 'पिंकी देवी', 'निखिल तिवारी', 'श्वेता कुमारी',
];

const NAMES_SUDNA_WEST: string[] = [
  'रत्नेश कुमार', 'नीतू देवी', 'सुरेंद्र सिंह', 'दीपा कुमारी', 'हरेंद्र महतो',
  'सुलोचना देवी', 'अखिलेश पांडेय', 'सीमा वर्मा', 'प्रशांत गुप्ता', 'अनीता साव',
  'दिलीप ठाकुर', 'माधुरी देवी', 'रोशन चौधरी', 'आरती सिंह', 'प्रवीण तिवारी',
  'सविता शर्मा', 'मोहनलाल साव', 'निशा मेहता', 'धीरेंद्र यादव', 'गुड़िया कुमारी',
  'संकेत सिन्हा', 'रेनू देवी', 'रविकांत प्रसाद', 'प्रिया कुमारी', 'उदय पासवान',
  'कोमल देवी', 'विक्की मिश्र', 'शोभा वर्मा', 'जगदीश राम', 'रेखा कुमारी',
  'अनूप मेहता', 'गीतांजलि देवी', 'कन्हैया गुप्ता', 'सुनीता ठाकुर', 'मनीष चौधरी',
  'राधा कुमारी', 'तरुण सिंह', 'वंदना देवी', 'गोपाल शर्मा', 'रश्मि सिन्हा',
];

const NAMES_SHANTIPURI: string[] = [
  'देवकी प्रसाद', 'सरस्वती देवी', 'राजीव कुमार', 'अंजली कुमारी', 'संतोष सिन्हा',
  'पुष्पा वर्मा', 'अरुण तिवारी', 'माया मेहता', 'शैलेंद्र सिंह', 'काजल कुमारी',
  'ब्रजमोहन साव', 'उषा पांडेय', 'रामप्रवेश यादव', 'तनुजा देवी', 'सुभाष गुप्ता',
  'नीलम शर्मा', 'चंदेश्वर महतो', 'मोनिका कुमारी', 'आशुतोष मिश्र', 'सुषमा देवी',
  'अजय ठाकुर', 'ललिता सिन्हा', 'विजय चौधरी', 'रिया कुमारी', 'कपिलदेव राम',
  'संगीता साव', 'नंदकिशोर पासवान', 'भावना देवी', 'पवन मेहता', 'एकता कुमारी',
  'रामेश्वर वर्मा', 'दीप्ति सिंह', 'लक्ष्मण प्रसाद', 'अल्पना देवी', 'सचिन तिवारी',
  'नूतन कुमारी', 'अभिमन्यु यादव', 'रूपा शर्मा', 'कुणाल गुप्ता', 'ज्योति सिन्हा',
];

// Realistic Indian colony plaster + accent trim palettes (inspired by attached reference photos)
const WALL_PALETTE = [
  0xede5d3, // warm cream
  0xf0eadf, // off-white lime plaster
  0xe9d4a6, // pale mustard yellow
  0xdbe3e8, // soft powder blue-grey
  0xe4d5c4, // sandstone beige
  0xddd6ce, // cool cement stucco
  0xe6c8b6, // muted peach plaster
  0xd9e0d3, // light sage cream
];

const TRIM_PALETTE = [
  0x2b6cb0, // Indian colony blue band
  0x8b2e2e, // maroon parapet accent
  0xd97706, // warm ochre/amber edge
  0x475569, // slate grey concrete band
  0x9a4a35, // terracotta trim
  0x1e3a5f, // deep navy trim
];

const ROOF_PALETTE = [0x8c3f2e, 0x6b7280, 0x9b4d36, 0x4b5563, 0x7a412d, 0x5d5e59];

const ROOF_TYPES: SudnaHouseDef['roofType'][] = [
  'flat_parapet',
  'modern_duplex',
  'pitched_tile',
  'stepped_terrace',
  'veranda_slab',
];

function buildZoneHouses(
  zoneId: SudnaZoneId,
  prefix: string,
  names: string[],
  startX: number,
  colStep: number,
  cols: number,
  rowZs: number[],
  rowFacings: boolean[],
  roadNodeIds: string[],
  houseW: number,
  houseD: number,
  seedOffset: number
): SudnaHouseDef[] {
  const houses: SudnaHouseDef[] = [];
  let idx = 0;
  for (let r = 0; r < rowZs.length && idx < 40; r++) {
    const rz = rowZs[r];
    const facingSouth = rowFacings[r];
    for (let c = 0; c < cols && idx < 40; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + seedOffset) * 19;
      const wVar = ((s % 5) - 2) * 0.14;
      const dVar = (((s >> 2) % 5) - 2) * 0.12;
      const hFloors =
        s % 6 === 0 ? 7.6 : s % 3 === 0 ? 6.5 : 4.1 + (s % 4) * 0.35;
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
        trimColor: TRIM_PALETTE[(s + c) % TRIM_PALETTE.length],
        roofColor: ROOF_PALETTE[(s + c + r) % ROOF_PALETTE.length],
        roofType: ROOF_TYPES[(idx + seedOffset) % ROOF_TYPES.length],
        hasBoundaryWall: idx % 5 !== 2,
        hasGate: idx % 5 !== 2,
        hasBalcony: hFloors >= 6.0 || idx % 2 === 0,
        roadNodeId: roadNodeIds[r % roadNodeIds.length],
      });
      idx++;
    }
  }
  return houses;
}

// Zone A: Sudna East (x: 224..306, z: -438..-266) — 5 rows x 8 cols = 40 unique homes
// East/West spines at x=228, x=302; E-W lanes at z=-270, -304, -338, -390, -434
// Central park sits cleanly at z=-380..-362; 2 apartment blocks & 2 shops at z=-412..-424
const SUDNA_EAST_HOUSES: SudnaHouseDef[] = buildZoneHouses(
  'sudna_east',
  'SDE',
  NAMES_SUDNA_EAST,
  238,
  7.8,
  8,
  [-282, -292, -316, -326, -352],
  [true, false, true, false, true],
  ['sde_l1_w', 'sde_l2_w', 'sde_l2_w', 'sde_l3_w', 'sde_l3_w'],
  5.4,
  4.6,
  3
);

// Zone B: Sudna West (x: -62..64, z: -446..-388) — 4 rows x 10 cols = 40 unique homes
// Spines at x=-60, x=60; Aghori Ashram Rd at z=-390; Colony lane at z=-418; North ring at z=-444
const SUDNA_WEST_HOUSES: SudnaHouseDef[] = buildZoneHouses(
  'sudna_west',
  'SDW',
  NAMES_SUDNA_WEST,
  -49,
  9.8,
  10,
  [-399.5, -408.5, -426.5, -435.5],
  [true, false, true, false],
  ['sdw_entry_c', 'sdw_l2_c', 'sdw_l2_c', 'sdw_n_c'],
  6.0,
  4.5,
  17
);

// Zone C: Shantipuri (x: -162..-80, z: -436..-328) — 5 rows x 8 cols = 40 unique homes
// Spines at x=-160, x=-82; Lanes at z=-330, -359, -390 (Aghori Ashram Rd), -412, -432
const SHANTIPURI_HOUSES: SudnaHouseDef[] = buildZoneHouses(
  'shantipuri',
  'SP',
  NAMES_SHANTIPURI,
  -150.5,
  8.4,
  8,
  [-340, -349, -369, -378, -401],
  [true, false, true, false, true],
  ['sp_entry_e', 'sp_l2_e', 'sp_l2_e', 'sp_l3_e', 'sp_l4_e'],
  5.5,
  4.5,
  29
);

export const SUDNA_HOUSES: SudnaHouseDef[] = [
  ...SUDNA_EAST_HOUSES,
  ...SUDNA_WEST_HOUSES,
  ...SHANTIPURI_HOUSES,
];

// 12 Unique Fictional-Brand Shops in Sudna Main Market (x: 84..202, z: -426..-396)
// South row (facing South toward Aghori Ashram Rd z=-390) + North row (facing South across Market Lane z=-413)
export const SUDNA_SHOPS: SudnaShopDef[] = [
  { id: 'SDM-001', category: 'grocery', nameHindi: 'सुदना किराना स्टोर', nameEnglish: 'SUDNA KIRANA STORE', x: 92, z: -401.5, w: 11.2, d: 7.2, h: 5.8, facing: 'S', wallColor: 0xe6dcc8, signBg: '#14532d', signFg: '#fef3c7', tarpColor: 0x1e5c8a, roadNodeId: 'sdm_w' },
  { id: 'SDM-002', category: 'medical', nameHindi: 'राहत मेडिकल हॉल', nameEnglish: 'RAHAT MEDICAL HALL', x: 112, z: -401.5, w: 11.2, d: 7.2, h: 6.2, facing: 'S', wallColor: 0xe9eef0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2f6d52, roadNodeId: 'sdm_w' },
  { id: 'SDM-003', category: 'vegetable', nameHindi: 'ताज़ा सब्जी भंडार', nameEnglish: 'TAZA SABJI BHANDAR', x: 132, z: -401.5, w: 11.2, d: 7.2, h: 5.2, facing: 'S', wallColor: 0xdfd3b9, signBg: '#365314', signFg: '#fef08a', tarpColor: 0x7e4d2d, roadNodeId: 'sdm_c' },
  { id: 'SDM-004', category: 'clothing', nameHindi: 'नवयुग वस्त्रालय', nameEnglish: 'NAVYUG VASTRALAYA', x: 152, z: -401.5, w: 11.2, d: 7.2, h: 6.6, facing: 'S', wallColor: 0xecd8cf, signBg: '#7f1d1d', signFg: '#fff7ed', tarpColor: 0x922f2f, roadNodeId: 'sdm_c' },
  { id: 'SDM-005', category: 'restaurant', nameHindi: 'कोयल फैमिली रेस्टोरेंट', nameEnglish: 'KOEL FAMILY RESTAURANT', x: 172, z: -401.5, w: 11.4, d: 7.2, h: 6.8, facing: 'S', wallColor: 0xe8cfb0, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x9a4d22, roadNodeId: 'sdm_e' },
  { id: 'SDM-006', category: 'tea', nameHindi: 'अमृत चाय व नाश्ता', nameEnglish: 'AMRIT CHAI & SNACKS', x: 192, z: -401.5, w: 10.6, d: 7.2, h: 5.0, facing: 'S', wallColor: 0xeadfb8, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0xb06d24, roadNodeId: 'sdm_e' },

  { id: 'SDM-007', category: 'mobile', nameHindi: 'स्टार मोबाइल जोन', nameEnglish: 'STAR MOBILE ZONE', x: 92, z: -423.5, w: 11.2, d: 7.0, h: 5.8, facing: 'S', wallColor: 0xd8dfe8, signBg: '#1e3a8a', signFg: '#f8fafc', tarpColor: 0x2d4e86, roadNodeId: 'sdm_lane_w' },
  { id: 'SDM-008', category: 'electronics', nameHindi: 'प्रकाश इलेक्ट्रॉनिक्स', nameEnglish: 'PRAKASH ELECTRONICS', x: 112, z: -423.5, w: 11.2, d: 7.0, h: 6.4, facing: 'S', wallColor: 0xdbe2e6, signBg: '#0f172a', signFg: '#38bdf8', tarpColor: 0x3b4e63, roadNodeId: 'sdm_lane_w' },
  { id: 'SDM-009', category: 'barber', nameHindi: 'रॉयल हेयर सैलून', nameEnglish: 'ROYAL HAIR SALON', x: 132, z: -423.5, w: 10.8, d: 7.0, h: 5.2, facing: 'S', wallColor: 0xe6e0da, signBg: '#4c1d95', signFg: '#f8fafc', tarpColor: 0x5c3776, roadNodeId: 'sdm_lane_c' },
  { id: 'SDM-010', category: 'hardware', nameHindi: 'पलामू हार्डवेयर व पेंट्स', nameEnglish: 'PALAMU HARDWARE', x: 152, z: -423.5, w: 11.4, d: 7.0, h: 6.0, facing: 'S', wallColor: 0xd9d2c5, signBg: '#374151', signFg: '#fde047', tarpColor: 0x58626e, roadNodeId: 'sdm_lane_c' },
  { id: 'SDM-011', category: 'bakery', nameHindi: 'गोल्डन बेकरी व केक', nameEnglish: 'GOLDEN BAKERY & CAKES', x: 172, z: -423.5, w: 11.2, d: 7.0, h: 5.8, facing: 'S', wallColor: 0xf0e1d0, signBg: '#9a3412', signFg: '#fff7ed', tarpColor: 0x8f4632, roadNodeId: 'sdm_lane_e' },
  { id: 'SDM-012', category: 'supermarket', nameHindi: 'सुदना मिनी मार्ट', nameEnglish: 'SUDNA MINI MART', x: 192, z: -423.5, w: 11.6, d: 7.2, h: 7.4, facing: 'S', wallColor: 0xe3e7ea, signBg: '#0c4a6e', signFg: '#fef08a', tarpColor: 0x20688a, roadNodeId: 'sdm_lane_e' },
];

// Connected Sudna, Shantipuri, Aghori Ashram Road & Baralota street network
// Exact coordinates match RoadGraph.ts additions
export const SUDNA_ROADS: SudnaRoadDef[] = [
  // Aghori Ashram Road — primary West-East connecting corridor (Shantipuri -> Sudna West -> Sudna Market -> Sudna East)
  { id: 'aghori_sp', name: 'Aghori Ashram Road (Shantipuri)', fromNodeId: 'sp_l3_w', toNodeId: 'sp_l3_e', ax: -160, az: -390, bx: -82, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'aghori_link_w', name: 'Aghori Ashram Road (West Link)', fromNodeId: 'sp_l3_e', toNodeId: 'sdw_entry_w', ax: -82, az: -390, bx: -60, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'aghori_sdw', name: 'Aghori Ashram Road (Sudna West)', fromNodeId: 'sdw_entry_w', toNodeId: 'sdw_entry_e', ax: -60, az: -390, bx: 60, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'aghori_mkt_in', name: 'Aghori Ashram Road (Market Entry)', fromNodeId: 'sdw_entry_e', toNodeId: 'sdm_w', ax: 60, az: -390, bx: 92, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'aghori_mkt', name: 'Sudna Main Market Road', fromNodeId: 'sdm_w', toNodeId: 'sdm_e', ax: 92, az: -390, bx: 192, bz: -390, width: 6.4, kind: 'market', hasPowerLines: true },
  { id: 'aghori_sde_link', name: 'Aghori Ashram Road (East Link)', fromNodeId: 'sdm_e', toNodeId: 'sde_aghori_w', ax: 192, az: -390, bx: 228, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'aghori_sde', name: 'Aghori Ashram Road (Sudna East)', fromNodeId: 'sde_aghori_w', toNodeId: 'sde_aghori_e', ax: 228, az: -390, bx: 302, bz: -390, width: 6.0, kind: 'arterial', hasPowerLines: true },

  // Sudna Main Market inner pedestrian/bike lane (behind front row, serving SDM-007..012)
  { id: 'sdm_lane_main', name: 'Sudna Market Inner Lane', fromNodeId: 'sdm_lane_w', toNodeId: 'sdm_lane_e', ax: 82, az: -413, bx: 204, bz: -413, width: 4.8, kind: 'market', hasPowerLines: true },
  { id: 'sdm_conn_w', name: 'Sudna Market West Link', fromNodeId: 'sdm_w', toNodeId: 'sdm_lane_w', ax: 82, az: -390, bx: 82, bz: -413, width: 4.6, kind: 'lane', hasPowerLines: false },
  { id: 'sdm_conn_e', name: 'Sudna Market East Link', fromNodeId: 'sdm_e', toNodeId: 'sdm_lane_e', ax: 204, az: -390, bx: 204, bz: -413, width: 4.6, kind: 'lane', hasPowerLines: false },

  // Shantipuri internal colony grid
  { id: 'sp_spine_w', name: 'Shantipuri West Road', fromNodeId: 'sp_entry_w', toNodeId: 'sp_n_w', ax: -160, az: -330, bx: -160, bz: -432, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'sp_spine_e', name: 'Shantipuri East Road', fromNodeId: 'sp_entry_e', toNodeId: 'sp_n_e', ax: -82, az: -330, bx: -82, bz: -432, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'sp_lane1', name: 'Shantipuri Gali 1', fromNodeId: 'sp_entry_w', toNodeId: 'sp_entry_e', ax: -160, az: -330, bx: -82, bz: -330, width: 4.8, kind: 'residential', hasPowerLines: true },
  { id: 'sp_lane2', name: 'Shantipuri Gali 2', fromNodeId: 'sp_l2_w', toNodeId: 'sp_l2_e', ax: -160, az: -359, bx: -82, bz: -359, width: 4.6, kind: 'lane', hasPowerLines: true },
  { id: 'sp_lane4', name: 'Shantipuri Park Lane', fromNodeId: 'sp_l4_w', toNodeId: 'sp_l4_e', ax: -160, az: -412, bx: -82, bz: -412, width: 4.6, kind: 'lane', hasPowerLines: true },
  { id: 'sp_ring_n', name: 'Shantipuri North Ring', fromNodeId: 'sp_n_w', toNodeId: 'sp_n_e', ax: -160, az: -432, bx: -82, bz: -432, width: 4.6, kind: 'lane', hasPowerLines: true },

  // Sudna West internal colony grid
  { id: 'sdw_spine_w', name: 'Sudna West Main Road', fromNodeId: 'sdw_entry_w', toNodeId: 'sdw_n_w', ax: -60, az: -390, bx: -60, bz: -444, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'sdw_spine_e', name: 'Sudna West East Spine', fromNodeId: 'sdw_entry_e', toNodeId: 'sdw_n_e', ax: 60, az: -390, bx: 60, bz: -444, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'sdw_lane2', name: 'Sudna West Colony Gali', fromNodeId: 'sdw_l2_w', toNodeId: 'sdw_l2_e', ax: -60, az: -418, bx: 60, bz: -418, width: 4.6, kind: 'lane', hasPowerLines: true },
  { id: 'sdw_ring_n', name: 'Sudna West North Ring', fromNodeId: 'sdw_n_w', toNodeId: 'sdw_n_e', ax: -60, az: -444, bx: 60, bz: -444, width: 4.8, kind: 'residential', hasPowerLines: true },

  // Sudna East internal colony grid
  { id: 'sde_spine_w', name: 'Sudna East Main Road', fromNodeId: 'sde_entry_s', toNodeId: 'sde_n_w', ax: 228, az: -270, bx: 228, bz: -434, width: 5.6, kind: 'residential', hasPowerLines: true },
  { id: 'sde_spine_e', name: 'Sudna East Ring Road', fromNodeId: 'sde_se', toNodeId: 'sde_n_e', ax: 302, az: -270, bx: 302, bz: -434, width: 5.4, kind: 'residential', hasPowerLines: true },
  { id: 'sde_lane1', name: 'Sudna East South Road', fromNodeId: 'sde_entry_s', toNodeId: 'sde_se', ax: 228, az: -270, bx: 302, bz: -270, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'sde_lane2', name: 'Sudna East Gali 1', fromNodeId: 'sde_l2_w', toNodeId: 'sde_l2_e', ax: 228, az: -304, bx: 302, bz: -304, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'sde_lane3', name: 'Sudna East Gali 2', fromNodeId: 'sde_l3_w', toNodeId: 'sde_l3_e', ax: 228, az: -338, bx: 302, bz: -338, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'sde_ring_n', name: 'Sudna East North Ring', fromNodeId: 'sde_n_w', toNodeId: 'sde_n_e', ax: 228, az: -434, bx: 302, bz: -434, width: 5.0, kind: 'residential', hasPowerLines: true },

  // Connectors from existing Redma Town No. Two, Shanti Vihar & Baralota NE Corridor
  { id: 'red_to_sde_w', name: 'Redma–Sudna East Link', fromNodeId: 'red_t_top_w', toNodeId: 'sde_entry_s', ax: 204, az: -208, bx: 228, bz: -270, width: 5.6, kind: 'arterial', hasPowerLines: true },
  { id: 'red_to_sde_e', name: 'Town No. 2–Sudna Link', fromNodeId: 'red_t_top_e', toNodeId: 'sde_se', ax: 282, az: -208, bx: 302, bz: -270, width: 5.4, kind: 'arterial', hasPowerLines: true },
  { id: 'sv_to_sp', name: 'Shanti Vihar–Shantipuri Road', fromNodeId: 'plm_col_n', toNodeId: 'sp_conn_s', ax: -60, az: -242, bx: -96, bz: -276, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'sp_south_approach', name: 'Shantipuri South Approach', fromNodeId: 'sp_conn_s', toNodeId: 'sp_entry_e', ax: -96, az: -276, bx: -82, bz: -330, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'baralota_link', name: 'Sudna–Baralota Road (SH-10)', fromNodeId: 'sde_n_e', toNodeId: 'baralota_chowk', ax: 302, az: -434, bx: 322, bz: -450, width: 6.2, kind: 'arterial', hasPowerLines: true },
  { id: 'baralota_chatra', name: 'Baralota East Link', fromNodeId: 'baralota_chowk', toNodeId: 'cht_vlg_nw1', ax: 322, az: -450, bx: 360, bz: -396, width: 5.8, kind: 'arterial', hasPowerLines: true },
];
