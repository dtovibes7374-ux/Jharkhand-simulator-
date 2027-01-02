import type {
  DistrictMapConfig,
  FacilityDef,
  HousePlotDef,
  HouseStyle,
  RoadSegmentDef,
  RoofStyle,
  SettlementDef,
} from '../DistrictTypes';

// ==================== 1. SETTLEMENTS ====================
const SETTLEMENTS: SettlementDef[] = [
  {
    id: 'ranchi_city_core',
    name: 'Ranchi City Core (Main Rd · Lalpur · Doranda · Hinoo)',
    hindiName: 'राँची मुख्य शहर (मेन रोड · लालपुर · डोरंडा · हिनू)',
    kind: 'town',
    cx: 1120,
    cz: 750,
    radius: 175,
    source: 'procedural',
    note: 'Procedural urban district inspired by Ranchi Main Road, Albert Ekka/Firayalal/Sujata/Birsa Chowks, Lalpur, Kokar, Doranda, Hinoo & Airport corridor.',
  },
  {
    id: 'harmu_housing_colony',
    name: 'Harmu Housing Colony',
    hindiName: 'हरमू हाउसिंग कॉलोनी',
    kind: 'colony',
    cx: 822,
    cz: 614,
    radius: 76,
    source: 'procedural',
    note: 'Procedural gated residential colony (16 modern duplexes & apartments) overlooking a central green park.',
  },
  {
    id: 'main_road_lalpur_bazaar',
    name: 'Main Road & Lalpur Bazaar',
    hindiName: 'मेन रोड व लालपुर बाजार',
    kind: 'market',
    cx: 1100,
    cz: 718,
    radius: 115,
    source: 'procedural',
    note: 'Procedural commercial strip (12 numbered shops) with awnings, signage & overhead power lines.',
  },
  {
    id: 'rampur_gram',
    name: 'Rampur Gram (Ormanjhi Sector)',
    hindiName: 'रामपुर ग्राम · ओरमाँझी क्षेत्र',
    kind: 'village',
    cx: 836,
    cz: 808,
    radius: 116,
    source: 'procedural',
    note: 'Procedural playable rural village (42 unique numbered houses: RP-001..RP-042) with pond, school, temple, mosque & paddy fields.',
  },
];

// ==================== 2. 42 UNIQUE VILLAGE HOUSES (RNC-V-001 .. RNC-V-042 / RP-001..RP-042) ====================
const RAMPUR_RESIDENTS: [string, string][] = [
  ['Birsa Oraon (RP-001)', 'बिरसा उराँव'],
  ['Sohan Mahto (RP-002)', 'सोहन महतो'],
  ['Imtiyaz Ansari (RP-003)', 'इम्तियाज़ अंसारी'],
  ['Kamla Devi (RP-004)', 'कमला देवी'],
  ['Raju Munda (RP-005)', 'राजू मुंडा'],
  ['Shankar Tiwari (RP-006)', 'शंकर तिवारी'],
  ['Farida Khatoon (RP-007)', 'फरीदा खातून'],
  ['Gopal Prasad (RP-008)', 'गोपाल प्रसाद'],
  ['Sunil Kerketta (RP-009)', 'सुनील केरकेट्टा'],
  ['Rekha Kumari (RP-010)', 'रेखा कुमारी'],
  ['Naushad Alam (RP-011)', 'नौशाद आलम'],
  ['Bijay Singh (RP-012)', 'विजय सिंह'],
  ['Savitri Devi (RP-013)', 'सावित्री देवी'],
  ['Pankaj Verma (RP-014)', 'पंकज वर्मा'],
  ['Rashid Khan (RP-015)', 'राशिद खान'],
  ['Mangru Bhagat (RP-016)', 'मंगरू भगत'],
  ['Kiran Sinha (RP-017)', 'किरण सिन्हा'],
  ['Dharmendra Saw (RP-018)', 'धर्मेन्द्र साव'],
  ['Shabana Parveen (RP-019)', 'शबाना परवीन'],
  ['Hemant Tirkey (RP-020)', 'हेमंत तिर्की'],
  ['Bhola Ram (RP-021)', 'भोला राम'],
  ['Arjun Lohra (RP-022)', 'अर्जुन लोहरा'],
  ['Zainab Bibi (RP-023)', 'ज़ैनब बीबी'],
  ['Rakesh Pandey (RP-024)', 'राकेश पांडेय'],
  ['Mala Devi (RP-025)', 'माला देवी'],
  ['Keshav Gupta (RP-026)', 'केशव गुप्ता'],
  ['Suman Ekka (RP-027)', 'सुमन एक्का'],
  ['Tariq Anwar (RP-028)', 'तारिक अनवर'],
  ['Phoolmati Devi (RP-029)', 'फूलमती देवी'],
  ['Amit Kumar (RP-030)', 'अमित कुमार'],
  ['Rameshwar Yadav (RP-031)', 'रामेश्वर यादव'],
  ['Aslam Sheikh (RP-032)', 'असलम शेख'],
  ['Nirmala Kumari (RP-033)', 'निर्मला कुमारी'],
  ['Santosh Rai (RP-034)', 'संतोष राय'],
  ['Lalan Mishra (RP-035)', 'ललन मिश्रा'],
  ['Rubina Begum (RP-036)', 'रुबीना बेगम'],
  ['Bhimsen Toppo (RP-037)', 'भीमसेन टोप्पो'],
  ['Yogesh Thakur (RP-038)', 'योगेश ठाकुर'],
  ['Poonam Devi (RP-039)', 'पूनम देवी'],
  ['Govind Sahu (RP-040)', 'गोविन्द साहू'],
  ['Sufiyan Qureshi (RP-041)', 'सुफियान कुरैशी'],
  ['Jagdish Narayan (RP-042)', 'जगदीश नारायण'],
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
  { style: 'khaprail_mud', roofStyle: 'khaprail_sloped', wall: 0xdec4a1, accent: 0x8b4513, roof: 0x9c3d26, floors: 1, w: 8.4, d: 7.4 },
  { style: 'brick_tin', roofStyle: 'tin_sloped', wall: 0xd08e6e, accent: 0x475569, roof: 0x64748b, floors: 1, w: 8.6, d: 7.6 },
  { style: 'concrete_single', roofStyle: 'flat_parapet', wall: 0xf1ecde, accent: 0x0f766e, roof: 0xd0cbc0, floors: 1, w: 9.0, d: 7.8 },
  { style: 'two_storey_terrace', roofStyle: 'terraced_dual', wall: 0xe6f0f7, accent: 0x1e40af, roof: 0xcbd5e1, floors: 2, w: 9.2, d: 8.0 },
  { style: 'khaprail_mud', roofStyle: 'khaprail_sloped', wall: 0xe6d4b3, accent: 0x7c2d12, roof: 0x88321e, floors: 1, w: 8.8, d: 7.2 },
  { style: 'courtyard_haveli', roofStyle: 'flat_parapet', wall: 0xf4dfd0, accent: 0xb45309, roof: 0xa16207, floors: 2, w: 9.8, d: 8.4 },
  { style: 'concrete_single', roofStyle: 'flat_parapet', wall: 0xdbf0ea, accent: 0x047857, roof: 0xc7c2b6, floors: 1, w: 8.6, d: 7.6 },
  { style: 'two_storey_terrace', roofStyle: 'flat_parapet', wall: 0xfcf0d2, accent: 0xc2410c, roof: 0xb8b2a6, floors: 2, w: 9.2, d: 8.0 },
];

