import { create } from 'zustand';

export type ScreenMode = 'intro' | 'login' | 'loading' | 'menu' | 'playing' | 'paused';
export type MenuOverlay =
  | 'none'
  | 'settings'
  | 'garage'
  | 'story'
  | 'missions'
  | 'map'
  | 'showroom'
  | 'customize'
  | 'carwash'
  | 'service'
  | 'jobs'
  | 'home'
  | 'vehicle_custom'
  | 'horn_shop'
  | 'profile'
  | 'phone'
  | 'store'
  | 'car_console';
export type CameraMode = 0 | 1 | 2 | 3; // 0 Close, 1 Far, 2 Cockpit / First Person, 3 Cinematic Orbit
export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
export type WeatherMode = 'clear' | 'cloudy' | 'rain' | 'heavy_rain' | 'fog' | 'mist';
export type LanguageMode = 'both' | 'hindi' | 'english';

export type VehicleCategory =
  | 'bike'
  | 'commercial'
  | 'hatchback'
  | 'sedan'
  | 'suv'
  | 'luxury_suv'
  | 'sports'
  | 'supercar'
  | 'vintage'
  | 'truck';

export type VehicleType =
  | 'commuter_bike'
  | 'sport_bike'
  | 'auto'
  | 'bus'
  | 'tractor'
  // Cars
  | 'hatchback'
  | 'altoz_turbo'
  | 'sedan'
  | 'vernax_sport'
  | 'luxury_sedan'
  | 'suv'
  | 'scorpio_s11'
  | 'scorpio_s12'
  | 'thar_black'
  | 'thakur_4x4'
  | 'koel_monarch'
  | 'maharaja_lwb'
  | 'ranchi_gt'
  | 'storm_coupe'
  | 'apex_v10'
  | 'solar_hyper'
  | 'vintage_classic'
  | 'retro_ambassador'
  | 'classic_jeep'
  // 9 Indian Commercial Trucks
  | 'truck'
  | 'truck_10wheeler'
  | 'truck_multiaxle'
  | 'truck_container'
  | 'truck_dumper'
  | 'truck_cement'
  | 'truck_fuel'
  | 'truck_longhaul'
  | 'truck_decorated';

export type HornType = 'standard' | 'dualtone' | 'suv_deep' | 'vintage' | 'truck_air' | 'musical';
export type PaintFinish = 'gloss' | 'metallic' | 'matte';

export interface VehicleCustomConfig {
  color: number;
  finish: PaintFinish;
  rimColor: number;
  tireStyle: 'street' | 'sport' | 'offroad';
  spoiler: boolean;
  bumperStyle: 'stock' | 'sport' | 'heavy';
  headlightColor: number;
  windowTint: number; // 0.25..0.85
  plateText: string;
  decal: 'none' | 'stripe' | 'dto' | 'highway';
  seatColor: number;
  dashColor: number;
  steeringStyle: 'stock' | 'sport' | 'wood';
  trimColor: number;
  hornType: HornType;
}

export interface VehicleMeta {
  type: VehicleType;
  name: string;
  hindiName: string;
  brand: string;
  maxSpeed: number; // m/s
  accel: number;
  brake: number;
  turnSpeed: number;
  fuelCapacity: number;
  fuelBurn: number;
  color: number;
  accentColor: number;
  price: number;
  unlockLevel?: number;
  category: VehicleCategory;
  showroom?: boolean;
  isCar?: boolean;
  isTruck?: boolean;
  defaultHorn: HornType;
  mass?: number;
  grip?: number;
  bodyRoll?: number;
  suspensionTravel?: number;
}

export interface VehicleCondition {
  color: number;
  fuel: number;
  cleanliness: number;
  engineHealth: number;
  tyreHealth: number;
  oilHealth: number;
  bodyHealth: number;
  custom?: Partial<VehicleCustomConfig>;
}

export type FacePreset = 'classic' | 'sharp' | 'warm';
export type HairStyle = 'short' | 'parted' | 'wavy' | 'buzz' | 'styled';
export type BeardStyle = 'none' | 'stubble' | 'full' | 'goatee';
export type MoustacheStyle = 'none' | 'classic' | 'handlebar' | 'trim';
export type EyebrowStyle = 'natural' | 'thick' | 'arched';
export type OutfitType = 'tshirt' | 'shirt' | 'jacket' | 'hoodie' | 'kurta' | 'casual' | 'formal';
export type BottomType = 'jeans' | 'trousers' | 'pajama';
export type ShoeType = 'sneakers' | 'formal' | 'boots' | 'jutti';
export type CapStyle = 'none' | 'baseball' | 'nehru';

export interface CharacterCustomization {
  facePreset: FacePreset;
  skinTone: number;
  hairStyle: HairStyle;
  hairColor: number;
  beardStyle: BeardStyle;
  moustacheStyle: MoustacheStyle;
  eyebrowStyle: EyebrowStyle;
  outfitType: OutfitType;
  topColor: number;
  bottomType: BottomType;
  bottomColor: number;
  shoeType: ShoeType;
  shoeColor: number;
  sunglasses: boolean;
  watch: boolean;
  cap: CapStyle;
  capColor: number;
}

export interface SavedOutfit {
  id: string;
  name: string;
  config: CharacterCustomization;
}

export interface HouseState {
  owned: boolean;
  upgrades: string[];
}

export type JobKind =
  | 'taxi'
  | 'delivery'
  | 'food_delivery'
  | 'parcel_delivery'
  | 'truck'
  | 'bus'
  | 'private_driver'
  | 'vehicle_transport'
  | 'transport_company'
  | 'dealer_assistant'
  | 'service_worker'
  | 'explorer'
  | 'tourist_guide'
  | 'temple_transport'
  | 'waterfall_transport';

export interface ActiveJobState {
  jobId: JobKind;
  jobRunId: string;
  title: string;
  hindiTitle: string;
  stage: 'pickup' | 'dropoff';
  pickupLabel: string;
  pickupX: number;
  pickupZ: number;
  dropoffLabel: string;
  dropoffX: number;
  dropoffZ: number;
  reward: number;
  xpReward: number;
  distance: number;
  requireVehicle: boolean;
}

export type TurnInstruction = 'STRAIGHT' | 'LEFT' | 'RIGHT' | 'U-TURN' | 'ARRIVED';

export interface GpsRouteInfo {
  destName: string;
  destX: number;
  destZ: number;
  remainingDist: number;
  totalDist: number;
  nextTurn: TurnInstruction;
  nextTurnDist: number;
  etaSec?: number;
}

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  0: 'Third Person Close',
  1: 'Third Person Far',
  2: 'Cockpit / Interior',
  3: 'Cinematic Orbit',
};

export interface ShopItem {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  healthRestore?: number;
  description: string;
}

export interface ShopSession {
  shopId: string;
  shopName: string;
  hindiTitle: string;
  lines: string[];
  lineIndex: number;
  items: ShopItem[];
}

export interface ActiveDialogue {
  speaker: string;
  category: string;
  text: string;
  englishHint: string;
  expiresAt: number;
}

export interface MissionDef {
  id: string;
  number: number;
  title: string;
  hindiTitle: string;
  description: string;
  reward: number;
  xpReward?: number;
  minLevel?: number;
  type: 'delivery' | 'taxi' | 'shop_delivery' | 'explorer' | 'fuel' | 'showroom' | 'service' | 'truck';
  steps: {
    label: string;
    x: number;
    z: number;
    radius: number;
    requireVehicle?: boolean;
  }[];
}

export interface UiVisibilitySettings {
  hudStats: boolean;
  locationBanner: boolean;
  minimap: boolean;
  gpsBanner: boolean;
  vehicleInfo: boolean;
  controls: boolean;
  quickStrip: boolean;
  notifications: boolean;
  droneHud: boolean;
  navigationMarkers: boolean;
  debugInfo: boolean;
  consolePanel: boolean;
}

export type SteeringControlMode = 'buttons' | 'wheel' | 'tilt';
export type PedalPositionMode = 'right' | 'swapped';
export type TransmissionMode = 'auto' | 'manual';

export interface DrivingSettings {
  controlMode: SteeringControlMode;
  steeringSensitivity: number; // 0.5..2.0
  wheelSize: number; // 0.8..1.3
  buttonSize: number; // 0.8..1.3
  brakePosition: PedalPositionMode;
  throttlePosition: PedalPositionMode;
  transmission: TransmissionMode;
  cameraDistance: number; // 0.75..1.4
  easyMode?: boolean;
}

export interface GameSettings {
  graphics: GraphicsQuality;
  volume: number; // Master 0..1
  engineVolume: number; // 0..1
  envVolume: number; // 0..1
  voiceVolume: number; // 0..1
  musicVolume: number; // 0..1
  muted: boolean;
  sensitivity: number; // 0.5..2.0
  controlsVisible: boolean;
  language: LanguageMode;
  showSubtitles: boolean;
  autoTime: boolean;
  uiVisibility: UiVisibilitySettings;
  driving: DrivingSettings;
}

