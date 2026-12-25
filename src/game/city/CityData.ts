export interface LandmarkDef {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  z: number;
  radius: number;
  color: string;
  category: 'chowk' | 'market' | 'service' | 'transport' | 'residential' | 'nature' | 'dto' | 'chatra' | 'temple' | 'waterfall' | 'expansion';
  district?: 'palamu' | 'chatra';
}

export interface BuildingDef {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: 'cream' | 'terracotta' | 'ochre' | 'teal' | 'white' | 'khaki' | 'glassOffice' | 'village';
  awningColor?: number;
  hasBalcony?: boolean;
  hasWaterTank?: boolean;
  signTitle?: string;
  signSub?: string;
  signBg?: string;
  signText?: string;
  signBorder?: string;
  signFace?: 'N' | 'S' | 'E' | 'W';
  rotY?: number;
}

export const ROAD_WIDTH = 14;
export const SIDEWALK_WIDTH = 3.2;

export const NS_ROADS = [-120, -70, 0, 70, 120];
export const EW_ROADS = [-120, -70, 0, 70, 120];

// DTO Vibes outer plot zones
export const SHOWROOM_ZONE = { x: 184, z: 108, radius: 18 };
export const PERSONAL_HOUSE_ZONE = { x: -102, z: 186, radius: 22 };
export const PERSONAL_HOUSE_GATE = { x: -102, z: 162 };
export const CAR_WASH_ZONE = { x: 188, z: -42, radius: 14 };
export const AUTO_SERVICE_ZONE = { x: 188, z: -124, radius: 16 };
export const PETROL_PUMP_ZONE = { x: 94, z: -42, radius: 12 };

// Chatra District destination zones (connected east of Palamu via NH Highway)
export const CHATRA_CENTER = { x: 500, z: 0 };
export const ITKHORI_TEMPLE_ZONE = { x: 560, z: -165, radius: 24 };
export const KOLHUA_HILL_ZONE = { x: 390, z: -175, radius: 26 };
export const TAMASIN_WATERFALL_ZONE = { x: 640, z: -60, radius: 24 };
export const MALUDAH_WATERFALL_ZONE = { x: 630, z: 120, radius: 24 };
export const DUMER_SUMER_PIN = { x: 710, z: 36 };
export const KUNDA_PALACE_PIN = { x: 340, z: 165 };

export const WATERFALL_ZONES = [
  { id: 'tamasin_wf', name: 'Tamasin Waterfall', x: 640, z: -60, radius: 85 },
  { id: 'maludah_wf', name: 'Maludah Waterfall', x: 630, z: 120, radius: 85 },
];