// Rampur Gram road grid:
//   N-S lanes: x = 776, 822, 870, 914
//   E-W lanes: z = 768, 818, 864
// Every house sits strictly inside a dry block with generous clearance (>= 2m from neighbors & lanes!).
const RAMPUR_SLOTS: { x: number; z: number; rotY: number; node: string }[] = [
  // Row A: z = 750 (facing SOUTH toward z=768 lane)
  { x: 760, z: 750, rotY: 0, node: 'rnc_vlg_w1' },
  { x: 792, z: 750, rotY: 0, node: 'rnc_vlg_w1' },
  { x: 806, z: 750, rotY: 0, node: 'rnc_vlg_sq' },
  { x: 838, z: 750, rotY: 0, node: 'rnc_vlg_sq' },
  { x: 854, z: 750, rotY: 0, node: 'rnc_vlg_e1' },
  { x: 886, z: 750, rotY: 0, node: 'rnc_vlg_e1' },
  { x: 900, z: 750, rotY: 0, node: 'rnc_vlg_e2' },
  { x: 930, z: 750, rotY: 0, node: 'rnc_vlg_e2' },

  // Row B: z = 786 (facing NORTH toward z=768 lane)
  { x: 760, z: 786, rotY: Math.PI, node: 'rnc_vlg_w1' },
  { x: 792, z: 786, rotY: Math.PI, node: 'rnc_vlg_w1' },
  { x: 806, z: 786, rotY: Math.PI, node: 'rnc_vlg_sq' },
  { x: 838, z: 786, rotY: Math.PI, node: 'rnc_vlg_sq' },
  { x: 854, z: 786, rotY: Math.PI, node: 'rnc_vlg_e1' },
  { x: 886, z: 786, rotY: Math.PI, node: 'rnc_vlg_e1' },
  { x: 900, z: 786, rotY: Math.PI, node: 'rnc_vlg_e2' },
  { x: 930, z: 786, rotY: Math.PI, node: 'rnc_vlg_e2' },

  // Row C: z = 801 (facing SOUTH toward z=818 lane)
  { x: 760, z: 801, rotY: 0, node: 'rnc_vlg_sw1' },
  { x: 792, z: 801, rotY: 0, node: 'rnc_vlg_sw1' },
  { x: 806, z: 801, rotY: 0, node: 'rnc_vlg_s1' },
  { x: 838, z: 801, rotY: 0, node: 'rnc_vlg_s1' },
  { x: 854, z: 801, rotY: 0, node: 'rnc_vlg_se1' },
  { x: 886, z: 801, rotY: 0, node: 'rnc_vlg_se1' },
  { x: 900, z: 801, rotY: 0, node: 'rnc_vlg_se2' },
  { x: 930, z: 801, rotY: 0, node: 'rnc_vlg_se2' },

  // Row D: z = 836 (facing NORTH toward z=818 lane)
  { x: 760, z: 836, rotY: Math.PI, node: 'rnc_vlg_sw1' },
  { x: 792, z: 836, rotY: Math.PI, node: 'rnc_vlg_sw1' },
  { x: 806, z: 836, rotY: Math.PI, node: 'rnc_vlg_s1' },
  { x: 838, z: 836, rotY: Math.PI, node: 'rnc_vlg_s1' },
  { x: 854, z: 836, rotY: Math.PI, node: 'rnc_vlg_se1' },
  { x: 886, z: 836, rotY: Math.PI, node: 'rnc_vlg_se1' },
  { x: 900, z: 836, rotY: Math.PI, node: 'rnc_vlg_se2' },
  { x: 930, z: 836, rotY: Math.PI, node: 'rnc_vlg_se2' },

  // Row E: z = 882 (facing NORTH toward z=864 south lane)
  { x: 760, z: 882, rotY: Math.PI, node: 'rnc_vlg_sw2' },
  { x: 792, z: 882, rotY: Math.PI, node: 'rnc_vlg_sw2' },
  { x: 806, z: 882, rotY: Math.PI, node: 'rnc_vlg_s2' },
  { x: 792, z: 900, rotY: Math.PI, node: 'rnc_vlg_s2' },
  { x: 806, z: 900, rotY: Math.PI, node: 'rnc_vlg_se3' },
  { x: 886, z: 882, rotY: Math.PI, node: 'rnc_vlg_se3' },

  // Row F: z = 732 (north entrance row facing SOUTH toward village gate/lane)
  { x: 760, z: 732, rotY: 0, node: 'rnc_vlg_gate' },
  { x: 792, z: 732, rotY: 0, node: 'rnc_vlg_gate' },
  { x: 854, z: 732, rotY: 0, node: 'rnc_vlg_gate' },
  { x: 886, z: 732, rotY: 0, node: 'rnc_vlg_gate' },
];

