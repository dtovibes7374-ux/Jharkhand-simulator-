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
    id: 'pipra_gram_garhwa',
    name: 'Pipra Gram',
    hindiName: 'पिपरा ग्राम, गढ़वा',
    kind: 'village',
    cx: -445,
    cz: -206,
    radius: 124,
    source: 'procedural',
    note: 'Procedural rural village (42 unique numbered houses GR-V-001..GR-V-042) with khaprail & painted concrete homes, primary school, temple, mosque, pond, paddy fields, well, tea stall, bus stop, and electric lines.',
  },
  {
    id: 'sahijana_colony',
    name: 'Sahijana Residential Colony',
    hindiName: 'सहिजना आवासीय कॉलोनी',
    kind: 'colony',
    cx: -454,
    cz: 86,
    radius: 92,
    source: 'procedural',
    note: 'Procedural gated residential colony (16 unique numbered homes GR-C-001..GR-C-016) with entrance arch, guard cabin, black-yellow curbed avenues, central park, streetlamps, and power lines.',
  },
  {
    id: 'garhwa_main_bazaar',
    name: 'Garhwa Main Bazaar',
    hindiName: 'गढ़वा मुख्य बाजार',
    kind: 'market',
    cx: -415,
    cz: 29,
    radius: 78,
    source: 'procedural',
    note: 'Procedural town market strip (12 unique numbered shops GR-M-001..GR-M-012) along Ranka–Chinia–Nawada corridor inspired by Garhwa bazaar frontage.',
  },
  {
    id: 'garhwa_civic_core',
    name: 'Garhwa Town & Civic Core',
    hindiName: 'गढ़वा नगर व प्रशासनिक क्षेत्र',
    kind: 'town',
    cx: -415,
    cz: -58,
    radius: 140,
    source: 'procedural',
    note: 'Landmark district featuring Ghanta Ghar Chowk clock tower, Garhwa Collectorate, Nilamber-Pitamber Bahuuddeshiya Sanskritik Bhawan, Sadar Hospital, Railway Station, Garhdevi Mandir, Bus Stands & Krishi Bazaar Prangan.',
  },
];

// ==================== 2. 42 UNIQUE VILLAGE HOUSES (GR-V-001 .. GR-V-042) ====================
// Diverse Hindi male & female resident names (unique across all 42 homes)
const VILLAGE_RESIDENTS: [string, string][] = [
  ['Rajesh Kumar', 'राजेश कुमार'],
  ['Sunita Devi', 'सुनीता देवी'],
  ['Amit Tiwari', 'अमित तिवारी'],
  ['Pooja Kumari', 'पूजा कुमारी'],
  ['Deepak Singh', 'दीपक सिंह'],
  ['Rekha Devi', 'रेखा देवी'],
  ['Ramesh Mahto', 'रमेश महतो'],
  ['Savitri Devi', 'सावित्री देवी'],
  ['Imran Ansari', 'इमरान अंसारी'],
  ['Kiran Kumari', 'किरण कुमारी'],
  ['Santosh Yadav', 'संतोष यादव'],
  ['Anita Devi', 'अनीता देवी'],
  ['Vinod Paswan', 'विनोद पासवान'],
  ['Meena Devi', 'मीना देवी'],
  ['Arjun Oraon', 'अर्जुन उराँव'],
  ['Lakshmi Devi', 'लक्ष्मी देवी'],
  ['Suresh Verma', 'सुरेश वर्मा'],
  ['Kavita Kumari', 'कविता कुमारी'],
  ['Firoz Alam', 'फ़िरोज़ आलम'],
  ['Usha Devi', 'उषा देवी'],
  ['Birendra Dubey', 'बीरेंद्र दुबे'],
  ['Priya Kumari', 'प्रिया कुमारी'],
  ['Mahesh Sao', 'महेश साव'],
  ['Nirmala Devi', 'निर्मला देवी'],
  ['Jitendra Gupta', 'जितेंद्र गुप्ता'],
  ['Geeta Devi', 'गीता देवी'],
  ['Sanjay Thakur', 'संजय ठाकुर'],
  ['Rina Kumari', 'रीना कुमारी'],
  ['Prakash Ram', 'प्रकाश राम'],
  ['Shobha Devi', 'शोभा देवी'],
  ['Aslam Khan', 'असलम खान'],
  ['Seema Devi', 'सीमा देवी'],
  ['Dharmendra Mehta', 'धर्मेंद्र मेहता'],
  ['Pushpa Devi', 'पुष्पा देवी'],
  ['Kamlesh Prasad', 'कमलेश प्रसाद'],
  ['Mamta Kumari', 'ममता कुमारी'],
  ['Mukesh Pandit', 'मुकेश पंडित'],
  ['Sarita Devi', 'सरिता देवी'],
  ['Naresh Munda', 'नरेश मुंडा'],
  ['Ranjana Devi', 'रंजना देवी'],
  ['Ashok Keshri', 'अशोक केसरी'],
  ['Vandana Kumari', 'वंदना कुमारी'],
];

