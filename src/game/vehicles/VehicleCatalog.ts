import type { HornType, VehicleCategory, VehicleMeta, VehicleType } from '../GameState';

export const SHOWROOM_COLORS = [
  { name: 'Pearl White', hex: 0xf1f5f9 },
  { name: 'Obsidian Black', hex: 0x181c24 },
  { name: 'Crimson Red', hex: 0xb91c1c },
  { name: 'Royal Blue', hex: 0x1d4ed8 },
  { name: 'Sunburst Gold', hex: 0xd97706 },
  { name: 'Forest Emerald', hex: 0x15803d },
  { name: 'Titanium Grey', hex: 0x64748b },
  { name: 'Sunset Orange', hex: 0xea580c },
  { name: 'Highway Saffron', hex: 0xf59e0b },
];

export const SHOWROOM_CATEGORIES: { id: VehicleCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Vehicles' },
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'sedan', label: 'Sedan' },
  { id: 'suv', label: 'SUV' },
  { id: 'luxury_suv', label: 'Luxury SUV' },
  { id: 'sports', label: 'Sports Car' },
  { id: 'supercar', label: 'Supercar' },
  { id: 'vintage', label: 'Vintage / Jeep' },
  { id: 'commercial', label: 'Tractor / Bus / Auto' },
  { id: 'truck', label: 'Indian Trucks' },
];

export interface HornCatalogItem {
  id: HornType;
  name: string;
  hindiName: string;
  description: string;
  price: number;
}

export const HORN_CATALOG: HornCatalogItem[] = [
  { id: 'standard', name: 'Standard Car Horn', hindiName: 'स्टैंडर्ड हॉर्न', description: 'Crisp factory city horn.', price: 0 },
  { id: 'dualtone', name: 'Dual-Tone Horn', hindiName: 'ड्यूल टोन हॉर्न', description: 'Rich twin-note executive chime.', price: 1200 },
  { id: 'suv_deep', name: 'Deep SUV Horn', hindiName: 'डीप एसयूवी हॉर्न', description: 'Commanding low-bass dual horn.', price: 1800 },
  { id: 'vintage', name: 'Classic Vintage Horn', hindiName: 'विंटेज हॉर्न', description: 'Nostalgic retro Ambassador tone.', price: 2200 },
  { id: 'truck_air', name: 'Truck Air Horn', hindiName: 'ट्रक एयर हॉर्न', description: 'Powerful triple-blast highway horn.', price: 3200 },
  { id: 'musical', name: 'Musical Decorative Horn', hindiName: 'म्यूज़िकल हॉर्न', description: 'Colourful Indian highway melody.', price: 4500 },
];

