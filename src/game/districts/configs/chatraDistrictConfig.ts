import type {
  DistrictBlockDef,
  DistrictMapConfig,
  FacilityDef,
  HousePlotDef,
  HouseStyle,
  RoadSegmentDef,
  RoofStyle,
  SettlementDef,
} from '../DistrictTypes';

// ==================== 1. ALL 12 ADMINISTRATIVE BLOCKS OF CHATRA DISTRICT ====================
const BLOCKS: DistrictBlockDef[] = [
  { id: 'chatra', name: 'Chatra', hindiName: 'चतरा प्रखंड (मुख्यालय)', hqX: 416, hqZ: -92, roadNodeId: 'ch_c_0', status: 'complete', note: 'District headquarters with 20 town landmarks, Collectorate, Civil Court, Sadar Hospital, Stadium, Colony & Bazaar.' },
  { id: 'simaria', name: 'Simaria', hindiName: 'सिमरिया प्रखंड', hqX: 620, hqZ: 206, roadNodeId: 'blk_simaria', status: 'hq_connected', note: 'Connected on Chatra–Simaria–Hazaribagh corridor.' },
  { id: 'pratappur', name: 'Pratappur', hindiName: 'प्रतापपुर प्रखंड', hqX: 274, hqZ: -120, roadNodeId: 'blk_pratappur', status: 'hq_connected', note: 'Western forest block linked via NH approach & Kolhua hill road.' },
  { id: 'hunterganj', name: 'Hunterganj', hindiName: 'हंटरगंज प्रखंड', hqX: 298, hqZ: -245, roadNodeId: 'blk_hunterganj', status: 'hq_connected', note: 'Chatra–Hunterganj–Dobhi corridor near Kauleshwari/Kolhua Hill & Khaywa Waterfall.' },
  { id: 'itkhori', name: 'Itkhori', hindiName: 'इटखोरी प्रखंड', hqX: 644, hqZ: -210, roadNodeId: 'blk_itkhori', status: 'hq_connected', note: 'Spiritual hub home to Maa Bhadrakali Temple Complex on Chatra–Itkhori–Chauparan road.' },
  { id: 'tandwa', name: 'Tandwa', hindiName: 'टंडवा प्रखंड', hqX: 500, hqZ: 246, roadNodeId: 'blk_tandwa', status: 'hq_connected', note: 'Southern industrial/mining corridor along Chatra–Tandwa–Piparwar route.' },
  { id: 'kunda', name: 'Kunda', hindiName: 'कुंदा प्रखंड', hqX: 310, hqZ: 184, roadNodeId: 'kunda_pin', status: 'hq_connected', note: 'Historic Kunda Fort Ruins & southern valley block.' },
  { id: 'lawalong', name: 'Lawalong', hindiName: 'लावालौंग प्रखंड', hqX: 440, hqZ: 246, roadNodeId: 'blk_lawalong', status: 'hq_connected', note: 'South-west forested block linking Kunda & Tandwa.' },
  { id: 'gidhour', name: 'Gidhour', hindiName: 'गिद्धौर प्रखंड', hqX: 704, hqZ: -145, roadNodeId: 'blk_gidhour', status: 'hq_connected', note: 'Eastern block connecting Itkhori, Duari/Balbal Waterfall & Sahid Vinay Bharti Park.' },
  { id: 'pathalgada', name: 'Pathalgada', hindiName: 'पत्थलगड़ा प्रखंड', hqX: 704, hqZ: 140, roadNodeId: 'blk_pathalgada', status: 'hq_connected', note: 'South-eastern block adjacent to Maludah Waterfall & Simaria.' },
  { id: 'mayurhand', name: 'Mayurhand', hindiName: 'मयूरहंड प्रखंड', hqX: 644, hqZ: -290, roadNodeId: 'blk_mayurhand', status: 'hq_connected', note: 'North-eastern block linking Itkhori, Kanhachatti & Rampur Gram.' },
  { id: 'kanhachatti', name: 'Kanhachatti', hindiName: 'कान्हाचट्टी प्रखंड', hqX: 456, hqZ: -295, roadNodeId: 'blk_kanhachatti', status: 'hq_connected', note: 'Central-north block connecting Lakshmanpur Dam & Rampur Gram.' },
];