export const LANDMARKS: LandmarkDef[] = [
  // All 16 original Medininagar landmarks preserved
  { id: 'redma', name: 'Redma Chowk', hindiName: 'रेडमा चौक', x: 0, z: 0, radius: 28, color: '#f59e0b', category: 'chowk' },
  { id: 'chhahamuhan', name: 'Chhahmuhan Chowk', hindiName: 'छःमुहान चौक', x: 0, z: -70, radius: 26, color: '#f59e0b', category: 'chowk' },
  { id: 'sadiq', name: 'Sadiq Chowk', hindiName: 'सादिक चौक', x: 70, z: 0, radius: 24, color: '#f59e0b', category: 'chowk' },
  { id: 'market', name: 'Sabji Market', hindiName: 'सब्जी मंडी · डाल्टनगंज बाजार', x: -35, z: -35, radius: 28, color: '#fb923c', category: 'market' },
  { id: 'heritage_sq', name: 'Heritage Square', hindiName: 'हेरिटेज स्क्वायर', x: -35, z: 35, radius: 24, color: '#eab308', category: 'chowk' },
  { id: 'south_redma', name: 'South Redma', hindiName: 'साउथ रेडमा कमर्शियल', x: 0, z: 86, radius: 32, color: '#f59e0b', category: 'market' },
  { id: 'railway', name: 'Daltonganj Railway Station', hindiName: 'डाल्टनगंज रेलवे स्टेशन (DTO)', x: -96, z: -96, radius: 32, color: '#60a5fa', category: 'transport' },
  { id: 'bus_stand', name: 'Daltonganj Bus Stand', hindiName: 'डाल्टनगंज बस स्टैंड', x: 96, z: 96, radius: 30, color: '#38bdf8', category: 'transport' },
  { id: 'petrol_pump', name: 'Petrol Pump', hindiName: 'पेट्रोल पंप', x: 96, z: -42, radius: 22, color: '#ef4444', category: 'service' },
  { id: 'hospital', name: 'Hospital', hindiName: 'सदर अस्पताल', x: -96, z: 42, radius: 24, color: '#f87171', category: 'service' },
  { id: 'police', name: 'Police Station', hindiName: 'पुलिस थाना', x: 35, z: 96, radius: 24, color: '#818cf8', category: 'service' },
  { id: 'colony', name: 'Residential Colony', hindiName: 'आवासीय कॉलोनी', x: -102, z: 96, radius: 30, color: '#a3e635', category: 'residential' },
  { id: 'school', name: 'School', hindiName: 'पलामू विद्यालय', x: 100, z: -96, radius: 26, color: '#facc15', category: 'service' },
  { id: 'restaurant', name: 'Food Restaurant', hindiName: 'भोजनालय', x: -24, z: -18, radius: 14, color: '#fb923c', category: 'market' },
  { id: 'shopping', name: 'Shopping Complex', hindiName: 'शॉपिंग कॉम्प्लेक्स', x: 35, z: -35, radius: 26, color: '#c084fc', category: 'market' },
  { id: 'shops', name: 'Local Shops', hindiName: 'स्थानीय दुकानें', x: 26, z: 24, radius: 20, color: '#fb923c', category: 'market' },
  { id: 'river', name: 'North Koel River Front', hindiName: 'उत्तर कोयल रिवर फ्रंट', x: -150, z: 22, radius: 38, color: '#22d3ee', category: 'nature' },
  { id: 'village', name: 'Village Outskirts', hindiName: 'ग्रामीण इलाका', x: 158, z: -20, radius: 32, color: '#86efac', category: 'nature' },
  // New DTO Vibes Edition landmarks on outer grid plots
  { id: 'dto_showroom', name: 'DTO Vibes Motors', hindiName: 'DTO Vibes शोरूम', x: 184, z: 108, radius: 30, color: '#f59e0b', category: 'dto' },
  { id: 'personal_house', name: 'Personal House', hindiName: 'अपना घर', x: -102, z: 186, radius: 30, color: '#10b981', category: 'dto' },
  { id: 'car_wash', name: 'Car Wash & Detailing', hindiName: 'कार वॉश सेंटर', x: 188, z: -42, radius: 24, color: '#06b6d4', category: 'dto' },
  { id: 'auto_service', name: 'DTO Vibes Auto Service', hindiName: 'ऑटो सर्विस सेंटर', x: 188, z: -124, radius: 26, color: '#f97316', category: 'dto', district: 'palamu' },
  // Chatra District — connected via NH Highway east of Palamu
  { id: 'chatra_town', name: 'Chatra Town Centre', hindiName: 'चतरा शहर', x: 500, z: 0, radius: 75, color: '#22c55e', category: 'chatra', district: 'chatra' },
  { id: 'chatra_market', name: 'Chatra Main Market', hindiName: 'चतरा मुख्य बाजार', x: 465, z: 45, radius: 28, color: '#fb923c', category: 'market', district: 'chatra' },
  { id: 'chatra_bus_stand', name: 'Chatra Bus Stand', hindiName: 'चतरा बस स्टैंड', x: 535, z: 65, radius: 28, color: '#38bdf8', category: 'transport', district: 'chatra' },
  { id: 'chatra_hotel', name: 'Chatra Guest House', hindiName: 'चतरा गेस्ट हाउस', x: 472, z: -24, radius: 20, color: '#2dd4bf', category: 'service', district: 'chatra' },
  { id: 'itkhori_temple', name: 'Maa Bhadrakali Temple (Itkhori)', hindiName: 'माँ भद्रकाली मंदिर, इटखोरी', x: 560, z: -165, radius: 34, color: '#f59e0b', category: 'temple', district: 'chatra' },
  { id: 'kolhua_temple', name: 'Maa Kauleshwari Temple (Kolhua Hill)', hindiName: 'माँ कौलेश्वरी मंदिर, कोलुआ पहाड़', x: 390, z: -175, radius: 36, color: '#f97316', category: 'temple', district: 'chatra' },
  { id: 'tamasin_wf', name: 'Tamasin Waterfall', hindiName: 'तमासिन जलप्रपात', x: 640, z: -60, radius: 34, color: '#06b6d4', category: 'waterfall', district: 'chatra' },
  { id: 'maludah_wf', name: 'Maludah Waterfall', hindiName: 'मालूदाह जलप्रपात', x: 630, z: 120, radius: 34, color: '#0ea5e9', category: 'waterfall', district: 'chatra' },
  // Future expansion markers prepared in world
  { id: 'dumer_sumer', name: 'Dumer Sumer (Coming Soon)', hindiName: 'डुमेर सुमेर जलप्रपात (आगामी)', x: 710, z: 36, radius: 22, color: '#94a3b8', category: 'expansion', district: 'chatra' },
  { id: 'kunda_palace', name: 'Kunda Palace Ruins (Coming Soon)', hindiName: 'कुंदा किला (आगामी)', x: 340, z: 165, radius: 22, color: '#94a3b8', category: 'expansion', district: 'chatra' },
];

