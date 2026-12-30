import type { VehicleType } from '../GameState';

export type VehiclePhysicsClass =
  | 'car'
  | 'suv_4x4'
  | 'sports'
  | 'supercar'
  | 'vintage'
  | 'truck'
  | 'bus'
  | 'tractor'
  | 'auto'
  | 'commuter_bike'
  | 'sport_bike';

export interface VehiclePhysicsPreset {
  id: VehiclePhysicsClass;
  label: string;
  // Engine & RPM
  massKg: number;
  idleRpm: number;
  redlineRpm: number;
  peakTorqueRpm: number; // 0..1 normalized between idle and redline
  torqueMultiplier: number;
  engineBrake: number; // deceleration factor on closed throttle
  soundProfile: 'car' | 'bike' | 'truck' | 'tractor' | 'auto';
  // Gearbox
  gearRatios: number[]; // forward gears
  reverseRatio: number;
  finalDrive: number;
  shiftUpRpm01: number;
  shiftDownRpm01: number;
  clutchEngageSpeed: number; // speed m/s where clutch finishes biting
  // Suspension & weight transfer
  suspensionStiffness: number;
  suspensionDamping: number;
  suspensionTravel: number; // meters visual bounce
  bodyRollFactor: number;
  brakeDiveFactor: number;
  accelSquatFactor: number;
  slopeGravityScale: number;
  // Brakes & tire grip
  serviceBrake: number;
  handbrake: number;
  frontBrakeBias: number; // 0..1
  rearBrakeBias: number; // 0..1
  absEnabled: boolean;
  absThreshold: number; // slip ratio trigger
  dryGrip: number;
  wetGrip: number;
  dirtGrip: number;
  // Two-wheeler physics
  isBike: boolean;
  maxLeanDeg: number;
  leanResponsiveness: number;
  balanceAssist: number; // 0..1
  // Features & FX
  exhaustFlameSpeedKmh: number;
  nitroAccelBonus: number;
  nitroTopSpeedBonus: number;
  hasWipers: boolean;
  wiperSpeedHz: number;
  hasDoors: boolean;
  hasRoof: boolean;
}

/**
 * Easy Mode assists for beginners (toggled in Driving Settings or HUD).
 * Smooths steering, prevents spinouts on wet/dirt roads, boosts ABS & bike balance.
 */
export const EASY_MODE_TUNING = {
  steerSmoothRate: 10.5,
  gripFloor: 0.92,
  rollScale: 0.55,
  absForce: true,
  bikeBalanceScale: 1.35,
  autoClutch: true,
  brakeAssist: 1.18,
  slopeAssistScale: 0.45,
};

/**
 * CENTRALIZED VEHICLE MECHANISM & PHYSICS TUNING CONFIG
 * Edit values here to tune every vehicle class across JHARKHAND LIFE.
 */
