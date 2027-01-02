import type {
  DistrictMapConfig,
  FacilityDef,
  HousePlotDef,
  HouseStyle,
  RoadSegmentDef,
  RoofStyle,
  SettlementDef,
} from '../DistrictTypes';

// ==================== 1. SETTLEMENT DEFINITIONS ====================
const SETTLEMENTS: SettlementDef[] = [
  {
    id: 'koyelpur_gram',
    name: 'Koyelpur Gram',
    hindiName: 'कोयलपुर ग्राम',
    kind: 'village',
    cx: 68,
    cz: -292,
    radius: 132,
    source: 'procedural',
    note: 'Procedural rural village (42 unique numbered houses) inspired by Palamu khaprail & concrete settlements.',
  },
  {
    id: 'shanti_vihar_colony',
    name: 'Shanti Vihar Colony',
    hindiName: 'शांति विहार कॉलोनी',
    kind: 'colony',
    cx: -60,
    cz: -206,
    radius: 56,
    source: 'procedural',
    note: 'Procedural gated residential colony (16 unique numbered homes) with entrance arch, guard booth, and central park.',
  },
  {
    id: 'redma_koyelpur_bazaar',
    name: 'Redma–Koyelpur Bazaar',
    hindiName: 'रेडमा–कोयलपुर बाजार',
    kind: 'market',
    cx: 82,
    cz: -168,
    radius: 92,
    source: 'procedural',
    note: 'Procedural market strip (10 unique numbered shops) linking Medininagar north road to NH-39 highway exit.',
  },
];

// ==================== 2. 42 UNIQUE VILLAGE HOUSES (PLM-V-001 .. PLM-V-042) ====================
const VILLAGE_RESIDENTS: [string, string][] = [
  ['Ramesh Verma', 'रमेश वर्मा'],
  ['Suresh Mahto', 'सुरेश महतो'],
  ['Abdul Rahim', 'अब्दुल रहीम'],
  ['Prakash Tiwari', 'प्रकाश तिवारी'],
  ['Sunita Devi', 'सुनीता देवी'],
  ['Manoj Yadav', 'मनोज यादव'],
  ['Farhan Ansari', 'फरहान अंसारी'],
  ['Kavita Singh', 'कविता सिंह'],
  ['Dinesh Oraon', 'दिनेश उराँव'],
  ['Vinod Kumar', 'विनोद कुमार'],
  ['Salimuddin Khan', 'सलीमुद्दीन खान'],
  ['Anita Kumari', 'अनीता कुमारी'],
  ['Ajay Prasad', 'अजय प्रसाद'],
  ['Birendra Saw', 'बीरेन्द्र साव'],
  ['Imran Qureshi', 'इमरान कुरैशी'],
  ['Meera Devi', 'मीरा देवी'],
  ['Santosh Paswan', 'संतोष पासवान'],
  ['Nitesh Pandey', 'नीतेश पांडेय'],
  ['Rehana Begum', 'रेहाना बेगम'],
  ['Ashok Munda', 'अशोक मुंडा'],
  ['Deepak Mishra', 'दीपक मिश्रा'],
  ['Arvind Thakur', 'अरविन्द ठाकुर'],
  ['Nasreen Bano', 'नसरीन बानो'],
  ['Pramod Ram', 'प्रमोद राम'],
  ['Usha Sinha', 'उषा सिन्हा'],
  ['Rajeev Dubey', 'राजीव दुबे'],
  ['Kamlesh Sah', 'कमलेश साह'],
  ['Zafar Alam', 'ज़फ़र आलम'],
  ['Lakshmi Devi', 'लक्ष्मी देवी'],
  ['Sanjay Kerketta', 'संजय केरकेट्टा'],
  ['Harish Sharma', 'हरीश शर्मा'],
  ['Shakil Ahmed', 'शकील अहमद'],
  ['Babita Kumari', 'बबीता कुमारी'],
  ['Naresh Gupta', 'नरेश गुप्ता'],
  ['Shankar Bhagat', 'शंकर भगत'],
  ['Parvez Akhtar', 'परवेज़ अख्तर'],
  ['Geeta Devi', 'गीता देवी'],
  ['Mukesh Singh', 'मुकेश सिंह'],
  ['Ratan Lohra', 'रतन लोहरा'],
  ['Jitendra Rai', 'जितेन्द्र राय'],
  ['Razia Khatoon', 'रज़िया खातून'],
  ['Devendra Narayan', 'देवेन्द्र नारायण'],
];

