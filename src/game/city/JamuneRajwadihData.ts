/**
 * Complete data-driven definition for Update 07:
 * JAMUNE VILLAGE + RAJWADIH VILLAGE + Rajwadih–Chianki Ring Road Corridor.
 *
 * Placement sits on the verified flat eastern valley (x: 540..768, z: 244..414) directly east
 * of Chiyanki (x: 214..466, z: 242..406), connected via the Rajwadih–Chianki Ring Road
 * corridor to Chiyanki NH-75, Pokhraha Khurd / Baralota / GLA College, and Daltonganj.
 *
 * Note: Individual plot coordinates, Hindi owner names, and local shop names are
 * procedural representations aligned along the verified corridor layout.
 */

export type JRZoneId = 'jamune_village' | 'rajwadih_village';

export interface JRZoneDef {
  id: JRZoneId;
  name: string;
  hindiName: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  entryNodeId: string;
  center: { x: number; z: number };
  houseCount: number;
  padColor: number;
}

export interface JRHouseDef {
  id: string;
  houseNumber: string;
  zoneId: JRZoneId;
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

export interface JRShopDef {
  id: string;
  zoneId: JRZoneId;
  category:
    | 'grocery'
    | 'medical'
    | 'vegetable'
    | 'tea'
    | 'restaurant'
    | 'mobile'
    | 'agri_supply'
    | 'hardware';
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

export interface JRRoadDef {
  id: string;
  name: string;
  fromNodeId: string;
  toNodeId: string;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
  kind: 'ring' | 'arterial' | 'village' | 'lane';
  hasPowerLines: boolean;
}

export const JR_ZONES: JRZoneDef[] = [
  {
    id: 'rajwadih_village',
    name: 'Rajwadih Village',
    hindiName: 'राजवाडीह ग्राम',
    bounds: { minX: 540, maxX: 646, minZ: 244, maxZ: 414 },
    entryNodeId: 'raj_parsuram_chowk',
    center: { x: 593, z: 329 },
    houseCount: 42,
    padColor: 0x696747,
  },
  {
    id: 'jamune_village',
    name: 'Jamune Village',
    hindiName: 'जामुने ग्राम',
    bounds: { minX: 668, maxX: 768, minZ: 244, maxZ: 414 },
    entryNodeId: 'jam_chowk',
    center: { x: 718, z: 329 },
    houseCount: 42,
    padColor: 0x626b46,
  },
];

// 42 Distinct Fictional Hindi Owner Names — Jamune Village (includes requested sample names!)
const JAMUNE_OWNERS: string[] = [
  'राजेश कुमार', 'सुनीता देवी', 'मुकेश यादव', 'पूजा कुमारी', 'संतोष राम', 'रानी देवी', 'अमित कुमार',
  'कविता सिन्हा', 'सुरेश प्रसाद', 'मीना वर्मा', 'दिनेश तिवारी', 'सरिता मेहता', 'धर्मेंद्र सिंह', 'रेखा कुमारी',
  'संजय साव', 'ममता देवी', 'विवेक पासवान', 'लक्ष्मी गुप्ता', 'अजय महतो', 'रूपा चौधरी', 'नरेश ठाकुर',
  'कंचन देवी', 'दीपक पांडेय', 'गीता मिश्र', 'राकेश कुमार', 'पिंकी शर्मा', 'सुशील वर्मा', 'संगीता सिंह',
  'आलोक सिन्हा', 'अंजू देवी', 'जितेंद्र प्रसाद', 'प्रमिला तिवारी', 'मुन्ना राम', 'भारती मेहता', 'राजीव यादव',
  'अलका कुमारी', 'उमेश साव', 'माधुरी पासवान', 'शंकर गुप्ता', 'सुमन देवी', 'विकास महतो', 'निशा चौधरी',
];

// 42 Distinct Fictional Hindi Owner Names — Rajwadih Village
const RAJWADIH_OWNERS: string[] = [
  'प्रमोद कुमार', 'सीमा देवी', 'रोहित यादव', 'अनीता कुमारी', 'विनोद राम', 'शोभा देवी', 'राहुल सिंह',
  'अंजली सिन्हा', 'हरीश प्रसाद', 'प्रीति वर्मा', 'ओमप्रकाश तिवारी', 'साधना मेहता', 'गौरव शर्मा', 'रेणु कुमारी',
  'बलराम साव', 'बबीता देवी', 'नवीन पासवान', 'मधु गुप्ता', 'कपिल महतो', 'सुधा चौधरी', 'अर्जुन ठाकुर',
  'तारा देवी', 'रविंद्र पांडेय', 'चंदा मिश्र', 'पंकज कुमार', 'प्रियंका शर्मा', 'अनिल वर्मा', 'आरती सिंह',
  'महेश सिन्हा', 'किरण देवी', 'अशोक प्रसाद', 'रीता तिवारी', 'कमलेश राम', 'पुष्पा मेहता', 'विजय यादव',
  'नीलम कुमारी', 'रामू साव', 'उषा पासवान', 'मनोज गुप्ता', 'सविता देवी', 'संजीव महतो', 'खुशबू चौधरी',
];

const RAJ_WALLS = [0xe8ddd0, 0xd9e0d3, 0xd6dfe8, 0xe8d4b7, 0xd0b8a6, 0xede5d7];
const RAJ_TRIMS = [0xc2410c, 0x2f6b55, 0x1d4ed8, 0x7c2d12, 0x475569];
const JAM_WALLS = [0xeee9df, 0xdbe3e6, 0xe4d6c4, 0xd3dfd0, 0xdfd8cf, 0xe7dec9];
const JAM_TRIMS = [0x1e3a8a, 0x15803d, 0x9a3412, 0x3b5c80, 0x6b2d2d];
const ROOFS = [0x8c3b28, 0x5c636a, 0x9a4b32, 0x4b5563, 0x7d3a27];

function buildRajwadihHouses(): JRHouseDef[] {
  const houses: JRHouseDef[] = [];
  const roofs: JRHouseDef['roofType'][] = ['flat_parapet', 'khaprail_tin', 'pitched_tile', 'veranda_slab', 'courtyard_brick'];
  let idx = 0;

  // Distinct layout for Rajwadih: 2 rows north of Ring Road (z=254, 265) + 4 rows south of Ring Road (z=316, 326, 348, 358)
  // Split asymmetrically around Parsuram Chowk north-south road (x = 604)!
  const northRows = [
    { z: 254, rotY: 0, node: 'raj_n_c' },
  ];
  const northCols = [552, 562, 572, 582, 592, 616, 626, 636]; // 8 houses north
  for (const r of northRows) {
    for (let c = 0; c < northCols.length; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 3) * 17;
      houses.push({
        id: `raj_${num}`,
        houseNumber: `RAJ-${num}`,
        zoneId: 'rajwadih_village',
        ownerHindi: RAJWADIH_OWNERS[idx],
        x: northCols[c],
        z: r.z,
        w: Number((5.6 + ((s % 5) - 2) * 0.16).toFixed(2)),
        d: Number((4.8 + (((s >> 1) % 3) - 1) * 0.16).toFixed(2)),
        h: s % 4 === 0 ? 6.4 : 3.9 + (s % 3) * 0.4,
        rotY: r.rotY,
        wallColor: RAJ_WALLS[(s + c) % RAJ_WALLS.length],
        trimColor: RAJ_TRIMS[(s + c) % RAJ_TRIMS.length],
        roofColor: ROOFS[(s + c) % ROOFS.length],
        roofType: roofs[idx % roofs.length],
        hasBoundaryWall: true,
        hasCourtyard: idx % 2 === 0,
        roadNodeId: r.node,
      });
      idx++;
    }
  }