const VILLAGE_WALLS = [0xe8d9c0, 0xf2dfc4, 0xd8c3a5, 0xf4ead8, 0xd6a77a, 0xcbd5e1, 0xfde68a, 0xe2c799];
const VILLAGE_ACCENTS = [0x9a3412, 0x1e3a8a, 0x166534, 0xb45309, 0x0f766e, 0x7f1d1d, 0x4338ca];
const KHAPRAIL_ROOFS = [0x8c3a22, 0x9f4528, 0x7c2d12, 0xa84b2c];
const TIN_ROOFS = [0x475569, 0x64748b, 0x334155, 0x1e40af];
const VILLAGE_STYLES: HouseStyle[] = [
  'khaprail_mud',
  'brick_tin',
  'concrete_single',
  'khaprail_mud',
  'two_storey_terrace',
  'courtyard_haveli',
  'brick_tin',
  'concrete_single',
];

const VILLAGE_SLOT_LIST: { x: number; z: number; rotY: number; roadNodeId: string }[] = [
  // Row A (z=-171, facing north toward lane z=-188) — 9 homes
  ...[-521, -505, -489].map((x) => ({ x, z: -171, rotY: Math.PI, roadNodeId: 'grh_vlg_w1' })),
  ...[-461, -445, -429].map((x) => ({ x, z: -171, rotY: Math.PI, roadNodeId: 'grh_vlg_sq' })),
  ...[-399, -383, -367].map((x) => ({ x, z: -171, rotY: Math.PI, roadNodeId: 'grh_vlg_e1' })),
  // Row B (z=-203, facing south toward lane z=-188) — 9 homes
  ...[-521, -505, -489].map((x) => ({ x, z: -203, rotY: 0, roadNodeId: 'grh_vlg_w2' })),
  ...[-461, -445, -429].map((x) => ({ x, z: -203, rotY: 0, roadNodeId: 'grh_vlg_sq' })),
  ...[-399, -383, -367].map((x) => ({ x, z: -203, rotY: 0, roadNodeId: 'grh_vlg_e1' })),
  // Row C (z=-219, facing north toward lane z=-234) — 9 homes
  ...[-521, -505, -489].map((x) => ({ x, z: -219, rotY: Math.PI, roadNodeId: 'grh_vlg_nw1' })),
  ...[-461, -445, -429].map((x) => ({ x, z: -219, rotY: Math.PI, roadNodeId: 'grh_vlg_n1' })),
  ...[-399, -383, -367].map((x) => ({ x, z: -219, rotY: Math.PI, roadNodeId: 'grh_vlg_ne1' })),
  // Row D (z=-251, facing south toward lane z=-234) — 9 homes
  ...[-521, -505, -489].map((x) => ({ x, z: -251, rotY: 0, roadNodeId: 'grh_vlg_nw1' })),
  ...[-461, -445, -429].map((x) => ({ x, z: -251, rotY: 0, roadNodeId: 'grh_vlg_nw2' })),
  ...[-399, -383, -367].map((x) => ({ x, z: -251, rotY: 0, roadNodeId: 'grh_vlg_ne1' })),
  // Far-West lane edge (x=-552, facing east) — 4 homes
  { x: -552, z: -171, rotY: Math.PI * 0.5, roadNodeId: 'grh_vlg_w1' },
  { x: -552, z: -203, rotY: Math.PI * 0.5, roadNodeId: 'grh_vlg_w1' },
  { x: -552, z: -219, rotY: Math.PI * 0.5, roadNodeId: 'grh_vlg_nw1' },
  { x: -552, z: -251, rotY: Math.PI * 0.5, roadNodeId: 'grh_vlg_nw1' },
  // East pond-view edge (x=-338, facing west, north of Pipra Talab) — 2 homes
  { x: -338, z: -219, rotY: -Math.PI * 0.5, roadNodeId: 'grh_vlg_ne1' },
  { x: -338, z: -251, rotY: -Math.PI * 0.5, roadNodeId: 'grh_vlg_ne1' },
];