const VILLAGE_PALETTES: {
  style: HouseStyle;
  roofStyle: RoofStyle;
  wall: number;
  accent: number;
  roof: number;
  floors: number;
  w: number;
  d: number;
}[] = [
  { style: 'khaprail_mud', roofStyle: 'khaprail_sloped', wall: 0xd9be9b, accent: 0x8d5524, roof: 0x9e3f28, floors: 1, w: 8.4, d: 7.4 },
  { style: 'brick_tin', roofStyle: 'tin_sloped', wall: 0xcf8c6c, accent: 0x5c4738, roof: 0x64748b, floors: 1, w: 8.8, d: 7.6 },
  { style: 'concrete_single', roofStyle: 'flat_parapet', wall: 0xf1ead8, accent: 0x2f6f62, roof: 0xd4cdc0, floors: 1, w: 9.2, d: 8.0 },
  { style: 'two_storey_terrace', roofStyle: 'terraced_dual', wall: 0xe6eff5, accent: 0x1d4ed8, roof: 0xcbd5e1, floors: 2, w: 9.6, d: 8.4 },
  { style: 'khaprail_mud', roofStyle: 'khaprail_sloped', wall: 0xe8d5b5, accent: 0x7c2d12, roof: 0x8b3420, floors: 1, w: 9.0, d: 7.2 },
  { style: 'courtyard_haveli', roofStyle: 'flat_parapet', wall: 0xf3dfd0, accent: 0xb45309, roof: 0xa16207, floors: 2, w: 10.6, d: 8.8 },
  { style: 'concrete_single', roofStyle: 'flat_parapet', wall: 0xe4efe2, accent: 0x15803d, roof: 0xc7c2b6, floors: 1, w: 8.6, d: 7.8 },
  { style: 'two_storey_terrace', roofStyle: 'flat_parapet', wall: 0xfdf1d6, accent: 0xc2410c, roof: 0xb8b2a6, floors: 2, w: 9.4, d: 8.2 },
];

// Carefully spaced coordinates strictly OUTSIDE road corridors (road widths 6-9m).
// Village roads sit at:
//   x = -22, 22, 70, 118, 160 (N-S lanes)
//   z = -264, -314, -358 (E-W lanes)
// Every house sits centered inside a block with clear front setback facing its nearest lane!
const VILLAGE_SLOTS: { x: number; z: number; rotY: number; node: string }[] = [
  // Row A: z = -246 (facing NORTH toward z=-264 lane)
  { x: -36, z: -234, rotY: Math.PI, node: 'plm_vlg_w2' },
  { x: -6, z: -246, rotY: Math.PI, node: 'plm_vlg_w2' },
  { x: 9, z: -246, rotY: Math.PI, node: 'plm_vlg_w1' },
  { x: 37, z: -246, rotY: Math.PI, node: 'plm_vlg_w1' },
  { x: 52, z: -246, rotY: Math.PI, node: 'plm_vlg_sq' },
  { x: 88, z: -246, rotY: Math.PI, node: 'plm_vlg_sq' },
  { x: 103, z: -246, rotY: Math.PI, node: 'plm_vlg_e1' },
  { x: 133, z: -246, rotY: Math.PI, node: 'plm_vlg_e1' },
  { x: 148, z: -246, rotY: Math.PI, node: 'plm_vlg_e2' },

  // Row B: z = -280 (facing SOUTH toward z=-264 lane)
  { x: -36, z: -280, rotY: 0, node: 'plm_vlg_w2' },
  { x: -6, z: -280, rotY: 0, node: 'plm_vlg_w2' },
  { x: 9, z: -280, rotY: 0, node: 'plm_vlg_w1' },
  { x: 37, z: -280, rotY: 0, node: 'plm_vlg_w1' },
  { x: 52, z: -280, rotY: 0, node: 'plm_vlg_sq' },
  { x: 88, z: -280, rotY: 0, node: 'plm_vlg_sq' },
  { x: 103, z: -280, rotY: 0, node: 'plm_vlg_e1' },
  { x: 133, z: -280, rotY: 0, node: 'plm_vlg_e1' },
  { x: 148, z: -280, rotY: 0, node: 'plm_vlg_e2' },

  // Row C: z = -298 (facing NORTH toward z=-314 lane)
  { x: -36, z: -298, rotY: Math.PI, node: 'plm_vlg_nw2' },
  { x: -6, z: -298, rotY: Math.PI, node: 'plm_vlg_nw2' },
  { x: 9, z: -298, rotY: Math.PI, node: 'plm_vlg_nw1' },
  { x: 37, z: -298, rotY: Math.PI, node: 'plm_vlg_nw1' },
  { x: 52, z: -298, rotY: Math.PI, node: 'plm_vlg_n1' },
  { x: 88, z: -298, rotY: Math.PI, node: 'plm_vlg_n1' },
  { x: 103, z: -298, rotY: Math.PI, node: 'plm_vlg_ne1' },
  { x: 133, z: -298, rotY: Math.PI, node: 'plm_vlg_ne1' },
  { x: 148, z: -298, rotY: Math.PI, node: 'plm_vlg_ne2' },

  // Row D: z = -332 (facing SOUTH toward z=-314 lane)
  { x: -36, z: -332, rotY: 0, node: 'plm_vlg_nw2' },
  { x: -6, z: -332, rotY: 0, node: 'plm_vlg_nw2' },
  { x: 9, z: -332, rotY: 0, node: 'plm_vlg_nw1' },
  { x: 37, z: -332, rotY: 0, node: 'plm_vlg_nw1' },
  { x: 52, z: -332, rotY: 0, node: 'plm_vlg_n1' },
  { x: 88, z: -332, rotY: 0, node: 'plm_vlg_n1' },
  { x: 103, z: -332, rotY: 0, node: 'plm_vlg_ne1' },
  { x: 133, z: -332, rotY: 0, node: 'plm_vlg_ne1' },
  { x: 148, z: -332, rotY: 0, node: 'plm_vlg_ne2' },

  // Row E: z = -376 (facing SOUTH toward z=-358 north village lane)
  { x: -8, z: -376, rotY: 0, node: 'plm_vlg_nw3' },
  { x: 18, z: -376, rotY: 0, node: 'plm_vlg_nw3' },
  { x: 48, z: -376, rotY: 0, node: 'plm_vlg_n2' },
  { x: 86, z: -376, rotY: 0, node: 'plm_vlg_n2' },
  { x: 112, z: -376, rotY: 0, node: 'plm_vlg_ne3' },
  { x: 140, z: -376, rotY: 0, node: 'plm_vlg_ne3' },
];

