import { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Home,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { gameActions, useGameStore, type PlayerProfileMeta } from '../GameState';
import { AndroidExportButton, PWAInstallButton } from '../pwa/PWAInstallButton';

const AVATAR_BADGES = [
  { bg: 'from-amber-500 to-orange-700', tag: 'PRO' },
  { bg: 'from-sky-500 to-blue-700', tag: 'EXP' },
  { bg: 'from-emerald-500 to-teal-700', tag: 'VIP' },
  { bg: 'from-purple-500 to-indigo-700', tag: 'RDR' },
];

const CHAR_PRESETS: { id: PlayerProfileMeta['characterPreset']; label: string }[] = [
  { id: 'urban', label: 'Urban Driver' },
  { id: 'royal', label: 'Desi Kurta' },
  { id: 'rider', label: 'Biker Jacket' },
  { id: 'casual', label: 'City Casual' },
];

export function IntroOverlay() {
  const setScreen = useGameStore((s) => s.setScreen);
  const [stage, setStage] = useState(0); // 0 black -> 1 landscape -> 2 logo -> 3 ready

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage(1), 500);
    const t2 = window.setTimeout(() => setStage(2), 1400);
    const t3 = window.setTimeout(() => setStage(3), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const finishIntro = () => {
    gameActions.unlockAudio?.();
    gameActions.playClick?.();
    setScreen('login');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center transition-colors duration-1000"
      style={{
        backgroundColor: stage === 0 ? '#000000' : 'rgba(5, 12, 18, 0.42)',
      }}
    >
      {/* Subtle landscape vignette */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.72) 100%)',
        }}
      />

      {/* Quick Install & Android Export on Intro screen */}
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
        <PWAInstallButton compact />
        <AndroidExportButton compact />
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute right-4 top-4 z-10 rounded-md border border-amber-400/40 bg-zinc-950/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200 hover:bg-zinc-900"
      >
        Skip Intro
      </button>

      {/* 3D Metallic Silver & Golden Logo */}
      <div
        className="relative z-10 flex flex-col items-center px-6 text-center transition-all duration-700"
        style={{
          opacity: stage >= 2 ? 1 : 0,
          transform: stage >= 2 ? 'translateY(0) scale(1)' : 'translateY(18px) scale(0.95)',
        }}
      >
        <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.42em] text-amber-300/90">
          Medininagar · Palamu · Jharkhand
        </div>

        {/* Official stylized metallic crest SVG */}
        <svg viewBox="0 0 640 120" className="w-[min(86vw,560px)] drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)]">
          <defs>
            <linearGradient id="metalSilver" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="46%" stopColor="#cbd5e1" />
              <stop offset="54%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#f1f5f9" />
            </linearGradient>
            <linearGradient id="metalGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path d="M24 98 L160 72 L240 88 L320 64 L410 86 L490 70 L616 98" stroke="url(#metalGold)" strokeWidth="2.5" fill="none" opacity="0.7" />
          <text
            x="320"
            y="66"
            textAnchor="middle"
            fill="url(#metalSilver)"
            stroke="#0f172a"
            strokeWidth="3"
            paintOrder="stroke"
            style={{
              fontFamily: '"Barlow Condensed", "Impact", sans-serif',
              fontWeight: 900,
              fontSize: '74px',
              letterSpacing: '6px',
            }}
          >
            JHARKHAND LIFE
          </text>
          <text
            x="320"
            y="104"
            textAnchor="middle"
            fill="url(#metalGold)"
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontWeight: 800,
              fontSize: '18px',
              letterSpacing: '7px',
            }}
          >
            REAL OPEN WORLD SIMULATOR
          </text>
        </svg>

        <div
          className="mt-7 transition-opacity duration-500"
          style={{ opacity: stage >= 3 ? 1 : 0 }}
        >
          <button
            type="button"
            onClick={finishIntro}
            className="flex items-center gap-2 rounded-lg border-2 border-amber-300/80 bg-gradient-to-b from-amber-500 to-amber-700 px-8 py-3 text-base font-extrabold uppercase tracking-[0.22em] text-zinc-950 shadow-[0_8px_24px_rgba(245,158,11,0.38)] transition hover:brightness-110 active:scale-95"
          >
            Press To Start
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function LoginProfileModal() {
  const profiles = useGameStore((s) => s.profiles);
  const activeProfileId = useGameStore((s) => s.activeProfileId);
  const selectProfile = useGameStore((s) => s.selectProfile);
  const createProfile = useGameStore((s) => s.createProfile);
  const updateActiveProfile = useGameStore((s) => s.updateActiveProfile);
  const deleteProfile = useGameStore((s) => s.deleteProfile);
  const setScreen = useGameStore((s) => s.setScreen);
  const setLoadingPct = useGameStore((s) => s.setLoadingPct);

  const [mode, setMode] = useState<'select' | 'create' | 'edit'>('select');
  const active = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const [name, setName] = useState(active?.name || '');
  const [houseName, setHouseName] = useState(active?.houseName || '');
  const [societyName, setSocietyName] = useState(active?.societyName || 'SHANTI NIKETAN SOCIETY');
  const [avatarId, setAvatarId] = useState(active?.avatarId ?? 1);
  const [preset, setPreset] = useState<PlayerProfileMeta['characterPreset']>(active?.characterPreset ?? 'casual');

  const openEdit = (p: PlayerProfileMeta) => {
    selectProfile(p.id);
    setName(p.name);
    setHouseName(p.houseName);
    setSocietyName(p.societyName);
    setAvatarId(p.avatarId);
    setPreset(p.characterPreset);
    setMode('edit');
  };

  const openCreate = () => {
    setName('');
    setHouseName('');
    setSocietyName('MEDININAGAR CITY');
    setAvatarId(2);
    setPreset('urban');
    setMode('create');
  };

  const enterLoading = (profileId?: string) => {
    gameActions.unlockAudio?.();
    gameActions.playClick?.();
    const id = profileId || activeProfileId;
    const saved = selectProfile(id);
    if (saved) {
      gameActions.restoreSave?.(saved);
    } else {
      const p = useGameStore.getState().profiles.find((x) => x.id === id);
      if (p) {
        gameActions.refreshHouseSign?.(p.houseName, p.societyName);
        gameActions.applyCustomization?.(useGameStore.getState().customization);
      }
    }
    setLoadingPct(0);
    setScreen('loading');
  };

  const handleSaveForm = () => {
    if (!name.trim()) return;
    if (mode === 'create') {
      const created = createProfile({
        name: name.trim(),
        playerType: 'Explorer',
        houseName: houseName.trim() || `${name.trim()} HOUSE`,
        societyName: societyName.trim() || 'MEDININAGAR CITY',
        avatarId,
        characterPreset: preset,
      });
      gameActions.refreshHouseSign?.(created.houseName, created.societyName);
      setMode('select');
    } else {
      updateActiveProfile({
        name: name.trim(),
        houseName: houseName.trim() || `${name.trim()} HOUSE`,
        societyName: societyName.trim() || 'MEDININAGAR CITY',
        avatarId,
        characterPreset: preset,
      });
      setMode('select');
    }
    gameActions.playClick?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-3">
      <div className="w-full max-w-2xl rounded-xl border border-amber-500/40 bg-zinc-900/95 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2.5">
          <div>
            <h2 className="text-lg font-extrabold tracking-wide text-amber-300">
              {mode === 'select' ? 'SELECT PLAYER PROFILE' : mode === 'create' ? 'CREATE NEW PROFILE' : 'EDIT PLAYER PROFILE'}
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              Separate offline saves per account. Normal players start fresh (owner account stays isolated).
            </div>
          </div>
          {mode !== 'select' && (
            <button
              type="button"
              onClick={() => setMode('select')}
              className="rounded-md bg-zinc-800 p-1.5 text-zinc-300 hover:bg-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {mode === 'select' ? (
          <>
            <div className="grid max-h-[54vh] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2">
              {profiles.map((p) => {
                const badge = AVATAR_BADGES[p.avatarId % AVATAR_BADGES.length];
                const selected = p.id === activeProfileId;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      gameActions.playClick?.();
                      selectProfile(p.id);
                    }}
                    className={`cursor-pointer rounded-lg border p-3 transition ${
                      selected
                        ? 'border-amber-400 bg-zinc-800/95'
                        : 'border-zinc-700 bg-zinc-950/60 hover:border-zinc-500'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${badge.bg} text-xs font-black text-white`}
                      >
                        {badge.tag}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-extrabold text-white">{p.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                                p.role === 'owner'
                                  ? 'bg-amber-500/25 text-amber-300 border border-amber-400/40'
                                  : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                              }`}
                            >
                              {p.role === 'owner' ? 'OWNER · DTO' : 'PLAYER'}
                            </span>
                            {selected && <Check className="h-4 w-4 shrink-0 text-amber-400" />}
                          </div>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-emerald-300">
                          <Home className="h-3 w-3 shrink-0" />
                          {p.houseName}
                        </div>
                        <div className="truncate text-[10px] uppercase tracking-wider text-zinc-400">
                          {p.societyName}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          enterLoading(p.id);
                        }}
                        className="flex-1 rounded-md bg-amber-500 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                      >
                        PLAY
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(p);
                        }}
                        className="flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-700"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      {p.role !== 'owner' && profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteProfile(p.id);
                          }}
                          title="Delete player profile"
                          aria-label={`Delete ${p.name}`}
                          className="flex items-center justify-center rounded-md border border-red-900/60 bg-red-950/60 px-2 py-1.5 text-xs text-red-300 hover:bg-red-900/70"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={openCreate}
                className="flex min-h-[106px] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-600 bg-zinc-950/40 p-3 text-zinc-300 hover:border-amber-400 hover:text-amber-300"
              >
                <Plus className="h-6 w-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Add New Player</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center gap-2">
                <PWAInstallButton compact />
                <AndroidExportButton compact />
              </div>
              <button
                type="button"
                onClick={() => enterLoading()}
                className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 text-sm font-extrabold uppercase tracking-wider text-zinc-950 hover:brightness-110"
              >
                Continue as {active?.name}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="text-xs">
                <span className="mb-1 block font-semibold text-zinc-300">Player Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={24}
                  placeholder="Enter player name"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
              <label className="text-xs">
                <span className="mb-1 block font-semibold text-zinc-300">Personal House Name</span>
                <input
                  value={houseName}
                  onChange={(e) => setHouseName(e.target.value)}
                  maxLength={28}
                  placeholder="e.g. ABHISHA GAMING HOUSE"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                />
              </label>
            </div>
            <label className="block text-xs">
              <span className="mb-1 block font-semibold text-zinc-300">Society / Colony Name</span>
              <input
                value={societyName}
                onChange={(e) => setSocietyName(e.target.value)}
                maxLength={28}
                placeholder="e.g. SHANTI NIKETAN SOCIETY"
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {['SHANTI NIKETAN SOCIETY', 'PALAMU RESIDENCY', 'MEDININAGAR CITY', 'SAVI CHOWK ENCLAVE'].map(
                  (soc) => (
                    <button
                      key={soc}
                      type="button"
                      onClick={() => setSocietyName(soc)}
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                        societyName.toUpperCase() === soc
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {soc}
                    </button>
                  )
                )}
              </div>
            </label>
            <div>
              <span className="mb-1 block text-xs font-semibold text-zinc-300">Avatar Badge</span>
              <div className="flex gap-2">
                {AVATAR_BADGES.map((b, i) => (
                  <button
                    key={b.tag}
                    type="button"
                    onClick={() => setAvatarId(i)}
                    className={`flex h-10 w-12 items-center justify-center rounded-md bg-gradient-to-br ${b.bg} text-xs font-black text-white ${
                      avatarId === i ? 'ring-2 ring-amber-300' : 'opacity-65'
                    }`}
                  >
                    {b.tag}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mb-1 block text-xs font-semibold text-zinc-300">Starter Outfit Preset</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {CHAR_PRESETS.map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => setPreset(pr.id)}
                    className={`rounded-md border px-2 py-1.5 text-xs font-semibold ${
                      preset === pr.id
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                    }`}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-zinc-800 pt-3">
              <button
                type="button"
                onClick={() => setMode('select')}
                className="rounded-md border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveForm}
                className="rounded-md bg-amber-500 px-5 py-2 text-xs font-extrabold uppercase text-zinc-950 hover:bg-amber-400"
              >
                Save Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const LOADING_TIPS = [
  'Visit DTO Vibes Motors on East Avenue to test-drive cars & Indian trucks.',
  'Customize your horn sound inside the Horn Shop — try the Highway Musical Horn!',
  'Your Personal House signboard updates live with your custom House Name.',
  'Tap any landmark on the Full Map to calculate a blue road-based GPS route.',
  'Switch to Cockpit view while driving to see the steering wheel and pedals move!',
];

export function LoadingOverlay() {
  const loadingPct = useGameStore((s) => s.loadingPct);
  const setLoadingPct = useGameStore((s) => s.setLoadingPct);
  const setScreen = useGameStore((s) => s.setScreen);
  const playerName = useGameStore((s) => s.playerName);
  const [tipIdx] = useState(() => Math.floor(Math.random() * LOADING_TIPS.length));

  useEffect(() => {
    const id = window.setInterval(() => {
      const cur = useGameStore.getState().loadingPct;
      const next = Math.min(100, cur + 14);
      setLoadingPct(next);
      if (next >= 100) {
        clearInterval(id);
        window.setTimeout(() => setScreen('menu'), 220);
      }
    }, 110);
    return () => clearInterval(id);
  }, [setLoadingPct, setScreen]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-end bg-zinc-950/65 pb-12 px-6">
      <div className="w-full max-w-lg rounded-xl border border-amber-500/30 bg-zinc-950/90 p-5 text-center shadow-2xl">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
          Loading Medininagar · {playerName}
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 transition-all duration-150"
            style={{ width: `${loadingPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-zinc-400">
          <span>Preparing city, vehicles & audio...</span>
          <span className="text-amber-300">{loadingPct}%</span>
        </div>
        <p className="mt-3 text-xs text-zinc-300">{LOADING_TIPS[tipIdx]}</p>
      </div>
    </div>
  );
}

export function ProfileEditModal() {
  const playerName = useGameStore((s) => s.playerName);
  const houseName = useGameStore((s) => s.houseName);
  const societyName = useGameStore((s) => s.societyName);
  const level = useGameStore((s) => s.level);
  const xp = useGameStore((s) => s.xp);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const updateActiveProfile = useGameStore((s) => s.updateActiveProfile);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const setScreen = useGameStore((s) => s.setScreen);

  const [name, setName] = useState(playerName);
  const [house, setHouse] = useState(houseName);
  const [society, setSociety] = useState(societyName);

  const save = () => {
    updateActiveProfile({ name, houseName: house, societyName: society });
    gameActions.saveNow?.();
    setOverlay('none');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-3">
      <div className="w-full max-w-md rounded-xl border border-amber-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
          <div className="flex items-center gap-2 font-extrabold text-amber-300">
            <User className="h-4 w-4" />
            PLAYER PROFILE
          </div>
          <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded bg-zinc-950 p-2">
            <div className="text-zinc-400">Level</div>
            <div className="font-extrabold text-amber-300">{level}</div>
          </div>
          <div className="rounded bg-zinc-950 p-2">
            <div className="text-zinc-400">XP</div>
            <div className="font-extrabold text-sky-300">{xp}</div>
          </div>
          <div className="rounded bg-zinc-950 p-2">
            <div className="text-zinc-400">Vehicles</div>
            <div className="font-extrabold text-emerald-300">{ownedVehicles.length}</div>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="block">
            <span className="mb-1 block font-semibold text-zinc-300">Player Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white" />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold text-zinc-300">Personal House Name</span>
            <input value={house} onChange={(e) => setHouse(e.target.value)} maxLength={28} className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white" />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold text-zinc-300">Society / Colony</span>
            <input value={society} onChange={(e) => setSociety(e.target.value)} maxLength={28} className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white" />
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={() => {
              setOverlay('none');
              setScreen('login');
            }}
            className="rounded border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
          >
            Switch Profile
          </button>
          <button
            type="button"
            onClick={save}
            className="rounded bg-amber-500 px-5 py-1.5 text-xs font-extrabold uppercase text-zinc-950 hover:bg-amber-400"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