const VILLAGE_HOUSES: HousePlotDef[] = RAMPUR_SLOTS.map((slot, idx) => {
  const pal = VILLAGE_PALETTES[idx % VILLAGE_PALETTES.length];
  const [name, hindiName] = RAMPUR_RESIDENTS[idx];
  const num = String(idx + 1).padStart(3, '0');
  return {
    id: `rnc_v_${num}`,
    houseNumber: `RNC-V-${num}`,
    name,
    hindiName,
    settlementId: 'rampur_gram',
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
    hasBalcony: pal.floors >= 2 || idx % 5 === 1,
    hasCompoundWall: idx % 2 === 0 || pal.style === 'courtyard_haveli',
    hasGate: idx % 2 === 0 || pal.style === 'courtyard_haveli',
    hasWaterTank: pal.floors >= 2 || pal.style === 'concrete_single',
    hasParking: idx % 4 === 0,
    enterable: idx === 0 || idx === 21,
    roadNodeId: slot.node,
    source: 'procedural',
  };
});

// ==================== 3. 16 HARMU HOUSING COLONY HOMES (RNC-C-001 .. RNC-C-016) ====================
const HARMU_NAMES: [string, string][] = [
  ['Harmu Villa 1', 'हरमू विला 1'],
  ['Subarnarekha Home', 'स्वर्णरेखा होम'],
  ['Kanke Residency', 'कांके रेजीडेंसी'],
  ['Ratu Enclave', 'रातू एन्क्लेव'],
  ['Noor Residency', 'नूर रेजीडेंसी'],
  ['Palash Duplex', 'पलाश डुप्लेक्स'],
  ['Birsa Heights', 'बिरसा हाइट्स'],
  ['Aashiana Duplex', 'आशियाना डुप्लेक्स'],
  ['Tagore Villa', 'टैगोर विला'],
  ['Surya Cottage', 'सूर्य कॉटेज'],
  ['Al-Ameen Home', 'अल-अमीन होम'],
  ['Green Park Villa', 'ग्रीन पार्क विला'],
  ['Chotanagpur Sadan', 'छोटानागपुर सदन'],
  ['Mayur Niwas', 'मयूर निवास'],
  ['Jannat Enclave', 'जन्नत एन्क्लेव'],
  ['Harmu Heights Apt', 'हरमू हाइट्स अपार्टमेंट'],
];

const HARMU_SLOTS: { x: number; z: number; rotY: number; node: string; apt?: boolean }[] = [
  // North row facing SOUTH toward z=560 lane
  { x: 766, z: 542, rotY: 0, node: 'rnc_harmu_n' },
  { x: 786, z: 542, rotY: 0, node: 'rnc_harmu_n' },
  { x: 806, z: 542, rotY: 0, node: 'rnc_harmu_n' },
  { x: 838, z: 542, rotY: 0, node: 'rnc_harmu_n' },
  { x: 858, z: 542, rotY: 0, node: 'rnc_harmu_n' },
  // West row facing EAST toward x=782 lane
  { x: 762, z: 576, rotY: Math.PI * 0.5, node: 'rnc_harmu_w' },
  { x: 762, z: 598, rotY: Math.PI * 0.5, node: 'rnc_harmu_w' },
  { x: 762, z: 620, rotY: Math.PI * 0.5, node: 'rnc_harmu_w' },
  { x: 762, z: 642, rotY: Math.PI * 0.5, node: 'rnc_harmu_w' },
  // East row facing WEST toward x=852 lane
  { x: 872, z: 576, rotY: -Math.PI * 0.5, node: 'rnc_harmu_entry' },
  { x: 872, z: 598, rotY: -Math.PI * 0.5, node: 'rnc_harmu_entry' },
  { x: 872, z: 642, rotY: -Math.PI * 0.5, node: 'rnc_harmu_entry' },
  // South row facing NORTH toward z=668 lane
  { x: 766, z: 686, rotY: Math.PI, node: 'rnc_harmu_s' },
  { x: 786, z: 686, rotY: Math.PI, node: 'rnc_harmu_s' },
  { x: 838, z: 686, rotY: Math.PI, node: 'rnc_harmu_s' },
  { x: 868, z: 686, rotY: Math.PI, node: 'rnc_harmu_s', apt: true },
];