const VILLAGE_HOUSES: HousePlotDef[] = VILLAGE_SLOTS.map((slot, idx) => {
  const pal = VILLAGE_PALETTES[idx % VILLAGE_PALETTES.length];
  const [name, hindiName] = VILLAGE_RESIDENTS[idx];
  const num = String(idx + 1).padStart(3, '0');
  const isEnterable = idx === 0 || idx === 21;
  return {
    id: `plm_v_${num}`,
    houseNumber: `PLM-V-${num}`,
    name,
    hindiName,
    settlementId: 'koyelpur_gram',
    style: pal.style,
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: pal.w,
    d: pal.d,
    floors: pal.floors,
    wallColor: pal.wall,
    accentColor: pal.accent,
    roofColor: pal.roof,
    roofStyle: pal.roofStyle,
    hasBalcony: pal.floors >= 2 || idx % 5 === 2,
    hasCompoundWall: idx % 2 === 0 || pal.style === 'courtyard_haveli',
    hasGate: idx % 2 === 0 || pal.style === 'courtyard_haveli',
    hasWaterTank: pal.floors >= 2 || pal.style === 'concrete_single',
    hasParking: idx % 4 === 1,
    enterable: isEnterable,
    roadNodeId: slot.node,
    source: 'procedural',
  };
});

// ==================== 3. 16 CONNECTED RESIDENTIAL COLONY HOMES (PLM-C-001 .. PLM-C-016) ====================
const COLONY_NAMES: [string, string][] = [
  ['Aashirwad Villa', 'आशीर्वाद विला'],
  ['Surya Niwas', 'सूर्य निवास'],
  ['Noor Manzil', 'नूर मंज़िल'],
  ['Shree Sadan', 'श्री सदन'],
  ['Gulmohar House', 'गुलमोहर हाउस'],
  ['Palash Residency', 'पलाश रेजीडेंसी'],
  ['Kaveri Villa', 'कावेरी विला'],
  ['Al-Huda Home', 'अल-हुदा होम'],
  ['Pragati Bhawan', 'प्रगति भवन'],
  ['Aarav Duplex', 'आरव डुप्लेक्स'],
  ['Vansh Cottage', 'वंश कॉटेज'],
  ['Sana Residency', 'सना रेजीडेंसी'],
  ['Mayank Heights', 'मयंक हाइट्स'],
  ['Jannat Villa', 'जन्नत विला'],
  ['Anand Enclave', 'आनंद एन्क्लेव'],
  ['Koyel Heights (Apt)', 'कोयल हाइट्स'],
];

