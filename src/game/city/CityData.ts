import { getNearestDistrict } from './Districts24';

export interface LandmarkDef {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  z: number;
  radius: number;
  color: string;
  category: 'chowk' | 'market' | 'service' | 'transport' | 'residential' | 'nature' | 'dto' | 'chatra' | 'temple' | 'waterfall' | 'expansion' | 'fort' | 'wildlife' | 'gateway' | 'viewpoint' | 'dam' | 'lake' | 'park' | 'zoo' | 'hill';
  district?: 'palamu' | 'latehar' | 'chatra' | 'hazaribagh' | 'ramgarh' | 'ranchi' | 'giridih' | 'deoghar' | 'dumka' | 'jamshedpur';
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

// Palamu Division expansion zones (Garhwa west, Betla/Palamu Fort/Netarhat south, Latehar east-south)
export const GARHWA_ZONE = { x: -295, z: 0, radius: 55 };
export const LATEHAR_ZONE = { x: 295, z: 195, radius: 48 };
export const BETLA_GATE_ZONE = { x: 0, z: 232, radius: 14 };
export const BETLA_ZONE = { x: 18, z: 300, radius: 58 };
export const PALAMU_FORT_ZONE = { x: 150, z: 310, radius: 44 };
export const PALAMU_FORT_GATE_ZONE = { x: 118, z: 310, radius: 14 };
export const NETARHAT_GATE_ZONE = { x: 190, z: 412, radius: 16 };
export const NETARHAT_ZONE = { x: 190, z: 470, radius: 66 };
export const NETARHAT_WATERFALL_ZONE = { x: 132, z: 488, radius: 26 };
export const NETARHAT_VIEWPOINT_ZONE = { x: 232, z: 492, radius: 22 };
export const NETARHAT_TEMPLE_ZONE = { x: 262, z: 442, radius: 26 };
export const RANCHI_EXPANSION_PIN = { x: 445, z: 215, radius: 26 };

// ==================== ALL-JHARKHAND REAL GEOGRAPHIC ZONES ====================
// Latehar
export const LODH_FALLS_ZONE = { x: -140, z: 740, radius: 42 };
// Hazaribagh
export const HAZARIBAGH_LAKE_ZONE = { x: 822, z: -605, radius: 52 };
export const HAZARIBAGH_HILL_ZONE = { x: 1080, z: -560, radius: 62 };
// Ramgarh
export const PATRATU_VALLEY_ZONE = { x: 940, z: 260, radius: 75 };
export const PATRATU_DAM_ZONE = { x: 1060, z: 120, radius: 56 };
// Ranchi Region
export const JAGANNATH_TEMPLE_ZONE = { x: 940, z: 620, radius: 44 };
export const ROCK_GARDEN_ZONE = { x: 1060, z: 520, radius: 42 };
export const NAKSHATRA_VAN_ZONE = { x: 1140, z: 620, radius: 44 };
export const HUNDRU_FALLS_ZONE = { x: 1460, z: 480, radius: 52 };
export const JONHA_FALLS_ZONE = { x: 1420, z: 680, radius: 48 };
export const DASSAM_FALLS_ZONE = { x: 1280, z: 920, radius: 50 };
export const DEORI_MANDIR_ZONE = { x: 1480, z: 980, radius: 42 };
// Giridih
export const PARASNATH_HILL_ZONE = { x: 1580, z: -480, radius: 85 };
// Deoghar
export const BAIDYANATH_DHAM_ZONE = { x: 2080, z: -760, radius: 78 };
// Dumka
export const MASSANJORE_DAM_ZONE = { x: 2420, z: -340, radius: 86 };
// Jamshedpur (East Singhbhum)
export const JUBILEE_PARK_ZONE = { x: 1740, z: 1180, radius: 60 };
export const TATA_ZOO_ZONE = { x: 1840, z: 1160, radius: 54 };
export const DIMNA_LAKE_ZONE = { x: 1880, z: 1020, radius: 74 };

export const WATERFALL_ZONES = [
  { id: 'tamasin_wf', name: 'Tamasin Waterfall', x: 640, z: -60, radius: 85 },
  { id: 'maludah_wf', name: 'Maludah Waterfall', x: 630, z: 120, radius: 85 },
  { id: 'netarhat_wf', name: 'Upper Ghaghri Waterfall (Netarhat)', x: 132, z: 488, radius: 85 },
  { id: 'lodh_wf', name: 'Lodh Falls (Latehar)', x: -140, z: 740, radius: 130 },
  { id: 'hundru_wf', name: 'Hundru Falls (Ranchi)', x: 1460, z: 480, radius: 135 },
  { id: 'jonha_wf', name: 'Jonha Falls (Ranchi)', x: 1420, z: 680, radius: 120 },
  { id: 'dassam_wf', name: 'Dassam Falls (Ranchi)', x: 1280, z: 920, radius: 125 },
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
  // Daltonganj City Core — Named Chowks, 10 Zones & Civic Facilities (all existing IDs preserved)
  { id: 'dto_hospital_chowk', name: 'Hospital Chowk', hindiName: 'अस्पताल चौक', x: -70, z: 0, radius: 22, color: '#ef4444', category: 'chowk', district: 'palamu' },
  { id: 'dto_panchmuhan', name: 'Panchmuhan Chowk', hindiName: 'पंचमुहान चौक', x: 70, z: -70, radius: 24, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'dto_shaheed_chowk', name: 'Shaheed Chowk', hindiName: 'शहीद चौक', x: -62, z: -83, radius: 20, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'dto_chhechumuhan', name: 'Chhechumuhan Chowk', hindiName: 'छेछुमुहान चौक', x: -70, z: 70, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'dto_sahitya_samaj', name: 'Sahitya Samaj Chowk', hindiName: 'साहित्य समाज चौक', x: 0, z: 70, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'dto_nawatoli_chowk', name: 'Nawatoli Chowk', hindiName: 'नवाटोली चौक', x: 0, z: -120, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'dto_jailhata', name: 'Jailhata Zone', hindiName: 'जेलहाता क्षेत्र', x: 35, z: -120, radius: 28, color: '#60a5fa', category: 'residential', district: 'palamu' },
  { id: 'dto_hamidganj', name: 'Hamidganj Zone', hindiName: 'हमीदगंज क्षेत्र', x: -70, z: 35, radius: 26, color: '#a3e635', category: 'residential', district: 'palamu' },
  { id: 'dto_abadganj', name: 'Abadganj Zone', hindiName: 'आबादगंज क्षेत्र', x: -96, z: 108, radius: 26, color: '#a3e635', category: 'residential', district: 'palamu' },
  { id: 'dto_belwatika', name: 'Belwatika Park & Zone', hindiName: 'बेलवाटिका पार्क व क्षेत्र', x: -35, z: 144, radius: 26, color: '#22c55e', category: 'park', district: 'palamu' },
  { id: 'dto_bhathi_muhala', name: 'Bhathi Muhala Zone', hindiName: 'भाठी मुहल्ला क्षेत्र', x: 70, z: 35, radius: 24, color: '#fb923c', category: 'residential', district: 'palamu' },
  { id: 'dto_forest_colony', name: 'Forest Colony Zone', hindiName: 'फॉरेस्ट कॉलोनी क्षेत्र', x: 138, z: -46, radius: 26, color: '#4ade80', category: 'residential', district: 'palamu' },
  { id: 'dto_station_road', name: 'Station Road Zone', hindiName: 'स्टेशन रोड क्षेत्र', x: -82, z: -80, radius: 24, color: '#38bdf8', category: 'transport', district: 'palamu' },
  { id: 'dto_private_bus', name: 'Private Bus Stand', hindiName: 'प्राइवेट बस स्टैंड', x: 138, z: 96, radius: 24, color: '#38bdf8', category: 'transport', district: 'palamu' },
  { id: 'dto_dc_bungalow', name: 'DC Bungalow', hindiName: 'उपायुक्त आवास (DC बंगला)', x: -36, z: -138, radius: 22, color: '#f59e0b', category: 'service', district: 'palamu' },
  { id: 'dto_vivah_bhawan', name: 'Koyel Vivah Bhawan', hindiName: 'कोयल विवाह भवन', x: 44, z: -138, radius: 20, color: '#ec4899', category: 'market', district: 'palamu' },
  { id: 'dto_police_line', name: 'Police Line Outpost', hindiName: 'पुलिस लाइन · पड़वा मार्ग', x: -138, z: -48, radius: 22, color: '#818cf8', category: 'service', district: 'palamu' },
  { id: 'dto_auto_garage', name: 'Daltonganj Auto Garage', hindiName: 'डाल्टनगंज ऑटो गैराज', x: -96, z: -35, radius: 18, color: '#38bdf8', category: 'service', district: 'palamu' },
  // Redma City Development (Update 02 — 3 separate zones & verified local landmarks)
  { id: 'redma_north', name: 'Redma North', hindiName: 'रेड़मा उत्तर', x: 258, z: -64, radius: 34, color: '#60a5fa', category: 'residential', district: 'palamu' },
  { id: 'redma_south', name: 'Redma South', hindiName: 'रेड़मा दक्षिण', x: 244, z: 78, radius: 40, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'redma_town_two', name: 'Redma Town No. Two', hindiName: 'रेड़मा टाउन नंबर टू', x: 244, z: -170, radius: 40, color: '#38bdf8', category: 'residential', district: 'palamu' },
  { id: 'redma_vmart', name: 'V-Mart Redma Chowk', hindiName: 'वी-मार्ट रेड़मा चौक', x: 260, z: -14, radius: 22, color: '#ef4444', category: 'market', district: 'palamu' },
  { id: 'redma_kali_mandir', name: 'Kali Mandir Redma', hindiName: 'माँ काली मंदिर, रेड़मा', x: 222, z: 16, radius: 20, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'redma_ram_janki', name: 'Shri Ram Janki Mandir', hindiName: 'श्री राम जानकी मंदिर, रेड़मा', x: 284, z: -14, radius: 20, color: '#f59e0b', category: 'temple', district: 'palamu' },
  { id: 'gla_college', name: 'G.L.A. College Medininagar', hindiName: 'जी.एल.ए. कॉलेज, मेदिनीनगर', x: 244, z: 150, radius: 28, color: '#facc15', category: 'service', district: 'palamu' },
  { id: 'panki_road', name: 'Panki Road / SH-10', hindiName: 'पांकी रोड · SH-10', x: 295, z: 0, radius: 22, color: '#22c55e', category: 'gateway', district: 'palamu' },
  // Sudna Development (Update 03 — 3 separate residential zones, market, Aghori Ashram Rd & Baralota NE link)
  { id: 'sudna_east', name: 'Sudna East', hindiName: 'सुदना पूर्व', x: 265, z: -352, radius: 42, color: '#60a5fa', category: 'residential', district: 'palamu' },
  { id: 'sudna_west', name: 'Sudna West', hindiName: 'सुदना पश्चिम', x: 0, z: -417, radius: 42, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'shantipuri', name: 'Shantipuri', hindiName: 'शांतिपुरी', x: -121, z: -382, radius: 40, color: '#38bdf8', category: 'residential', district: 'palamu' },
  { id: 'sudna_market', name: 'Sudna Market', hindiName: 'सुदना मार्केट (12 दुकानें)', x: 142, z: -402, radius: 48, color: '#fb923c', category: 'market', district: 'palamu' },
  { id: 'aghori_ashram_road', name: 'Aghori Ashram Road', hindiName: 'अघोरी आश्रम रोड', x: 198, z: -390, radius: 28, color: '#f59e0b', category: 'gateway', district: 'palamu' },
  { id: 'baralota', name: 'Baralota (SH-10 NE)', hindiName: 'बारालोटा', x: 322, z: -450, radius: 28, color: '#22c55e', category: 'gateway', district: 'palamu' },
  // Baralota North & South + G.L.A. College Campus & Surrounding World (Update 05)
  { id: 'baralota_north', name: 'Baralota North', hindiName: 'बारालोटा उत्तर', x: 462, z: -716, radius: 48, color: '#60a5fa', category: 'residential', district: 'palamu' },
  { id: 'baralota_south', name: 'Baralota South', hindiName: 'बारालोटा दक्षिण', x: 411, z: -521, radius: 44, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'gla_college_baralota', name: 'G.L.A. College Baralota', hindiName: 'गणेश लाल अग्रवाल महाविद्यालय, बारालोटा', x: 512, z: -588, radius: 52, color: '#facc15', category: 'service', district: 'palamu' },
  { id: 'gla_sports_ground', name: 'G.L.A. Sports Ground', hindiName: 'जी.एल.ए. कॉलेज खेल मैदान', x: 605, z: -610, radius: 38, color: '#4ade80', category: 'park', district: 'palamu' },
  { id: 'the_chapter_library', name: 'The Chapter Library', hindiName: 'द चैप्टर लाइब्रेरी (कॉलेज गेट मार्केट)', x: 516, z: -504, radius: 20, color: '#38bdf8', category: 'market', district: 'palamu' },
  { id: 'professor_colony', name: 'Professor Colony', hindiName: 'प्रोफेसर कॉलोनी', x: 409, z: -611, radius: 36, color: '#a3e635', category: 'residential', district: 'palamu' },
  { id: 'hanuma_nagar', name: 'Hanuma Nagar', hindiName: 'हनुमा नगर', x: 602, z: -519, radius: 36, color: '#fb923c', category: 'residential', district: 'palamu' },
  { id: 'gursuti_bridge', name: 'Gursuti River Bridge', hindiName: 'गुर्शुती नदी पुल (SH-10)', x: 668, z: -468, radius: 24, color: '#22d3ee', category: 'gateway', district: 'palamu' },
  { id: 'pokhraha_khurd', name: 'Pokhraha Khurd', hindiName: 'पोखरहा खुर्द', x: 709, z: -479, radius: 34, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'jonr', name: 'Jonr', hindiName: 'जोंर', x: 712, z: -550, radius: 32, color: '#86efac', category: 'residential', district: 'palamu' },
  // Chiyanki Village + Hill World (Update 06 — NH-75 / Ranchi Road corridor)
  { id: 'chiyanki_village', name: 'Chiyanki Village', hindiName: 'चियांकी ग्राम', x: 302, z: 316, radius: 52, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'chiyanki_panchayat', name: 'Chiyanki Panchayat Bhawan', hindiName: 'ग्राम पंचायत चियांकी', x: 344, z: 338, radius: 24, color: '#22c55e', category: 'service', district: 'palamu' },
  { id: 'chiyanki_hill_park', name: 'Chiyanki Hill Park', hindiName: 'चियांकी पार्क', x: 337, z: 378, radius: 32, color: '#4ade80', category: 'park', district: 'palamu' },
  { id: 'chiyanki_pahad', name: 'Chiyanki Pahad', hindiName: 'चियांकी पहाड़', x: 408, z: 358, radius: 48, color: '#d97706', category: 'hill', district: 'palamu' },
  { id: 'chiyanki_shiva_temple', name: 'Chiyanki Shiva Temple', hindiName: 'चियांकी पहाड़ शिव मंदिर', x: 410, z: 357, radius: 24, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'chiyanki_cliff_viewpoint', name: 'Chianki Rocky Cliff Viewpoint', hindiName: 'चियांकी व्यू पॉइंट', x: 394, z: 362, radius: 22, color: '#fbbf24', category: 'viewpoint', district: 'palamu' },
  { id: 'hpcl_mahamaya', name: 'HPCL Mahamaya Automobiles', hindiName: 'HPCL महामाया ऑटोमोबाइल्स', x: 356, z: 260, radius: 24, color: '#3b82f6', category: 'service', district: 'palamu' },
  { id: 'kvk_palamu', name: 'Krishi Vigyan Kendra, Palamu', hindiName: 'कृषि विज्ञान केंद्र, पलामू', x: 426, z: 295, radius: 28, color: '#16a34a', category: 'service', district: 'palamu' },
  { id: 'bed_college_bahimagara', name: 'Pt. J.N. Tripathi B.Ed College', hindiName: 'पं. जग नारायण त्रिपाठी बी.एड. कॉलेज', x: 224, z: 356, radius: 26, color: '#ef4444', category: 'service', district: 'palamu' },
  { id: 'chiyanki_nh75', name: 'NH-75 / Ranchi Road (Chiyanki)', hindiName: 'NH-75 · राँची मार्ग (चियांकी)', x: 356, z: 278, radius: 28, color: '#f59e0b', category: 'gateway', district: 'palamu' },
  // Jamune + Rajwadih Complete Village World (Update 07 — Ring Road east of Chiyanki)
  { id: 'rajwadih_village', name: 'Rajwadih Village', hindiName: 'राजवाडीह ग्राम', x: 594, z: 334, radius: 52, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'jamune_village', name: 'Jamune Village', hindiName: 'जामुने ग्राम', x: 718, z: 334, radius: 50, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'parsuram_chowk', name: 'Parsuram Chowk', hindiName: 'परशुराम चौक', x: 604, z: 278, radius: 20, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'rajwadih_panchayat', name: 'Panchayat Bhawan, Rajwadih', hindiName: 'राजवाडीह पंचायत भवन', x: 576, z: 349, radius: 20, color: '#22c55e', category: 'service', district: 'palamu' },
  { id: 'jamune_panchayat', name: 'Panchayat Bhawan, Jamune', hindiName: 'जामुने पंचायत भवन', x: 732, z: 349, radius: 20, color: '#22c55e', category: 'service', district: 'palamu' },
  { id: 'rajwadih_hanuman_mandir', name: 'Hanuman Mandir, Rajwadih', hindiName: 'हनुमान मंदिर, राजवाडीह', x: 622, z: 304, radius: 18, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'panchmukhi_hanuman_mandir', name: 'Panchmukhi Hanuman Mandir', hindiName: 'पंचमुखी हनुमान मंदिर', x: 568, z: 378, radius: 18, color: '#ef4444', category: 'temple', district: 'palamu' },
  { id: 'ums_jamune', name: 'U.M.S Jamune', hindiName: 'उत्क्रमित मध्य विद्यालय, जामुने', x: 692, z: 360, radius: 20, color: '#3b82f6', category: 'service', district: 'palamu' },
  { id: 'jamune_shiv_mandir', name: 'Shiv Mandir, Jamune', hindiName: 'शिव मंदिर, जामुने', x: 746, z: 302, radius: 18, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'jamune_hanuman_mandir', name: 'Hanuman Mandir, Jamune', hindiName: 'हनुमान मंदिर, जामुने', x: 684, z: 302, radius: 18, color: '#f97316', category: 'temple', district: 'palamu' },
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
  { id: 'kunda_palace', name: 'Kunda Fort Ruins', hindiName: 'कुंदा किला (ऐतिहासिक)', x: 310, z: 148, radius: 30, color: '#d97706', category: 'fort', district: 'chatra' },
  // Chatra District Expanded City, Tourism, 12 Blocks & Playable Settlements
  { id: 'cht_collectorate', name: 'Chatra Collectorate', hindiName: 'चतरा समाहरणालय', x: 440, z: -148, radius: 30, color: '#38bdf8', category: 'service', district: 'chatra' },
  { id: 'cht_civil_court', name: 'Civil Court Chatra', hindiName: 'व्यवहार न्यायालय, चतरा', x: 472, z: -148, radius: 24, color: '#60a5fa', category: 'service', district: 'chatra' },
  { id: 'cht_eco_park', name: 'Eco Park Chatra', hindiName: 'इको पार्क, चतरा', x: 528, z: -144, radius: 28, color: '#22c55e', category: 'park', district: 'chatra' },
  { id: 'cht_vinay_park', name: 'Sahid Vinay Bharti Park', hindiName: 'शहीद विनय भारती पार्क', x: 650, z: -102, radius: 24, color: '#22c55e', category: 'park', district: 'chatra' },
  { id: 'cht_college', name: 'Chatra College', hindiName: 'चतरा महाविद्यालय', x: 410, z: 92, radius: 26, color: '#facc15', category: 'service', district: 'chatra' },
  { id: 'cht_pansalwa_bus', name: 'New Bus Stand Pansalwa', hindiName: 'नया बस स्टैंड, पनसलवा', x: 362, z: 24, radius: 24, color: '#34d399', category: 'transport', district: 'chatra' },
  { id: 'cht_railway_stn', name: 'Chatra Railway Station Area', hindiName: 'चतरा रेलवे स्टेशन क्षेत्र', x: 695, z: 22, radius: 28, color: '#facc15', category: 'transport', district: 'chatra' },
  { id: 'cht_stadium', name: 'Jawaharlal Nehru Stadium', hindiName: 'जवाहरलाल नेहरू स्टेडियम, चतरा', x: 668, z: 78, radius: 36, color: '#4ade80', category: 'park', district: 'chatra' },
  { id: 'cht_kali_temple', name: 'Maa Kali Temple (Chatra)', hindiName: 'माँ काली मंदिर, चतरा', x: 414, z: -36, radius: 20, color: '#f97316', category: 'temple', district: 'chatra' },
  { id: 'cht_kauleshwari_dwar', name: 'Maa Kauleshwari Dwar', hindiName: 'माँ कौलेश्वरी द्वार', x: 390, z: -125, radius: 22, color: '#f59e0b', category: 'gateway', district: 'chatra' },
  { id: 'cht_post_office_chowk', name: 'Post Office Chowk', hindiName: 'पोस्ट ऑफिस चौक, चतरा', x: 440, z: -118, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_rahmat_chowk', name: 'Rahmat Chowk', hindiName: 'रहमत चौक, चतरा', x: 500, z: -65, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_maharana_chowk', name: 'Maharana Pratap Chowk', hindiName: 'महाराणा प्रताप चौक, चतरा', x: 440, z: -65, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_birsa_chowk', name: 'Birsa Chowk (Chatra)', hindiName: 'बिरसा चौक, चतरा', x: 500, z: 122, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_mission_chowk', name: 'Mission Chowk (Chatra)', hindiName: 'मिशन चौक, चतरा', x: 560, z: 122, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_nilamber_chowk', name: 'Nilamber Pitamber Chowk', hindiName: 'नीलाम्बर पीताम्बर भोक्ता चौक', x: 440, z: 122, radius: 18, color: '#f59e0b', category: 'chowk', district: 'chatra' },
  { id: 'cht_bichkiliya_wf', name: 'Bichkiliya Waterfall', hindiName: 'बिचकिलिया जलप्रपात', x: 716, z: -20, radius: 28, color: '#06b6d4', category: 'waterfall', district: 'chatra' },
  { id: 'cht_duari_wf', name: 'Duari / Balbal Waterfall', hindiName: 'दुआरी / बलबल जलप्रपात', x: 716, z: -100, radius: 28, color: '#0ea5e9', category: 'waterfall', district: 'chatra' },
  { id: 'cht_khaywa_wf', name: 'Khaywa Banaroo Waterfall', hindiName: 'खैवा बनारू जलप्रपात', x: 318, z: -195, radius: 28, color: '#0ea5e9', category: 'waterfall', district: 'chatra' },
  { id: 'cht_lakshmanpur_dam', name: 'Lakshmanpur Dam', hindiName: 'लक्ष्मणपुर डैम, चतरा', x: 485, z: -216, radius: 38, color: '#0284c7', category: 'dam', district: 'chatra' },
  { id: 'cht_gudri_bazaar', name: 'Gudri Bazaar (Chatra)', hindiName: 'गुदरी बाजार (12 दुकानें)', x: 618, z: 32, radius: 42, color: '#fb923c', category: 'market', district: 'chatra' },
  { id: 'cht_jawahar_colony', name: 'Jawahar Nagar Colony', hindiName: 'जवाहर नगर कॉलोनी (16 घर)', x: 500, z: 148, radius: 48, color: '#34d399', category: 'residential', district: 'chatra' },
  { id: 'cht_rampur_gram', name: 'Rampur Gram (Chatra)', hindiName: 'रामपुर ग्राम (42 घर · CH-001..042)', x: 450, z: -373, radius: 92, color: '#86efac', category: 'residential', district: 'chatra' },
  { id: 'cht_blk_simaria', name: 'Simaria Block HQ', hindiName: 'सिमरिया प्रखंड मुख्यालय', x: 620, z: 206, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_pratappur', name: 'Pratappur Block HQ', hindiName: 'प्रतापपुर प्रखंड मुख्यालय', x: 274, z: -120, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_hunterganj', name: 'Hunterganj Block HQ', hindiName: 'हंटरगंज प्रखंड मुख्यालय', x: 298, z: -245, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_itkhori', name: 'Itkhori Block HQ', hindiName: 'इटखोरी प्रखंड मुख्यालय', x: 644, z: -210, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_tandwa', name: 'Tandwa Block HQ', hindiName: 'टंडवा प्रखंड मुख्यालय', x: 500, z: 246, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_lawalong', name: 'Lawalong Block HQ', hindiName: 'लावालौंग प्रखंड मुख्यालय', x: 440, z: 246, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_gidhour', name: 'Gidhour Block HQ', hindiName: 'गिद्धौर प्रखंड मुख्यालय', x: 704, z: -145, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_pathalgada', name: 'Pathalgada Block HQ', hindiName: 'पत्थलगड़ा प्रखंड मुख्यालय', x: 704, z: 140, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_mayurhand', name: 'Mayurhand Block HQ', hindiName: 'मयूरहंड प्रखंड मुख्यालय', x: 644, z: -290, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  { id: 'cht_blk_kanhachatti', name: 'Kanhachatti Block HQ', hindiName: 'कान्हाचट्टी प्रखंड मुख्यालय', x: 456, z: -295, radius: 22, color: '#a3e635', category: 'chatra', district: 'chatra' },
  // Palamu Division: Garhwa, Latehar, Betla, Palamu Fort, Netarhat & Ranchi corridor
  { id: 'garhwa_town', name: 'Garhwa Town (Ranka More)', hindiName: 'गढ़वा शहर (रंका मोड़)', x: -295, z: 0, radius: 42, color: '#a3e635', category: 'chowk', district: 'palamu' },
  { id: 'grh_ghanta_ghar', name: 'Ghanta Ghar Chowk (Garhwa)', hindiName: 'घंटा घर चौक, गढ़वा', x: -355, z: 0, radius: 24, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'grh_sahijana_more', name: 'Sahijana More (Garhwa)', hindiName: 'सहिजना मोड़, गढ़वा', x: -415, z: 0, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'grh_ambedkar_chowk', name: 'Ambedkar Chowk (Garhwa)', hindiName: 'अम्बेडकर चौक, गढ़वा', x: -475, z: 0, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'grh_nahar_chowk', name: 'Nahar Chowk (Garhwa)', hindiName: 'नहर चौक, गढ़वा', x: -535, z: 0, radius: 22, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'grh_collectorate', name: 'Garhwa Collectorate', hindiName: 'गढ़वा समाहरणालय', x: -445, z: -86, radius: 34, color: '#38bdf8', category: 'service', district: 'palamu' },
  { id: 'grh_town_hall', name: 'Nilamber-Pitamber Town Hall', hindiName: 'नीलाम्बर-पीताम्बर सांस्कृतिक भवन, गढ़वा', x: -385, z: -86, radius: 30, color: '#60a5fa', category: 'service', district: 'palamu' },
  { id: 'grh_sadar_hospital', name: 'Garhwa Sadar Hospital', hindiName: 'गढ़वा सदर अस्पताल', x: -325, z: -86, radius: 26, color: '#f87171', category: 'service', district: 'palamu' },
  { id: 'grh_railway_stn', name: 'Garhwa Railway Station', hindiName: 'गढ़वा रेलवे स्टेशन', x: -445, z: -29, radius: 30, color: '#facc15', category: 'transport', district: 'palamu' },
  { id: 'grh_bus_stand', name: 'Garhwa Bus Stand', hindiName: 'गढ़वा बस स्टैंड', x: -266, z: 114, radius: 26, color: '#34d399', category: 'transport', district: 'palamu' },
  { id: 'grh_garhdevi_mandir', name: 'Garhdevi Mandir (Garhwa)', hindiName: 'माँ गढ़देवी मंदिर, गढ़वा', x: -385, z: -29, radius: 24, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'grh_krishi_bazaar', name: 'Krishi Bazaar Prangan', hindiName: 'कृषि बाजार प्रांगण, गढ़वा', x: -325, z: 86, radius: 30, color: '#4ade80', category: 'market', district: 'palamu' },
  { id: 'grh_main_bazaar', name: 'Garhwa Main Bazaar', hindiName: 'गढ़वा मुख्य बाजार (12 दुकानें)', x: -415, z: 29, radius: 44, color: '#fb923c', category: 'market', district: 'palamu' },
  { id: 'grh_sahijana_colony', name: 'Sahijana Colony (Garhwa)', hindiName: 'सहिजना कॉलोनी (16 घर)', x: -454, z: 86, radius: 52, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'grh_pipra_gram', name: 'Pipra Gram (Garhwa)', hindiName: 'पिपरा ग्राम (42 घर · GR-V-001..042)', x: -445, z: -206, radius: 88, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'grh_indira_park', name: 'Indira Gandhi Park (Garhwa)', hindiName: 'इंदिरा गांधी पार्क, गढ़वा', x: -505, z: -86, radius: 28, color: '#22c55e', category: 'park', district: 'palamu' },
  { id: 'grh_np_park', name: 'Nilamber-Pitamber Park', hindiName: 'नीलाम्बर-पीताम्बर पार्क, गढ़वा', x: -505, z: -29, radius: 28, color: '#22c55e', category: 'park', district: 'palamu' },
  { id: 'grh_bypass_flyover', name: 'Garhwa Bypass Flyover', hindiName: 'गढ़वा बाईपास फ्लाईओवर', x: -415, z: 146, radius: 34, color: '#38bdf8', category: 'gateway', district: 'palamu' },
  { id: 'latehar_town', name: 'Latehar Town', hindiName: 'लातेहार शहर', x: 295, z: 195, radius: 48, color: '#22c55e', category: 'chowk', district: 'palamu' },
  { id: 'betla_gate', name: 'Betla National Park Gate', hindiName: 'बेतला राष्ट्रीय उद्यान द्वार', x: 0, z: 232, radius: 24, color: '#16a34a', category: 'gateway', district: 'palamu' },
  { id: 'betla_park', name: 'Betla Wildlife Sanctuary', hindiName: 'बेतला वन्यजीव अभ्यारण्य', x: 18, z: 300, radius: 58, color: '#4ade80', category: 'wildlife', district: 'palamu' },
  { id: 'palamu_fort', name: 'Palamu Fort (Chero Heritage)', hindiName: 'पलामू किला (ऐतिहासिक)', x: 150, z: 310, radius: 44, color: '#d97706', category: 'fort', district: 'palamu' },
  { id: 'netarhat_gate', name: 'Netarhat Forest Gateway', hindiName: 'नेतरहाट प्रवेश द्वार', x: 190, z: 412, radius: 26, color: '#10b981', category: 'gateway', district: 'palamu' },
  { id: 'netarhat_plateau', name: 'Netarhat Hill Station', hindiName: 'नेतरहाट (छोटानागपुर की रानी)', x: 190, z: 470, radius: 52, color: '#34d399', category: 'nature', district: 'palamu' },
  { id: 'netarhat_wf', name: 'Upper Ghaghri Waterfall', hindiName: 'ऊपरी घाघरी जलप्रपात', x: 132, z: 488, radius: 30, color: '#06b6d4', category: 'waterfall', district: 'palamu' },
  { id: 'netarhat_viewpoint', name: 'Netarhat Sunset Viewpoint', hindiName: 'नेतरहाट सनसेट पॉइंट', x: 232, z: 492, radius: 26, color: '#fbbf24', category: 'viewpoint', district: 'palamu' },
  { id: 'netarhat_temple', name: 'Netarhat Hilltop Temple', hindiName: 'नेतरहाट पहाड़ी मंदिर', x: 262, z: 442, radius: 28, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'doordarshan_tower', name: 'Doordarshan TV Tower', hindiName: 'दूरदर्शन केंद्र, डाल्टनगंज', x: 146, z: -92, radius: 22, color: '#f43f5e', category: 'viewpoint', district: 'palamu' },
  { id: 'heritage_statue', name: 'Gandhi Statue (Heritage Sq.)', hindiName: 'गांधी प्रतिमा · हेरिटेज स्क्वायर', x: -35, z: 35, radius: 16, color: '#facc15', category: 'chowk', district: 'palamu' },
  { id: 'savi_chowk', name: 'Savi Chowk', hindiName: 'सावी चौक · पलामू', x: -70, z: 162, radius: 18, color: '#f59e0b', category: 'chowk', district: 'palamu' },
  { id: 'savi_store', name: 'Savi Store', hindiName: 'सावी जनरल स्टोर', x: -54, z: 149, radius: 14, color: '#10b981', category: 'market', district: 'palamu' },
  { id: 'shanti_society', name: 'Shanti Niketan Society', hindiName: 'शांति निकेतन सोसाइटी', x: 70, z: 206, radius: 42, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'shanti_mandir', name: 'Shanti Mandir (Temple)', hindiName: 'शांति मंदिर · मेदिनीनगर', x: 126, z: 194, radius: 18, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'masjid_e_noor', name: 'Masjid-e-Noor (Mosque)', hindiName: 'मस्जिद-ए-नूर · मेदिनीनगर', x: 126, z: 222, radius: 18, color: '#22c55e', category: 'temple', district: 'palamu' },
  { id: 'shanti_vihar_colony', name: 'Shanti Vihar Colony', hindiName: 'शांति विहार कॉलोनी (16 घर)', x: -60, z: -206, radius: 48, color: '#34d399', category: 'residential', district: 'palamu' },
  { id: 'redma_koyelpur_bazaar', name: 'Redma–Koyelpur Bazaar', hindiName: 'रेडमा–कोयलपुर बाजार (10 दुकानें)', x: 70, z: -168, radius: 64, color: '#fb923c', category: 'market', district: 'palamu' },
  { id: 'koyelpur_gram', name: 'Koyelpur Gram Village', hindiName: 'कोयलपुर ग्राम (42 घर)', x: 70, z: -292, radius: 95, color: '#86efac', category: 'residential', district: 'palamu' },
  { id: 'koyelpur_talab', name: 'Koyelpur Talab (Pond)', hindiName: 'कोयलपुर तालाब', x: 186, z: -292, radius: 34, color: '#06b6d4', category: 'lake', district: 'palamu' },
  { id: 'gram_devi_mandir', name: 'Gram Devi Mandir', hindiName: 'ग्राम देवी मंदिर, कोयलपुर', x: 70, z: -234, radius: 18, color: '#f97316', category: 'temple', district: 'palamu' },
  { id: 'koyelpur_masjid', name: 'Koyelpur Jama Masjid', hindiName: 'कोयलपुर जामा मस्जिद', x: -62, z: -314, radius: 18, color: '#22c55e', category: 'temple', district: 'palamu' },
  { id: 'ranchi_exp', name: 'NH-39 Corridor to Ranchi', hindiName: 'राँची राजमार्ग (NH-39)', x: 445, z: 215, radius: 28, color: '#38bdf8', category: 'gateway', district: 'ramgarh' },

  // ===== ALL-JHARKHAND TOURISM DESTINATIONS (REAL DISTRICTS) =====
  // Latehar
  { id: 'lodh_wf', name: 'Lodh Falls (Latehar)', hindiName: 'लोध जलप्रपात, लातेहार', x: -140, z: 740, radius: 48, color: '#0ea5e9', category: 'waterfall', district: 'latehar' },
  // Hazaribagh
  { id: 'hazaribagh_lake', name: 'Hazaribagh Lake', hindiName: 'हजारीबाग झील', x: 822, z: -605, radius: 52, color: '#06b6d4', category: 'lake', district: 'hazaribagh' },
  { id: 'hazaribagh_hill', name: 'Hazaribagh Forest & Hill', hindiName: 'हजारीबाग पहाड़ी व वन', x: 1080, z: -560, radius: 62, color: '#22c55e', category: 'hill', district: 'hazaribagh' },
  // Ramgarh
  { id: 'patratu_valley', name: 'Patratu Valley Ghat', hindiName: 'पतरातू घाटी, रामगढ़', x: 940, z: 260, radius: 75, color: '#4ade80', category: 'hill', district: 'ramgarh' },
  { id: 'patratu_dam', name: 'Patratu Dam & Reservoir', hindiName: 'पतरातू डैम, रामगढ़', x: 1060, z: 120, radius: 56, color: '#0284c7', category: 'dam', district: 'ramgarh' },
  // Ranchi Region
  { id: 'jagannath_ranchi', name: 'Jagannath Temple (Ranchi)', hindiName: 'जगन्नाथ मंदिर, राँची', x: 940, z: 620, radius: 48, color: '#f59e0b', category: 'temple', district: 'ranchi' },
  { id: 'rock_garden', name: 'Rock Garden (Ranchi)', hindiName: 'रॉक गार्डन, राँची', x: 1060, z: 520, radius: 46, color: '#a8a29e', category: 'park', district: 'ranchi' },
  { id: 'nakshatra_van', name: 'Nakshatra Van (Ranchi)', hindiName: 'नक्षत्र वन, राँची', x: 1140, z: 620, radius: 46, color: '#34d399', category: 'park', district: 'ranchi' },
  { id: 'hundru_wf', name: 'Hundru Falls (Ranchi)', hindiName: 'हुंडरू जलप्रपात, राँची', x: 1460, z: 480, radius: 56, color: '#0ea5e9', category: 'waterfall', district: 'ranchi' },
  { id: 'jonha_wf', name: 'Jonha Falls (Ranchi)', hindiName: 'जोन्हा जलप्रपात, राँची', x: 1420, z: 680, radius: 52, color: '#06b6d4', category: 'waterfall', district: 'ranchi' },
  { id: 'dassam_wf', name: 'Dassam Falls (Ranchi)', hindiName: 'दशम जलप्रपात, राँची', x: 1280, z: 920, radius: 54, color: '#38bdf8', category: 'waterfall', district: 'ranchi' },
  { id: 'deori_mandir', name: 'Deori Mandir (Tamar)', hindiName: 'देवड़ी मंदिर, तमाड़', x: 1480, z: 980, radius: 48, color: '#ec4899', category: 'temple', district: 'ranchi' },
  { id: 'rnc_albert_ekka', name: 'Albert Ekka Chowk', hindiName: 'अल्बर्ट एक्का चौक, राँची', x: 1020, z: 718, radius: 26, color: '#f59e0b', category: 'chowk', district: 'ranchi' },
  { id: 'rnc_firayalal', name: 'Firayalal Chowk (Main Rd)', hindiName: 'फिरायालाल चौक, मेन रोड', x: 1060, z: 718, radius: 26, color: '#f59e0b', category: 'chowk', district: 'ranchi' },
  { id: 'rnc_flyover', name: 'Kanta Toli–Sujata Flyover', hindiName: 'कांटा टोली–सुजाता फ्लाईओवर', x: 1110, z: 718, radius: 42, color: '#38bdf8', category: 'gateway', district: 'ranchi' },
  { id: 'rnc_lalpur', name: 'Lalpur & Main Rd Bazaar', hindiName: 'लालपुर व मेन रोड बाजार (12 दुकानें)', x: 1180, z: 718, radius: 44, color: '#fb923c', category: 'market', district: 'ranchi' },
  { id: 'rnc_birsa_chowk', name: 'Birsa Chowk (Doranda/Hinoo)', hindiName: 'बिरसा चौक (डोरंडा/हिनू)', x: 1020, z: 768, radius: 26, color: '#f59e0b', category: 'chowk', district: 'ranchi' },
  { id: 'rnc_airport', name: 'Birsa Munda Airport', hindiName: 'बिरसा मुंडा हवाई अड्डा, राँची', x: 1060, z: 852, radius: 52, color: '#60a5fa', category: 'transport', district: 'ranchi' },
  { id: 'rnc_rims', name: 'RIMS / Ranchi Sadar Hospital', hindiName: 'रिम्स / राँची सदर अस्पताल', x: 1180, z: 752, radius: 30, color: '#f87171', category: 'service', district: 'ranchi' },
  { id: 'rnc_univ', name: 'Ranchi University', hindiName: 'राँची विश्वविद्यालय', x: 960, z: 534, radius: 32, color: '#facc15', category: 'service', district: 'ranchi' },
  { id: 'rnc_morabadi', name: 'Morabadi Ground', hindiName: 'मोराबादी मैदान', x: 960, z: 454, radius: 44, color: '#4ade80', category: 'park', district: 'ranchi' },
  { id: 'rnc_ratu_chowk', name: 'Ratu Chowk', hindiName: 'रातू चौक', x: 892, z: 560, radius: 24, color: '#f59e0b', category: 'chowk', district: 'ranchi' },
  { id: 'rnc_harmu_colony', name: 'Harmu Housing Colony', hindiName: 'हरमू हाउसिंग कॉलोनी (16 घर)', x: 822, z: 614, radius: 52, color: '#34d399', category: 'residential', district: 'ranchi' },
  { id: 'rnc_rampur_gram', name: 'Rampur Gram (Ormanjhi)', hindiName: 'रामपुर ग्राम (42 घर · RP-001..042)', x: 836, z: 808, radius: 88, color: '#86efac', category: 'residential', district: 'ranchi' },
  // Giridih
  { id: 'parasnath_hill', name: 'Parasnath Hill / Shikharji', hindiName: 'पारसनाथ पहाड़ी / शिखरजी, गिरिडीह', x: 1580, z: -480, radius: 85, color: '#fb923c', category: 'hill', district: 'giridih' },
  // Deoghar
  { id: 'baidyanath_dham', name: 'Baba Baidyanath Dham', hindiName: 'बाबा बैद्यनाथ धाम, देवघर', x: 2080, z: -722, radius: 78, color: '#fef08a', category: 'temple', district: 'deoghar' },
  // Dumka
  { id: 'massanjore_dam', name: 'Massanjore Dam (Dumka)', hindiName: 'मसानजोर डैम, दुमका', x: 2430, z: -252, radius: 72, color: '#0284c7', category: 'dam', district: 'dumka' },
  // Jamshedpur (East Singhbhum)
  { id: 'jubilee_park', name: 'Jubilee Park (Jamshedpur)', hindiName: 'जुबली पार्क, जमशेदपुर', x: 1740, z: 1180, radius: 60, color: '#4ade80', category: 'park', district: 'jamshedpur' },
  { id: 'tata_zoo', name: 'Tata Steel Zoological Park', hindiName: 'टाटा स्टील चिड़ियाघर, जमशेदपुर', x: 1840, z: 1160, radius: 54, color: '#a3e635', category: 'zoo', district: 'jamshedpur' },
  { id: 'dimna_lake', name: 'Dimna Lake (Jamshedpur)', hindiName: 'डिम्ना झील, जमशेदपुर', x: 1880, z: 1020, radius: 74, color: '#0ea5e9', category: 'lake', district: 'jamshedpur' },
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
  if (x < -210) return 'Garhwa District';
  if (z > 395 && x > 80 && x < 320) {
    if (Math.hypot(x - NETARHAT_TEMPLE_ZONE.x, z - NETARHAT_TEMPLE_ZONE.z) < 28) return 'Netarhat Hilltop Temple';
    if (Math.hypot(x - NETARHAT_WATERFALL_ZONE.x, z - NETARHAT_WATERFALL_ZONE.z) < 30) return 'Upper Ghaghri Waterfall';
    if (Math.hypot(x - NETARHAT_VIEWPOINT_ZONE.x, z - NETARHAT_VIEWPOINT_ZONE.z) < 26) return 'Netarhat Sunset Viewpoint';
    return 'Netarhat Hill Station';
  }
  if (z > 220 && z <= 395) {
    if (Math.hypot(x - PALAMU_FORT_ZONE.x, z - PALAMU_FORT_ZONE.z) < 42) return 'Palamu Fort';
    if (Math.hypot(x - BETLA_ZONE.x, z - BETLA_ZONE.z) < 62) return 'Betla National Park';
  }
  if (x >= 210 && x < 380 && Math.abs(z) < 42) {
    return 'Palamu – Chatra Highway';
  }
  let closest = getNearestDistrict(x, z).name + ' District';
  let minDist = Infinity;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(x - lm.x, z - lm.z);
    if (d < Math.max(lm.radius, 45) && d < minDist) {
      minDist = d;
      closest = lm.name;
    }
  }
  return closest;
}

export type WorldBiome = 'city' | 'forest' | 'waterfall' | 'temple' | 'hill' | 'lake' | 'highway';

export function getBiomeAt(x: number, z: number): WorldBiome {
  for (const wf of WATERFALL_ZONES) {
    if (Math.hypot(x - wf.x, z - wf.z) < wf.radius) return 'waterfall';
  }
  for (const lm of LANDMARKS) {
    if (Math.hypot(x - lm.x, z - lm.z) < Math.max(lm.radius * 1.1, 48)) {
      if (lm.category === 'temple') return 'temple';
      if (lm.category === 'lake' || lm.category === 'dam') return 'lake';
      if (lm.category === 'hill' || lm.category === 'viewpoint') return 'hill';
      if (lm.category === 'wildlife' || lm.category === 'nature' || lm.category === 'park') return 'forest';
    }
  }
  if (x >= -150 && x <= 170 && z >= -140 && z <= 170) return 'city';
  if (Math.abs(z) < 28 && x >= 170 && x <= 900) return 'highway';
  return 'forest';
}