export interface HudNotification {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export interface LevelUpEvent {
  level: number;
  title: string;
  unlockNote?: string;
}

export type InteractKind =
  | 'vehicle'
  | 'npc'
  | 'shop'
  | 'mission'
  | 'fuel'
  | 'showroom'
  | 'carwash'
  | 'service'
  | 'home_enter'
  | 'home_sofa'
  | 'home_bed'
  | 'home_wardrobe'
  | 'home_garage'
  | 'store'
  | 'temple'
  | 'waterfall'
  | 'gate'
  | 'viewpoint'
  | 'wildlife'
  | 'sales_npc';

export interface InteractPrompt {
  kind: InteractKind;
  label: string;
  sublabel?: string;
  id?: string;
}

export interface MinimapEntity {
  x: number;
  z: number;
  kind: 'vehicle' | 'npc' | 'police' | 'traffic';
  color?: string;
}

export interface PlayerProfileMeta {
  id: string;
  name: string;
  playerType: string;
  role?: 'owner' | 'player';
  houseName: string;
  societyName: string;
  avatarId: number;
  characterPreset: 'urban' | 'royal' | 'rider' | 'casual';
  createdAt: number;
}

export interface ShowroomBusinessState {
  owned: boolean;
  level: number; // 1..3
  displayBays: number;
  totalEarned: number;
  lastClaimDay: number;
}

export interface WalletLedgerItem {
  id: string;
  amount: number;
  kind: 'credit' | 'debit';
  reason: string;
  at: number;
}

export interface PhoneMessage {
  id: string;
  sender: string;
  role: 'hero' | 'male_npc' | 'female_npc' | 'shopkeeper' | 'police' | 'narrator' | 'villager';
  text: string;
  hindi: string;
  at: number;
  read: boolean;
}

export interface YouTubeVideoItem {
  id: string;
  title: string;
  mediaId: string;
  kind: 'photo' | 'video';
  dataUrl: string;
  views: number;
  likes: number;
  uploadedAt: number;
}

export interface YouTubeChannelState {
  created: boolean;
  name: string;
  handle: string;
  subscribers: number;
  videos: YouTubeVideoItem[];
}

export interface InstagramPostItem {
  id: string;
  caption: string;
  mediaId: string;
  kind: 'photo' | 'video';
  dataUrl: string;
  likes: number;
  likedByMe?: boolean;
  comments: string[];
  createdAt: number;
}

export interface InstagramProfileState {
  username: string;
  displayName: string;
  followers: number;
  posts: InstagramPostItem[];
}

export interface VoiceSpeakingState {
  active: boolean;
  role: string;
  provider: string;
}

export type DistrictId = 'palamu' | 'chatra';

export interface MediaItem {
  id: string;
  kind: 'photo' | 'video';
  source: 'camera' | 'drone';
  dataUrl: string;
  location: string;
  createdAt: number;
  favorite: boolean;
}

export interface ShoppingBagState {
  carrying: boolean;
  storeName: string;
  color: string;
  storedInVehicleId: string | null;
}

export type TaxiStage =
  | 'idle'
  | 'searching'
  | 'requested'
  | 'accepted'
  | 'declined'
  | 'approaching'
  | 'riding'
  | 'arrived';

export interface ActiveTaxiBooking {
  stage: TaxiStage;
  driverName: string;
  vehicleLabel: string;
  pickupLabel: string;
  pickupX: number;
  pickupZ: number;
  destLabel: string;
  destX: number;
  destZ: number;
  fare: number;
  distance: number;
  etaSec: number;
}

export interface SavedGameData {
  version: number;
  profileId: string;
  playerName: string;
  houseName: string;
  societyName: string;
  playerPos: { x: number; y: number; z: number; yaw: number };
  money: number;
  health: number;
  level: number;
  xp: number;
  completedMissions: string[];
  activeMissionId: string | null;
  activeMissionStep: number;
  currentVehicleType: VehicleType;
  ownedVehicles: VehicleType[];
  ownedHorns: HornType[];
  vehicleConditions: Partial<Record<VehicleType, VehicleCondition>>;
  customization: CharacterCustomization;
  ownedClothes: string[];
  ownedAccessories: string[];
  savedOutfits: SavedOutfit[];
  house: HouseState;
  completedJobs: Record<string, number>;
  claimedTxKeys: string[];
  visitedLandmarks: string[];
  inventory: Record<string, number>;
  album?: MediaItem[];
  shoppingBag?: ShoppingBagState;
  achievements?: string[];
  showroomBusiness?: ShowroomBusinessState;
  walletLedger?: WalletLedgerItem[];
  phoneMessages?: PhoneMessage[];
  youtubeChannel?: YouTubeChannelState;
  instagramProfile?: InstagramProfileState;
  timeOfDay: number;
  weather: WeatherMode;
  cameraMode: CameraMode;
  settings: GameSettings;
}

const PROFILES_KEY = 'jharkhand_life_profiles_v3';
const ACTIVE_PROFILE_KEY = 'jharkhand_life_active_profile_v3';
const saveKeyFor = (profileId: string) => `jharkhand_life_save_${profileId}`;
const LEGACY_SAVE_KEY = 'jharkhand_life_save_v1';

export const DEFAULT_SHOWROOM_BUSINESS: ShowroomBusinessState = {
  owned: false,
  level: 1,
  displayBays: 3,
  totalEarned: 0,
  lastClaimDay: 0,
};

export function createSeedMessages(): PhoneMessage[] {
  const now = Date.now();
  return [
    {
      id: 'msg_dto_1',
      sender: 'DTO Vibes Showroom',
      role: 'shopkeeper',
      text: 'Welcome to Medininagar! Visit East Avenue for cars, trucks, wash, service, or dealership partnership.',
      hindi: 'मेदिनीनगर में स्वागत है! ईस्ट एवेन्यू पर कार, ट्रक, वॉश और शोरूम पार्टनरशिप के लिए आइए।',
      at: now - 3600_000,
      read: false,
    },
    {
      id: 'msg_society_1',
      sender: 'Shanti Niketan Society',
      role: 'female_npc',
      text: 'Aniket, Priya, Rahman, Suraj and neighbors welcome you to the central park near Savi Chowk!',
      hindi: 'अनिकेत, प्रिया, रहमान, सूरज और सभी पड़ोसी शान्ति निकेतन सोसायटी में आपका स्वागत करते हैं!',
      at: now - 1800_000,
      read: false,
    },
    {
      id: 'msg_police_1',
      sender: 'Inspector Meera',
      role: 'police',
      text: 'Drive safely on NH-39 and check Palamu Fort & Betla National Park checkpoints.',
      hindi: 'NH-39 पर सावधानी से गाड़ी चलाएँ। पलामू किला और बेतला रूट सुरक्षित रखें।',
      at: now - 600_000,
      read: true,
    },
  ];
}

export function createDefaultYouTube(playerName = 'PLAYER 1'): YouTubeChannelState {
  const clean = playerName.trim() || 'PLAYER 1';
  return {
    created: false,
    name: `${clean} Vlogs`,
    handle: `@${clean.toLowerCase().replace(/[^a-z0-9]/g, '') || 'player1'}`,
    subscribers: 120,
    videos: [],
  };
}

export function createDefaultInstagram(playerName = 'PLAYER 1'): InstagramProfileState {
  const clean = playerName.trim() || 'PLAYER 1';
  return {
    username: clean.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'jharkhand_player',
    displayName: clean,
    followers: 84,
    posts: [],
  };
}

export const DEFAULT_PROFILES: PlayerProfileMeta[] = [
  {
    id: 'player_1',
    name: 'PLAYER 1',
    playerType: 'Explorer',
    role: 'player',
    houseName: 'MY HOME',
    societyName: 'SHANTI NIKETAN SOCIETY',
    avatarId: 1,
    characterPreset: 'casual',
    createdAt: 1,
  },
  {
    id: 'abhisha_gaming',
    name: 'ABHISHA GAMING',
    playerType: 'Owner Account',
    role: 'owner',
    houseName: 'ABHISHA GAMING HOUSE',
    societyName: 'PALAMU RESIDENCY',
    avatarId: 0,
    characterPreset: 'urban',
    createdAt: 2,
  },
];

export const DEFAULT_UI_VISIBILITY: UiVisibilitySettings = {
  hudStats: true,
  locationBanner: true,
  minimap: true,
  gpsBanner: true,
  vehicleInfo: true,
  controls: true,
  quickStrip: true,
  notifications: true,
  droneHud: true,
  navigationMarkers: true,
  debugInfo: false,
  consolePanel: false,
};

export const DEFAULT_DRIVING_SETTINGS: DrivingSettings = {
  controlMode: 'wheel',
  steeringSensitivity: 1.0,
  wheelSize: 1.0,
  buttonSize: 1.0,
  brakePosition: 'right',
  throttlePosition: 'right',
  transmission: 'auto',
  cameraDistance: 1.0,
  easyMode: false,
};

export const DEFAULT_SETTINGS: GameSettings = {
  graphics: 'MEDIUM',
  volume: 0.8,
  engineVolume: 0.78,
  envVolume: 0.65,
  voiceVolume: 0.9,
  musicVolume: 0.42,
  muted: false,
  sensitivity: 1.0,
  controlsVisible: true,
  language: 'both',
  showSubtitles: true,
  autoTime: true,
  uiVisibility: { ...DEFAULT_UI_VISIBILITY },
  driving: { ...DEFAULT_DRIVING_SETTINGS },
};

export const DEFAULT_CUSTOMIZATION: CharacterCustomization = {
  facePreset: 'classic',
  skinTone: 0x9b6b49,
  hairStyle: 'styled',
  hairColor: 0x141210,
  beardStyle: 'stubble',
  moustacheStyle: 'trim',
  eyebrowStyle: 'natural',
  outfitType: 'shirt',
  topColor: 0x1e4e79,
  bottomType: 'jeans',
  bottomColor: 0x263242,
  shoeType: 'sneakers',
  shoeColor: 0x1f2937,
  sunglasses: false,
  watch: true,
  cap: 'none',
  capColor: 0x1e3a5f,
};

export const DEFAULT_VEHICLE_CUSTOM: VehicleCustomConfig = {
  color: 0xe2e8f0,
  finish: 'metallic',
  rimColor: 0xd1d5db,
  tireStyle: 'street',
  spoiler: false,
  bumperStyle: 'stock',
  headlightColor: 0xfff8dc,
  windowTint: 0.46,
  plateText: 'JH03 DV 2026',
  decal: 'none',
  seatColor: 0x2b2724,
  dashColor: 0x1e2228,
  steeringStyle: 'stock',
  trimColor: 0x3b424c,
  hornType: 'standard',
};

export const STARTER_OWNED_VEHICLES: VehicleType[] = [
  'commuter_bike',
  'sport_bike',
  'hatchback',
  'auto',
  'bus',
  'truck',
  'tractor',
];

export const STARTER_HORNS: HornType[] = ['standard', 'truck_air'];
export const STARTER_CLOTHES = ['outfit_tshirt', 'outfit_shirt', 'bottom_jeans', 'bottom_trousers', 'shoe_sneakers'];
export const STARTER_ACCESSORIES = ['acc_watch'];
export const DEFAULT_HOUSE: HouseState = { owned: true, upgrades: [] };
export const STARTING_MONEY = 50000;

export function xpNeededForLevel(level: number): number {
  return Math.round(200 + (Math.max(1, level) - 1) * 140);
}

export function getLevelTitle(level: number): string {
  if (level >= 75) return 'Palamu Legend';
  if (level >= 50) return 'DTO Vibes King';
  if (level >= 35) return 'Highway Tycoon';
  if (level >= 25) return 'City Icon';
  if (level >= 15) return 'Motor Mogul';
  if (level >= 10) return 'VIP Collector';
  if (level >= 7) return 'Rising Star';
  if (level >= 4) return 'City Driver';
  if (level >= 2) return 'Active Citizen';
  return 'New Resident';
}

export function loadProfilesList(): PlayerProfileMeta[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(DEFAULT_PROFILES));
      return [...DEFAULT_PROFILES];
    }
    const parsed = JSON.parse(raw) as PlayerProfileMeta[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_PROFILES];
    return parsed;
  } catch {
    return [...DEFAULT_PROFILES];
  }
}

function saveProfilesList(list: PlayerProfileMeta[]) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function loadActiveProfileId(profiles: PlayerProfileMeta[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (id && profiles.some((p) => p.id === id)) return id;
  } catch {
    // ignore
  }
  return profiles.find((p) => p.role !== 'owner')?.id || profiles[0]?.id || 'player_1';
}

