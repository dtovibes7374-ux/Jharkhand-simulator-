import { useEffect, useRef, useState } from 'react';
import { Navigation, Route, X } from 'lucide-react';
import { EW_ROADS, LANDMARKS, NS_ROADS, type LandmarkDef } from '../city/CityData';
import { gameActions, liveTelemetry, useGameStore } from '../GameState';

export function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const setOverlay = useGameStore((s) => s.setOverlay);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = canvasRef.current;
      if (c) {
        const ctx = c.getContext('2d');
        if (ctx) {
          const w = c.width;
          const h = c.height;
          ctx.clearRect(0, 0, w, h);

          ctx.fillStyle = '#111827';
          ctx.fillRect(0, 0, w, h);

          const scale = 0.36;
          const cx = w * 0.5;
          const cy = h * 0.5;
          const px = liveTelemetry.playerX;
          const pz = liveTelemetry.playerZ;

          const toScreen = (wx: number, wz: number) => ({
            sx: cx + (wx - px) * scale,
            sy: cy + (wz - pz) * scale,
          });

          // Koel River strip
          const rvLeft = toScreen(-250, -250);
          const rvRight = toScreen(-152, 250);
          ctx.fillStyle = '#155e75';
          ctx.fillRect(rvLeft.sx, rvLeft.sy, Math.max(0, rvRight.sx - rvLeft.sx), rvRight.sy - rvLeft.sy);

          // Main Grid + Outer DTO Vibes Avenues
          ctx.strokeStyle = '#374151';
          ctx.lineWidth = 4;
          for (const rx of NS_ROADS) {
            const a = toScreen(rx, -140);
            const b = toScreen(rx, 162);
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
          for (const rz of EW_ROADS) {
            const a = toScreen(-140, rz);
            const b = toScreen(166, rz);
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
          // East Avenue, House Avenue & Palamu–Chatra Highway
          ctx.beginPath();
          const ea1 = toScreen(166, -135);
          const ea2 = toScreen(166, 162);
          ctx.moveTo(ea1.sx, ea1.sy);
          ctx.lineTo(ea2.sx, ea2.sy);
          const ha1 = toScreen(-112, 162);
          const ha2 = toScreen(166, 162);
          ctx.moveTo(ha1.sx, ha1.sy);
          ctx.lineTo(ha2.sx, ha2.sy);
          const hw1 = toScreen(166, 0);
          const hw2 = toScreen(640, 0);
          ctx.moveTo(hw1.sx, hw1.sy);
          ctx.lineTo(hw2.sx, hw2.sy);
          // Chatra grid roads
          for (const rx of [440, 500, 560]) {
            const c1 = toScreen(rx, -65);
            const c2 = toScreen(rx, 65);
            ctx.moveTo(c1.sx, c1.sy);
            ctx.lineTo(c2.sx, c2.sy);
          }
          for (const rz of [-65, 65]) {
            const c1 = toScreen(440, rz);
            const c2 = toScreen(560, rz);
            ctx.moveTo(c1.sx, c1.sy);
            ctx.lineTo(c2.sx, c2.sy);
          }
          ctx.stroke();

          // Blue GPS road-based route line
          const pts = liveTelemetry.gpsWaypoints;
          if (pts.length >= 2) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            const first = toScreen(pts[0].x, pts[0].z);
            ctx.moveTo(first.sx, first.sy);
            for (let i = 1; i < pts.length; i++) {
              const pt = toScreen(pts[i].x, pts[i].z);
              ctx.lineTo(pt.sx, pt.sy);
            }
            ctx.stroke();
          }

          // Landmark dots
          for (const lm of LANDMARKS) {
            const p = toScreen(lm.x, lm.z);
            if (p.sx < -4 || p.sx > w + 4 || p.sy < -4 || p.sy > h + 4) continue;
            ctx.fillStyle =
              lm.category === 'dto'
                ? '#f59e0b'
                : lm.category === 'temple'
                  ? '#fb923c'
                  : lm.category === 'waterfall'
                    ? '#38bdf8'
                    : lm.category === 'expansion'
                      ? '#a78bfa'
                      : lm.id === 'petrol_pump'
                        ? '#ef4444'
                        : lm.id === 'police'
                          ? '#60a5fa'
                          : '#9ca3af';
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, lm.category === 'dto' || lm.category === 'temple' || lm.category === 'waterfall' ? 2.8 : 2.1, 0, Math.PI * 2);
            ctx.fill();
          }

          // Entities
          for (const ent of liveTelemetry.entities) {
            const p = toScreen(ent.x, ent.z);
            if (p.sx < -2 || p.sx > w + 2 || p.sy < -2 || p.sy > h + 2) continue;
            ctx.fillStyle =
              ent.kind === 'police' ? '#3b82f6' : ent.kind === 'vehicle' ? '#e2e8f0' : ent.kind === 'traffic' ? '#94a3b8' : '#4ade80';
            ctx.fillRect(p.sx - 1.5, p.sy - 1.5, 3, 3);
          }

          // Mission Marker
          if (liveTelemetry.missionX !== null && liveTelemetry.missionZ !== null) {
            const mp = toScreen(liveTelemetry.missionX, liveTelemetry.missionZ);
            const clampedX = Math.max(6, Math.min(w - 6, mp.sx));
            const clampedY = Math.max(6, Math.min(h - 6, mp.sy));
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#0d1117';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(clampedX, clampedY, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Player arrow
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-liveTelemetry.playerYaw + Math.PI);
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(4.5, 5);
          ctx.lineTo(0, 2.5);
          ctx.lineTo(-4.5, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      raf = window.setTimeout(draw, 100);
    };
    draw();
    return () => clearTimeout(raf);
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        gameActions.playClick?.();
        setOverlay('map');
      }}
      className="relative overflow-hidden rounded-lg border border-white/25 bg-[#111827] shadow-lg active:scale-95 transition-transform"
      title="Open full map"
      aria-label="Open full map"
    >
      <canvas ref={canvasRef} width={112} height={86} className="block w-[96px] h-[74px] sm:w-[122px] sm:h-[92px]" />
      <span className="absolute bottom-1 right-1 text-[9px] font-medium tracking-wide text-white/90 bg-black/75 px-1 rounded">
        GPS MAP
      </span>
    </button>
  );
}

