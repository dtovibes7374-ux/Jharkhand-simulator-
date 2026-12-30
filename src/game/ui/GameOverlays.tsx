import {
  Briefcase,
  Car,
  CloudRain,
  Compass,
  LogOut,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  ShoppingBag,
  Sun,
  Target,
  User,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import {
  CAMERA_MODE_LABELS,
  gameActions,
  useGameStore,
  type CameraMode,
  type GraphicsQuality,
  type LanguageMode,
  type WeatherMode,
} from '../GameState';
import { VEHICLE_CATALOG } from '../vehicles/VehicleCatalog';
import { MISSIONS } from '../missions/MissionManager';
import {
  AndroidExportButton,
  DownloadInstallGameButton,
  PWAInstallButton,
} from '../pwa/PWAInstallButton';

export function MainMenuOverlay() {
  const screen = useGameStore((s) => s.screen);
  const overlay = useGameStore((s) => s.overlay);
  const hasSave = useGameStore((s) => s.hasSave);
  const playerName = useGameStore((s) => s.playerName);
  const houseName = useGameStore((s) => s.houseName);
  const setScreen = useGameStore((s) => s.setScreen);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const loadFromStorage = useGameStore((s) => s.loadFromStorage);
  const pushNotification = useGameStore((s) => s.pushNotification);

  if (screen !== 'menu' || overlay !== 'none') return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between p-4 sm:p-10 pointer-events-auto bg-gradient-to-t from-[#0d1117]/92 via-[#0d1117]/35 to-[#0d1117]/55">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-amber-400">
            Medininagar · Daltonganj · Palamu
          </p>
          <h1 className="font-display text-4xl sm:text-7xl font-extrabold tracking-tight text-white leading-none mt-1">
            JHARKHAND LIFE
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/90 mt-1 font-semibold uppercase tracking-widest">
            {playerName} · {houseName}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2">
          <DownloadInstallGameButton />
          <PWAInstallButton />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              gameActions.unlockAudio?.();
              gameActions.playClick?.();
              setScreen('playing');
            }}
            className="min-h-[48px] px-7 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-xl font-bold tracking-wide flex items-center gap-2 active:scale-95 transition-transform"
          >
            <Play className="w-5 h-5 fill-current" />
            START GAME
          </button>

          {hasSave && (
            <button
              type="button"
              onClick={() => {
                gameActions.unlockAudio?.();
                gameActions.playClick?.();
                const loaded = loadFromStorage();
                if (loaded) {
                  gameActions.restoreSave?.(loaded);
                  pushNotification('Save Game Loaded', 'success');
                }
                setScreen('playing');
              }}
              className="min-h-[48px] px-5 py-3 rounded-lg hud-surface-strong text-white hover:bg-white/15 text-sm font-semibold whitespace-nowrap"
            >
              CONTINUE
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setOverlay('profile')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-slate-100 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5">
            <User className="w-4 h-4 text-amber-400" />
            PROFILE
          </button>
          <button type="button" onClick={() => setOverlay('garage')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-slate-100 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5">
            <Car className="w-4 h-4 text-amber-400" />
            GARAGE
          </button>
          <button type="button" onClick={() => setOverlay('showroom')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-slate-100 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            SHOWROOM
          </button>
          <button type="button" onClick={() => setOverlay('jobs')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-slate-100 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-amber-400" />
            JOBS
          </button>
          <button type="button" onClick={() => setOverlay('settings')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-slate-100 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5">
            <SettingsIcon className="w-4 h-4 text-amber-400" />
            SETTINGS
          </button>
          <button type="button" onClick={() => setScreen('intro')} className="min-h-[42px] px-3.5 rounded-lg hud-surface text-red-300 hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1.5">
            <LogOut className="w-4 h-4" />
            EXIT
          </button>
        </div>
      </div>
    </div>
  );
}

export function PauseMenuOverlay() {
  const screen = useGameStore((s) => s.screen);
  const overlay = useGameStore((s) => s.overlay);
  const setScreen = useGameStore((s) => s.setScreen);
  const setOverlay = useGameStore((s) => s.setOverlay);

  if (screen !== 'paused' || overlay !== 'none') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="hud-surface-strong w-full max-w-sm rounded-xl p-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Pause className="w-5 h-5 text-amber-400" />
            Game Paused
          </h2>
          <button type="button" onClick={() => setScreen('playing')} className="min-h-[38px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white" aria-label="Resume">
            <X className="w-5 h-5" />
          </button>
        </div>

        <button type="button" onClick={() => { gameActions.playClick?.(); setScreen('playing'); }} className="min-h-[44px] rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm">
          Resume Game
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setOverlay('map')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><MapIcon className="w-4 h-4" />Map</button>
          <button type="button" onClick={() => setOverlay('garage')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><Car className="w-4 h-4" />Garage</button>
          <button type="button" onClick={() => setOverlay('missions')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><Target className="w-4 h-4" />Missions</button>
          <button type="button" onClick={() => setOverlay('jobs')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><Briefcase className="w-4 h-4" />Jobs</button>
          <button type="button" onClick={() => setOverlay('profile')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><User className="w-4 h-4" />Profile</button>
          <button type="button" onClick={() => setOverlay('settings')} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"><SettingsIcon className="w-4 h-4" />Settings</button>
        </div>

        <button type="button" onClick={() => gameActions.saveNow?.()} className="min-h-[42px] rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
          <Save className="w-4 h-4" />
          Save Game
        </button>

        <div className="grid grid-cols-1 gap-2">
          <AndroidExportButton compact />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
          <button type="button" onClick={() => { gameActions.resetGame?.(); setScreen('playing'); }} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-red-500/30 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1">
            <RotateCcw className="w-3.5 h-3.5" />
            New Game
          </button>
          <button type="button" onClick={() => { gameActions.playClick?.(); setScreen('menu'); }} className="min-h-[40px] rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold">
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

export function GarageModal() {
  const overlay = useGameStore((s) => s.overlay);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const currentVehicleType = useGameStore((s) => s.currentVehicleType);
  const setOverlay = useGameStore((s) => s.setOverlay);

  if (overlay !== 'garage') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4">
      <div className="hud-surface-strong w-full max-w-3xl rounded-xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Your Garage ({ownedVehicles.length})</h2>
            <p className="text-xs text-slate-300">Drive, customize paint &amp; decals, or install custom horns</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOverlay('horn_shop')} className="flex items-center gap-1 rounded-md bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500">
              <Volume2 className="w-3.5 h-3.5" />
              Horn Shop
            </button>
            <button type="button" onClick={() => setOverlay('showroom')} className="flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400">
              <ShoppingBag className="w-3.5 h-3.5" />
              Showroom
            </button>
            <button type="button" onClick={() => setOverlay('none')} className="min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white" aria-label="Close garage">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto">
          {ownedVehicles.map((type) => {
            const v = VEHICLE_CATALOG[type];
            if (!v) return null;
            const active = currentVehicleType === v.type;
            return (
              <div key={v.type} className="p-3 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{v.name}</div>
                  <div className="font-hindi text-xs text-amber-300">{v.hindiName}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                    Top {Math.round(v.maxSpeed * 3.6)} km/h · {v.fuelCapacity}L
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      gameActions.spawnVehicle?.(v.type);
                      setOverlay('vehicle_custom');
                    }}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300"
                    title="Customize"
                  >
                    <Wrench className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.spawnVehicle?.(v.type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      active ? 'bg-amber-500 text-slate-950' : 'bg-white/15 hover:bg-amber-500 hover:text-slate-950 text-white'
                    }`}
                  >
                    Drive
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

export function MissionsModal() {
  const overlay = useGameStore((s) => s.overlay);
  const activeMissionId = useGameStore((s) => s.activeMissionId);
  const completedMissions = useGameStore((s) => s.completedMissions);
  const level = useGameStore((s) => s.level);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const setScreen = useGameStore((s) => s.setScreen);

  if (overlay !== 'missions') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="hud-surface-strong w-full max-w-2xl rounded-xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Level 1–10 Missions</h2>
            <p className="text-xs text-slate-300 tabular-nums">{completedMissions.length} / {MISSIONS.length} Completed</p>
          </div>
          <button type="button" onClick={() => setOverlay('none')} className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white" aria-label="Close missions">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-2.5 overflow-y-auto">
          {MISSIONS.map((m) => {
            const done = completedMissions.includes(m.id);
            const active = activeMissionId === m.id;
            const locked = Boolean(m.minLevel && level < m.minLevel);
            return (
              <div key={m.id} className="p-3 rounded-lg bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span>{m.number}. {m.title}</span>
                    <span className="font-hindi text-xs font-normal text-amber-300">{m.hindiTitle}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{m.description}</p>
                  <p className="text-[11px] font-mono text-emerald-400 mt-1 tabular-nums">
                    ₹{m.reward.toLocaleString('en-IN')} · +{m.xpReward ?? 250} XP {done ? '· Done' : active ? '· Active' : locked ? `· Lv.${m.minLevel}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    gameActions.startMission?.(m.id);
                    setOverlay('none');
                    setScreen('playing');
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-700 disabled:text-zinc-400 text-slate-950 text-xs font-semibold whitespace-nowrap self-start sm:self-center"
                >
                  {locked ? `Lv.${m.minLevel}` : active ? 'Tracking' : done ? 'Replay' : 'Start'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SettingsModal() {
  const overlay = useGameStore((s) => s.overlay);
  const settings = useGameStore((s) => s.settings);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const setOverlay = useGameStore((s) => s.setOverlay);

  if (overlay !== 'settings') return null;

  const qualities: GraphicsQuality[] = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];
  const weathers: WeatherMode[] = ['clear', 'cloudy', 'rain', 'heavy_rain', 'fog', 'mist'];
  const langs: { id: LanguageMode; label: string }[] = [
    { id: 'both', label: 'Hindi + EN' },
    { id: 'hindi', label: 'Hindi' },
    { id: 'english', label: 'English' },
  ];

  const apply = (partial: Partial<typeof settings>) => {
    updateSettings(partial);
    window.setTimeout(() => gameActions.applySettings?.(), 10);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4">
      <div className="hud-surface-strong w-full max-w-lg rounded-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h2 className="font-display text-2xl font-bold text-white">Settings &amp; Audio Mixer</h2>
          <button type="button" onClick={() => setOverlay('none')} className="min-h-[38px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white" aria-label="Close settings">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3.5 overflow-y-auto text-sm">
          <div>
            <div className="text-xs text-slate-300 mb-1.5">Graphics Quality</div>
            <div className="grid grid-cols-4 gap-2">
              {qualities.map((q) => (
                <button key={q} type="button" onClick={() => apply({ graphics: q })} className={`py-2 rounded-lg text-xs font-semibold ${settings.graphics === q ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white'}`}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* 5-Channel Sound Mixer */}
          <div className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-amber-300">5-Channel Audio Mixer</span>
              <button type="button" onClick={() => apply({ muted: !settings.muted })} className="rounded-md bg-white/10 px-2 py-1 text-xs flex items-center gap-1 text-white">
                {settings.muted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
                {settings.muted ? 'Muted' : 'On'}
              </button>
            </div>
            {([
              { key: 'volume', label: 'Master Volume' },
              { key: 'engineVolume', label: 'Vehicle Engines & Horns' },
              { key: 'envVolume', label: 'Environment (Rain, Birds, Wind)' },
              { key: 'voiceVolume', label: 'NPC Hindi Voice' },
              { key: 'musicVolume', label: 'Menu Ambient Music' },
            ] as const).map((ch) => (
              <div key={ch.key}>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>{ch.label}</span>
                  <span className="font-mono tabular-nums">{Math.round(settings[ch.key] * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings[ch.key]}
                  onChange={(e) => apply({ [ch.key]: parseFloat(e.target.value), muted: false })}
                  className="w-full accent-amber-500 h-1.5"
                />
              </div>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Camera Sensitivity</span>
              <span className="font-mono tabular-nums">{settings.sensitivity.toFixed(1)}x</span>
            </div>
            <input type="range" min={0.5} max={2.0} step={0.1} value={settings.sensitivity} onChange={(e) => apply({ sensitivity: parseFloat(e.target.value) })} className="w-full accent-amber-500" />
          </div>

          <div>
            <div className="text-xs text-slate-300 mb-1.5 flex items-center gap-1.5"><Compass className="w-3.5 h-3.5 text-amber-400" />Camera Mode</div>
            <div className="grid grid-cols-2 gap-2">
              {([0, 1, 2, 3] as CameraMode[]).map((m) => (
                <button key={m} type="button" onClick={() => setCameraMode(m)} className={`py-2 px-2 rounded-lg text-xs font-medium ${cameraMode === m ? 'bg-amber-500 text-slate-950 font-semibold' : 'bg-white/10 text-white'}`}>
                  {CAMERA_MODE_LABELS[m]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-slate-300 mb-1.5 flex items-center gap-1"><CloudRain className="w-3.5 h-3.5 text-sky-400" />Weather</div>
              <div className="grid grid-cols-3 gap-1">
                {weathers.map((w) => (
                  <button key={w} type="button" onClick={() => gameActions.setWeatherNow?.(w)} className={`py-1.5 rounded text-[10px] font-semibold capitalize ${weather === w ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white'}`}>{w.replace('_', ' ')}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-300 mb-1.5 flex items-center gap-1"><Sun className="w-3.5 h-3.5 text-amber-400" />Time</div>
              <div className="grid grid-cols-3 gap-1">
                {[{ l: 'Day', h: 10 }, { l: 'Eve', h: 17.6 }, { l: 'Night', h: 21.5 }].map((p) => (
                  <button key={p.l} type="button" onClick={() => gameActions.setTimeNow?.(p.h)} className={`py-1.5 rounded text-[11px] font-semibold ${Math.abs(timeOfDay - p.h) < 1.5 ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white'}`}>{p.l}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <div className="text-xs text-slate-300 mb-1.5">Subtitle Language</div>
              <div className="grid grid-cols-3 gap-1">
                {langs.map((l) => (
                  <button key={l.id} type="button" onClick={() => apply({ language: l.id })} className={`py-1.5 rounded text-[11px] font-semibold ${settings.language === l.id ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white'}`}>{l.label}</button>
                ))}
              </div>
            </div>
            <div className="flex items-end">
              <button type="button" onClick={() => apply({ controlsVisible: !settings.controlsVisible })} className="py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white whitespace-nowrap">
                Touch: {settings.controlsVisible ? 'Shown' : 'Hidden'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="text-[11px] font-semibold text-slate-300">Install &amp; Android APK Export</span>
            <div className="flex flex-wrap items-center gap-2">
              <PWAInstallButton compact />
              <AndroidExportButton compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