  // Main South Rajwadih residential blocks (34 houses split across 2 lanes clear of Hanuman Mandir (622,304), Panchayat (576,336) & Panchmukhi (568,378))
  const rows = [
    { z: 312, cols: [552, 562, 572, 582, 592], rotY: 0, node: 'raj_mid_c' },
    { z: 322, cols: [552, 562, 588, 596, 616, 626, 636], rotY: Math.PI, node: 'raj_mid_c' },
    { z: 348, cols: [552, 562, 592, 616, 626, 636], rotY: 0, node: 'raj_s_c' },
    { z: 360, cols: [552, 562, 592, 616, 626, 636], rotY: Math.PI, node: 'raj_s_c' },
    { z: 382, cols: [584, 592, 614, 622, 630, 638], rotY: 0, node: 'raj_s_c' },
    { z: 392, cols: [588, 596, 618, 628], rotY: Math.PI, node: 'raj_s_c' },
  ];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].cols.length; c++) {
      if (idx >= 42) break;
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 9) * 23;
      houses.push({
        id: `raj_${num}`,
        houseNumber: `RAJ-${num}`,
        zoneId: 'rajwadih_village',
        ownerHindi: RAJWADIH_OWNERS[idx],
        x: rows[r].cols[c],
        z: rows[r].z,
        w: Number((5.2 + ((s % 5) - 2) * 0.14).toFixed(2)),
        d: Number((4.5 + (((s >> 2) % 3) - 1) * 0.14).toFixed(2)),
        h: s % 5 === 0 ? 6.6 : 3.7 + (s % 4) * 0.35,
        rotY: rows[r].rotY,
        wallColor: RAJ_WALLS[(s + r) % RAJ_WALLS.length],
        trimColor: RAJ_TRIMS[(s + c) % RAJ_TRIMS.length],
        roofColor: ROOFS[(s + c + r) % ROOFS.length],
        roofType: roofs[(idx + r) % roofs.length],
        hasBoundaryWall: idx % 3 !== 1,
        hasCourtyard: idx % 2 === 1,
        roadNodeId: rows[r].node,
      });
      idx++;
    }
  }
  return houses;
}