// ==================== 2. SETTLEMENT DEFINITIONS ====================
const SETTLEMENTS: SettlementDef[] = [
  {
    id: 'rampur_gram_chatra',
    name: 'Rampur Gram',
    hindiName: 'रामपुर ग्राम, चतरा',
    kind: 'village',
    cx: 450,
    cz: -373,
    radius: 120,
    source: 'procedural',
    note: 'Procedural playable rural village (42 unique numbered houses CH-001..CH-042) with diverse architecture, Hindi resident names, 2 enterable showcase homes, village arch, school, temple, mosque, pond, well, tea stall, bus stop, paddy fields, and overhead power lines.',
  },
  {
    id: 'jawahar_nagar_colony',
    name: 'Jawahar Nagar Colony',
    hindiName: 'जवाहर नगर आवासीय कॉलोनी',
    kind: 'colony',
    cx: 500,
    cz: 148,
    radius: 85,
    source: 'procedural',
    note: 'Procedural gated residential colony (16 unique numbered homes CH-C-001..CH-C-016) with entrance arch, guard cabin, park, curbed streets, streetlamps, and power lines.',
  },
  {
    id: 'gudri_bazaar_chatra',
    name: 'Gudri Bazaar & Station Rd Market',
    hindiName: 'गुदरी बाजार एवं स्टेशन रोड मार्केट',
    kind: 'market',
    cx: 618,
    cz: 32,
    radius: 68,
    source: 'procedural',
    note: 'Procedural market strip (12 unique numbered shops CH-M-001..CH-M-012) linking Chatra Main Market, Railway Station area, and Jawaharlal Nehru Stadium.',
  },
  {
    id: 'chatra_civic_core',
    name: 'Chatra Town & Civic Core',
    hindiName: 'चतरा नगर व प्रशासनिक क्षेत्र',
    kind: 'town',
    cx: 500,
    cz: -20,
    radius: 195,
    source: 'procedural',
    note: 'Connected civic ring preserving existing Chatra buildings (ch_b1..b8), adding Collectorate, Civil Court, College, Pansalwa Bus Stand, Railway Station, Stadium, Eco Park, Sahid Vinay Bharti Park, Maa Kali Temple, and 6 major town chowks.',
  },
];