export interface GameActionsRef {
  enterExitVehicle?: () => void;
  interact?: () => void;
  cycleCamera?: () => void;
  toggleCockpit?: () => void;
  toggleHeadlights?: () => void;
  setIndicator?: (dir: -1 | 0 | 1) => void;
  jump?: () => void;
  horn?: () => void;
  previewHorn?: (horn: HornType) => void;
  refuelVehicle?: () => void;
  spawnVehicle?: (type: VehicleType, colorOverride?: number) => void;
  testDriveVehicle?: (type: VehicleType, colorOverride?: number) => void;
  buyVehicle?: (type: VehicleType, color: number) => boolean;
  applyVehicleCustom?: (type: VehicleType, custom: Partial<VehicleCustomConfig>) => void;
  startMission?: (missionId: string) => void;
  acceptJob?: (jobId: JobKind) => void;
  cancelJob?: () => void;
  setGpsDestination?: (name: string, x: number, z: number) => void;
  clearGpsRoute?: () => void;
  setWeatherNow?: (weather: WeatherMode) => void;
  setTimeNow?: (hour: number) => void;
  teleportPlayer?: (x: number, z: number, yaw?: number) => void;
  applyCustomization?: (cfg: CharacterCustomization) => void;
  refreshHouseSign?: (houseName: string, societyName: string) => void;
  washVehicle?: (serviceId: 'basic' | 'premium' | 'interior', price: number) => boolean;
  serviceVehicle?: (serviceId: 'engine' | 'tyre' | 'oil' | 'maintenance' | 'fuel' | 'body', price: number) => boolean;
  buyHouseUpgrade?: (upgradeId: string, price: number, label: string) => boolean;
  sitAtHome?: () => void;
  restAtHome?: () => void;
  saveNow?: () => void;
  resetGame?: () => void;
  applySettings?: () => void;
  playClick?: () => void;
  playCash?: () => void;
  playDoor?: (isGate?: boolean) => void;
  unlockAudio?: () => void;
  speakHindi?: (text: string, role?: PhoneMessage['role']) => void;
  speakCharacterDialogue?: (role: PhoneMessage['role'] | 'announcer', text: string, assetKey?: string) => void;
  getVoiceProviderLabel?: () => string;
  sellVehicle?: (type: VehicleType) => boolean;
  restoreSave?: (saved: SavedGameData) => void;
  // Mega Update 4.0 actions
  captureGamePhoto?: (source: 'camera' | 'drone', facing?: 'rear' | 'selfie') => MediaItem | null;
  toggleVideoRecording?: (source: 'camera' | 'drone') => void;
  startDrone?: () => void;
  stopDrone?: () => void;
  setPhoneCamera?: (active: boolean, facing?: 'rear' | 'selfie', zoom?: number) => void;
  requestTaxi?: (destLabel: string, destX: number, destZ: number, driverName: string, vehicleLabel: string, fare: number) => void;
  respondTaxi?: (accept: boolean) => void;
  cancelTaxi?: () => void;
  openStore?: (storeId: string) => void;
  holdShoppingBag?: (storeName: string, color?: string) => void;
  dropShoppingBag?: () => void;
  toggleVehicleDoors?: () => void;
  toggleCabinLight?: () => void;
  playShutter?: () => void;
  playBagRustle?: () => void;
  playTempleBell?: () => void;
  playTaxiPing?: () => void;
  previewOutfit?: (cfg: CharacterCustomization | null) => void;
  // 24-District & Driving Upgrade actions
  flyDroneToDistrict?: (districtId: string) => void;
  resetDroneView?: () => void;
  setDroneOverview?: (enabled: boolean) => void;
  setCustomGpsRoute?: (name: string, waypoints: { x: number; z: number }[], destX: number, destZ: number) => void;
  shiftManualGear?: (dir: -1 | 1) => void;
  pauseForExternalLink?: () => void;
  teleportToPalashpur?: () => void;
  toggleRearView?: () => void;
  startRace?: () => void;
  stopRace?: () => void;
  // Cinematic Story Mode actions
  startStoryIntro?: () => void;
  startStoryEpisode?: (episodeId: string) => void;
  watchEpisodeCutscene?: (episodeId: string) => void;
  advanceCutsceneShot?: () => void;
  replayCutsceneShot?: () => void;
  skipCutscene?: () => void;
  selectStoryChoice?: (choiceId: 'syndicate' | 'law') => void;
  // Realistic Vehicle Mechanism actions
  toggleEngine?: () => void;
  toggleWipers?: () => void;
  toggleCarConsole?: () => void;
}

export const gameActions: GameActionsRef = {};

export interface LiveInputState {
  moveX: number;
  moveY: number;
  steer: number;
  throttle: number;
  brake: number;
  run: boolean;
  jumpQueued: boolean;
  orbitDeltaX: number;
  orbitDeltaY: number;
  droneX: number;
  droneY: number;
  droneAlt: number;
  droneYawDelta: number;
  dronePitchDelta: number;
  droneZoomDelta: number;
  handbrake: boolean;
  clutch: boolean;
  frontBrake: number;
  rearBrake: number;
  nitro: boolean;
}

export const liveInput: LiveInputState = {
  moveX: 0,
  moveY: 0,
  steer: 0,
  throttle: 0,
  brake: 0,
  run: false,
  jumpQueued: false,
  orbitDeltaX: 0,
  orbitDeltaY: 0,
  droneX: 0,
  droneY: 0,
  droneAlt: 0,
  droneYawDelta: 0,
  dronePitchDelta: 0,
  droneZoomDelta: 0,
  handbrake: false,
  clutch: false,
  frontBrake: 0,
  rearBrake: 0,
  nitro: false,
};

export interface LiveTelemetry {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  cameraYaw: number;
  missionX: number | null;
  missionZ: number | null;
  missionDist: number;
  vehicleSpeedKmh: number;
  vehicleFuel: number;
  vehicleMaxFuel: number;
  vehicleName: string;
  vehicleGear: string;
  vehicleCleanliness: number;
  vehicleCondition: number;
  vehicleHeadlights: boolean;
  vehicleIndicator: -1 | 0 | 1;
  washProgress: number;
  gpsWaypoints: { x: number; z: number }[];
  gpsDestX: number | null;
  gpsDestZ: number | null;
  gpsDestName: string;
  gpsEtaSec: number;
  droneX: number;
  droneY: number;
  droneZ: number;
  droneYaw: number;
  dronePitch: number;
  droneZoom: number;
  fps: number;
  rearViewActive: boolean;
  manualGear: number;
  taxiX: number | null;
  taxiZ: number | null;
  waterfallProximity: number;
  vehicleRpm: number;
  vehicleRpm01: number;
  vehicleAbsActive: boolean;
  vehicleSlopeDeg: number;
  vehicleFlameIntensity: number;
  engineRunning: boolean;
  wipersActive: boolean;
  entities: MinimapEntity[];
}

export const liveTelemetry: LiveTelemetry = {
  playerX: 4,
  playerY: 0,
  playerZ: 16,
  playerYaw: 0,
  cameraYaw: 0,
  missionX: null,
  missionZ: null,
  missionDist: 0,
  vehicleSpeedKmh: 0,
  vehicleFuel: 100,
  vehicleMaxFuel: 100,
  vehicleName: '',
  vehicleGear: 'N',
  vehicleCleanliness: 100,
  vehicleCondition: 100,
  vehicleHeadlights: false,
  vehicleIndicator: 0,
  washProgress: 0,
  gpsWaypoints: [],
  gpsDestX: null,
  gpsDestZ: null,
  gpsDestName: '',
  gpsEtaSec: 0,
  droneX: 4,
  droneY: 14,
  droneZ: 16,
  droneYaw: 0,
  dronePitch: -0.35,
  droneZoom: 1,
  fps: 60,
  rearViewActive: false,
  manualGear: 1,
  taxiX: null,
  taxiZ: null,
  waterfallProximity: 0,
  vehicleRpm: 800,
  vehicleRpm01: 0,
  vehicleAbsActive: false,
  vehicleSlopeDeg: 0,
  vehicleFlameIntensity: 0,
  engineRunning: true,
  wipersActive: false,
  entities: [],
};

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
}