export function FullMapModal() {
  const overlay = useGameStore((s) => s.overlay);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const setScreen = useGameStore((s) => s.setScreen);
  const activeMissionTitle = useGameStore((s) => s.activeMissionTitle);
  const gpsRoute = useGameStore((s) => s.gpsRoute);
  const [selected, setSelected] = useState<LandmarkDef | null>(null);
  const [regionView, setRegionView] = useState<'all' | 'palamu' | 'chatra'>('all');

  if (overlay !== 'map') return null;

  const minX = regionView === 'chatra' ? 280 : -200;
  const maxX = regionView === 'palamu' ? 215 : 755;
  const minZ = -230;
  const maxZ = 225;
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;

  const numPctX = (val: number) => ((val - minX) / spanX) * 100;
  const numPctZ = (val: number) => ((val - minZ) / spanZ) * 100;
  const pctX = (val: number) => `${numPctX(val)}%`;
  const pctZ = (val: number) => `${numPctZ(val)}%`;

  const visibleLandmarks = LANDMARKS.filter((lm) => {
    if (regionView === 'palamu') return (lm.district ?? 'palamu') === 'palamu';
    if (regionView === 'chatra') return lm.district === 'chatra';
    return true;
  });

  const roadColor = '#64748b';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5">
      <div className="hud-surface-strong w-full max-w-5xl rounded-xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-white">
              Palamu &amp; Chatra · Interactive Highway Map
            </h2>
            <p className="text-xs text-slate-300">
              Tap any landmark to route with GPS or fast travel · Mission: {activeMissionTitle}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(['all', 'palamu', 'chatra'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setRegionView(mode)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase ${
                  regionView === mode
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {mode === 'all' ? 'Both' : mode}
              </button>
            ))}
            {gpsRoute && (
              <button
                type="button"
                onClick={() => gameActions.clearGpsRoute?.()}
                className="rounded-md bg-sky-900/70 border border-sky-400/50 px-2.5 py-1 text-[11px] font-bold text-sky-200"
              >
                Clear GPS
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                gameActions.playClick?.();
                setOverlay('none');
              }}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              aria-label="Close map"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 min-h-[300px] sm:min-h-[410px] bg-[#16202a] overflow-hidden">
          {/* SVG Roads, River, Highway, District Border & GPS Line */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
            {/* Koel River */}
            <rect
              x={numPctX(-250)}
              y={0}
              width={Math.max(0, numPctX(-152) - numPctX(-250))}
              height={100}
              fill="#164e63"
              fillOpacity={0.85}
            />
            {/* Forest belt between Palamu and Chatra */}
            <rect
              x={numPctX(210)}
              y={0}
              width={Math.max(0, numPctX(365) - numPctX(210))}
              height={100}
              fill="#14532d"
              fillOpacity={0.35}
            />
            {/* District boundary line */}
            <line
              x1={numPctX(275)}
              y1={0}
              x2={numPctX(275)}
              y2={100}
              stroke="#fbbf24"
              strokeOpacity={0.35}
              strokeWidth={0.4}
              strokeDasharray="1.8 1.4"
            />
            {/* Palamu Grid Roads */}
            {NS_ROADS.map((rx) => (
              <line key={`ns_${rx}`} x1={numPctX(rx)} y1={numPctZ(-140)} x2={numPctX(rx)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.9} />
            ))}
            {EW_ROADS.map((rz) => (
              <line key={`ew_${rz}`} x1={numPctX(-140)} y1={numPctZ(rz)} x2={numPctX(166)} y2={numPctZ(rz)} stroke={roadColor} strokeWidth={0.9} />
            ))}
            {/* Outer DTO Vibes Avenues */}
            <line x1={numPctX(166)} y1={numPctZ(-136)} x2={numPctX(166)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.95} />
            <line x1={numPctX(-112)} y1={numPctZ(162)} x2={numPctX(166)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.95} />
            {/* NH Highway Palamu -> Chatra */}
            <line x1={numPctX(166)} y1={numPctZ(0)} x2={numPctX(560)} y2={numPctZ(0)} stroke="#cbd5e1" strokeWidth={1.3} />
            <line x1={numPctX(166)} y1={numPctZ(0)} x2={numPctX(560)} y2={numPctZ(0)} stroke="#f59e0b" strokeWidth={0.25} strokeDasharray="1.2 1" />
            {/* Chatra Town Grid */}
            {[440, 500, 560].map((rx) => (
              <line key={`cns_${rx}`} x1={numPctX(rx)} y1={numPctZ(-65)} x2={numPctX(rx)} y2={numPctZ(65)} stroke={roadColor} strokeWidth={0.85} />
            ))}
            {[-65, 65].map((rz) => (
              <line key={`cew_${rz}`} x1={numPctX(440)} y1={numPctZ(rz)} x2={numPctX(560)} y2={numPctZ(rz)} stroke={roadColor} strokeWidth={0.85} />
            ))}
            {/* Chatra Scenic Branch Roads */}
            <line x1={numPctX(560)} y1={numPctZ(-65)} x2={numPctX(560)} y2={numPctZ(-165)} stroke={roadColor} strokeWidth={0.75} />
            <line x1={numPctX(440)} y1={numPctZ(-65)} x2={numPctX(390)} y2={numPctZ(-175)} stroke={roadColor} strokeWidth={0.75} />
            <line x1={numPctX(560)} y1={numPctZ(-65)} x2={numPctX(640)} y2={numPctZ(-60)} stroke={roadColor} strokeWidth={0.75} />
            <line x1={numPctX(560)} y1={numPctZ(65)} x2={numPctX(630)} y2={numPctZ(120)} stroke={roadColor} strokeWidth={0.75} />
            <line x1={numPctX(440)} y1={numPctZ(65)} x2={numPctX(340)} y2={numPctZ(165)} stroke="#94a3b8" strokeWidth={0.55} strokeDasharray="1 1" />

            {/* Blue GPS road route polyline */}
            {liveTelemetry.gpsWaypoints.length >= 2 && (
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={liveTelemetry.gpsWaypoints.map((p) => `${numPctX(p.x)},${numPctZ(p.z)}`).join(' ')}
              />
            )}
          </svg>

          {/* District Labels */}
          {regionView !== 'chatra' && (
            <span className="absolute top-2 text-[10px] font-black tracking-widest text-amber-300/60 pointer-events-none" style={{ left: pctX(10) }}>
              PALAMU DISTRICT
            </span>
          )}
          {regionView !== 'palamu' && (
            <span className="absolute top-2 text-[10px] font-black tracking-widest text-emerald-300/70 pointer-events-none" style={{ left: pctX(470) }}>
              CHATRA DISTRICT
            </span>
          )}
          {regionView === 'all' && (
            <span className="absolute text-[9px] font-bold text-slate-200/80 bg-slate-950/70 px-1.5 py-0.5 rounded pointer-events-none -translate-x-1/2" style={{ left: pctX(295), top: pctZ(18) }}>
              NH HIGHWAY
            </span>
          )}

          {/* Mission Marker */}
          {liveTelemetry.missionX !== null && liveTelemetry.missionZ !== null && (
            <div className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none" style={{ left: pctX(liveTelemetry.missionX), top: pctZ(liveTelemetry.missionZ) }}>
              <div className="w-5 h-5 rounded-full bg-amber-400 border-2 border-slate-950 shadow-lg flex items-center justify-center">
                <span className="text-[10px] font-bold text-slate-950">M</span>
              </div>
            </div>
          )}

          {/* Player Marker */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none" style={{ left: pctX(liveTelemetry.playerX), top: pctZ(liveTelemetry.playerZ) }}>
            <div
              className="w-5 h-5 rounded-full bg-emerald-400 border-2 border-white shadow-lg flex items-center justify-center"
              style={{ transform: `rotate(${Math.round((-liveTelemetry.playerYaw * 180) / Math.PI + 135)}deg)` }}
            >
              <Navigation className="w-3 h-3 text-slate-950" />
            </div>
          </div>

          {/* Landmarks */}
          {visibleLandmarks.map((lm) => {
            const xVal = numPctX(lm.x);
            const zVal = numPctZ(lm.z);
            if (xVal < -2 || xVal > 102 || zVal < -2 || zVal > 102) return null;
            const showLabel = regionView !== 'all' || selected?.id === lm.id || lm.category === 'dto' || lm.category === 'temple' || lm.category === 'waterfall' || lm.category === 'chatra' || lm.category === 'expansion';
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => {
                  gameActions.playClick?.();
                  setSelected(lm);
                }}
                style={{ left: `${xVal}%`, top: `${zVal}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group flex flex-col items-center cursor-pointer"
              >
                <span
                  className={`rounded-full border border-white shadow ${
                    lm.category === 'dto' || lm.category === 'temple' || lm.category === 'waterfall' ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'
                  }`}
                  style={{ backgroundColor: lm.color }}
                />
                {showLabel && (
                  <span className={`mt-0.5 px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-semibold whitespace-nowrap ${
                    selected?.id === lm.id
                      ? 'bg-amber-500 text-slate-950'
                      : lm.category === 'dto'
                        ? 'bg-amber-950/95 text-amber-200 border border-amber-500/50'
                        : lm.category === 'temple'
                          ? 'bg-orange-950/95 text-orange-200 border border-orange-500/50'
                          : lm.category === 'waterfall'
                            ? 'bg-sky-950/95 text-sky-200 border border-sky-400/50'
                            : lm.category === 'expansion'
                              ? 'bg-violet-950/95 text-violet-200 border border-violet-400/50'
                              : 'bg-slate-950/85 text-slate-100'
                  }`}>
                    {lm.name}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Landmark Action Bar */}
        <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          {selected ? (
            <>
              <div>
                <span className="font-bold text-white">{selected.name}</span>{' '}
                <span className="text-amber-300">({selected.hindiName})</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    gameActions.setGpsDestination?.(selected.name, selected.x, selected.z);
                    setOverlay('none');
                    setScreen('playing');
                  }}
                  className="flex items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 font-extrabold text-zinc-950 hover:bg-sky-400"
                >
                  <Route className="w-3.5 h-3.5" />
                  Route with GPS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameActions.teleportPlayer?.(selected.x, selected.z);
                    setOverlay('none');
                    setScreen('playing');
                  }}
                  className="rounded-md bg-amber-500 px-3 py-1.5 font-extrabold text-zinc-950 hover:bg-amber-400"
                >
                  Fast Travel
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="text-sky-300">Blue Line: GPS Route</span>
              <span>·</span>
              <span className="text-amber-300">Gold: DTO Vibes</span>
              <span>·</span>
              <span className="text-orange-300">Orange: Temples</span>
              <span>·</span>
              <span className="text-cyan-300">Cyan: Waterfalls</span>
              <span>·</span>
              <span className="text-violet-300">Violet: Future Sites</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
