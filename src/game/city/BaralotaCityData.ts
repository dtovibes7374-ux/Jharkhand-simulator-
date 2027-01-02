/**
 * Complete data-driven definition for Update 05:
 * Baralota North, Baralota South, G.L.A. College (Baralota Campus),
 * College Gate Market (incl. The Chapter Library), Professor Colony,
 * Hanuma Nagar, Gursuti River Bridge, Pokhraha Khurd & Jonr.
 *
 * Geographic ordering follows the district reference corridor (SH-10 / Panki Road NE
 * past North Redma & Sudna -> Baralota South / G.L.A. College / Baralota North ->
 * Hanuma Nagar -> Gursuti River -> Pokhraha Khurd / Jonr).
 * Individual plot coordinates, Hindi owner names, and shop brands are procedural entries.
 */

export type BaralotaZoneId =
  | 'baralota_north'
  | 'baralota_south'
  | 'professor_colony'
  | 'hanuma_nagar'
  | 'pokhraha_khurd'
  | 'jonr';

export interface BaralotaZoneDef {
  id: BaralotaZoneId;
  name: string;
  hindiName: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  entryNodeId: string;
  center: { x: number; z: number };
  houseCount: number;
  padColor: number;
}

export interface BaralotaHouseDef {
  id: string;
  houseNumber: string;
  zoneId: BaralotaZoneId;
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
  roofType: 'flat_parapet' | 'pitched_tile' | 'khaprail_tin' | 'modern_duplex' | 'veranda_slab';
  hasBoundaryWall: boolean;
  hasCarport: boolean;
  roadNodeId: string;
}