function buildJamuneHouses(): JRHouseDef[] {
  const houses: JRHouseDef[] = [];
  const roofs: JRHouseDef['roofType'][] = ['khaprail_tin', 'pitched_tile', 'courtyard_brick', 'flat_parapet', 'veranda_slab'];
  let idx = 0;

  // Distinct layout for Jamune: orthogonal eastern village lanes centered around Jamune Main Spine (x = 720)
  // Clear of Hanuman Mandir (684,302), Shiv Mandir (746,300), Panchayat (732,336), U.M.S Jamune (688,368) & Talab pond (722,396)
  const rows = [
    { z: 254, cols: [679, 688, 697, 706, 730, 739, 747, 755], rotY: 0, node: 'jam_chowk' },
    { z: 314, cols: [679, 688, 697, 706, 730, 739, 747, 755], rotY: 0, node: 'jam_mid_c' },
    { z: 324, cols: [679, 688, 697, 706, 730, 739, 747, 755], rotY: Math.PI, node: 'jam_mid_c' },
    { z: 347, cols: [679, 688, 697, 706, 747, 755], rotY: 0, node: 'jam_s_c' },
    { z: 382, cols: [679, 688, 697, 706, 740, 748, 755], rotY: 0, node: 'jam_s_c' },
    { z: 394, cols: [680, 689, 698, 707, 747, 755], rotY: Math.PI, node: 'jam_s_c' },
  ];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].cols.length; c++) {
      if (idx >= 42) break;
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 7) * 19;
      houses.push({
        id: `jam_${num}`,
        houseNumber: `JAM-${num}`,
        zoneId: 'jamune_village',
        ownerHindi: JAMUNE_OWNERS[idx],
        x: rows[r].cols[c],
        z: rows[r].z,
        w: Number((5.2 + ((s % 5) - 2) * 0.14).toFixed(2)),
        d: Number((4.5 + (((s >> 1) % 3) - 1) * 0.14).toFixed(2)),
        h: s % 4 === 0 ? 6.2 : 3.6 + (s % 4) * 0.35,
        rotY: rows[r].rotY,
        wallColor: JAM_WALLS[(s + r) % JAM_WALLS.length],
        trimColor: JAM_TRIMS[(s + c) % JAM_TRIMS.length],
        roofColor: ROOFS[(s + c + r) % ROOFS.length],
        roofType: roofs[(idx + r + 1) % roofs.length],
        hasBoundaryWall: idx % 2 === 0,
        hasCourtyard: idx % 3 === 0,
        roadNodeId: rows[r].node,
      });
      idx++;
    }
  }
  return houses;
}

