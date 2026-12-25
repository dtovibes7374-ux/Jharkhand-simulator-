import type { JobKind } from '../GameState';

export interface JobLocationPoint {
  label: string;
  x: number;
  z: number;
}

export interface JobDef {
  id: JobKind;
  title: string;
  hindiTitle: string;
  description: string;
  baseReward: number;
  xpReward: number;
  minLevel: number;
  requireVehicle: boolean;
  pairs: {
    pickup: JobLocationPoint;
    dropoff: JobLocationPoint;
  }[];
}

export const JOB_CATALOG: JobDef[] = [
  {
    id: 'taxi',
    title: 'Taxi Driver',
    hindiTitle: 'टैक्सी ड्राइवर',
    description: 'Pick up passengers across Medininagar chowks and drop them safely.',
    baseReward: 1800,
    xpReward: 250,
    minLevel: 1,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Redma Chowk', x: 0, z: 0 }, dropoff: { label: 'Bus Stand', x: 120, z: 120 } },
      { pickup: { label: 'Railway Station', x: -120, z: -70 }, dropoff: { label: 'Hospital', x: -70, z: 70 } },
      { pickup: { label: 'Sadiq Chowk', x: 70, z: 0 }, dropoff: { label: 'Chhahamuhan', x: 0, z: -70 } },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery Boy',
    hindiTitle: 'डिलीवरी बॉय',
    description: 'Pick up market orders and deliver them to colony homes.',
    baseReward: 1200,
    xpReward: 100,
    minLevel: 1,
    requireVehicle: false,
    pairs: [
      { pickup: { label: 'Daltonganj Market', x: -70, z: 0 }, dropoff: { label: 'Personal House', x: -102, z: 162 } },
      { pickup: { label: 'Shopping Complex', x: 0, z: -70 }, dropoff: { label: 'Residential Colony', x: -70, z: 120 } },
      { pickup: { label: 'Local Shops', x: 0, z: 0 }, dropoff: { label: 'School Gate', x: 120, z: -70 } },
    ],
  },
  {
    id: 'food_delivery',
    title: 'Food Delivery',
    hindiTitle: 'फूड डिलीवरी',
    description: 'Deliver hot meals from Daltonganj restaurants to customers fast.',
    baseReward: 1400,
    xpReward: 150,
    minLevel: 1,
    requireVehicle: false,
    pairs: [
      { pickup: { label: 'Food Restaurant', x: -70, z: -70 }, dropoff: { label: 'Police Station', x: 0, z: 120 } },
      { pickup: { label: 'Tea & Snacks', x: 0, z: 0 }, dropoff: { label: 'DTO Vibes Motors', x: 166, z: 108 } },
      { pickup: { label: 'Daltonganj Market', x: 0, z: -70 }, dropoff: { label: 'Koel River Ghat', x: -156, z: 0 } },
    ],
  },
  {
    id: 'parcel_delivery',
    title: 'Parcel Delivery',
    hindiTitle: 'पार्सल डिलीवरी',
    description: 'Transport sealed courier parcels between stations and offices.',
    baseReward: 1600,
    xpReward: 250,
    minLevel: 2,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Railway Station', x: -120, z: -120 }, dropoff: { label: 'DTO Vibes Auto Service', x: 166, z: -124 } },
      { pickup: { label: 'Bus Stand', x: 120, z: 70 }, dropoff: { label: 'Hospital', x: -120, z: 70 } },
      { pickup: { label: 'Shopping Complex', x: 70, z: -70 }, dropoff: { label: 'Personal House', x: -102, z: 162 } },
    ],
  },
  {
    id: 'bus',
    title: 'Bus Driver',
    hindiTitle: 'बस ड्राइवर',
    description: 'Operate the city bus corridor connecting Bus Stand, Chowks and Station.',
    baseReward: 2400,
    xpReward: 300,
    minLevel: 2,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Bus Stand', x: 120, z: 120 }, dropoff: { label: 'Railway Station', x: -120, z: -70 } },
      { pickup: { label: 'Chhahamuhan', x: 0, z: -70 }, dropoff: { label: 'Koel River Bridge', x: -156, z: 0 } },
      { pickup: { label: 'Sadiq Chowk', x: 70, z: 0 }, dropoff: { label: 'Residential Colony', x: -70, z: 120 } },
    ],
  },
  {
    id: 'truck',
    title: 'Truck Driver',
    hindiTitle: 'ट्रक ड्राइवर',
    description: 'Haul heavy cargo loads between industrial depots and outskirts.',
    baseReward: 3000,
    xpReward: 500,
    minLevel: 3,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Village Outskirts', x: 166, z: 0 }, dropoff: { label: 'Railway Yard', x: -120, z: -120 } },
      { pickup: { label: 'Bus Depot', x: 120, z: 120 }, dropoff: { label: 'Auto Service Depot', x: 166, z: -124 } },
      { pickup: { label: 'Koel Bridge Approach', x: -120, z: 0 }, dropoff: { label: 'East Highway', x: 166, z: 70 } },
    ],
  },
  {
    id: 'transport_company',
    title: 'Transport Company Driver',
    hindiTitle: 'ट्रांसपोर्ट कंपनी ड्राइवर',
    description: 'Long-haul freight contracts across Palamu logistics hubs.',
    baseReward: 4200,
    xpReward: 550,
    minLevel: 4,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Auto Service Depot', x: 166, z: -124 }, dropoff: { label: 'Personal House Road', x: -102, z: 162 } },
      { pickup: { label: 'Railway Station', x: -120, z: -120 }, dropoff: { label: 'DTO Vibes Motors', x: 166, z: 108 } },
    ],
  },
  {
    id: 'dealer_assistant',
    title: 'Car Dealer Assistant',
    hindiTitle: 'कार डीलर असिस्टेंट',
    description: 'Deliver fresh showroom vehicles to VIP customers and the wash bay.',
    baseReward: 3400,
    xpReward: 400,
    minLevel: 3,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'DTO Vibes Motors', x: 166, z: 108 }, dropoff: { label: 'Car Wash Bay', x: 166, z: -42 } },
      { pickup: { label: 'Car Wash Bay', x: 166, z: -42 }, dropoff: { label: 'DTO Vibes Motors', x: 166, z: 108 } },
    ],
  },
  {
    id: 'service_worker',
    title: 'Vehicle Service Worker',
    hindiTitle: 'वाहन सर्विस वर्कर',
    description: 'Road-test repaired vehicles and return them to owners around town.',
    baseReward: 2900,
    xpReward: 350,
    minLevel: 2,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'DTO Vibes Auto Service', x: 166, z: -124 }, dropoff: { label: 'Hospital Gate', x: -70, z: 70 } },
      { pickup: { label: 'Petrol Pump Avenue', x: 120, z: -70 }, dropoff: { label: 'Police Station', x: 0, z: 120 } },
    ],
  },
  {
    id: 'private_driver',
    title: 'Private Driver',
    hindiTitle: 'प्राइवेट ड्राइवर',
    description: 'Chauffeur VIP guests from DTO Vibes Motors to luxury residences.',
    baseReward: 3600,
    xpReward: 450,
    minLevel: 4,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'DTO Vibes Motors', x: 166, z: 108 }, dropoff: { label: 'Personal House', x: -102, z: 162 } },
      { pickup: { label: 'School Main Road', x: 120, z: -120 }, dropoff: { label: 'Redma Chowk', x: 0, z: 0 } },
    ],
  },
  {
    id: 'vehicle_transport',
    title: 'Vehicle Transport',
    hindiTitle: 'वाहन ट्रांसपोर्ट',
    description: 'Move showroom and serviced cars safely across the DTO Vibes network.',
    baseReward: 4500,
    xpReward: 600,
    minLevel: 5,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'DTO Vibes Motors', x: 166, z: 108 }, dropoff: { label: 'DTO Vibes Auto Service', x: 166, z: -124 } },
      { pickup: { label: 'Auto Service Bay', x: 166, z: -124 }, dropoff: { label: 'Personal House', x: -102, z: 162 } },
    ],
  },
  {
    id: 'explorer',
    title: 'City Explorer',
    hindiTitle: 'सिटी एक्सप्लोरर',
    description: 'Scout scenic routes from Koel River to the hills and village outskirts.',
    baseReward: 2500,
    xpReward: 750,
    minLevel: 1,
    requireVehicle: false,
    pairs: [
      { pickup: { label: 'Koel River Bridge', x: -156, z: 0 }, dropoff: { label: 'Village Outskirts', x: 166, z: 0 } },
      { pickup: { label: 'Personal House', x: -102, z: 162 }, dropoff: { label: 'School Road', x: 120, z: -120 } },
      { pickup: { label: 'Redma Chowk', x: 0, z: 0 }, dropoff: { label: 'Chatra Town Centre', x: 500, z: 0 } },
    ],
  },
  {
    id: 'tourist_guide',
    title: 'Chatra Tourist Guide',
    hindiTitle: 'चतरा टूरिस्ट गाइड',
    description: 'Lead visitors from Chatra Town to historic temples and scenic waterfalls.',
    baseReward: 3800,
    xpReward: 550,
    minLevel: 1,
    requireVehicle: false,
    pairs: [
      { pickup: { label: 'Chatra Guest House', x: 472, z: -24 }, dropoff: { label: 'Maa Bhadrakali Temple', x: 560, z: -165 } },
      { pickup: { label: 'Chatra Town Centre', x: 500, z: 0 }, dropoff: { label: 'Tamasin Waterfall', x: 640, z: -60 } },
    ],
  },
  {
    id: 'temple_transport',
    title: 'Temple Visitor Transport',
    hindiTitle: 'मंदिर यात्री सेवा',
    description: 'Safely drive pilgrims to Maa Bhadrakali (Itkhori) and Maa Kauleshwari (Kolhua Hill).',
    baseReward: 4400,
    xpReward: 620,
    minLevel: 1,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Chatra Bus Stand', x: 535, z: 65 }, dropoff: { label: 'Maa Bhadrakali Temple, Itkhori', x: 560, z: -165 } },
      { pickup: { label: 'Chatra Town Centre', x: 500, z: 0 }, dropoff: { label: 'Maa Kauleshwari, Kolhua Hill', x: 390, z: -175 } },
    ],
  },
  {
    id: 'waterfall_transport',
    title: 'Waterfall Visitor Transport',
    hindiTitle: 'जलप्रपात यात्री सेवा',
    description: 'Drive nature lovers to Tamasin and Maludah waterfalls along forest roads.',
    baseReward: 4800,
    xpReward: 680,
    minLevel: 1,
    requireVehicle: true,
    pairs: [
      { pickup: { label: 'Chatra Town Centre', x: 500, z: 0 }, dropoff: { label: 'Tamasin Waterfall', x: 640, z: -60 } },
      { pickup: { label: 'Chatra Market', x: 465, z: 45 }, dropoff: { label: 'Maludah Waterfall', x: 630, z: 120 } },
      { pickup: { label: 'DTO Vibes Motors (Palamu)', x: 166, z: 108 }, dropoff: { label: 'Tamasin Waterfall (Chatra)', x: 640, z: -60 } },
    ],
  },
];

export function getJobById(id: JobKind): JobDef | undefined {
  return JOB_CATALOG.find((j) => j.id === id);
}