export interface BaralotaShopDef {
  id: string;
  area: 'gla_gate_market' | 'panki_road' | 'baralota_north';
  category:
    | 'stationery'
    | 'photocopy'
    | 'mobile'
    | 'tea'
    | 'food'
    | 'grocery'
    | 'library'
    | 'medical'
    | 'restaurant'
    | 'workshop';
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

export interface BaralotaRoadDef {
  id: string;
  name: string;
  fromNodeId: string;
  toNodeId: string;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
  kind: 'highway' | 'arterial' | 'residential' | 'market' | 'lane';
  hasPowerLines: boolean;
}

export const BARALOTA_ZONES: BaralotaZoneDef[] = [
  {
    id: 'baralota_north',
    name: 'Baralota North',
    hindiName: 'बारालोटा उत्तर',
    bounds: { minX: 364, maxX: 560, minZ: -768, maxZ: -664 },
    entryNodeId: 'bn_s_c',
    center: { x: 462, z: -716 },
    houseCount: 40,
    padColor: 0x616f49,
  },
  {
    id: 'baralota_south',
    name: 'Baralota South',
    hindiName: 'बारालोटा दक्षिण',
    bounds: { minX: 364, maxX: 458, minZ: -568, maxZ: -474 },
    entryNodeId: 'bs_s_w',
    center: { x: 411, z: -521 },
    houseCount: 40,
    padColor: 0x6e6a4b,
  },
  {
    id: 'professor_colony',
    name: 'Professor Colony',
    hindiName: 'प्रोफेसर कॉलोनी',
    bounds: { minX: 364, maxX: 454, minZ: -644, maxZ: -578 },
    entryNodeId: 'pc_e',
    center: { x: 409, z: -611 },
    houseCount: 8,
    padColor: 0x566843,
  },
  {
    id: 'hanuma_nagar',
    name: 'Hanuma Nagar',
    hindiName: 'हनुमा नगर',
    bounds: { minX: 564, maxX: 640, minZ: -560, maxZ: -478 },
    entryNodeId: 'hn_w',
    center: { x: 602, z: -519 },
    houseCount: 12,
    padColor: 0x636c4c,
  },
  {
    id: 'pokhraha_khurd',
    name: 'Pokhraha Khurd',
    hindiName: 'पोखरहा खुर्द',
    bounds: { minX: 676, maxX: 742, minZ: -512, maxZ: -446 },
    entryNodeId: 'pk_center',
    center: { x: 709, z: -479 },
    houseCount: 6,
    padColor: 0x6a6b48,
  },
  {
    id: 'jonr',
    name: 'Jonr',
    hindiName: 'जोंर',
    bounds: { minX: 682, maxX: 742, minZ: -576, maxZ: -524 },
    entryNodeId: 'jn_center',
    center: { x: 712, z: -550 },
    houseCount: 6,
    padColor: 0x5e6b46,
  },
];

// 40 Distinct Fictional Hindi Owner Names — Baralota North (starts BN-001 राजेश कुमार, BN-002 सुनीता देवी, BN-003 अमित कुमार)
const NAMES_BARALOTA_NORTH: string[] = [
  'राजेश कुमार', 'सुनीता देवी', 'अमित कुमार', 'नीलम सिन्हा', 'संदीप प्रसाद',
  'अनीता वर्मा', 'मनोज तिवारी', 'कविता मेहता', 'धर्मेंद्र सिंह', 'रेखा कुमारी',
  'संजय यादव', 'ममता देवी', 'विवेक शर्मा', 'पूजा गुप्ता', 'अजय पासवान',
  'सरिता साव', 'प्रदीप महतो', 'रूपा चौधरी', 'नरेश ठाकुर', 'कंचन देवी',
  'दीपक पांडेय', 'गीता मिश्र', 'राकेश राम', 'पिंकी कुमारी', 'सुशील वर्मा',
  'संगीता सिंह', 'आलोक सिन्हा', 'अंजू देवी', 'जितेंद्र गुप्ता', 'प्रमिला तिवारी',
  'मुन्ना प्रसाद', 'भारती शर्मा', 'राजीव मेहता', 'अलका कुमारी', 'उमेश यादव',
  'माधुरी साव', 'शंकर पासवान', 'लक्ष्मी देवी', 'विकास चौधरी', 'निशा कुमारी',
];

// 40 Distinct Fictional Hindi Owner Names — Baralota South (starts BS-001 पूजा कुमारी, BS-002 मुकेश यादव)
const NAMES_BARALOTA_SOUTH: string[] = [
  'पूजा कुमारी', 'मुकेश यादव', 'सीमा देवी', 'रोहित कुमार', 'किरण सिंह',
  'विनोद मेहता', 'मीना गुप्ता', 'राहुल शर्मा', 'अंजली प्रसाद', 'संतोष साव',
  'रीता देवी', 'रविंद्र तिवारी', 'सविता वर्मा', 'पंकज सिन्हा', 'चंदा कुमारी',
  'अशोक महतो', 'सुमन ठाकुर', 'अनिल पासवान', 'प्रीति पांडेय', 'महेश चौधरी',
  'शोभा राम', 'रमेश मिश्र', 'कमला देवी', 'गौरव कुमार', 'रेणु सिन्हा',
  'सुनील वर्मा', 'बबीता कुमारी', 'दिनेश सिंह', 'आरती देवी', 'नवीन प्रसाद',
  'मधु गुप्ता', 'हरिओम यादव', 'तारा देवी', 'बलराम साव', 'प्रियंका शर्मा',
  'ओमप्रकाश तिवारी', 'साधना मेहता', 'कपिल ठाकुर', 'सुधा कुमारी', 'विजय राम',
];

const NAMES_PROFESSOR: string[] = [
  'डॉ. रामचंद्र मिश्र', 'प्रो. अनुपमा सिंह', 'डॉ. विवेकानंद सिन्हा', 'प्रो. सुलेखा वर्मा',
  'डॉ. देवेंद्र प्रसाद', 'प्रो. मीनाक्षी तिवारी', 'डॉ. श्यामलाल महतो', 'प्रो. कविता शर्मा',
];

const NAMES_HANUMA: string[] = [
  'प्रमोद साव', 'उषा देवी', 'कृष्णा यादव', 'रीना कुमारी', 'सौरभ सिंह', 'ललिता देवी',
  'अर्जुन पासवान', 'मनीषा गुप्ता', 'राजेंद्र ठाकुर', 'सुशीला शर्मा', 'अभिषेक तिवारी', 'पुष्पा वर्मा',
];

const NAMES_POKHRAHA: string[] = [
  'शिवनारायण महतो', 'पार्वती देवी', 'गोविंद साव', 'रुकमणी देवी', 'मदन राम', 'सुमित्रा कुमारी',
];

const NAMES_JONR: string[] = [
  'रामबिलास यादव', 'गौरी देवी', 'बृजनंदन सिंह', 'फूलकुमारी देवी', 'सत्यनारायण प्रसाद', 'चमेली देवी',
];

const NORTH_WALLS = [0xede7da, 0xf2ede3, 0xdce4e8, 0xe8d9be, 0xe3dfd6, 0xd5dfdb];
const NORTH_TRIMS = [0x8b2e2e, 0x2b6cb0, 0x475569, 0x1e3a5f, 0x9a4a35];
const SOUTH_WALLS = [0xdcccb8, 0xcfdcc8, 0xd2dbe3, 0xe2d2b5, 0xcbb09e, 0xdcd5cb];
const SOUTH_TRIMS = [0x9a4a35, 0x2f6b55, 0x3b5c80, 0x7c4a21, 0x6b2d2d];
const ROOFS = [0x8c3b28, 0x5f656b, 0x9a4b32, 0x4f555c, 0x7d3a27];

function buildBaralotaNorth(): BaralotaHouseDef[] {
  const houses: BaralotaHouseDef[] = [];
  const rows = [
    { z: -680, facingS: true, node: 'bn_s_c' },
    { z: -690, facingS: false, node: 'bn_m_c' },
    { z: -718, facingS: true, node: 'bn_m_c' },
    { z: -728, facingS: false, node: 'bn_n_c' },
  ];
  const cols = [382, 397, 412, 427, 442, 482, 497, 512, 527, 542]; // splits cleanly around x=466 spine!
  const northRoofs: BaralotaHouseDef['roofType'][] = ['flat_parapet', 'modern_duplex', 'veranda_slab', 'pitched_tile'];
  let idx = 0;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols.length; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 7) * 17;
      houses.push({
        id: `bn_${num}`,
        houseNumber: `BN-${num}`,
        zoneId: 'baralota_north',
        ownerHindi: NAMES_BARALOTA_NORTH[idx],
        x: cols[c],
        z: rows[r].z,
        w: Number((6.2 + ((s % 5) - 2) * 0.2).toFixed(2)),
        d: Number((4.8 + (((s >> 2) % 3) - 1) * 0.2).toFixed(2)),
        h: s % 3 === 0 ? 7.2 : 4.6 + (s % 4) * 0.45,
        rotY: rows[r].facingS ? 0 : Math.PI,
        wallColor: NORTH_WALLS[(s + r) % NORTH_WALLS.length],
        trimColor: NORTH_TRIMS[(s + c) % NORTH_TRIMS.length],
        roofColor: ROOFS[(s + c + r) % ROOFS.length],
        roofType: northRoofs[(idx + r) % northRoofs.length],
        hasBoundaryWall: true,
        hasCarport: idx % 5 === 0,
        roadNodeId: rows[r].node,
      });
      idx++;
    }
  }
  return houses;
}