const COLONY_SLOTS: { x: number; z: number; rotY: number; node: string; apt?: boolean }[] = [
  // South row facing NORTH toward z=-206 colony lane
  { x: -102, z: -188, rotY: Math.PI, node: 'plm_col_w' },
  { x: -84, z: -188, rotY: Math.PI, node: 'plm_col_w' },
  { x: -36, z: -188, rotY: Math.PI, node: 'plm_col_e' },
  { x: -18, z: -188, rotY: Math.PI, node: 'plm_col_e' },
  // West wing facing EAST toward x=-96 lane
  { x: -112, z: -206, rotY: Math.PI * 0.5, node: 'plm_col_w' },
  { x: -112, z: -226, rotY: Math.PI * 0.5, node: 'plm_col_w' },
  // East wing facing WEST toward x=-24 lane
  { x: -8, z: -206, rotY: -Math.PI * 0.5, node: 'plm_col_e' },
  { x: -8, z: -226, rotY: -Math.PI * 0.5, node: 'plm_col_e' },
  // Inner park-facing row (south of z=-242) -> skipped so central park stays wide open!
  // North row facing SOUTH toward z=-242 lane (overlooking central green park)
  { x: -102, z: -258, rotY: 0, node: 'plm_col_w' },
  { x: -84, z: -258, rotY: 0, node: 'plm_col_n' },
  { x: -66, z: -264, rotY: 0, node: 'plm_col_n' },
  { x: -48, z: -268, rotY: 0, node: 'plm_col_n' },
  { x: -132, z: -206, rotY: Math.PI * 0.5, node: 'plm_col_w' },
  // Outer west/front annex & corner apartment clear of roads, village, and central park
  { x: -112, z: -242, rotY: Math.PI * 0.5, node: 'plm_col_w' },
  { x: -92, z: -166, rotY: 0, node: 'plm_col_entry' },
  { x: -114, z: -178, rotY: Math.PI * 0.5, node: 'plm_col_entry', apt: true },
];

const COLONY_WALL_COLORS = [0xf4f1ea, 0xe8f0f6, 0xfaefe3, 0xebf3eb, 0xf2ecf7, 0xeef2f6];
const COLONY_ACCENT_COLORS = [0x0f766e, 0x1e40af, 0xb45309, 0x15803d, 0x6d28d9, 0x334155];

const COLONY_HOUSES: HousePlotDef[] = COLONY_SLOTS.map((slot, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  const [name, hindiName] = COLONY_NAMES[idx];
  return {
    id: `plm_c_${num}`,
    houseNumber: `PLM-C-${num}`,
    name,
    hindiName,
    settlementId: 'shanti_vihar_colony',
    style: slot.apt ? 'colony_apartment' : 'colony_duplex',
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: slot.apt ? 11.4 : 9.4,
    d: slot.apt ? 9.2 : 8.2,
    floors: slot.apt ? 3 : 2,
    wallColor: COLONY_WALL_COLORS[idx % COLONY_WALL_COLORS.length],
    accentColor: COLONY_ACCENT_COLORS[idx % COLONY_ACCENT_COLORS.length],
    roofColor: 0xc8c3b8,
    roofStyle: 'flat_parapet',
    hasBalcony: true,
    hasCompoundWall: true,
    hasGate: true,
    hasWaterTank: true,
    hasParking: true,
    enterable: idx === 0,
    roadNodeId: slot.node,
    source: 'procedural',
  };
});