export const TRAFFIC_LIGHT_INTERSECTIONS = [
  { id: 'tl_redma', x: 0, z: 0 },
  { id: 'tl_chhahamuhan', x: 0, z: -70 },
  { id: 'tl_sadiq', x: 70, z: 0 },
  { id: 'tl_west', x: -70, z: 0 },
];

export const CITY_BUILDINGS: BuildingDef[] = [
  // Block: Main Daltonganj Market (-70..0, -70..0)
  { id: 'mkt_1', x: -22, z: -22, w: 14, d: 12, h: 11, style: 'cream', awningColor: 0xc2410c, hasBalcony: true, hasWaterTank: true, signTitle: 'DALTONGANJ MARKET', signSub: 'डाल्टनगंज बाजार', signBg: '#1e3a8a', signText: '#fef3c7', signBorder: '#f59e0b', signFace: 'S' },
  { id: 'mkt_2', x: -46, z: -22, w: 16, d: 12, h: 13.5, style: 'terracotta', awningColor: 0x0f766e, hasBalcony: true, hasWaterTank: true, signTitle: 'GROCERY STORE', signSub: 'किराना दुकान', signBg: '#14532d', signText: '#ffffff', signBorder: '#facc15', signFace: 'S' },
  { id: 'mkt_3', x: -22, z: -48, w: 15, d: 12, h: 10.5, style: 'ochre', awningColor: 0xb91c1c, hasBalcony: true, signTitle: 'CLOTHING STORE', signSub: 'वस्त्र भंडार', signBg: '#7f1d1d', signText: '#fff7ed', signBorder: '#fbbf24', signFace: 'N' },
  { id: 'mkt_4', x: -48, z: -48, w: 16, d: 13, h: 12, style: 'white', awningColor: 0x1d4ed8, hasWaterTank: true, signTitle: 'FOOD RESTAURANT', signSub: 'पलामू भोजनालय', signBg: '#7c2d12', signText: '#ffedd5', signBorder: '#fb923c', signFace: 'N' },

  // Block: Shopping Complex (0..70, -70..0)
  { id: 'shop_c1', x: 28, z: -28, w: 24, d: 18, h: 16, style: 'glassOffice', hasWaterTank: true, signTitle: 'MEDININAGAR PLAZA', signSub: 'शॉपिंग कॉम्प्लेक्स', signBg: '#0f172a', signText: '#f8fafc', signBorder: '#38bdf8', signFace: 'S' },
  { id: 'shop_c2', x: 52, z: -48, w: 12, d: 14, h: 10, style: 'cream', awningColor: 0x15803d, hasBalcony: true, signTitle: 'MEDICAL HALL', signSub: 'दवा दुकान', signBg: '#065f46', signText: '#ffffff', signBorder: '#6ee7b7', signFace: 'E' },
  { id: 'shop_c3', x: 22, z: -50, w: 15, d: 12, h: 12, style: 'ochre', awningColor: 0x9a3412, hasBalcony: true },

  // Block: South-East of Redma Chowk (0..70, 0..70)
  { id: 'se_1', x: 24, z: 24, w: 16, d: 14, h: 12, style: 'cream', awningColor: 0x0369a1, hasBalcony: true, hasWaterTank: true, signTitle: 'TEA & SNACKS', signSub: 'चाय स्टॉल', signBg: '#78350f', signText: '#fef3c7', signBorder: '#f59e0b', signFace: 'N' },
  { id: 'se_2', x: 48, z: 24, w: 15, d: 14, h: 14, style: 'terracotta', hasBalcony: true, signTitle: 'PALAMU TRADERS', signSub: 'पलामू ट्रेडर्स', signBg: '#1e293b', signText: '#f8fafc', signBorder: '#fbbf24', signFace: 'N' },
  { id: 'se_3', x: 24, z: 48, w: 16, d: 12, h: 11, style: 'white', awningColor: 0x4338ca, hasWaterTank: true },
  { id: 'se_4', x: 48, z: 48, w: 15, d: 12, h: 10, style: 'teal', hasBalcony: true },

  // Block: South-West of Redma Chowk — Heritage Square perimeter (-70..0, 0..70)
  { id: 'sw_1', x: -22, z: 16, w: 15, d: 10, h: 12.5, style: 'ochre', awningColor: 0x991b1b, hasBalcony: true, hasWaterTank: true, signTitle: 'REDMA CHOWK', signSub: 'मेदिनीनगर, पलामू', signBg: '#0c4a6e', signText: '#f8fafc', signBorder: '#f59e0b', signFace: 'N' },
  { id: 'sw_2', x: -49, z: 16, w: 15, d: 10, h: 11, style: 'cream', hasBalcony: true, signTitle: 'PALAMU BANK & ATM', signSub: 'बैंक · एटीएम', signBg: '#1e3a8a', signText: '#f8fafc', signBorder: '#60a5fa', signFace: 'N' },
  { id: 'sw_3', x: -21, z: 54, w: 14, d: 10, h: 14, style: 'terracotta', hasBalcony: true, hasWaterTank: true, signTitle: 'SOUTH REDMA MART', signSub: 'साउथ रेडमा बाजार', signBg: '#7f1d1d', signText: '#fef3c7', signBorder: '#f59e0b', signFace: 'E' },
  { id: 'sw_4', x: -49, z: 54, w: 15, d: 10, h: 10, style: 'white', awningColor: 0x0f766e, signTitle: 'HERITAGE PLAZA', signSub: 'हेरिटेज कॉम्प्लेक्स', signBg: '#0f172a', signText: '#fde047', signBorder: '#f59e0b', signFace: 'N' },

  // Hospital block (-120..-70, 0..70)
  { id: 'hospital_main', x: -96, z: 32, w: 28, d: 18, h: 16, style: 'white', hasWaterTank: true, signTitle: 'HOSPITAL', signSub: 'सदर अस्पताल पलामू', signBg: '#f8fafc', signText: '#b91c1c', signBorder: '#dc2626', signFace: 'N' },
  { id: 'hospital_wing', x: -96, z: 54, w: 22, d: 10, h: 9.5, style: 'teal' },

  // Police Station (0..70, 70..120)
  { id: 'police_main', x: 32, z: 96, w: 26, d: 16, h: 10, style: 'khaki', hasWaterTank: true, signTitle: 'POLICE STATION', signSub: 'सदर थाना मेदिनीनगर', signBg: '#1e3a5f', signText: '#ffffff', signBorder: '#ef4444', signFace: 'N' },
  { id: 'police_barracks', x: 54, z: 96, w: 10, d: 14, h: 7.5, style: 'khaki' },

  // Residential Colony (-120..-70, 70..120)
  { id: 'res_1', x: -96, z: 86, w: 18, d: 12, h: 14, style: 'cream', hasBalcony: true, hasWaterTank: true },
  { id: 'res_2', x: -96, z: 106, w: 18, d: 12, h: 13, style: 'terracotta', hasBalcony: true, hasWaterTank: true },
  { id: 'res_3', x: -46, z: 96, w: 16, d: 14, h: 11, style: 'teal', hasBalcony: true, hasWaterTank: true },
  { id: 'res_4', x: -24, z: 96, w: 15, d: 14, h: 12, style: 'ochre', hasBalcony: true, hasWaterTank: true },

  // Bus Stand (70..120, 70..120)
  { id: 'bus_office', x: 96, z: 106, w: 22, d: 10, h: 7.5, style: 'white', awningColor: 0x0369a1, signTitle: 'BUS STAND', signSub: 'मेदिनीनगर बस अड्डा', signBg: '#0c4a6e', signText: '#fef08a', signBorder: '#38bdf8', signFace: 'N' },

  // School (70..120, -120..-70)
  { id: 'school_main', x: 96, z: -96, w: 28, d: 14, h: 9.5, style: 'ochre', hasWaterTank: true, signTitle: 'SCHOOL', signSub: 'पलामू उच्च विद्यालय', signBg: '#78350f', signText: '#fef9c3', signBorder: '#f59e0b', signFace: 'S' },

  // Railway Station (-120..-70, -120..-70)
  { id: 'rail_main', x: -96, z: -96, w: 30, d: 14, h: 10.5, style: 'terracotta', awningColor: 0x1e293b, signTitle: 'RAILWAY STATION', signSub: 'डाल्टनगंज जंक्शन', signBg: '#7f1d1d', signText: '#fef08a', signBorder: '#f59e0b', signFace: 'S' },

  // North blocks (-70..70, -120..-70)
  { id: 'n_1', x: -42, z: -96, w: 18, d: 14, h: 12, style: 'cream', hasBalcony: true, hasWaterTank: true },
  { id: 'n_2', x: -18, z: -96, w: 14, d: 14, h: 13.5, style: 'white', hasBalcony: true, signTitle: 'CHHAHAMUHAN', signSub: 'छःमुहान चौक', signBg: '#1e293b', signText: '#f8fafc', signBorder: '#f59e0b', signFace: 'S' },
  { id: 'n_3', x: 24, z: -96, w: 16, d: 14, h: 12.5, style: 'terracotta', hasBalcony: true, hasWaterTank: true },
  { id: 'n_4', x: 48, z: -96, w: 14, d: 14, h: 10.5, style: 'teal', hasBalcony: true },

  // East edge commercial & Sadiq Chowk (70..120, 0..70)
  { id: 'e_1', x: 96, z: 22, w: 16, d: 13, h: 12.5, style: 'cream', awningColor: 0x047857, hasBalcony: true, signTitle: 'SADIQ CHOWK', signSub: 'सादिक चौक · मोबाइल व वस्त्र', signBg: '#064e3b', signText: '#fef3c7', signBorder: '#34d399', signFace: 'W' },
  { id: 'e_2', x: 96, z: 48, w: 18, d: 14, h: 14, style: 'glassOffice', hasBalcony: true, hasWaterTank: true, signTitle: 'PALAMU COACHING', signSub: 'कोचिंग व कॉम्प्लेक्स', signBg: '#0f172a', signText: '#f8fafc', signBorder: '#f59e0b', signFace: 'W' },
  // Extra South Redma commercial strip buildings
  { id: 'sr_1', x: -18, z: 79, w: 13, d: 10, h: 11, style: 'ochre', awningColor: 0x1d4ed8, hasBalcony: true, signTitle: 'RANCHI ROAD AUTO', signSub: 'ऑटो पार्ट्स व टायर', signBg: '#1e293b', signText: '#fef08a', signBorder: '#f97316', signFace: 'E' },
  { id: 'sr_2', x: 18, z: 79, w: 13, d: 10, h: 13, style: 'glassOffice', hasWaterTank: true, signTitle: 'SOUTH REDMA HUB', signSub: 'साउथ रेडमा कमर्शियल', signBg: '#0c4a6e', signText: '#f8fafc', signBorder: '#38bdf8', signFace: 'W' },

  // Petrol pump office (behind canopy at 94, -42)
  { id: 'pp_office', x: 104, z: -56, w: 12, d: 7, h: 4.8, style: 'white', signTitle: 'PETROL PUMP', signSub: 'पलामू फ्यूल स्टेशन', signBg: '#b91c1c', signText: '#ffffff', signBorder: '#facc15', signFace: 'S' },

  // Village outskirts cottages
  { id: 'vil_1', x: 146, z: -20, w: 9, d: 7, h: 3.8, style: 'village' },
  { id: 'vil_2', x: 148, z: 24, w: 9.5, d: 7.5, h: 3.9, style: 'village' },
  { id: 'vil_3', x: 148, z: 44, w: 8.5, d: 7, h: 3.6, style: 'village' },
];