export const VEHICLE_CATALOG: Record<VehicleType, VehicleMeta> = {
  commuter_bike: {
    type: 'commuter_bike', name: 'Indian Motorcycle', hindiName: 'बाइक (कम्यूटर)', brand: 'Palamu Moto',
    maxSpeed: 22, accel: 12, brake: 18, turnSpeed: 2.35, fuelCapacity: 40, fuelBurn: 0.45,
    color: 0x111827, accentColor: 0xb91c1c, price: 0, category: 'bike', defaultHorn: 'standard',
  },
  sport_bike: {
    type: 'sport_bike', name: 'Sport Motorcycle', hindiName: 'स्पोर्ट्स बाइक', brand: 'Palamu Moto',
    maxSpeed: 31, accel: 17, brake: 22, turnSpeed: 2.55, fuelCapacity: 45, fuelBurn: 0.65,
    color: 0xdc2626, accentColor: 0xf8fafc, price: 0, category: 'bike', defaultHorn: 'dualtone',
  },
  auto: {
    type: 'auto', name: 'Auto Rickshaw', hindiName: 'ऑटो रिक्शा', brand: 'Jharkhand EV',
    maxSpeed: 16, accel: 8.5, brake: 14, turnSpeed: 2.35, fuelCapacity: 55, fuelBurn: 0.35,
    color: 0x15803d, accentColor: 0xfacc15, price: 0, category: 'commercial', defaultHorn: 'standard',
  },
  bus: {
    type: 'bus', name: 'City Bus', hindiName: 'मेदिनीनगर बस', brand: 'Betla Transit',
    maxSpeed: 17, accel: 6.2, brake: 11, turnSpeed: 1.25, fuelCapacity: 160, fuelBurn: 0.95,
    color: 0xf1f5f9, accentColor: 0x0284c7, price: 0, category: 'commercial', isTruck: true, defaultHorn: 'truck_air',
  },
  tractor: {
    type: 'tractor', name: 'Kisan Field Tractor', hindiName: 'किसान ट्रैक्टर (4WD)', brand: 'Palamu Agri',
    maxSpeed: 11.5, accel: 8.6, brake: 13.5, turnSpeed: 1.65, fuelCapacity: 120, fuelBurn: 0.62,
    color: 0x1d4ed8, accentColor: 0xe5e7eb, price: 0, category: 'commercial', showroom: true, isTruck: false, defaultHorn: 'vintage',
    mass: 2.1, grip: 1.08, bodyRoll: 0.9, suspensionTravel: 0.08,
  },

  // Hatchbacks
  hatchback: {
    type: 'hatchback', name: 'City Hatchback', hindiName: 'हैचबैक कार', brand: 'Indra Motors',
    maxSpeed: 24, accel: 10.5, brake: 17, turnSpeed: 2.05, fuelCapacity: 80, fuelBurn: 0.55,
    color: 0xe2e8f0, accentColor: 0x1e293b, price: 0, category: 'hatchback', showroom: true, isCar: true, defaultHorn: 'standard',
  },
  altoz_turbo: {
    type: 'altoz_turbo', name: 'Altoz Turbo', hindiName: 'ऑल्टोज़ टर्बो', brand: 'Indra Motors',
    maxSpeed: 28, accel: 13.5, brake: 19, turnSpeed: 2.2, fuelCapacity: 85, fuelBurn: 0.58,
    color: 0xd97706, accentColor: 0x111827, price: 18000, category: 'hatchback', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },

  // Sedans
  sedan: {
    type: 'sedan', name: 'Executive Sedan', hindiName: 'सेडान कार', brand: 'Kaveri Auto',
    maxSpeed: 27, accel: 12, brake: 19, turnSpeed: 1.95, fuelCapacity: 90, fuelBurn: 0.62,
    color: 0x1e3a5f, accentColor: 0xd1d5db, price: 22000, category: 'sedan', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },
  vernax_sport: {
    type: 'vernax_sport', name: 'VernaX Sport', hindiName: 'वर्नाएक्स स्पोर्ट', brand: 'Kaveri Auto',
    maxSpeed: 31, accel: 14.5, brake: 21, turnSpeed: 2.05, fuelCapacity: 95, fuelBurn: 0.68,
    color: 0xb91c1c, accentColor: 0x0f172a, price: 36000, category: 'sedan', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },
  luxury_sedan: {
    type: 'luxury_sedan', name: 'Imperial Luxury Sedan', hindiName: 'इम्पीरियल लक्ज़री सेडान', brand: 'DTO Reserve',
    maxSpeed: 32, accel: 15, brake: 22, turnSpeed: 1.95, fuelCapacity: 100, fuelBurn: 0.72,
    color: 0x181c24, accentColor: 0xf59e0b, price: 58000, unlockLevel: 3, category: 'sedan', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },

  // SUVs
  suv: {
    type: 'suv', name: 'Palamu SUV', hindiName: 'पलामू एसयूवी', brand: 'Vindhya 4x4',
    maxSpeed: 25, accel: 10.5, brake: 16, turnSpeed: 1.75, fuelCapacity: 110, fuelBurn: 0.78,
    color: 0x2f3b31, accentColor: 0x9ca3af, price: 28000, category: 'suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
    mass: 1.45, grip: 0.92, bodyRoll: 1.15, suspensionTravel: 0.08,
  },
  scorpio_s11: {
    type: 'scorpio_s11', name: 'Mahindra Scorpio S11', hindiName: 'महिंद्रा स्कॉर्पियो S11 (काला)', brand: 'Mahindra',
    maxSpeed: 31, accel: 13.8, brake: 19.5, turnSpeed: 1.88, fuelCapacity: 120, fuelBurn: 0.82,
    color: 0x111318, accentColor: 0xd4d4d8, price: 42000, category: 'suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
    mass: 1.65, grip: 0.95, bodyRoll: 1.28, suspensionTravel: 0.1,
  },
  scorpio_s12: {
    type: 'scorpio_s12', name: 'Mahindra Scorpio S12', hindiName: 'महिंद्रा स्कॉर्पियो S12 क्लासिक', brand: 'Mahindra',
    maxSpeed: 33, accel: 14.8, brake: 20.5, turnSpeed: 1.92, fuelCapacity: 125, fuelBurn: 0.86,
    color: 0x0b0d12, accentColor: 0xe5e7eb, price: 49000, category: 'suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
    mass: 1.68, grip: 0.97, bodyRoll: 1.18, suspensionTravel: 0.095,
  },
  thar_black: {
    type: 'thar_black', name: 'Mahindra Thar Black 4x4', hindiName: 'महिंद्रा थार ब्लैक 4x4', brand: 'Mahindra',
    maxSpeed: 29, accel: 13.2, brake: 18.5, turnSpeed: 2.02, fuelCapacity: 115, fuelBurn: 0.88,
    color: 0x0f1115, accentColor: 0x3f3f46, price: 46000, category: 'suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
    mass: 1.52, grip: 1.0, bodyRoll: 1.32, suspensionTravel: 0.115,
  },
  thakur_4x4: {
    type: 'thakur_4x4', name: 'Thakur 4x4 Off-Road', hindiName: 'ठाकुर ऑफ-रोड एसयूवी', brand: 'Vindhya 4x4',
    maxSpeed: 28, accel: 12.5, brake: 18, turnSpeed: 1.82, fuelCapacity: 120, fuelBurn: 0.85,
    color: 0x181c24, accentColor: 0xf59e0b, price: 45000, category: 'suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
    mass: 1.55, grip: 0.98, bodyRoll: 1.2, suspensionTravel: 0.1,
  },
  koel_monarch: {
    type: 'koel_monarch', name: 'Koel Monarch', hindiName: 'कोयल मोनार्क लक्ज़री', brand: 'DTO Reserve',
    maxSpeed: 30, accel: 13.8, brake: 20, turnSpeed: 1.76, fuelCapacity: 130, fuelBurn: 0.9,
    color: 0xf1f5f9, accentColor: 0xd97706, price: 68000, category: 'luxury_suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
  },
  maharaja_lwb: {
    type: 'maharaja_lwb', name: 'Maharaja LWB', hindiName: 'महाराजा लक्ज़री एसयूवी', brand: 'DTO Reserve',
    maxSpeed: 31, accel: 14.2, brake: 21, turnSpeed: 1.72, fuelCapacity: 140, fuelBurn: 0.96,
    color: 0x1e293b, accentColor: 0xe2e8f0, price: 92000, unlockLevel: 5, category: 'luxury_suv', showroom: true, isCar: true, defaultHorn: 'suv_deep',
  },

  // Sports & Supercars
  ranchi_gt: {
    type: 'ranchi_gt', name: 'Ranchi GT', hindiName: 'रांची जीटी स्पोर्ट्स', brand: 'Surya Velocity',
    maxSpeed: 36, accel: 18, brake: 24, turnSpeed: 2.25, fuelCapacity: 90, fuelBurn: 0.95,
    color: 0x1d4ed8, accentColor: 0xf8fafc, price: 85000, category: 'sports', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },
  storm_coupe: {
    type: 'storm_coupe', name: 'Storm Coupe', hindiName: 'स्टॉर्म कूप', brand: 'Surya Velocity',
    maxSpeed: 38, accel: 19.5, brake: 25, turnSpeed: 2.32, fuelCapacity: 92, fuelBurn: 1.0,
    color: 0xea580c, accentColor: 0x0f172a, price: 115000, category: 'sports', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },
  apex_v10: {
    type: 'apex_v10', name: 'Apex V10', hindiName: 'एपेक्स वी10 सुपरकार', brand: 'DTO Hyper',
    maxSpeed: 42, accel: 22.5, brake: 27, turnSpeed: 2.35, fuelCapacity: 95, fuelBurn: 1.15,
    color: 0xb91c1c, accentColor: 0xfacc15, price: 165000, unlockLevel: 6, category: 'supercar', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },
  solar_hyper: {
    type: 'solar_hyper', name: 'Solar Hyper', hindiName: 'सोलर हाइपरकार', brand: 'DTO Hyper',
    maxSpeed: 46, accel: 25, brake: 29, turnSpeed: 2.4, fuelCapacity: 100, fuelBurn: 1.25,
    color: 0xd97706, accentColor: 0x111827, price: 225000, unlockLevel: 10, category: 'supercar', showroom: true, isCar: true, defaultHorn: 'dualtone',
  },

  // Vintage, Retro Ambassador & Classic Jeep
  vintage_classic: {
    type: 'vintage_classic', name: 'Vintage Classic', hindiName: 'विंटेज क्लासिक कार', brand: 'Heritage 1962',
    maxSpeed: 21, accel: 8.5, brake: 14, turnSpeed: 1.85, fuelCapacity: 75, fuelBurn: 0.65,
    color: 0x7f1d1d, accentColor: 0xfef3c7, price: 34000, category: 'vintage', showroom: true, isCar: true, defaultHorn: 'vintage',
  },
  retro_ambassador: {
    type: 'retro_ambassador', name: 'Rajdoot Classic', hindiName: 'राजदूत एम्बेसडर स्टाइल', brand: 'Bengal Motors',
    maxSpeed: 22, accel: 9.0, brake: 14.5, turnSpeed: 1.85, fuelCapacity: 80, fuelBurn: 0.62,
    color: 0xf1f5f9, accentColor: 0x334155, price: 26000, category: 'vintage', showroom: true, isCar: true, defaultHorn: 'vintage',
  },
  classic_jeep: {
    type: 'classic_jeep', name: 'Betla Classic Jeep', hindiName: 'बेतला क्लासिक जीप', brand: 'Vindhya 4x4',
    maxSpeed: 24, accel: 10.5, brake: 15.5, turnSpeed: 2.0, fuelCapacity: 85, fuelBurn: 0.72,
    color: 0x365314, accentColor: 0x18181b, price: 24000, category: 'vintage', showroom: true, isCar: true, defaultHorn: 'vintage',
  },

  // 9 Realistic Indian Commercial Trucks
  truck: {
    type: 'truck', name: 'Indian Cargo Truck', hindiName: 'मालवाहक ट्रक', brand: 'Koel Heavy',
    maxSpeed: 16, accel: 5.5, brake: 10, turnSpeed: 1.2, fuelCapacity: 180, fuelBurn: 1.05,
    color: 0xb45309, accentColor: 0x15803d, price: 0, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_10wheeler: {
    type: 'truck_10wheeler', name: '10-Wheeler Heavy Truck', hindiName: '10-चक्का हैवी ट्रक', brand: 'Koel Heavy',
    maxSpeed: 16, accel: 5.2, brake: 9.8, turnSpeed: 1.15, fuelCapacity: 220, fuelBurn: 1.2,
    color: 0x0f766e, accentColor: 0xf59e0b, price: 48000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_multiaxle: {
    type: 'truck_multiaxle', name: 'Multi-Axle Transport', hindiName: 'मल्टी-एक्सल ट्रांसपोर्ट', brand: 'Tatanagar Diesel',
    maxSpeed: 15.5, accel: 4.8, brake: 9.5, turnSpeed: 1.08, fuelCapacity: 260, fuelBurn: 1.35,
    color: 0x1e3a8a, accentColor: 0xfacc15, price: 62000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_container: {
    type: 'truck_container', name: 'Indian Container Truck', hindiName: 'कंटेनर ट्रक', brand: 'Tatanagar Diesel',
    maxSpeed: 17, accel: 5.6, brake: 10.2, turnSpeed: 1.12, fuelCapacity: 240, fuelBurn: 1.25,
    color: 0xb91c1c, accentColor: 0xe2e8f0, price: 70000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_dumper: {
    type: 'truck_dumper', name: 'Mining Dumper Truck', hindiName: 'डम्पर ट्रक', brand: 'Palamu Mining',
    maxSpeed: 15, accel: 5.8, brake: 10.5, turnSpeed: 1.22, fuelCapacity: 200, fuelBurn: 1.3,
    color: 0xd97706, accentColor: 0x18181b, price: 54000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_cement: {
    type: 'truck_cement', name: 'Cement Tanker', hindiName: 'सीमेंट टैंकर', brand: 'Palamu Mining',
    maxSpeed: 15.5, accel: 5.0, brake: 9.6, turnSpeed: 1.12, fuelCapacity: 210, fuelBurn: 1.22,
    color: 0x64748b, accentColor: 0xf1f5f9, price: 66000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_fuel: {
    type: 'truck_fuel', name: 'Fuel Tanker', hindiName: 'पेट्रोल/डीज़ल टैंकर', brand: 'Bharat Haul',
    maxSpeed: 16, accel: 5.2, brake: 9.8, turnSpeed: 1.15, fuelCapacity: 240, fuelBurn: 1.18,
    color: 0x0369a1, accentColor: 0xf97316, price: 72000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_longhaul: {
    type: 'truck_longhaul', name: 'Long-Haul Express', hindiName: 'लॉन्ग-हॉल एक्सप्रेस ट्रक', brand: 'Bharat Haul',
    maxSpeed: 19, accel: 6.4, brake: 11, turnSpeed: 1.2, fuelCapacity: 280, fuelBurn: 1.28,
    color: 0x15803d, accentColor: 0xfef08a, price: 78000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'truck_air',
  },
  truck_decorated: {
    type: 'truck_decorated', name: 'Highway Raja Truck', hindiName: 'सजा हुआ हाईवे राजा ट्रक', brand: 'JH-03 Customs',
    maxSpeed: 18, accel: 6.0, brake: 10.6, turnSpeed: 1.18, fuelCapacity: 240, fuelBurn: 1.2,
    color: 0xea580c, accentColor: 0x22c55e, price: 82000, category: 'truck', showroom: true, isTruck: true, defaultHorn: 'musical',
  },
};

export const VEHICLE_LIST: VehicleMeta[] = Object.values(VEHICLE_CATALOG);
export const SHOWROOM_VEHICLES: VehicleMeta[] = VEHICLE_LIST.filter((v) => v.showroom);