// ==================== 3. 42 UNIQUE VILLAGE HOUSES (CH-001 .. CH-042) ====================
const VILLAGE_RESIDENTS: [string, string][] = [
  ['Rajesh Kumar', 'राजेश कुमार'],
  ['Sunita Devi', 'सुनीता देवी'],
  ['Mukesh Yadav', 'मुकेश यादव'],
  ['Pooja Kumari', 'पूजा कुमारी'],
  ['Deepak Singh', 'दीपक सिंह'],
  ['Rekha Devi', 'रेखा देवी'],
  ['Amit Kumar', 'अमित कुमार'],
  ['Mamta Devi', 'ममता देवी'],
  ['Rameshwar Bhogta', 'रामेश्वर भोगता'],
  ['Savitri Devi', 'सावित्री देवी'],
  ['Imran Ansari', 'इमरान अंसारी'],
  ['Kiran Kumari', 'किरण कुमारी'],
  ['Santosh Ganjhu', 'संतोष गंझू'],
  ['Anita Devi', 'अनीता देवी'],
  ['Vinod Paswan', 'विनोद पासवान'],
  ['Meena Devi', 'मीना देवी'],
  ['Arjun Mahto', 'अर्जुन महतो'],
  ['Lakshmi Devi', 'लक्ष्मी देवी'],
  ['Suresh Verma', 'सुरेश वर्मा'],
  ['Kavita Kumari', 'कविता कुमारी'],
  ['Firoz Alam', 'फ़िरोज़ आलम'],
  ['Usha Devi', 'उषा देवी'],
  ['Birendra Pandey', 'बीरेंद्र पांडेय'],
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
  // Row A (z=-334, facing north toward lane z=-350) — 9 homes
  ...[375, 390, 405].map((x) => ({ x, z: -334, rotY: Math.PI, roadNodeId: 'cht_vlg_w1' })),
  ...[435, 450, 465].map((x) => ({ x, z: -334, rotY: Math.PI, roadNodeId: 'cht_vlg_sq' })),
  ...[495, 510, 525].map((x) => ({ x, z: -334, rotY: Math.PI, roadNodeId: 'cht_vlg_e1' })),
  // Row B (z=-366, facing south toward lane z=-350) — 9 homes
  ...[375, 390, 405].map((x) => ({ x, z: -366, rotY: 0, roadNodeId: 'cht_vlg_w1' })),
  ...[435, 450, 465].map((x) => ({ x, z: -366, rotY: 0, roadNodeId: 'cht_vlg_sq' })),
  ...[495, 510, 525].map((x) => ({ x, z: -366, rotY: 0, roadNodeId: 'cht_vlg_e1' })),
  // Row C (z=-380, facing north toward lane z=-396) — 9 homes
  ...[375, 390, 405].map((x) => ({ x, z: -380, rotY: Math.PI, roadNodeId: 'cht_vlg_nw1' })),
  ...[435, 450, 465].map((x) => ({ x, z: -380, rotY: Math.PI, roadNodeId: 'cht_vlg_n1' })),
  ...[495, 510, 525].map((x) => ({ x, z: -380, rotY: Math.PI, roadNodeId: 'cht_vlg_ne1' })),
  // Row D (z=-412, facing south toward lane z=-396) — 9 homes
  ...[375, 390, 405].map((x) => ({ x, z: -412, rotY: 0, roadNodeId: 'cht_vlg_nw1' })),
  ...[435, 450, 465].map((x) => ({ x, z: -412, rotY: 0, roadNodeId: 'cht_vlg_n1' })),
  ...[495, 510, 525].map((x) => ({ x, z: -412, rotY: 0, roadNodeId: 'cht_vlg_ne1' })),
  // West edge (x=342, facing east, safely north of diagonal hunterganj link) — 3 homes
  { x: 342, z: -366, rotY: Math.PI * 0.5, roadNodeId: 'cht_vlg_w1' },
  { x: 342, z: -380, rotY: Math.PI * 0.5, roadNodeId: 'cht_vlg_nw1' },
  { x: 342, z: -412, rotY: Math.PI * 0.5, roadNodeId: 'cht_vlg_nw1' },
  // East edge (x=558, facing west, safely north of diagonal mayurhand link) — 3 homes
  { x: 558, z: -366, rotY: -Math.PI * 0.5, roadNodeId: 'cht_vlg_e2' },
  { x: 558, z: -380, rotY: -Math.PI * 0.5, roadNodeId: 'cht_vlg_ne2' },
  { x: 558, z: -412, rotY: -Math.PI * 0.5, roadNodeId: 'cht_vlg_ne2' },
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
  const isEnterable = i === 2 || i === 15; // Two enterable showcase village homes
  return {
    id: `cht_v_${numStr}`,
    houseNumber: `CH-${numStr}`,
    name: `${name} Niwas`,
    hindiName,
    settlementId: 'rampur_gram_chatra',
    style,
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: 7.4 + (i % 3) * 0.75,
    d: 6.2 + (i % 2) * 0.85,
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

// ==================== 4. 16 GATED COLONY HOMES (CH-C-001 .. CH-C-016) ====================
const COLONY_NAMES: [string, string][] = [
  ['Jawahar Villa', 'जवाहर विला'],
  ['Kauleshwari Kunj', 'कौलेश्वरी कुंज'],
  ['Bhadrakali Duplex', 'भद्रकाली डुप्लेक्स'],
  ['Surya Enclave', 'सूर्य एन्क्लेव'],
  ['Nilamber Sadan', 'नीलाम्बर सदन'],
  ['Pitamber Villa', 'पीताम्बर विला'],
  ['Anand Bhawan', 'आनंद भवन'],
  ['Shanti Niwas', 'शांति निवास'],
  ['Ganga Kunj', 'गंगा कुंज'],
  ['Vaishali Duplex', 'वैशाली डुप्लेक्स'],
  ['Aashirwad Home', 'आशीर्वाद होम'],
  ['Madhuban Villa', 'मधुबन विला'],
  ['Kamal Niwas', 'कमल निवास'],
  ['Satyam Duplex', 'सत्यम डुप्लेक्स'],
  ['Triveni Bhawan', 'त्रिवेणी भवन'],
  ['Pragati Kunj', 'प्रगति कुंज'],
];

const COLONY_SLOTS: { x: number; z: number; rotY: number; roadNodeId: string }[] = [
  // Interior North Row (z=136, facing north toward z=122) — 6 homes
  ...[455, 470, 485].map((x) => ({ x, z: 136, rotY: Math.PI, roadNodeId: 'cht_nilamber' })),
  ...[515, 530, 545].map((x) => ({ x, z: 136, rotY: Math.PI, roadNodeId: 'cht_birsa' })),
  // Interior South Row (z=160, facing south toward z=174) — 6 homes
  ...[455, 470, 485].map((x) => ({ x, z: 160, rotY: 0, roadNodeId: 'cht_col_w' })),
  ...[515, 530, 545].map((x) => ({ x, z: 160, rotY: 0, roadNodeId: 'cht_col_e' })),
  // West wing (x=425, facing east toward x=440) — 2 homes
  { x: 425, z: 138, rotY: Math.PI * 0.5, roadNodeId: 'cht_nilamber' },
  { x: 425, z: 158, rotY: Math.PI * 0.5, roadNodeId: 'cht_col_w' },
  // East wing (x=575, facing west toward x=560) — 2 homes
  { x: 575, z: 138, rotY: -Math.PI * 0.5, roadNodeId: 'cht_mission' },
  { x: 575, z: 158, rotY: -Math.PI * 0.5, roadNodeId: 'cht_col_e' },
];

const COLONY_WALLS = [0xf8fafc, 0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xecfdf5, 0xf1f5f9];
const COLONY_ACCENTS = [0x0f766e, 0x1d4ed8, 0xb45309, 0x4338ca, 0xbe123c, 0x15803d];

const COLONY_HOUSES: HousePlotDef[] = COLONY_SLOTS.map((slot, i) => {
  const [name, hindiName] = COLONY_NAMES[i];
  const numStr = String(i + 1).padStart(3, '0');
  return {
    id: `cht_c_${numStr}`,
    houseNumber: `CH-C-${numStr}`,
    name,
    hindiName,
    settlementId: 'jawahar_nagar_colony',
    style: i % 4 === 3 ? 'colony_apartment' : 'colony_duplex',
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: 9.0,
    d: 7.5,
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

// ==================== 5. 12 GUDRI BAZAAR & STATION RD SHOPS (CH-M-001 .. CH-M-012) ====================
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
  { x: 574, z: 15, rotY: Math.PI, name: 'Gudri Kirana Store', hindi: 'गुदरी किराना स्टोर', cat: 'grocery', accent: 0x15803d, road: 'ch_e_0' },
  { x: 588, z: 15, rotY: Math.PI, name: 'Chatra Medical Hall', hindi: 'चतरा मेडिकल हॉल', cat: 'pharmacy', accent: 0x1d4ed8, road: 'cht_stn' },
  { x: 602, z: 15, rotY: Math.PI, name: 'Bhadrakali Sweets', hindi: 'भद्रकाली स्वीट्स एवं चाय', cat: 'tea_sweets', accent: 0x9a3412, road: 'cht_stn' },
  { x: 574, z: 49, rotY: 0, name: 'Kauleshwari Vastralaya', hindi: 'कौलेश्वरी वस्त्रालय', cat: 'clothing', accent: 0x9d174d, road: 'ch_e_s' },
  { x: 588, z: 49, rotY: 0, name: 'Stadium Auto Garage', hindi: 'स्टेडियम ऑटो गैराज', cat: 'garage', accent: 0x334155, road: 'cht_stadium' },
  { x: 602, z: 49, rotY: 0, name: 'Surya Electronics', hindi: 'सूर्य इलेक्ट्रॉनिक्स', cat: 'electronics', accent: 0x0369a1, road: 'cht_stadium' },
  { x: 634, z: 15, rotY: Math.PI, name: 'Station Hardware Mart', hindi: 'स्टेशन हार्डवेयर मार्ट', cat: 'hardware', accent: 0xb45309, road: 'cht_stn' },
  { x: 648, z: 15, rotY: Math.PI, name: 'Chatra Highway Hotel', hindi: 'चतरा हाईवे होटल', cat: 'hotel', accent: 0x7c2d12, road: 'cht_stn' },
  { x: 662, z: 15, rotY: Math.PI, name: 'Jharkhand Mobile Hub', hindi: 'झारखंड मोबाइल हब', cat: 'mobile', accent: 0x4338ca, road: 'cht_stn' },
  { x: 634, z: 49, rotY: 0, name: 'Krishi Beej Bhandar', hindi: 'कृषि बीज व खाद भंडार', cat: 'agri', accent: 0x166534, road: 'cht_stadium' },
  { x: 648, z: 49, rotY: 0, name: 'Shubham Bakery & Cafe', hindi: 'शुभम बेकरी एवं कैफे', cat: 'bakery', accent: 0xbe123c, road: 'cht_stadium' },
  { x: 662, z: 49, rotY: 0, name: 'College Book Depot', hindi: 'कॉलेज बुक डिपो', cat: 'books', accent: 0x0f766e, road: 'cht_stadium' },
];

const MARKET_SHOPS: HousePlotDef[] = SHOP_SPECS.map((sp, i) => {
  const numStr = String(i + 1).padStart(3, '0');
  return {
    id: `cht_m_${numStr}`,
    houseNumber: `CH-M-${numStr}`,
    name: sp.name,
    hindiName: sp.hindi,
    settlementId: 'gudri_bazaar_chatra',
    style: 'market_shop',
    x: sp.x,
    z: sp.z,
    rotY: sp.rotY,
    w: 9.0,
    d: 7.8,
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

// ==================== 6. CONNECTED & 100% ELECTRIFIED ROAD SEGMENTS ====================
const ROADS: RoadSegmentDef[] = [
  // Outer Chatra Town Ring & Civic Roads
  { id: 'ch_r_pan1', fromNodeId: 'hw_chatra_entry', toNodeId: 'cht_pansalwa', surface: 'highway', width: 12, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_pan2', fromNodeId: 'cht_pansalwa', toNodeId: 'ch_w_0', surface: 'highway', width: 12, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_po1', fromNodeId: 'ch_w_n', toNodeId: 'cht_post_office', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_ct1', fromNodeId: 'ch_c_n', toNodeId: 'cht_court', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_poct', fromNodeId: 'cht_post_office', toNodeId: 'cht_court', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_ctitk', fromNodeId: 'cht_court', toNodeId: 'itkhori_road', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_eco1', fromNodeId: 'cht_court', toNodeId: 'cht_eco_park', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_eco2', fromNodeId: 'cht_eco_park', toNodeId: 'itkhori_gate', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_nil', fromNodeId: 'ch_w_s', toNodeId: 'cht_nilamber', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_bir', fromNodeId: 'ch_c_s', toNodeId: 'cht_birsa', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_mis', fromNodeId: 'ch_e_s', toNodeId: 'cht_mission', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_s_ew1', fromNodeId: 'cht_nilamber', toNodeId: 'cht_birsa', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_s_ew2', fromNodeId: 'cht_birsa', toNodeId: 'cht_mission', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_stn1', fromNodeId: 'ch_e_0', toNodeId: 'cht_stn', surface: 'highway', width: 11, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_stn2', fromNodeId: 'cht_stn', toNodeId: 'nh_ramgarh_jct', surface: 'highway', width: 11, hasCurbs: true, hasDivider: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_std1', fromNodeId: 'cht_stn', toNodeId: 'cht_stadium', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_std2', fromNodeId: 'ch_e_s', toNodeId: 'cht_stadium', surface: 'paved_town', width: 10, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_std3', fromNodeId: 'cht_mission', toNodeId: 'cht_stadium', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vp1', fromNodeId: 'itkhori_road', toNodeId: 'cht_vinay_park', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vp2', fromNodeId: 'cht_vinay_park', toNodeId: 'tamasin_turn', surface: 'paved_town', width: 9.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },

  // Jawahar Nagar Residential Colony Loop
  { id: 'ch_r_cw', fromNodeId: 'cht_nilamber', toNodeId: 'cht_col_w', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_cc', fromNodeId: 'cht_birsa', toNodeId: 'cht_col_c', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_ce', fromNodeId: 'cht_mission', toNodeId: 'cht_col_e', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_cew1', fromNodeId: 'cht_col_w', toNodeId: 'cht_col_c', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_cew2', fromNodeId: 'cht_col_c', toNodeId: 'cht_col_e', surface: 'colony_lane', width: 8.5, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },

  // 12-Block Inter-Block Highways & Rural Connectors
  { id: 'ch_r_b_pr1', fromNodeId: 'hw_forest_mid', toNodeId: 'blk_pratappur', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_pr2', fromNodeId: 'blk_pratappur', toNodeId: 'kolhua_mid', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_hu1', fromNodeId: 'blk_pratappur', toNodeId: 'blk_hunterganj', surface: 'highway', width: 10, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_hu2', fromNodeId: 'kolhua_mid', toNodeId: 'cht_post_office', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_itk', fromNodeId: 'itkhori_gate', toNodeId: 'itkhori_e_bypass', surface: 'highway', width: 9.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_itk2', fromNodeId: 'itkhori_e_bypass', toNodeId: 'blk_itkhori', surface: 'highway', width: 10, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_may1', fromNodeId: 'blk_itkhori', toNodeId: 'blk_mayurhand', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_kan1', fromNodeId: 'dam_north_jct', toNodeId: 'blk_itkhori', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_kan2', fromNodeId: 'blk_kanhachatti', toNodeId: 'blk_mayurhand', surface: 'paved_town', width: 8.5, hasPowerLines: true },
  { id: 'ch_r_b_kan3', fromNodeId: 'blk_hunterganj', toNodeId: 'blk_kanhachatti', surface: 'paved_town', width: 8.5, hasPowerLines: true },
  { id: 'ch_r_b_gid1', fromNodeId: 'cht_vinay_park', toNodeId: 'blk_gidhour', surface: 'paved_town', width: 9, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_gid2', fromNodeId: 'blk_itkhori', toNodeId: 'blk_gidhour', surface: 'paved_town', width: 8.5, hasPowerLines: true },
  { id: 'ch_r_b_pat1', fromNodeId: 'maludah_view', toNodeId: 'blk_pathalgada', surface: 'village_paved', width: 8, hasPowerLines: true },
  { id: 'ch_r_b_pat2', fromNodeId: 'blk_simaria', toNodeId: 'blk_pathalgada', surface: 'paved_town', width: 8.5, hasPowerLines: true },
  { id: 'ch_r_b_sim1', fromNodeId: 'cht_col_e', toNodeId: 'blk_simaria', surface: 'highway', width: 10, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_tan1', fromNodeId: 'blk_simaria', toNodeId: 'blk_tandwa', surface: 'highway', width: 10, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_tan2', fromNodeId: 'cht_col_c', toNodeId: 'blk_tandwa', surface: 'paved_town', width: 9.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_b_law1', fromNodeId: 'cht_col_w', toNodeId: 'blk_lawalong', surface: 'paved_town', width: 9, hasPowerLines: true },
  { id: 'ch_r_b_law2', fromNodeId: 'blk_lawalong', toNodeId: 'blk_tandwa', surface: 'paved_town', width: 8.5, hasPowerLines: true },
  { id: 'ch_r_b_law3', fromNodeId: 'kunda_pin', toNodeId: 'blk_lawalong', surface: 'village_paved', width: 8, hasPowerLines: true },

  // Waterfall & Dam Tourist Spurs
  { id: 'ch_r_wf_b', fromNodeId: 'tamasin_view', toNodeId: 'wf_bichkiliya', surface: 'village_paved', width: 8, hasPowerLines: true },
  { id: 'ch_r_wf_d1', fromNodeId: 'blk_gidhour', toNodeId: 'wf_duari', surface: 'village_paved', width: 8, hasPowerLines: true },
  { id: 'ch_r_wf_d2', fromNodeId: 'wf_bichkiliya', toNodeId: 'wf_duari', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'ch_r_wf_k1', fromNodeId: 'blk_pratappur', toNodeId: 'wf_khaywa', surface: 'village_paved', width: 7.5, hasPowerLines: true },
  { id: 'ch_r_wf_k2', fromNodeId: 'blk_hunterganj', toNodeId: 'wf_khaywa', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'ch_r_dam1', fromNodeId: 'blk_kanhachatti', toNodeId: 'dam_lakshmanpur', surface: 'village_paved', width: 8, hasPowerLines: true },
  { id: 'ch_r_dam2', fromNodeId: 'dam_lakshmanpur', toNodeId: 'dam_north_jct', surface: 'village_paved', width: 8, hasPowerLines: true },

  // Rampur Gram Rural Village Grid (100% electrified)
  { id: 'ch_r_vg1', fromNodeId: 'blk_kanhachatti', toNodeId: 'cht_vlg_gate', surface: 'village_paved', width: 8, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vg2', fromNodeId: 'cht_vlg_gate', toNodeId: 'cht_vlg_e1', surface: 'village_paved', width: 8, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vw_l', fromNodeId: 'blk_hunterganj', toNodeId: 'cht_vlg_w1', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'ch_r_ve_l', fromNodeId: 'blk_mayurhand', toNodeId: 'cht_vlg_e2', surface: 'village_dirt', width: 7, hasPowerLines: true },
  { id: 'ch_r_vew1', fromNodeId: 'cht_vlg_w1', toNodeId: 'cht_vlg_sq', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vew2', fromNodeId: 'cht_vlg_sq', toNodeId: 'cht_vlg_e1', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vew3', fromNodeId: 'cht_vlg_e1', toNodeId: 'cht_vlg_e2', surface: 'village_paved', width: 7.5, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vns1', fromNodeId: 'cht_vlg_w1', toNodeId: 'cht_vlg_nw1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'ch_r_vns2', fromNodeId: 'cht_vlg_sq', toNodeId: 'cht_vlg_n1', surface: 'village_paved', width: 7, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vns3', fromNodeId: 'cht_vlg_e1', toNodeId: 'cht_vlg_ne1', surface: 'village_paved', width: 7, hasStreetLamps: true, hasPowerLines: true },
  { id: 'ch_r_vns4', fromNodeId: 'cht_vlg_e2', toNodeId: 'cht_vlg_ne2', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'ch_r_vnew1', fromNodeId: 'cht_vlg_nw1', toNodeId: 'cht_vlg_n1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'ch_r_vnew2', fromNodeId: 'cht_vlg_n1', toNodeId: 'cht_vlg_ne1', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
  { id: 'ch_r_vnew3', fromNodeId: 'cht_vlg_ne1', toNodeId: 'cht_vlg_ne2', surface: 'village_dirt', width: 6.5, hasPowerLines: true },
];

// ==================== 7. FACILITIES: CIVIC, CHOWKS, 12 BLOCK HQs, TOURISM & VILLAGE ====================
const BLOCK_FACILITIES: FacilityDef[] = BLOCKS.map((b) => ({
  id: `cht_blkhq_${b.id}`,
  name: `${b.name.toUpperCase()} BLOCK HQ`,
  hindiName: `${b.hindiName} कार्यालय`,
  kind: 'block_hq',
  x: b.hqX,
  z: b.hqZ,
  w: 14,
  d: 10,
  roadNodeId: b.roadNodeId,
}));

const FACILITIES: FacilityDef[] = [
  // Chatra City Civic & Public Sites (preserving ch_b1..b8)
  { id: 'cht_collectorate', name: 'CHATRA COLLECTORATE', hindiName: 'चतरा समाहरणालय', kind: 'collectorate', x: 440, z: -148, w: 30, d: 16, roadNodeId: 'cht_post_office' },
  { id: 'cht_civil_court', name: 'CIVIL COURT CHATRA', hindiName: 'व्यवहार न्यायालय, चतरा', kind: 'police_station', x: 472, z: -148, w: 22, d: 14, roadNodeId: 'cht_court' },
  { id: 'cht_eco_park', name: 'ECO PARK CHATRA', hindiName: 'इको पार्क, चतरा', kind: 'park', x: 528, z: -144, w: 28, d: 20, roadNodeId: 'cht_eco_park' },
  { id: 'cht_vinay_park', name: 'SAHID VINAY BHARTI PARK', hindiName: 'शहीद विनय भारती पार्क', kind: 'park', x: 650, z: -102, w: 24, d: 18, roadNodeId: 'cht_vinay_park' },
  { id: 'cht_college', name: 'CHATRA COLLEGE', hindiName: 'चतरा महाविद्यालय', kind: 'college', x: 410, z: 92, w: 24, d: 14, roadNodeId: 'ch_w_s' },
  { id: 'cht_pansalwa_bus', name: 'NEW BUS STAND PANSALWA', hindiName: 'नया बस स्टैंड, पनसलवा', kind: 'bus_stand', x: 362, z: 24, w: 18, d: 12, roadNodeId: 'cht_pansalwa' },
  { id: 'cht_railway_stn', name: 'CHATRA RAILWAY STN', hindiName: 'चतरा रेलवे स्टेशन क्षेत्र', kind: 'railway_station', x: 695, z: 22, w: 28, d: 12, roadNodeId: 'cht_stn' },
  { id: 'cht_stadium', name: 'JAWAHARLAL NEHRU STADIUM', hindiName: 'जवाहरलाल नेहरू स्टेडियम, चतरा', kind: 'stadium', x: 668, z: 78, w: 42, d: 28, roadNodeId: 'cht_stadium' },
  { id: 'cht_kali_temple', name: 'MAA KALI TEMPLE', hindiName: 'माँ काली मंदिर, चतरा', kind: 'temple', x: 414, z: -36, w: 12, d: 12, roadNodeId: 'ch_w_0' },

  // Signature Tourism & Heritage Monuments (inspired by user attached photos)
  { id: 'cht_kauleshwari_dwar', name: 'MAA KAULESHWARI DWAR', hindiName: 'माँ कौलेश्वरी द्वार', kind: 'kauleshwari_gate', x: 390, z: -125, w: 14, d: 4, roadNodeId: 'kolhua_mid' },
  { id: 'cht_kunda_fort', name: 'KUNDA FORT RUINS', hindiName: 'कुंदा किला (ऐतिहासिक)', kind: 'fort_ruins', x: 310, z: 148, w: 20, d: 18, roadNodeId: 'kunda_pin' },
  { id: 'cht_wf_bichkiliya', name: 'BICHKILIYA WATERFALL', hindiName: 'बिचकिलिया जलप्रपात', kind: 'waterfall_cove', x: 716, z: -20, w: 22, d: 20, roadNodeId: 'wf_bichkiliya' },
  { id: 'cht_wf_duari', name: 'DUARI / BALBAL FALLS', hindiName: 'दुआरी / बलबल जलप्रपात', kind: 'waterfall_cove', x: 716, z: -100, w: 22, d: 20, roadNodeId: 'wf_duari' },
  { id: 'cht_wf_khaywa', name: 'KHAYWA BANAROO FALLS', hindiName: 'खैवा बनारू जलप्रपात', kind: 'waterfall_cove', x: 318, z: -195, w: 22, d: 20, roadNodeId: 'wf_khaywa' },
  { id: 'cht_lakshmanpur_dam', name: 'LAKSHMANPUR DAM', hindiName: 'लक्ष्मणपुर डैम', kind: 'dam_reservoir', x: 485, z: -210, w: 38, d: 22, roadNodeId: 'dam_lakshmanpur' },

  // Major Chatra Town Chowks & High-Mast Lighting
  { id: 'cht_ch_post', name: 'POST OFFICE CHOWK', hindiName: 'पोस्ट ऑफिस चौक', kind: 'chowk_plaza', x: 440, z: -118, w: 7.4, d: 7.4, roadNodeId: 'cht_post_office' },
  { id: 'cht_ch_rahmat', name: 'RAHMAT CHOWK', hindiName: 'रहमत चौक', kind: 'chowk_plaza', x: 500, z: -65, w: 7.4, d: 7.4, roadNodeId: 'ch_c_n' },
  { id: 'cht_ch_maharana', name: 'MAHARANA PRATAP CHOWK', hindiName: 'महाराणा प्रताप चौक', kind: 'chowk_plaza', x: 440, z: -65, w: 7.4, d: 7.4, roadNodeId: 'ch_w_n' },
  { id: 'cht_ch_birsa', name: 'BIRSA CHOWK', hindiName: 'बिरसा चौक', kind: 'chowk_plaza', x: 500, z: 122, w: 7.6, d: 7.6, roadNodeId: 'cht_birsa' },
  { id: 'cht_ch_mission', name: 'MISSION CHOWK', hindiName: 'मिशन चौक', kind: 'chowk_plaza', x: 560, z: 122, w: 7.4, d: 7.4, roadNodeId: 'cht_mission' },
  { id: 'cht_ch_nilamber', name: 'NILAMBER PITAMBER CHOWK', hindiName: 'नीलाम्बर पीताम्बर भोक्ता चौक', kind: 'chowk_plaza', x: 440, z: 122, w: 7.6, d: 7.6, roadNodeId: 'cht_nilamber' },
  { id: 'cht_hm_1', name: 'High Mast', hindiName: 'हाई मास्ट', kind: 'high_mast_light', x: 490, z: -55, w: 3, d: 3 },
  { id: 'cht_hm_2', name: 'High Mast', hindiName: 'हाई मास्ट', kind: 'high_mast_light', x: 510, z: 112, w: 3, d: 3 },

  // Jawahar Nagar Colony Gate, Guard Cabin & Park
  { id: 'cht_col_arch', name: 'JAWAHAR NAGAR COLONY', hindiName: 'जवाहर नगर कॉलोनी · चतरा', kind: 'arch_gate', x: 500, z: 132, w: 12, d: 2, roadNodeId: 'cht_birsa' },
  { id: 'cht_col_guard', name: 'Guard Cabin', hindiName: 'सुरक्षा चौकी', kind: 'guard_booth', x: 510, z: 132, w: 3.4, d: 3.0, roadNodeId: 'cht_birsa' },
  { id: 'cht_col_park', name: 'Jawahar Nagar Park', hindiName: 'जवाहर नगर कॉलोनी पार्क', kind: 'park', x: 398, z: 148, w: 24, d: 18, roadNodeId: 'cht_col_w' },

  // Rampur Gram Rural Village Facilities
  { id: 'cht_vlg_arch', name: 'RAMPUR GRAM', hindiName: 'रामपुर ग्राम · चतरा जिला', kind: 'arch_gate', x: 480, z: -320, w: 12, d: 2, roadNodeId: 'cht_vlg_gate' },
  { id: 'cht_vlg_school', name: 'PRIMARY SCHOOL RAMPUR', hindiName: 'प्राथमिक विद्यालय, रामपुर', kind: 'school', x: 448, z: -320, w: 18, d: 10, roadNodeId: 'cht_vlg_gate' },
  { id: 'cht_vlg_temple', name: 'GRAM SHIV MANDIR', hindiName: 'ग्राम शिव मंदिर, रामपुर', kind: 'temple', x: 512, z: -320, w: 12, d: 10, roadNodeId: 'cht_vlg_gate' },
  { id: 'cht_vlg_mosque', name: 'RAMPUR JAMA MASJID', hindiName: 'रामपुर जामा मस्जिद', kind: 'mosque', x: 390, z: -320, w: 12, d: 10, roadNodeId: 'cht_vlg_sq' },
  { id: 'cht_vlg_chai', name: 'Village Chai Stall', hindiName: 'रामपुर चाय दुकान', kind: 'tea_stall', x: 468, z: -336, w: 5.5, d: 3.8, roadNodeId: 'cht_vlg_e1' },
  { id: 'cht_vlg_well', name: 'Gram Kuan', hindiName: 'ग्राम कुआँ / चापाकल', kind: 'well', x: 492, z: -336, w: 3.5, d: 3.5, roadNodeId: 'cht_vlg_e1' },
  { id: 'cht_vlg_bus', name: 'Rampur Bus Stop', hindiName: 'रामपुर बस स्टॉप', kind: 'bus_stop', x: 468, z: -308, w: 6, d: 3, roadNodeId: 'cht_vlg_gate' },
  { id: 'cht_vlg_pond', name: 'RAMPUR TALAB', hindiName: 'रामपुर तालाब', kind: 'pond', x: 582, z: -350, w: 22, d: 22, roadNodeId: 'cht_vlg_e2' },
  { id: 'cht_paddy_n1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: 392, z: -432, w: 56, d: 22 },
  { id: 'cht_paddy_n2', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: 458, z: -432, w: 56, d: 22 },
  { id: 'cht_paddy_n3', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: 524, z: -432, w: 56, d: 22 },
  { id: 'cht_paddy_w1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: 316, z: -386, w: 28, d: 62 },
  { id: 'cht_paddy_e1', name: 'Paddy Field', hindiName: 'धान का खेत', kind: 'paddy_field', x: 584, z: -396, w: 28, d: 46 },

  ...BLOCK_FACILITIES,
];

export const CHATRA_DISTRICT_CONFIG: DistrictMapConfig = {
  id: 'chatra',
  name: 'Chatra',
  hindiName: 'चतरा',
  division: 'North Chotanagpur',
  headquarters: 'Chatra',
  status: 'complete',
  priorityTier: 1,
  bounds: { minX: 255, maxX: 745, minZ: -445, maxZ: 265 },
  spawn: { x: 500, z: 18, yaw: Math.PI },
  attribution: {
    referenceSource: 'osm_reference',
    refLat: 24.205,
    refLng: 84.872,
    attributionNote:
      'Approximate district center, 12 administrative blocks, and landmark names from public OpenStreetMap, chatra.nic.in & gis.jharkhand.gov.in geographic references. Procedural roads, buildings, colony homes, and Rampur Gram houses are fictional game approximations, not exact real-world house locations.',
  },
  blocks: BLOCKS,
  settlements: SETTLEMENTS,
  houses: [...VILLAGE_HOUSES, ...COLONY_HOUSES, ...MARKET_SHOPS],
  roads: ROADS,
  facilities: FACILITIES,
  existingLandmarkIds: [
    'chatra_town',
    'chatra_market',
    'chatra_bus_stand',
    'chatra_hotel',
    'itkhori_temple',
    'kolhua_temple',
    'tamasin_wf',
    'maludah_wf',
  ],
  checklist: [
    { id: 'cht_blocks', label: 'All 12 administrative blocks connected', done: true, detail: 'Chatra, Simaria, Pratappur, Hunterganj, Itkhori, Tandwa, Kunda, Lawalong, Gidhour, Pathalgada, Mayurhand & Kanhachatti.' },
    { id: 'cht_city', label: '20 Chatra town landmarks & civic ring', done: true, detail: '6 chowks, Collectorate, Civil Court, Stadium, Eco Park, Vinay Bharti Park, Pansalwa Bus Stand, Railway Stn, Kali Temple & College.' },
    { id: 'cht_tourism', label: 'Waterfalls, heritage fort, temple gate & dam', done: true, detail: 'Maa Kauleshwari Dwar, Kunda Fort Ruins, Bichkiliya, Duari/Balbal, Khaywa Banaroo, Lakshmanpur Dam + preserved Itkhori, Kolhua, Tamasin, Maludah.' },
    { id: 'cht_village', label: '42 unique numbered village houses', done: true, detail: 'Rampur Gram: CH-001 to CH-042 with unique Hindi names, 2 enterable showcase homes, school, temple, mosque, pond & paddy fields.' },
    { id: 'cht_colony', label: 'Gated residential colony & market', done: true, detail: 'Jawahar Nagar Colony (16 homes CH-C-001..016) + Gudri Bazaar (12 shops CH-M-001..012).' },
    { id: 'cht_power', label: 'Electric poles, overhead wires & streetlights', done: true, detail: 'Instanced poles, sagging overhead TubeGeometry wires & lamps across all new Chatra roads.' },
    { id: 'cht_rural_full', label: 'Remaining 1,474 rural village interiors', done: false, detail: 'Only Rampur Gram is fully modeled; remaining villages remain open terrain pending future phases.' },
  ],
};
