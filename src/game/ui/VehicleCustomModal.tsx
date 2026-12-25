import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Check, Volume2, Wrench, X } from 'lucide-react';
import {
  DEFAULT_VEHICLE_CUSTOM,
  gameActions,
  useGameStore,
  type HornType,
  type PaintFinish,
  type VehicleCustomConfig,
} from '../GameState';
import { HORN_CATALOG, SHOWROOM_COLORS, VEHICLE_CATALOG } from '../vehicles/VehicleCatalog';
import { buildVehicleModel, type VehicleRig } from '../vehicles/VehicleModels';

export function VehicleCustomModal() {
  const currentVehicleType = useGameStore((s) => s.currentVehicleType);
  const vehicleConditions = useGameStore((s) => s.vehicleConditions);
  const setVehicleCustom = useGameStore((s) => s.setVehicleCustom);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const meta = VEHICLE_CATALOG[currentVehicleType];
  const existing = vehicleConditions[currentVehicleType]?.custom;
  const [draft, setDraft] = useState<VehicleCustomConfig>({
    ...DEFAULT_VEHICLE_CUSTOM,
    color: meta.color,
    hornType: meta.defaultHorn,
    ...existing,
  });

  const hostRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<VehicleRig | null>(null);
  const yawRef = useRef(0.75);
  const dragRef = useRef({ active: false, lastX: 0 });

  useEffect(() => {
    const host = hostRef.current;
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
    scene.background = new THREE.Color(0x090d14);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 80);
    const key = new THREE.DirectionalLight(0xfff4d6, 2.2);
    key.position.set(6, 9, 6);
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.9);
    scene.add(key, hemi);

    const rig = buildVehicleModel(currentVehicleType, draft.color);
    rig.applyCustom(draft);
    scene.add(rig.group);
    rigRef.current = rig;

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!dragRef.current.active) yawRef.current += 0.005;
      const dist = rig.isTruck ? 10.6 : 6.4;
      const height = rig.isTruck ? 3.2 : 2.1;
      camera.position.set(Math.sin(yawRef.current) * dist, height, Math.cos(yawRef.current) * dist);
      camera.lookAt(0, rig.isTruck ? 1.5 : 0.8, 0);
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      rig.dispose();
      rigRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVehicleType]);

  useEffect(() => {
    rigRef.current?.applyCustom(draft);
  }, [draft]);

  const applyAndSave = () => {
    setVehicleCustom(currentVehicleType, draft);
    gameActions.applyVehicleCustom?.(currentVehicleType, draft);
    gameActions.saveNow?.();
    setOverlay('none');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-2 sm:p-4">
      <div className="flex h-[min(92vh,620px)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-amber-500/40 bg-zinc-900 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-2.5">
          <div className="flex items-center gap-2 text-sm font-black uppercase text-amber-300">
            <Wrench className="h-4 w-4" />
            Customize · {meta.name}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOverlay('horn_shop')}
              className="flex items-center gap-1 rounded bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-500"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Horn Shop
            </button>
            <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
          <div
            ref={hostRef}
            className="relative min-h-[190px] cursor-grab touch-none bg-zinc-950 md:col-span-6"
            onPointerDown={(e) => {
              dragRef.current.active = true;
              dragRef.current.lastX = e.clientX;
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              yawRef.current -= (e.clientX - dragRef.current.lastX) * 0.012;
              dragRef.current.lastX = e.clientX;
            }}
            onPointerUp={() => { dragRef.current.active = false; }}
            onPointerLeave={() => { dragRef.current.active = false; }}
          >
            <div className="pointer-events-none absolute bottom-2 left-3 text-[10px] text-zinc-400">
              Drag to inspect exterior &amp; wheels
            </div>
          </div>

          <div className="flex min-h-0 flex-col md:col-span-6">
            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              <div>
                <div className="mb-1 font-bold text-zinc-300">Body Paint Color</div>
                <div className="flex flex-wrap gap-2">
                  {SHOWROOM_COLORS.map((c) => (
                    <button key={c.name} type="button" onClick={() => setDraft((p) => ({ ...p, color: c.hex }))} className={`h-7 w-7 rounded-full border-2 ${draft.color === c.hex ? 'border-amber-300 scale-110' : 'border-zinc-700'}`} style={{ backgroundColor: `#${c.hex.toString(16).padStart(6, '0')}` }} />
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 font-bold text-zinc-300">Paint Finish</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['gloss', 'metallic', 'matte'] as PaintFinish[]).map((f) => (
                    <button key={f} type="button" onClick={() => setDraft((p) => ({ ...p, finish: f }))} className={`rounded border py-1.5 font-bold uppercase ${draft.finish === f ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{f}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 font-bold text-zinc-300">Rim Color</div>
                <div className="flex gap-2">
                  {[0xd1d5db, 0x18181b, 0xf59e0b, 0xb91c1c, 0x0284c7].map((hex) => (
                    <button key={hex} type="button" onClick={() => setDraft((p) => ({ ...p, rimColor: hex }))} className={`h-6 w-6 rounded-full border-2 ${draft.rimColor === hex ? 'border-amber-300' : 'border-zinc-700'}`} style={{ backgroundColor: `#${hex.toString(16).padStart(6, '0')}` }} />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setDraft((p) => ({ ...p, spoiler: !p.spoiler }))} className={`rounded border py-2 font-bold ${draft.spoiler ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>
                  Rear Spoiler: {draft.spoiler ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => setDraft((p) => ({ ...p, decal: p.decal === 'none' ? 'stripe' : p.decal === 'stripe' ? 'dto' : 'none' }))} className="rounded border border-zinc-700 bg-zinc-950 py-2 font-bold uppercase">
                  Decal: {draft.decal}
                </button>
              </div>
              <label className="block">
                <div className="mb-1 flex justify-between font-bold text-zinc-300">
                  <span>Window Tint</span>
                  <span>{Math.round(draft.windowTint * 100)}%</span>
                </div>
                <input type="range" min={0.25} max={0.85} step={0.05} value={draft.windowTint} onChange={(e) => setDraft((p) => ({ ...p, windowTint: parseFloat(e.target.value) }))} className="w-full accent-amber-400" />
              </label>
              <label className="block">
                <span className="mb-1 block font-bold text-zinc-300">Custom Number Plate (JH-03)</span>
                <input value={draft.plateText} onChange={(e) => setDraft((p) => ({ ...p, plateText: e.target.value.toUpperCase() }))} maxLength={12} className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono text-sm text-white" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="mb-1 font-bold text-zinc-300">Seat Color</div>
                  <div className="flex gap-1.5">
                    {[0x2b2724, 0x7f1d1d, 0x92400e, 0x1e3a5f, 0xe2e8f0].map((hex) => (
                      <button key={hex} type="button" onClick={() => setDraft((p) => ({ ...p, seatColor: hex }))} className={`h-5 w-5 rounded-full border ${draft.seatColor === hex ? 'border-amber-300' : 'border-zinc-700'}`} style={{ backgroundColor: `#${hex.toString(16).padStart(6, '0')}` }} />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-bold text-zinc-300">Dash Color</div>
                  <div className="flex gap-1.5">
                    {[0x1e2228, 0x3b2f2f, 0x0f172a, 0x3f3f46].map((hex) => (
                      <button key={hex} type="button" onClick={() => setDraft((p) => ({ ...p, dashColor: hex }))} className={`h-5 w-5 rounded-full border ${draft.dashColor === hex ? 'border-amber-300' : 'border-zinc-700'}`} style={{ backgroundColor: `#${hex.toString(16).padStart(6, '0')}` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-800 bg-zinc-950 px-3 py-2.5">
              <button type="button" onClick={() => setOverlay('none')} className="rounded border border-zinc-700 bg-zinc-800 px-4 py-1.5 text-xs font-bold text-zinc-200">
                Cancel
              </button>
              <button type="button" onClick={applyAndSave} className="rounded bg-amber-500 px-5 py-1.5 text-xs font-extrabold uppercase text-zinc-950 hover:bg-amber-400">
                Apply &amp; Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HornShopModal() {
  const money = useGameStore((s) => s.money);
  const ownedHorns = useGameStore((s) => s.ownedHorns);
  const currentVehicleType = useGameStore((s) => s.currentVehicleType);
  const vehicleConditions = useGameStore((s) => s.vehicleConditions);
  const spendMoney = useGameStore((s) => s.spendMoney);
  const unlockHorn = useGameStore((s) => s.unlockHorn);
  const setVehicleCustom = useGameStore((s) => s.setVehicleCustom);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const equipped: HornType =
    vehicleConditions[currentVehicleType]?.custom?.hornType ??
    VEHICLE_CATALOG[currentVehicleType].defaultHorn;

  const buyOrEquip = (horn: HornType, price: number) => {
    if (!ownedHorns.includes(horn)) {
      if (!spendMoney(price, `Horn Purchase`)) return;
      unlockHorn(horn);
      gameActions.playCash?.();
    }
    setVehicleCustom(currentVehicleType, { hornType: horn });
    gameActions.applyVehicleCustom?.(currentVehicleType, { hornType: horn });
    gameActions.previewHorn?.(horn);
    gameActions.saveNow?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3">
      <div className="w-full max-w-2xl rounded-xl border border-sky-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-sm font-black uppercase text-sky-300">Horn Shop · {VEHICLE_CATALOG[currentVehicleType].name}</h2>
              <p className="text-[10px] text-zinc-400">Preview, buy and install custom Indian car &amp; highway truck horns</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-950 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">₹{money.toLocaleString('en-IN')}</span>
            <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid max-h-[60vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {HORN_CATALOG.map((h) => {
            const owned = ownedHorns.includes(h.id);
            const active = equipped === h.id;
            return (
              <div
                key={h.id}
                className={`rounded-lg border p-3 ${
                  active ? 'border-sky-400 bg-sky-950/30' : 'border-zinc-800 bg-zinc-950/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-white">{h.name}</div>
                    <div className="text-[10px] text-amber-300">{h.hindiName}</div>
                    <div className="mt-1 text-[10px] text-zinc-400">{h.description}</div>
                  </div>
                  {active && <Check className="h-4 w-4 shrink-0 text-sky-400" />}
                </div>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => gameActions.previewHorn?.(h.id)}
                    className="flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-bold text-zinc-100 hover:bg-zinc-700"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => buyOrEquip(h.id, h.price)}
                    className={`flex-1 rounded py-1 text-[11px] font-extrabold uppercase ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : owned
                          ? 'bg-sky-500 text-zinc-950 hover:bg-sky-400'
                          : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                    }`}
                  >
                    {active ? 'Equipped' : owned ? 'Equip' : `Buy · ₹${h.price.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
