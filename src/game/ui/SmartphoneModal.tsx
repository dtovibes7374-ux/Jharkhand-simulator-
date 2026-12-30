import React, { useMemo, useRef, useState } from 'react';
import { JHARKHAND_DISTRICTS_24 } from '../city/Districts24';
import {
  Camera,
  Car,
  Check,
  ChevronLeft,
  Compass,
  Download,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  MapPin,
  Phone,
  Plane,
  Radio,
  RotateCcw,
  Settings,
  Trash2,
  User,
  Video,
  X,
  Briefcase,
} from 'lucide-react';
import {
  gameActions,
  liveInput,
  useGameStore,
  type MediaItem,
} from '../GameState';
import { LANDMARKS } from '../city/CityData';
import { STORE_CATALOG } from '../city/StoreCatalog';

type PhoneApp = 'home' | 'taxi' | 'instagram' | 'album' | 'contacts' | 'settings';

const SIM_DRIVERS = [
  { name: 'Raju Kumar', car: 'Yellow-Black Dzire Taxi', rating: '4.9', base: 120 },
  { name: 'Manoj Yadav', car: 'White Ertiga Tour', rating: '4.8', base: 180 },
  { name: 'Sandeep Singh', car: 'Scorpio Tourist SUV', rating: '4.9', base: 260 },
];

const CONTACTS = [
  { name: 'DTO Vibes Motors', role: 'Car & Truck Showroom', note: 'East Avenue, Medininagar', action: () => gameActions.setGpsDestination?.('DTO Vibes Motors', 184, 108) },
  { name: 'Chatra Tourist Desk', role: 'Itkhori · Kolhua · Waterfalls', note: 'Chatra Town Centre', action: () => gameActions.setGpsDestination?.('Chatra Town Centre', 500, 0) },
  { name: 'Sadar Hospital', role: 'Emergency & Pharmacy', note: 'Medininagar West', action: () => gameActions.setGpsDestination?.('Hospital', -96, 42) },
  { name: 'Auto Service Center', role: 'Engine · Tyre · Oil', note: 'East Avenue North', action: () => gameActions.setGpsDestination?.('Auto Service', 188, -124) },
  { name: 'Daltonganj Fashion House', role: 'Clothing & Trial Room', note: 'Main Market', action: () => gameActions.setGpsDestination?.('Fashion House', -22, -56.5) },
];

function formatGameTime(h: number): string {
  const hr = Math.floor(((h % 24) + 24) % 24);
  const min = Math.floor((h % 1) * 60);
  const ampm = hr >= 12 ? 'PM' : 'AM';
  const h12 = hr % 12 || 12;
  return `${h12}:${String(min).padStart(2, '0')} ${ampm}`;
}