const COLONY_HOUSES: HousePlotDef[] = HARMU_SLOTS.map((slot, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  const [name, hindiName] = HARMU_NAMES[idx];
  return {
    id: `rnc_c_${num}`,
    houseNumber: `RNC-C-${num}`,
    name,
    hindiName,
    settlementId: 'harmu_housing_colony',
    style: slot.apt ? 'colony_apartment' : 'colony_duplex',
    x: slot.x,
    z: slot.z,
    rotY: slot.rotY,
    w: slot.apt ? 11.8 : 9.4,
    d: slot.apt ? 9.2 : 8.2,
    floors: slot.apt ? 3 : 2,
    wallColor: [0xf4f1ea, 0xe8f0f6, 0xfaefe3, 0xebf3eb][idx % 4],
    accentColor: [0x0f766e, 0x1e40af, 0xb45309, 0x334155][idx % 4],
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

// ==================== 4. 12 MAIN ROAD & LALPUR BAZAAR SHOPS (RNC-M-001 .. RNC-M-012) ====================
const MARKET_SPECS: { x: number; z: number; rotY: number; name: string; hindi: string; cat: string; wall: number; accent: number; node: string }[] = [
  { x: 1002, z: 734, rotY: Math.PI, name: 'Main Rd Kirana Mart', hindi: 'मेन रोड किराना मार्ट', cat: 'Grocery', wall: 0xf4ecd8, accent: 0x15803d, node: 'rnc_albert_ekka' },
  { x: 1040, z: 734, rotY: Math.PI, name: 'Capital Pharmacy', hindi: 'कैपिटल मेडिकल स्टोर', cat: 'Pharmacy', wall: 0xeaf4f8, accent: 0x0284c7, node: 'rnc_firayalal' },
  { x: 1082, z: 734, rotY: Math.PI, name: 'Firayalal Textiles', hindi: 'फिरायालाल वस्त्र भंडार', cat: 'Clothing', wall: 0xf8e7ef, accent: 0x9d174d, node: 'rnc_firayalal' },
  { x: 1102, z: 734, rotY: Math.PI, name: 'Ranchi Sweets & Chai', hindi: 'राँची मिष्ठान व चाय', cat: 'Cafe', wall: 0xfdf2dc, accent: 0xc2410c, node: 'rnc_sujata' },
  { x: 1140, z: 734, rotY: Math.PI, name: 'Sujata Electronics', hindi: 'सुजाता इलेक्ट्रॉनिक्स', cat: 'Electronics', wall: 0xe8edf5, accent: 0x1d4ed8, node: 'rnc_sujata' },
  { x: 1160, z: 734, rotY: Math.PI, name: 'Lalpur Books Hub', hindi: 'लालपुर पुस्तक भंडार', cat: 'Books', wall: 0xedf6ea, accent: 0x166534, node: 'rnc_lalpur' },
  { x: 1002, z: 688, rotY: 0, name: 'Albert Ekka Bakery', hindi: 'अल्बर्ट एक्का बेकरी', cat: 'Bakery', wall: 0xfff5e0, accent: 0xd97706, node: 'rnc_albert_ekka' },
  { x: 1040, z: 702, rotY: 0, name: 'City Style Salon', hindi: 'सिटी स्टाइल सैलून', cat: 'Salon', wall: 0xf1f5f9, accent: 0x334155, node: 'rnc_firayalal' },
  { x: 1082, z: 702, rotY: 0, name: 'Jharkhand Bank ATM', hindi: 'झारखंड बैंक व एटीएम', cat: 'Bank', wall: 0xe2e8f0, accent: 0x0f766e, node: 'rnc_firayalal' },
  { x: 1140, z: 702, rotY: 0, name: 'Kaveri Family Hotel', hindi: 'कावेरी भोजनालय व होटल', cat: 'Hotel', wall: 0xfef3c7, accent: 0xb91c1c, node: 'rnc_sujata' },
  { x: 1200, z: 702, rotY: 0, name: 'Kokar Hardware', hindi: 'कोकर हार्डवेयर व पेंट्स', cat: 'Hardware', wall: 0xeceae4, accent: 0xea580c, node: 'rnc_kokar' },
  { x: 1200, z: 734, rotY: Math.PI, name: 'NH Auto Garage', hindi: 'एनएच ऑटो गैराज', cat: 'Garage', wall: 0xe6e4de, accent: 0x475569, node: 'rnc_kokar' },
];

const MARKET_SHOPS: HousePlotDef[] = MARKET_SPECS.map((s, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return {
    id: `rnc_m_${num}`,
    houseNumber: `RNC-M-${num}`,
    name: s.name,
    hindiName: s.hindi,
    settlementId: 'main_road_lalpur_bazaar',
    style: 'market_shop',
    x: s.x,
    z: s.z,
    rotY: s.rotY,
    w: 11.4,
    d: 8.4,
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
    roadNodeId: s.node,
    shopCategory: s.cat,
    source: 'procedural',
  };
});

// ==================== 5. 10 HIGH-RISE APARTMENTS & COMMERCIAL TOWERS (RNC-A-001 .. RNC-A-010) ====================
const TOWER_SPECS: { x: number; z: number; rotY: number; name: string; hindi: string; floors: number; wall: number; accent: number; node: string }[] = [
  { x: 1086, z: 754, rotY: 0, name: 'Doranda Plaza', hindi: 'डोरंडा प्लाज़ा', floors: 5, wall: 0xe8edf2, accent: 0x0f766e, node: 'rnc_doranda' },
  { x: 1144, z: 754, rotY: 0, name: 'Hinoo Sky Tower', hindi: 'हिनू स्काई टावर', floors: 6, wall: 0xf1ece2, accent: 0x1e40af, node: 'rnc_hinoo' },
  { x: 1086, z: 792, rotY: Math.PI, name: 'Subarnarekha Apt', hindi: 'स्वर्णरेखा अपार्टमेंट', floors: 5, wall: 0xe6f2ee, accent: 0x047857, node: 'rnc_doranda' },
  { x: 1144, z: 792, rotY: Math.PI, name: 'Birsa Residency', hindi: 'बिरसा रेजीडेंसी', floors: 4, wall: 0xf7eee3, accent: 0xb45309, node: 'rnc_hinoo' },
  { x: 1206, z: 792, rotY: Math.PI, name: 'Lalpur Emerald', hindi: 'लालपुर एमराल्ड हाइट्स', floors: 6, wall: 0xe4edf8, accent: 0x0369a1, node: 'rnc_lalpur_s' },
  { x: 1036, z: 792, rotY: Math.PI, name: 'Hatia Grand Tower', hindi: 'हटिया ग्रैंड टावर', floors: 5, wall: 0xf2ecf4, accent: 0x6d28d9, node: 'rnc_hatia' },
  { x: 1202, z: 660, rotY: -Math.PI * 0.5, name: 'Kokar Heights', hindi: 'कोकर हाइट्स', floors: 5, wall: 0xeef2f6, accent: 0x334155, node: 'rnc_bariatu' },
  { x: 1202, z: 600, rotY: -Math.PI * 0.5, name: 'Bariatu Medical Apt', hindi: 'बरियातू रेजीडेंसी', floors: 4, wall: 0xf5efe6, accent: 0xc2410c, node: 'rnc_bariatu' },
  { x: 966, z: 582, rotY: Math.PI * 0.5, name: 'Kutchery Towers', hindi: 'कचहरी ऑफिस टावर्स', floors: 5, wall: 0xe8eff5, accent: 0x1d4ed8, node: 'rnc_ratu_chowk' },
  { x: 1018, z: 582, rotY: -Math.PI * 0.5, name: 'Capital Business Hub', hindi: 'कैपिटल बिज़नेस हब', floors: 6, wall: 0xebf0ec, accent: 0x15803d, node: 'ranchi_hub' },
];

const HIGHRISE_TOWERS: HousePlotDef[] = TOWER_SPECS.map((t, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  return {
    id: `rnc_a_${num}`,
    houseNumber: `RNC-A-${num}`,
    name: t.name,
    hindiName: t.hindi,
    settlementId: 'ranchi_city_core',
    style: 'highrise_tower',
    x: t.x,
    z: t.z,
    rotY: t.rotY,
    w: 14.5,
    d: 11.2,
    floors: t.floors,
    wallColor: t.wall,
    accentColor: t.accent,
    roofColor: 0xbcb8ae,
    roofStyle: 'flat_parapet',
    hasBalcony: true,
    hasCompoundWall: true,
    hasGate: true,
    hasWaterTank: true,
    hasParking: true,
    roadNodeId: t.node,
    source: 'procedural',
  };
});

// ==================== 6. CONNECTED ROAD NETWORK ====================
const ROADS: RoadSegmentDef[] = [
  // Main Road / Albert Ekka / Firayalal / Sujata / Lalpur / Kokar commercial avenue
  { id: 'rr_hub_fir', fromNodeId: 'ranchi_hub', toNodeId: 'rnc_firayalal', surface: 'highway', width: 13.0, hasDivider: true, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_jag_alb', fromNodeId: 'ranchi_jagannath', toNodeId: 'rnc_albert_ekka', surface: 'paved_town', width: 11.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_alb_fir', fromNodeId: 'rnc_albert_ekka', toNodeId: 'rnc_firayalal', surface: 'highway', width: 13.2, hasDivider: true, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'rr_fir_suj', fromNodeId: 'rnc_firayalal', toNodeId: 'rnc_sujata', surface: 'highway', width: 13.2, hasDivider: true, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'rr_suj_lal', fromNodeId: 'rnc_sujata', toNodeId: 'rnc_lalpur', surface: 'highway', width: 13.2, hasDivider: true, hasCurbs: true, hasStreetLamps: true, hasPowerLines: true },
  { id: 'rr_lal_kok', fromNodeId: 'rnc_lalpur', toNodeId: 'rnc_kokar', surface: 'highway', width: 12.6, hasDivider: true, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_kok_bar', fromNodeId: 'rnc_kokar', toNodeId: 'rnc_bariatu', surface: 'paved_town', width: 11.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_bar_east', fromNodeId: 'rnc_bariatu', toNodeId: 'ranchi_east', surface: 'paved_town', width: 11.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_nak_suj', fromNodeId: 'ranchi_nakshatra', toNodeId: 'rnc_sujata', surface: 'paved_town', width: 10.6, hasCurbs: true, hasStreetLamps: true },

  // Doranda / Hinoo / Birsa Chowk / Airport grid
  { id: 'rr_alb_bir', fromNodeId: 'rnc_albert_ekka', toNodeId: 'rnc_birsa_chowk', surface: 'paved_town', width: 10.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_fir_dor', fromNodeId: 'rnc_firayalal', toNodeId: 'rnc_doranda', surface: 'paved_town', width: 11.2, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_suj_hin', fromNodeId: 'rnc_sujata', toNodeId: 'rnc_hinoo', surface: 'paved_town', width: 10.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_lal_lals', fromNodeId: 'rnc_lalpur', toNodeId: 'rnc_lalpur_s', surface: 'paved_town', width: 10.6, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_bir_dor', fromNodeId: 'rnc_birsa_chowk', toNodeId: 'rnc_doranda', surface: 'paved_town', width: 10.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_dor_hin', fromNodeId: 'rnc_doranda', toNodeId: 'rnc_hinoo', surface: 'paved_town', width: 10.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_hin_lals', fromNodeId: 'rnc_hinoo', toNodeId: 'rnc_lalpur_s', surface: 'paved_town', width: 10.6, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_dor_air', fromNodeId: 'rnc_doranda', toNodeId: 'rnc_airport_gate', surface: 'highway', width: 12.6, hasDivider: true, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_bir_hat', fromNodeId: 'rnc_birsa_chowk', toNodeId: 'rnc_hatia', surface: 'paved_town', width: 10.2, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_hat_air', fromNodeId: 'rnc_hatia', toNodeId: 'rnc_airport_gate', surface: 'paved_town', width: 10.6, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_lals_das', fromNodeId: 'rnc_lalpur_s', toNodeId: 'dassam_jct', surface: 'highway', width: 11.4, hasCurbs: true, hasStreetLamps: true },

  // Harmu Housing Colony, Ratu Chowk & Morabadi corridor
  { id: 'rr_jwb_rat', fromNodeId: 'jagannath_west_bypass', toNodeId: 'rnc_ratu_chowk', surface: 'paved_town', width: 10.2, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_rat_mor', fromNodeId: 'rnc_ratu_chowk', toNodeId: 'rnc_morabadi', surface: 'paved_town', width: 10.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_mor_rck', fromNodeId: 'rnc_morabadi', toNodeId: 'ranchi_rock', surface: 'paved_town', width: 10.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_rat_hn', fromNodeId: 'rnc_ratu_chowk', toNodeId: 'rnc_harmu_n', surface: 'colony_lane', width: 7.4, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_jwb_he', fromNodeId: 'jagannath_west_bypass', toNodeId: 'rnc_harmu_entry', surface: 'colony_lane', width: 8.0, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_he_hw', fromNodeId: 'rnc_harmu_entry', toNodeId: 'rnc_harmu_w', surface: 'colony_lane', width: 6.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_hn_hw', fromNodeId: 'rnc_harmu_n', toNodeId: 'rnc_harmu_w', surface: 'colony_lane', width: 6.6, hasCurbs: true },
  { id: 'rr_hn_he', fromNodeId: 'rnc_harmu_n', toNodeId: 'rnc_harmu_entry', surface: 'colony_lane', width: 6.6, hasCurbs: true },
  { id: 'rr_hw_hs', fromNodeId: 'rnc_harmu_w', toNodeId: 'rnc_harmu_s', surface: 'colony_lane', width: 6.6, hasCurbs: true },
  { id: 'rr_he_hs', fromNodeId: 'rnc_harmu_entry', toNodeId: 'rnc_harmu_s', surface: 'colony_lane', width: 6.8, hasCurbs: true, hasStreetLamps: true },
  { id: 'rr_hs_jag', fromNodeId: 'rnc_harmu_s', toNodeId: 'ranchi_jagannath', surface: 'paved_town', width: 9.8, hasCurbs: true, hasStreetLamps: true },

  // Rampur Gram village roads
  { id: 'rr_vg_g', fromNodeId: 'rnc_harmu_s', toNodeId: 'rnc_vlg_gate', surface: 'village_paved', width: 8.4, hasStreetLamps: true, hasPowerLines: true },
  { id: 'rr_vg_sq', fromNodeId: 'rnc_vlg_gate', toNodeId: 'rnc_vlg_sq', surface: 'village_paved', width: 8.0, hasStreetLamps: true, hasPowerLines: true },
  { id: 'rr_vg_w1sq', fromNodeId: 'rnc_vlg_w1', toNodeId: 'rnc_vlg_sq', surface: 'village_dirt', width: 6.2 },
  { id: 'rr_vg_sqe1', fromNodeId: 'rnc_vlg_sq', toNodeId: 'rnc_vlg_e1', surface: 'village_paved', width: 6.6, hasPowerLines: true },
  { id: 'rr_vg_e12', fromNodeId: 'rnc_vlg_e1', toNodeId: 'rnc_vlg_e2', surface: 'village_dirt', width: 6.2 },
  { id: 'rr_vg_e2b', fromNodeId: 'rnc_vlg_e2', toNodeId: 'rnc_birsa_chowk', surface: 'village_paved', width: 7.4, hasStreetLamps: true },
  { id: 'rr_vg_wsw', fromNodeId: 'rnc_vlg_w1', toNodeId: 'rnc_vlg_sw1', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_sqs', fromNodeId: 'rnc_vlg_sq', toNodeId: 'rnc_vlg_s1', surface: 'village_paved', width: 6.6, hasStreetLamps: true },
  { id: 'rr_vg_ese1', fromNodeId: 'rnc_vlg_e1', toNodeId: 'rnc_vlg_se1', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_ese2', fromNodeId: 'rnc_vlg_e2', toNodeId: 'rnc_vlg_se2', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_sws', fromNodeId: 'rnc_vlg_sw1', toNodeId: 'rnc_vlg_s1', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_sse1', fromNodeId: 'rnc_vlg_s1', toNodeId: 'rnc_vlg_se1', surface: 'village_paved', width: 6.2 },
  { id: 'rr_vg_se12', fromNodeId: 'rnc_vlg_se1', toNodeId: 'rnc_vlg_se2', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_se2h', fromNodeId: 'rnc_vlg_se2', toNodeId: 'rnc_hatia', surface: 'village_paved', width: 7.0, hasStreetLamps: true },
  { id: 'rr_vg_sw12', fromNodeId: 'rnc_vlg_sw1', toNodeId: 'rnc_vlg_sw2', surface: 'village_dirt', width: 5.6 },
  { id: 'rr_vg_s12', fromNodeId: 'rnc_vlg_s1', toNodeId: 'rnc_vlg_s2', surface: 'village_paved', width: 6.2 },
  { id: 'rr_vg_se13', fromNodeId: 'rnc_vlg_se1', toNodeId: 'rnc_vlg_se3', surface: 'village_dirt', width: 5.6 },
  { id: 'rr_vg_b1', fromNodeId: 'rnc_vlg_sw2', toNodeId: 'rnc_vlg_s2', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_b2', fromNodeId: 'rnc_vlg_s2', toNodeId: 'rnc_vlg_se3', surface: 'village_dirt', width: 5.8 },
  { id: 'rr_vg_khunti', fromNodeId: 'rnc_vlg_s2', toNodeId: 'khunti_hub', surface: 'paved_town', width: 8.6, hasStreetLamps: true },
];

// ==================== 7. FACILITIES: FLYOVER, AIRPORT, HOSPITAL, UNIVERSITY, GROUND, CHOWKS, VILLAGE ====================
const FACILITIES: FacilityDef[] = [
  // Elevated concrete pillared flyover on Main Road–Lalpur corridor (drivable OVER and UNDER!)
  { id: 'rf_kanta_flyover', name: 'Kanta Toli–Sujata Flyover', hindiName: 'कांटा टोली–सुजाता फ्लाईओवर', kind: 'flyover', x: 1110, z: 718, w: 146, d: 13.0 },
  { id: 'rf_mast_1', name: 'High Mast Light', hindiName: 'हाई मास्ट लाइट', kind: 'high_mast_light', x: 1035, z: 718, w: 2, d: 2 },
  { id: 'rf_mast_2', name: 'High Mast Light', hindiName: 'हाई मास्ट लाइट', kind: 'high_mast_light', x: 1192, z: 718, w: 2, d: 2 },

  // Major named Ranchi Chowks (roundabout traffic islands)
  { id: 'rf_albert_chowk', name: 'ALBERT EKKA CHOWK', hindiName: 'अल्बर्ट एक्का चौक', kind: 'chowk_plaza', x: 1020, z: 718, w: 9, d: 9 },
  { id: 'rf_firayalal_chowk', name: 'FIRAYALAL CHOWK', hindiName: 'फिरायालाल चौक', kind: 'chowk_plaza', x: 1060, z: 718, w: 8, d: 8 },
  { id: 'rf_birsa_chowk', name: 'BIRSA CHOWK', hindiName: 'बिरसा चौक', kind: 'chowk_plaza', x: 1020, z: 768, w: 10, d: 10 },
  { id: 'rf_ratu_chowk', name: 'RATU CHOWK', hindiName: 'रातू चौक', kind: 'chowk_plaza', x: 892, z: 560, w: 9, d: 9 },

  // Major civic institutions
  { id: 'rf_airport', name: 'BIRSA MUNDA AIRPORT', hindiName: 'बिरसा मुंडा हवाई अड्डा, राँची', kind: 'airport', x: 1060, z: 852, w: 46, d: 18, roadNodeId: 'rnc_airport_gate' },
  { id: 'rf_rims_hospital', name: 'RIMS / Ranchi Sadar Hospital', hindiName: 'रिम्स / राँची सदर अस्पताल', kind: 'hospital', x: 1180, z: 752, w: 26, d: 14, roadNodeId: 'rnc_lalpur' },
  { id: 'rf_ranchi_univ', name: 'Ranchi University', hindiName: 'राँची विश्वविद्यालय', kind: 'college', x: 960, z: 534, w: 28, d: 14, roadNodeId: 'rnc_morabadi' },
  { id: 'rf_morabadi_ground', name: 'Morabadi Ground', hindiName: 'मोराबादी मैदान', kind: 'ground_park', x: 960, z: 454, w: 54, d: 34, roadNodeId: 'rnc_morabadi' },
  { id: 'rf_kotwali_police', name: 'Kotwali Police Station', hindiName: 'कोतवाली थाना, राँची', kind: 'police_station', x: 1020, z: 744, w: 16, d: 10, roadNodeId: 'rnc_albert_ekka' },

  // Harmu Housing Colony gate, guard cabin & central green park
  { id: 'rf_harmu_arch', name: 'HARMU HOUSING COLONY', hindiName: 'हरमू हाउसिंग कॉलोनी · राँची', kind: 'arch_gate', x: 852, z: 642, w: 12.6, d: 1.6, roadNodeId: 'rnc_harmu_entry' },
  { id: 'rf_harmu_guard', name: 'Security Cabin', hindiName: 'सुरक्षा चौकी', kind: 'guard_booth', x: 842, z: 642, w: 3.4, d: 3.0, roadNodeId: 'rnc_harmu_entry' },
  { id: 'rf_harmu_park', name: 'Harmu Central Park', hindiName: 'हरमू सेंट्रल पार्क', kind: 'park', x: 816, z: 604, w: 32, d: 24, roadNodeId: 'rnc_harmu_entry' },

  // Rampur Gram Village facilities
  { id: 'rf_vlg_arch', name: 'RAMPUR GRAM', hindiName: 'रामपुर ग्राम · ओरमाँझी क्षेत्र', kind: 'arch_gate', x: 822, z: 722, w: 13.0, d: 1.6, roadNodeId: 'rnc_vlg_gate' },
  { id: 'rf_vlg_pond', name: 'Rampur Talab', hindiName: 'रामपुर तालाब', kind: 'pond', x: 726, z: 806, w: 30, d: 42, roadNodeId: 'rnc_vlg_w1' },
  { id: 'rf_vlg_school', name: 'Govt. Primary School', hindiName: 'राजकीय प्राथमिक विद्यालय, रामपुर', kind: 'school', x: 726, z: 862, w: 18, d: 10, rotY: Math.PI * 0.5, roadNodeId: 'rnc_vlg_sw2' },
  { id: 'rf_vlg_temple', name: 'Rampur Devi Mandir', hindiName: 'रामपुर देवी मंदिर', kind: 'temple', x: 822, z: 736, w: 11, d: 10, rotY: Math.PI, roadNodeId: 'rnc_vlg_gate' },
  { id: 'rf_vlg_mosque', name: 'Rampur Jama Masjid', hindiName: 'रामपुर जामा मस्जिद', kind: 'mosque', x: 954, z: 818, w: 12, d: 10, rotY: -Math.PI * 0.5, roadNodeId: 'rnc_vlg_se2' },
  { id: 'rf_vlg_tea', name: 'Chowk Chai Stall', hindiName: 'रामपुर चाय दुकान', kind: 'tea_stall', x: 808, z: 760, w: 4.5, d: 3.4, roadNodeId: 'rnc_vlg_sq' },
  { id: 'rf_vlg_well', name: 'Village Well', hindiName: 'पंचायत कुआँ', kind: 'well', x: 836, z: 760, w: 3.4, d: 3.4, roadNodeId: 'rnc_vlg_sq' },
  { id: 'rf_vlg_bus', name: 'Rampur Bus Stop', hindiName: 'रामपुर बस स्टॉप', kind: 'bus_stop', x: 924, z: 732, w: 7.2, d: 3.0, roadNodeId: 'rnc_vlg_e2' },

  // Paddy fields framing Rampur Gram
  { id: 'rf_paddy_1', name: 'Paddy Field W', hindiName: 'धान के खेत', kind: 'paddy_field', x: 722, z: 744, w: 34, d: 30 },
  { id: 'rf_paddy_2', name: 'Paddy Field SW', hindiName: 'धान के खेत', kind: 'paddy_field', x: 774, z: 918, w: 46, d: 28 },
  { id: 'rf_paddy_3', name: 'Paddy Field S', hindiName: 'धान के खेत', kind: 'paddy_field', x: 846, z: 918, w: 50, d: 28 },
  { id: 'rf_paddy_4', name: 'Paddy Field E', hindiName: 'धान के खेत', kind: 'paddy_field', x: 958, z: 770, w: 32, d: 38 },
];

export const RANCHI_DISTRICT_CONFIG: DistrictMapConfig = {
  id: 'ranchi',
  name: 'Ranchi',
  hindiName: 'राँची',
  division: 'South Chotanagpur',
  headquarters: 'Ranchi',
  status: 'complete',
  priorityTier: 1,
  bounds: { minX: 690, maxX: 1560, minZ: 340, maxZ: 1060 },
  spawn: { x: 1060, z: 620, yaw: 0 },
  attribution: {
    referenceSource: 'osm_reference',
    refLat: 23.3441,
    refLng: 85.3096,
    attributionNote:
      'Ranchi city neighborhoods, chowks, airport & tourist destinations positioned using approximate public OpenStreetMap reference. Procedural towers, colonies, shops, and Rampur Gram (42 houses) are fictional game representations.',
  },
  settlements: SETTLEMENTS,
  houses: [...VILLAGE_HOUSES, ...COLONY_HOUSES, ...MARKET_SHOPS, ...HIGHRISE_TOWERS],
  roads: ROADS,
  facilities: FACILITIES,
  existingLandmarkIds: [
    'ranchi_hub',
    'ranchi_stadium',
    'ranchi_station_24',
    'jagannath_ranchi',
    'rock_garden',
    'nakshatra_van',
    'hundru_wf',
    'jonha_wf',
    'dassam_wf',
    'deori_mandir',
  ],
  checklist: [
    { id: 'rnc_core', label: 'Core highway, Ranchi Station, Stadium, Falls & Temples', done: true, detail: 'Existing landmarks preserved & Jagannath bypass connected.' },
    { id: 'rnc_city', label: 'Main Road, Chowks, Flyover, Airport, Hospital, University & Morabadi', done: true, detail: 'Elevated Kanta Toli–Sujata Flyover (drivable over/under), Birsa Munda Airport, RIMS Hospital, Ranchi University, Kotwali Thana, Morabadi Ground & 4 roundabout chowks built.' },
    { id: 'rnc_towers', label: 'High-rise apartments & commercial towers', done: true, detail: '10 multi-storey residential/office towers (RNC-A-001..010) in Lalpur, Doranda, Hinoo, Kokar & Bariatu.' },
    { id: 'rnc_colony', label: 'Harmu Housing Colony with park & guard gate', done: true, detail: '16 unique numbered homes (RNC-C-001..016) with central park, entrance arch & guard cabin.' },
    { id: 'rnc_market', label: 'Main Road & Lalpur Bazaar commercial strip', done: true, detail: '12 numbered shops (RNC-M-001..012) with awnings, signage & overhead power lines.' },
    { id: 'rnc_village', label: 'Playable village with 40+ unique numbered houses', done: true, detail: 'Rampur Gram (Ormanjhi sector) built with 42 unique numbered & named houses (RNC-V-001..042 / RP-001..RP-042), pond, school, temple, mosque & paddy fields.' },
    { id: 'rnc_validation', label: 'Automated validation (IDs, roads, overlaps, bounds)', done: true, detail: 'Verified by scripts/validate_districts.ts.' },
  ],
};