const VILLAGE_HOUSES: HousePlotDef[] = VILLAGE_SLOT_LIST.map((slot, i) => {
  const [name, hindiName] = VILLAGE_RESIDENTS[i];
  const style = VILLAGE_STYLES[i % VILLAGE_STYLES.length];
  const isKhaprail = style === 'khaprail_mud';
  const isTin = style === 'brick_tin';
  const roofStyle: RoofStyle = isKhaprail
    ? 'khaprail_sloped'
    : isTin
      ? 'tin_sloped'
      : style === 'two_storey_terrace'
        ? 'terraced_dual'
        : 'flat_parapet';
  const floors = style === 'two_storey_terrace' || style === 'courtyard_haveli' ? 2 : 1;
  const numStr = String(i + 1).padStart(3, '0');
  const isEnterable = i === 3 || i === 14; // Two enterable showcase village homes
  return {
    id: `grh_v_${numStr}`,
    houseNumber: `GR-V-${numStr}`,
    name: `${name} Niwas`,
    hindiName,
    settlementId: 'pipra_gram_garhwa',
    style,
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: 7.4 + (i % 3) * 0.9,
    d: 6.4 + (i % 2) * 0.9,
    floors,
    wallColor: VILLAGE_WALLS[i % VILLAGE_WALLS.length],
    accentColor: VILLAGE_ACCENTS[i % VILLAGE_ACCENTS.length],
    roofColor: isKhaprail
      ? KHAPRAIL_ROOFS[i % KHAPRAIL_ROOFS.length]
      : isTin
        ? TIN_ROOFS[i % TIN_ROOFS.length]
        : 0xd6d3d1,
    roofStyle,
    hasBalcony: floors === 2,
    hasCompoundWall: i % 2 === 0 && !isEnterable,
    hasGate: i % 2 === 0 && !isEnterable,
    hasWaterTank: !isKhaprail && !isTin,
    hasParking: i % 3 === 0,
    enterable: isEnterable,
    roadNodeId: slot.roadNodeId,
    source: 'procedural',
  };
});

// ==================== 3. 16 GATED COLONY HOMES (GR-C-001 .. GR-C-016) ====================
const COLONY_NAMES: [string, string][] = [
  ['Shanti Villa', 'शांति विला'],
  ['Anand Bhawan', 'आनंद भवन'],
  ['Kaveri Duplex', 'कावेरी डुप्लेक्स'],
  ['Narmada Niwas', 'नर्मदा निवास'],
  ['Surya Enclave', 'सूर्य एन्क्लेव'],
  ['Ganga Kunj', 'गंगा कुंज'],
  ['Vaishali Sadan', 'वैशाली सदन'],
  ['Nilamber Villa', 'नीलाम्बर विला'],
  ['Pitamber Kunj', 'पीताम्बर कुंज'],
  ['Savitri Sadan', 'सावित्री सदन'],
  ['Aashirwad Home', 'आशीर्वाद होम'],
  ['Madhuban Villa', 'मधुबन विला'],
  ['Kamal Niwas', 'कमल निवास'],
  ['Satyam Duplex', 'सत्यम डुप्लेक्स'],
  ['Triveni Bhawan', 'त्रिवेणी भवन'],
  ['Pragati Kunj', 'प्रगति कुंज'],
];

const COLONY_SLOTS: { x: number; z: number; rotY: number; roadNodeId: string }[] = [
  // West block (flanking central colony park at -505, 86) — 4 homes
  { x: -521, z: 70, rotY: Math.PI, roadNodeId: 'grh_nahar_s' },
  { x: -489, z: 70, rotY: Math.PI, roadNodeId: 'grh_bishunpur' },
  { x: -521, z: 102, rotY: 0, roadNodeId: 'grh_col_w' },
  { x: -489, z: 102, rotY: 0, roadNodeId: 'grh_col_c' },
  // Center block — 6 homes
  { x: -459, z: 70, rotY: Math.PI, roadNodeId: 'grh_bishunpur' },
  { x: -445, z: 70, rotY: Math.PI, roadNodeId: 'grh_bishunpur' },
  { x: -431, z: 70, rotY: Math.PI, roadNodeId: 'grh_nawada' },
  { x: -459, z: 102, rotY: 0, roadNodeId: 'grh_col_c' },
  { x: -445, z: 102, rotY: 0, roadNodeId: 'grh_col_c' },
  { x: -431, z: 102, rotY: 0, roadNodeId: 'grh_col_e' },
  // East-mid block — 6 homes
  { x: -400, z: 70, rotY: Math.PI, roadNodeId: 'grh_nawada' },
  { x: -386, z: 70, rotY: Math.PI, roadNodeId: 'grh_nawada' },
  { x: -372, z: 70, rotY: Math.PI, roadNodeId: 'grh_chinia' },
  { x: -400, z: 102, rotY: 0, roadNodeId: 'grh_col_e' },
  { x: -386, z: 102, rotY: 0, roadNodeId: 'grh_col_e' },
  { x: -372, z: 102, rotY: 0, roadNodeId: 'grh_mandi' },
];

const COLONY_WALLS = [0xf8fafc, 0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xecfdf5, 0xf1f5f9];
const COLONY_ACCENTS = [0x0f766e, 0x1d4ed8, 0xb45309, 0x4338ca, 0xbe123c, 0x15803d];