function buildBaralotaSouth(): BaralotaHouseDef[] {
  const houses: BaralotaHouseDef[] = [];
  const rows = [
    { z: -488, facingS: true, node: 'bs_s_w' },
    { z: -497, facingS: false, node: 'bs_l2_w' },
    { z: -516, facingS: true, node: 'bs_l2_w' },
    { z: -525, facingS: false, node: 'bs_l3_w' },
    { z: -546, facingS: true, node: 'bs_l3_w' },
  ];
  const cols = [379, 388, 397, 406, 415, 424, 433, 442];
  const southRoofs: BaralotaHouseDef['roofType'][] = ['khaprail_tin', 'pitched_tile', 'flat_parapet', 'veranda_slab'];
  let idx = 0;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols.length; c++) {
      const num = String(idx + 1).padStart(3, '0');
      const s = (idx + 13) * 23;
      houses.push({
        id: `bs_${num}`,
        houseNumber: `BS-${num}`,
        zoneId: 'baralota_south',
        ownerHindi: NAMES_BARALOTA_SOUTH[idx],
        x: cols[c],
        z: rows[r].z,
        w: Number((5.2 + ((s % 5) - 2) * 0.16).toFixed(2)),
        d: Number((4.4 + (((s >> 1) % 3) - 1) * 0.18).toFixed(2)),
        h: s % 5 === 0 ? 6.4 : 3.6 + (s % 4) * 0.35,
        rotY: rows[r].facingS ? 0 : Math.PI,
        wallColor: SOUTH_WALLS[(s + r) % SOUTH_WALLS.length],
        trimColor: SOUTH_TRIMS[(s + c) % SOUTH_TRIMS.length],
        roofColor: ROOFS[(s + c) % ROOFS.length],
        roofType: southRoofs[(idx + r) % southRoofs.length],
        hasBoundaryWall: idx % 3 !== 1,
        hasCarport: false,
        roadNodeId: rows[r].node,
      });
      idx++;
    }
  }
  return houses;
}