export const SHOP_LOCATIONS = [
  { id: 'grocery', shopName: 'Palamu Grocery Store', hindiTitle: 'किराना दुकान', x: -46, z: -13.5, faceYaw: 0, shirtColor: 0x2f7d4d },
  { id: 'tea', shopName: 'Redma Tea Stall', hindiTitle: 'गरमा-गरम चाय स्टॉल', x: 24, z: 14.5, faceYaw: Math.PI, shirtColor: 0xc26d1f },
  { id: 'clothing', shopName: 'Daltonganj Clothing Store', hindiTitle: 'वस्त्र भंडार', x: -22, z: -56.5, faceYaw: Math.PI, shirtColor: 0x7c3aed },
  { id: 'restaurant', shopName: 'Jharkhand Food Restaurant', hindiTitle: 'भोजनालय', x: -48, z: -56.5, faceYaw: Math.PI, shirtColor: 0xb91c1c },
];

export function getDistrictAt(x: number): 'palamu' | 'chatra' {
  return x >= 270 ? 'chatra' : 'palamu';
}

export function getLocationNameAt(x: number, z: number): string {
  let closest = x >= 270 ? 'Chatra District' : 'Medininagar';
  if (x >= 210 && x < 380 && Math.abs(z) < 42) {
    return 'Palamu – Chatra Highway';
  }
  let minDist = Infinity;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < lm.radius && d < minDist) {
      minDist = d;
      closest = lm.name;
    }
  }
  return closest;
}