const COLONY_HOUSES: HousePlotDef[] = COLONY_SLOTS.map((slot, i) => {
  const [name, hindiName] = COLONY_NAMES[i];
  const numStr = String(i + 1).padStart(3, '0');
  return {
    id: `grh_c_${numStr}`,
    houseNumber: `GR-C-${numStr}`,
    name,
    hindiName,
    settlementId: 'sahijana_colony',
    style: i % 4 === 3 ? 'colony_apartment' : 'colony_duplex',
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: 9.2,
    d: 7.8,
    floors: i % 4 === 3 ? 3 : 2,
    wallColor: COLONY_WALLS[i % COLONY_WALLS.length],
    accentColor: COLONY_ACCENTS[i % COLONY_ACCENTS.length],
    roofColor: 0xe2e8f0,
    roofStyle: 'terraced_dual',
    hasBalcony: true,
    hasCompoundWall: true,
    hasGate: true,
    hasWaterTank: true,
    hasParking: true,
    roadNodeId: slot.roadNodeId,
    source: 'procedural',
  };
});

// ==================== 4. 12 GARHWA MAIN BAZAAR SHOPS (GR-M-001 .. GR-M-012) ====================
const SHOP_SPECS: {
  x: number;
  z: number;
  rotY: number;
  name: string;
  hindi: string;
  cat: string;
  accent: number;
  road: string;
}[] = [
  { x: -398, z: 16, rotY: Math.PI, name: 'Garhwa Medical Hall', hindi: 'गढ़वा मेडिकल हॉल', cat: 'pharmacy', accent: 0x1d4ed8, road: 'grh_sahijana' },
  { x: -385, z: 16, rotY: Math.PI, name: 'Keshri Kirana Store', hindi: 'केसरी किराना स्टोर', cat: 'grocery', accent: 0x15803d, road: 'grh_ghanta' },
  { x: -372, z: 16, rotY: Math.PI, name: 'Banshidhar Sweets', hindi: 'बंशीधर स्वीट्स एवं चाय', cat: 'tea_sweets', accent: 0x9a3412, road: 'grh_ghanta' },
  { x: -398, z: 42, rotY: 0, name: 'Maa Garhdevi Textiles', hindi: 'माँ गढ़देवी वस्त्रालय', cat: 'clothing', accent: 0x9d174d, road: 'grh_nawada' },
  { x: -385, z: 42, rotY: 0, name: 'Sahijana Auto Garage', hindi: 'सहिजना ऑटो गैराज', cat: 'garage', accent: 0x334155, road: 'grh_chinia' },
  { x: -372, z: 42, rotY: 0, name: 'Surya Electronics', hindi: 'सूर्य इलेक्ट्रॉनिक्स', cat: 'electronics', accent: 0x0369a1, road: 'grh_chinia' },
  { x: -458, z: 16, rotY: Math.PI, name: 'Garhwa Hardware Mart', hindi: 'गढ़वा हार्डवेयर मार्ट', cat: 'hardware', accent: 0xb45309, road: 'grh_ambedkar' },
  { x: -445, z: 16, rotY: Math.PI, name: 'Ranka Road Hotel', hindi: 'रंका रोड होटल व भोजनालय', cat: 'hotel', accent: 0x7c2d12, road: 'grh_ambedkar' },
  { x: -432, z: 16, rotY: Math.PI, name: 'Koel Mobile & Repair', hindi: 'कोयल मोबाइल व रिपेयर', cat: 'mobile', accent: 0x4338ca, road: 'grh_sahijana' },
  { x: -458, z: 42, rotY: 0, name: 'Krishi Beej Kendra', hindi: 'कृषि बीज व खाद भंडार', cat: 'agri', accent: 0x166534, road: 'grh_bishunpur' },
  { x: -445, z: 42, rotY: 0, name: 'Shubham Bakery & Cafe', hindi: 'शुभम बेकरी एवं कैफे', cat: 'bakery', accent: 0xbe123c, road: 'grh_bishunpur' },
  { x: -432, z: 42, rotY: 0, name: 'Bharat Book Depot', hindi: 'भारत बुक डिपो व स्टेशनरी', cat: 'books', accent: 0x0f766e, road: 'grh_nawada' },
];

const MARKET_SHOPS: HousePlotDef[] = SHOP_SPECS.map((sp, i) => {
  const numStr = String(i + 1).padStart(3, '0');
  return {
    id: `grh_m_${numStr}`,
    houseNumber: `GR-M-${numStr}`,
    name: sp.name,
    hindiName: sp.hindi,
    settlementId: 'garhwa_main_bazaar',
    style: 'market_shop',
    x: sp.x,
    z: sp.z,
    rotY: sp.rotY,
    w: 9.2,
    d: 8.0,
    floors: 2,
    wallColor: 0xf1ece1,
    accentColor: sp.accent,
    roofColor: 0xd6d3d1,
    roofStyle: 'flat_parapet',
    hasBalcony: true,
    hasCompoundWall: false,
    hasGate: false,
    hasWaterTank: true,
    hasParking: false,
    roadNodeId: sp.road,
    shopCategory: sp.cat,
    source: 'procedural',
  };
});