export const JR_HOUSES: JRHouseDef[] = [
  ...buildRajwadihHouses(),
  ...buildJamuneHouses(),
];

// 16 Distinct Village Market Shops (8 around Parsuram Chowk, Rajwadih + 8 in Jamune Market)
export const JR_SHOPS: JRShopDef[] = [
  // Rajwadih — Parsuram Chowk Bazaar (facing Ring Road z=278)
  { id: 'RAJ-SHP-01', zoneId: 'rajwadih_village', category: 'grocery', nameHindi: 'परशुराम किराना स्टोर', nameEnglish: 'PARSHURAM KIRANA', x: 552, z: 290, w: 9.2, d: 6.0, h: 5.2, facing: 'N', wallColor: 0xe7dec9, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x2f644d, roadNodeId: 'raj_w' },
  { id: 'RAJ-SHP-02', zoneId: 'rajwadih_village', category: 'medical', nameHindi: 'राजवाडीह मेडिकल हॉल', nameEnglish: 'RAJWADIH MEDICAL', x: 564, z: 290, w: 9.0, d: 6.0, h: 5.4, facing: 'N', wallColor: 0xe8eff0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2c6b56, roadNodeId: 'raj_w' },
  { id: 'RAJ-SHP-03', zoneId: 'rajwadih_village', category: 'vegetable', nameHindi: 'ताज़ी सब्ज़ी मंडी', nameEnglish: 'FRESH SABJI SHOP', x: 576, z: 290, w: 8.8, d: 5.8, h: 4.4, facing: 'N', wallColor: 0xd9e0cf, signBg: '#166534', signFg: '#fef08a', tarpColor: 0x3b7a4f, roadNodeId: 'raj_parsuram_chowk' },
  { id: 'RAJ-SHP-04', zoneId: 'rajwadih_village', category: 'tea', nameHindi: 'चौक चाय व समोसा', nameEnglish: 'CHOWK TEA STALL', x: 588, z: 290, w: 8.6, d: 5.8, h: 4.6, facing: 'N', wallColor: 0xebdcb8, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0x995826, roadNodeId: 'raj_parsuram_chowk' },
  { id: 'RAJ-SHP-05', zoneId: 'rajwadih_village', category: 'restaurant', nameHindi: 'माँ शारदे भोजनालय', nameEnglish: 'SHARDE FAMILY DHABA', x: 618, z: 290, w: 9.6, d: 6.0, h: 5.2, facing: 'N', wallColor: 0xe8d0b5, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x993d24, roadNodeId: 'raj_parsuram_chowk' },
  { id: 'RAJ-SHP-06', zoneId: 'rajwadih_village', category: 'mobile', nameHindi: 'पलामू मोबाइल रिपेयर', nameEnglish: 'MOBILE CARE CENTER', x: 630, z: 290, w: 9.0, d: 5.8, h: 5.0, facing: 'N', wallColor: 0xdce4ea, signBg: '#1d4ed8', signFg: '#ffffff', tarpColor: 0x26547c, roadNodeId: 'raj_e' },
  { id: 'RAJ-SHP-07', zoneId: 'rajwadih_village', category: 'agri_supply', nameHindi: 'किसान बीज व खाद भंडार', nameEnglish: 'KISAN AGRI SUPPLY', x: 556, z: 266, w: 9.6, d: 6.0, h: 5.2, facing: 'S', wallColor: 0xdfd8c6, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x2f6d52, roadNodeId: 'raj_w' },
  { id: 'RAJ-SHP-08', zoneId: 'rajwadih_village', category: 'hardware', nameHindi: 'राजवाडीह हार्डवेयर', nameEnglish: 'RAJWADIH HARDWARE', x: 630, z: 266, w: 9.6, d: 6.0, h: 5.4, facing: 'S', wallColor: 0xd5d8dc, signBg: '#1e3a8a', signFg: '#ffffff', tarpColor: 0x475569, roadNodeId: 'raj_e' },

  // Jamune — Village Market (facing Ring Road z=278)
  { id: 'JAM-SHP-01', zoneId: 'jamune_village', category: 'grocery', nameHindi: 'जामुने किराना व जनरल', nameEnglish: 'JAMUNE KIRANA STORE', x: 679, z: 290, w: 8.4, d: 6.0, h: 5.2, facing: 'N', wallColor: 0xe6dac4, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x2f644d, roadNodeId: 'jam_w' },
  { id: 'JAM-SHP-02', zoneId: 'jamune_village', category: 'medical', nameHindi: 'जनता मेडिकल स्टोर', nameEnglish: 'JANTA MEDICAL HALL', x: 689, z: 290, w: 8.8, d: 6.0, h: 5.4, facing: 'N', wallColor: 0xe8eff0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2c6b56, roadNodeId: 'jam_w' },
  { id: 'JAM-SHP-03', zoneId: 'jamune_village', category: 'vegetable', nameHindi: 'ग्रामीण सब्ज़ी दुकान', nameEnglish: 'VILLAGE VEGETABLES', x: 700, z: 290, w: 8.6, d: 5.8, h: 4.4, facing: 'N', wallColor: 0xd9e0cf, signBg: '#166534', signFg: '#fef08a', tarpColor: 0x3b7a4f, roadNodeId: 'jam_chowk' },
  { id: 'JAM-SHP-04', zoneId: 'jamune_village', category: 'tea', nameHindi: 'साव टी व नाश्ता पॉइंट', nameEnglish: 'SAO TEA STALL', x: 710, z: 290, w: 8.4, d: 5.6, h: 4.6, facing: 'N', wallColor: 0xebdcb8, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0x995826, roadNodeId: 'jam_chowk' },
  { id: 'JAM-SHP-05', zoneId: 'jamune_village', category: 'restaurant', nameHindi: 'जामुने ग्राम भोजनालय', nameEnglish: 'JAMUNE BHOJANALAYA', x: 734, z: 290, w: 9.4, d: 6.0, h: 5.2, facing: 'N', wallColor: 0xe8d0b5, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x993d24, roadNodeId: 'jam_chowk' },
  { id: 'JAM-SHP-06', zoneId: 'jamune_village', category: 'mobile', nameHindi: 'डिजिटल मोबाइल व CSC', nameEnglish: 'JAMUNE MOBILE SHOP', x: 746, z: 290, w: 9.0, d: 5.8, h: 5.0, facing: 'N', wallColor: 0xdce4ea, signBg: '#1d4ed8', signFg: '#ffffff', tarpColor: 0x26547c, roadNodeId: 'jam_e' },
  { id: 'JAM-SHP-07', zoneId: 'jamune_village', category: 'agri_supply', nameHindi: 'पलामू कृषि सेवा केंद्र', nameEnglish: 'AGRI SUPPLY STORE', x: 679, z: 266, w: 9.0, d: 6.0, h: 5.2, facing: 'S', wallColor: 0xdfd8c6, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x2f6d52, roadNodeId: 'jam_w' },
  { id: 'JAM-SHP-08', zoneId: 'jamune_village', category: 'hardware', nameHindi: 'यादव बिल्डिंग मटेरियल', nameEnglish: 'JAMUNE HARDWARE', x: 752, z: 266, w: 9.4, d: 6.0, h: 5.4, facing: 'S', wallColor: 0xd5d8dc, signBg: '#1e3a8a', signFg: '#ffffff', tarpColor: 0x475569, roadNodeId: 'jam_e' },
];

