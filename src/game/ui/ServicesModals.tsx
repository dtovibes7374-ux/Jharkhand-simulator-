import { useState } from 'react';
import {
  Briefcase,
  Check,
  Droplets,
  Home,
  Lock,
  Navigation,
  Shirt,
  Wrench,
  X,
} from 'lucide-react';
import { gameActions, useGameStore } from '../GameState';
import { JOB_CATALOG } from '../jobs/JobCatalog';
import { PERSONAL_HOUSE_ZONE } from '../city/CityData';

export function CarWashModal() {
  const money = useGameStore((s) => s.money);
  const cleanliness = useGameStore((s) => s.vehicleCleanliness);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const services: { id: 'basic' | 'premium' | 'interior'; name: string; price: number; desc: string }[] = [
    { id: 'basic', name: 'Basic Water Wash', price: 150, desc: 'High-pressure rinse & dust removal.' },
    { id: 'premium', name: 'Premium Foam & Polish', price: 350, desc: 'Thick snow foam, wax shine & tyre dress.' },
    { id: 'interior', name: 'Full Interior Detailing', price: 500, desc: 'Deep cabin vacuum, dash shine & exterior wash.' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3">
      <div className="w-full max-w-md rounded-xl border border-cyan-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
          <div className="flex items-center gap-2 text-sm font-black uppercase text-cyan-300">
            <Droplets className="h-4 w-4" />
            Car Wash &amp; Detailing
          </div>
          <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700"><X className="h-4 w-4" /></button>
        </div>
        <div className="mb-3 flex items-center justify-between rounded bg-zinc-950 px-3 py-2 text-xs">
          <span>Vehicle Cleanliness: <strong className="text-cyan-300">{cleanliness}%</strong></span>
          <span className="font-bold text-emerald-300">₹{money.toLocaleString('en-IN')}</span>
        </div>
        <div className="space-y-2">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (gameActions.washVehicle?.(s.id, s.price)) setOverlay('none');
              }}
              className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-left hover:border-cyan-400"
            >
              <div>
                <div className="text-xs font-extrabold text-white">{s.name}</div>
                <div className="text-[10px] text-zinc-400">{s.desc}</div>
              </div>
              <span className="rounded bg-cyan-500 px-2.5 py-1 text-xs font-extrabold text-zinc-950">₹{s.price}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AutoServiceModal() {
  const money = useGameStore((s) => s.money);
  const condition = useGameStore((s) => s.vehicleCondition);
  const fuelPct = useGameStore((s) => s.vehicleFuelPct);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const items: { id: 'engine' | 'tyre' | 'oil' | 'maintenance' | 'fuel' | 'body'; name: string; price: number }[] = [
    { id: 'engine', name: 'Engine Tune-Up & Repair', price: 650 },
    { id: 'tyre', name: 'Tyre Alignment & Replacement', price: 500 },
    { id: 'oil', name: 'Engine Oil Change', price: 400 },
    { id: 'body', name: 'Dent & Body Polish Repair', price: 800 },
    { id: 'fuel', name: 'Full Tank Fuel Refill', price: 300 },
    { id: 'maintenance', name: 'Complete Master Service (All)', price: 1800 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3">
      <div className="w-full max-w-md rounded-xl border border-orange-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
          <div className="flex items-center gap-2 text-sm font-black uppercase text-orange-300">
            <Wrench className="h-4 w-4" />
            DTO Vibes Auto Service
          </div>
          <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700"><X className="h-4 w-4" /></button>
        </div>
        <div className="mb-3 flex items-center justify-between rounded bg-zinc-950 px-3 py-2 text-xs">
          <span>Health: <strong className="text-orange-300">{condition}%</strong> · Fuel: <strong className="text-sky-300">{fuelPct}%</strong></span>
          <span className="font-bold text-emerald-300">₹{money.toLocaleString('en-IN')}</span>
        </div>
        <div className="space-y-1.5">
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => {
                if (gameActions.serviceVehicle?.(it.id, it.price)) setOverlay('none');
              }}
              className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-left hover:border-orange-400"
            >
              <span className="text-xs font-bold text-white">{it.name}</span>
              <span className="rounded bg-orange-500 px-2.5 py-0.5 text-xs font-extrabold text-zinc-950">₹{it.price}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const HOUSE_UPGRADES = [
  { id: 'carport', name: 'Luxury Carport Shade', price: 8500 },
  { id: 'garden_fountain', name: 'Garden Water Fountain', price: 6500 },
  { id: 'solar_roof', name: 'Solar Rooftop Panels', price: 9500 },
  { id: 'pool', name: 'Backyard Swimming Pool', price: 18000 },
  { id: 'security_lights', name: 'Compound Garden Lights', price: 4500 },
];

export function HomeModal() {
  const houseName = useGameStore((s) => s.houseName);
  const societyName = useGameStore((s) => s.societyName);
  const house = useGameStore((s) => s.house);
  const money = useGameStore((s) => s.money);
  const updateActiveProfile = useGameStore((s) => s.updateActiveProfile);
  const setOverlay = useGameStore((s) => s.setOverlay);

  const [editHouse, setEditHouse] = useState(houseName);
  const [editSociety, setEditSociety] = useState(societyName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3">
      <div className="w-full max-w-2xl rounded-xl border border-emerald-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
          <div className="flex items-center gap-2">
            <Home className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="text-sm font-black uppercase text-emerald-300">{houseName}</div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">{societyName}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-950 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">₹{money.toLocaleString('en-IN')}</span>
            <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700"><X className="h-4 w-4" /></button>
          </div>
        </div>

        {/* House quick actions */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button type="button" onClick={() => { gameActions.teleportPlayer?.(PERSONAL_HOUSE_ZONE.x, PERSONAL_HOUSE_ZONE.z - 12, 0); setOverlay('none'); }} className="rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500">Go To House</button>
          <button type="button" onClick={() => { gameActions.sitAtHome?.(); setOverlay('none'); }} className="rounded-lg bg-zinc-800 py-2 text-xs font-bold text-zinc-100 hover:bg-zinc-700">Relax (+25 HP)</button>
          <button type="button" onClick={() => { gameActions.restAtHome?.(); setOverlay('none'); }} className="rounded-lg bg-zinc-800 py-2 text-xs font-bold text-zinc-100 hover:bg-zinc-700">Rest (Full HP)</button>
          <button type="button" onClick={() => setOverlay('customize')} className="flex items-center justify-center gap-1 rounded-lg bg-amber-500 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"><Shirt className="h-3.5 w-3.5" />Wardrobe</button>
        </div>

        {/* Editable house nameplate */}
        <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5">
          <div className="mb-1.5 text-[11px] font-bold uppercase text-amber-300">Personal House Signboard</div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={editHouse} onChange={(e) => setEditHouse(e.target.value)} maxLength={28} placeholder="House Name" className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white" />
            <input value={editSociety} onChange={(e) => setEditSociety(e.target.value)} maxLength={28} placeholder="Society Name" className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white" />
            <button
              type="button"
              onClick={() => {
                updateActiveProfile({ houseName: editHouse, societyName: editSociety });
                gameActions.saveNow?.();
              }}
              className="rounded bg-amber-500 px-4 py-1.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
            >
              Update Sign
            </button>
          </div>
        </div>

        {/* House Upgrades */}
        <div className="mt-3">
          <div className="mb-1.5 text-[11px] font-bold uppercase text-zinc-300">Compound Upgrades</div>
          <div className="grid max-h-40 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
            {HOUSE_UPGRADES.map((up) => {
              const owned = house.upgrades.includes(up.id);
              return (
                <button
                  key={up.id}
                  type="button"
                  disabled={owned}
                  onClick={() => gameActions.buyHouseUpgrade?.(up.id, up.price, up.name)}
                  className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs ${
                    owned ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300' : 'border-zinc-800 bg-zinc-950/70 hover:border-amber-400'
                  }`}
                >
                  <span className="font-bold">{up.name}</span>
                  {owned ? <Check className="h-4 w-4" /> : <span className="font-extrabold text-amber-300">₹{up.price.toLocaleString('en-IN')}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function JobsModal() {
  const level = useGameStore((s) => s.level);
  const activeJob = useGameStore((s) => s.activeJob);
  const completedJobs = useGameStore((s) => s.completedJobs);
  const setOverlay = useGameStore((s) => s.setOverlay);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-xl border border-amber-500/40 bg-zinc-900 p-4 text-zinc-100 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-sm font-black uppercase text-amber-300">12 Career Jobs · Medininagar</div>
              <div className="text-[10px] text-zinc-400">Accept a job to set a live blue GPS road route and earn ₹ + XP</div>
            </div>
          </div>
          <button type="button" onClick={() => setOverlay('none')} className="rounded bg-zinc-800 p-1 hover:bg-zinc-700"><X className="h-4 w-4" /></button>
        </div>

        {activeJob && (
          <div className="mb-2.5 flex items-center justify-between rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-emerald-400" />
              <span>
                Active: <strong>{activeJob.title}</strong> ({activeJob.stage === 'pickup' ? activeJob.pickupLabel : activeJob.dropoffLabel})
              </span>
            </div>
            <button type="button" onClick={() => gameActions.cancelJob?.()} className="rounded bg-red-600/80 px-2.5 py-1 text-[10px] font-bold text-white">Cancel</button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {JOB_CATALOG.map((job) => {
            const locked = level < job.minLevel;
            const doneCount = completedJobs[job.id] || 0;
            return (
              <div key={job.id} className={`rounded-lg border p-3 ${locked ? 'border-zinc-800 bg-zinc-950/40 opacity-70' : 'border-zinc-800 bg-zinc-950/80'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-white">{job.title}</div>
                    <div className="text-[10px] text-amber-300">{job.hindiTitle} {doneCount > 0 ? `· Done ${doneCount}x` : ''}</div>
                  </div>
                  <div className="text-right text-[10px] font-extrabold">
                    <div className="text-emerald-400">₹{job.baseReward.toLocaleString('en-IN')}</div>
                    <div className="text-sky-400">+{job.xpReward} XP</div>
                  </div>
                </div>
                <p className="mt-1 text-[10px] text-zinc-400">{job.description}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400">{job.requireVehicle ? 'Vehicle Recommended' : 'On Foot or Vehicle'}</span>
                  {locked ? (
                    <span className="flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-[10px] font-bold text-zinc-400">
                      <Lock className="h-3 w-3" /> Lv.{job.minLevel}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => gameActions.acceptJob?.(job.id)}
                      className="rounded bg-amber-500 px-3 py-1 text-[10px] font-extrabold uppercase text-zinc-950 hover:bg-amber-400"
                    >
                      Accept Job
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