export const SmartphoneModal: React.FC = () => {
  const overlay = useGameStore((s) => s.overlay);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const money = useGameStore((s) => s.money);
  const locationName = useGameStore((s) => s.locationName);
  const district = useGameStore((s) => s.district);
  const album = useGameStore((s) => s.album);
  const deleteMediaItem = useGameStore((s) => s.deleteMediaItem);
  const toggleFavoriteMedia = useGameStore((s) => s.toggleFavoriteMedia);
  const activeTaxi = useGameStore((s) => s.activeTaxi);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const playerName = useGameStore((s) => s.playerName);
  const activeProfileId = useGameStore((s) => s.activeProfileId);

  const [app, setApp] = useState<PhoneApp>('home');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [destId, setDestId] = useState<string>('itkhori_temple');
  const [driverIdx, setDriverIdx] = useState(0);

  const taxiDests = useMemo(
    () =>
      LANDMARKS.filter((l) => l.category !== 'expansion').map((l) => ({
        id: l.id,
        name: l.name,
        x: l.x,
        z: l.z,
        tag: l.district === 'chatra' ? 'CHATRA' : 'PALAMU',
      })),
    []
  );

  if (overlay !== 'phone') return null;

  const selectedDest = taxiDests.find((d) => d.id === destId) || taxiDests[0];
  const selectedDriver = SIM_DRIVERS[driverIdx] || SIM_DRIVERS[0];
  const estFare =
    selectedDriver.base +
    (selectedDest.tag === 'CHATRA' && district === 'palamu' ? 350 : 120);

  const closePhone = () => {
    setApp('home');
    setSelectedMedia(null);
    setOverlay('none');
  };

  const launchCamera = () => {
    setOverlay('none');
    gameActions.setPhoneCamera?.(true, 'rear', 1);
  };

  const launchDrone = () => {
    gameActions.startDrone?.();
  };

  const downloadMedia = (item: MediaItem) => {
    const a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = `jharkhand_life_${item.source}_${item.id}.${item.kind === 'video' ? 'webm' : 'jpg'}`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2">
      {/* iPhone 17 Pro Titanium Chassis */}
      <div className="relative flex h-[min(92vh,640px)] w-[min(94vw,320px)] flex-col overflow-hidden rounded-[44px] border-[6px] border-[#52525b] bg-[#09090b] shadow-2xl ring-2 ring-[#a1a1aa]/30">
        {/* Dynamic Island & Status Bar */}
        <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-bold text-white">
          <span>{formatGameTime(timeOfDay)}</span>
          <div className="flex h-5 w-20 items-center justify-center rounded-full bg-black ring-1 ring-white/10">
            <span className="h-2 w-2 rounded-full bg-slate-800" />
          </div>
          <span className="text-[10px] text-emerald-400">5G · 94%</span>
        </div>

        {/* App Header Bar */}
        {app !== 'home' && (
          <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/90 px-3 py-2">
            <button
              type="button"
              onClick={() => {
                setSelectedMedia(null);
                setApp('home');
              }}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-amber-400 hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" /> Home
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {app}
            </span>
            <button
              type="button"
              onClick={closePhone}
              className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Phone Screen Body */}
        <div className="flex-1 overflow-y-auto px-3.5 py-2.5 text-white">
          {app === 'home' && (
            <div className="flex h-full flex-col justify-between">
              <div>
                {/* Top Widget Card */}
                <div className="mb-3 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950/60 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        {district === 'chatra' ? 'Chatra District' : 'Palamu District'}
                      </div>
                      <div className="text-sm font-black text-white">{locationName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={closePhone}
                      className="rounded-full bg-white/10 p-1.5 text-zinc-200 hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[11px]">
                    <span className="text-zinc-300">{playerName}</span>
                    <span className="font-bold text-emerald-400">₹{money.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* App Icons Grid */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'drone', label: 'Drone', bg: 'bg-cyan-600', icon: Plane, onClick: launchDrone },
                    { id: 'taxi', label: 'Taxi', bg: 'bg-amber-500', icon: Car, onClick: () => setApp('taxi') },
                    { id: 'camera', label: 'Camera', bg: 'bg-zinc-700', icon: Camera, onClick: launchCamera },
                    { id: 'album', label: 'Album', bg: 'bg-rose-600', icon: ImageIcon, onClick: () => setApp('album') },
                    { id: 'instagram', label: 'Instagram', bg: 'bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600', icon: ExternalLink, onClick: () => setApp('instagram') },
                    { id: 'map', label: 'Maps', bg: 'bg-emerald-600', icon: MapPin, onClick: () => setOverlay('map') },
                    { id: 'jobs', label: 'Jobs', bg: 'bg-indigo-600', icon: Briefcase, onClick: () => setOverlay('jobs') },
                    { id: 'garage', label: 'Vehicles', bg: 'bg-blue-600', icon: Compass, onClick: () => setOverlay('garage') },
                    { id: 'contacts', label: 'Contacts', bg: 'bg-teal-600', icon: Phone, onClick: () => setApp('contacts') },
                    { id: 'settings', label: 'Settings', bg: 'bg-slate-600', icon: Settings, onClick: () => setApp('settings') },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onClick}
                        className="flex flex-col items-center gap-1 rounded-2xl p-1.5 transition hover:bg-white/5 active:scale-95"
                      >
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg ${item.bg}`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-[10px] font-semibold text-zinc-200">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dock Bar */}
              <div className="mt-3 flex items-center justify-around rounded-2xl border border-white/10 bg-zinc-900/90 px-2 py-2">
                <button type="button" onClick={launchCamera} className="rounded-xl bg-zinc-800 p-2 text-white">
                  <Camera className="h-4 w-4" />
                </button>
                <button type="button" onClick={launchDrone} className="rounded-xl bg-cyan-600 p-2 text-white">
                  <Plane className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setApp('taxi')} className="rounded-xl bg-amber-500 p-2 text-black">
                  <Car className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setApp('album')} className="rounded-xl bg-rose-600 p-2 text-white">
                  <ImageIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {app === 'taxi' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[10px] text-amber-200">
                Simulated in-game NPC Taxi Dispatch — book a ride anywhere across Palamu &amp; Chatra.
              </div>

              {!activeTaxi ? (
                <>
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase text-zinc-400">Pickup Location</label>
                    <div className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-semibold text-emerald-300">
                      {locationName}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase text-zinc-400">Destination</label>
                    <select
                      value={destId}
                      onChange={(e) => setDestId(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-zinc-900 px-2.5 py-2 text-xs text-white"
                    >
                      {taxiDests.map((d) => (
                        <option key={d.id} value={d.id}>
                          [{d.tag}] {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase text-zinc-400">Select Available NPC Driver</div>
                    {SIM_DRIVERS.map((drv, i) => (
                      <button
                        key={drv.name}
                        type="button"
                        onClick={() => setDriverIdx(i)}
                        className={`flex w-full items-center justify-between rounded-xl border p-2 text-left text-xs ${
                          driverIdx === i ? 'border-amber-400 bg-amber-500/15' : 'border-white/10 bg-zinc-900'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-white">{drv.name} ★ {drv.rating}</div>
                          <div className="text-[10px] text-zinc-400">{drv.car}</div>
                        </div>
                        <span className="font-bold text-emerald-400">
                          ₹{drv.base + (selectedDest.tag === 'CHATRA' && district === 'palamu' ? 350 : 120)}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      gameActions.requestTaxi?.(
                        selectedDest.name,
                        selectedDest.x,
                        selectedDest.z,
                        selectedDriver.name,
                        selectedDriver.car,
                        estFare
                      )
                    }
                    className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-black uppercase text-black"
                  >
                    Book Taxi · ₹{estFare}
                  </button>
                </>
              ) : (
                <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-zinc-900 p-3">
                  <div className="text-[10px] font-bold uppercase text-amber-400">
                    Stage: {activeTaxi.stage}
                  </div>
                  <div className="text-sm font-black">{activeTaxi.driverName}</div>
                  <div className="text-xs text-zinc-300">{activeTaxi.vehicleLabel}</div>
                  <div className="rounded-lg bg-black/40 p-2 text-[11px] text-zinc-300">
                    <div>From: {activeTaxi.pickupLabel}</div>
                    <div>To: {activeTaxi.destLabel}</div>
                    <div className="mt-1 font-bold text-emerald-400">Fare: ₹{activeTaxi.fare} · ~{activeTaxi.etaSec}s</div>
                  </div>
                  {activeTaxi.stage === 'requested' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => gameActions.respondTaxi?.(true)}
                        className="flex items-center justify-center gap-1 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-black"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => gameActions.respondTaxi?.(false)}
                        className="flex items-center justify-center gap-1 rounded-xl bg-rose-600 py-2 text-xs font-bold text-white"
                      >
                        <X className="h-3.5 w-3.5" /> Decline
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => gameActions.cancelTaxi?.()}
                    className="w-full rounded-xl border border-white/15 py-1.5 text-[11px] font-semibold text-zinc-300"
                  >
                    Cancel Ride
                  </button>
                </div>
              )}
            </div>
          )}

          {app === 'instagram' && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-pink-500/30 bg-gradient-to-br from-purple-950/60 via-zinc-900 to-amber-950/40 p-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600">
                <ExternalLink className="h-8 w-8 text-white" />
              </div>
              <div>
                <div className="text-base font-black text-white">@dto_vibes</div>
                <div className="text-xs text-zinc-300">Official DTO Vibes Instagram</div>
              </div>
              <p className="text-[11px] text-zinc-400">
                Opens the official Instagram profile directly in your browser. No game password or login is required.
              </p>
              <a
                href="https://instagram.com/dto_vibes"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 py-2.5 text-xs font-black text-white"
              >
                Open Instagram <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {app === 'album' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>Profile Album ({album.length}/20)</span>
                <span className="text-[10px] text-amber-400">ID: {activeProfileId.slice(0, 10)}</span>
              </div>
              {selectedMedia ? (
                <div className="space-y-2">
                  <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                    {selectedMedia.kind === 'video' ? (
                      <video src={selectedMedia.dataUrl} controls className="w-full" />
                    ) : (
                      <img src={selectedMedia.dataUrl} alt={selectedMedia.location} className="w-full object-cover" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-white">{selectedMedia.location}</div>
                  <div className="text-[10px] text-zinc-400">
                    {selectedMedia.source.toUpperCase()} · {new Date(selectedMedia.createdAt).toLocaleString()}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFavoriteMedia(selectedMedia.id)}
                      className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold ${
                        selectedMedia.favorite ? 'bg-rose-600 text-white' : 'bg-zinc-800 text-zinc-200'
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" /> Fav
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadMedia(selectedMedia)}
                      className="flex items-center justify-center gap-1 rounded-lg bg-sky-600 py-1.5 text-[11px] font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMediaItem(selectedMedia.id);
                        setSelectedMedia(null);
                      }}
                      className="flex items-center justify-center gap-1 rounded-lg bg-zinc-800 py-1.5 text-[11px] font-bold text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Del
                    </button>
                  </div>
                </div>
              ) : album.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-6 text-center text-xs text-zinc-400">
                  No photos yet. Launch the Camera or Drone app to capture real 3D shots of Palamu &amp; Chatra!
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {album.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMedia(m)}
                      className="group relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900 text-left"
                    >
                      {m.kind === 'video' ? (
                        <div className="flex h-20 items-center justify-center bg-zinc-800 text-sky-400">
                          <Video className="h-6 w-6" />
                        </div>
                      ) : (
                        <img src={m.dataUrl} alt={m.location} className="h-20 w-full object-cover" />
                      )}
                      <div className="px-1.5 py-1 text-[9px] font-semibold text-zinc-200 truncate">
                        {m.source === 'drone' ? '🚁 ' : '📷 '}
                        {m.location}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {app === 'contacts' && (
            <div className="space-y-2">
              {CONTACTS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    c.action();
                    closePhone();
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-zinc-900 p-2.5 text-left hover:border-amber-400/40"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600/30 text-teal-300">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{c.name}</div>
                      <div className="text-[10px] text-zinc-400">{c.role}</div>
                    </div>
                  </div>
                  <MapPin className="h-4 w-4 text-amber-400" />
                </button>
              ))}
              <div className="pt-2 text-[10px] font-bold uppercase text-zinc-500">All 12 City Stores</div>
              {STORE_CATALOG.slice(0, 6).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    gameActions.setGpsDestination?.(st.name, st.x, st.z);
                    closePhone();
                  }}
                  className="flex w-full items-center justify-between rounded-lg bg-zinc-900/70 px-2.5 py-1.5 text-[11px] text-zinc-200"
                >
                  <span>{st.name}</span>
                  <span className="text-[9px] text-emerald-400">GPS</span>
                </button>
              ))}
            </div>
          )}

          {app === 'settings' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                <div className="mb-1.5 font-bold text-amber-400">Graphics Quality</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['LOW', 'MEDIUM', 'HIGH'] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        updateSettings({ graphics: q });
                        gameActions.applySettings?.();
                      }}
                      className={`rounded-lg py-1.5 text-[10px] font-bold ${
                        settings.graphics === q ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                <div className="mb-1 flex justify-between">
                  <span>Master Volume</span>
                  <span>{Math.round(settings.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.volume}
                  onChange={(e) => {
                    updateSettings({ volume: Number(e.target.value) });
                    gameActions.applySettings?.();
                  }}
                  className="w-full"
                />
              </div>
              <button
                type="button"
                onClick={() => setOverlay('settings')}
                className="w-full rounded-xl bg-white/10 py-2 text-xs font-bold text-white"
              >
                Open Full Settings Menu
              </button>
              <div className="rounded-xl border border-white/10 bg-zinc-900 p-2.5 text-[10px] text-zinc-400">
                Data &amp; Privacy: Saves, photos, and profiles are stored locally offline on this device (localStorage). Camera/Drone captures use the in-game 3D scene canvas — your real device camera is never accessed without permission.
              </div>
            </div>
          )}
        </div>

        {/* Home Indicator Bar */}
        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={() => {
              if (app !== 'home') setApp('home');
              else closePhone();
            }}
            className="h-1.5 w-28 rounded-full bg-white/60 hover:bg-white"
            aria-label="Phone Home Bar"
          />
        </div>
      </div>
    </div>
  );
};

// Lightweight live floating overlay for Drone Flight Mode & Phone Camera Viewfinder
export const CameraAndDroneHUD: React.FC = () => {
  const droneActive = useGameStore((s) => s.droneActive);
  const droneAltitude = useGameStore((s) => s.droneAltitude);
  const droneBattery = useGameStore((s) => s.droneBattery);
  const droneSignal = useGameStore((s) => s.droneSignal);
  const droneOverviewActive = useGameStore((s) => s.droneOverviewActive);
  const showDroneHud = useGameStore((s) => s.settings.uiVisibility.droneHud);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const phoneCameraActive = useGameStore((s) => s.phoneCameraActive);
  const phoneCameraFacing = useGameStore((s) => s.phoneCameraFacing);
  const phoneCameraZoom = useGameStore((s) => s.phoneCameraZoom);
  const recordingVideo = useGameStore((s) => s.recordingVideo);
  const locationName = useGameStore((s) => s.locationName);

  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [districtPickerOpen, setDistrictPickerOpen] = useState(false);

  const touchState = useRef<{
    active: boolean;
    x: number;
    y: number;
    pinchDist: number | null;
  }>({ active: false, x: 0, y: 0, pinchDist: null });

  const selectedDistrict = useMemo(
    () => JHARKHAND_DISTRICTS_24.find((d) => d.id === selectedDistrictId) ?? null,
    [selectedDistrictId]
  );

  if (droneActive) {
    return (
      <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-3 sm:p-4">
        {/* Full-screen gesture layer: 1-finger swipe yaw/pitch, 2-finger pinch zoom */}
        <div
          className="pointer-events-auto fixed inset-0 touch-none"
          aria-label="Drone touch camera surface"
          onTouchStart={(e) => {
            if (e.touches.length === 2) {
              const dx = e.touches[0].clientX - e.touches[1].clientX;
              const dy = e.touches[0].clientY - e.touches[1].clientY;
              touchState.current.pinchDist = Math.hypot(dx, dy);
              touchState.current.active = false;
            } else if (e.touches.length === 1) {
              touchState.current.active = true;
              touchState.current.x = e.touches[0].clientX;
              touchState.current.y = e.touches[0].clientY;
              touchState.current.pinchDist = null;
            }
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 2) {
              const dx = e.touches[0].clientX - e.touches[1].clientX;
              const dy = e.touches[0].clientY - e.touches[1].clientY;
              const dist = Math.hypot(dx, dy);
              if (touchState.current.pinchDist !== null) {
                liveInput.droneZoomDelta += (dist - touchState.current.pinchDist) * 0.0045;
              }
              touchState.current.pinchDist = dist;
            } else if (e.touches.length === 1 && touchState.current.active) {
              const dx = e.touches[0].clientX - touchState.current.x;
              const dy = e.touches[0].clientY - touchState.current.y;
              touchState.current.x = e.touches[0].clientX;
              touchState.current.y = e.touches[0].clientY;
              liveInput.droneYawDelta += dx;
              liveInput.dronePitchDelta += dy;
            }
          }}
          onTouchEnd={() => {
            touchState.current.active = false;
            touchState.current.pinchDist = null;
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') {
              touchState.current.active = true;
              touchState.current.x = e.clientX;
              touchState.current.y = e.clientY;
            }
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse' && touchState.current.active) {
              liveInput.droneYawDelta += e.clientX - touchState.current.x;
              liveInput.dronePitchDelta += e.clientY - touchState.current.y;
              touchState.current.x = e.clientX;
              touchState.current.y = e.clientY;
            }
          }}
          onPointerUp={() => {
            touchState.current.active = false;
          }}
          onWheel={(e) => {
            liveInput.droneZoomDelta += -e.deltaY * 0.0012;
          }}
        />

        {/* Top bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          {showDroneHud && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-cyan-400/50 bg-slate-950/85 px-3 py-1.5 text-[11px] font-bold text-cyan-300">
              <Radio className="h-3.5 w-3.5" />
              <span>DRONE 360°</span>
              <span className="text-white">ALT {droneAltitude}m</span>
              <span className="text-emerald-400">BAT {droneBattery}%</span>
              <span className="text-amber-300">SIG {droneSignal}%</span>
            </div>
          )}

          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !districtPickerOpen;
                setDistrictPickerOpen(next);
                gameActions.setDroneOverview?.(next);
              }}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-black shadow ${
                droneOverviewActive || districtPickerOpen
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-white/20 bg-slate-950/85 text-white'
              }`}
            >
              24 Districts
            </button>
            <button
              type="button"
              onClick={() => gameActions.resetDroneView?.()}
              className="rounded-xl border border-white/20 bg-slate-950/85 px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              Reset View
            </button>
            <button
              type="button"
              onClick={() => {
                gameActions.stopDrone?.();
                setOverlay('map');
              }}
              className="rounded-xl border border-amber-400/40 bg-slate-950/85 px-2.5 py-1.5 text-[11px] font-bold text-amber-300"
            >
              Full Map
            </button>
            <button
              type="button"
              onClick={() => gameActions.stopDrone?.()}
              className="rounded-xl bg-rose-600 px-3 py-1.5 text-[11px] font-black text-white shadow"
            >
              EXIT DRONE
            </button>
          </div>
        </div>

        {/* 24-District Aerial Drawer */}
        {districtPickerOpen && (
          <div className="pointer-events-auto relative z-10 mt-2 max-h-[42vh] w-full max-w-md overflow-y-auto rounded-2xl border border-cyan-400/40 bg-slate-950/92 p-3 text-white shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs font-black tracking-wide text-cyan-300">
                JHARKHAND 24 DISTRICTS — AERIAL FLY-TO
              </div>
              <button
                type="button"
                onClick={() => {
                  setDistrictPickerOpen(false);
                  gameActions.setDroneOverview?.(true);
                }}
                className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200"
              >
                Back to Overview
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {JHARKHAND_DISTRICTS_24.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedDistrictId(d.id);
                    gameActions.flyDroneToDistrict?.(d.id);
                  }}
                  className={`rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                    selectedDistrictId === d.id
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
            {selectedDistrict && (
              <div className="mt-2.5 rounded-xl border border-white/10 bg-black/50 p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-amber-300">
                      {selectedDistrict.name} · {selectedDistrict.hindiName}
                    </div>
                    <div className="text-[10px] text-slate-400">{selectedDistrict.division} Division</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      gameActions.stopDrone?.();
                      gameActions.teleportPlayer?.(
                        selectedDistrict.spawnX,
                        selectedDistrict.spawnZ,
                        selectedDistrict.spawnYaw
                      );
                    }}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-black text-white"
                  >
                    Enter District
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-slate-300">{selectedDistrict.description}</p>
              </div>
            )}
          </div>
        )}

        {/* Bottom controls */}
        {showDroneHud && (
          <div className="relative z-10 flex items-end justify-between gap-2">
            {/* Touch Drone Flight Pad */}
            <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-black/60 p-2">
              <div />
              <button
                type="button"
                onPointerDown={() => (liveInput.droneY = 1)}
                onPointerUp={() => (liveInput.droneY = 0)}
                onPointerLeave={() => (liveInput.droneY = 0)}
                className="h-9 w-9 rounded-lg bg-white/15 text-[10px] font-black text-white"
              >
                FWD
              </button>
              <div />
              <button
                type="button"
                onPointerDown={() => (liveInput.droneX = -1)}
                onPointerUp={() => (liveInput.droneX = 0)}
                onPointerLeave={() => (liveInput.droneX = 0)}
                className="h-9 w-9 rounded-lg bg-white/15 text-[10px] font-black text-white"
              >
                L
              </button>
              <button
                type="button"
                onPointerDown={() => (liveInput.droneY = -1)}
                onPointerUp={() => (liveInput.droneY = 0)}
                onPointerLeave={() => (liveInput.droneY = 0)}
                className="h-9 w-9 rounded-lg bg-white/15 text-[10px] font-black text-white"
              >
                BCK
              </button>
              <button
                type="button"
                onPointerDown={() => (liveInput.droneX = 1)}
                onPointerUp={() => (liveInput.droneX = 0)}
                onPointerLeave={() => (liveInput.droneX = 0)}
                className="h-9 w-9 rounded-lg bg-white/15 text-[10px] font-black text-white"
              >
                R
              </button>
            </div>

            {/* Shutter + Video + Altitude + Zoom */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-black/65 px-2.5 py-2">
              <button
                type="button"
                onPointerDown={() => (liveInput.droneAlt = 1)}
                onPointerUp={() => (liveInput.droneAlt = 0)}
                onPointerLeave={() => (liveInput.droneAlt = 0)}
                className="rounded-lg bg-white/15 px-2.5 py-2 text-[10px] font-bold text-white"
              >
                UP
              </button>
              <button
                type="button"
                onPointerDown={() => (liveInput.droneAlt = -1)}
                onPointerUp={() => (liveInput.droneAlt = 0)}
                onPointerLeave={() => (liveInput.droneAlt = 0)}
                className="rounded-lg bg-white/15 px-2.5 py-2 text-[10px] font-bold text-white"
              >
                DN
              </button>
              <button
                type="button"
                onClick={() => (liveInput.droneZoomDelta += 0.25)}
                className="rounded-lg bg-white/15 px-2 py-2 text-[10px] font-bold text-cyan-200"
              >
                +Z
              </button>
              <button
                type="button"
                onClick={() => (liveInput.droneZoomDelta -= 0.25)}
                className="rounded-lg bg-white/15 px-2 py-2 text-[10px] font-bold text-cyan-200"
              >
                -Z
              </button>
              <button
                type="button"
                onClick={() => gameActions.captureGamePhoto?.('drone')}
                className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-white bg-cyan-500 text-black"
                aria-label="Capture Drone Photo"
              >
                <Camera className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => gameActions.toggleVideoRecording?.('drone')}
                className={`rounded-full px-3 py-2 text-[10px] font-black ${
                  recordingVideo ? 'bg-rose-600 text-white' : 'bg-white/20 text-white'
                }`}
              >
                {recordingVideo ? 'STOP' : 'REC'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phoneCameraActive) {
    return (
      <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-4">
        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-black/70 px-3 py-1 text-xs font-bold text-white">
            {phoneCameraFacing === 'selfie' ? 'SELFIE' : 'REAR'} · {locationName}
          </div>
          <button
            type="button"
            onClick={() => gameActions.setPhoneCamera?.(false)}
            className="pointer-events-auto rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-black text-white"
          >
            CLOSE CAM
          </button>
        </div>

        <div className="flex items-center justify-center gap-3">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/20 bg-black/75 px-4 py-2">
            <button
              type="button"
              onClick={() =>
                gameActions.setPhoneCamera?.(true, phoneCameraFacing === 'rear' ? 'selfie' : 'rear')
              }
              className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Flip
            </button>
            <button
              type="button"
              onClick={() => gameActions.setPhoneCamera?.(true, phoneCameraFacing, phoneCameraZoom >= 2.5 ? 1 : phoneCameraZoom + 0.5)}
              className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-amber-300"
            >
              {phoneCameraZoom.toFixed(1)}x
            </button>
            <button
              type="button"
              onClick={() => gameActions.captureGamePhoto?.('camera', phoneCameraFacing)}
              className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-white text-black"
              aria-label="Take Photo"
            >
              <Camera className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => gameActions.toggleVideoRecording?.('camera')}
              className={`rounded-full px-3 py-1.5 text-xs font-black ${
                recordingVideo ? 'bg-rose-600 text-white' : 'bg-white/20 text-white'
              }`}
            >
              {recordingVideo ? 'STOP' : 'REC'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