// All verified institutional & temple landmarks (synced with validator!)
export const JR_CIVIC_BOXES = [
  // Rajwadih landmarks
  { id: 'raj_panchayat', x: 576, z: 349, w: 13.5, d: 8.8, h: 7.0 },
  { id: 'raj_hanuman_mandir', x: 622, z: 304, w: 8.4, d: 7.2, h: 7.2 },
  { id: 'raj_panchmukhi_mandir', x: 568, z: 378, w: 7.8, d: 7.2, h: 8.4 },
  // Jamune landmarks
  { id: 'jam_panchayat', x: 732, z: 349, w: 14.0, d: 9.0, h: 7.2 },
  { id: 'jam_ums_school', x: 692, z: 360, w: 16.0, d: 8.0, h: 6.4 },
  { id: 'jam_shiv_mandir', x: 746, z: 302, w: 8.2, d: 7.6, h: 9.2 },
  { id: 'jam_hanuman_mandir', x: 684, z: 302, w: 7.6, d: 6.8, h: 7.4 },
];

// Exact road network synchronized with RoadGraph.ts additions (incl. Rajwadih–Chianki Ring Road!)
export const JR_ROADS: JRRoadDef[] = [
  // Rajwadih–Chianki Ring Road Corridor (east from Chiyanki NH-75 -> Rajwadih -> Jamune!)
  { id: 'ring_chy_raj', name: 'Rajwadih–Chianki Ring Road', fromNodeId: 'chy_nh75_e', toNodeId: 'raj_w', ax: 416, az: 278, bx: 544, bz: 278, width: 7.6, kind: 'ring', hasPowerLines: true },
  { id: 'ring_raj_1', name: 'Ring Road (Parsuram Chowk W)', fromNodeId: 'raj_w', toNodeId: 'raj_parsuram_chowk', ax: 544, az: 278, bx: 604, bz: 278, width: 7.6, kind: 'ring', hasPowerLines: true },
  { id: 'ring_raj_2', name: 'Ring Road (Parsuram Chowk E)', fromNodeId: 'raj_parsuram_chowk', toNodeId: 'raj_e', ax: 604, az: 278, bx: 642, bz: 278, width: 7.6, kind: 'ring', hasPowerLines: true },
  { id: 'ring_raj_jam', name: 'Rajwadih–Jamune Link Road', fromNodeId: 'raj_e', toNodeId: 'jam_w', ax: 642, az: 278, bx: 670, bz: 278, width: 7.4, kind: 'ring', hasPowerLines: true },
  { id: 'ring_jam_1', name: 'Jamune Main Market Road W', fromNodeId: 'jam_w', toNodeId: 'jam_chowk', ax: 670, az: 278, bx: 720, bz: 278, width: 7.4, kind: 'ring', hasPowerLines: true },
  { id: 'ring_jam_2', name: 'Jamune Main Market Road E', fromNodeId: 'jam_chowk', toNodeId: 'jam_e', ax: 720, az: 278, bx: 764, bz: 278, width: 7.0, kind: 'ring', hasPowerLines: true },

  // North Link tying Rajwadih–Jamune Ring back to Simaria / NH-39 / Pokhraha Khurd / Baralota!
  { id: 'raj_to_simaria', name: 'Rajwadih–Simaria Link Road', fromNodeId: 'raj_parsuram_chowk', toNodeId: 'blk_simaria', ax: 604, az: 278, bx: 620, bz: 206, width: 6.2, kind: 'arterial', hasPowerLines: true },

  // Rajwadih internal village road network (distinct from Jamune!)
  { id: 'raj_n_spur', name: 'Rajwadih North Lane', fromNodeId: 'raj_parsuram_chowk', toNodeId: 'raj_n_c', ax: 604, az: 278, bx: 604, bz: 248, width: 5.0, kind: 'lane', hasPowerLines: true },
  { id: 'raj_spine_1', name: 'Parsuram Chowk South Road', fromNodeId: 'raj_parsuram_chowk', toNodeId: 'raj_mid_c', ax: 604, az: 278, bx: 604, bz: 336, width: 5.8, kind: 'arterial', hasPowerLines: true },
  { id: 'raj_spine_2', name: 'Rajwadih Village Spine S', fromNodeId: 'raj_mid_c', toNodeId: 'raj_s_c', ax: 604, az: 336, bx: 604, bz: 372, width: 5.4, kind: 'village', hasPowerLines: true },
  { id: 'raj_spine_3', name: 'Rajwadih South Extension', fromNodeId: 'raj_s_c', toNodeId: 'raj_south_end', ax: 604, az: 372, bx: 604, bz: 404, width: 5.0, kind: 'lane', hasPowerLines: false },
  { id: 'raj_cross_1', name: 'Rajwadih Panchayat Lane', fromNodeId: 'raj_mid_w', toNodeId: 'raj_mid_e', ax: 544, az: 336, bx: 642, bz: 336, width: 5.0, kind: 'village', hasPowerLines: true },
  { id: 'raj_cross_2', name: 'Panchmukhi Temple Road', fromNodeId: 'raj_s_w', toNodeId: 'raj_s_e', ax: 544, az: 372, bx: 642, bz: 372, width: 5.0, kind: 'village', hasPowerLines: true },
  { id: 'raj_west_loop', name: 'Rajwadih West Loop', fromNodeId: 'raj_w', toNodeId: 'raj_s_w', ax: 544, az: 278, bx: 544, bz: 372, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'raj_east_loop', name: 'Rajwadih East Loop', fromNodeId: 'raj_e', toNodeId: 'raj_s_e', ax: 642, az: 278, bx: 642, bz: 372, width: 4.8, kind: 'lane', hasPowerLines: true },

  // Jamune internal village road network (distinct orthogonal eastern village grid!)
  { id: 'jam_spine_1', name: 'Jamune Village Main Road N', fromNodeId: 'jam_chowk', toNodeId: 'jam_mid_c', ax: 720, az: 278, bx: 720, bz: 336, width: 5.8, kind: 'arterial', hasPowerLines: true },
  { id: 'jam_spine_2', name: 'Jamune Village Main Road S', fromNodeId: 'jam_mid_c', toNodeId: 'jam_s_c', ax: 720, az: 336, bx: 720, bz: 372, width: 5.4, kind: 'village', hasPowerLines: true },
  { id: 'jam_cross_1', name: 'Jamune Panchayat Road', fromNodeId: 'jam_mid_w', toNodeId: 'jam_mid_e', ax: 670, az: 336, bx: 764, bz: 336, width: 5.0, kind: 'village', hasPowerLines: true },
  { id: 'jam_cross_2', name: 'U.M.S Jamune School Road', fromNodeId: 'jam_s_w', toNodeId: 'jam_s_e', ax: 670, az: 372, bx: 764, bz: 372, width: 5.0, kind: 'village', hasPowerLines: true },
  { id: 'jam_west_lane', name: 'Jamune West Lane', fromNodeId: 'jam_w', toNodeId: 'jam_s_w', ax: 670, az: 278, bx: 670, bz: 372, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'jam_east_lane', name: 'Jamune East Lane', fromNodeId: 'jam_e', toNodeId: 'jam_s_e', ax: 764, az: 278, bx: 764, bz: 372, width: 4.8, kind: 'lane', hasPowerLines: true },

  // Direct village-to-village rural connector lane between Rajwadih & Jamune South
  { id: 'raj_jam_south_link', name: 'Rajwadih–Jamune South Connector', fromNodeId: 'raj_s_e', toNodeId: 'jam_s_w', ax: 642, az: 372, bx: 670, bz: 372, width: 5.0, kind: 'village', hasPowerLines: false },
];
