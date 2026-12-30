import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Building2, Car, Droplets, Eye, Gauge, Lock, ShoppingBag, Truck, Wrench, X } from 'lucide-react';
import {
  gameActions,
  STARTER_OWNED_VEHICLES,
  useGameStore,
  type VehicleCategory,
  type VehicleType,
} from '../GameState';
import {
  SHOWROOM_CATEGORIES,
  SHOWROOM_COLORS,
  SHOWROOM_VEHICLES,
  VEHICLE_CATALOG,
} from '../vehicles/VehicleCatalog';
import { buildVehicleModel, type VehicleRig } from '../vehicles/VehicleModels';

export function ShowroomModal() {
  const money = useGameStore((s) => s.money);
  const level = useGameStore((s) => s.level);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const showroomBusiness = useGameStore((s) => s.showroomBusiness);
  const buyShowroomBusiness = useGameStore((s) => s.buyShowroomBusiness);
  const upgradeShowroomBusiness = useGameStore((s) => s.upgradeShowroomBusiness);
  const claimShowroomCommission = useGameStore((s) => s.claimShowroomCommission);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const [tab, setTab] = useState<'catalog' | 'business'>('catalog');
  const [category, setCategory] = useState<VehicleCategory | 'all'>('all');
  const [selectedType, setSelectedType] = useState<VehicleType>(SHOWROOM_VEHICLES[0]?.type || 'hatchback');
  const [selectedColor, setSelectedColor] = useState<number>(SHOWROOM_VEHICLES[0]?.color || 0xf1f5f9);
  const [interiorView, setInteriorView] = useState(false);

  const filtered = useMemo(
    () =>
      category === 'all'
        ? SHOWROOM_VEHICLES
        : SHOWROOM_VEHICLES.filter((v) => v.category === category),
    [category]
  );

  const meta = VEHICLE_CATALOG[selectedType];
  const isOwned = ownedVehicles.includes(selectedType);
  const isSellable = isOwned && !STARTER_OWNED_VEHICLES.includes(selectedType);
  const sellRefund = Math.round(meta.price * 0.7);
  const lockedByLevel = Boolean(meta.unlockLevel && level < meta.unlockLevel && !isOwned);

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<VehicleRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const orbitRef = useRef({ yaw: 0.72, dragging: false, lastX: 0 });
  const interiorRef = useRef(false);

  useEffect(() => {
    interiorRef.current = interiorView;
  }, [interiorView]);

  // Mount isolated 3D turntable preview
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    const w = Math.max(200, host.clientWidth);
    const h = Math.max(180, host.clientHeight);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 80);
    const key = new THREE.DirectionalLight(0xfff4d6, 2.2);
    key.position.set(6, 9, 6);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rim.position.set(-6, 5, -5);
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.9);
    scene.add(key, rim, hemi);

    const stageGeo = new THREE.CylinderGeometry(4.6, 4.9, 0.3, 36);
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.65 });
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.y = -0.15;
    scene.add(stage);

    const ringGeo = new THREE.TorusGeometry(4.75, 0.06, 8, 48);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.5 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const rig = rigRef.current;
      if (interiorRef.current && rig) {
        const off = rig.cockpitOffset;
        camera.position.set(off.x, off.y, off.z);
        camera.lookAt(off.x, off.y - 0.12, off.z + 4);
      } else {
        if (!orbitRef.current.dragging) orbitRef.current.yaw += 0.006;
        const dist = rig?.isTruck ? 10.6 : 6.4;
        const height = rig?.isTruck ? 3.2 : 2.1;
        camera.position.set(
          Math.sin(orbitRef.current.yaw) * dist,
          height,
          Math.cos(orbitRef.current.yaw) * dist
        );
        camera.lookAt(0, rig?.isTruck ? 1.5 : 0.85, 0);
      }
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      const nw = Math.max(200, host.clientWidth);
      const nh = Math.max(180, host.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (rigRef.current) {
        scene.remove(rigRef.current.group);
        rigRef.current.dispose();
        rigRef.current = null;
      }
      stageGeo.dispose();
      stageMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  // Swap 3D vehicle when selection changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (rigRef.current) {
      scene.remove(rigRef.current.group);
      rigRef.current.dispose();
    }
    const rig = buildVehicleModel(selectedType, selectedColor);
    scene.add(rig.group);
    rigRef.current = rig;
  }, [selectedType, selectedColor]);

  const handleSelectVehicle = (vType: VehicleType) => {
    gameActions.playClick?.();
    setSelectedType(vType);
    setSelectedColor(VEHICLE_CATALOG[vType].color);
    setInteriorView(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-2 sm:p-4">
      <div className="flex h-[min(92vh,640px)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-amber-500/40 bg-zinc-900 text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-amber-300">DTO Vibes Motors Showroom</h2>
              <p className="text-[10px] text-zinc-400">Cars, Luxury SUVs, Vintage Classics &amp; 9 Indian Commercial Trucks</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className={`rounded-md px-3 py-1 ${tab === 'catalog' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-300'}`}
              >
                Catalog
              </button>
              <button
                type="button"
                onClick={() => setTab('business')}
                className={`rounded-md px-3 py-1 flex items-center gap-1 ${tab === 'business' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-300'}`}
              >
                <Building2 className="h-3.5 w-3.5" />
                Business
              </button>
            </div>
            <div className="rounded-md bg-emerald-950/80 px-2.5 py-1 text-xs font-extrabold text-emerald-300 border border-emerald-700/60">
              ₹{money.toLocaleString('en-IN')}
            </div>
            <button type="button" onClick={() => setOverlay('none')} className="rounded-md bg-zinc-800 p-1.5 hover:bg-zinc-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile tab toggle */}
        <div className="flex sm:hidden gap-1.5 border-b border-zinc-800 bg-zinc-950 px-3 py-1.5">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`flex-1 rounded-md py-1 text-[11px] font-bold ${tab === 'catalog' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => setTab('business')}
            className={`flex-1 rounded-md py-1 text-[11px] font-bold ${tab === 'business' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}
          >
            Showroom Business
          </button>
        </div>

        {/* Category filter bar */}
        {tab === 'catalog' && (
          <div className="flex gap-1.5 overflow-x-auto border-b border-zinc-800 bg-zinc-950/60 px-3 py-2">
            {SHOWROOM_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategory(c.id);
                  const list = c.id === 'all' ? SHOWROOM_VEHICLES : SHOWROOM_VEHICLES.filter((v) => v.category === c.id);
                  if (list[0]) handleSelectVehicle(list[0].type);
                }}
                className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase ${
                  category === c.id ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

        {/* Business panel overlay above kept-alive turntable */}
        {tab === 'business' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="rounded-xl border border-amber-500/35 bg-gradient-to-br from-amber-950/40 via-zinc-900 to-zinc-950 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    DTO Vibes Motors · East Avenue Dealership
                  </div>
                  <h3 className="text-lg font-black text-white">
                    {showroomBusiness.owned
                      ? `Co-Owner · Showroom Level ${showroomBusiness.level}`
                      : 'Own the DTO Vibes Showroom Business'}
                  </h3>
                  <p className="text-xs text-zinc-300">
                    {showroomBusiness.owned
                      ? `Display Bays: ${showroomBusiness.displayBays} · Total Earned: ₹${showroomBusiness.totalEarned.toLocaleString('en-IN')}`
                      : 'Buy partnership to unlock daily dealership commission and expand display bays.'}
                  </p>
                </div>
                {!showroomBusiness.owned ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (buyShowroomBusiness()) gameActions.playCash?.();
                    }}
                    className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-black uppercase text-zinc-950 hover:bg-amber-400"
                  >
                    Buy Dealership · ₹1,20,000
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (claimShowroomCommission()) gameActions.playCash?.();
                      }}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-black uppercase text-zinc-950 hover:bg-emerald-400"
                    >
                      Claim Daily ₹
                      {showroomBusiness.level === 3
                        ? '28,000'
                        : showroomBusiness.level === 2
                        ? '15,000'
                        : '8,000'}
                    </button>
                    {showroomBusiness.level < 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (upgradeShowroomBusiness()) gameActions.playCash?.();
                        }}
                        className="rounded-lg border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-black uppercase text-amber-200 hover:bg-amber-500/30"
                      >
                        Upgrade Lv.{showroomBusiness.level + 1} · ₹
                        {showroomBusiness.level === 1 ? '75,000' : '1,40,000'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-black text-sky-300">
                  <Droplets className="h-4 w-4" />
                  Showroom Car Wash Bay
                </div>
                <p className="text-xs text-zinc-400">Restore shine and clean road dust on your current vehicle.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => gameActions.washVehicle?.('basic', 300)}
                    className="flex-1 rounded-lg bg-sky-600 py-2 text-xs font-bold text-white hover:bg-sky-500"
                  >
                    Quick Wash · ₹300
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.washVehicle?.('premium', 800)}
                    className="flex-1 rounded-lg border border-sky-500/50 bg-sky-950 py-2 text-xs font-bold text-sky-200 hover:bg-sky-900"
                  >
                    Premium Detail · ₹800
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-black text-amber-300">
                  <Wrench className="h-4 w-4" />
                  Express Service Bay
                </div>
                <p className="text-xs text-zinc-400">Full maintenance: engine, tyres, oil, and bodywork tune-up.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => gameActions.serviceVehicle?.('maintenance', 1200)}
                    className="flex-1 rounded-lg bg-amber-500 py-2 text-xs font-black text-zinc-950 hover:bg-amber-400"
                  >
                    Full Service · ₹1,200
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.serviceVehicle?.('fuel', 500)}
                    className="flex-1 rounded-lg border border-amber-500/50 bg-amber-950 py-2 text-xs font-bold text-amber-200 hover:bg-amber-900"
                  >
                    Refuel Tank · ₹500
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Body (kept mounted when switching tabs so WebGL turntable doesn't reload) */}
        <div className={`min-h-0 flex-1 grid-cols-1 md:grid-cols-12 ${tab === 'catalog' ? 'grid' : 'hidden'}`}>
          {/* Vehicle list */}
          <div className="flex max-h-40 flex-row gap-1.5 overflow-x-auto border-b border-zinc-800 p-2 md:col-span-4 md:max-h-none md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
            {filtered.map((v) => {
              const owned = ownedVehicles.includes(v.type);
              const active = selectedType === v.type;
              return (
                <button
                  key={v.type}
                  type="button"
                  onClick={() => handleSelectVehicle(v.type)}
                  className={`flex min-w-[165px] shrink-0 items-center justify-between rounded-lg border px-2.5 py-2 text-left transition md:min-w-0 ${
                    active ? 'border-amber-400 bg-zinc-800' : 'border-zinc-800 bg-zinc-950/50 hover:border-zinc-600'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      {v.isTruck ? <Truck className="h-3.5 w-3.5 text-amber-400 shrink-0" /> : <Car className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
                      <span className="truncate">{v.name}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400">{v.brand} · {v.hindiName}</div>
                  </div>
                  <div className="ml-2 shrink-0 text-right text-[10px] font-bold">
                    {owned ? (
                      <span className="text-emerald-400">OWNED</span>
                    ) : (
                      <span className="text-amber-300">₹{v.price.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live 3D Turntable + Controls */}
          <div className="flex min-h-0 flex-1 flex-col md:col-span-8">
            <div
              ref={canvasHostRef}
              className="relative min-h-[190px] flex-1 cursor-grab touch-none bg-slate-950 active:cursor-grabbing"
              onPointerDown={(e) => {
                orbitRef.current.dragging = true;
                orbitRef.current.lastX = e.clientX;
              }}
              onPointerMove={(e) => {
                if (!orbitRef.current.dragging) return;
                const dx = e.clientX - orbitRef.current.lastX;
                orbitRef.current.lastX = e.clientX;
                orbitRef.current.yaw -= dx * 0.012;
              }}
              onPointerUp={() => {
                orbitRef.current.dragging = false;
              }}
              onPointerLeave={() => {
                orbitRef.current.dragging = false;
              }}
            >
              <button
                type="button"
                onClick={() => setInteriorView((v) => !v)}
                className="absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-md border border-sky-400/50 bg-zinc-950/85 px-2.5 py-1 text-[11px] font-bold text-sky-300 hover:bg-zinc-900"
              >
                <Eye className="h-3.5 w-3.5" />
                {interiorView ? 'Exterior View' : 'Interior Cockpit'}
              </button>
              <div className="pointer-events-none absolute bottom-2 left-3 text-[10px] font-medium text-zinc-400">
                Drag to rotate 3D model
              </div>
            </div>

            {/* Specs + Paint + Actions */}
            <div className="border-t border-zinc-800 bg-zinc-950/90 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-white">{meta.name}</div>
                  <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1"><Gauge className="h-3 w-3 text-amber-400" /> {Math.round(meta.maxSpeed * 3.6)} km/h</span>
                    <span>Fuel: {meta.fuelCapacity}L</span>
                    <span>{meta.brand}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SHOWROOM_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      onClick={() => setSelectedColor(c.hex)}
                      className={`h-6 w-6 rounded-full border-2 ${
                        selectedColor === c.hex ? 'border-amber-300 scale-110' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: `#${c.hex.toString(16).padStart(6, '0')}` }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => gameActions.testDriveVehicle?.(selectedType, selectedColor)}
                  className="rounded-lg border border-sky-500/60 bg-sky-950/70 px-4 py-2 text-xs font-extrabold uppercase text-sky-200 hover:bg-sky-900"
                >
                  Test Drive
                </button>
                {isOwned ? (
                  <>
                    {isSellable && (
                      <button
                        type="button"
                        onClick={() => gameActions.sellVehicle?.(selectedType)}
                        className="rounded-lg border border-rose-500/60 bg-rose-950/70 px-4 py-2 text-xs font-extrabold uppercase text-rose-200 hover:bg-rose-900"
                      >
                        Sell · ₹{sellRefund.toLocaleString('en-IN')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => gameActions.spawnVehicle?.(selectedType, selectedColor)}
                      className="rounded-lg bg-emerald-500 px-5 py-2 text-xs font-extrabold uppercase text-zinc-950 hover:bg-emerald-400"
                    >
                      Drive Owned Vehicle
                    </button>
                  </>
                ) : lockedByLevel ? (
                  <div className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-400">
                    <Lock className="h-3.5 w-3.5" />
                    Requires Level {meta.unlockLevel}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => gameActions.buyVehicle?.(selectedType, selectedColor)}
                    className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-extrabold uppercase text-zinc-950 hover:bg-amber-400"
                  >
                    Buy · ₹{meta.price.toLocaleString('en-IN')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