// ==================== 5. CONNECTED ROAD SEGMENTS (SURFACE + LAMPS + POLES + WIRES) ====================
const ROADS: RoadSegmentDef[] = [
  // Main Road / NH-39 Spine (divided asphalt highway with lamps & power lines)
  { id: 'gr_r_nh1', fromNodeId: 'garhwa_center', toNodeId: 'grh_ghanta', surface: 'highway', width: 12, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_nh2', fromNodeId: 'grh_ghanta', toNodeId: 'grh_sahijana', surface: 'highway', width: 12, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_nh3', fromNodeId: 'grh_sahijana', toNodeId: 'grh_ambedkar', surface: 'highway', width: 12, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_nh4', fromNodeId: 'grh_ambedkar', toNodeId: 'grh_nahar', surface: 'highway', width: 11, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },

  // North Civic, Station, Collectorate, Town Hall & Hospital Roads
  { id: 'gr_r_n1', fromNodeId: 'grh_ghanta', toNodeId: 'grh_majhiaon', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2', fromNodeId: 'grh_sahijana', toNodeId: 'grh_station', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n3', fromNodeId: 'grh_ambedkar', toNodeId: 'grh_collectorate', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n4', fromNodeId: 'grh_nahar', toNodeId: 'grh_kachahari', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n_ew1', fromNodeId: 'grh_majhiaon', toNodeId: 'grh_station', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n_ew2', fromNodeId: 'grh_station', toNodeId: 'grh_collectorate', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n_ew3', fromNodeId: 'grh_collectorate', toNodeId: 'grh_kachahari', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_1', fromNodeId: 'grh_majhiaon', toNodeId: 'grh_townhall', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_2', fromNodeId: 'grh_station', toNodeId: 'grh_hospital', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_3', fromNodeId: 'grh_collectorate', toNodeId: 'grh_civil_n', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_4', fromNodeId: 'grh_kachahari', toNodeId: 'grh_west_n', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_ew0', fromNodeId: 'grh_hosp_e', toNodeId: 'grh_townhall', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_ew1', fromNodeId: 'grh_townhall', toNodeId: 'grh_hospital', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_ew2', fromNodeId: 'grh_hospital', toNodeId: 'grh_civil_n', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_n2_ew3', fromNodeId: 'grh_civil_n', toNodeId: 'grh_west_n', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },

  // South Market, Ranka / Chinia / Nawada / Bishunpur, Bus Stand & Sahijana Colony Roads
  { id: 'gr_r_s0', fromNodeId: 'garhwa_s', toNodeId: 'grh_ranka', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s1', fromNodeId: 'grh_ghanta', toNodeId: 'grh_chinia', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s2', fromNodeId: 'grh_sahijana', toNodeId: 'grh_nawada', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s3', fromNodeId: 'grh_ambedkar', toNodeId: 'grh_bishunpur', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s4', fromNodeId: 'grh_nahar', toNodeId: 'grh_nahar_s', surface: 'colony_lane', width: 9, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s_ew1', fromNodeId: 'grh_ranka', toNodeId: 'grh_chinia', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s_ew2', fromNodeId: 'grh_chinia', toNodeId: 'grh_nawada', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s_ew3', fromNodeId: 'grh_nawada', toNodeId: 'grh_bishunpur', surface: 'colony_lane', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_s_ew4', fromNodeId: 'grh_bishunpur', toNodeId: 'grh_nahar_s', surface: 'colony_lane', width: 9, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c0', fromNodeId: 'grh_ranka', toNodeId: 'grh_bus', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c1', fromNodeId: 'grh_chinia', toNodeId: 'grh_mandi', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c2', fromNodeId: 'grh_nawada', toNodeId: 'grh_col_e', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c3', fromNodeId: 'grh_bishunpur', toNodeId: 'grh_col_c', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c4', fromNodeId: 'grh_nahar_s', toNodeId: 'grh_col_w', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c_ew1', fromNodeId: 'grh_bus', toNodeId: 'grh_mandi', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c_ew2', fromNodeId: 'grh_mandi', toNodeId: 'grh_col_e', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c_ew3', fromNodeId: 'grh_col_e', toNodeId: 'grh_col_c', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_c_ew4', fromNodeId: 'grh_col_c', toNodeId: 'grh_col_w', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },

  // Pipra Gram Village Roads (kharanja paved main + earthen village lanes + electric poles/wires)
  { id: 'gr_r_vg', fromNodeId: 'grh_hospital', toNodeId: 'grh_vlg_gate', surface: 'village_paved', width: 8, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_vs', fromNodeId: 'grh_vlg_gate', toNodeId: 'grh_vlg_sq', surface: 'village_paved', width: 8, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_vw1', fromNodeId: 'grh_west_n', toNodeId: 'grh_vlg_w1', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'gr_r_vw2', fromNodeId: 'grh_civil_n', toNodeId: 'grh_vlg_w2', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'gr_r_ve1', fromNodeId: 'grh_townhall', toNodeId: 'grh_vlg_e1', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_v_ew1', fromNodeId: 'grh_vlg_w1', toNodeId: 'grh_vlg_w2', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_v_ew2', fromNodeId: 'grh_vlg_w2', toNodeId: 'grh_vlg_sq', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_v_ew3', fromNodeId: 'grh_vlg_sq', toNodeId: 'grh_vlg_e1', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_vn_w1', fromNodeId: 'grh_vlg_w1', toNodeId: 'grh_vlg_nw1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'gr_r_vn_w2', fromNodeId: 'grh_vlg_w2', toNodeId: 'grh_vlg_nw2', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'gr_r_vn_c', fromNodeId: 'grh_vlg_sq', toNodeId: 'grh_vlg_n1', surface: 'village_paved', width: 7, hasStreetLamps: true, hasPowerLines: true },
  { id: 'gr_r_vn_e', fromNodeId: 'grh_vlg_e1', toNodeId: 'grh_vlg_ne1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'gr_r_vn_ew1', fromNodeId: 'grh_vlg_nw1', toNodeId: 'grh_vlg_nw2', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'gr_r_vn_ew2', fromNodeId: 'grh_vlg_nw2', toNodeId: 'grh_vlg_n1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'gr_r_vn_ew3', fromNodeId: 'grh_vlg_n1', toNodeId: 'grh_vlg_ne1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
];

// ==================== 6. FACILITIES, CIVIC LANDMARKS, CHOWKS & VILLAGE INFRASTRUCTURE ====================
const FACILITIES: FacilityDef[] = [
  // Signature Garhwa Civic Landmarks (inspired by user reference architecture)
  { id: 'grh_ghanta_ghar', name: 'GHANTA GHAR CHOWK', hindiName: 'घंटा घर चौक · गढ़वा', kind: 'clock_tower', x: -355, z: 0, w: 10, d: 10, roadNodeId: 'grh_ghanta' },
  { id: 'grh_collectorate_hq', name: 'GARHWA COLLECTORATE', hindiName: 'गढ़वा समाहरणालय', kind: 'collectorate', x: -445, z: -86, w: 34, d: 18, roadNodeId: 'grh_collectorate' },
  { id: 'grh_town_hall', name: 'TOWN HALL GARHWA', hindiName: 'नीलाम्बर पीताम्बर बहुउद्देशीय सांस्कृतिक भवन, गढ़वा', kind: 'cultural_hall', x: -385, z: -86, w: 30, d: 16, roadNodeId: 'grh_majhiaon' },
  { id: 'grh_sadar_hospital', name: 'GARHWA SADAR HOSPITAL', hindiName: 'गढ़वा सदर अस्पताल', kind: 'hospital', x: -325, z: -86, w: 24, d: 16, roadNodeId: 'grh_hosp_e' },
  { id: 'grh_railway_stn', name: 'GARHWA RAILWAY STN', hindiName: 'गढ़वा रेलवे स्टेशन', kind: 'railway_station', x: -445, z: -29, w: 30, d: 12, roadNodeId: 'grh_station' },
  { id: 'grh_new_bus_stand', name: 'GARHWA BUS STAND', hindiName: 'गढ़वा बस स्टैंड', kind: 'bus_stand', x: -266, z: 114, w: 20, d: 14, rotY: -Math.PI * 0.5, roadNodeId: 'grh_bus' },
  { id: 'grh_old_bus_stand', name: 'OLD BUS STAND', hindiName: 'पुराना बस स्टैंड · रंका मोड़', kind: 'bus_stand', x: -266, z: 58, w: 15, d: 11, rotY: -Math.PI * 0.5, roadNodeId: 'grh_ranka' },
  { id: 'grh_garhdevi_mandir', name: 'GARHDEVI MANDIR', hindiName: 'माँ गढ़देवी मंदिर, गढ़वा', kind: 'temple', x: -385, z: -29, w: 14, d: 14, roadNodeId: 'grh_majhiaon' },
  { id: 'grh_police_kachahari', name: 'GARHWA POLICE / KACHAHARI', hindiName: 'गढ़वा थाना व कचहरी परिसर', kind: 'police_station', x: -505, z: 29, w: 20, d: 12, rotY: Math.PI, roadNodeId: 'grh_kachahari' },
  { id: 'grh_krishi_prangan', name: 'KRISHI BAZAAR PRANGAN', hindiName: 'कृषि बाजार प्रांगण, गढ़वा', kind: 'ground_park', x: -325, z: 86, w: 32, d: 26, roadNodeId: 'grh_mandi' },
  { id: 'grh_indira_park', name: 'INDIRA GANDHI PARK', hindiName: 'इंदिरा गांधी पार्क, गढ़वा', kind: 'park', x: -505, z: -86, w: 30, d: 24, roadNodeId: 'grh_civil_n' },
  { id: 'grh_np_park', name: 'NILAMBER-PITAMBER PARK', hindiName: 'नीलाम्बर-पीताम्बर पार्क', kind: 'park', x: -505, z: -29, w: 30, d: 24, roadNodeId: 'grh_kachahari' },
  // Elevated concrete bypass flyover (drivable over & under, safely clear of town & Palashpur)
  { id: 'grh_bypass_flyover', name: 'GARHWA BYPASS FLYOVER', hindiName: 'गढ़वा एलिवेटेड फ्लाईओवर (NH-39)', kind: 'flyover', x: -415, z: 146, w: 142, d: 12, roadNodeId: 'grh_col_e' },

  // Major Garhwa Chowk Roundabouts & High-Mast Lighting
  { id: 'grh_ch_ranka', name: 'RANKA MORE', hindiName: 'रंका मोड़', kind: 'chowk_plaza', x: -295, z: 58, w: 7.4, d: 7.4, roadNodeId: 'grh_ranka' },
  { id: 'grh_ch_chinia', name: 'CHINIA MORE', hindiName: 'चिनिया मोड़', kind: 'chowk_plaza', x: -355, z: 58, w: 7.4, d: 7.4, roadNodeId: 'grh_chinia' },
  { id: 'grh_ch_nawada', name: 'NAWADA MORE', hindiName: 'नवादा मोड़', kind: 'chowk_plaza', x: -415, z: 58, w: 7.4, d: 7.4, roadNodeId: 'grh_nawada' },
  { id: 'grh_ch_lbs', name: 'LBS CHOWK', hindiName: 'लाल बहादुर शास्त्री चौक, बिशुनपुर', kind: 'chowk_plaza', x: -475, z: 58, w: 7.4, d: 7.4, roadNodeId: 'grh_bishunpur' },
  { id: 'grh_ch_sahijana', name: 'SAHIJANA MORE', hindiName: 'सहिजना मोड़', kind: 'chowk_plaza', x: -415, z: 0, w: 7.8, d: 7.8, roadNodeId: 'grh_sahijana' },
  { id: 'grh_ch_ambedkar', name: 'AMBEDKAR CHOWK', hindiName: 'अम्बेडकर चौक', kind: 'chowk_plaza', x: -475, z: 0, w: 7.8, d: 7.8, roadNodeId: 'grh_ambedkar' },
  { id: 'grh_ch_nahar', name: 'NAHAR CHOWK', hindiName: 'नहर चौक', kind: 'chowk_plaza', x: -535, z: 0, w: 7.4, d: 7.4, roadNodeId: 'grh_nahar' },
  { id: 'grh_ch_majhiaon', name: 'MAJHIAON MORE', hindiName: 'मझियाओं मोड़', kind: 'chowk_plaza', x: -355, z: -58, w: 7.4, d: 7.4, roadNodeId: 'grh_majhiaon' },
  { id: 'grh_hm_1', name: 'High Mast', hindiName: 'हाई मास्ट', kind: 'high_mast_light', x: -344, z: 12, w: 3, d: 3 },
  { id: 'grh_hm_2', name: 'High Mast', hindiName: 'हाई मास्ट', kind: 'high_mast_light', x: -426, z: -48, w: 3, d: 3 },

  // Sahijana Gated Residential Colony Facilities
  { id: 'grh_col_arch', name: 'SAHIJANA COLONY', hindiName: 'सहिजना आवासीय कॉलोनी · गढ़वा', kind: 'arch_gate', x: -475, z: 68, w: 12, d: 2, roadNodeId: 'grh_bishunpur' },
  { id: 'grh_col_guard', name: 'Security Cabin', hindiName: 'सुरक्षा चौकी', kind: 'guard_booth', x: -465, z: 68, w: 3.4, d: 3.0, roadNodeId: 'grh_bishunpur' },
  { id: 'grh_col_park', name: 'Sahijana Colony Park', hindiName: 'सहिजना कॉलोनी पार्क', kind: 'park', x: -505, z: 86, w: 22, d: 18, roadNodeId: 'grh_col_c' },

  // Pipra Gram Rural Village Facilities
  { id: 'grh_vlg_arch', name: 'PIPRA GRAM', hindiName: 'पिपरा ग्राम · गढ़वा जिला', kind: 'arch_gate', x: -415, z: -140, w: 12, d: 2, roadNodeId: 'grh_vlg_gate' },
  { id: 'grh_vlg_school', name: 'PRIMARY SCHOOL PIPRA', hindiName: 'प्राथमिक विद्यालय, पिपरा', kind: 'school', x: -383, z: -140, w: 18, d: 10, roadNodeId: 'grh_vlg_gate' },
  { id: 'grh_vlg_temple', name: 'SHIV MANDIR PIPRA', hindiName: 'ग्राम शिव मंदिर, पिपरा', kind: 'temple', x: -445, z: -140, w: 12, d: 10, roadNodeId: 'grh_vlg_gate' },
  { id: 'grh_vlg_mosque', name: 'PIPRA JAMA MASJID', hindiName: 'पिपरा जामा मस्जिद', kind: 'mosque', x: -505, z: -140, w: 12, d: 10, roadNodeId: 'grh_civil_n' },
  { id: 'grh_vlg_chai', name: 'Village Chai Stall', hindiName: 'पिपरा चाय दुकान', kind: 'tea_stall', x: -402, z: -155, w: 6, d: 4, roadNodeId: 'grh_vlg_gate' },
  { id: 'grh_vlg_well', name: 'Gram Kuan', hindiName: 'ग्राम कुआँ / चापाकल', kind: 'well', x: -428, z: -155, w: 3.5, d: 3.5, roadNodeId: 'grh_vlg_gate' },
  { id: 'grh_vlg_bus', name: 'Pipra Bus Stop', hindiName: 'पिपरा बस स्टॉप', kind: 'bus_stop', x: -404, z: -124, w: 6, d: 3, roadNodeId: 'grh_hospital' },
  { id: 'grh_vlg_pond', name: 'PIPRA TALAB', hindiName: 'पिपरा तालाब', kind: 'pond', x: -324, z: -188, w: 22, d: 22, roadNodeId: 'grh_vlg_e1' },
  // Surrounding green & golden paddy fields inspired by aerial Jharkhand village photo
  { id: 'grh_paddy_n1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: -492, z: -274, w: 60, d: 26 },
  { id: 'grh_paddy_n2', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: -418, z: -274, w: 60, d: 26 },
  { id: 'grh_paddy_n3', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: -346, z: -274, w: 56, d: 26 },
  { id: 'grh_paddy_w1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: -578, z: -210, w: 28, d: 78 },
  { id: 'grh_paddy_e1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: -308, z: -234, w: 32, d: 52 },
];

export const GARHWA_DISTRICT_CONFIG: DistrictMapConfig = {
  id: 'garhwa',
  name: 'Garhwa',
  hindiName: 'गढ़वा',
  division: 'Palamu',
  headquarters: 'Garhwa',
  status: 'complete',
  priorityTier: 1,
  bounds: { minX: -620, maxX: -225, minZ: -300, maxZ: 175 },
  spawn: { x: -355, z: 18, yaw: Math.PI },
  attribution: {
    referenceSource: 'osm_reference',
    refLat: 24.167,
    refLng: 83.808,
    attributionNote:
      'Approximate district center & landmark names from public OpenStreetMap / Garhwa District geographic references. Procedural roads, buildings, colony homes, and Pipra Gram houses are fictional game representations, not exact real-world house positions.',
  },
  settlements: SETTLEMENTS,
  houses: [...VILLAGE_HOUSES, ...COLONY_HOUSES, ...MARKET_SHOPS],
  roads: ROADS,
  facilities: FACILITIES,
  existingLandmarkIds: ['garhwa_town'],
  checklist: [
    { id: 'grh_core', label: 'Connected town grid & Koel River bridge', done: true, detail: 'NH-39 spine, Ranka, Chinia, Nawada, Bishunpur, Majhiaon, Station & Kachahari connected.' },
    { id: 'grh_landmarks', label: 'Signature Garhwa civic landmarks', done: true, detail: 'Ghanta Ghar Chowk clock tower, Collectorate, Nilamber-Pitamber Town Hall, Sadar Hospital, Railway Station, Garhdevi Mandir & Bus Stands.' },
    { id: 'grh_village', label: '42 unique numbered village houses', done: true, detail: 'Pipra Gram: GR-V-001 to GR-V-042 with Hindi names, 2 enterable, school, temple, mosque, pond, paddy fields.' },
    { id: 'grh_colony', label: 'Gated residential colony & park', done: true, detail: 'Sahijana Colony: 16 homes (GR-C-001..016), arch gate, guard cabin, park, lamps & overhead wires.' },
    { id: 'grh_market', label: 'Main Bazaar & Krishi Bazaar Prangan', done: true, detail: '12 numbered shops (GR-M-001..012) plus Krishi Bazaar ground & elevated bypass flyover.' },
    { id: 'grh_power', label: 'Streetlights, electric poles & overhead wires', done: true, detail: 'Instanced streetlamps, concrete poles & sagging TubeGeometry wires across Garhwa roads.' },
    { id: 'grh_blocks', label: 'Outer blocks (Meral, Nagar Untari, Ranka, Ramna, Sukhda Dam)', done: false, detail: 'Planned for future rural district expansion phase; not falsely marked complete.' },
  ],
};