function buildSurroundingHouses(): BaralotaHouseDef[] {
  const list: BaralotaHouseDef[] = [];
  // Professor Colony (8 larger bungalows facing z=-610 leafy avenue, cream/maroon + carports)
  const pcXs = [380, 398, 416, 434];
  pcXs.forEach((px, i) => {
    list.push({
      id: `pc_00${i + 1}`,
      houseNumber: `PC-00${i + 1}`,
      zoneId: 'professor_colony',
      ownerHindi: NAMES_PROFESSOR[i],
      x: px,
      z: -594,
      w: 8.6,
      d: 6.4,
      h: 7.4,
      rotY: Math.PI,
      wallColor: 0xf1ebe0,
      trimColor: 0x8b2e2e,
      roofColor: 0x5c6166,
      roofType: 'modern_duplex',
      hasBoundaryWall: true,
      hasCarport: true,
      roadNodeId: 'pc_c',
    });
    list.push({
      id: `pc_00${i + 5}`,
      houseNumber: `PC-00${i + 5}`,
      zoneId: 'professor_colony',
      ownerHindi: NAMES_PROFESSOR[i + 4],
      x: px,
      z: -626,
      w: 8.6,
      d: 6.4,
      h: 7.2,
      rotY: 0,
      wallColor: 0xede6d8,
      trimColor: 0x7c2d12,
      roofColor: 0x5c6166,
      roofType: 'flat_parapet',
      hasBoundaryWall: true,
      hasCarport: true,
      roadNodeId: 'pc_c',
    });
  });

  // Hanuma Nagar (12 homes east of GLA College market, z=-498, -536, -548)
  const hnXs = [578, 594, 610, 626];
  let hi = 0;
  for (const row of [{ z: -498, rotY: 0 }, { z: -532, rotY: Math.PI }, { z: -546, rotY: 0 }]) {
    for (const hx of hnXs) {
      const num = String(hi + 1).padStart(3, '0');
      list.push({
        id: `hn_${num}`,
        houseNumber: `HN-${num}`,
        zoneId: 'hanuma_nagar',
        ownerHindi: NAMES_HANUMA[hi],
        x: hx,
        z: row.z,
        w: 6.4,
        d: 4.8,
        h: hi % 3 === 0 ? 6.4 : 4.2,
        rotY: row.rotY,
        wallColor: SOUTH_WALLS[hi % SOUTH_WALLS.length],
        trimColor: NORTH_TRIMS[hi % NORTH_TRIMS.length],
        roofColor: ROOFS[hi % ROOFS.length],
        roofType: hi % 2 === 0 ? 'flat_parapet' : 'pitched_tile',
        hasBoundaryWall: true,
        hasCarport: false,
        roadNodeId: 'hn_c',
      });
      hi++;
    }
  }

  // Pokhraha Khurd (6 village homes along SH-10 east of Gursuti River & pk_to_jonr x=694)
  [706, 720, 734].forEach((px, i) => {
    list.push({
      id: `pk_00${i + 1}`,
      houseNumber: `PK-00${i + 1}`,
      zoneId: 'pokhraha_khurd',
      ownerHindi: NAMES_POKHRAHA[i],
      x: px,
      z: -484,
      w: 6.8,
      d: 5.2,
      h: 4.0,
      rotY: 0,
      wallColor: SOUTH_WALLS[i % SOUTH_WALLS.length],
      trimColor: 0x8b3a2b,
      roofColor: 0x8c3b28,
      roofType: i % 2 === 0 ? 'khaprail_tin' : 'pitched_tile',
      hasBoundaryWall: i % 2 === 0,
      hasCarport: false,
      roadNodeId: 'pk_center',
    });
    list.push({
      id: `pk_00${i + 4}`,
      houseNumber: `PK-00${i + 4}`,
      zoneId: 'pokhraha_khurd',
      ownerHindi: NAMES_POKHRAHA[i + 3],
      x: px,
      z: -454,
      w: 6.8,
      d: 5.0,
      h: 4.1,
      rotY: Math.PI,
      wallColor: 0xd9cbb6,
      trimColor: 0x2f6b55,
      roofColor: 0x7d3a27,
      roofType: 'khaprail_tin',
      hasBoundaryWall: false,
      hasCarport: false,
      roadNodeId: 'pk_center',
    });
  });

  // Jonr (6 rural homes north-east of Pokhraha Khurd, clear of pk_to_jonr x=694)
  [706, 720, 734].forEach((jx, i) => {
    list.push({
      id: `jn_00${i + 1}`,
      houseNumber: `JN-00${i + 1}`,
      zoneId: 'jonr',
      ownerHindi: NAMES_JONR[i],
      x: jx,
      z: -536,
      w: 6.6,
      d: 5.0,
      h: 3.9,
      rotY: Math.PI,
      wallColor: 0xddd0bd,
      trimColor: 0x8a4526,
      roofColor: 0x8c3b28,
      roofType: 'khaprail_tin',
      hasBoundaryWall: false,
      hasCarport: false,
      roadNodeId: 'jn_center',
    });
    list.push({
      id: `jn_00${i + 4}`,
      houseNumber: `JN-00${i + 4}`,
      zoneId: 'jonr',
      ownerHindi: NAMES_JONR[i + 3],
      x: jx,
      z: -564,
      w: 6.8,
      d: 5.0,
      h: 4.2,
      rotY: 0,
      wallColor: 0xd3dfd0,
      trimColor: 0x3b5c80,
      roofColor: 0x7d3a27,
      roofType: i % 2 === 0 ? 'pitched_tile' : 'flat_parapet',
      hasBoundaryWall: true,
      hasCarport: false,
      roadNodeId: 'jn_center',
    });
  });

  return list;
}

