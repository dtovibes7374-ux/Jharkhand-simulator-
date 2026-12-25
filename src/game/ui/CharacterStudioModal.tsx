import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BookmarkPlus, Shirt, Sparkles, User, X } from 'lucide-react';
import {
  gameActions,
  useGameStore,
  type CharacterCustomization,
} from '../GameState';
import {
  ACCESSORY_ITEMS,
  BEARD_STYLES,
  CLOTHING_ITEMS,
  EYEBROW_STYLES,
  FABRIC_COLORS,
  FACE_PRESETS,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUSTACHE_STYLES,
  SKIN_TONES,
} from '../player/CharacterConfig';
import { createArticulatedHuman, type ArticulatedHuman } from '../player/PlayerMesh';

export function CharacterStudioModal() {
  const customization = useGameStore((s) => s.customization);
  const ownedClothes = useGameStore((s) => s.ownedClothes);
  const ownedAccessories = useGameStore((s) => s.ownedAccessories);
  const savedOutfits = useGameStore((s) => s.savedOutfits);
  const money = useGameStore((s) => s.money);
  const setCustomization = useGameStore((s) => s.setCustomization);
  const unlockCloth = useGameStore((s) => s.unlockCloth);
  const unlockAccessory = useGameStore((s) => s.unlockAccessory);
  const saveOutfitPreset = useGameStore((s) => s.saveOutfitPreset);
  const spendMoney = useGameStore((s) => s.spendMoney);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const [draft, setDraft] = useState<CharacterCustomization>({ ...customization });
  const [tab, setTab] = useState<'face' | 'clothing' | 'accessories'>('face');
  const [outfitName, setOutfitName] = useState('My Look');

  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const humanRef = useRef<ArticulatedHuman | null>(null);
  const yawRef = useRef(0.35);
  const dragRef = useRef({ active: false, lastX: 0 });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const w = Math.max(180, host.clientWidth);
    const h = Math.max(200, host.clientHeight);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111827);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 30);
    camera.position.set(0, 1.25, 3.35);
    camera.lookAt(0, 0.96, 0);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.0);
    key.position.set(3, 5, 4);
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    scene.add(key, hemi);

    const pedGeo = new THREE.CylinderGeometry(0.9, 1.0, 0.18, 24);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.35, metalness: 0.6 });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.y = -0.09;
    scene.add(ped);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (humanRef.current) {
        if (!dragRef.current.active) yawRef.current += 0.008;
        humanRef.current.group.rotation.y = yawRef.current;
      }
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      if (humanRef.current) {
        scene.remove(humanRef.current.group);
        humanRef.current.dispose();
      }
      pedGeo.dispose();
      pedMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (humanRef.current) {
      scene.remove(humanRef.current.group);
      humanRef.current.dispose();
    }
    const h = createArticulatedHuman({
      skinColor: draft.skinTone,
      shirtColor: draft.topColor,
      pantsColor: draft.bottomColor,
      hairColor: draft.hairColor,
      shoeColor: draft.shoeColor,
      custom: draft,
    });
    scene.add(h.group);
    humanRef.current = h;
  }, [draft]);

  const selectCloth = (id: string, price: number, slot: 'top' | 'bottom' | 'shoe', update: Partial<CharacterCustomization>) => {
    if (!ownedClothes.includes(id)) {
      if (!spendMoney(price, `Outfit: ${id}`)) return;
      unlockCloth(id);
      gameActions.playCash?.();
    }
    setDraft((prev) => ({ ...prev, ...update }));
    gameActions.playClick?.();
    void slot;
  };

  const toggleAccessory = (id: string, price: number, kind: 'sunglasses' | 'watch' | 'cap', capStyle?: CharacterCustomization['cap']) => {
    if (!ownedAccessories.includes(id)) {
      if (!spendMoney(price, `Accessory`)) return;
      unlockAccessory(id);
      gameActions.playCash?.();
    }
    if (kind === 'sunglasses') setDraft((p) => ({ ...p, sunglasses: !p.sunglasses }));
    else if (kind === 'watch') setDraft((p) => ({ ...p, watch: !p.watch }));
    else if (kind === 'cap' && capStyle) setDraft((p) => ({ ...p, cap: p.cap === capStyle ? 'none' : capStyle }));
    gameActions.playClick?.();
  };

  const applyAndClose = () => {
    setCustomization(draft);
    gameActions.applyCustomization?.(draft);
    gameActions.saveNow?.();
    setOverlay('none');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-2 sm:p-4">
      <div className="flex h-[min(92vh,620px)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-amber-500/40 bg-zinc-900 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4 py-2.5">
          <div className="flex items-center gap-2 font-black uppercase tracking-wider text-amber-300 text-sm">
            <User className="h-4 w-4" />
            Character Customization Studio
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded bg-emerald-950 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">
              ₹{money.toLocaleString('en-IN')}
            </span>
            <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
          {/* Live 3D Character Preview */}
          <div
            ref={hostRef}
            className="relative min-h-[200px] cursor-grab touch-none bg-zinc-950 md:col-span-5"
            onPointerDown={(e) => {
              dragRef.current.active = true;
              dragRef.current.lastX = e.clientX;
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              yawRef.current += (e.clientX - dragRef.current.lastX) * 0.015;
              dragRef.current.lastX = e.clientX;
            }}
            onPointerUp={() => { dragRef.current.active = false; }}
            onPointerLeave={() => { dragRef.current.active = false; }}
          >
            <div className="pointer-events-none absolute bottom-2 left-3 text-[10px] text-zinc-400">
              Drag to spin character
            </div>
          </div>

          {/* Options panel */}
          <div className="flex min-h-0 flex-col md:col-span-7">
            <div className="flex gap-1 border-b border-zinc-800 bg-zinc-950/60 p-2">
              {([
                { id: 'face', label: 'Face & Hair', Icon: User },
                { id: 'clothing', label: 'Clothing', Icon: Shirt },
                { id: 'accessories', label: 'Accessories', Icon: Sparkles },
              ] as const).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold ${
                    tab === id ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              {tab === 'face' && (
                <>
                  <div>
                    <div className="mb-1 font-bold text-zinc-300">Face Structure</div>
                    <div className="flex gap-1.5">
                      {FACE_PRESETS.map((f) => (
                        <button key={f.id} type="button" onClick={() => setDraft((p) => ({ ...p, facePreset: f.id }))} className={`flex-1 rounded border py-1.5 font-semibold ${draft.facePreset === f.id ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{f.label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 font-bold text-zinc-300">Skin Tone</div>
                    <div className="flex gap-2">
                      {SKIN_TONES.map((s) => (
                        <button key={s.id} type="button" title={s.label} onClick={() => setDraft((p) => ({ ...p, skinTone: s.hex }))} className={`h-7 w-7 rounded-full border-2 ${draft.skinTone === s.hex ? 'border-amber-300 scale-110' : 'border-zinc-700'}`} style={{ backgroundColor: `#${s.hex.toString(16).padStart(6, '0')}` }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 font-bold text-zinc-300">Hair Style &amp; Color</div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {HAIR_STYLES.map((h) => (
                        <button key={h.id} type="button" onClick={() => setDraft((p) => ({ ...p, hairStyle: h.id }))} className={`rounded border px-2.5 py-1 font-semibold ${draft.hairStyle === h.id ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{h.label}</button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      {HAIR_COLORS.map((hc) => (
                        <button key={hc.name} type="button" title={hc.name} onClick={() => setDraft((p) => ({ ...p, hairColor: hc.hex }))} className={`h-6 w-6 rounded-full border-2 ${draft.hairColor === hc.hex ? 'border-amber-300' : 'border-zinc-700'}`} style={{ backgroundColor: `#${hc.hex.toString(16).padStart(6, '0')}` }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 font-bold text-zinc-300">Beard</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {BEARD_STYLES.map((b) => (
                        <button key={b.id} type="button" onClick={() => setDraft((p) => ({ ...p, beardStyle: b.id }))} className={`rounded border py-1 font-semibold ${draft.beardStyle === b.id ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{b.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="mb-1 font-bold text-zinc-300">Moustache</div>
                      <div className="grid grid-cols-2 gap-1">
                        {MOUSTACHE_STYLES.map((m) => (
                          <button key={m.id} type="button" onClick={() => setDraft((p) => ({ ...p, moustacheStyle: m.id }))} className={`rounded border py-1 font-semibold ${draft.moustacheStyle === m.id ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{m.label}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 font-bold text-zinc-300">Eyebrows</div>
                      <div className="flex flex-col gap-1">
                        {EYEBROW_STYLES.map((eb) => (
                          <button key={eb.id} type="button" onClick={() => setDraft((p) => ({ ...p, eyebrowStyle: eb.id }))} className={`rounded border py-1 font-semibold ${draft.eyebrowStyle === eb.id ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-zinc-700 bg-zinc-950'}`}>{eb.label}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {tab === 'clothing' && (
                <>
                  <div>
                    <div className="mb-1 font-bold text-zinc-300">Fabric Color</div>
                    <div className="flex flex-wrap gap-2">
                      {FABRIC_COLORS.map((fc) => (
                        <button key={fc.name} type="button" title={fc.name} onClick={() => setDraft((p) => ({ ...p, topColor: fc.hex }))} className={`h-6 w-6 rounded-full border-2 ${draft.topColor === fc.hex ? 'border-amber-300 scale-110' : 'border-zinc-700'}`} style={{ backgroundColor: `#${fc.hex.toString(16).padStart(6, '0')}` }} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {CLOTHING_ITEMS.map((item) => {
                      const owned = ownedClothes.includes(item.id);
                      const isActive =
                        (item.outfit && draft.outfitType === item.outfit) ||
                        (item.bottom && draft.bottomType === item.bottom) ||
                        (item.shoe && draft.shoeType === item.shoe);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            selectCloth(item.id, item.price, item.slot, {
                              ...(item.outfit ? { outfitType: item.outfit, topColor: item.defaultColor } : {}),
                              ...(item.bottom ? { bottomType: item.bottom, bottomColor: item.defaultColor } : {}),
                              ...(item.shoe ? { shoeType: item.shoe, shoeColor: item.defaultColor } : {}),
                            })
                          }
                          className={`flex items-center justify-between rounded-md border px-2.5 py-2 text-left ${
                            isActive ? 'border-amber-400 bg-amber-500/15' : 'border-zinc-800 bg-zinc-950/70'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-white">{item.name}</div>
                            <div className="text-[10px] text-zinc-400">{item.hindiName}</div>
                          </div>
                          <span className={`text-[10px] font-bold ${owned ? 'text-emerald-400' : 'text-amber-300'}`}>
                            {owned ? 'OWNED' : `₹${item.price}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'accessories' && (
                <>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ACCESSORY_ITEMS.map((acc) => {
                      const owned = ownedAccessories.includes(acc.id);
                      const active =
                        (acc.kind === 'sunglasses' && draft.sunglasses) ||
                        (acc.kind === 'watch' && draft.watch) ||
                        (acc.kind === 'cap' && draft.cap === acc.capStyle);
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => toggleAccessory(acc.id, acc.price, acc.kind, acc.capStyle)}
                          className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-left ${
                            active ? 'border-amber-400 bg-amber-500/15' : 'border-zinc-800 bg-zinc-950/70'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-white">{acc.name}</div>
                            <div className="text-[10px] text-zinc-400">{acc.hindiName}</div>
                          </div>
                          <span className={`text-[10px] font-bold ${owned ? 'text-emerald-400' : 'text-amber-300'}`}>
                            {owned ? (active ? 'ON' : 'OFF') : `₹${acc.price}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Save outfit presets */}
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5">
                    <div className="mb-1.5 font-bold text-zinc-300">Save Outfit Preset</div>
                    <div className="flex gap-2">
                      <input value={outfitName} onChange={(e) => setOutfitName(e.target.value)} maxLength={16} className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-white" />
                      <button
                        type="button"
                        onClick={() => {
                          saveOutfitPreset(outfitName || 'Saved Look', draft);
                          gameActions.playClick?.();
                        }}
                        className="flex items-center gap-1 rounded bg-sky-600 px-3 py-1 text-xs font-bold text-white hover:bg-sky-500"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        Save
                      </button>
                    </div>
                    {savedOutfits.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {savedOutfits.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => setDraft({ ...o.config })}
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[10px] font-semibold text-zinc-200 hover:border-amber-400"
                          >
                            {o.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-800 bg-zinc-950 px-3 py-2.5">
              <button type="button" onClick={() => setOverlay('none')} className="rounded border border-zinc-700 bg-zinc-800 px-4 py-1.5 text-xs font-bold text-zinc-200">
                Cancel
              </button>
              <button type="button" onClick={applyAndClose} className="rounded bg-amber-500 px-5 py-1.5 text-xs font-extrabold uppercase text-zinc-950 hover:bg-amber-400">
                Apply Look
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