export const VEHICLE_PHYSICS_CONFIG: Record<VehiclePhysicsClass, VehiclePhysicsPreset> = {
  car: {
    id: 'car',
    label: 'Hatchback / Sedan',
    massKg: 1220,
    idleRpm: 800,
    redlineRpm: 6500,
    peakTorqueRpm: 0.58,
    torqueMultiplier: 1.0,
    engineBrake: 2.1,
    soundProfile: 'car',
    gearRatios: [3.4, 2.05, 1.36, 1.0, 0.79],
    reverseRatio: 3.1,
    finalDrive: 3.8,
    shiftUpRpm01: 0.82,
    shiftDownRpm01: 0.28,
    clutchEngageSpeed: 3.2,
    suspensionStiffness: 18,
    suspensionDamping: 7.5,
    suspensionTravel: 0.065,
    bodyRollFactor: 0.82,
    brakeDiveFactor: 0.85,
    accelSquatFactor: 0.65,
    slopeGravityScale: 1.0,
    serviceBrake: 1.0,
    handbrake: 4.1,
    frontBrakeBias: 0.65,
    rearBrakeBias: 0.35,
    absEnabled: true,
    absThreshold: 0.58,
    dryGrip: 1.0,
    wetGrip: 0.72,
    dirtGrip: 0.68,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 58,
    nitroAccelBonus: 1.48,
    nitroTopSpeedBonus: 1.24,
    hasWipers: true,
    wiperSpeedHz: 1.15,
    hasDoors: true,
    hasRoof: true,
  },

  suv_4x4: {
    id: 'suv_4x4',
    label: '4x4 SUV / Thar',
    massKg: 1920,
    idleRpm: 750,
    redlineRpm: 5200,
    peakTorqueRpm: 0.44,
    torqueMultiplier: 1.18,
    engineBrake: 2.5,
    soundProfile: 'car',
    gearRatios: [3.85, 2.24, 1.45, 1.05, 0.82],
    reverseRatio: 3.55,
    finalDrive: 4.1,
    shiftUpRpm01: 0.78,
    shiftDownRpm01: 0.26,
    clutchEngageSpeed: 3.6,
    suspensionStiffness: 14,
    suspensionDamping: 6.2,
    suspensionTravel: 0.12,
    bodyRollFactor: 1.28,
    brakeDiveFactor: 1.15,
    accelSquatFactor: 0.92,
    slopeGravityScale: 0.72, // 4x4 climbs Jharkhand hills effortlessly
    serviceBrake: 0.96,
    handbrake: 3.8,
    frontBrakeBias: 0.62,
    rearBrakeBias: 0.38,
    absEnabled: true,
    absThreshold: 0.62,
    dryGrip: 1.0,
    wetGrip: 0.82,
    dirtGrip: 0.94, // superior off-road grip
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 62,
    nitroAccelBonus: 1.42,
    nitroTopSpeedBonus: 1.2,
    hasWipers: true,
    wiperSpeedHz: 1.1,
    hasDoors: true,
    hasRoof: true,
  },

  sports: {
    id: 'sports',
    label: 'Sports Coupe',
    massKg: 1420,
    idleRpm: 950,
    redlineRpm: 8000,
    peakTorqueRpm: 0.68,
    torqueMultiplier: 1.22,
    engineBrake: 2.7,
    soundProfile: 'car',
    gearRatios: [3.3, 2.1, 1.48, 1.12, 0.9, 0.74],
    reverseRatio: 3.0,
    finalDrive: 3.9,
    shiftUpRpm01: 0.88,
    shiftDownRpm01: 0.32,
    clutchEngageSpeed: 3.8,
    suspensionStiffness: 26,
    suspensionDamping: 9.5,
    suspensionTravel: 0.045,
    bodyRollFactor: 0.56,
    brakeDiveFactor: 0.58,
    accelSquatFactor: 0.52,
    slopeGravityScale: 0.95,
    serviceBrake: 1.18,
    handbrake: 4.6,
    frontBrakeBias: 0.68,
    rearBrakeBias: 0.32,
    absEnabled: true,
    absThreshold: 0.55,
    dryGrip: 1.12,
    wetGrip: 0.68,
    dirtGrip: 0.6,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 44,
    nitroAccelBonus: 1.56,
    nitroTopSpeedBonus: 1.28,
    hasWipers: true,
    wiperSpeedHz: 1.35,
    hasDoors: true,
    hasRoof: true,
  },

  supercar: {
    id: 'supercar',
    label: 'Supercar / Hypercar',
    massKg: 1360,
    idleRpm: 1100,
    redlineRpm: 9000,
    peakTorqueRpm: 0.72,
    torqueMultiplier: 1.32,
    engineBrake: 3.1,
    soundProfile: 'car',
    gearRatios: [3.15, 2.08, 1.5, 1.16, 0.93, 0.76],
    reverseRatio: 2.9,
    finalDrive: 3.7,
    shiftUpRpm01: 0.91,
    shiftDownRpm01: 0.34,
    clutchEngageSpeed: 4.2,
    suspensionStiffness: 32,
    suspensionDamping: 11.2,
    suspensionTravel: 0.035,
    bodyRollFactor: 0.42,
    brakeDiveFactor: 0.48,
    accelSquatFactor: 0.45,
    slopeGravityScale: 0.9,
    serviceBrake: 1.32,
    handbrake: 5.0,
    frontBrakeBias: 0.66,
    rearBrakeBias: 0.34,
    absEnabled: true,
    absThreshold: 0.52,
    dryGrip: 1.22,
    wetGrip: 0.66,
    dirtGrip: 0.55,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 38,
    nitroAccelBonus: 1.62,
    nitroTopSpeedBonus: 1.32,
    hasWipers: true,
    wiperSpeedHz: 1.45,
    hasDoors: true,
    hasRoof: true,
  },

  vintage: {
    id: 'vintage',
    label: 'Vintage Classic',
    massKg: 1460,
    idleRpm: 720,
    redlineRpm: 5000,
    peakTorqueRpm: 0.48,
    torqueMultiplier: 0.92,
    engineBrake: 1.75,
    soundProfile: 'car',
    gearRatios: [3.6, 2.15, 1.38, 1.0],
    reverseRatio: 3.4,
    finalDrive: 3.9,
    shiftUpRpm01: 0.76,
    shiftDownRpm01: 0.24,
    clutchEngageSpeed: 3.0,
    suspensionStiffness: 11.5,
    suspensionDamping: 5.0,
    suspensionTravel: 0.095,
    bodyRollFactor: 1.25,
    brakeDiveFactor: 1.2,
    accelSquatFactor: 0.95,
    slopeGravityScale: 1.12,
    serviceBrake: 0.84,
    handbrake: 3.4,
    frontBrakeBias: 0.6,
    rearBrakeBias: 0.4,
    absEnabled: false,
    absThreshold: 0.5,
    dryGrip: 0.88,
    wetGrip: 0.64,
    dirtGrip: 0.66,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 70,
    nitroAccelBonus: 1.3,
    nitroTopSpeedBonus: 1.16,
    hasWipers: true,
    wiperSpeedHz: 0.9,
    hasDoors: true,
    hasRoof: true,
  },

  truck: {
    id: 'truck',
    label: 'Heavy Commercial Truck',
    massKg: 12500,
    idleRpm: 580,
    redlineRpm: 2800,
    peakTorqueRpm: 0.38,
    torqueMultiplier: 1.35,
    engineBrake: 1.85,
    soundProfile: 'truck',
    gearRatios: [5.4, 3.6, 2.4, 1.65, 1.18, 0.88],
    reverseRatio: 5.1,
    finalDrive: 4.9,
    shiftUpRpm01: 0.74,
    shiftDownRpm01: 0.25,
    clutchEngageSpeed: 2.5,
    suspensionStiffness: 12,
    suspensionDamping: 5.4,
    suspensionTravel: 0.11,
    bodyRollFactor: 1.38,
    brakeDiveFactor: 1.22,
    accelSquatFactor: 0.88,
    slopeGravityScale: 1.55,
    serviceBrake: 0.88,
    handbrake: 3.2,
    frontBrakeBias: 0.55,
    rearBrakeBias: 0.45,
    absEnabled: true,
    absThreshold: 0.65,
    dryGrip: 0.9,
    wetGrip: 0.66,
    dirtGrip: 0.72,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 999, // diesel puffs, no petrol flame
    nitroAccelBonus: 1.18,
    nitroTopSpeedBonus: 1.1,
    hasWipers: true,
    wiperSpeedHz: 0.88,
    hasDoors: true,
    hasRoof: true,
  },

  bus: {
    id: 'bus',
    label: 'Passenger Bus',
    massKg: 9800,
    idleRpm: 620,
    redlineRpm: 3000,
    peakTorqueRpm: 0.42,
    torqueMultiplier: 1.22,
    engineBrake: 1.7,
    soundProfile: 'truck',
    gearRatios: [4.9, 3.2, 2.1, 1.45, 1.0],
    reverseRatio: 4.6,
    finalDrive: 4.6,
    shiftUpRpm01: 0.76,
    shiftDownRpm01: 0.26,
    clutchEngageSpeed: 2.6,
    suspensionStiffness: 11,
    suspensionDamping: 5.2,
    suspensionTravel: 0.1,
    bodyRollFactor: 1.45,
    brakeDiveFactor: 1.18,
    accelSquatFactor: 0.85,
    slopeGravityScale: 1.42,
    serviceBrake: 0.9,
    handbrake: 3.4,
    frontBrakeBias: 0.58,
    rearBrakeBias: 0.42,
    absEnabled: true,
    absThreshold: 0.62,
    dryGrip: 0.92,
    wetGrip: 0.68,
    dirtGrip: 0.62,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 999,
    nitroAccelBonus: 1.18,
    nitroTopSpeedBonus: 1.1,
    hasWipers: true,
    wiperSpeedHz: 0.95,
    hasDoors: true,
    hasRoof: true,
  },

  tractor: {
    id: 'tractor',
    label: 'Agricultural Tractor',
    massKg: 2450,
    idleRpm: 520,
    redlineRpm: 2300,
    peakTorqueRpm: 0.34,
    torqueMultiplier: 1.55, // huge low-end pulling torque!
    engineBrake: 3.2,
    soundProfile: 'tractor',
    gearRatios: [5.9, 3.85, 2.5, 1.65],
    reverseRatio: 5.4,
    finalDrive: 5.8,
    shiftUpRpm01: 0.72,
    shiftDownRpm01: 0.22,
    clutchEngageSpeed: 1.8,
    suspensionStiffness: 15,
    suspensionDamping: 7.0,
    suspensionTravel: 0.08,
    bodyRollFactor: 0.95,
    brakeDiveFactor: 0.9,
    accelSquatFactor: 1.1,
    slopeGravityScale: 0.45, // crawls straight up steep hills!
    serviceBrake: 0.95,
    handbrake: 4.8,
    frontBrakeBias: 0.35,
    rearBrakeBias: 0.65,
    absEnabled: false,
    absThreshold: 0.7,
    dryGrip: 1.05,
    wetGrip: 0.9,
    dirtGrip: 1.08, // lugged rear tyres shine in mud & fields
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 999,
    nitroAccelBonus: 1.15,
    nitroTopSpeedBonus: 1.12,
    hasWipers: false,
    wiperSpeedHz: 0,
    hasDoors: false,
    hasRoof: false,
  },

  auto: {
    id: 'auto',
    label: 'Auto Rickshaw',
    massKg: 420,
    idleRpm: 950,
    redlineRpm: 5200,
    peakTorqueRpm: 0.48,
    torqueMultiplier: 0.96,
    engineBrake: 2.2,
    soundProfile: 'auto',
    gearRatios: [3.6, 2.2, 1.4, 1.0],
    reverseRatio: 3.4,
    finalDrive: 4.2,
    shiftUpRpm01: 0.78,
    shiftDownRpm01: 0.24,
    clutchEngageSpeed: 2.2,
    suspensionStiffness: 14,
    suspensionDamping: 6.2,
    suspensionTravel: 0.07,
    bodyRollFactor: 1.42, // nimble 3-wheeler lean
    brakeDiveFactor: 0.95,
    accelSquatFactor: 0.72,
    slopeGravityScale: 1.25,
    serviceBrake: 0.94,
    handbrake: 4.2,
    frontBrakeBias: 0.48,
    rearBrakeBias: 0.52,
    absEnabled: false,
    absThreshold: 0.6,
    dryGrip: 0.9,
    wetGrip: 0.68,
    dirtGrip: 0.7,
    isBike: false,
    maxLeanDeg: 0,
    leanResponsiveness: 0,
    balanceAssist: 1,
    exhaustFlameSpeedKmh: 999,
    nitroAccelBonus: 1.25,
    nitroTopSpeedBonus: 1.16,
    hasWipers: true,
    wiperSpeedHz: 1.05,
    hasDoors: false,
    hasRoof: true,
  },

  commuter_bike: {
    id: 'commuter_bike',
    label: 'Retro Cruiser Bike',
    massKg: 195,
    idleRpm: 1050,
    redlineRpm: 6500,
    peakTorqueRpm: 0.52,
    torqueMultiplier: 1.05,
    engineBrake: 2.4,
    soundProfile: 'bike',
    gearRatios: [3.1, 2.0, 1.45, 1.12, 0.92],
    reverseRatio: 0,
    finalDrive: 3.4,
    shiftUpRpm01: 0.82,
    shiftDownRpm01: 0.28,
    clutchEngageSpeed: 2.4,
    suspensionStiffness: 20,
    suspensionDamping: 8.2,
    suspensionTravel: 0.075,
    bodyRollFactor: 1.0,
    brakeDiveFactor: 1.22,
    accelSquatFactor: 0.92,
    slopeGravityScale: 0.95,
    serviceBrake: 1.05,
    handbrake: 3.5,
    frontBrakeBias: 0.68,
    rearBrakeBias: 0.32,
    absEnabled: true,
    absThreshold: 0.58,
    dryGrip: 0.98,
    wetGrip: 0.66,
    dirtGrip: 0.72,
    isBike: true,
    maxLeanDeg: 28,
    leanResponsiveness: 9.2,
    balanceAssist: 0.88,
    exhaustFlameSpeedKmh: 50,
    nitroAccelBonus: 1.38,
    nitroTopSpeedBonus: 1.2,
    hasWipers: false,
    wiperSpeedHz: 0,
    hasDoors: false,
    hasRoof: false,
  },

  sport_bike: {
    id: 'sport_bike',
    label: 'Faired Sport Bike',
    massKg: 158,
    idleRpm: 1350,
    redlineRpm: 11000,
    peakTorqueRpm: 0.72,
    torqueMultiplier: 1.28,
    engineBrake: 2.9,
    soundProfile: 'bike',
    gearRatios: [2.95, 2.02, 1.54, 1.22, 1.02, 0.88],
    reverseRatio: 0,
    finalDrive: 3.6,
    shiftUpRpm01: 0.9,
    shiftDownRpm01: 0.34,
    clutchEngageSpeed: 2.8,
    suspensionStiffness: 24,
    suspensionDamping: 9.4,
    suspensionTravel: 0.06,
    bodyRollFactor: 1.0,
    brakeDiveFactor: 1.32,
    accelSquatFactor: 1.08,
    slopeGravityScale: 0.88,
    serviceBrake: 1.18,
    handbrake: 3.9,
    frontBrakeBias: 0.72,
    rearBrakeBias: 0.28,
    absEnabled: true,
    absThreshold: 0.54,
    dryGrip: 1.12,
    wetGrip: 0.64,
    dirtGrip: 0.6,
    isBike: true,
    maxLeanDeg: 38,
    leanResponsiveness: 11.4,
    balanceAssist: 0.82,
    exhaustFlameSpeedKmh: 42,
    nitroAccelBonus: 1.52,
    nitroTopSpeedBonus: 1.26,
    hasWipers: false,
    wiperSpeedHz: 0,
    hasDoors: false,
    hasRoof: false,
  },
};