export const BARALOTA_HOUSES: BaralotaHouseDef[] = [
  ...buildBaralotaNorth(),
  ...buildBaralotaSouth(),
  ...buildSurroundingHouses(),
];

// College Gate Market (incl. The Chapter Library), Panki Road Roadside Shops & Baralota North Grocery Shops
export const BARALOTA_SHOPS: BaralotaShopDef[] = [
  // G.L.A. College Gate Market (facing South toward SH-10 approach z=-468 & North across Gate Lane z=-516)
  { id: 'GLA-MKT-01', area: 'gla_gate_market', category: 'stationery', nameHindi: 'अग्रवाल स्टेशनरी व बुक्स', nameEnglish: 'AGRAWAL STATIONERY', x: 482, z: -486, w: 10.6, d: 7.0, h: 5.6, facing: 'S', wallColor: 0xe6dcc8, signBg: '#1e3a8a', signFg: '#fef08a', tarpColor: 0x26547c, roadNodeId: 'gla_jct' },
  { id: 'GLA-MKT-02', area: 'gla_gate_market', category: 'photocopy', nameHindi: 'बारालोटा ज़ेरॉक्स व प्रिंट', nameEnglish: 'BARALOTA PHOTOCOPY', x: 498, z: -486, w: 10.6, d: 7.0, h: 5.4, facing: 'S', wallColor: 0xdfe6ea, signBg: '#0f172a', signFg: '#38bdf8', tarpColor: 0x3a5369, roadNodeId: 'gla_jct' },
  { id: 'GLA-MKT-03', area: 'gla_gate_market', category: 'mobile', nameHindi: 'कैंपस मोबाइल जोन', nameEnglish: 'CAMPUS MOBILE SHOP', x: 514, z: -486, w: 10.6, d: 7.0, h: 5.8, facing: 'S', wallColor: 0xe4dfe6, signBg: '#1d4ed8', signFg: '#ffffff', tarpColor: 0x1e4a7c, roadNodeId: 'gla_jct' },
  { id: 'GLA-MKT-04', area: 'gla_gate_market', category: 'tea', nameHindi: 'शर्मा टी व समोसा स्टॉल', nameEnglish: 'SHARMA TEA STALL', x: 530, z: -486, w: 10.2, d: 6.8, h: 4.8, facing: 'S', wallColor: 0xebdcb8, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0x9c5a22, roadNodeId: 'gla_jct' },

  // Gate Market North Row (facing College Gate Approach z=-516)
  { id: 'GLA-MKT-05', area: 'gla_gate_market', category: 'food', nameHindi: 'कॉलेज कैंटीन व फास्ट फूड', nameEnglish: 'CAMPUS FOOD POINT', x: 482, z: -504, w: 10.6, d: 7.0, h: 5.4, facing: 'N', wallColor: 0xe8d0b5, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x963b2a, roadNodeId: 'gla_gate' },
  { id: 'GLA-MKT-06', area: 'gla_gate_market', category: 'grocery', nameHindi: 'जनता किराना स्टोर', nameEnglish: 'JANTA KIRANA STORE', x: 498, z: -504, w: 10.6, d: 7.0, h: 5.8, facing: 'N', wallColor: 0xdfd8c6, signBg: '#14532d', signFg: '#fef3c7', tarpColor: 0x2f6d52, roadNodeId: 'gla_gate' },
  { id: 'GLA-MKT-07', area: 'gla_gate_market', category: 'library', nameHindi: 'द चैप्टर लाइब्रेरी', nameEnglish: 'THE CHAPTER LIBRARY', x: 516, z: -504, w: 12.6, d: 7.6, h: 7.2, facing: 'N', wallColor: 0xf1ebe0, signBg: '#0c4a6e', signFg: '#fef08a', tarpColor: 0x20597c, roadNodeId: 'gla_gate' },
  { id: 'GLA-MKT-08', area: 'gla_gate_market', category: 'medical', nameHindi: 'यूनिटी मेडिकल हॉल', nameEnglish: 'UNITY MEDICAL HALL', x: 534, z: -504, w: 10.2, d: 6.8, h: 5.6, facing: 'N', wallColor: 0xe8eff0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2c6e58, roadNodeId: 'gla_gate' },

  // Panki Road / SH-10 South Roadside Shops (facing North toward SH-10 z=-468)
  { id: 'PKR-01', area: 'panki_road', category: 'grocery', nameHindi: 'बारालोटा जनरल स्टोर', nameEnglish: 'BARALOTA GENERAL', x: 386, z: -454, w: 10.8, d: 6.8, h: 5.2, facing: 'N', wallColor: 0xe5dac7, signBg: '#14532d', signFg: '#fef3c7', tarpColor: 0x2e644a, roadNodeId: 'bs_s_w' },
  { id: 'PKR-02', area: 'panki_road', category: 'restaurant', nameHindi: 'पांकी रोड ढाबा व होटल', nameEnglish: 'SH-10 FAMILY DHABA', x: 404, z: -454, w: 11.4, d: 7.0, h: 5.6, facing: 'N', wallColor: 0xe8d0b8, signBg: '#7c2d12', signFg: '#fef08a', tarpColor: 0x994127, roadNodeId: 'bs_s_w' },
  { id: 'PKR-03', area: 'panki_road', category: 'workshop', nameHindi: 'न्यू पलामू ऑटो गैराज', nameEnglish: 'AUTO REPAIR WORKSHOP', x: 422, z: -454, w: 11.6, d: 7.2, h: 5.8, facing: 'N', wallColor: 0xd5d8dc, signBg: '#374151', signFg: '#fde047', tarpColor: 0x4b5563, roadNodeId: 'gla_jct' },
  { id: 'PKR-04', area: 'panki_road', category: 'medical', nameHindi: 'किसान मेडिकल व क्लीनिक', nameEnglish: 'KISAN MEDICAL STORE', x: 440, z: -454, w: 10.6, d: 6.8, h: 5.4, facing: 'N', wallColor: 0xe8eef0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2f6d52, roadNodeId: 'gla_jct' },

  // Baralota North local grocery / convenience shops (south side of bn_s_w entry)
  { id: 'BN-MKT-01', area: 'baralota_north', category: 'grocery', nameHindi: 'उत्तर बारालोटा किराना', nameEnglish: 'NORTH KIRANA STORE', x: 382, z: -656, w: 10.2, d: 6.8, h: 5.6, facing: 'N', wallColor: 0xebe3d3, signBg: '#14532d', signFg: '#fef08a', tarpColor: 0x35694e, roadNodeId: 'bn_s_w' },
  { id: 'BN-MKT-02', area: 'baralota_north', category: 'tea', nameHindi: 'प्रोफेसर कॉलोनी टी पॉइंट', nameEnglish: 'BARALOTA TEA & SNACKS', x: 400, z: -656, w: 10.0, d: 6.6, h: 5.0, facing: 'N', wallColor: 0xede0c5, signBg: '#78350f', signFg: '#fef3c7', tarpColor: 0x995826, roadNodeId: 'bn_s_w' },
  { id: 'BN-MKT-03', area: 'baralota_north', category: 'medical', nameHindi: 'शांति मेडिकल स्टोर', nameEnglish: 'SHANTI MEDICAL STORE', x: 418, z: -656, w: 10.2, d: 6.8, h: 5.8, facing: 'N', wallColor: 0xe7edf0, signBg: '#065f46', signFg: '#ffffff', tarpColor: 0x2c6b56, roadNodeId: 'bn_s_w' },
];