// ==================== 4. 10 MARKET SHOPS (PLM-M-001 .. PLM-M-010) ====================
const MARKET_SPECS: { x: number; z: number; rotY: number; name: string; hindi: string; cat: string; wall: number; accent: number; node: string }[] = [
  { x: 16, z: -152, rotY: Math.PI, name: 'Koyel Kirana Mart', hindi: 'कोयल किराना मार्ट', cat: 'Grocery', wall: 0xf4ecd8, accent: 0x15803d, node: 'plm_mkt_w' },
  { x: 34, z: -152, rotY: Math.PI, name: 'Jharkhand Medical', hindi: 'झारखंड मेडिकल स्टोर', cat: 'Pharmacy', wall: 0xeaf4f8, accent: 0x0284c7, node: 'plm_mkt_w' },
  { x: 52, z: -152, rotY: Math.PI, name: 'Redma Chai & Sweets', hindi: 'रेडमा चाय व मिष्ठान', cat: 'Cafe', wall: 0xfdf2dc, accent: 0xc2410c, node: 'plm_mkt_c' },
  { x: 88, z: -152, rotY: Math.PI, name: 'Palamu Hardware', hindi: 'पलामू हार्डवेयर व पेंट्स', cat: 'Hardware', wall: 0xeceae4, accent: 0xb91c1c, node: 'plm_mkt_c' },
  { x: 106, z: -152, rotY: Math.PI, name: 'Sana Textiles', hindi: 'सना वस्त्रालय', cat: 'Clothing', wall: 0xf8e7ef, accent: 0x9d174d, node: 'plm_mkt_e' },
  { x: 16, z: -184, rotY: 0, name: 'Star Mobile Hub', hindi: 'स्टार मोबाइल रिपेयर', cat: 'Electronics', wall: 0xe8edf5, accent: 0x1d4ed8, node: 'plm_mkt_w' },
  { x: 34, z: -184, rotY: 0, name: 'Fresh Bakery & Milk', hindi: 'फ्रेश बेकरी व डेयरी', cat: 'Bakery', wall: 0xfff5e0, accent: 0xd97706, node: 'plm_mkt_w' },
  { x: 52, z: -184, rotY: 0, name: 'Modern Salon', hindi: 'मॉडर्न हेयर सैलून', cat: 'Salon', wall: 0xf1f5f9, accent: 0x334155, node: 'plm_mkt_c' },
  { x: 88, z: -184, rotY: 0, name: 'Vidya Books & Print', hindi: 'विद्या पुस्तक भंडार', cat: 'Stationery', wall: 0xedf6ea, accent: 0x166534, node: 'plm_mkt_c' },
  { x: 140, z: -184, rotY: 0, name: 'NH Auto Spares', hindi: 'एनएच ऑटो पार्ट्स', cat: 'Auto Parts', wall: 0xede9e3, accent: 0xea580c, node: 'plm_mkt_e' },
];

const MARKET_SHOPS: HousePlotDef[] = MARKET_SPECS.map((s, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return {
    id: `plm_m_${num}`,
    houseNumber: `PLM-M-${num}`,
    name: s.name,
    hindiName: s.hindi,
    settlementId: 'redma_koyelpur_bazaar',
    style: 'market_shop',
    x: s.x,
    z: s.z,
    rotY: s.rotY,
    w: 11.2,
    d: 8.6,
    floors: idx % 2 === 0 ? 2 : 1,
    wallColor: s.wall,
    accentColor: s.accent,
    roofColor: 0xbcb8ae,
    roofStyle: 'flat_parapet',
    hasBalcony: idx % 2 === 0,
    hasCompoundWall: false,
    hasGate: false,
    hasWaterTank: true,
    hasParking: true,
    enterable: false,
    roadNodeId: s.node,
    shopCategory: s.cat,
    source: 'procedural',
  };
});