function safeLoadSave(profile: PlayerProfileMeta): SavedGameData | null {
  try {
    let raw = localStorage.getItem(saveKeyFor(profile.id));
    if (!raw && profile.id === 'abhisha_gaming') {
      raw = localStorage.getItem(LEGACY_SAVE_KEY);
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.money !== 'number' || !Number.isFinite(parsed.money)) return null;
    if (!parsed.playerPos || typeof parsed.playerPos.x !== 'number' || typeof parsed.playerPos.z !== 'number') {
      return null;
    }

    const ownedVehicles: VehicleType[] =
      Array.isArray(parsed.ownedVehicles) && parsed.ownedVehicles.length > 0
        ? Array.from(new Set([...STARTER_OWNED_VEHICLES, ...(parsed.ownedVehicles as VehicleType[])]))
        : [...STARTER_OWNED_VEHICLES];

    const ownedHorns: HornType[] =
      Array.isArray(parsed.ownedHorns) && parsed.ownedHorns.length > 0
        ? Array.from(new Set([...STARTER_HORNS, ...(parsed.ownedHorns as HornType[])]))
        : [...STARTER_HORNS];

    const custom: CharacterCustomization = {
      ...DEFAULT_CUSTOMIZATION,
      ...(parsed.customization && typeof parsed.customization === 'object' ? parsed.customization : {}),
    };

    const house: HouseState = {
      owned: true,
      upgrades: Array.isArray(parsed.house?.upgrades)
        ? parsed.house!.upgrades.filter((u): u is string => typeof u === 'string')
        : [],
    };

    return {
      version: 3,
      profileId: profile.id,
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : profile.name,
      houseName: typeof parsed.houseName === 'string' ? parsed.houseName : profile.houseName,
      societyName: typeof parsed.societyName === 'string' ? parsed.societyName : profile.societyName,
      playerPos: {
        x: clampNum(parsed.playerPos.x, -600, 2800, 4),
        y: clampNum(parsed.playerPos.y, 0, 80, 0),
        z: clampNum(parsed.playerPos.z, -1080, 1500, 16),
        yaw: typeof parsed.playerPos.yaw === 'number' ? parsed.playerPos.yaw : 0,
      },
      money: Math.round(clampNum(parsed.money, 0, 99999999, STARTING_MONEY)),
      health: clampNum(parsed.health, 10, 100, 100),
      level: Math.floor(clampNum(parsed.level, 1, 100, 1)),
      xp: clampNum(parsed.xp, 0, 999999, 0),
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((x) => typeof x === 'string')
        : [],
      activeMissionId: typeof parsed.activeMissionId === 'string' ? parsed.activeMissionId : null,
      activeMissionStep: typeof parsed.activeMissionStep === 'number' ? parsed.activeMissionStep : 0,
      currentVehicleType: (parsed.currentVehicleType as VehicleType) || 'hatchback',
      ownedVehicles,
      ownedHorns,
      vehicleConditions:
        parsed.vehicleConditions && typeof parsed.vehicleConditions === 'object' ? parsed.vehicleConditions : {},
      customization: custom,
      ownedClothes: Array.isArray(parsed.ownedClothes)
        ? Array.from(new Set([...STARTER_CLOTHES, ...parsed.ownedClothes.filter((x) => typeof x === 'string')]))
        : [...STARTER_CLOTHES],
      ownedAccessories: Array.isArray(parsed.ownedAccessories)
        ? Array.from(new Set([...STARTER_ACCESSORIES, ...parsed.ownedAccessories.filter((x) => typeof x === 'string')]))
        : [...STARTER_ACCESSORIES],
      savedOutfits: Array.isArray(parsed.savedOutfits) ? parsed.savedOutfits : [],
      house,
      completedJobs: parsed.completedJobs && typeof parsed.completedJobs === 'object' ? parsed.completedJobs : {},
      claimedTxKeys: Array.isArray(parsed.claimedTxKeys)
        ? parsed.claimedTxKeys.filter((x) => typeof x === 'string').slice(-300)
        : [],
      visitedLandmarks: Array.isArray(parsed.visitedLandmarks)
        ? parsed.visitedLandmarks.filter((x) => typeof x === 'string')
        : [],
      inventory: parsed.inventory && typeof parsed.inventory === 'object' ? parsed.inventory : {},
      album: Array.isArray(parsed.album) ? parsed.album.slice(-20) : [],
      shoppingBag:
        parsed.shoppingBag && typeof parsed.shoppingBag === 'object'
          ? {
              carrying: Boolean(parsed.shoppingBag.carrying),
              storeName: String(parsed.shoppingBag.storeName || ''),
              color: String(parsed.shoppingBag.color || '#f59e0b'),
              storedInVehicleId: parsed.shoppingBag.storedInVehicleId || null,
            }
          : { carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null },
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements.filter((x) => typeof x === 'string')
        : [],
      showroomBusiness:
        parsed.showroomBusiness && typeof parsed.showroomBusiness === 'object'
          ? {
              owned: Boolean(parsed.showroomBusiness.owned),
              level: Math.max(1, Math.min(3, Math.floor(parsed.showroomBusiness.level || 1))),
              displayBays: Math.max(3, Math.floor(parsed.showroomBusiness.displayBays || 3)),
              totalEarned: Math.max(0, Math.round(parsed.showroomBusiness.totalEarned || 0)),
              lastClaimDay: Math.max(0, Math.floor(parsed.showroomBusiness.lastClaimDay || 0)),
            }
          : { ...DEFAULT_SHOWROOM_BUSINESS },
      walletLedger: Array.isArray(parsed.walletLedger) ? parsed.walletLedger.slice(-40) : [],
      phoneMessages:
        Array.isArray(parsed.phoneMessages) && parsed.phoneMessages.length > 0
          ? parsed.phoneMessages.slice(0, 30)
          : createSeedMessages(),
      youtubeChannel:
        parsed.youtubeChannel && typeof parsed.youtubeChannel === 'object'
          ? parsed.youtubeChannel
          : createDefaultYouTube(profile.name),
      instagramProfile:
        parsed.instagramProfile && typeof parsed.instagramProfile === 'object'
          ? parsed.instagramProfile
          : createDefaultInstagram(profile.name),
      timeOfDay: typeof parsed.timeOfDay === 'number' ? ((parsed.timeOfDay % 24) + 24) % 24 : 9.5,
      weather:
        parsed.weather === 'cloudy' ||
        parsed.weather === 'rain' ||
        parsed.weather === 'heavy_rain' ||
        parsed.weather === 'fog' ||
        parsed.weather === 'mist'
          ? parsed.weather
          : 'clear',
      cameraMode: ([0, 1, 2, 3].includes(parsed.cameraMode as number) ? parsed.cameraMode : 0) as CameraMode,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
        uiVisibility: {
          ...DEFAULT_UI_VISIBILITY,
          ...(parsed.settings?.uiVisibility && typeof parsed.settings.uiVisibility === 'object'
            ? parsed.settings.uiVisibility
            : {}),
        },
        driving: {
          ...DEFAULT_DRIVING_SETTINGS,
          ...(parsed.settings?.driving && typeof parsed.settings.driving === 'object'
            ? parsed.settings.driving
            : {}),
        },
      },
    };
  } catch {
    return null;
  }
}

const initialProfiles = loadProfilesList();
const initialActiveId = loadActiveProfileId(initialProfiles);
const initialProfile = initialProfiles.find((p) => p.id === initialActiveId) || DEFAULT_PROFILES[0];

interface GameStoreState {
  screen: ScreenMode;
  overlay: MenuOverlay;
  profiles: PlayerProfileMeta[];
  activeProfileId: string;
  hasSave: boolean;
  playerName: string;
  houseName: string;
  societyName: string;
  money: number;
  health: number;
  maxHealth: number;
  level: number;
  xp: number;
  wantedLevel: number;
  locationName: string;
  timeOfDay: number;
  weather: WeatherMode;
  cameraMode: CameraMode;
  inVehicle: boolean;
  currentVehicleType: VehicleType;
  currentVehicleName: string;
  vehicleSpeedKmh: number;
  vehicleFuelPct: number;
  vehicleGear: string;
  vehicleCleanliness: number;
  vehicleCondition: number;
  vehicleHeadlights: boolean;
  vehicleIndicator: -1 | 0 | 1;
  washingActive: boolean;
  ownedVehicles: VehicleType[];
  ownedHorns: HornType[];
  vehicleConditions: Partial<Record<VehicleType, VehicleCondition>>;
  customization: CharacterCustomization;
  ownedClothes: string[];
  ownedAccessories: string[];
  savedOutfits: SavedOutfit[];
  house: HouseState;
  completedJobs: Record<string, number>;
  activeJob: ActiveJobState | null;
  gpsRoute: GpsRouteInfo | null;
  claimedTxKeys: string[];
  visitedLandmarks: string[];
  completedMissions: string[];
  activeMissionId: string | null;
  activeMissionStep: number;
  activeMissionTitle: string;
  activeMissionObjective: string;
  missionDistance: number;
  interactPrompt: InteractPrompt | null;
  dialogue: ActiveDialogue | null;
  shopSession: ShopSession | null;
  inventory: Record<string, number>;
  // Mega Update 4.0
  district: DistrictId;
  activeStoreId: string | null;
  album: MediaItem[];
  shoppingBag: ShoppingBagState;
  achievements: string[];
  droneActive: boolean;
  droneAltitude: number;
  droneBattery: number;
  droneSignal: number;
  phoneCameraActive: boolean;
  phoneCameraFacing: 'rear' | 'selfie';
  phoneCameraZoom: number;
  recordingVideo: boolean;
  activeTaxi: ActiveTaxiBooking | null;
  doorsOpen: boolean;
  cabinLightOn: boolean;
  showroomBusiness: ShowroomBusinessState;
  walletLedger: WalletLedgerItem[];
  phoneMessages: PhoneMessage[];
  youtubeChannel: YouTubeChannelState;
  instagramProfile: InstagramProfileState;
  voiceSpeaking: VoiceSpeakingState;
  notifications: HudNotification[];
  levelUpEvent: LevelUpEvent | null;
  settings: GameSettings;
  spawnPos: { x: number; y: number; z: number; yaw: number };
  loadingPct: number;

  // Profile Actions
  selectProfile: (profileId: string) => SavedGameData | null;
  createProfile: (input: Omit<PlayerProfileMeta, 'id' | 'createdAt'>) => PlayerProfileMeta;
  updateActiveProfile: (partial: Partial<Pick<PlayerProfileMeta, 'name' | 'houseName' | 'societyName' | 'avatarId' | 'characterPreset'>>) => void;
  deleteProfile: (profileId: string) => void;
  buyShowroomBusiness: () => boolean;
  upgradeShowroomBusiness: () => boolean;
  claimShowroomCommission: () => boolean;
  sellVehicle: (type: VehicleType, refund: number, name?: string) => boolean;
  markMessagesRead: () => void;
  pushPhoneMessage: (msg: Omit<PhoneMessage, 'id' | 'at' | 'read'>) => void;
  createYouTubeChannel: (name: string, handle: string) => void;
  uploadYouTubeVideo: (title: string, media: Pick<MediaItem, 'id' | 'kind' | 'dataUrl'>) => void;
  updateInstagramProfile: (username: string, displayName: string) => void;
  publishInstagramPost: (caption: string, media: Pick<MediaItem, 'id' | 'kind' | 'dataUrl'>) => void;
  likeInstagramPost: (postId: string) => void;
  setVoiceSpeaking: (partial: Partial<VoiceSpeakingState>) => void;