// Exact road segments synchronized with RoadGraph.ts additions
export const BARALOTA_ROADS: BaralotaRoadDef[] = [
  // Panki Road / SH-10 East Corridor (curved approach from Baralota Chowk -> Pokhraha Khurd)
  { id: 'panki_curve_in', name: 'Panki Road / SH-10 Approach', fromNodeId: 'baralota_chowk', toNodeId: 'bs_s_w', ax: 322, az: -450, bx: 368, bz: -468, width: 8.2, kind: 'highway', hasPowerLines: true },
  { id: 'panki_sh10_1', name: 'Panki Road / SH-10 (Baralota South)', fromNodeId: 'bs_s_w', toNodeId: 'gla_jct', ax: 368, az: -468, bx: 466, bz: -468, width: 8.4, kind: 'highway', hasPowerLines: true },
  { id: 'panki_sh10_2', name: 'Panki Road / SH-10 (College Front)', fromNodeId: 'gla_jct', toNodeId: 'hn_s', ax: 466, az: -468, bx: 564, bz: -468, width: 8.4, kind: 'highway', hasPowerLines: true },
  { id: 'panki_sh10_3', name: 'Panki Road / SH-10 (Hanuma Nagar)', fromNodeId: 'hn_s', toNodeId: 'gursuti_w', ax: 564, az: -468, bx: 642, bz: -468, width: 8.2, kind: 'highway', hasPowerLines: true },
  { id: 'panki_bridge', name: 'Gursuti River Bridge (SH-10)', fromNodeId: 'gursuti_w', toNodeId: 'pk_center', ax: 642, az: -468, bx: 694, bz: -468, width: 8.4, kind: 'highway', hasPowerLines: true },
  { id: 'pk_east_spur', name: 'Pokhraha Khurd Village Road', fromNodeId: 'pk_center', toNodeId: 'pk_e', ax: 694, az: -468, bx: 738, bz: -468, width: 5.8, kind: 'residential', hasPowerLines: true },

  // G.L.A. College Road (main north-south avenue linking SH-10 -> Gate -> Baralota North)
  { id: 'gla_rd_1', name: 'G.L.A. College Road South', fromNodeId: 'gla_jct', toNodeId: 'gla_gate', ax: 466, az: -468, bx: 466, bz: -518, width: 6.8, kind: 'arterial', hasPowerLines: true },
  { id: 'gla_rd_2', name: 'G.L.A. College Campus Road', fromNodeId: 'gla_gate', toNodeId: 'pc_e', ax: 466, az: -518, bx: 466, bz: -610, width: 6.4, kind: 'arterial', hasPowerLines: true },
  { id: 'gla_rd_3', name: 'G.L.A. College Road North', fromNodeId: 'pc_e', toNodeId: 'bn_s_c', ax: 466, az: -610, bx: 466, bz: -668, width: 6.4, kind: 'arterial', hasPowerLines: true },

  // College Gate Market approach lane
  { id: 'gla_gate_lane', name: 'College Gate Market Road', fromNodeId: 'gla_gate', toNodeId: 'hn_w', ax: 466, az: -518, bx: 564, bz: -518, width: 5.8, kind: 'market', hasPowerLines: true },

  // Baralota South internal colony network
  { id: 'bs_spine_w', name: 'Baralota South West Road', fromNodeId: 'bs_s_w', toNodeId: 'bs_n_w', ax: 368, az: -468, bx: 368, bz: -564, width: 5.4, kind: 'residential', hasPowerLines: true },
  { id: 'bs_lane1', name: 'Baralota South Gali 1', fromNodeId: 'bs_l2_w', toNodeId: 'bs_l2_e', ax: 368, az: -506, bx: 466, bz: -506, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'bs_lane2', name: 'Baralota South Gali 2', fromNodeId: 'bs_l3_w', toNodeId: 'bs_l3_e', ax: 368, az: -535, bx: 466, bz: -535, width: 4.8, kind: 'lane', hasPowerLines: true },
  { id: 'bs_ring_n', name: 'Baralota South North Road', fromNodeId: 'bs_n_w', toNodeId: 'bs_n_e', ax: 368, az: -564, bx: 466, bz: -564, width: 5.0, kind: 'residential', hasPowerLines: true },

  // Professor Colony shaded residential lane
  { id: 'pc_link_s', name: 'Professor Colony Approach', fromNodeId: 'bs_n_w', toNodeId: 'pc_w', ax: 368, az: -564, bx: 368, bz: -610, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'pc_lane', name: 'Professor Colony Avenue', fromNodeId: 'pc_w', toNodeId: 'pc_e', ax: 368, az: -610, bx: 466, bz: -610, width: 5.2, kind: 'residential', hasPowerLines: true },
  { id: 'pc_link_n', name: 'Professor Colony North Link', fromNodeId: 'pc_w', toNodeId: 'bn_s_w', ax: 368, az: -610, bx: 368, bz: -668, width: 5.2, kind: 'residential', hasPowerLines: true },

  // Baralota North internal colony network
  { id: 'bn_spine_w', name: 'Baralota North West Road', fromNodeId: 'bn_s_w', toNodeId: 'bn_n_w', ax: 368, az: -668, bx: 368, bz: -764, width: 5.4, kind: 'residential', hasPowerLines: true },
  { id: 'bn_spine_c', name: 'Baralota North Main Avenue', fromNodeId: 'bn_s_c', toNodeId: 'bn_n_c', ax: 466, az: -668, bx: 466, bz: -764, width: 6.0, kind: 'arterial', hasPowerLines: true },
  { id: 'bn_spine_e', name: 'Baralota North East Road', fromNodeId: 'bn_s_e', toNodeId: 'bn_n_e', ax: 556, az: -668, bx: 556, bz: -764, width: 5.4, kind: 'residential', hasPowerLines: true },
  { id: 'bn_lane_s', name: 'Baralota North South Road', fromNodeId: 'bn_s_w', toNodeId: 'bn_s_e', ax: 368, az: -668, bx: 556, bz: -668, width: 5.6, kind: 'residential', hasPowerLines: true },
  { id: 'bn_lane_m', name: 'Baralota North Central Gali', fromNodeId: 'bn_m_w', toNodeId: 'bn_m_e', ax: 368, az: -704, bx: 556, bz: -704, width: 5.0, kind: 'lane', hasPowerLines: true },
  { id: 'bn_lane_n', name: 'Baralota North Ring Lane', fromNodeId: 'bn_n_w', toNodeId: 'bn_n_e', ax: 368, az: -764, bx: 556, bz: -764, width: 5.2, kind: 'residential', hasPowerLines: true },

  // Hanuma Nagar & Sports Ground perimeter road
  { id: 'hn_spine_w', name: 'Hanuma Nagar West Road', fromNodeId: 'hn_s', toNodeId: 'hn_nw', ax: 564, az: -468, bx: 564, bz: -564, width: 5.4, kind: 'residential', hasPowerLines: true },
  { id: 'hn_lane_c', name: 'Hanuma Nagar Main Lane', fromNodeId: 'hn_w', toNodeId: 'hn_e', ax: 564, az: -518, bx: 642, bz: -518, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'hn_spine_e', name: 'Gursuti West Bank Road', fromNodeId: 'gursuti_w', toNodeId: 'hn_ne', ax: 642, az: -468, bx: 642, bz: -564, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'hn_north_link', name: 'Hanuma Nagar North Road', fromNodeId: 'hn_nw', toNodeId: 'hn_ne', ax: 564, az: -564, bx: 642, bz: -564, width: 5.0, kind: 'lane', hasPowerLines: true },
  { id: 'hn_to_bn_link', name: 'Sports Ground–Baralota Link', fromNodeId: 'hn_nw', toNodeId: 'bn_s_e', ax: 564, az: -564, bx: 556, bz: -668, width: 5.2, kind: 'residential', hasPowerLines: true },

  // Jonr village link road north from Pokhraha Khurd
  { id: 'pk_to_jonr', name: 'Pokhraha Khurd–Jonr Road', fromNodeId: 'pk_center', toNodeId: 'jn_center', ax: 694, az: -468, bx: 694, bz: -550, width: 5.0, kind: 'residential', hasPowerLines: true },
  { id: 'jonr_lane', name: 'Jonr Village Lane', fromNodeId: 'jn_center', toNodeId: 'jn_e', ax: 694, az: -550, bx: 738, bz: -550, width: 4.8, kind: 'lane', hasPowerLines: true },
];