// ==================== 5. ROADS ====================
const ROADS: RoadSegmentDef[] = [
  // Shanti Vihar Colony internal paved lanes
  { id: 'r_col_entry', fromNodeId: 'plm_col_entry', toNodeId: 'plm_col_c', surface: 'colony_lane', width: 7.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_col_wc', fromNodeId: 'plm_col_w', toNodeId: 'plm_col_c', surface: 'colony_lane', width: 6.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_col_ce', fromNodeId: 'plm_col_c', toNodeId: 'plm_col_e', surface: 'colony_lane', width: 6.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_col_wn', fromNodeId: 'plm_col_w', toNodeId: 'plm_col_n', surface: 'colony_lane', width: 6.2, hasCurbs: true },
  { id: 'r_col_cn', fromNodeId: 'plm_col_c', toNodeId: 'plm_col_n', surface: 'colony_lane', width: 6.2, hasCurbs: true },
  { id: 'r_col_en', fromNodeId: 'plm_col_e', toNodeId: 'plm_col_n', surface: 'colony_lane', width: 6.2, hasCurbs: true },
  { id: 'r_col_g70', fromNodeId: 'g_-70_-120', toNodeId: 'plm_col_entry', surface: 'paved_town', width: 9.0, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_col_g120', fromNodeId: 'g_-120_-120', toNodeId: 'plm_col_entry', surface: 'paved_town', width: 8.6, hasCurbs: true, hasStreetLamps: true },

  // Redma–Koyelpur Bazaar main market road + Highway NH-39 connector
  { id: 'r_mkt_col', fromNodeId: 'plm_col_entry', toNodeId: 'plm_mkt_w', surface: 'paved_town', width: 10.2, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_mkt_g0', fromNodeId: 'g_0_-120', toNodeId: 'plm_mkt_w', surface: 'paved_town', width: 10.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_mkt_wc', fromNodeId: 'plm_mkt_w', toNodeId: 'plm_mkt_c', surface: 'paved_town', width: 11.4, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_mkt_g70', fromNodeId: 'g_70_-120', toNodeId: 'plm_mkt_c', surface: 'paved_town', width: 10.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_mkt_ce', fromNodeId: 'plm_mkt_c', toNodeId: 'plm_mkt_e', surface: 'paved_town', width: 11.4, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_mkt_g120', fromNodeId: 'g_120_-120', toNodeId: 'plm_mkt_e', surface: 'paved_town', width: 10.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_mkt_ehw', fromNodeId: 'plm_mkt_e', toNodeId: 'plm_mkt_hw', surface: 'paved_town', width: 11.0, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_mkt_east', fromNodeId: 'east_n120', toNodeId: 'plm_mkt_hw', surface: 'paved_town', width: 10.6, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_hw_conn1', fromNodeId: 'plm_mkt_hw', toNodeId: 'plm_hw_conn', surface: 'highway', width: 12.2, hasDivider: true, hasCurbs: true, hasStreetLamps: true },
  { id: 'r_hw_conn2', fromNodeId: 'plm_hw_conn', toNodeId: 'hw_palamu_exit', surface: 'highway', width: 12.2, hasDivider: true, hasCurbs: true, hasStreetLamps: true },

  // Koyelpur Gram village main paved spine + inner kharanja/dirt lanes
  { id: 'r_vlg_gate', fromNodeId: 'plm_mkt_c', toNodeId: 'plm_vlg_gate', surface: 'village_paved', width: 8.6, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_vlg_spine1', fromNodeId: 'plm_vlg_gate', toNodeId: 'plm_vlg_sq', surface: 'village_paved', width: 8.2, hasStreetLamps: true, hasPowerLines: true },
  { id: 'r_vlg_col_lnk', fromNodeId: 'plm_col_n', toNodeId: 'plm_vlg_w2', surface: 'village_paved', width: 6.8, hasStreetLamps: true },
  { id: 'r_vlg_w21', fromNodeId: 'plm_vlg_w2', toNodeId: 'plm_vlg_w1', surface: 'village_dirt', width: 6.2 },
  { id: 'r_vlg_w1sq', fromNodeId: 'plm_vlg_w1', toNodeId: 'plm_vlg_sq', surface: 'village_paved', width: 6.6, hasPowerLines: true },
  { id: 'r_vlg_sqe1', fromNodeId: 'plm_vlg_sq', toNodeId: 'plm_vlg_e1', surface: 'village_paved', width: 6.6, hasPowerLines: true },
  { id: 'r_vlg_e12', fromNodeId: 'plm_vlg_e1', toNodeId: 'plm_vlg_e2', surface: 'village_dirt', width: 6.2 },
  { id: 'r_vlg_e2hw', fromNodeId: 'plm_vlg_e2', toNodeId: 'plm_mkt_hw', surface: 'village_paved', width: 7.4, hasStreetLamps: true },
  { id: 'r_vlg_ns_w2', fromNodeId: 'plm_vlg_w2', toNodeId: 'plm_vlg_nw2', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_ns_w1', fromNodeId: 'plm_vlg_w1', toNodeId: 'plm_vlg_nw1', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_ns_c', fromNodeId: 'plm_vlg_sq', toNodeId: 'plm_vlg_n1', surface: 'village_paved', width: 6.8, hasStreetLamps: true },
  { id: 'r_vlg_ns_e1', fromNodeId: 'plm_vlg_e1', toNodeId: 'plm_vlg_ne1', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_ns_e2', fromNodeId: 'plm_vlg_e2', toNodeId: 'plm_vlg_ne2', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_ew_nw', fromNodeId: 'plm_vlg_nw2', toNodeId: 'plm_vlg_nw1', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_ew_nc1', fromNodeId: 'plm_vlg_nw1', toNodeId: 'plm_vlg_n1', surface: 'village_paved', width: 6.2, hasPowerLines: true },
  { id: 'r_vlg_ew_nc2', fromNodeId: 'plm_vlg_n1', toNodeId: 'plm_vlg_ne1', surface: 'village_paved', width: 6.2, hasPowerLines: true },
  { id: 'r_vlg_ew_ne', fromNodeId: 'plm_vlg_ne1', toNodeId: 'plm_vlg_ne2', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_nn_w', fromNodeId: 'plm_vlg_nw2', toNodeId: 'plm_vlg_nw3', surface: 'village_dirt', width: 5.6 },
  { id: 'r_vlg_nn_c', fromNodeId: 'plm_vlg_n1', toNodeId: 'plm_vlg_n2', surface: 'village_paved', width: 6.2 },
  { id: 'r_vlg_nn_e', fromNodeId: 'plm_vlg_ne1', toNodeId: 'plm_vlg_ne3', surface: 'village_dirt', width: 5.6 },
  { id: 'r_vlg_top_w', fromNodeId: 'plm_vlg_nw3', toNodeId: 'plm_vlg_n2', surface: 'village_dirt', width: 5.8 },
  { id: 'r_vlg_top_e', fromNodeId: 'plm_vlg_n2', toNodeId: 'plm_vlg_ne3', surface: 'village_dirt', width: 5.8 },
];

// ==================== 6. FACILITIES (SCHOOL, TEMPLE, MOSQUE, POND, PARK, ARCHES) ====================
const FACILITIES: FacilityDef[] = [
  // Shanti Vihar Colony
  { id: 'f_col_arch', name: 'SHANTI VIHAR COLONY', hindiName: 'शांति विहार कॉलोनी · पलामू', kind: 'arch_gate', x: -60, z: -179, w: 12.5, d: 1.6, roadNodeId: 'plm_col_entry' },
  { id: 'f_col_guard', name: 'Security Cabin', hindiName: 'सुरक्षा चौकी', kind: 'guard_booth', x: -68.5, z: -181, w: 3.4, d: 3.0, roadNodeId: 'plm_col_entry' },
  { id: 'f_col_park', name: 'Central Colony Park', hindiName: 'सेंट्रल कॉलोनी पार्क', kind: 'park', x: -60, z: -224, w: 28, d: 20, roadNodeId: 'plm_col_c' },

  // Koyelpur Gram Village
  { id: 'f_vlg_arch', name: 'KOYELPUR GRAM', hindiName: 'कोयलपुर ग्राम · आपका स्वागत है', kind: 'arch_gate', x: 70, z: -214, w: 13.0, d: 1.6, roadNodeId: 'plm_vlg_gate' },
  { id: 'f_vlg_pond', name: 'Koyelpur Talab', hindiName: 'कोयलपुर तालाब', kind: 'pond', x: 186, z: -292, w: 34, d: 44, roadNodeId: 'plm_vlg_ne2' },
  { id: 'f_vlg_school', name: 'Govt. Primary School', hindiName: 'राजकीय प्राथमिक विद्यालय', kind: 'school', x: 184, z: -346, w: 18, d: 10, rotY: -Math.PI * 0.5, roadNodeId: 'plm_vlg_ne2' },
  { id: 'f_vlg_temple', name: 'Gram Devi Mandir', hindiName: 'ग्राम देवी मंदिर', kind: 'temple', x: 84, z: -234, w: 11, d: 10, rotY: -Math.PI * 0.5, roadNodeId: 'plm_vlg_gate' },
  { id: 'f_vlg_mosque', name: 'Koyelpur Jama Masjid', hindiName: 'कोयलपुर जामा मस्जिद', kind: 'mosque', x: -62, z: -314, w: 12, d: 10, rotY: Math.PI * 0.5, roadNodeId: 'plm_vlg_nw2' },
  { id: 'f_vlg_tea', name: 'Bargad Chai Stall', hindiName: 'बरगद चाय दुकान', kind: 'tea_stall', x: 56, z: -252, w: 4.5, d: 3.4, rotY: 0, roadNodeId: 'plm_vlg_sq' },
  { id: 'f_vlg_well', name: 'Village Well & Handpump', hindiName: 'पंचायत कुआँ व चापाकल', kind: 'well', x: 84, z: -252, w: 3.6, d: 3.6, roadNodeId: 'plm_vlg_sq' },
  { id: 'f_vlg_bus', name: 'Koyelpur Bus Stop', hindiName: 'कोयलपुर बस स्टॉप', kind: 'bus_stop', x: 132, z: -156, w: 7.2, d: 3.0, rotY: Math.PI, roadNodeId: 'plm_mkt_e' },

  // Lush Paddy Field Terraces surrounding village perimeter
  { id: 'f_paddy_nw', name: 'Paddy Field NW', hindiName: 'धान के खेत', kind: 'paddy_field', x: -78, z: -358, w: 38, d: 30 },
  { id: 'f_paddy_w', name: 'Paddy Field W', hindiName: 'धान के खेत', kind: 'paddy_field', x: -76, z: -278, w: 34, d: 28 },
  { id: 'f_paddy_ne', name: 'Paddy Field NE', hindiName: 'धान के खेत', kind: 'paddy_field', x: 186, z: -386, w: 40, d: 28 },
  { id: 'f_paddy_e', name: 'Paddy Field E', hindiName: 'धान के खेत', kind: 'paddy_field', x: 188, z: -232, w: 34, d: 32 },
  { id: 'f_paddy_n1', name: 'Paddy Field N1', hindiName: 'धान के खेत', kind: 'paddy_field', x: 22, z: -412, w: 54, d: 26 },
  { id: 'f_paddy_n2', name: 'Paddy Field N2', hindiName: 'धान के खेत', kind: 'paddy_field', x: 112, z: -412, w: 54, d: 26 },
];

export const PALAMU_DISTRICT_CONFIG: DistrictMapConfig = {
  id: 'palamu',
  name: 'Palamu',
  hindiName: 'पलामू',
  division: 'Palamu',
  headquarters: 'Medininagar (Daltonganj)',
  status: 'complete',
  priorityTier: 1,
  bounds: { minX: -185, maxX: 245, minZ: -440, maxZ: 360 },
  spawn: { x: 0, z: 0, yaw: 0 },
  attribution: {
    referenceSource: 'osm_reference',
    refLat: 24.0398,
    refLng: 84.0748,
    attributionNote:
      'Medininagar/Daltonganj & North Koel orientation inspired by public OpenStreetMap reference. Koyelpur Gram (42 houses), Shanti Vihar Colony (16 homes), and Bazaar shops (10) are procedural fictional representations.',
  },
  settlements: SETTLEMENTS,
  houses: [...VILLAGE_HOUSES, ...COLONY_HOUSES, ...MARKET_SHOPS],
  roads: ROADS,
  facilities: FACILITIES,
  existingLandmarkIds: [
    'redma',
    'chhahamuhan',
    'sadiq',
    'market',
    'heritage_sq',
    'south_redma',
    'railway',
    'bus_stand',
    'petrol_pump',
    'hospital',
    'police',
    'colony',
    'school',
    'restaurant',
    'shopping',
    'shops',
    'river',
    'dto_showroom',
    'personal_house',
    'car_wash',
    'auto_service',
    'savi_chowk',
    'shanti_niketan',
    'betla_park',
    'palamu_fort',
  ],
  checklist: [
    { id: 'plm_city', label: 'Medininagar, Redma, chowks & North Koel Riverfront', done: true, detail: 'Existing core city, DTO showroom, personal villa, Shanti Niketan (12 homes) preserved.' },
    { id: 'plm_village_42', label: 'Playable village with 40+ unique numbered houses', done: true, detail: 'Koyelpur Gram built with 42 unique numbered & named houses (PLM-V-001..042), colliders, compound walls, pond, school, temple, mosque & paddy fields.' },
    { id: 'plm_colony_16', label: 'Connected residential colony with park & guard gate', done: true, detail: 'Shanti Vihar Colony built with 16 numbered homes (PLM-C-001..016), entrance arch, security cabin & central green park.' },
    { id: 'plm_market_10', label: 'Upgraded town market strip & overhead power lines', done: true, detail: 'Redma–Koyelpur Bazaar built with 10 numbered shops (PLM-M-001..010), awnings, signage & bus stop.' },
    { id: 'plm_hw_link', label: 'Highway connection to NH-39 corridor', done: true, detail: 'Connected seamlessly via plm_mkt_hw -> plm_hw_conn -> hw_palamu_exit.' },
    { id: 'plm_validation', label: 'Automated validation (IDs, roads, bounds, colliders)', done: true, detail: 'Verified by scripts/validate_districts.ts.' },
  ],
};