  // Core Actions
  setScreen: (s: ScreenMode) => void;
  setOverlay: (o: MenuOverlay) => void;
  setLoadingPct: (pct: number) => void;
  setCameraMode: (m: CameraMode) => void;
  cycleCameraMode: () => void;
  setLocationName: (name: string) => void;
  setTimeOfDay: (t: number) => void;
  setWeather: (w: WeatherMode) => void;
  setVehicleHud: (
    inVehicle: boolean,
    type?: VehicleType,
    name?: string,
    speedKmh?: number,
    fuelPct?: number,
    gear?: string,
    cleanliness?: number,
    condition?: number,
    headlights?: boolean,
    indicator?: -1 | 0 | 1
  ) => void;
  setWashingActive: (active: boolean) => void;
  setVehicleCondition: (type: VehicleType, cond: Partial<VehicleCondition>) => void;
  setVehicleCustom: (type: VehicleType, custom: Partial<VehicleCustomConfig>) => void;
  unlockHorn: (horn: HornType) => void;
  setInteractPrompt: (p: InteractPrompt | null) => void;
  setDialogue: (d: ActiveDialogue | null) => void;
  setShopSession: (s: ShopSession | null) => void;
  addMoney: (amount: number, reason?: string, txKey?: string) => boolean;
  spendMoney: (amount: number, reason?: string) => boolean;
  setHealth: (h: number) => void;
  healPlayer: (amount: number) => void;
  addXp: (amount: number) => void;
  dismissLevelUp: () => void;
  setWantedLevel: (w: number) => void;
  addInventoryItem: (id: string, qty?: number) => void;
  unlockVehicle: (type: VehicleType, color: number, fuelCapacity: number) => void;
  setCustomization: (cfg: CharacterCustomization) => void;
  unlockCloth: (id: string) => void;
  unlockAccessory: (id: string) => void;
  saveOutfitPreset: (name: string, config: CharacterCustomization) => void;
  deleteOutfitPreset: (id: string) => void;
  unlockHouseUpgrade: (upgradeId: string) => void;
  setActiveJob: (job: ActiveJobState | null) => void;
  markJobCompleted: (jobId: JobKind, runId: string, reward: number, xpReward: number, title: string) => boolean;
  setGpsRoute: (route: GpsRouteInfo | null) => void;
  markLandmarkVisited: (id: string) => void;
  setActiveMission: (id: string | null, step: number, title: string, objective: string) => void;
  setMissionDistance: (dist: number) => void;
  markMissionCompleted: (id: string, reward: number, xpReward?: number) => void;
  pushNotification: (text: string, tone?: 'info' | 'success' | 'warning') => void;
  dismissNotification: (id: number) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  setSpawnPos: (pos: { x: number; y: number; z: number; yaw: number }) => void;
  loadFromStorage: () => SavedGameData | null;
  saveToStorage: (pos: { x: number; y: number; z: number; yaw: number }) => void;
  resetAllProgress: () => void;
  // Mega Update 4.0 actions
  setDistrict: (d: DistrictId) => void;
  setActiveStoreId: (id: string | null) => void;
  addMediaItem: (item: MediaItem) => void;
  deleteMediaItem: (id: string) => void;
  toggleFavoriteMedia: (id: string) => void;
  setShoppingBag: (bag: ShoppingBagState) => void;
  unlockAchievement: (id: string, title?: string) => void;
  setDroneState: (partial: Partial<{ droneActive: boolean; droneAltitude: number; droneBattery: number; droneSignal: number }>) => void;
  setPhoneCameraState: (partial: Partial<{ phoneCameraActive: boolean; phoneCameraFacing: 'rear' | 'selfie'; phoneCameraZoom: number; recordingVideo: boolean }>) => void;
  setActiveTaxi: (taxi: ActiveTaxiBooking | null) => void;
  setDoorsOpen: (open: boolean) => void;
  setCabinLightOn: (on: boolean) => void;
  droneOverviewActive: boolean;
  setDroneOverviewActive: (on: boolean) => void;
  rearViewActive: boolean;
  setRearViewActive: (on: boolean) => void;
  engineRunning: boolean;
  setEngineRunning: (on: boolean) => void;
  wipersActive: boolean;
  setWipersActive: (on: boolean) => void;
  vehicleRpm: number;
  vehicleRpm01: number;
  vehicleAbsActive: boolean;
  vehicleSlopeDeg: number;
  setVehicleMechanicsHud: (rpm: number, rpm01: number, absActive: boolean, slopeDeg: number) => void;
  carConsoleOpen: boolean;
  setCarConsoleOpen: (open: boolean) => void;
  consoleLogs: string[];
  addConsoleLog: (msg: string) => void;
  resetUiVisibility: () => void;
  updateUiVisibility: (partial: Partial<UiVisibilitySettings>) => void;
  updateDrivingSettings: (partial: Partial<DrivingSettings>) => void;
  raceState: {
    active: boolean;
    lap: number;
    totalLaps: number;
    position: number;
    totalRacers: number;
    elapsedSec: number;
    checkpoint: number;
    totalCheckpoints: number;
    nextCpDist: number;
  };
  setRaceState: (
    partial: Partial<{
      active: boolean;
      lap: number;
      totalLaps: number;
      position: number;
      totalRacers: number;
      elapsedSec: number;
      checkpoint: number;
      totalCheckpoints: number;
      nextCpDist: number;
    }>
  ) => void;
  storyProgress: {
    introSeen: boolean;
    completedEpisodes: string[];
    activeEpisodeId: string | null;
    choiceBranch: 'syndicate' | 'law' | null;
  };
  markIntroSeen: () => void;
  setActiveStoryEpisode: (id: string | null) => void;
  completeStoryEpisode: (id: string) => void;
  setStoryChoiceBranch: (branch: 'syndicate' | 'law') => void;
  resetStoryProgress: () => void;
  cutscene: {
    active: boolean;
    title: string;
    episodeId: string | null;
    shotIndex: number;
    totalShots: number;
    speaker: string;
    role: string;
    badgeColor: string;
    hindi: string;
    english: string;
    progress01: number;
    isIntro: boolean;
    choicePrompt: string | null;
    choices: {
      id: 'syndicate' | 'law';
      label: string;
      hindiLabel: string;
      consequence: string;
    }[];
  } | null;
  setCutscene: (
    cs: {
      active: boolean;
      title: string;
      episodeId: string | null;
      shotIndex: number;
      totalShots: number;
      speaker: string;
      role: string;
      badgeColor: string;
      hindi: string;
      english: string;
      progress01: number;
      isIntro: boolean;
      choicePrompt: string | null;
      choices: {
        id: 'syndicate' | 'law';
        label: string;
        hindiLabel: string;
        consequence: string;
      }[];
    } | null
  ) => void;
}

let notifSeq = 1;

function applyXpGain(currentLevel: number, currentXp: number, gain: number): {
  level: number;
  xp: number;
  leveledUp: boolean;
} {
  let lvl = Math.min(100, Math.max(1, currentLevel));
  let xp = Math.max(0, currentXp + gain);
  let leveledUp = false;
  while (lvl < 100 && xp >= xpNeededForLevel(lvl)) {
    xp -= xpNeededForLevel(lvl);
    lvl += 1;
    leveledUp = true;
  }
  return { level: lvl, xp, leveledUp };
}

