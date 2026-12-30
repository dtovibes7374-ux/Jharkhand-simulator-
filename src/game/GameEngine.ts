import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_MODE_LABELS,
  gameActions,
  liveInput,
  liveTelemetry,
  useGameStore,
  type CharacterCustomization,
  type HornType,
  type JobKind,
  type MinimapEntity,
  type VehicleCustomConfig,
  type VehicleType,
  type WeatherMode,
} from './GameState';
import { AudioManager } from './audio/AudioManager';
import { PhysicsWorld } from './PhysicsWorld';
import { createProceduralTextures, type ProceduralTexturePack } from './textures';
import { buildDaltonganjCity, type CityBuildResult } from './city/CityBuilder';
import {
  AUTO_SERVICE_ZONE,
  CAR_WASH_ZONE,
  getDistrictAt,
  getLocationNameAt,
  ITKHORI_TEMPLE_ZONE,
  KOLHUA_HILL_ZONE,
  NETARHAT_TEMPLE_ZONE,
  NETARHAT_VIEWPOINT_ZONE,
  PERSONAL_HOUSE_ZONE,
  PETROL_PUMP_ZONE,
  SHOP_LOCATIONS,
  SHOWROOM_ZONE,
  TAMASIN_WATERFALL_ZONE,
  WATERFALL_ZONES,
} from './city/CityData';
import { buildChatraDistrict, type ChatraBuildResult } from './city/ChatraBuilder';
import { buildPalamuNetarhatWorld, type PalamuNetarhatResult } from './city/PalamuNetarhatBuilder';
import { buildJharkhandWorld, type JharkhandWorldResult } from './world/JharkhandWorldBuilder';
import { getStoreById, STORE_CATALOG } from './city/StoreCatalog';
import { computeRouteMetrics, findRoadPath } from './city/RoadGraph';
import { animateHuman, createArticulatedHuman, type ArticulatedHuman } from './player/PlayerMesh';
import { CameraController } from './camera/CameraController';
import { VEHICLE_CATALOG } from './vehicles/VehicleCatalog';
import { buildVehicleModel, type VehicleRig } from './vehicles/VehicleModels';
import { NPC_DIALOGUES, SHOP_CONFIGS } from './npc/Dialogues';
import { getMissionById, MISSIONS } from './missions/MissionManager';
import { getJobById } from './jobs/JobCatalog';
import type { MediaItem } from './GameState';

interface VehicleEntity {
  id: string;
  type: VehicleType;
  rig: VehicleRig;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  fuel: number;
  maxFuel: number;
  cleanliness: number;
  engineHealth: number;
  tyreHealth: number;
  oilHealth: number;
  bodyHealth: number;
  wheelSpin: number;
  lastGear: string;
  headlightsOn: boolean;
  indicator: -1 | 0 | 1;
  hornType: HornType;
  isPolice?: boolean;
}

interface TrafficEntity {
  id: string;
  rig: VehicleRig;
  axis: 'ns' | 'ew';
  lanePos: number;
  pos: number;
  dir: 1 | -1;
  speed: number;
  maxSpeed: number;
  isPolice?: boolean;
}

interface NpcEntity {
  id: string;
  human: ArticulatedHuman;
  x: number;
  z: number;
  yaw: number;
  patrolA: { x: number; z: number };
  patrolB: { x: number; z: number };
  toB: boolean;
  speed: number;
  phase: number;
  dialogueIndex: number;
  cooldown: number;
  isShopkeeper?: boolean;
  shopId?: string;
}

