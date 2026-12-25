import { CarFront, Cloud, CloudRain, Moon, Navigation, Pause, ShoppingBag, Star, Sun, Trophy } from 'lucide-react';
import { gameActions, getLevelTitle, useGameStore, xpNeededForLevel } from '../GameState';
import { MiniMap } from './MiniMap';

function formatClock(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function GameHUD() {
  const screen = useGameStore((s) => s.screen);
  const playerName = useGameStore((s) => s.playerName);
  const health = useGameStore((s) => s.health);
  const maxHealth = useGameStore((s) => s.maxHealth);
  const money = useGameStore((s) => s.money);
  const level = useGameStore((s) => s.level);
  const xp = useGameStore((s) => s.xp);
  const wantedLevel = useGameStore((s) => s.wantedLevel);
  const locationName = useGameStore((s) => s.locationName);
  const district = useGameStore((s) => s.district);
  const shoppingBag = useGameStore((s) => s.shoppingBag);
  const activeTaxi = useGameStore((s) => s.activeTaxi);
  const activeMissionTitle = useGameStore((s) => s.activeMissionTitle);
  const activeMissionObjective = useGameStore((s) => s.activeMissionObjective);
  const missionDistance = useGameStore((s) => s.missionDistance);
  const gpsRoute = useGameStore((s) => s.gpsRoute);
  const levelUpEvent = useGameStore((s) => s.levelUpEvent);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const weather = useGameStore((s) => s.weather);
  const notifications = useGameStore((s) => s.notifications);
  const setScreen = useGameStore((s) => s.setScreen);
  const setOverlay = useGameStore((s) => s.setOverlay);

  if (screen !== 'playing') return null;

  const isNight = timeOfDay < 6 || timeOfDay >= 18.5;
  const WeatherIcon = weather === 'rain' ? CloudRain : weather === 'cloudy' ? Cloud : isNight ? Moon : Sun;
  const xpMax = xpNeededForLevel(level);
  const xpPct = Math.min(100, Math.round((xp / xpMax) * 100));

  return (
    <div className="fixed inset-x-0 top-0 z-20 p-2 sm:p-3 flex items-start justify-between gap-2 pointer-events-none">
      {/* TOP LEFT: Player Name, Level & XP Bar, Health, Money */}
      <button
        type="button"
        onClick={() => setOverlay('profile')}
        className="hud-surface rounded-lg px-2.5 py-1.5 min-w-[162px] sm:min-w-[205px] text-left pointer-events-auto hover:border-amber-400/60"
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-extrabold text-white truncate max-w-[115px]">{playerName}</span>
          <span className="text-amber-400 font-mono font-bold tabular-nums">Lv.{level}</span>
        </div>
        <div className="text-[9px] font-semibold uppercase tracking-wider text-amber-200/80">
          {getLevelTitle(level)} · {xp}/{xpMax} XP
        </div>
        {/* XP progress bar */}
        <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden mt-1">
          <div className="h-full bg-sky-400 transition-all" style={{ width: `${xpPct}%` }} />
        </div>
        {/* Health bar */}
        <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden my-1">
          <div
            className={`h-full transition-all ${health < 35 ? 'bg-red-500' : 'bg-emerald-400'}`}
            style={{ width: `${(health / maxHealth) * 100}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-mono tabular-nums">
          <span className="text-emerald-400 font-extrabold">₹{money.toLocaleString('en-IN')}</span>
          {wantedLevel > 0 && (
            <span className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: wantedLevel }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-amber-400" />
              ))}
            </span>
          )}
        </div>
      </button>

      {/* TOP CENTER: Location + District + Mission + GPS Next-Turn Banner */}
      <div className="hidden sm:flex flex-col items-center text-center max-w-[390px] gap-1">
        <div className="hud-surface rounded-lg px-4 py-1.5">
          <div className="flex items-center justify-center gap-2">
            <span className={`rounded px-1.5 py-0.5 text-[9px] font-black tracking-wider ${
              district === 'chatra'
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
            }`}>
              {district === 'chatra' ? 'CHATRA' : 'PALAMU'}
            </span>
            <span className="font-display text-lg font-bold tracking-wide text-amber-300 leading-tight">
              {locationName}
            </span>
          </div>
          <div className="text-[11px] text-slate-200 truncate max-w-[340px]">
            {activeMissionTitle}: {activeMissionObjective}
            {missionDistance > 0 && (
              <span className="ml-1.5 font-mono text-amber-400 tabular-nums">{missionDistance}m</span>
            )}
          </div>
        </div>
        {gpsRoute && (
          <div className="rounded-md border border-sky-400/60 bg-sky-950/90 px-3 py-1 flex items-center gap-2 text-[11px] font-bold text-sky-200">
            <Navigation className="w-3.5 h-3.5 text-sky-400" />
            <span>{gpsRoute.nextTurn} in {gpsRoute.nextTurnDist}m</span>
            <span className="text-sky-400">
              · {gpsRoute.destName} ({gpsRoute.remainingDist}m{gpsRoute.etaSec ? ` · ~${gpsRoute.etaSec}s` : ''})
            </span>
          </div>
        )}
        {(shoppingBag.carrying || activeTaxi) && (
          <div className="flex items-center gap-1.5">
            {shoppingBag.carrying && (
              <div className="rounded-md border border-amber-400/50 bg-amber-950/90 px-2.5 py-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-amber-200">
                <ShoppingBag className="w-3 h-3 text-amber-400" />
                <span>
                  {shoppingBag.storeName}
                  {shoppingBag.storedInVehicleId ? ' (In Car)' : ''}
                </span>
              </div>
            )}
            {activeTaxi && (
              <button
                type="button"
                onClick={() => setOverlay('phone')}
                className="pointer-events-auto rounded-md border border-yellow-400/60 bg-zinc-950/90 px-2.5 py-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-yellow-200 hover:border-yellow-300"
              >
                <CarFront className="w-3 h-3 text-yellow-400" />
                <span>
                  Taxi: {activeTaxi.stage} · {activeTaxi.destLabel}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* TOP RIGHT: Mini-map, Time, Weather, Pause */}
      <div className="flex items-start gap-2 pointer-events-auto">
        <div className="flex flex-col items-end gap-1.5">
          <MiniMap />
          <div className="flex items-center gap-1.5">
            <div className="hud-surface rounded-md px-2 py-1 flex items-center gap-1.5 text-[11px] text-slate-100">
              <WeatherIcon className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-mono tabular-nums">{formatClock(timeOfDay)}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                gameActions.playClick?.();
                setScreen('paused');
              }}
              className="hud-surface min-h-[32px] min-w-[32px] rounded-md flex items-center justify-center text-white hover:text-amber-300 active:scale-95 transition-transform"
              aria-label="Pause game"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Level-Up Celebration Banner */}
      {levelUpEvent && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-950/95 via-zinc-900/95 to-amber-950/95 px-6 py-3 text-center shadow-2xl">
          <div className="flex items-center justify-center gap-2 text-amber-300 font-black text-base uppercase tracking-wider">
            <Trophy className="w-5 h-5" />
            LEVEL {levelUpEvent.level} UNLOCKED!
          </div>
          <div className="text-xs font-bold text-white mt-0.5">{levelUpEvent.title}</div>
          {levelUpEvent.unlockNote && <div className="text-[10px] text-emerald-300 mt-0.5">{levelUpEvent.unlockNote}</div>}
        </div>
      )}

      {/* Toast Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-[92px] sm:top-[104px] left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5 pointer-events-none">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-lg ${
                n.tone === 'success'
                  ? 'bg-emerald-950/95 border border-emerald-400/50 text-emerald-200'
                  : n.tone === 'warning'
                    ? 'bg-red-950/95 border border-red-400/50 text-red-200'
                    : 'hud-surface-strong text-white'
              }`}
            >
              {n.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
