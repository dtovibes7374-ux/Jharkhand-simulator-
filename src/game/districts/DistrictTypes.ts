export type DistrictStatus = 'complete' | 'in_progress' | 'foundation' | 'stub';

export type GeoDataSource = 'osm_reference' | 'procedural';

export interface GeoAttribution {
  /** Primary geographic reference source (never falsely claims procedural buildings are exact real houses). */
  referenceSource: GeoDataSource;
  /** Approximate real-world center coordinate for attribution/reference only. */
  refLat: number;
  refLng: number;
  attributionNote: string;
}

export type HouseStyle =
  | 'khaprail_mud'
  | 'brick_tin'
  | 'concrete_single'
  | 'two_storey_terrace'
  | 'courtyard_haveli'
  | 'colony_duplex'
  | 'colony_apartment'
  | 'highrise_tower'
  | 'market_shop';

export type RoofStyle = 'khaprail_sloped' | 'tin_sloped' | 'flat_parapet' | 'terraced_dual';

export interface HousePlotDef {
  id: string;
  houseNumber: string;
  name: string;
  hindiName: string;
  settlementId: string;
  style: HouseStyle;
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  floors: number;
  wallColor: number;
  accentColor: number;
  roofColor: number;
  roofStyle: RoofStyle;
  hasBalcony: boolean;
  hasCompoundWall: boolean;
  hasGate: boolean;
  hasWaterTank: boolean;
  hasParking: boolean;
  enterable?: boolean;
  roadNodeId: string;
  shopCategory?: string;
  source: 'procedural';
}

export interface SettlementDef {
  id: string;
  name: string;
  hindiName: string;
  kind: 'village' | 'colony' | 'market' | 'town';
  cx: number;
  cz: number;
  radius: number;
  source: 'procedural';
  note: string;
}

export interface RoadSegmentDef {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  surface: 'highway' | 'paved_town' | 'colony_lane' | 'village_dirt' | 'village_paved';
  width: number;
  hasCurbs?: boolean;
  hasPowerLines?: boolean;
  hasStreetLamps?: boolean;
  hasDivider?: boolean;
}

export interface FacilityDef {
  id: string;
  name: string;
  hindiName: string;
  kind:
    | 'school'
    | 'temple'
    | 'mosque'
    | 'pond'
    | 'park'
    | 'well'
    | 'arch_gate'
    | 'guard_booth'
    | 'paddy_field'
    | 'tea_stall'
    | 'bus_stop'
    | 'flyover'
    | 'hospital'
    | 'college'
    | 'police_station'
    | 'airport'
    | 'ground_park'
    | 'chowk_plaza'
    | 'high_mast_light'
    | 'clock_tower'
    | 'collectorate'
    | 'cultural_hall'
    | 'railway_station'
    | 'bus_stand'
    | 'kauleshwari_gate'
    | 'fort_ruins'
    | 'stadium'
    | 'waterfall_cove'
    | 'dam_reservoir'
    | 'block_hq';
  x: number;
  z: number;
  w: number;
  d: number;
  rotY?: number;
  roadNodeId?: string;
}

export interface DistrictBlockDef {
  id: string;
  name: string;
  hindiName: string;
  hqX: number;
  hqZ: number;
  roadNodeId: string;
  status: 'complete' | 'hq_connected';
  note: string;
}

export interface DistrictChecklistItem {
  id: string;
  label: string;
  done: boolean;
  detail?: string;
}

export interface DistrictBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface DistrictMapConfig {
  id: string;
  name: string;
  hindiName: string;
  division: 'Palamu' | 'North Chotanagpur' | 'South Chotanagpur' | 'Santhal Pargana' | 'Kolhan';
  headquarters: string;
  status: DistrictStatus;
  priorityTier: 1 | 2;
  bounds: DistrictBounds;
  spawn: { x: number; z: number; yaw: number };
  attribution: GeoAttribution;
  blocks?: DistrictBlockDef[];
  settlements: SettlementDef[];
  houses: HousePlotDef[];
  roads: RoadSegmentDef[];
  facilities: FacilityDef[];
  existingLandmarkIds: string[];
  checklist: DistrictChecklistItem[];
}