const _focusVec = new THREE.Vector3();
const _daySky = new THREE.Color(0x7eaed6);
const _sunsetSky = new THREE.Color(0xcf8964);
const _cloudySky = new THREE.Color(0x7a8fa3);
const _rainSky = new THREE.Color(0x4b5b6b);
const _nightSky = new THREE.Color(0x0f172a);
const _daySun = new THREE.Color(0xfff2d8);
const _sunsetSun = new THREE.Color(0xffb36b);
const _cloudySun = new THREE.Color(0xdbe4ee);
const _nightSun = new THREE.Color(0x8fa8d4);
const _dayHemi = new THREE.Color(0xbde0fe);
const _cloudyHemi = new THREE.Color(0x94a3b8);
const _nightHemi = new THREE.Color(0x283655);
const _workSky = new THREE.Color();
const _workSun = new THREE.Color();
const _workHemi = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;
  private isSoftwareGl: boolean;

  private audio = new AudioManager();
  private physics = new PhysicsWorld();
  private textures: ProceduralTexturePack;
  private city: CityBuildResult;
  private chatra: ChatraBuildResult;
  private palamuWorld: PalamuNetarhatResult;
  private jharkhandWorld: JharkhandWorldResult;
  private chunkViewDist = 1400;
  private cameraCtrl = new CameraController();

  private player: ArticulatedHuman;
  private playerX = 4;
  private playerY = 0;
  private playerVY = 0;
  private playerZ = 16;
  private playerYaw = Math.PI;
  private walkPhase = 0;
  private grounded = true;

  private vehicles: VehicleEntity[] = [];
  private activeVehicle: VehicleEntity | null = null;
  private traffic: TrafficEntity[] = [];
  private npcs: NpcEntity[] = [];

  private rainPoints: THREE.Points;
  private rainPositions: Float32Array;
  private rainGeo: THREE.BufferGeometry;
  private rainMat: THREE.PointsMaterial;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private elapsed = 0;
  private tlTimer = 0;
  private tlPhaseNS = true;
  private hudSyncTimer = 0;
  private timeSyncTimer = 0;
  private simTimeOfDay = 9.5;
  private autosaveTimer = 0;
  private menuOrbitAngle = 0.6;
  private wantedDecayTimer = 0;
  private washTimer = 0;
  private gpsRecalcTimer = 0;
  private lastKnownLevel = 1;
  private keys = new Set<string>();
  private resizeObserver: ResizeObserver;
  private lastSaveNotif = 0;
  private totalRainCount = 1100;
  // Mega Update 4.0 state
  private droneX = 4;
  private droneY = 16;
  private droneZ = 16;
  private droneYaw = 0;
  private droneBattery = 100;
  private taxiRig: VehicleRig | null = null;
  private taxiX = 0;
  private taxiZ = 0;
  private taxiYaw = 0;
  private taxiTimer = 0;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private baseFov = 60;
  private previewTimer = 0;
  private doorsOpen = false;
  private cabinLightOn = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();

    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    const isMobileScreen =
      window.matchMedia('(pointer: coarse)').matches || Math.min(window.innerWidth, window.innerHeight) < 768;
    const maxDefaultDpr = isMobileScreen ? 1.5 : 1.8;
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, maxDefaultDpr));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x88b4d8);
    this.fog = new THREE.FogExp2(0x9dc0da, 0.0028);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(60, w / h, 0.15, 2400);

    this.hemiLight = new THREE.HemisphereLight(0xbde0fe, 0x6b5c42, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(60, 85, 45);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const sd = 82;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    this.city = buildDaltonganjCity(this.textures, this.physics, maxAniso);
    this.scene.add(this.city.group);
    this.chatra = buildChatraDistrict(this.textures, this.physics, maxAniso);
    this.scene.add(this.chatra.group);
    this.palamuWorld = buildPalamuNetarhatWorld(this.textures, this.physics, maxAniso);
    this.scene.add(this.palamuWorld.group);
    this.jharkhandWorld = buildJharkhandWorld(this.textures, this.physics, maxAniso);
    this.scene.add(this.jharkhandWorld.group);

    const store = useGameStore.getState();
    this.lastKnownLevel = store.level;
    this.player = createArticulatedHuman({
      skinColor: 0x9b6b49,
      shirtColor: 0x1e4e79,
      pantsColor: 0x262c34,
      hairColor: 0x141210,
      shoeColor: 0x1c1917,
      scale: 1.0,
      shadowTexture: this.textures.contactShadow,
      custom: store.customization,
    });
    if (store.shoppingBag.carrying && !store.shoppingBag.storedInVehicleId) {
      this.player.setShoppingBag(true, store.shoppingBag.color);
    }
    this.playerX = store.spawnPos.x;
    this.playerZ = store.spawnPos.z;
    this.playerY = this.physics.groundHeightAt(this.playerX, this.playerZ);
    this.playerYaw = store.spawnPos.yaw;
    this.simTimeOfDay = store.timeOfDay;
    this.cameraCtrl.resetYaw(this.playerYaw);
    this.player.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.player.group);

    // Refresh Personal House nameplate & upgrades immediately
    this.city.updateHouseSign(store.houseName, store.societyName);
    this.syncHouseUpgrades();

    this.spawnInitialVehicles();
    this.spawnTraffic();
    this.spawnNPCs();

    // Rain particle system
    const rainCount = 1100;
    this.rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 90;
      this.rainPositions[i * 3 + 1] = Math.random() * 28;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.22,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(this.rainGeo, this.rainMat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.scene.add(this.rainPoints);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindActions();
    this.bindEvents();
    this.applySettings();
    this.syncMissionText();

    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.container);

    this.clock.start();
    this.tick();
  }

  private getEngineKind(type: VehicleType): 'car' | 'bike' | 'truck' {
    if (type === 'commuter_bike' || type === 'sport_bike') return 'bike';
    if (VEHICLE_CATALOG[type].isTruck) return 'truck';
    return 'car';
  }

  private rebuildPlayerMesh(cfg: CharacterCustomization) {
    this.scene.remove(this.player.group);
    this.player.dispose();
    this.player = createArticulatedHuman({
      skinColor: cfg.skinTone,
      shirtColor: cfg.topColor,
      pantsColor: cfg.bottomColor,
      hairColor: cfg.hairColor,
      shoeColor: cfg.shoeColor,
      scale: 1.0,
      shadowTexture: this.textures.contactShadow,
      custom: cfg,
    });
    this.player.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.player.group.rotation.y = this.playerYaw;
    const bag = useGameStore.getState().shoppingBag;
    if (bag.carrying && !bag.storedInVehicleId) {
      this.player.setShoppingBag(true, bag.color);
    }
    this.player.group.visible = !this.activeVehicle && useGameStore.getState().cameraMode !== 2;
    this.scene.add(this.player.group);
  }

  private syncHouseUpgrades() {
    const upgrades = useGameStore.getState().house.upgrades;
    for (const [id, obj] of Object.entries(this.city.houseUpgradeMeshes)) {
      obj.visible = upgrades.includes(id);
    }
  }

  private spawnInitialVehicles() {
    const store = useGameStore.getState();
    const placements: { id: string; type: VehicleType; x: number; z: number; yaw: number; police?: boolean }[] = [
      { id: 'v_hatch', type: 'hatchback', x: 8, z: 12, yaw: Math.PI },
      { id: 'v_bike', type: 'commuter_bike', x: -8, z: 14, yaw: 0 },
      { id: 'v_sport', type: 'sport_bike', x: 32, z: -12, yaw: -Math.PI / 2 },
      { id: 'v_auto', type: 'auto', x: -16, z: 8, yaw: Math.PI / 2 },
      { id: 'v_sedan', type: 'sedan', x: -10, z: -56, yaw: Math.PI / 2 },
      { id: 'v_suv', type: 'suv', x: 18, z: 80, yaw: Math.PI, police: true },
      { id: 'v_bus', type: 'bus', x: 96, z: 78, yaw: Math.PI / 2 },
      { id: 'v_truck', type: 'truck', x: 132, z: 8, yaw: Math.PI },
      // Extra Showcase Vehicles at DTO Vibes plots
      { id: 'v_deco_truck', type: 'truck_decorated', x: 152, z: -12, yaw: Math.PI },
      { id: 'v_jeep', type: 'classic_jeep', x: PERSONAL_HOUSE_ZONE.x + 8, z: PERSONAL_HOUSE_ZONE.z - 4, yaw: Math.PI },
      { id: 'v_ambassador', type: 'retro_ambassador', x: SHOWROOM_ZONE.x - 16, z: SHOWROOM_ZONE.z + 18, yaw: -Math.PI / 2 },
    ];

    for (const p of placements) {
      const meta = VEHICLE_CATALOG[p.type];
      const cond = store.vehicleConditions[p.type];
      const color = p.police ? 0x1e3a5f : cond?.custom?.color ?? cond?.color ?? meta.color;
      const rig = buildVehicleModel(p.type, color, this.textures.contactShadow);
      if (cond?.custom) rig.applyCustom(cond.custom);
      rig.setDirtLevel(cond?.cleanliness ?? 96);
      rig.group.position.set(p.x, 0, p.z);
      rig.group.rotation.y = p.yaw;
      this.scene.add(rig.group);
      this.vehicles.push({
        id: p.id,
        type: p.type,
        rig,
        x: p.x,
        z: p.z,
        yaw: p.yaw,
        speed: 0,
        steerAngle: 0,
        fuel: cond?.fuel ?? meta.fuelCapacity,
        maxFuel: meta.fuelCapacity,
        cleanliness: cond?.cleanliness ?? 96,
        engineHealth: cond?.engineHealth ?? 100,
        tyreHealth: cond?.tyreHealth ?? 100,
        oilHealth: cond?.oilHealth ?? 100,
        bodyHealth: cond?.bodyHealth ?? 100,
        wheelSpin: 0,
        lastGear: 'N',
        headlightsOn: false,
        indicator: 0,
        hornType: cond?.custom?.hornType ?? meta.defaultHorn,
        isPolice: p.police,
      });
    }
  }

  private spawnTraffic() {
    const specs: { id: string; type: VehicleType; axis: 'ns' | 'ew'; lanePos: number; pos: number; dir: 1 | -1; color: number; speed: number; police?: boolean }[] = [
      { id: 'tr_1', type: 'hatchback', axis: 'ns', lanePos: 3.4, pos: -45, dir: 1, color: 0xb91c1c, speed: 9.5 },
      { id: 'tr_2', type: 'auto', axis: 'ns', lanePos: -3.4, pos: 52, dir: -1, color: 0x15803d, speed: 7.5 },
      { id: 'tr_3', type: 'sedan', axis: 'ew', lanePos: 3.4, pos: 48, dir: -1, color: 0x475569, speed: 10 },
      { id: 'tr_4', type: 'commuter_bike', axis: 'ew', lanePos: -3.4, pos: -55, dir: 1, color: 0x0f172a, speed: 9 },
      { id: 'tr_5', type: 'suv', axis: 'ns', lanePos: 73.4, pos: -32, dir: 1, color: 0x1e3a5f, speed: 10.5, police: true },
      { id: 'tr_6', type: 'bus', axis: 'ew', lanePos: 73.4, pos: -18, dir: 1, color: 0x0284c7, speed: 8 },
      { id: 'tr_7', type: 'hatchback', axis: 'ns', lanePos: -66.6, pos: 28, dir: -1, color: 0xd97706, speed: 9 },
      { id: 'tr_8', type: 'truck_10wheeler', axis: 'ns', lanePos: 169.4, pos: 20, dir: -1, color: 0xea580c, speed: 7.5 },
    ];

    for (const s of specs) {
      const rig = buildVehicleModel(s.type, s.color, this.textures.contactShadow);
      if (s.axis === 'ns') {
        rig.group.position.set(s.lanePos, 0, s.pos);
        rig.group.rotation.y = s.dir === 1 ? 0 : Math.PI;
      } else {
        rig.group.position.set(s.pos, 0, s.lanePos);
        rig.group.rotation.y = s.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
      this.scene.add(rig.group);
      this.traffic.push({
        id: s.id,
        rig,
        axis: s.axis,
        lanePos: s.lanePos,
        pos: s.pos,
        dir: s.dir,
        speed: s.speed,
        maxSpeed: s.speed,
        isPolice: s.police,
      });
    }
  }

  private spawnNPCs() {
    const npcSpecs: {
      x: number;
      z: number;
      ax: number;
      az: number;
      bx: number;
      bz: number;
      shirt: number;
      pants: number;
      isFemale?: boolean;
      hasCap?: boolean;
      capColor?: number;
      hasBackpack?: boolean;
      dialogueIndex: number;
    }[] = [
      { x: 9, z: 16, ax: 9, az: 11, bx: 9, bz: 46, shirt: 0xd97706, pants: 0x262c34, dialogueIndex: 0 },
      { x: -9, z: -12, ax: -9, az: -12, bx: -9, bz: -54, shirt: 0xbe185d, pants: 0x9f1239, isFemale: true, dialogueIndex: 1 },
      { x: -24, z: -11, ax: -18, az: -11, bx: -54, bz: -11, shirt: 0x15803d, pants: 0x3f3f46, dialogueIndex: 2 },
      { x: 11, z: -22, ax: 11, az: -14, bx: 11, bz: -58, shirt: 0x1d4ed8, pants: 0x1f2937, hasBackpack: true, dialogueIndex: 3 },
      { x: 60, z: 9, ax: 24, az: 9, bx: 60, bz: 9, shirt: 0x4d7c0f, pants: 0x27272a, dialogueIndex: 4 },
      { x: -62, z: -9, ax: -20, az: -9, bx: -62, bz: -9, shirt: 0x0f766e, pants: 0x1e293b, isFemale: true, hasBackpack: true, dialogueIndex: 5 },
      { x: -80, z: 22, ax: -80, az: 16, bx: -80, bz: 52, shirt: 0x334155, pants: 0x1e293b, hasCap: true, capColor: 0x1e3a5f, dialogueIndex: 6 },
      { x: 61, z: -20, ax: 61, az: -14, bx: 61, bz: -56, shirt: 0x927c54, pants: 0x7a6544, hasCap: true, capColor: 0x7a6544, dialogueIndex: 7 },
      { x: 14, z: 62, ax: 14, az: 62, bx: 54, bz: 62, shirt: 0x7c2d12, pants: 0x1e293b, dialogueIndex: 8 },
      { x: -12, z: 32, ax: -12, az: 14, bx: -12, bz: 58, shirt: 0x6d28d9, pants: 0x4c1d95, isFemale: true, dialogueIndex: 9 },
      // DTO Vibes Motors Showroom Sales Executives
      { x: SHOWROOM_ZONE.x - 4, z: SHOWROOM_ZONE.z + 2, ax: SHOWROOM_ZONE.x - 5, az: SHOWROOM_ZONE.z - 4, bx: SHOWROOM_ZONE.x - 5, bz: SHOWROOM_ZONE.z + 5, shirt: 0x0f172a, pants: 0x1e293b, dialogueIndex: 4 },
      // Chatra Town, Itkhori Temple, Kolhua Hill, & Waterfall Visitors
      { x: 492, z: 12, ax: 486, az: 12, bx: 514, bz: 12, shirt: 0x0369a1, pants: 0x1e293b, dialogueIndex: 0 },
      { x: ITKHORI_TEMPLE_ZONE.x, z: ITKHORI_TEMPLE_ZONE.z + 16, ax: ITKHORI_TEMPLE_ZONE.x - 6, az: ITKHORI_TEMPLE_ZONE.z + 16, bx: ITKHORI_TEMPLE_ZONE.x + 6, bz: ITKHORI_TEMPLE_ZONE.z + 16, shirt: 0xd97706, pants: 0x7c2d12, dialogueIndex: 2 },
      { x: KOLHUA_HILL_ZONE.x + 4, z: KOLHUA_HILL_ZONE.z + 14, ax: KOLHUA_HILL_ZONE.x - 5, az: KOLHUA_HILL_ZONE.z + 14, bx: KOLHUA_HILL_ZONE.x + 6, bz: KOLHUA_HILL_ZONE.z + 14, shirt: 0xb91c1c, pants: 0xf1f5f9, dialogueIndex: 6 },
      { x: TAMASIN_WATERFALL_ZONE.x - 2, z: TAMASIN_WATERFALL_ZONE.z + 18, ax: TAMASIN_WATERFALL_ZONE.x - 5, az: TAMASIN_WATERFALL_ZONE.z + 18, bx: TAMASIN_WATERFALL_ZONE.x + 5, bz: TAMASIN_WATERFALL_ZONE.z + 18, shirt: 0x0f766e, pants: 0x1e293b, hasBackpack: true, dialogueIndex: 9 },
    ];

    npcSpecs.forEach((s, idx) => {
      const human = createArticulatedHuman({
        skinColor: idx % 2 === 0 ? 0x9a6a48 : 0xab7a56,
        shirtColor: s.shirt,
        pantsColor: s.pants,
        hairColor: 0x141210,
        isFemale: s.isFemale,
        hasCap: s.hasCap,
        capColor: s.capColor,
        hasBackpack: s.hasBackpack,
        scale: s.isFemale ? 0.94 : 1.0,
        shadowTexture: this.textures.contactShadow,
      });
      human.group.position.set(s.x, 0, s.z);
      this.scene.add(human.group);
      this.npcs.push({
        id: `npc_${idx}`,
        human,
        x: s.x,
        z: s.z,
        yaw: 0,
        patrolA: { x: s.ax, z: s.az },
        patrolB: { x: s.bx, z: s.bz },
        toB: true,
        speed: 1.55 + (idx % 3) * 0.25,
        phase: idx * 1.1,
        dialogueIndex: s.dialogueIndex,
        cooldown: 0,
      });
    });

    for (const shop of SHOP_LOCATIONS) {
      const human = createArticulatedHuman({
        skinColor: 0x986643,
        shirtColor: shop.shirtColor,
        pantsColor: 0x2c2824,
        hairColor: 0x171412,
        scale: 1.0,
        shadowTexture: this.textures.contactShadow,
      });
      human.group.position.set(shop.x, 0, shop.z);
      human.group.rotation.y = shop.faceYaw;
      this.scene.add(human.group);
      this.npcs.push({
        id: `shop_${shop.id}`,
        human,
        x: shop.x,
        z: shop.z,
        yaw: shop.faceYaw,
        patrolA: { x: shop.x, z: shop.z },
        patrolB: { x: shop.x, z: shop.z },
        toB: false,
        speed: 0,
        phase: 0,
        dialogueIndex: 0,
        cooldown: 0,
        isShopkeeper: true,
        shopId: shop.id,
      });
    }
  }

  private bindActions() {
    gameActions.unlockAudio = () => this.audio.unlock();
    gameActions.playClick = () => this.audio.playClick();
    gameActions.playCash = () => this.audio.playChime('cash');
    gameActions.playDoor = (isGate) => this.audio.playDoor(isGate);
    gameActions.speakHindi = (txt) => this.audio.speakHindi(txt);
    gameActions.refreshHouseSign = (houseName, societyName) => {
      this.city.updateHouseSign(houseName, societyName);
    };
    gameActions.applyCustomization = (cfg) => {
      this.rebuildPlayerMesh(cfg);
      this.audio.playChime('talk');
    };
    gameActions.applyVehicleCustom = (type, custom) => {
      for (const v of this.vehicles) {
        if (v.type === type) {
          v.rig.applyCustom(custom);
          if (custom.hornType) v.hornType = custom.hornType;
        }
      }
      this.audio.playChime('talk');
    };
    gameActions.previewHorn = (horn) => {
      this.audio.playHornByType(horn);
    };
    gameActions.restoreSave = (saved) => {
      if (this.activeVehicle) {
        this.activeVehicle = null;
        this.player.group.visible = true;
      }
      this.clearInputs();
      const safe = this.physics.resolveCircle(saved.playerPos.x, saved.playerPos.z, 0.5);
      this.playerX = safe.x;
      this.playerZ = safe.z;
      this.playerY = 0;
      this.playerVY = 0;
      this.grounded = true;
      this.playerYaw = saved.playerPos.yaw;
      this.simTimeOfDay = saved.timeOfDay;
      this.lastKnownLevel = saved.level;
      this.rebuildPlayerMesh(saved.customization);
      this.city.updateHouseSign(saved.houseName, saved.societyName);
      this.syncHouseUpgrades();
      for (const v of this.vehicles) {
        const cond = saved.vehicleConditions[v.type];
        if (cond?.custom) {
          v.rig.applyCustom(cond.custom);
          if (cond.custom.hornType) v.hornType = cond.custom.hornType;
        } else if (cond?.color) {
          v.rig.setPaintColor(cond.color);
        }
        if (cond) {
          v.cleanliness = cond.cleanliness ?? v.cleanliness;
          v.engineHealth = cond.engineHealth ?? v.engineHealth;
          v.tyreHealth = cond.tyreHealth ?? v.tyreHealth;
          v.oilHealth = cond.oilHealth ?? v.oilHealth;
          v.bodyHealth = cond.bodyHealth ?? v.bodyHealth;
          v.rig.setDirtLevel(v.cleanliness);
        }
      }
      this.cameraCtrl.resetYaw(this.playerYaw);
      this.applySettings();
      this.syncMissionText();
      useGameStore.getState().setLocationName(getLocationNameAt(this.playerX, this.playerZ));
      useGameStore.getState().setVehicleHud(false);
    };
    gameActions.cycleCamera = () => {
      this.audio.unlock();
      this.audio.playClick();
      const s = useGameStore.getState();
      s.cycleCameraMode();
      const next = useGameStore.getState().cameraMode;
      s.pushNotification(`Camera: ${CAMERA_MODE_LABELS[next]}`, 'info');
    };
    gameActions.toggleCockpit = () => {
      this.audio.unlock();
      this.audio.playClick();
      const s = useGameStore.getState();
      const next = s.cameraMode === 2 ? 0 : 2;
      s.setCameraMode(next);
      s.pushNotification(`Camera: ${CAMERA_MODE_LABELS[next]}`, 'info');
    };
    gameActions.toggleHeadlights = () => {
      if (!this.activeVehicle) return;
      this.activeVehicle.headlightsOn = !this.activeVehicle.headlightsOn;
      this.audio.playClick();
      useGameStore
        .getState()
        .pushNotification(`Headlights ${this.activeVehicle.headlightsOn ? 'ON' : 'OFF'}`, 'info');
    };
    gameActions.setIndicator = (dir) => {
      if (!this.activeVehicle) return;
      this.activeVehicle.indicator = this.activeVehicle.indicator === dir ? 0 : dir;
      this.audio.playClick();
    };
    gameActions.jump = () => {
      if (!this.activeVehicle && this.grounded) {
        liveInput.jumpQueued = true;
      }
    };
    gameActions.horn = () => {
      if (this.activeVehicle) {
        this.audio.playHornByType(this.activeVehicle.hornType);
      } else {
        this.audio.playClick();
      }
    };
    gameActions.enterExitVehicle = () => this.toggleVehicle();
    gameActions.interact = () => this.handleInteract();
    gameActions.refuelVehicle = () => this.refuelActiveVehicle();
    gameActions.spawnVehicle = (type, colorOverride) => this.spawnGarageVehicle(type, colorOverride, false);
    gameActions.testDriveVehicle = (type, colorOverride) => this.spawnGarageVehicle(type, colorOverride, true);
    gameActions.buyVehicle = (type, color) => {
      const store = useGameStore.getState();
      const meta = VEHICLE_CATALOG[type];
      if (!meta) return false;
      if (store.ownedVehicles.includes(type)) {
        store.pushNotification(`${meta.name} already owned!`, 'info');
        return false;
      }
      if (!store.spendMoney(meta.price, `Bought ${meta.name}`)) return false;
      store.unlockVehicle(type, color, meta.fuelCapacity);
      store.addXp(250);
      this.audio.playChime('mission');
      this.spawnGarageVehicle(type, color, false);
      return true;
    };
    gameActions.startMission = (id) => {
      const m = getMissionById(id);
      if (!m) return;
      const s = useGameStore.getState();
      s.setActiveMission(m.id, 0, m.title, m.steps[0].label);
      this.syncMissionText();
      this.setGpsDestination(m.title, m.steps[0].x, m.steps[0].z);
      s.pushNotification(`Mission Started: ${m.title}`, 'info');
      this.audio.playChime('talk');
    };
    gameActions.acceptJob = (jobId: JobKind) => this.acceptJob(jobId);
    gameActions.cancelJob = () => {
      useGameStore.getState().setActiveJob(null);
      this.city.jobBeacon.visible = false;
      this.clearGpsRoute();
      useGameStore.getState().pushNotification('Job cancelled', 'info');
    };
    gameActions.setGpsDestination = (name, x, z) => this.setGpsDestination(name, x, z);
    gameActions.clearGpsRoute = () => this.clearGpsRoute();
    gameActions.washVehicle = (serviceId, price) => {
      const store = useGameStore.getState();
      if (!store.spendMoney(price, `Car Wash (${serviceId})`)) return false;
      const target = this.activeVehicle || this.vehicles[0];
      if (target) {
        target.cleanliness = 100;
        target.rig.setDirtLevel(100);
        store.setVehicleCondition(target.type, { cleanliness: 100 });
      }
      this.washTimer = 3.2;
      store.setWashingActive(true);
      this.city.washSprayGroup.visible = true;
      store.addXp(100);
      this.audio.playChime('cash');
      store.pushNotification('Vehicle sparkling clean!', 'success');
      return true;
    };
    gameActions.serviceVehicle = (serviceId, price) => {
      const store = useGameStore.getState();
      if (!store.spendMoney(price, `Auto Service (${serviceId})`)) return false;
      const target = this.activeVehicle || this.vehicles[0];
      if (target) {
        if (serviceId === 'engine' || serviceId === 'maintenance') target.engineHealth = 100;
        if (serviceId === 'tyre' || serviceId === 'maintenance') target.tyreHealth = 100;
        if (serviceId === 'oil' || serviceId === 'maintenance') target.oilHealth = 100;
        if (serviceId === 'body' || serviceId === 'maintenance') target.bodyHealth = 100;
        if (serviceId === 'fuel' || serviceId === 'maintenance') target.fuel = target.maxFuel;
        store.setVehicleCondition(target.type, {
          engineHealth: target.engineHealth,
          tyreHealth: target.tyreHealth,
          oilHealth: target.oilHealth,
          bodyHealth: target.bodyHealth,
          fuel: target.fuel,
        });
      }
      store.addXp(100);
      this.audio.playChime('cash');
      store.pushNotification('Vehicle service complete!', 'success');
      return true;
    };
    gameActions.buyHouseUpgrade = (upgradeId, price, label) => {
      const store = useGameStore.getState();
      if (store.house.upgrades.includes(upgradeId)) return false;
      if (!store.spendMoney(price, label)) return false;
      store.unlockHouseUpgrade(upgradeId);
      this.syncHouseUpgrades();
      store.addXp(250);
      this.audio.playChime('mission');
      return true;
    };
    gameActions.sitAtHome = () => {
      useGameStore.getState().healPlayer(25);
      this.audio.playChime('talk');
      useGameStore.getState().pushNotification('Relaxed at home (+25 Health)', 'success');
    };
    gameActions.restAtHome = () => {
      useGameStore.getState().healPlayer(100);
      this.simTimeOfDay = (this.simTimeOfDay + 6) % 24;
      useGameStore.getState().setTimeOfDay(this.simTimeOfDay);
      this.audio.playChime('mission');
      useGameStore.getState().pushNotification('Rested well — Health 100%!', 'success');
    };
    gameActions.setWeatherNow = (w: WeatherMode) => {
      useGameStore.getState().setWeather(w);
      this.applyWeatherMaterials(w);
    };
    gameActions.setTimeNow = (hour: number) => {
      this.simTimeOfDay = ((hour % 24) + 24) % 24;
      useGameStore.getState().setTimeOfDay(this.simTimeOfDay);
    };
    gameActions.teleportPlayer = (x: number, z: number, yaw?: number) => {
      const safe = this.physics.resolveCircle(x, z, 1.0);
      this.clearInputs();
      if (yaw !== undefined) this.playerYaw = yaw;
      if (this.activeVehicle) {
        this.activeVehicle.x = safe.x;
        this.activeVehicle.z = safe.z;
        this.activeVehicle.speed = 0;
        if (yaw !== undefined) this.activeVehicle.yaw = yaw;
        this.activeVehicle.rig.group.position.set(safe.x, 0, safe.z);
        this.activeVehicle.rig.group.rotation.y = this.activeVehicle.yaw;
      } else {
        this.playerX = safe.x;
        this.playerZ = safe.z;
        this.playerY = 0;
        this.playerVY = 0;
        this.grounded = true;
        this.player.group.position.set(safe.x, 0, safe.z);
        this.player.group.rotation.y = this.playerYaw;
      }
      this.cameraCtrl.resetYaw(this.playerYaw);
      this.audio.playDoor(true);
      const loc = getLocationNameAt(safe.x, safe.z);
      useGameStore.getState().setLocationName(loc);
      useGameStore.getState().pushNotification(`Moved to ${loc}`, 'info');
    };
    gameActions.saveNow = () => {
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
      useGameStore.getState().setTimeOfDay(this.simTimeOfDay);
      useGameStore.getState().saveToStorage({ x: px, y: 0, z: pz, yaw: this.playerYaw });
      useGameStore.getState().pushNotification('Game Saved Locally', 'success');
      this.audio.playChime('talk');
    };
    gameActions.resetGame = () => {
      if (this.activeVehicle) {
        this.activeVehicle = null;
        this.player.group.visible = true;
      }
      this.clearInputs();
      this.clearGpsRoute();
      this.city.jobBeacon.visible = false;
      useGameStore.getState().resetAllProgress();
      const s = useGameStore.getState();
      this.playerX = 4;
      this.playerZ = 16;
      this.playerY = 0;
      this.playerVY = 0;
      this.grounded = true;
      this.playerYaw = Math.PI;
      this.simTimeOfDay = 9.5;
      this.lastKnownLevel = 1;
      this.rebuildPlayerMesh(s.customization);
      this.city.updateHouseSign(s.houseName, s.societyName);
      this.syncHouseUpgrades();
      this.cameraCtrl.resetYaw(this.playerYaw);
      this.syncMissionText();
      this.applyWeatherMaterials('clear');
      s.pushNotification('New Game Ready', 'info');
    };
    gameActions.applySettings = () => this.applySettings();

    // Mega Update 4.0 bindings
    gameActions.playShutter = () => this.audio.playShutter();
    gameActions.playBagRustle = () => this.audio.playBagRustle();
    gameActions.playTempleBell = () => this.audio.playTempleBell();
    gameActions.playTaxiPing = () => this.audio.playTaxiPing();

    gameActions.openStore = (storeId: string) => {
      const st = getStoreById(storeId);
      if (!st) return;
      this.clearInputs();
      if (st.openOverlayInstead) {
        useGameStore.getState().setOverlay(st.openOverlayInstead);
        return;
      }
      useGameStore.getState().setActiveStoreId(storeId);
      useGameStore.getState().setOverlay('store');
      this.audio.playDoor(false);
      this.audio.speakHindi(st.greetingHindi);
    };

    gameActions.holdShoppingBag = (storeName: string, color = '#f59e0b') => {
      const store = useGameStore.getState();
      store.setShoppingBag({
        carrying: true,
        storeName,
        color,
        storedInVehicleId: this.activeVehicle ? this.activeVehicle.id : null,
      });
      this.player.setShoppingBag(!this.activeVehicle, color);
      this.audio.playBagRustle();
    };

    gameActions.dropShoppingBag = () => {
      useGameStore.getState().setShoppingBag({ carrying: false, storeName: '', color: '#f59e0b', storedInVehicleId: null });
      this.player.setShoppingBag(false);
    };

    gameActions.previewOutfit = (cfg: CharacterCustomization | null) => {
      this.rebuildPlayerMesh(cfg ?? useGameStore.getState().customization);
      this.previewTimer = cfg ? 1 : 0;
    };

    gameActions.toggleVehicleDoors = () => {
      if (!this.activeVehicle) return;
      this.doorsOpen = !this.doorsOpen;
      this.activeVehicle.rig.setDoorsOpen(this.doorsOpen);
      useGameStore.getState().setDoorsOpen(this.doorsOpen);
      this.audio.playDoor(false);
      useGameStore.getState().pushNotification(`Doors ${this.doorsOpen ? 'Opened' : 'Closed'}`, 'info');
    };

    gameActions.toggleCabinLight = () => {
      if (!this.activeVehicle) return;
      this.cabinLightOn = !this.cabinLightOn;
      this.activeVehicle.rig.setCabinLight(this.cabinLightOn);
      useGameStore.getState().setCabinLightOn(this.cabinLightOn);
      this.audio.playClick();
    };

    gameActions.startDrone = () => {
      this.audio.unlock();
      this.clearInputs();
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
      const py = this.physics.groundHeightAt(px, pz);
      this.droneX = px;
      this.droneY = py + 16;
      this.droneZ = pz + 10;
      this.droneYaw = this.playerYaw;
      this.droneBattery = 100;
      useGameStore.getState().setDroneState({ droneActive: true, droneAltitude: 16, droneBattery: 100, droneSignal: 100 });
      useGameStore.getState().setOverlay('none');
      useGameStore.getState().pushNotification('Drone Launched — Use controls to fly & capture!', 'success');
      this.audio.playTaxiPing();
    };

    gameActions.stopDrone = () => {
      useGameStore.getState().setDroneState({ droneActive: false, droneAltitude: 0 });
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
      useGameStore.getState().pushNotification('Drone returned to player', 'info');
    };

    gameActions.setPhoneCamera = (active, facing, zoom) => {
      const s = useGameStore.getState();
      s.setPhoneCameraState({
        phoneCameraActive: active,
        phoneCameraFacing: facing ?? s.phoneCameraFacing,
        phoneCameraZoom: zoom ?? s.phoneCameraZoom,
      });
      if (!active) {
        this.camera.fov = this.baseFov;
        this.camera.updateProjectionMatrix();
      }
    };

    gameActions.captureGamePhoto = (source, facing = 'rear'): MediaItem | null => {
      this.audio.playShutter();
      const s = useGameStore.getState();
      // Temporarily position camera accurately and render a crisp frame
      if (source === 'camera') {
        const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
        const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
        const py = this.physics.groundHeightAt(px, pz);
        this.player.group.visible = facing === 'selfie' && !this.activeVehicle;
      }
      this.renderer.render(this.scene, this.camera);
      try {
        const srcCanvas = this.renderer.domElement;
        const targetW = 420;
        const targetH = Math.round((srcCanvas.height / Math.max(1, srcCanvas.width)) * targetW);
        const snap = document.createElement('canvas');
        snap.width = targetW;
        snap.height = targetH;
        const ctx = snap.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(srcCanvas, 0, 0, targetW, targetH);
        const dataUrl = snap.toDataURL('image/jpeg', 0.72);
        const item: MediaItem = {
          id: `media_${Date.now()}`,
          kind: 'photo',
          source,
          dataUrl,
          location: s.locationName,
          createdAt: Date.now(),
          favorite: false,
        };
        s.addMediaItem(item);
        s.unlockAchievement('first_photo', 'Shutterbug');
        s.pushNotification('Photo saved to Album!', 'success');
        return item;
      } catch {
        s.pushNotification('Could not capture frame on this device', 'warning');
        return null;
      }
    };

    gameActions.toggleVideoRecording = (source) => {
      const s = useGameStore.getState();
      if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
        this.mediaRecorder.stop();
        s.setPhoneCameraState({ recordingVideo: false });
        return;
      }
      try {
        const stream = this.renderer.domElement.captureStream?.(24);
        if (!stream || typeof MediaRecorder === 'undefined') {
          s.pushNotification('Video recording not supported in this browser — use Photo capture!', 'warning');
          return;
        }
        this.recordedChunks = [];
        const mr = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : undefined });
        mr.ondataavailable = (ev) => {
          if (ev.data.size > 0) this.recordedChunks.push(ev.data);
        };
        mr.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          s.addMediaItem({
            id: `vid_${Date.now()}`,
            kind: 'video',
            source,
            dataUrl: url,
            location: s.locationName,
            createdAt: Date.now(),
            favorite: false,
          });
          s.pushNotification('Video clip saved to Album (session clip)', 'success');
        };
        mr.start();
        this.mediaRecorder = mr;
        s.setPhoneCameraState({ recordingVideo: true });
        s.pushNotification('Recording 3D video...', 'info');
      } catch {
        s.pushNotification('Video recording unavailable on this browser', 'warning');
      }
    };

    gameActions.requestTaxi = (destLabel, destX, destZ, driverName, vehicleLabel, fare) => {
      const store = useGameStore.getState();
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
      const dist = Math.round(Math.hypot(destX - px, destZ - pz));
      store.setActiveTaxi({
        stage: 'requested',
        driverName,
        vehicleLabel,
        pickupLabel: store.locationName,
        pickupX: px,
        pickupZ: pz,
        destLabel,
        destX,
        destZ,
        fare,
        distance: dist,
        etaSec: Math.max(4, Math.round(dist / 22)),
      });
      this.audio.playTaxiPing();
      this.taxiTimer = 2.5;
    };

    gameActions.respondTaxi = (accept) => {
      const store = useGameStore.getState();
      const taxi = store.activeTaxi;
      if (!taxi) return;
      if (!accept) {
        store.setActiveTaxi({ ...taxi, stage: 'declined' });
        window.setTimeout(() => {
          if (useGameStore.getState().activeTaxi?.stage === 'declined') {
            useGameStore.getState().setActiveTaxi(null);
          }
        }, 2000);
        return;
      }
      // Spawn yellow-black simulated NPC taxi slightly behind player on road
      if (this.taxiRig) {
        this.scene.remove(this.taxiRig.group);
        this.taxiRig.dispose();
      }
      this.taxiRig = buildVehicleModel('sedan', 0xfacc15, this.textures.contactShadow);
      this.taxiX = taxi.pickupX + 26;
      this.taxiZ = taxi.pickupZ + 12;
      this.taxiRig.group.position.set(this.taxiX, this.physics.groundHeightAt(this.taxiX, this.taxiZ), this.taxiZ);
      this.scene.add(this.taxiRig.group);
      store.setActiveTaxi({ ...taxi, stage: 'approaching' });
      this.audio.playTaxiPing();
      store.pushNotification(`Driver ${taxi.driverName} accepted! Taxi approaching.`, 'success');
    };

    gameActions.cancelTaxi = () => {
      if (this.taxiRig) {
        this.scene.remove(this.taxiRig.group);
        this.taxiRig.dispose();
        this.taxiRig = null;
      }
      useGameStore.getState().setActiveTaxi(null);
    };
  }

  private setGpsDestination(name: string, x: number, z: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const pts = findRoadPath(px, pz, x, z);
    liveTelemetry.gpsWaypoints = pts;
    liveTelemetry.gpsDestX = x;
    liveTelemetry.gpsDestZ = z;
    liveTelemetry.gpsDestName = name;
    this.updateGpsVisuals(pts, px, pz);
    const metrics = computeRouteMetrics(pts, px, pz, this.playerYaw);
    const speedEst = this.activeVehicle ? 18 : 6;
    const etaSec = Math.max(2, Math.round(metrics.totalDist / speedEst));
    liveTelemetry.gpsEtaSec = etaSec;
    useGameStore.getState().setGpsRoute({
      destName: name,
      destX: x,
      destZ: z,
      remainingDist: metrics.totalDist,
      totalDist: metrics.totalDist,
      nextTurn: metrics.nextTurn,
      nextTurnDist: metrics.nextTurnDist,
      etaSec,
    });
  }

  private clearGpsRoute() {
    liveTelemetry.gpsWaypoints = [];
    liveTelemetry.gpsDestX = null;
    liveTelemetry.gpsDestZ = null;
    liveTelemetry.gpsDestName = '';
    this.city.gpsLineGeo.setDrawRange(0, 0);
    for (const c of this.city.gpsChevrons) c.visible = false;
    useGameStore.getState().setGpsRoute(null);
  }

  private updateGpsVisuals(pts: { x: number; z: number }[], px: number, pz: number) {
    const attr = this.city.gpsLineGeo.getAttribute('position') as THREE.BufferAttribute;
    const count = Math.min(120, pts.length);
    for (let i = 0; i < count; i++) {
      const py = this.physics.groundHeightAt(pts[i].x, pts[i].z);
      attr.setXYZ(i, pts[i].x, py + 0.35, pts[i].z);
    }
    attr.needsUpdate = true;
    this.city.gpsLineGeo.setDrawRange(0, count);

    // Place floating directional chevrons ahead along the road path
    let chevIdx = 0;
    for (let i = 0; i < pts.length - 1 && chevIdx < this.city.gpsChevrons.length; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (segLen < 2) continue;
      const yaw = Math.atan2(b.x - a.x, b.z - a.z);
      for (let d = 6; d < segLen && chevIdx < this.city.gpsChevrons.length; d += 14) {
        const cx = a.x + ((b.x - a.x) * d) / segLen;
        const cz = a.z + ((b.z - a.z) * d) / segLen;
        if (Math.hypot(cx - px, cz - pz) < 4) continue;
        const ch = this.city.gpsChevrons[chevIdx++];
        ch.visible = true;
        ch.position.set(cx, 0.55 + Math.sin(this.elapsed * 4 + chevIdx * 0.5) * 0.14, cz);
        ch.rotation.y = yaw;
      }
    }
    for (let j = chevIdx; j < this.city.gpsChevrons.length; j++) {
      this.city.gpsChevrons[j].visible = false;
    }
  }

  private acceptJob(jobId: JobKind) {
    const def = getJobById(jobId);
    const store = useGameStore.getState();
    if (!def) return;
    if (store.level < def.minLevel) {
      store.pushNotification(`Unlock at Level ${def.minLevel}`, 'warning');
      return;
    }
    const pair = def.pairs[Math.floor(Math.random() * def.pairs.length)];
    const dist = Math.round(Math.hypot(pair.dropoff.x - pair.pickup.x, pair.dropoff.z - pair.pickup.z));
    store.setActiveJob({
      jobId: def.id,
      jobRunId: `${def.id}_${Date.now()}`,
      title: def.title,
      hindiTitle: def.hindiTitle,
      stage: 'pickup',
      pickupLabel: pair.pickup.label,
      pickupX: pair.pickup.x,
      pickupZ: pair.pickup.z,
      dropoffLabel: pair.dropoff.label,
      dropoffX: pair.dropoff.x,
      dropoffZ: pair.dropoff.z,
      reward: def.baseReward,
      xpReward: def.xpReward,
      distance: dist,
      requireVehicle: def.requireVehicle,
    });
    this.setGpsDestination(pair.pickup.label, pair.pickup.x, pair.pickup.z);
    store.setOverlay('none');
    this.audio.playChime('talk');
    store.pushNotification(`Job Started: ${def.title} — Head to ${pair.pickup.label}`, 'success');
  }

  private clearInputs() {
    this.keys.clear();
    liveInput.moveX = 0;
    liveInput.moveY = 0;
    liveInput.steer = 0;
    liveInput.throttle = 0;
    liveInput.brake = 0;
    liveInput.run = false;
    liveInput.jumpQueued = false;
    liveInput.orbitDeltaX = 0;
    liveInput.orbitDeltaY = 0;
  }

  private applySettings() {
    const s = useGameStore.getState().settings;
    this.audio.setMixer({
      master: s.volume,
      engine: s.engineVolume,
      env: s.envVolume,
      voice: s.voiceVolume,
      music: s.musicVolume,
      muted: s.muted,
    });
    if (s.graphics === 'LOW') {
      this.rainGeo.setDrawRange(0, Math.floor(this.totalRainCount * 0.4));
      this.fog.density = 0.0048;
      this.chunkViewDist = 850;
      this.city.lodSmallProps.forEach((p) => {
        p.visible = false;
      });
      if (!this.isSoftwareGl) {
        this.renderer.setPixelRatio(0.85);
        this.renderer.shadowMap.enabled = false;
        this.sunLight.castShadow = false;
      }
    } else if (s.graphics === 'MEDIUM') {
      this.rainGeo.setDrawRange(0, Math.floor(this.totalRainCount * 0.72));
      this.fog.density = 0.0026;
      this.chunkViewDist = 1350;
      this.city.lodSmallProps.forEach((p) => {
        p.visible = true;
      });
      if (!this.isSoftwareGl) {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
        this.renderer.shadowMap.enabled = true;
        this.sunLight.castShadow = true;
      }
    } else if (s.graphics === 'ULTRA') {
      this.rainGeo.setDrawRange(0, this.totalRainCount);
      this.fog.density = 0.0011;
      this.chunkViewDist = 2800;
      this.city.lodSmallProps.forEach((p) => {
        p.visible = true;
      });
      if (!this.isSoftwareGl) {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
        this.renderer.shadowMap.enabled = true;
        this.sunLight.castShadow = true;
      }
    } else {
      this.rainGeo.setDrawRange(0, this.totalRainCount);
      this.fog.density = 0.0017;
      this.chunkViewDist = 1900;
      this.city.lodSmallProps.forEach((p) => {
        p.visible = true;
      });
      if (!this.isSoftwareGl) {
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        this.renderer.shadowMap.enabled = true;
        this.sunLight.castShadow = true;
      }
    }
    this.applyWeatherMaterials(useGameStore.getState().weather);
  }

  private applyWeatherMaterials(weather: WeatherMode) {
    const wet = weather === 'rain' || weather === 'heavy_rain';
    this.rainPoints.visible = wet;
    if (weather === 'fog') this.fog.density = Math.max(this.fog.density, 0.0075);
    else if (weather === 'mist') this.fog.density = Math.max(this.fog.density, 0.0046);
    else if (weather === 'heavy_rain') this.fog.density = Math.max(this.fog.density, 0.0052);
    const allAsphalt = [...this.city.asphaltMaterials, ...this.jharkhandWorld.asphaltMaterials];
    for (const mat of allAsphalt) {
      mat.roughness = wet ? (weather === 'heavy_rain' ? 0.16 : 0.24) : 0.86;
      mat.metalness = wet ? 0.36 : 0.04;
      mat.envMapIntensity = wet ? 1.5 : 0.8;
    }
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    this.keys.add(k);
    const store = useGameStore.getState();

    if (store.screen !== 'playing' || store.overlay !== 'none' || store.shopSession) {
      if (k === 'escape' && store.shopSession) store.setShopSession(null);
      else if (k === 'escape' && store.overlay !== 'none') store.setOverlay('none');
      return;
    }

    if (k === ' ') {
      e.preventDefault();
      if (!this.activeVehicle && this.grounded) liveInput.jumpQueued = true;
    } else if (k === 'f') {
      this.toggleVehicle();
    } else if (k === 'e') {
      this.handleInteract();
    } else if (k === 'c') {
      gameActions.cycleCamera?.();
    } else if (k === 'v') {
      gameActions.toggleCockpit?.();
    } else if (k === 'l') {
      gameActions.toggleHeadlights?.();
    } else if (k === 'h') {
      gameActions.horn?.();
    } else if (k === 'm') {
      store.setOverlay('map');
    } else if (k === 'escape' || k === 'p') {
      store.setScreen('paused');
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onWindowBlur = () => {
    this.clearInputs();
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.clearInputs();
      this.audio.updateEngine(false, 0, 'car');
      this.audio.updateWeather(false, false);
    }
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  private onResize() {
    const w = Math.max(320, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private toggleVehicle() {
    this.audio.unlock();
    this.clearInputs();
    const store = useGameStore.getState();

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const exitDist = v.rig.radius + 0.9;
      const ex = v.x - Math.cos(v.yaw) * exitDist;
      const ez = v.z + Math.sin(v.yaw) * exitDist;
      const safe = this.physics.resolveCircle(ex, ez, 0.5);
      const gy = this.physics.groundHeightAt(safe.x, safe.z);
      this.playerX = safe.x;
      this.playerZ = safe.z;
      this.playerY = gy;
      this.playerYaw = v.yaw;
      this.player.group.position.set(this.playerX, gy, this.playerZ);
      this.player.group.rotation.y = this.playerYaw;
      this.player.group.visible = true;
      // Retrieve shopping bag from vehicle back to player's hand!
      const bag = store.shoppingBag;
      if (bag.carrying && bag.storedInVehicleId) {
        store.setShoppingBag({ ...bag, storedInVehicleId: null });
        this.player.setShoppingBag(true, bag.color);
        this.audio.playBagRustle();
      }
      this.doorsOpen = false;
      this.cabinLightOn = false;
      v.rig.setDoorsOpen(false);
      v.rig.setCabinLight(false);
      store.setDoorsOpen(false);
      store.setCabinLightOn(false);
      v.speed *= 0.2;
      this.activeVehicle = null;
      store.setVehicleHud(false);
      this.audio.playDoor(false);
      store.pushNotification('Exited vehicle', 'info');
      return;
    }

    let best: VehicleEntity | null = null;
    let bestDist = 5.8;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < bestDist) {
        bestDist = d;
        best = v;
      }
    }

    if (best) {
      this.activeVehicle = best;
      this.player.group.visible = false;
      // Store player's shopping bag neatly inside vehicle when entering!
      const bag = store.shoppingBag;
      if (bag.carrying && !bag.storedInVehicleId) {
        store.setShoppingBag({ ...bag, storedInVehicleId: best.id });
        this.player.setShoppingBag(false);
        this.audio.playBagRustle();
        store.pushNotification(`Placed ${bag.storeName} bag inside vehicle`, 'info');
      }
      this.cameraCtrl.yaw = best.yaw;
      const meta = VEHICLE_CATALOG[best.type];
      const avgCond = Math.round((best.engineHealth + best.tyreHealth + best.oilHealth + best.bodyHealth) / 4);
      store.setVehicleHud(
        true,
        best.type,
        meta.name,
        0,
        Math.round((best.fuel / best.maxFuel) * 100),
        'N',
        Math.round(best.cleanliness),
        avgCond,
        best.headlightsOn,
        best.indicator
      );
      this.audio.playDoor(false);
      this.audio.playEngineStart(Boolean(meta.isTruck));
      store.pushNotification(`Driving ${meta.name}`, 'success');
    } else {
      store.pushNotification('Move closer to a vehicle to enter', 'warning');
    }
  }

  private spawnGarageVehicle(type: VehicleType, colorOverride?: number, isTestDrive = false) {
    this.audio.unlock();
    const store = useGameStore.getState();
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const meta = VEHICLE_CATALOG[type];
    const cond = store.vehicleConditions[type];
    const color = colorOverride ?? cond?.custom?.color ?? cond?.color ?? meta.color;

    let target = this.vehicles.find((v) => v.type === type);
    const sx = isTestDrive ? 154 : px + 3.4;
    const sz = isTestDrive ? 108 : pz + 1.5;
    const safe = this.physics.resolveCircle(sx, sz, 2.2);

    if (!target) {
      const rig = buildVehicleModel(type, color, this.textures.contactShadow);
      if (cond?.custom) rig.applyCustom(cond.custom);
      this.scene.add(rig.group);
      target = {
        id: `garage_${type}`,
        type,
        rig,
        x: safe.x,
        z: safe.z,
        yaw: isTestDrive ? Math.PI : this.playerYaw,
        speed: 0,
        steerAngle: 0,
        fuel: meta.fuelCapacity,
        maxFuel: meta.fuelCapacity,
        cleanliness: cond?.cleanliness ?? 100,
        engineHealth: cond?.engineHealth ?? 100,
        tyreHealth: cond?.tyreHealth ?? 100,
        oilHealth: cond?.oilHealth ?? 100,
        bodyHealth: cond?.bodyHealth ?? 100,
        wheelSpin: 0,
        lastGear: 'N',
        headlightsOn: false,
        indicator: 0,
        hornType: cond?.custom?.hornType ?? meta.defaultHorn,
      };
      this.vehicles.push(target);
    } else {
      target.x = safe.x;
      target.z = safe.z;
      target.yaw = isTestDrive ? Math.PI : this.playerYaw;
      target.speed = 0;
      target.fuel = target.maxFuel;
      target.rig.setPaintColor(color);
      if (cond?.custom) target.rig.applyCustom(cond.custom);
    }

    target.rig.group.position.set(target.x, 0, target.z);
    target.rig.group.rotation.y = target.yaw;
    this.activeVehicle = target;
    this.player.group.visible = false;
    this.cameraCtrl.yaw = target.yaw;
    store.setVehicleHud(true, target.type, meta.name, 0, 100, 'N', Math.round(target.cleanliness), 100, false, 0);
    store.setOverlay('none');
    store.setScreen('playing');
    this.audio.playEngineStart(Boolean(meta.isTruck));
    store.pushNotification(isTestDrive ? `Test Driving: ${meta.name}` : `Ready to drive: ${meta.name}`, 'success');
  }

  private refuelActiveVehicle() {
    if (!this.activeVehicle) return;
    const store = useGameStore.getState();
    const missing = this.activeVehicle.maxFuel - this.activeVehicle.fuel;
    if (missing < 2) {
      store.pushNotification('Tank is already full', 'info');
      return;
    }
    if (!store.spendMoney(100, 'Fuel Refill')) return;
    this.activeVehicle.fuel = this.activeVehicle.maxFuel;
    store.setVehicleCondition(this.activeVehicle.type, { fuel: this.activeVehicle.fuel });
    this.audio.playChime('cash');
    store.pushNotification('Vehicle Refueled (-₹100)', 'success');
  }

  private handleInteract() {
    this.audio.unlock();
    const store = useGameStore.getState();
    const prompt = store.interactPrompt;
    if (!prompt) {
      store.pushNotification('Move closer to an NPC, shop, or station', 'info');
      return;
    }

    if (prompt.kind === 'vehicle') {
      this.toggleVehicle();
      return;
    }
    if (prompt.kind === 'fuel') {
      this.refuelActiveVehicle();
      return;
    }
    if (prompt.kind === 'showroom') {
      store.setOverlay('showroom');
      this.audio.playDoor(false);
      return;
    }
    if (prompt.kind === 'carwash') {
      store.setOverlay('carwash');
      return;
    }
    if (prompt.kind === 'service') {
      store.setOverlay('service');
      return;
    }
    if (prompt.kind === 'home_enter' || prompt.kind === 'home_garage') {
      store.setOverlay('home');
      this.audio.playDoor(false);
      return;
    }
    if (prompt.kind === 'home_sofa') {
      gameActions.sitAtHome?.();
      return;
    }
    if (prompt.kind === 'home_bed') {
      gameActions.restAtHome?.();
      return;
    }
    if (prompt.kind === 'home_wardrobe') {
      store.setOverlay('customize');
      return;
    }
    if (prompt.kind === 'store' && prompt.id) {
      gameActions.openStore?.(prompt.id);
      return;
    }
    if (prompt.kind === 'gate' && prompt.id) {
      const gate = this.palamuWorld.gates.find((g) => g.id === prompt.id);
      if (gate) {
        gate.open = !gate.open;
        gate.targetAngle = gate.open ? 1 : 0;
        this.physics.setColliderEnabled(gate.colliderId, !gate.open);
        this.audio.playDoor(!gate.open);
        store.pushNotification(
          gate.open ? `${gate.name} opened` : `${gate.name} closed`,
          'success'
        );
      }
      return;
    }
    if (prompt.kind === 'temple') {
      this.audio.playTempleBell();
      store.addXp(120);
      store.unlockAchievement('temple_visit', 'Pilgrim of Jharkhand');
      store.pushNotification('Sacred Temple Bell rung! (+120 XP)', 'success');
      return;
    }
    if (prompt.kind === 'viewpoint') {
      store.addXp(100);
      store.pushNotification('Panoramic Netarhat Sunset View! Open Drone Camera for aerial view (+100 XP).', 'success');
      return;
    }
    if (prompt.kind === 'wildlife') {
      store.addXp(120);
      store.pushNotification('Asiatic Elephant spotted safely in Betla National Park! (+120 XP)', 'success');
      return;
    }
    if (prompt.kind === 'waterfall') {
      store.addXp(150);
      store.unlockAchievement('waterfall_visit', 'Waterfall Explorer');
      store.pushNotification('Captured breathtaking view! Open Phone Camera/Drone to shoot photos.', 'success');
      return;
    }
    if (prompt.kind === 'shop' && prompt.id) {
      const cfg = SHOP_CONFIGS[prompt.id];
      if (!cfg) return;
      this.clearInputs();
      this.audio.playChime('talk');
      this.audio.speakHindi(cfg.lines[0]);
      store.setShopSession({
        shopId: cfg.id,
        shopName: cfg.shopName,
        hindiTitle: cfg.hindiTitle,
        lines: cfg.lines,
        lineIndex: 0,
        items: cfg.items,
      });
      return;
    }
    if (prompt.kind === 'npc' && prompt.id) {
      const npc = this.npcs.find((n) => n.id === prompt.id);
      if (!npc) return;
      const line = NPC_DIALOGUES[npc.dialogueIndex % NPC_DIALOGUES.length];
      npc.cooldown = 10;
      this.triggerDialogue(line.speaker, line.category, line.hindi, line.english);
    }
  }

  private triggerDialogue(speaker: string, category: string, hindi: string, english: string) {
    this.audio.playChime('talk');
    this.audio.speakHindi(hindi);
    useGameStore.getState().setDialogue({
      speaker,
      category,
      text: hindi,
      englishHint: english,
      expiresAt: Date.now() + 6500,
    });
  }

  private syncMissionText() {
    const store = useGameStore.getState();
    const m = getMissionById(store.activeMissionId);
    if (!m) {
      this.city.missionBeacon.visible = false;
      liveTelemetry.missionX = null;
      liveTelemetry.missionZ = null;
      return;
    }
    const step = m.steps[Math.min(store.activeMissionStep, m.steps.length - 1)];
    if (step) {
      store.setActiveMission(m.id, store.activeMissionStep, m.title, step.label);
      this.city.missionBeacon.position.set(step.x, 0, step.z);
      this.city.missionBeacon.visible = true;
      liveTelemetry.missionX = step.x;
      liveTelemetry.missionZ = step.z;
    }
  }

  private updateMissionsAndJobs(px: number, pz: number) {
    const store = useGameStore.getState();

    // Celebrate level-up chime when XP crosses threshold
    if (store.level > this.lastKnownLevel) {
      this.lastKnownLevel = store.level;
      this.audio.playChime('levelup');
    }

    // Active Mission
    const m = getMissionById(store.activeMissionId);
    if (!m) {
      this.city.missionBeacon.visible = false;
      liveTelemetry.missionX = null;
      liveTelemetry.missionZ = null;
    } else {
      const step = m.steps[store.activeMissionStep];
      if (step) {
        this.city.missionBeacon.visible = true;
        this.city.missionBeacon.position.set(step.x, 0, step.z);
        this.city.missionBeacon.rotation.y += 0.025;
        liveTelemetry.missionX = step.x;
        liveTelemetry.missionZ = step.z;
        const dist = Math.hypot(px - step.x, pz - step.z);
        liveTelemetry.missionDist = dist;
        store.setMissionDistance(Math.round(dist));

        if (dist <= step.radius && (!step.requireVehicle || this.activeVehicle)) {
          if (store.activeMissionStep + 1 < m.steps.length) {
            const nextIdx = store.activeMissionStep + 1;
            store.setActiveMission(m.id, nextIdx, m.title, m.steps[nextIdx].label);
            this.audio.playChime('talk');
            store.pushNotification(`Objective Updated: ${m.steps[nextIdx].label}`, 'success');
          } else {
            store.markMissionCompleted(m.id, m.reward, m.xpReward ?? 250);
            this.audio.playChime('mission');
            store.pushNotification(`Mission Complete: ${m.title} (+₹${m.reward})`, 'success');
            const nextMission = MISSIONS.find(
              (cand) => cand.id !== m.id && !useGameStore.getState().completedMissions.includes(cand.id)
            );
            if (nextMission) {
              store.setActiveMission(nextMission.id, 0, nextMission.title, nextMission.steps[0].label);
            } else {
              store.setActiveMission(null, 0, 'Free Roam', 'All missions completed — explore Medininagar!');
            }
          }
        }
      }
    }

    // Active Career Job
    const job = store.activeJob;
    if (!job) {
      this.city.jobBeacon.visible = false;
      return;
    }
    const tx = job.stage === 'pickup' ? job.pickupX : job.dropoffX;
    const tz = job.stage === 'pickup' ? job.pickupZ : job.dropoffZ;
    this.city.jobBeacon.visible = true;
    this.city.jobBeacon.position.set(tx, 0, tz);
    this.city.jobBeacon.rotation.y += 0.03;

    const jDist = Math.hypot(px - tx, pz - tz);
    if (jDist <= 14 && (!job.requireVehicle || this.activeVehicle)) {
      if (job.stage === 'pickup') {
        store.setActiveJob({ ...job, stage: 'dropoff' });
        this.setGpsDestination(job.dropoffLabel, job.dropoffX, job.dropoffZ);
        this.audio.playChime('talk');
        store.pushNotification(`Picked up! Deliver to ${job.dropoffLabel}`, 'success');
      } else {
        store.markJobCompleted(job.jobId, job.jobRunId, job.reward, job.xpReward, job.title);
        this.city.jobBeacon.visible = false;
        this.clearGpsRoute();
        this.audio.playChime('mission');
      }
    }
  }

  private updateGpsRoute(dt: number, px: number, pz: number) {
    if (liveTelemetry.gpsDestX === null || liveTelemetry.gpsDestZ === null) return;
    this.gpsRecalcTimer += dt;
    const dx = liveTelemetry.gpsDestX;
    const dz = liveTelemetry.gpsDestZ;
    if (this.gpsRecalcTimer >= 0.45) {
      this.gpsRecalcTimer = 0;
      const pts = findRoadPath(px, pz, dx, dz);
      liveTelemetry.gpsWaypoints = pts;
      const metrics = computeRouteMetrics(pts, px, pz, this.playerYaw);
      if (metrics.nextTurn === 'ARRIVED' && !useGameStore.getState().activeJob) {
        this.clearGpsRoute();
        useGameStore.getState().pushNotification('You have arrived at your destination!', 'success');
        return;
      }
      const speedEst = this.activeVehicle ? 18 : 6;
      const etaSec = Math.max(2, Math.round(metrics.totalDist / speedEst));
      liveTelemetry.gpsEtaSec = etaSec;
      useGameStore.getState().setGpsRoute({
        destName: liveTelemetry.gpsDestName,
        destX: dx,
        destZ: dz,
        remainingDist: metrics.totalDist,
        totalDist: metrics.totalDist,
        nextTurn: metrics.nextTurn,
        nextTurnDist: metrics.nextTurnDist,
        etaSec,
      });
    }
    this.updateGpsVisuals(liveTelemetry.gpsWaypoints, px, pz);
  }

  private updateDayNightAndWeather(dt: number, focusX: number, focusZ: number) {
    const store = useGameStore.getState();
    if (store.screen === 'playing' && store.settings.autoTime) {
      this.simTimeOfDay = (this.simTimeOfDay + dt * 0.085) % 24;
      this.timeSyncTimer += dt;
      if (this.timeSyncTimer >= 0.45) {
        this.timeSyncTimer = 0;
        store.setTimeOfDay(this.simTimeOfDay);
      }
    }
    const hour = this.simTimeOfDay;
    const dawn = THREE.MathUtils.smoothstep(hour, 5.0, 7.5);
    const dusk = 1 - THREE.MathUtils.smoothstep(hour, 16.5, 19.2);
    const dayFactor = dawn * dusk;
    const isNight = dayFactor < 0.35;
    const isSunset = dayFactor > 0.12 && dayFactor < 0.85;
    const sunAngle = ((hour - 6) / 12) * Math.PI;
    const isRain = store.weather === 'rain' || store.weather === 'heavy_rain';
    const isCloudy = store.weather === 'cloudy' || store.weather === 'fog' || store.weather === 'mist' || isRain;

    const elev = Math.max(0.22, Math.sin(sunAngle));
    this.sunLight.position.set(
      focusX + Math.cos(sunAngle) * 85,
      THREE.MathUtils.lerp(72, elev * 95, dayFactor),
      focusZ + THREE.MathUtils.lerp(-40, 38, dayFactor)
    );
    this.sunLight.target.position.set(focusX, 0, focusZ);

    const dayIntensity = isCloudy ? 1.15 : 1.95;
    this.sunLight.intensity = THREE.MathUtils.lerp(0.42, dayIntensity, dayFactor);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.45, isCloudy ? 0.9 : 0.85, dayFactor);

    if (isRain) {
      _workSky.copy(_nightSky).lerp(_rainSky, dayFactor);
      _workSun.copy(_nightSun).lerp(_cloudySun, dayFactor);
      _workHemi.copy(_nightHemi).lerp(_cloudyHemi, dayFactor);
    } else if (isCloudy) {
      _workSky.copy(_nightSky).lerp(_cloudySky, dayFactor);
      _workSun.copy(_nightSun).lerp(_cloudySun, dayFactor);
      _workHemi.copy(_nightHemi).lerp(_cloudyHemi, dayFactor);
    } else if (isSunset) {
      const sunsetMix = Math.sin(dayFactor * Math.PI);
      _workSky.copy(_nightSky).lerp(_daySky, dayFactor).lerp(_sunsetSky, sunsetMix * 0.65);
      _workSun.copy(_nightSun).lerp(_daySun, dayFactor).lerp(_sunsetSun, sunsetMix * 0.75);
      _workHemi.copy(_nightHemi).lerp(_dayHemi, dayFactor);
    } else {
      _workSky.copy(_nightSky).lerp(_daySky, dayFactor);
      _workSun.copy(_nightSun).lerp(_daySun, dayFactor);
      _workHemi.copy(_nightHemi).lerp(_dayHemi, dayFactor);
    }

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_workSky);
    } else {
      this.scene.background = _workSky.clone();
    }
    this.fog.color.copy(_workSky);
    this.sunLight.color.copy(_workSun);
    this.hemiLight.color.copy(_workHemi);

    const lampIntensity = isNight ? 2.1 : isSunset ? 0.65 : 0.0;
    this.city.streetLampBulbs.emissiveIntensity = lampIntensity;
    for (const m of this.city.windowEmissiveMats) {
      m.emissiveIntensity = isNight ? 0.9 : isSunset ? 0.3 : 0.0;
    }

    const blinkOn = Math.floor(this.elapsed * 3.5) % 2 === 0;
    for (const v of this.vehicles) {
      v.rig.headlightMat.emissiveIntensity = v.headlightsOn || isNight || isRain ? 2.4 : 0.35;
      v.rig.blinkLeftMat.emissiveIntensity = v.indicator === -1 && blinkOn ? 2.6 : 0.05;
      v.rig.blinkRightMat.emissiveIntensity = v.indicator === 1 && blinkOn ? 2.6 : 0.05;
    }
    for (const t of this.traffic) {
      t.rig.headlightMat.emissiveIntensity = isNight || isRain ? 2.2 : 0.35;
    }

    // Slow clouds drift, showroom turntables, & Koel river shimmer
    this.city.cloudsGroup.rotation.y += dt * 0.008;
    for (const tt of this.city.showroomTurntables) {
      tt.rotation.y += dt * 0.48;
    }
    this.city.waterTexture.offset.y = (this.elapsed * 0.06) % 1;

    // Car Wash spray particle animation
    if (this.washTimer > 0) {
      this.washTimer -= dt;
      this.city.washSprayGroup.visible = true;
      this.city.washSprayGroup.children.forEach((child, idx) => {
        child.position.y -= dt * (2.6 + (idx % 3) * 0.8);
        if (child.position.y < 0.3) child.position.y = 4.2;
      });
      if (this.washTimer <= 0) {
        this.city.washSprayGroup.visible = false;
        store.setWashingActive(false);
      }
    }

    // Rain particle fall
    if (isRain) {
      this.rainPoints.visible = true;
      const arr = this.rainPositions;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= dt * 24;
        if (arr[i + 1] < 0) {
          arr[i] = focusX + (Math.random() - 0.5) * 75;
          arr[i + 1] = 24 + Math.random() * 8;
          arr[i + 2] = focusZ + (Math.random() - 0.5) * 75;
        }
      }
      this.rainGeo.attributes.position.needsUpdate = true;
    } else {
      this.rainPoints.visible = false;
    }

    const nearRiver = focusX < -125;
    this.audio.updateWeather(isRain, store.screen === 'playing', nearRiver);

    // Animate Chatra waterfalls, mist particles & positional rushing water audio
    for (const mat of this.chatra.waterfallSheets) {
      if (mat.map) mat.map.offset.y = (this.elapsed * 0.65) % 1;
    }
    this.chatra.mistGroups.forEach((mg, gi) => {
      mg.children.forEach((puff, pi) => {
        puff.position.y = 0.9 + ((this.elapsed * 1.4 + pi * 0.4 + gi) % 4.5);
      });
    });
    this.chatra.templeFlag.rotation.y = Math.sin(this.elapsed * 3.2) * 0.2;

    // Animate Palamu / Netarhat waterfalls, mist, temple flags, gates & Asiatic elephants
    for (const mat of this.palamuWorld.waterfallSheets) {
      if (mat.map) mat.map.offset.y = (this.elapsed * 0.72) % 1;
    }
    this.palamuWorld.mistGroups.forEach((mg, gi) => {
      mg.children.forEach((puff, pi) => {
        puff.position.y = 0.9 + ((this.elapsed * 1.3 + pi * 0.45 + gi) % 4.5);
      });
    });
    for (const flag of this.palamuWorld.templeFlags) {
      flag.rotation.y = Math.sin(this.elapsed * 3.4) * 0.24;
    }
    for (const gate of this.palamuWorld.gates) {
      gate.angle = THREE.MathUtils.damp(gate.angle, gate.targetAngle, 4.5, dt);
      if (gate.kind === 'barrier') {
        gate.pivotLeft.rotation.z = gate.angle * (Math.PI * 0.46);
      } else {
        gate.pivotLeft.rotation.y = -gate.angle * (Math.PI * 0.56);
        if (gate.pivotRight) {
          gate.pivotRight.rotation.y = gate.angle * (Math.PI * 0.56);
        }
      }
    }
    for (const el of this.palamuWorld.elephants) {
      // Natural ear flapping & gentle trunk sway even while idle
      const earSway = Math.sin(this.elapsed * 1.9 + el.walkPhase) * 0.16;
      if (el.ears[0]) el.ears[0].rotation.y = -earSway;
      if (el.ears[1]) el.ears[1].rotation.y = earSway;
      el.tail.rotation.z = Math.sin(this.elapsed * 2.6 + el.walkPhase) * 0.22;
      el.trunkSegments.forEach((seg, si) => {
        seg.rotation.x = 0.18 + Math.sin(this.elapsed * 1.4 + si * 0.5 + el.walkPhase) * 0.12;
      });

      if (el.idleTimer > 0) {
        el.idleTimer -= dt;
        el.legs.forEach((lg) => {
          lg.rotation.x = THREE.MathUtils.damp(lg.rotation.x, 0, 5, dt);
        });
      } else {
        const dx = el.targetX - el.x;
        const dz = el.targetZ - el.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 1.8) {
          el.idleTimer = 2.0 + Math.random() * 3.5;
          const a = Math.random() * Math.PI * 2;
          const r = 3 + Math.random() * el.patrolRadius;
          el.targetX = el.homeX + Math.cos(a) * r;
          el.targetZ = el.homeZ + Math.sin(a) * r;
        } else {
          const desiredYaw = Math.atan2(dx, dz);
          let deltaYaw = desiredYaw - el.yaw;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          el.yaw += Math.max(-dt * 1.1, Math.min(dt * 1.1, deltaYaw));

          const nx = el.x + Math.sin(el.yaw) * el.speed * dt;
          const nz = el.z + Math.cos(el.yaw) * el.speed * dt;
          // Respect trees, walls, and obstacles by temporarily disabling own collider
          this.physics.setColliderEnabled(el.colliderId, false);
          const resolved = this.physics.resolveCircle(nx, nz, 2.2);
          this.physics.setColliderEnabled(el.colliderId, true);
          el.x = resolved.x;
          el.z = resolved.z;
          if (resolved.hit) {
            const a = Math.random() * Math.PI * 2;
            const r = 4 + Math.random() * el.patrolRadius;
            el.targetX = el.homeX + Math.cos(a) * r;
            el.targetZ = el.homeZ + Math.sin(a) * r;
          }
          el.walkPhase += dt * 3.4;
          const stride = Math.sin(el.walkPhase) * 0.24;
          if (el.legs[0]) el.legs[0].rotation.x = stride;
          if (el.legs[1]) el.legs[1].rotation.x = -stride;
          if (el.legs[2]) el.legs[2].rotation.x = -stride;
          if (el.legs[3]) el.legs[3].rotation.x = stride;
        }
      }
      const groundY = this.physics.groundHeightAt(el.x, el.z);
      el.group.position.set(el.x, groundY, el.z);
      el.group.rotation.y = el.yaw;
      this.physics.updateBox(el.colliderId, el.x, el.z, 2.8, 3.6, 4.0);
    }

    // Animate Jharkhand expanded waterfalls, mist, temple flags, water shimmer & distance-based chunk LOD culling
    for (const mat of this.jharkhandWorld.waterfallSheets) {
      if (mat.map) mat.map.offset.y = (this.elapsed * 0.76) % 1;
    }
    for (const mat of this.jharkhandWorld.waterMaterials) {
      if (mat.map) mat.map.offset.y = (this.elapsed * 0.05) % 1;
    }
    this.jharkhandWorld.mistGroups.forEach((mg, gi) => {
      mg.children.forEach((puff, pi) => {
        puff.position.y = 1.1 + ((this.elapsed * 1.45 + pi * 0.4 + gi) % 5.2);
      });
    });
    for (const flag of this.jharkhandWorld.templeFlags) {
      flag.rotation.y = Math.sin(this.elapsed * 3.2) * 0.25;
    }
    for (const ch of this.jharkhandWorld.chunks) {
      const dist = Math.hypot(focusX - ch.cx, focusZ - ch.cz);
      ch.group.visible = dist < this.chunkViewDist + ch.radius;
    }

    let maxWfProx = 0;
    for (const wf of WATERFALL_ZONES) {
      const d = Math.hypot(focusX - wf.x, focusZ - wf.z);
      if (d < wf.radius) {
        maxWfProx = Math.max(maxWfProx, 1 - d / wf.radius);
      }
    }
    liveTelemetry.waterfallProximity = maxWfProx;
    this.audio.updateWaterfallAudio(store.screen === 'playing' ? maxWfProx : 0);
  }

  private updateTrafficLights(dt: number) {
    this.tlTimer += dt;
    if (this.tlTimer > 8) {
      this.tlTimer = 0;
      this.tlPhaseNS = !this.tlPhaseNS;
      for (const tl of this.city.trafficLights) {
        tl.nsMatGreen.emissiveIntensity = this.tlPhaseNS ? 1.8 : 0.1;
        tl.nsMatRed.emissiveIntensity = this.tlPhaseNS ? 0.1 : 1.8;
        tl.ewMatGreen.emissiveIntensity = this.tlPhaseNS ? 0.1 : 1.8;
        tl.ewMatRed.emissiveIntensity = this.tlPhaseNS ? 1.8 : 0.1;
      }
    }
  }

  private updateTraffic(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;

    for (const tr of this.traffic) {
      let stopped = false;
      for (const tl of this.city.trafficLights) {
        if (tr.axis === 'ns' && Math.abs(tr.lanePos - tl.x) < 6 && !this.tlPhaseNS) {
          const distAhead = (tl.z - tr.pos) * tr.dir;
          if (distAhead > 8 && distAhead < 16) stopped = true;
        }
        if (tr.axis === 'ew' && Math.abs(tr.lanePos - tl.z) < 6 && this.tlPhaseNS) {
          const distAhead = (tl.x - tr.pos) * tr.dir;
          if (distAhead > 8 && distAhead < 16) stopped = true;
        }
      }
      const vx = tr.axis === 'ns' ? tr.lanePos : tr.pos;
      const vz = tr.axis === 'ns' ? tr.pos : tr.lanePos;
      if (Math.hypot(vx - px, vz - pz) < 7.5) stopped = true;

      const targetSpd = stopped ? 0 : tr.maxSpeed;
      tr.speed = THREE.MathUtils.lerp(tr.speed, targetSpd, Math.min(1, dt * 4));
      tr.pos += tr.speed * tr.dir * dt;
      if (tr.pos > 136) tr.pos = -136;
      if (tr.pos < -136) tr.pos = 136;

      if (tr.axis === 'ns') {
        tr.rig.group.position.set(tr.lanePos, 0, tr.pos);
        tr.rig.group.rotation.y = tr.dir === 1 ? 0 : Math.PI;
      } else {
        tr.rig.group.position.set(tr.pos, 0, tr.lanePos);
        tr.rig.group.rotation.y = tr.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
      for (const w of tr.rig.wheels) w.rotation.x += tr.speed * dt * 2.1;
    }
  }

  private updateNPCs(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
    const store = useGameStore.getState();

    for (const npc of this.npcs) {
      if (npc.cooldown > 0) npc.cooldown -= dt;
      const distToPlayer = Math.hypot(px - npc.x, pz - npc.z);

      if (npc.isShopkeeper) {
        npc.phase += dt;
        if (distToPlayer < 6) {
          const targetYaw = Math.atan2(px - npc.x, pz - npc.z);
          npc.human.group.rotation.y = THREE.MathUtils.lerp(npc.human.group.rotation.y, targetYaw, dt * 5);
        }
        animateHuman(npc.human, npc.phase, 0, false, dt);
        continue;
      }

      if (distToPlayer < 4.2) {
        const targetYaw = Math.atan2(px - npc.x, pz - npc.z);
        npc.yaw = THREE.MathUtils.lerp(npc.yaw, targetYaw, dt * 5);
        npc.human.group.rotation.y = npc.yaw;
        npc.phase += dt;
        animateHuman(npc.human, npc.phase, 0, false, dt);
        if (npc.cooldown <= 0 && store.screen === 'playing' && !store.dialogue && !store.shopSession && !this.activeVehicle) {
          const line = NPC_DIALOGUES[npc.dialogueIndex % NPC_DIALOGUES.length];
          npc.cooldown = 22;
          this.triggerDialogue(line.speaker, line.category, line.hindi, line.english);
        }
      } else {
        const dest = npc.toB ? npc.patrolB : npc.patrolA;
        const dx = dest.x - npc.x;
        const dz = dest.z - npc.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.6) npc.toB = !npc.toB;
        else {
          npc.x += (dx / d) * npc.speed * dt;
          npc.z += (dz / d) * npc.speed * dt;
          npc.yaw = Math.atan2(dx, dz);
        }
        npc.human.group.position.set(npc.x, 0, npc.z);
        npc.human.group.rotation.y = npc.yaw;
        npc.phase += dt * 7.5;
        animateHuman(npc.human, npc.phase, 0.52, false, dt);
      }
    }
  }

  private updatePlayerAndVehicle(dt: number) {
    const store = useGameStore.getState();
    const playing = store.screen === 'playing' && store.overlay === 'none' && !store.shopSession;

    let kbX = 0;
    let kbY = 0;
    if (playing) {
      if (this.keys.has('w') || this.keys.has('arrowup')) kbY += 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) kbY -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) kbX += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) kbX -= 1;
    }

    const inputX = playing ? Math.max(-1, Math.min(1, liveInput.moveX + kbX)) : 0;
    const inputY = playing ? Math.max(-1, Math.min(1, liveInput.moveY + kbY)) : 0;
    const isRunning = playing && (liveInput.run || this.keys.has('shift'));

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const meta = VEHICLE_CATALOG[v.type];
      const steerInput = playing ? Math.max(-1, Math.min(1, liveInput.steer + inputX)) : 0;
      const throttle = playing ? Math.max(liveInput.throttle, inputY > 0 ? inputY : 0) : 0;
      const brake = playing ? Math.max(liveInput.brake, inputY < 0 ? -inputY : 0) : 0;

      const engineFactor = 0.68 + (v.engineHealth / 100) * 0.32;
      if (v.fuel > 0) {
        if (throttle > 0.05) v.speed += meta.accel * engineFactor * throttle * dt;
        if (brake > 0.05) {
          if (v.speed > 0.8) {
            v.speed -= meta.brake * brake * dt;
            if (meta.isTruck && v.speed > 8 && Math.random() < dt * 2) this.audio.playAirBrake();
          } else {
            v.speed -= meta.accel * 0.55 * brake * dt;
          }
        }
      }
      if (throttle < 0.05 && brake < 0.05) v.speed *= Math.max(0, 1 - dt * 1.9);

      v.speed = THREE.MathUtils.clamp(v.speed, -meta.maxSpeed * 0.35, meta.maxSpeed * engineFactor);
      if (Math.abs(v.speed) < 0.04) v.speed = 0;

      v.steerAngle = THREE.MathUtils.lerp(v.steerAngle, -steerInput * 0.48, Math.min(1, dt * 8));
      if (Math.abs(v.speed) > 0.25) {
        const dirSign = v.speed >= 0 ? 1 : -1;
        const speedTurnFactor = Math.min(1, Math.abs(v.speed) / 6);
        v.yaw += v.steerAngle * meta.turnSpeed * speedTurnFactor * dirSign * dt;
      }

      const nx = v.x + Math.sin(v.yaw) * v.speed * dt;
      const nz = v.z + Math.cos(v.yaw) * v.speed * dt;
      const resolved = this.physics.resolveCircle(nx, nz, v.rig.radius * 0.72);
      if (resolved.hit && Math.abs(v.speed) > 4) {
        v.speed *= -0.18;
        v.bodyHealth = Math.max(15, v.bodyHealth - 1.5);
        v.engineHealth = Math.max(20, v.engineHealth - 0.8);
      }
      v.x = resolved.x;
      v.z = resolved.z;

      const absKmh = Math.abs(v.speed) * 3.6;
      if (absKmh > 2 && v.fuel > 0) {
        v.fuel = Math.max(0, v.fuel - meta.fuelBurn * dt * 0.32);
        v.cleanliness = Math.max(18, v.cleanliness - dt * (store.weather === 'rain' ? 0.55 : 0.14));
        v.rig.setDirtLevel(v.cleanliness);
        v.tyreHealth = Math.max(20, v.tyreHealth - dt * 0.045);
        v.oilHealth = Math.max(15, v.oilHealth - dt * 0.035);
      }

      // Compute gear & trigger shift sound
      const gear =
        v.speed < -0.5 ? 'R' : absKmh < 1 ? 'N' : absKmh < 22 ? '1' : absKmh < 42 ? '2' : absKmh < 65 ? '3' : absKmh < 92 ? '4' : '5';
      if (gear !== v.lastGear && playing) {
        v.lastGear = gear;
        if (gear !== 'N') this.audio.playGearShift();
      }

      for (const tr of this.traffic) {
        const tx = tr.axis === 'ns' ? tr.lanePos : tr.pos;
        const tz = tr.axis === 'ns' ? tr.pos : tr.lanePos;
        if (Math.hypot(v.x - tx, v.z - tz) < v.rig.radius + 1.8 && Math.abs(v.speed) > 6) {
          v.speed *= -0.25;
          v.bodyHealth = Math.max(15, v.bodyHealth - 3);
          if (store.wantedLevel < 2) {
            store.setWantedLevel(store.wantedLevel + 1);
            this.wantedDecayTimer = 14;
            store.pushNotification('Traffic Collision! Police Alerted', 'warning');
          }
        }
      }

      const gy = this.physics.groundHeightAt(v.x, v.z);
      v.rig.group.position.set(v.x, gy, v.z);
      v.rig.group.rotation.y = v.yaw;
      v.wheelSpin += v.speed * dt * 2.2;
      for (const w of v.rig.wheels) w.rotation.x = v.wheelSpin;
      for (const p of v.rig.frontWheelPivots) p.rotation.y = v.steerAngle;

      // Live 3D interior cockpit animations + reverse lights
      if (v.rig.steeringWheel) v.rig.steeringWheel.rotation.z = -v.steerAngle * 2.2;
      if (v.rig.pedalGas) v.rig.pedalGas.rotation.x = throttle * 0.35;
      if (v.rig.pedalBrake) v.rig.pedalBrake.rotation.x = brake * 0.35;
      if (v.rig.gearStick) v.rig.gearStick.rotation.x = v.speed < -0.5 ? -0.25 : throttle > 0.1 ? 0.22 : 0;
      v.rig.taillightMat.emissiveIntensity = brake > 0.1 ? 2.4 : 0.4;
      v.rig.setReverseLight(v.speed < -0.4);

      this.playerX = v.x;
      this.playerZ = v.z;
      this.playerYaw = v.yaw;
      this.playerY = gy;

      this.audio.updateEngine(playing, absKmh, this.getEngineKind(v.type), v.speed < -0.5);

      liveTelemetry.vehicleSpeedKmh = Math.round(absKmh);
      liveTelemetry.vehicleFuel = v.fuel;
      liveTelemetry.vehicleMaxFuel = v.maxFuel;
      liveTelemetry.vehicleName = meta.name;
      liveTelemetry.vehicleGear = gear;
      liveTelemetry.vehicleCleanliness = Math.round(v.cleanliness);
      liveTelemetry.vehicleCondition = Math.round((v.engineHealth + v.tyreHealth + v.oilHealth + v.bodyHealth) / 4);
      liveTelemetry.vehicleHeadlights = v.headlightsOn;
      liveTelemetry.vehicleIndicator = v.indicator;

      _focusVec.set(v.x, 0, v.z);
      this.cameraCtrl.update(
        this.camera,
        store.cameraMode,
        _focusVec,
        v.yaw,
        true,
        Math.abs(v.speed) / meta.maxSpeed,
        liveInput.orbitDeltaX,
        liveInput.orbitDeltaY,
        store.settings.sensitivity,
        this.physics,
        dt,
        v.rig.cockpitOffset
      );
    } else {
      this.audio.updateEngine(false, 0, 'car');
      const moveMag = Math.min(1, Math.hypot(inputX, inputY));
      let speed = 0;

      if (moveMag > 0.08) {
        const sinY = Math.sin(this.cameraCtrl.yaw);
        const cosY = Math.cos(this.cameraCtrl.yaw);
        let dirX = sinY * inputY - cosY * inputX;
        let dirZ = cosY * inputY + sinY * inputX;
        const len = Math.hypot(dirX, dirZ) || 1;
        dirX /= len;
        dirZ /= len;

        speed = (isRunning ? 8.6 : 4.4) * moveMag;
        const resolved = this.physics.resolveCircle(this.playerX + dirX * speed * dt, this.playerZ + dirZ * speed * dt, 0.45);
        this.playerX = resolved.x;
        this.playerZ = resolved.z;

        const targetYaw = Math.atan2(dirX, dirZ);
        let diff = targetYaw - this.playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerYaw += diff * Math.min(1, dt * 11);

        this.walkPhase += dt * (isRunning ? 12.5 : 8.2) * moveMag;
        if (this.grounded) this.audio.playFootstep(isRunning);
      } else {
        this.walkPhase += dt;
      }

      const groundY = this.physics.groundHeightAt(this.playerX, this.playerZ);
      if (liveInput.jumpQueued && this.grounded) {
        this.playerVY = 6.6;
        this.grounded = false;
        liveInput.jumpQueued = false;
      }
      if (!this.grounded) {
        this.playerVY -= 17.5 * dt;
        this.playerY += this.playerVY * dt;
        if (this.playerY <= groundY) {
          this.playerY = groundY;
          this.playerVY = 0;
          this.grounded = true;
        }
      } else {
        this.playerY = groundY;
      }

      this.player.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.player.group.rotation.y = this.playerYaw;
      this.player.group.visible = store.cameraMode !== 2 || store.phoneCameraFacing === 'selfie';

      animateHuman(this.player, this.walkPhase, speed > 0.2 ? (isRunning ? 1.0 : 0.56) : 0, !this.grounded, dt);

      _focusVec.set(this.playerX, this.playerY, this.playerZ);
      this.cameraCtrl.update(
        this.camera,
        store.cameraMode,
        _focusVec,
        this.playerYaw,
        false,
        0,
        liveInput.orbitDeltaX,
        liveInput.orbitDeltaY,
        store.settings.sensitivity,
        this.physics,
        dt
      );
    }

    liveInput.orbitDeltaX = 0;
    liveInput.orbitDeltaY = 0;

    if (store.wantedLevel > 0) {
      this.wantedDecayTimer -= dt;
      if (this.wantedDecayTimer <= 0) {
        store.setWantedLevel(store.wantedLevel - 1);
        this.wantedDecayTimer = 14;
      }
    }
  }

  private updateInteractPrompts() {
    const store = useGameStore.getState();
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;

    // 1. DTO Vibes Car Wash bay
    if (Math.hypot(px - CAR_WASH_ZONE.x, pz - CAR_WASH_ZONE.z) < CAR_WASH_ZONE.radius) {
      store.setInteractPrompt({ kind: 'carwash', label: 'Car Wash & Detailing', sublabel: 'Water Spray · Foam · Polish' });
      return;
    }

    // 2. DTO Vibes Auto Service garage
    if (Math.hypot(px - AUTO_SERVICE_ZONE.x, pz - AUTO_SERVICE_ZONE.z) < AUTO_SERVICE_ZONE.radius) {
      store.setInteractPrompt({ kind: 'service', label: 'Auto Service Center', sublabel: 'Engine · Tyre · Oil · Repair' });
      return;
    }

    // 2b. Interactive Gates (Betla, Palamu Fort, Netarhat Forest & Hilltop Temple) — works on foot AND in vehicles!
    for (const gate of this.palamuWorld.gates) {
      if (Math.hypot(px - gate.x, pz - gate.z) < 12.5) {
        store.setInteractPrompt({
          kind: 'gate',
          label: gate.open ? `Close ${gate.name}` : `Open ${gate.name}`,
          sublabel: gate.hindiName,
          id: gate.id,
        });
        return;
      }
    }

    // 3. Petrol Pump refuel prompt
    if (this.activeVehicle) {
      const pumpDist = Math.hypot(px - PETROL_PUMP_ZONE.x, pz - PETROL_PUMP_ZONE.z);
      if (pumpDist < PETROL_PUMP_ZONE.radius && this.activeVehicle.fuel < this.activeVehicle.maxFuel - 2) {
        store.setInteractPrompt({ kind: 'fuel', label: 'Refuel Vehicle (₹100)', sublabel: 'Petrol Pump' });
        return;
      }
      store.setInteractPrompt(null);
      return;
    }

    // 4. DTO Vibes Motors Showroom
    if (Math.hypot(px - SHOWROOM_ZONE.x, pz - SHOWROOM_ZONE.z) < SHOWROOM_ZONE.radius) {
      store.setInteractPrompt({ kind: 'showroom', label: 'DTO Vibes Motors', sublabel: 'Browse Cars & Trucks' });
      return;
    }

    // 5. Personal House interior interactions
    const hx = PERSONAL_HOUSE_ZONE.x;
    const hz = PERSONAL_HOUSE_ZONE.z;
    if (Math.hypot(px - (hx + 3.4), pz - (hz + 0.2)) < 3.2) {
      store.setInteractPrompt({ kind: 'home_wardrobe', label: 'Open Wardrobe', sublabel: 'Customize Character' });
      return;
    }
    if (Math.hypot(px - (hx + 1.6), pz - (hz + 6.6)) < 3.4) {
      store.setInteractPrompt({ kind: 'home_bed', label: 'Rest on Bed', sublabel: 'Restore Health 100%' });
      return;
    }
    if (Math.hypot(px - (hx - 6.5), pz - (hz + 1.5)) < 3.6) {
      store.setInteractPrompt({ kind: 'home_sofa', label: 'Relax on Sofa', sublabel: '+25 Health' });
      return;
    }
    if (Math.hypot(px - hx, pz - (hz - 12)) < 8.5) {
      store.setInteractPrompt({ kind: 'home_enter', label: store.houseName, sublabel: store.societyName });
      return;
    }

    // 6. All 12 Enterable Stores (Clothing w/ Trial Room, Grocery, Electronics, Restaurant, etc.)
    for (const st of STORE_CATALOG) {
      if (Math.hypot(px - st.x, pz - st.z) < 6.4) {
        store.setInteractPrompt({
          kind: 'store',
          label: `Enter ${st.name}`,
          sublabel: st.hindiName,
          id: st.id,
        });
        return;
      }
    }

    // 6b. Chatra Sacred Temples & Waterfalls
    if (Math.hypot(px - ITKHORI_TEMPLE_ZONE.x, pz - ITKHORI_TEMPLE_ZONE.z) < 20) {
      store.setInteractPrompt({ kind: 'temple', label: 'Maa Bhadrakali Temple', sublabel: 'Ring Temple Bell' });
      return;
    }
    if (Math.hypot(px - KOLHUA_HILL_ZONE.x, pz - KOLHUA_HILL_ZONE.z) < 22) {
      store.setInteractPrompt({ kind: 'temple', label: 'Maa Kauleshwari Temple', sublabel: 'Ring Hilltop Bell' });
      return;
    }
    if (Math.hypot(px - NETARHAT_TEMPLE_ZONE.x, pz - NETARHAT_TEMPLE_ZONE.z) < 20) {
      store.setInteractPrompt({ kind: 'temple', label: 'Netarhat Hilltop Temple', sublabel: 'Ring Temple Bell' });
      return;
    }
    if (Math.hypot(px - NETARHAT_VIEWPOINT_ZONE.x, pz - NETARHAT_VIEWPOINT_ZONE.z) < 16) {
      store.setInteractPrompt({ kind: 'viewpoint', label: 'Netarhat Sunset Viewpoint', sublabel: 'Scenic Overlook · Drone View' });
      return;
    }
    for (const el of this.palamuWorld.elephants) {
      if (Math.hypot(px - el.x, pz - el.z) < 11) {
        store.setInteractPrompt({ kind: 'wildlife', label: 'Observe Asiatic Elephant', sublabel: 'Betla National Park' });
        return;
      }
    }
    for (const wf of WATERFALL_ZONES) {
      if (Math.hypot(px - wf.x, pz - wf.z) < 24) {
        store.setInteractPrompt({ kind: 'waterfall', label: wf.name, sublabel: 'Admire & Photograph' });
        return;
      }
    }

    // 7. Shopkeeper fallback
    for (const npc of this.npcs) {
      if (npc.isShopkeeper && npc.shopId) {
        const d = Math.hypot(px - npc.x, pz - npc.z);
        if (d < 5.0) {
          const cfg = SHOP_CONFIGS[npc.shopId];
          store.setInteractPrompt({ kind: 'shop', label: `Talk: ${cfg.shopName}`, sublabel: cfg.hindiTitle, id: npc.shopId });
          return;
        }
      }
    }

    // 7. Pedestrian NPC Hindi dialogue
    for (const npc of this.npcs) {
      if (!npc.isShopkeeper) {
        const d = Math.hypot(px - npc.x, pz - npc.z);
        if (d < 5.4) {
          const line = NPC_DIALOGUES[npc.dialogueIndex % NPC_DIALOGUES.length];
          store.setInteractPrompt({ kind: 'npc', label: `Talk to ${line.speaker.split(' ')[0]}`, sublabel: 'Hindi Dialogue', id: npc.id });
          return;
        }
      }
    }

    // 8. Vehicle enter prompt
    for (const v of this.vehicles) {
      const d = Math.hypot(px - v.x, pz - v.z);
      if (d < 5.2) {
        const meta = VEHICLE_CATALOG[v.type];
        store.setInteractPrompt({ kind: 'vehicle', label: `Enter ${meta.name}`, sublabel: meta.hindiName, id: v.id });
        return;
      }
    }

    store.setInteractPrompt(null);
  }

  private tick = () => {
    if (this.disposed) return;

    const dt = Math.min(0.05, Math.max(0.001, this.clock.getDelta()));
    this.elapsed += dt;
    const store = useGameStore.getState();

    if (store.dialogue && Date.now() > store.dialogue.expiresAt) {
      store.setDialogue(null);
    }

    const inFrontend =
      store.screen === 'intro' ||
      store.screen === 'login' ||
      store.screen === 'loading' ||
      store.screen === 'menu';

    if (inFrontend) {
      this.menuOrbitAngle += dt * (store.screen === 'intro' ? 0.16 : 0.12);
      const radius = store.screen === 'intro' ? 84 : 46;
      const height = store.screen === 'intro' ? 28 : 19;
      this.camera.position.set(
        Math.sin(this.menuOrbitAngle) * radius,
        height,
        Math.cos(this.menuOrbitAngle) * radius - 8
      );
      this.camera.lookAt(0, 4, -10);
      this.updateTrafficLights(dt);
      this.updateTraffic(dt);
      this.updateDayNightAndWeather(dt, 0, -10);
      this.audio.updateEngine(false, 0, 'car');
      this.audio.updateMenuMusic(true, dt);
    } else if (store.screen === 'playing') {
      this.audio.updateMenuMusic(false, dt);
      if (store.droneActive) {
        // Real aerial Drone Flight Mode over the 3D world
        let dx = liveInput.droneX;
        let dy = liveInput.droneY;
        if (this.keys.has('w') || this.keys.has('arrowup')) dy += 1;
        if (this.keys.has('s') || this.keys.has('arrowdown')) dy -= 1;
        if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;
        if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
        this.droneYaw -= liveInput.droneYawDelta * 0.012;
        liveInput.droneYawDelta = 0;
        const speed = 26;
        this.droneX += (Math.sin(this.droneYaw) * dy - Math.cos(this.droneYaw) * dx) * speed * dt;
        this.droneZ += (Math.cos(this.droneYaw) * dy + Math.sin(this.droneYaw) * dx) * speed * dt;
        const altInput = liveInput.droneAlt + (this.keys.has('q') ? -1 : 0) + (this.keys.has('e') ? 1 : 0);
        const minGround = this.physics.groundHeightAt(this.droneX, this.droneZ) + 3.5;
        this.droneY = THREE.MathUtils.clamp(this.droneY + altInput * 14 * dt, minGround, 115);
        this.droneBattery = Math.max(5, this.droneBattery - dt * 0.7);
        const distFromHome = Math.hypot(this.droneX - this.playerX, this.droneZ - this.playerZ);
        const sig = Math.max(12, Math.round(100 - distFromHome * 0.25));
        this.camera.position.set(this.droneX, this.droneY, this.droneZ);
        this.camera.lookAt(
          this.droneX + Math.sin(this.droneYaw) * 20,
          this.droneY - 8,
          this.droneZ + Math.cos(this.droneYaw) * 20
        );
        liveTelemetry.droneX = this.droneX;
        liveTelemetry.droneY = this.droneY;
        liveTelemetry.droneZ = this.droneZ;
        liveTelemetry.droneYaw = this.droneYaw;
        this.hudSyncTimer += dt;
        if (this.hudSyncTimer >= 0.25) {
          this.hudSyncTimer = 0;
          store.setDroneState({
            droneAltitude: Math.round(this.droneY - this.physics.groundHeightAt(this.droneX, this.droneZ)),
            droneBattery: Math.round(this.droneBattery),
            droneSignal: sig,
          });
        }
        this.updateDayNightAndWeather(dt, this.droneX, this.droneZ);
      } else {
        this.updatePlayerAndVehicle(dt);
        // Phone Camera override (Rear/Selfie zoom)
        if (store.phoneCameraActive) {
          const zoom = Math.max(1, Math.min(3, store.phoneCameraZoom || 1));
          this.camera.fov = this.baseFov / zoom;
          this.camera.updateProjectionMatrix();
          if (store.phoneCameraFacing === 'selfie') {
            const px = this.activeVehicle ? this.activeVehicle.x : this.playerX;
            const pz = this.activeVehicle ? this.activeVehicle.z : this.playerZ;
            const py = this.physics.groundHeightAt(px, pz);
            this.camera.position.set(
              px + Math.sin(this.playerYaw) * 2.4,
              py + 1.65,
              pz + Math.cos(this.playerYaw) * 2.4
            );
            this.camera.lookAt(px, py + 1.48, pz);
            this.player.group.visible = !this.activeVehicle;
          }
        } else if (this.previewTimer > 0) {
          // Live 3D clothing trial framing
          const px = this.playerX;
          const pz = this.playerZ;
          const py = this.physics.groundHeightAt(px, pz);
          this.camera.position.set(px + Math.sin(this.playerYaw) * 3.1, py + 1.35, pz + Math.cos(this.playerYaw) * 3.1);
          this.camera.lookAt(px, py + 1.05, pz);
        } else if (Math.abs(this.camera.fov - this.baseFov) > 0.2) {
          this.camera.fov = this.baseFov;
          this.camera.updateProjectionMatrix();
        }

        // Simulated NPC Taxi animation & lifecycle
        const taxi = store.activeTaxi;
        if (taxi) {
          if (taxi.stage === 'requested') {
            this.taxiTimer -= dt;
            if (this.taxiTimer <= 0) {
              // Notify player inside Phone app to accept/decline simulated ride
            }
          } else if (taxi.stage === 'approaching' && this.taxiRig) {
            const dx = this.playerX - this.taxiX;
            const dz = this.playerZ - this.taxiZ;
            const d = Math.hypot(dx, dz);
            if (d > 5.5) {
              this.taxiX += (dx / d) * 14 * dt;
              this.taxiZ += (dz / d) * 14 * dt;
              this.taxiYaw = Math.atan2(dx, dz);
              this.taxiRig.group.position.set(this.taxiX, this.physics.groundHeightAt(this.taxiX, this.taxiZ), this.taxiZ);
              this.taxiRig.group.rotation.y = this.taxiYaw;
              liveTelemetry.taxiX = this.taxiX;
              liveTelemetry.taxiZ = this.taxiZ;
            } else {
              store.setActiveTaxi({ ...taxi, stage: 'riding' });
              this.taxiTimer = 3.0;
              store.pushNotification('Boarded NPC Taxi — heading to destination!', 'info');
            }
          } else if (taxi.stage === 'riding') {
            this.taxiTimer -= dt;
            if (this.taxiTimer <= 0) {
              if (this.taxiRig) {
                this.scene.remove(this.taxiRig.group);
                this.taxiRig.dispose();
                this.taxiRig = null;
              }
              liveTelemetry.taxiX = null;
              liveTelemetry.taxiZ = null;
              gameActions.teleportPlayer?.(taxi.destX, taxi.destZ);
              store.spendMoney(taxi.fare, `NPC Taxi to ${taxi.destLabel}`);
              store.setActiveTaxi({ ...taxi, stage: 'arrived' });
              this.audio.playChime('cash');
              window.setTimeout(() => {
                if (useGameStore.getState().activeTaxi?.stage === 'arrived') {
                  useGameStore.getState().setActiveTaxi(null);
                }
              }, 3500);
            }
          }
        }

        this.updateTrafficLights(dt);
        this.updateTraffic(dt);
        this.updateNPCs(dt);
        this.updateMissionsAndJobs(this.playerX, this.playerZ);
        this.updateGpsRoute(dt, this.playerX, this.playerZ);
        this.updateDayNightAndWeather(dt, this.playerX, this.playerZ);
      }

      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.12) {
        this.hudSyncTimer = 0;
        const loc = getLocationNameAt(this.playerX, this.playerZ);
        store.setLocationName(loc);
        store.setDistrict(getDistrictAt(this.playerX));
        this.updateInteractPrompts();

        if (this.activeVehicle) {
          const v = this.activeVehicle;
          const meta = VEHICLE_CATALOG[v.type];
          const avgCond = Math.round((v.engineHealth + v.tyreHealth + v.oilHealth + v.bodyHealth) / 4);
          store.setVehicleHud(
            true,
            v.type,
            meta.name,
            Math.round(Math.abs(v.speed) * 3.6),
            Math.round((v.fuel / v.maxFuel) * 100),
            liveTelemetry.vehicleGear,
            Math.round(v.cleanliness),
            avgCond,
            v.headlightsOn,
            v.indicator
          );
        }

        const entities: MinimapEntity[] = [];
        for (const v of this.vehicles) entities.push({ x: v.x, z: v.z, kind: v.isPolice ? 'police' : 'vehicle' });
        for (const t of this.traffic) {
          const tx = t.axis === 'ns' ? t.lanePos : t.pos;
          const tz = t.axis === 'ns' ? t.pos : t.lanePos;
          entities.push({ x: tx, z: tz, kind: t.isPolice ? 'police' : 'traffic' });
        }
        for (const n of this.npcs) entities.push({ x: n.x, z: n.z, kind: 'npc' });

        liveTelemetry.playerX = this.playerX;
        liveTelemetry.playerY = this.playerY;
        liveTelemetry.playerZ = this.playerZ;
        liveTelemetry.playerYaw = this.playerYaw;
        liveTelemetry.cameraYaw = this.cameraCtrl.yaw;
        liveTelemetry.entities = entities;
      }

      this.autosaveTimer += dt;
      if (this.autosaveTimer > 25 && Date.now() - this.lastSaveNotif > 20000) {
        this.autosaveTimer = 0;
        this.lastSaveNotif = Date.now();
        store.setTimeOfDay(this.simTimeOfDay);
        store.saveToStorage({ x: this.playerX, y: 0, z: this.playerZ, yaw: this.playerYaw });
      }
    } else if (store.screen === 'paused') {
      this.audio.updateEngine(false, 0, 'car');
      this.audio.updateWeather(false, false);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 120);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 8);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 8);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.resizeObserver.disconnect();
    this.player.dispose();
    this.vehicles.forEach((v) => v.rig.dispose());
    this.traffic.forEach((t) => t.rig.dispose());
    this.npcs.forEach((n) => n.human.dispose());
    this.rainGeo.dispose();
    this.rainMat.dispose();
    this.city.dispose();
    this.chatra.dispose();
    this.palamuWorld.dispose();
    this.jharkhandWorld.dispose();
    if (this.taxiRig) this.taxiRig.dispose();
    this.textures.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