function presetToCustomization(preset: PlayerProfileMeta['characterPreset']): CharacterCustomization {
  if (preset === 'royal') {
    return { ...DEFAULT_CUSTOMIZATION, outfitType: 'kurta', topColor: 0xd97706, bottomType: 'pajama', bottomColor: 0xe2e8f0, shoeType: 'jutti', shoeColor: 0x92400e, beardStyle: 'full' };
  }
  if (preset === 'rider') {
    return { ...DEFAULT_CUSTOMIZATION, outfitType: 'jacket', topColor: 0x18181b, bottomType: 'jeans', bottomColor: 0x1e293b, shoeType: 'boots', sunglasses: true, beardStyle: 'stubble' };
  }
  if (preset === 'casual') {
    return { ...DEFAULT_CUSTOMIZATION, outfitType: 'tshirt', topColor: 0x0f766e, bottomType: 'trousers', bottomColor: 0x4b4439, cap: 'baseball', capColor: 0x1e3a5f };
  }
  return { ...DEFAULT_CUSTOMIZATION };
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  screen: 'intro',
  overlay: 'none',
  profiles: initialProfiles,
  activeProfileId: initialProfile.id,
  hasSave: safeLoadSave(initialProfile) !== null,
  playerName: initialProfile.name,
  houseName: initialProfile.houseName,
  societyName: initialProfile.societyName,
  money: STARTING_MONEY,
  health: 100,
  maxHealth: 100,
  level: 1,
  xp: 0,
  wantedLevel: 0,
  locationName: 'Redma Chowk',
  timeOfDay: 9.5,
  weather: 'clear',
  cameraMode: 0,
  inVehicle: false,
  currentVehicleType: 'hatchback',
  currentVehicleName: 'City Hatchback',
  vehicleSpeedKmh: 0,
  vehicleFuelPct: 100,
  vehicleGear: 'N',
  vehicleCleanliness: 94,
  vehicleCondition: 100,
  vehicleHeadlights: false,
  vehicleIndicator: 0,
  washingActive: false,
  ownedVehicles: [...STARTER_OWNED_VEHICLES],
  ownedHorns: [...STARTER_HORNS],
  vehicleConditions: {},
  customization: presetToCustomization(initialProfile.characterPreset),
  ownedClothes: [...STARTER_CLOTHES],
  ownedAccessories: [...STARTER_ACCESSORIES],
  savedOutfits: [],
  house: { ...DEFAULT_HOUSE },
  completedJobs: {},
  activeJob: null,
  gpsRoute: null,
  claimedTxKeys: [],
  visitedLandmarks: [],
  completedMissions: [],
  activeMissionId: 'm1_neighborhood',
  activeMissionStep: 0,
  activeMissionTitle: 'Explore Your Neighbourhood',
  activeMissionObjective: 'Walk or drive around Redma Chowk',
  missionDistance: 0,
  interactPrompt: null,
  dialogue: null,
  shopSession: null,
  inventory: {},
  district: 'palamu',
  activeStoreId: null,
  album: [],
  shoppingBag: { carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null },
  achievements: [],
  droneActive: false,
  droneAltitude: 0,
  droneBattery: 100,
  droneSignal: 100,
  phoneCameraActive: false,
  phoneCameraFacing: 'rear',
  phoneCameraZoom: 1,
  recordingVideo: false,
  activeTaxi: null,
  doorsOpen: false,
  cabinLightOn: false,
  showroomBusiness: { ...DEFAULT_SHOWROOM_BUSINESS },
  walletLedger: [],
  phoneMessages: createSeedMessages(),
  youtubeChannel: createDefaultYouTube(initialProfile.name),
  instagramProfile: createDefaultInstagram(initialProfile.name),
  voiceSpeaking: { active: false, role: 'narrator', provider: 'web_speech_hi' },
  notifications: [],
  levelUpEvent: null,
  settings: { ...DEFAULT_SETTINGS },
  spawnPos: { x: 4, y: 0, z: 16, yaw: Math.PI },
  loadingPct: 0,

  selectProfile: (profileId) => {
    const profile = get().profiles.find((p) => p.id === profileId);
    if (!profile) return null;
    try {
      localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
    } catch {
      // ignore
    }
    const saved = safeLoadSave(profile);
    if (saved) {
      set({
        activeProfileId: profile.id,
        hasSave: true,
        playerName: saved.playerName,
        houseName: saved.houseName,
        societyName: saved.societyName,
        money: saved.money,
        health: saved.health,
        level: saved.level,
        xp: saved.xp,
        completedMissions: saved.completedMissions,
        activeMissionId: saved.activeMissionId,
        activeMissionStep: saved.activeMissionStep,
        currentVehicleType: saved.currentVehicleType,
        ownedVehicles: saved.ownedVehicles,
        ownedHorns: saved.ownedHorns,
        vehicleConditions: saved.vehicleConditions,
        customization: saved.customization,
        ownedClothes: saved.ownedClothes,
        ownedAccessories: saved.ownedAccessories,
        savedOutfits: saved.savedOutfits,
        house: saved.house,
        completedJobs: saved.completedJobs,
        claimedTxKeys: saved.claimedTxKeys,
        visitedLandmarks: saved.visitedLandmarks,
        inventory: saved.inventory,
        album: saved.album ?? [],
        shoppingBag: saved.shoppingBag ?? { carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null },
        achievements: saved.achievements ?? [],
        showroomBusiness: saved.showroomBusiness ?? { ...DEFAULT_SHOWROOM_BUSINESS },
        walletLedger: saved.walletLedger ?? [],
        phoneMessages: saved.phoneMessages?.length ? saved.phoneMessages : createSeedMessages(),
        youtubeChannel: saved.youtubeChannel ?? createDefaultYouTube(saved.playerName),
        instagramProfile: saved.instagramProfile ?? createDefaultInstagram(saved.playerName),
        timeOfDay: saved.timeOfDay,
        weather: saved.weather,
        cameraMode: saved.cameraMode,
        settings: saved.settings,
        spawnPos: saved.playerPos,
        activeJob: null,
        activeTaxi: null,
        droneActive: false,
        phoneCameraActive: false,
        gpsRoute: null,
      });
      return saved;
    }

    const freshCustom = presetToCustomization(profile.characterPreset);
    set({
      activeProfileId: profile.id,
      hasSave: false,
      playerName: profile.name,
      houseName: profile.houseName,
      societyName: profile.societyName,
      money: STARTING_MONEY,
      health: 100,
      level: 1,
      xp: 0,
      wantedLevel: 0,
      inVehicle: false,
      currentVehicleType: 'hatchback',
      ownedVehicles: [...STARTER_OWNED_VEHICLES],
      ownedHorns: [...STARTER_HORNS],
      vehicleConditions: {},
      customization: freshCustom,
      ownedClothes: [...STARTER_CLOTHES],
      ownedAccessories: [...STARTER_ACCESSORIES],
      savedOutfits: [],
      house: { ...DEFAULT_HOUSE },
      completedJobs: {},
      activeJob: null,
      gpsRoute: null,
      claimedTxKeys: [],
      visitedLandmarks: [],
      completedMissions: [],
      activeMissionId: 'm1_neighborhood',
      activeMissionStep: 0,
      activeMissionTitle: 'Explore Your Neighbourhood',
      activeMissionObjective: 'Walk or drive around Redma Chowk',
      inventory: {},
      album: [],
      shoppingBag: { carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null },
      achievements: [],
      showroomBusiness: { ...DEFAULT_SHOWROOM_BUSINESS },
      walletLedger: [],
      phoneMessages: createSeedMessages(),
      youtubeChannel: createDefaultYouTube(profile.name),
      instagramProfile: createDefaultInstagram(profile.name),
      activeTaxi: null,
      droneActive: false,
      phoneCameraActive: false,
      timeOfDay: 9.5,
      weather: 'clear',
      cameraMode: 0,
      spawnPos: { x: 4, y: 0, z: 16, yaw: Math.PI },
    });
    return null;
  },

  createProfile: (input) => {
    const id = `player_${Date.now().toString(36)}`;
    const newProfile: PlayerProfileMeta = {
      id,
      name: (input.name.trim() || 'NEW PLAYER').toUpperCase(),
      playerType: input.playerType || 'Explorer',
      houseName: (input.houseName.trim() || `${input.name.trim() || 'PLAYER'} HOUSE`).toUpperCase(),
      societyName: (input.societyName.trim() || 'MEDININAGAR CITY').toUpperCase(),
      avatarId: input.avatarId,
      characterPreset: input.characterPreset,
      createdAt: Date.now(),
    };
    const next = [...get().profiles, newProfile];
    saveProfilesList(next);
    set({ profiles: next });
    get().selectProfile(id);
    return newProfile;
  },

  updateActiveProfile: (partial) => {
    const s = get();
    const nextProfiles = s.profiles.map((p) => {
      if (p.id !== s.activeProfileId) return p;
      return {
        ...p,
        name: partial.name !== undefined ? partial.name.trim().toUpperCase() || p.name : p.name,
        houseName: partial.houseName !== undefined ? partial.houseName.trim().toUpperCase() || p.houseName : p.houseName,
        societyName: partial.societyName !== undefined ? partial.societyName.trim().toUpperCase() || p.societyName : p.societyName,
        avatarId: partial.avatarId ?? p.avatarId,
        characterPreset: partial.characterPreset ?? p.characterPreset,
      };
    });
    const active = nextProfiles.find((p) => p.id === s.activeProfileId);
    saveProfilesList(nextProfiles);
    set({
      profiles: nextProfiles,
      playerName: active?.name ?? s.playerName,
      houseName: active?.houseName ?? s.houseName,
      societyName: active?.societyName ?? s.societyName,
    });
    if (active) {
      gameActions.refreshHouseSign?.(active.houseName, active.societyName);
    }
  },

  deleteProfile: (profileId) => {
    const s = get();
    const target = s.profiles.find((p) => p.id === profileId);
    if (!target || target.role === 'owner' || s.profiles.length <= 1) return;
    const next = s.profiles.filter((p) => p.id !== profileId);
    saveProfilesList(next);
    try {
      localStorage.removeItem(saveKeyFor(profileId));
    } catch {
      // ignore
    }
    set({ profiles: next });
    if (s.activeProfileId === profileId && next[0]) {
      get().selectProfile(next[0].id);
    }
  },

  buyShowroomBusiness: () => {
    const s = get();
    if (s.showroomBusiness.owned) return false;
    if (!s.spendMoney(120000, 'DTO Vibes Showroom Ownership')) return false;
    set({
      showroomBusiness: {
        owned: true,
        level: 1,
        displayBays: 3,
        totalEarned: 0,
        lastClaimDay: 0,
      },
    });
    get().addXp(450);
    get().pushPhoneMessage({
      sender: 'DTO Vibes Motors',
      role: 'shopkeeper',
      text: 'Congratulations! You are now a co-owner of DTO Vibes Showroom. Claim daily commissions from the Business tab.',
      hindi: 'बधाई हो! अब आप DTO Vibes शोरूम के मालिक हैं। हर दिन कमीशन क्लेम करें।',
    });
    return true;
  },

  upgradeShowroomBusiness: () => {
    const s = get();
    if (!s.showroomBusiness.owned || s.showroomBusiness.level >= 3) return false;
    const nextLvl = s.showroomBusiness.level + 1;
    const cost = nextLvl === 2 ? 75000 : 140000;
    if (!s.spendMoney(cost, `DTO Showroom Upgrade Lv.${nextLvl}`)) return false;
    set({
      showroomBusiness: {
        ...s.showroomBusiness,
        level: nextLvl,
        displayBays: nextLvl === 2 ? 6 : 10,
      },
    });
    get().addXp(300);
    return true;
  },

  claimShowroomCommission: () => {
    const s = get();
    if (!s.showroomBusiness.owned) return false;
    const today = Math.floor(Date.now() / 86_400_000);
    if (s.showroomBusiness.lastClaimDay === today) {
      get().pushNotification('Today’s showroom commission already collected.', 'info');
      return false;
    }
    const payout = s.showroomBusiness.level === 3 ? 28000 : s.showroomBusiness.level === 2 ? 15000 : 8000;
    s.addMoney(payout, `Showroom Commission (Lv.${s.showroomBusiness.level})`);
    set((prev) => ({
      showroomBusiness: {
        ...prev.showroomBusiness,
        lastClaimDay: today,
        totalEarned: prev.showroomBusiness.totalEarned + payout,
      },
    }));
    return true;
  },

  sellVehicle: (type, refund, name) => {
    const s = get();
    if (STARTER_OWNED_VEHICLES.includes(type) || !s.ownedVehicles.includes(type)) {
      get().pushNotification('Starter fleet vehicles cannot be sold.', 'warning');
      return false;
    }
    const nextVehicles = s.ownedVehicles.filter((v) => v !== type);
    const nextCurrent = s.currentVehicleType === type ? 'hatchback' : s.currentVehicleType;
    set({ ownedVehicles: nextVehicles, currentVehicleType: nextCurrent });
    get().addMoney(Math.max(1000, Math.round(refund)), `Sold ${name || type}`);
    return true;
  },

  markMessagesRead: () =>
    set((s) => ({
      phoneMessages: s.phoneMessages.map((m) => (m.read ? m : { ...m, read: true })),
    })),

  pushPhoneMessage: (msg) =>
    set((s) => ({
      phoneMessages: [
        {
          ...msg,
          id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          at: Date.now(),
          read: false,
        },
        ...s.phoneMessages,
      ].slice(0, 30),
    })),

  createYouTubeChannel: (name, handle) =>
    set((s) => ({
      youtubeChannel: {
        ...s.youtubeChannel,
        created: true,
        name: name.trim() || `${s.playerName} Vlogs`,
        handle: handle.trim().startsWith('@')
          ? handle.trim()
          : `@${handle.trim().replace(/[^a-zA-Z0-9_]/g, '') || 'player'}`,
      },
    })),

  uploadYouTubeVideo: (title, media) =>
    set((s) => {
      const views = 45 + Math.floor(Math.random() * 680);
      const likes = Math.floor(views * (0.08 + Math.random() * 0.14));
      const newSub = 4 + Math.floor(Math.random() * 28);
      return {
        youtubeChannel: {
          ...s.youtubeChannel,
          created: true,
          subscribers: s.youtubeChannel.subscribers + newSub,
          videos: [
            {
              id: `yt_${Date.now().toString(36)}`,
              title: title.trim() || 'Jharkhand Life Vlog',
              mediaId: media.id,
              kind: media.kind,
              dataUrl: media.dataUrl,
              views,
              likes,
              uploadedAt: Date.now(),
            },
            ...s.youtubeChannel.videos,
          ].slice(0, 12),
        },
      };
    }),

  updateInstagramProfile: (username, displayName) =>
    set((s) => ({
      instagramProfile: {
        ...s.instagramProfile,
        username: username.trim().replace(/^@/, '') || s.instagramProfile.username,
        displayName: displayName.trim() || s.instagramProfile.displayName,
      },
    })),

  publishInstagramPost: (caption, media) =>
    set((s) => {
      const likes = 18 + Math.floor(Math.random() * 140);
      const followerGain = 2 + Math.floor(Math.random() * 16);
      const sampleComments = [
        'Wah bhai! Mast shot hai Palamu ka!',
        'Super realistic look!',
        'Next video Netarhat ka banao!',
      ];
      return {
        instagramProfile: {
          ...s.instagramProfile,
          followers: s.instagramProfile.followers + followerGain,
          posts: [
            {
              id: `ig_${Date.now().toString(36)}`,
              caption: caption.trim() || 'Exploring Jharkhand Life!',
              mediaId: media.id,
              kind: media.kind,
              dataUrl: media.dataUrl,
              likes,
              likedByMe: false,
              comments: [sampleComments[Math.floor(Math.random() * sampleComments.length)]],
              createdAt: Date.now(),
            },
            ...s.instagramProfile.posts,
          ].slice(0, 12),
        },
      };
    }),

  likeInstagramPost: (postId) =>
    set((s) => ({
      instagramProfile: {
        ...s.instagramProfile,
        posts: s.instagramProfile.posts.map((p) => {
          if (p.id !== postId) return p;
          const liked = !p.likedByMe;
          return { ...p, likedByMe: liked, likes: Math.max(0, p.likes + (liked ? 1 : -1)) };
        }),
      },
    })),

  setVoiceSpeaking: (partial) =>
    set((s) => ({
      voiceSpeaking: { ...s.voiceSpeaking, ...partial },
    })),

  setScreen: (screen) => set({ screen }),
  setOverlay: (overlay) => set({ overlay }),
  setLoadingPct: (loadingPct) => set({ loadingPct }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  cycleCameraMode: () => set((s) => ({ cameraMode: (((s.cameraMode + 1) % 4) as CameraMode) })),
  setLocationName: (locationName) => set((s) => (s.locationName === locationName ? s : { locationName })),
  setTimeOfDay: (timeOfDay) => set({ timeOfDay: ((timeOfDay % 24) + 24) % 24 }),
  setWeather: (weather) => set({ weather }),
  setVehicleHud: (inVehicle, type, name, speedKmh, fuelPct, gear, cleanliness, condition, headlights, indicator) =>
    set((s) => ({
      inVehicle,
      currentVehicleType: type ?? s.currentVehicleType,
      currentVehicleName: name ?? s.currentVehicleName,
      vehicleSpeedKmh: speedKmh ?? 0,
      vehicleFuelPct: fuelPct ?? s.vehicleFuelPct,
      vehicleGear: gear ?? (inVehicle ? s.vehicleGear : 'N'),
      vehicleCleanliness: cleanliness ?? s.vehicleCleanliness,
      vehicleCondition: condition ?? s.vehicleCondition,
      vehicleHeadlights: headlights ?? s.vehicleHeadlights,
      vehicleIndicator: indicator ?? (inVehicle ? s.vehicleIndicator : 0),
    })),
  setWashingActive: (washingActive) => set({ washingActive }),
  setVehicleCondition: (type, cond) =>
    set((s) => {
      const existing: VehicleCondition = s.vehicleConditions[type] ?? {
        color: 0xe2e8f0,
        fuel: 80,
        cleanliness: 95,
        engineHealth: 100,
        tyreHealth: 100,
        oilHealth: 100,
        bodyHealth: 100,
      };
      return {
        vehicleConditions: {
          ...s.vehicleConditions,
          [type]: { ...existing, ...cond },
        },
      };
    }),
  setVehicleCustom: (type, custom) =>
    set((s) => {
      const existing: VehicleCondition = s.vehicleConditions[type] ?? {
        color: custom.color ?? 0xe2e8f0,
        fuel: 80,
        cleanliness: 95,
        engineHealth: 100,
        tyreHealth: 100,
        oilHealth: 100,
        bodyHealth: 100,
      };
      const mergedCustom = { ...DEFAULT_VEHICLE_CUSTOM, ...existing.custom, ...custom };
      return {
        vehicleConditions: {
          ...s.vehicleConditions,
          [type]: {
            ...existing,
            color: custom.color ?? existing.color,
            custom: mergedCustom,
          },
        },
      };
    }),
  unlockHorn: (horn) =>
    set((s) => (s.ownedHorns.includes(horn) ? s : { ownedHorns: [...s.ownedHorns, horn] })),
  setInteractPrompt: (interactPrompt) =>
    set((s) => {
      if (
        s.interactPrompt?.kind === interactPrompt?.kind &&
        s.interactPrompt?.label === interactPrompt?.label &&
        s.interactPrompt?.id === interactPrompt?.id
      ) {
        return s;
      }
      return { interactPrompt };
    }),
  setDialogue: (dialogue) => set({ dialogue }),
  setShopSession: (shopSession) => set({ shopSession }),

  addMoney: (amount, reason, txKey) => {
    const cleanAmt = Math.round(amount);
    if (cleanAmt <= 0 || !Number.isFinite(cleanAmt)) return false;
    const s = get();
    if (txKey && s.claimedTxKeys.includes(txKey)) return false;
    const tx: WalletLedgerItem = {
      id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      amount: cleanAmt,
      kind: 'credit',
      reason: reason || 'Wallet Deposit',
      at: Date.now(),
    };
    set({
      money: s.money + cleanAmt,
      claimedTxKeys: txKey ? [...s.claimedTxKeys.slice(-299), txKey] : s.claimedTxKeys,
      walletLedger: [tx, ...s.walletLedger].slice(0, 40),
    });
    if (reason) {
      get().pushNotification(`+₹${cleanAmt.toLocaleString('en-IN')} · ${reason}`, 'success');
    }
    return true;
  },

  spendMoney: (amount, reason) => {
    const cleanAmt = Math.round(amount);
    if (cleanAmt < 0 || !Number.isFinite(cleanAmt)) return false;
    const s = get();
    if (s.money < cleanAmt) {
      get().pushNotification(
        `Insufficient balance (₹${cleanAmt.toLocaleString('en-IN')} needed)`,
        'warning'
      );
      return false;
    }
    const tx: WalletLedgerItem | null =
      cleanAmt > 0
        ? {
            id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            amount: cleanAmt,
            kind: 'debit',
            reason: reason || 'Purchase',
            at: Date.now(),
          }
        : null;
    set({
      money: s.money - cleanAmt,
      walletLedger: tx ? [tx, ...s.walletLedger].slice(0, 40) : s.walletLedger,
    });
    if (reason && cleanAmt > 0) {
      get().pushNotification(`−₹${cleanAmt.toLocaleString('en-IN')} · ${reason}`, 'info');
    }
    return true;
  },

  setHealth: (h) => set((s) => ({ health: Math.max(0, Math.min(s.maxHealth, h)) })),
  healPlayer: (amount) => set((s) => ({ health: Math.min(s.maxHealth, s.health + amount) })),
  addXp: (amount) => {
    const s = get();
    const res = applyXpGain(s.level, s.xp, amount);
    set({
      level: res.level,
      xp: res.xp,
      ...(res.leveledUp
        ? {
            levelUpEvent: {
              level: res.level,
              title: getLevelTitle(res.level),
              unlockNote: res.level === 5 ? 'DTO Vibes Showroom Tier Unlocked' : res.level === 10 ? 'VIP Supercar Category Unlocked' : undefined,
            },
          }
        : {}),
    });
    if (res.leveledUp) {
      window.setTimeout(() => {
        if (get().levelUpEvent?.level === res.level) set({ levelUpEvent: null });
      }, 4200);
    }
  },
  dismissLevelUp: () => set({ levelUpEvent: null }),
  setWantedLevel: (wantedLevel) => set({ wantedLevel: Math.max(0, Math.min(5, wantedLevel)) }),
  addInventoryItem: (id, qty = 1) =>
    set((s) => ({ inventory: { ...s.inventory, [id]: (s.inventory[id] || 0) + qty } })),

  unlockVehicle: (type, color, fuelCapacity) =>
    set((s) => ({
      ownedVehicles: s.ownedVehicles.includes(type) ? s.ownedVehicles : [...s.ownedVehicles, type],
      vehicleConditions: {
        ...s.vehicleConditions,
        [type]: {
          color,
          fuel: fuelCapacity,
          cleanliness: 100,
          engineHealth: 100,
          tyreHealth: 100,
          oilHealth: 100,
          bodyHealth: 100,
          custom: { ...DEFAULT_VEHICLE_CUSTOM, color },
        },
      },
    })),

  setCustomization: (customization) => set({ customization }),
  unlockCloth: (id) =>
    set((s) => (s.ownedClothes.includes(id) ? s : { ownedClothes: [...s.ownedClothes, id] })),
  unlockAccessory: (id) =>
    set((s) => (s.ownedAccessories.includes(id) ? s : { ownedAccessories: [...s.ownedAccessories, id] })),
  saveOutfitPreset: (name, config) =>
    set((s) => {
      const id = `outfit_${Date.now()}`;
      return { savedOutfits: [...s.savedOutfits.slice(-7), { id, name, config: { ...config } }] };
    }),
  deleteOutfitPreset: (id) =>
    set((s) => ({ savedOutfits: s.savedOutfits.filter((o) => o.id !== id) })),
  unlockHouseUpgrade: (upgradeId) =>
    set((s) =>
      s.house.upgrades.includes(upgradeId)
        ? s
        : { house: { ...s.house, upgrades: [...s.house.upgrades, upgradeId] } }
    ),
  setActiveJob: (activeJob) => set({ activeJob }),
  markJobCompleted: (jobId, runId, reward, xpReward, title) => {
    const s = get();
    const txKey = `job_${runId}`;
    if (s.claimedTxKeys.includes(txKey)) return false;
    const res = applyXpGain(s.level, s.xp, xpReward);
    set({
      completedJobs: {
        ...s.completedJobs,
        [jobId]: (s.completedJobs[jobId] || 0) + 1,
      },
      claimedTxKeys: [...s.claimedTxKeys.slice(-299), txKey],
      money: s.money + Math.round(reward),
      walletLedger: [
        {
          id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          amount: Math.round(reward),
          kind: 'credit' as const,
          reason: `Job: ${title}`,
          at: Date.now(),
        },
        ...s.walletLedger,
      ].slice(0, 40),
      xp: res.xp,
      level: res.level,
      activeJob: null,
      ...(res.leveledUp
        ? { levelUpEvent: { level: res.level, title: getLevelTitle(res.level) } }
        : {}),
    });
    get().pushNotification(`+₹${reward.toLocaleString('en-IN')} · +${xpReward} XP · ${title}`, 'success');
    if (res.leveledUp) {
      window.setTimeout(() => {
        if (get().levelUpEvent?.level === res.level) set({ levelUpEvent: null });
      }, 4200);
    }
    return true;
  },
  setGpsRoute: (gpsRoute) => set({ gpsRoute }),
  markLandmarkVisited: (id) =>
    set((s) => (s.visitedLandmarks.includes(id) ? s : { visitedLandmarks: [...s.visitedLandmarks, id] })),

  setActiveMission: (activeMissionId, activeMissionStep, activeMissionTitle, activeMissionObjective) =>
    set({ activeMissionId, activeMissionStep, activeMissionTitle, activeMissionObjective }),
  setMissionDistance: (missionDistance) =>
    set((s) => (Math.abs(s.missionDistance - missionDistance) < 1 ? s : { missionDistance })),
  markMissionCompleted: (id, reward, xpReward = 250) => {
    const s = get();
    const txKey = `mission_${id}`;
    if (s.claimedTxKeys.includes(txKey)) return;
    const completed = s.completedMissions.includes(id)
      ? s.completedMissions
      : [...s.completedMissions, id];
    const res = applyXpGain(s.level, s.xp, xpReward);
    set({
      completedMissions: completed,
      claimedTxKeys: [...s.claimedTxKeys.slice(-299), txKey],
      money: s.money + reward,
      walletLedger: [
        {
          id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          amount: Math.round(reward),
          kind: 'credit' as const,
          reason: `Mission Reward`,
          at: Date.now(),
        },
        ...s.walletLedger,
      ].slice(0, 40),
      xp: res.xp,
      level: res.level,
      ...(res.leveledUp
        ? { levelUpEvent: { level: res.level, title: getLevelTitle(res.level) } }
        : {}),
    });
    if (res.leveledUp) {
      window.setTimeout(() => {
        if (get().levelUpEvent?.level === res.level) set({ levelUpEvent: null });
      }, 4200);
    }
  },
  pushNotification: (text, tone = 'info') => {
    const id = notifSeq++;
    set((s) => ({
      notifications: [...s.notifications.slice(-2), { id, text, tone }],
    }));
    window.setTimeout(() => {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== id),
      }));
    }, 3400);
  },
  dismissNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
  updateSettings: (partial) => set((s) => ({ settings: { ...s.settings, ...partial } })),
  setSpawnPos: (spawnPos) => set({ spawnPos }),

  loadFromStorage: () => {
    const s = get();
    const profile = s.profiles.find((p) => p.id === s.activeProfileId) || s.profiles[0];
    return s.selectProfile(profile.id);
  },

  saveToStorage: (pos) => {
    const s = get();
    const payload: SavedGameData = {
      version: 3,
      profileId: s.activeProfileId,
      playerName: s.playerName,
      houseName: s.houseName,
      societyName: s.societyName,
      playerPos: pos,
      money: s.money,
      health: s.health,
      level: s.level,
      xp: s.xp,
      completedMissions: s.completedMissions,
      activeMissionId: s.activeMissionId,
      activeMissionStep: s.activeMissionStep,
      currentVehicleType: s.currentVehicleType,
      ownedVehicles: s.ownedVehicles,
      ownedHorns: s.ownedHorns,
      vehicleConditions: s.vehicleConditions,
      customization: s.customization,
      ownedClothes: s.ownedClothes,
      ownedAccessories: s.ownedAccessories,
      savedOutfits: s.savedOutfits,
      house: s.house,
      completedJobs: s.completedJobs,
      claimedTxKeys: s.claimedTxKeys,
      visitedLandmarks: s.visitedLandmarks,
      inventory: s.inventory,
      album: s.album.slice(-20),
      shoppingBag: s.shoppingBag,
      achievements: s.achievements,
      showroomBusiness: s.showroomBusiness,
      walletLedger: s.walletLedger.slice(0, 40),
      phoneMessages: s.phoneMessages.slice(0, 30),
      youtubeChannel: s.youtubeChannel,
      instagramProfile: s.instagramProfile,
      timeOfDay: s.timeOfDay,
      weather: s.weather,
      cameraMode: s.cameraMode,
      settings: s.settings,
    };
    try {
      localStorage.setItem(saveKeyFor(s.activeProfileId), JSON.stringify(payload));
      set({ hasSave: true });
    } catch {
      // Storage quota fallback: drop oldest album thumbnails and retry once
      try {
        const trimmed = { ...payload, album: (payload.album || []).slice(-6) };
        localStorage.setItem(saveKeyFor(s.activeProfileId), JSON.stringify(trimmed));
        set({ hasSave: true, album: trimmed.album });
      } catch {
        // ignore
      }
    }
  },

  resetAllProgress: () => {
    const s = get();
    const profile = s.profiles.find((p) => p.id === s.activeProfileId) || DEFAULT_PROFILES[0];
    try {
      localStorage.removeItem(saveKeyFor(profile.id));
    } catch {
      // ignore
    }
    set({
      hasSave: false,
      playerName: profile.name,
      houseName: profile.houseName,
      societyName: profile.societyName,
      money: STARTING_MONEY,
      health: 100,
      level: 1,
      xp: 0,
      wantedLevel: 0,
      timeOfDay: 9.5,
      weather: 'clear',
      cameraMode: 0,
      inVehicle: false,
      currentVehicleType: 'hatchback',
      ownedVehicles: [...STARTER_OWNED_VEHICLES],
      ownedHorns: [...STARTER_HORNS],
      vehicleConditions: {},
      customization: presetToCustomization(profile.characterPreset),
      ownedClothes: [...STARTER_CLOTHES],
      ownedAccessories: [...STARTER_ACCESSORIES],
      savedOutfits: [],
      house: { ...DEFAULT_HOUSE },
      completedJobs: {},
      activeJob: null,
      gpsRoute: null,
      claimedTxKeys: [],
      visitedLandmarks: [],
      completedMissions: [],
      activeMissionId: 'm1_neighborhood',
      activeMissionStep: 0,
      activeMissionTitle: 'Explore Your Neighbourhood',
      activeMissionObjective: 'Walk or drive around Redma Chowk',
      inventory: {},
      album: [],
      shoppingBag: { carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null },
      achievements: [],
      showroomBusiness: { ...DEFAULT_SHOWROOM_BUSINESS },
      walletLedger: [],
      phoneMessages: createSeedMessages(),
      youtubeChannel: createDefaultYouTube(profile.name),
      instagramProfile: createDefaultInstagram(profile.name),
      droneActive: false,
      phoneCameraActive: false,
      activeTaxi: null,
      doorsOpen: false,
      cabinLightOn: false,
      spawnPos: { x: 4, y: 0, z: 16, yaw: Math.PI },
    });
  },

  setDistrict: (district) => set((s) => (s.district === district ? s : { district })),
  setActiveStoreId: (activeStoreId) => set({ activeStoreId }),
  addMediaItem: (item) =>
    set((s) => ({
      album: [item, ...s.album].slice(0, 20),
    })),
  deleteMediaItem: (id) =>
    set((s) => ({ album: s.album.filter((m) => m.id !== id) })),
  toggleFavoriteMedia: (id) =>
    set((s) => ({
      album: s.album.map((m) => (m.id === id ? { ...m, favorite: !m.favorite } : m)),
    })),
  setShoppingBag: (shoppingBag) => set({ shoppingBag }),
  unlockAchievement: (id, title) =>
    set((s) => {
      if (s.achievements.includes(id)) return s;
      window.setTimeout(() => {
        if (title) get().pushNotification(`Achievement: ${title}`, 'success');
      }, 60);
      return { achievements: [...s.achievements, id] };
    }),
  setDroneState: (partial) => set((s) => ({ ...s, ...partial })),
  setPhoneCameraState: (partial) => set((s) => ({ ...s, ...partial })),
  setActiveTaxi: (activeTaxi) => set({ activeTaxi }),
  setDoorsOpen: (doorsOpen) => set({ doorsOpen }),
  setCabinLightOn: (cabinLightOn) => set({ cabinLightOn }),
  droneOverviewActive: false,
  setDroneOverviewActive: (droneOverviewActive) => set({ droneOverviewActive }),
  rearViewActive: false,
  setRearViewActive: (rearViewActive) => set({ rearViewActive }),
  engineRunning: true,
  setEngineRunning: (engineRunning) => set({ engineRunning }),
  wipersActive: false,
  setWipersActive: (wipersActive) => set({ wipersActive }),
  vehicleRpm: 800,
  vehicleRpm01: 0,
  vehicleAbsActive: false,
  vehicleSlopeDeg: 0,
  setVehicleMechanicsHud: (vehicleRpm, vehicleRpm01, vehicleAbsActive, vehicleSlopeDeg) =>
    set({ vehicleRpm, vehicleRpm01, vehicleAbsActive, vehicleSlopeDeg }),
  carConsoleOpen: false,
  setCarConsoleOpen: (carConsoleOpen) => set({ carConsoleOpen }),
  consoleLogs: [],
  addConsoleLog: (msg) =>
    set((s) => ({
      consoleLogs: [`[${new Date().toLocaleTimeString()}] ${msg}`, ...s.consoleLogs].slice(0, 12),
    })),
  resetUiVisibility: () =>
    set((s) => ({
      settings: {
        ...s.settings,
        controlsVisible: true,
        uiVisibility: { ...DEFAULT_UI_VISIBILITY },
      },
    })),
  updateUiVisibility: (partial) =>
    set((s) => ({
      settings: {
        ...s.settings,
        ...(partial.controls !== undefined ? { controlsVisible: partial.controls } : {}),
        uiVisibility: { ...s.settings.uiVisibility, ...partial },
      },
    })),
  updateDrivingSettings: (partial) =>
    set((s) => ({
      settings: {
        ...s.settings,
        ...(partial.steeringSensitivity !== undefined ? { sensitivity: partial.steeringSensitivity } : {}),
        driving: { ...s.settings.driving, ...partial },
      },
    })),
  raceState: {
    active: false,
    lap: 1,
    totalLaps: 3,
    position: 1,
    totalRacers: 4,
    elapsedSec: 0,
    checkpoint: 0,
    totalCheckpoints: 6,
    nextCpDist: 0,
  },
  setRaceState: (partial) =>
    set((s) => ({
      raceState: { ...s.raceState, ...partial },
    })),
  storyProgress: (() => {
    try {
      const raw = localStorage.getItem('jharkhand_life_story_v1');
      if (raw) {
        const p = JSON.parse(raw);
        return {
          introSeen: Boolean(p.introSeen),
          completedEpisodes: Array.isArray(p.completedEpisodes) ? p.completedEpisodes : [],
          activeEpisodeId: typeof p.activeEpisodeId === 'string' ? p.activeEpisodeId : null,
          choiceBranch: p.choiceBranch === 'syndicate' || p.choiceBranch === 'law' ? p.choiceBranch : null,
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      introSeen: false,
      completedEpisodes: [],
      activeEpisodeId: null,
      choiceBranch: null,
    };
  })(),
  markIntroSeen: () =>
    set((s) => {
      const next = { ...s.storyProgress, introSeen: true };
      try {
        localStorage.setItem('jharkhand_life_story_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { storyProgress: next };
    }),
  setActiveStoryEpisode: (id) =>
    set((s) => {
      const next = { ...s.storyProgress, activeEpisodeId: id };
      try {
        localStorage.setItem('jharkhand_life_story_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { storyProgress: next };
    }),
  completeStoryEpisode: (id) =>
    set((s) => {
      const completedEpisodes = s.storyProgress.completedEpisodes.includes(id)
        ? s.storyProgress.completedEpisodes
        : [...s.storyProgress.completedEpisodes, id];
      const next = {
        ...s.storyProgress,
        completedEpisodes,
        activeEpisodeId: s.storyProgress.activeEpisodeId === id ? null : s.storyProgress.activeEpisodeId,
      };
      try {
        localStorage.setItem('jharkhand_life_story_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { storyProgress: next };
    }),
  setStoryChoiceBranch: (branch) =>
    set((s) => {
      const next = { ...s.storyProgress, choiceBranch: branch };
      try {
        localStorage.setItem('jharkhand_life_story_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { storyProgress: next };
    }),
  resetStoryProgress: () =>
    set(() => {
      const next = { introSeen: false, completedEpisodes: [], activeEpisodeId: null, choiceBranch: null };
      try {
        localStorage.setItem('jharkhand_life_story_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { storyProgress: next };
    }),
  cutscene: null,
  setCutscene: (cutscene) => set({ cutscene }),
}));