export function getVehiclePhysicsClass(type: VehicleType): VehiclePhysicsClass {
  if (type === 'commuter_bike') return 'commuter_bike';
  if (type === 'sport_bike') return 'sport_bike';
  if (type === 'auto') return 'auto';
  if (type === 'bus') return 'bus';
  if (type === 'tractor') return 'tractor';
  if (type.startsWith('truck')) return 'truck';
  if (type === 'thar_black' || type === 'scorpio_s11' || type === 'scorpio_s12' || type === 'thakur_4x4' || type === 'suv' || type === 'koel_monarch' || type === 'maharaja_lwb' || type === 'classic_jeep') {
    return 'suv_4x4';
  }
  if (type === 'ranchi_gt' || type === 'storm_coupe') return 'sports';
  if (type === 'apex_v10' || type === 'solar_hyper') return 'supercar';
  if (type === 'vintage_classic' || type === 'retro_ambassador') return 'vintage';
  return 'car';
}

export function getVehiclePhysicsConfig(type: VehicleType): VehiclePhysicsPreset {
  return VEHICLE_PHYSICS_CONFIG[getVehiclePhysicsClass(type)];
}

/**
 * Smooth bell-shaped torque curve around peakTorqueRpm (never drops below 0.58 at low end).
 */
export function evaluateTorqueCurve(rpm01: number, preset: VehiclePhysicsPreset): number {
  const clamped = Math.max(0, Math.min(1, rpm01));
  const dist = clamped - preset.peakTorqueRpm;
  const width = dist < 0 ? 0.55 : 0.45;
  const curve = 1.0 - Math.min(0.42, (dist * dist) / (width * width) * 0.42);
  return curve * preset.torqueMultiplier;
}
