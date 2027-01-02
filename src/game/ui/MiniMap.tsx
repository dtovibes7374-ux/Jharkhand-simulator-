import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Navigation, Plus, Route, X } from 'lucide-react';
import { EW_ROADS, LANDMARKS, NS_ROADS, type LandmarkDef } from '../city/CityData';
import { JHARKHAND_DISTRICTS_24, type JharkhandDistrictDef } from '../city/Districts24';
import { getDistrictConfigById, getDistrictSummaryStats } from '../districts/DistrictRegistry';
import {
  buildTurnByTurnSteps,
  findAlternativeRoadPath,
  findRoadPath,
  polylineLength,
  ROAD_GRAPH_EDGES,
} from '../city/RoadGraph';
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
          // Bridge across Koel River + Garhwa Town roads
          const br1 = toScreen(-216, 0);
          const br2 = toScreen(-148, 0);
          ctx.moveTo(br1.sx, br1.sy);
          ctx.lineTo(br2.sx, br2.sy);
          const gr1 = toScreen(-345, 0);
          ctx.moveTo(gr1.sx, gr1.sy);
          ctx.lineTo(br1.sx, br1.sy);
          const grN = toScreen(-295, -70);
          const grS = toScreen(-295, 70);
          ctx.moveTo(grN.sx, grN.sy);
          ctx.lineTo(grS.sx, grS.sy);
          // Betla & Palamu Fort roads
          const bt1 = toScreen(0, 162);
          const bt2 = toScreen(0, 302);
          ctx.moveTo(bt1.sx, bt1.sy);
          ctx.lineTo(bt2.sx, bt2.sy);
          const pf1 = toScreen(150, 310);
          ctx.lineTo(pf1.sx, pf1.sy);
          // Latehar & Ranchi corridor
          const lt1 = toScreen(295, 0);
          const lt2 = toScreen(295, 195);
          ctx.moveTo(lt1.sx, lt1.sy);
          ctx.lineTo(lt2.sx, lt2.sy);
          ctx.lineTo(pf1.sx, pf1.sy);
          const rc1 = toScreen(445, 215);
          ctx.moveTo(lt2.sx, lt2.sy);
          ctx.lineTo(rc1.sx, rc1.sy);
          // Netarhat ghat road
          const nh1 = toScreen(150, 342);
          const nh2 = toScreen(190, 412);
          const nh3 = toScreen(190, 470);
          ctx.moveTo(nh1.sx, nh1.sy);
          ctx.lineTo(nh2.sx, nh2.sy);
          ctx.lineTo(nh3.sx, nh3.sy);
          const nhWf = toScreen(132, 488);
          const nhVp = toScreen(232, 492);
          const nhTp = toScreen(262, 442);
          ctx.moveTo(nh3.sx, nh3.sy);
          ctx.lineTo(nhWf.sx, nhWf.sy);
          ctx.moveTo(nh3.sx, nh3.sy);
          ctx.lineTo(nhVp.sx, nhVp.sy);
          ctx.moveTo(nh3.sx, nh3.sy);
          ctx.lineTo(nhTp.sx, nhTp.sy);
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
                    : lm.category === 'fort'
                      ? '#d97706'
                      : lm.category === 'wildlife'
                        ? '#4ade80'
                        : lm.category === 'gateway'
                          ? '#10b981'
                          : lm.category === 'viewpoint'
                            ? '#facc15'
                            : lm.category === 'expansion'
                              ? '#a78bfa'
                              : lm.id === 'petrol_pump'
                                ? '#ef4444'
                                : lm.id === 'police'
                                  ? '#60a5fa'
                                  : '#9ca3af';
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, lm.category === 'dto' || lm.category === 'temple' || lm.category === 'waterfall' || lm.category === 'fort' || lm.category === 'wildlife' ? 2.9 : 2.1, 0, Math.PI * 2);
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


const MIN_MAP_ZOOM = 1;
const MAX_MAP_ZOOM = 6;

function clampPan(panX: number, panY: number, z: number, w: number, h: number) {
  const minX = -Math.max(0, (z - 1) * w);
  const minY = -Math.max(0, (z - 1) * h);
  return {
    x: Math.min(0, Math.max(minX, panX)),
    y: Math.min(0, Math.max(minY, panY)),
  };
}

export function FullMapModal() {
  const overlay = useGameStore((s) => s.overlay);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const setScreen = useGameStore((s) => s.setScreen);
  const activeMissionTitle = useGameStore((s) => s.activeMissionTitle);
  const gpsRoute = useGameStore((s) => s.gpsRoute);
  const [selected, setSelected] = useState<LandmarkDef | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<JharkhandDistrictDef | null>(null);
  const [regionView, setRegionView] = useState<'all' | 'palamu' | 'ranchi' | 'east' | 'north' | 'jamshedpur'>('all');
  const [mapTab, setMapTab] = useState<'map' | 'districts' | 'routes'>('map');
  const [divisionFilter, setDivisionFilter] = useState<string>('ALL');
  const [fastTravelTarget, setFastTravelTarget] = useState<{
    name: string;
    hindiName?: string;
    x: number;
    z: number;
    yaw?: number;
  } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  zoomRef.current = zoom;
  panRef.current = pan;

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pointerMapRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const gestureMovedRef = useRef(false);
  const pinchActiveRef = useRef(false);

  const [routeStartId, setRouteStartId] = useState<string>('__player__');
  const [routeDestId, setRouteDestId] = useState<string>('ranchi');
  const [useAltRoute, setUseAltRoute] = useState(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
  };

  const applyZoomAt = (targetZoom: number, focalClientX?: number, focalClientY?: number) => {
    const vp = viewportRef.current;
    const clampedZ = Math.min(MAX_MAP_ZOOM, Math.max(MIN_MAP_ZOOM, targetZoom));
    if (!vp) {
      setZoom(clampedZ);
      return;
    }
    const rect = vp.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const fx = focalClientX !== undefined ? focalClientX - rect.left : w * 0.5;
    const fy = focalClientY !== undefined ? focalClientY - rect.top : h * 0.5;
    const oldZ = zoomRef.current;
    const oldPan = panRef.current;
    const stageX = (fx - oldPan.x) / oldZ;
    const stageY = (fy - oldPan.y) / oldZ;
    const nextPan = clampPan(fx - stageX * clampedZ, fy - stageY * clampedZ, clampedZ, w, h);
    zoomRef.current = clampedZ;
    panRef.current = nextPan;
    setZoom(clampedZ);
    setPan(nextPan);
  };

  useEffect(() => {
    if (overlay !== 'map') {
      pointerMapRef.current.clear();
      dragStartRef.current = null;
      pinchStartRef.current = null;
      gestureMovedRef.current = false;
      pinchActiveRef.current = false;
      setFastTravelTarget(null);
      setSelected(null);
      setSelectedDistrict(null);
      resetView();
    }
  }, [overlay]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || overlay !== 'map' || mapTab !== 'map') return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      applyZoomAt(zoomRef.current * factor, e.clientX, e.clientY);
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [overlay, mapTab]);

  const builtRoute = useMemo(() => {
    const startPt =
      routeStartId === '__player__'
        ? { x: liveTelemetry.playerX, z: liveTelemetry.playerZ, label: 'Current Location' }
        : (() => {
            const d = JHARKHAND_DISTRICTS_24.find((x) => x.id === routeStartId);
            return d
              ? { x: d.spawnX, z: d.spawnZ, label: d.name }
              : { x: liveTelemetry.playerX, z: liveTelemetry.playerZ, label: 'Current Location' };
          })();
    const dest = JHARKHAND_DISTRICTS_24.find((x) => x.id === routeDestId) ?? JHARKHAND_DISTRICTS_24[0];
    const primary = findRoadPath(startPt.x, startPt.z, dest.spawnX, dest.spawnZ);
    const alt = findAlternativeRoadPath(startPt.x, startPt.z, dest.spawnX, dest.spawnZ);
    const active = useAltRoute && alt ? alt : primary;
    const lenM = Math.round(polylineLength(active));
    const etaSec = Math.max(3, Math.round(lenM / 18));
    return {
      startLabel: startPt.label,
      dest,
      primary,
      alt,
      active,
      lenM,
      altLenM: alt ? Math.round(polylineLength(alt)) : null,
      etaSec,
      steps: buildTurnByTurnSteps(active),
    };
  }, [routeStartId, routeDestId, useAltRoute, overlay]);

  if (overlay !== 'map') return null;

  const bounds: Record<typeof regionView, [number, number, number, number]> = {
    all: [-660, 2820, -1080, 1480],
    palamu: [-620, 420, -460, 840],
    ranchi: [460, 1620, 20, 1280],
    east: [1380, 2780, -1040, -140],
    north: [260, 1780, -960, 240],
    jamshedpur: [860, 2020, 860, 1440],
  };
  const [minX, maxX, minZ, maxZ] = bounds[regionView];
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;

  const numPctX = (val: number) => ((val - minX) / spanX) * 100;
  const numPctZ = (val: number) => ((val - minZ) / spanZ) * 100;
  const pctX = (val: number) => `${numPctX(val)}%`;
  const pctZ = (val: number) => `${numPctZ(val)}%`;

  const visibleLandmarks = LANDMARKS.filter((lm) => {
    if (regionView === 'palamu') return (lm.district ?? 'palamu') === 'palamu' || lm.district === 'latehar';
    if (regionView === 'ranchi') return lm.district === 'ranchi' || lm.district === 'ramgarh';
    if (regionView === 'east') return lm.district === 'giridih' || lm.district === 'deoghar' || lm.district === 'dumka';
    if (regionView === 'north') return lm.district === 'chatra' || lm.district === 'hazaribagh';
    if (regionView === 'jamshedpur') return lm.district === 'jamshedpur' || lm.id === 'deori_mandir';
    return true;
  });

  const roadColor = '#64748b';
  const divisions = ['ALL', 'Palamu', 'North Chotanagpur', 'South Chotanagpur', 'Santhal Pargana', 'Kolhan'];
  const filteredDistricts =
    divisionFilter === 'ALL'
      ? JHARKHAND_DISTRICTS_24
      : JHARKHAND_DISTRICTS_24.filter((d) => d.division === divisionFilter);

  // Effective zoom adjusts label density automatically on both regional views and pinched zooms
  const effectiveZoom = regionView === 'all' ? zoom : zoom * 2.25;
  const invMarkerScale = Math.max(0.22, Math.min(1, 1 / zoom));

  const openFastTravelConfirm = (name: string, x: number, z: number, yaw?: number, hindiName?: string) => {
    setFastTravelTarget({ name, hindiName, x, z, yaw });
  };

  const selectLandmarkExclusive = (lm: LandmarkDef) => {
    setSelectedDistrict(null);
    setSelected(lm);
  };

  const selectDistrictExclusive = (d: JharkhandDistrictDef) => {
    setSelected(null);
    setSelectedDistrict(d);
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;
    pointerMapRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointerMapRef.current.values());
    if (pts.length === 1) {
      gestureMovedRef.current = false;
      pinchActiveRef.current = false;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      pinchStartRef.current = null;
    } else if (pts.length >= 2) {
      pinchActiveRef.current = true;
      gestureMovedRef.current = true;
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const rect = vp.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      pinchStartRef.current = {
        dist,
        zoom: zoomRef.current,
        midX,
        midY,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      dragStartRef.current = null;
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerMapRef.current.has(e.pointerId)) return;
    pointerMapRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const pts = Array.from(pointerMapRef.current.values());

    if (pts.length >= 2 && pinchStartRef.current) {
      const ps = pinchStartRef.current;
      const curDist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const curMidX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const curMidY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      const nextZ = Math.min(MAX_MAP_ZOOM, Math.max(MIN_MAP_ZOOM, ps.zoom * (curDist / ps.dist)));
      const stageX = (ps.midX - ps.panX) / ps.zoom;
      const stageY = (ps.midY - ps.panY) / ps.zoom;
      const nextPan = clampPan(curMidX - stageX * nextZ, curMidY - stageY * nextZ, nextZ, w, h);
      zoomRef.current = nextZ;
      panRef.current = nextPan;
      setZoom(nextZ);
      setPan(nextPan);
      return;
    }

    if (pts.length === 1 && dragStartRef.current && !pinchActiveRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 6) {
        gestureMovedRef.current = true;
      }
      if (gestureMovedRef.current && zoomRef.current > 1.001) {
        const nextPan = clampPan(
          dragStartRef.current.panX + dx,
          dragStartRef.current.panY + dy,
          zoomRef.current,
          w,
          h
        );
        panRef.current = nextPan;
        setPan(nextPan);
      }
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerMapRef.current.delete(e.pointerId);
    const pts = Array.from(pointerMapRef.current.values());
    if (pts.length < 2) {
      pinchStartRef.current = null;
    }
    if (pts.length === 1) {
      // Transition cleanly from 2-finger pinch back to 1-finger pan
      dragStartRef.current = {
        x: pts[0].x,
        y: pts[0].y,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      pinchActiveRef.current = true;
    } else if (pts.length === 0) {
      dragStartRef.current = null;
      window.setTimeout(() => {
        gestureMovedRef.current = false;
        pinchActiveRef.current = false;
      }, 40);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col w-screen h-screen bg-[#0c131b] text-white overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-white/10 bg-[#101822] shrink-0">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-xl font-bold tracking-wide text-white truncate">
            Jharkhand Open World · 24 Districts
          </h2>
          <p className="text-[10px] sm:text-xs text-slate-300 truncate">
            Pinch zoom / Drag pan · Location tap करें → Route बनाओ या Fast Travel
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['map', 'Live Map'],
            ['districts', '24 Districts'],
            ['routes', 'Route Builder'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMapTab(id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                mapTab === id ? 'bg-cyan-500 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              gameActions.startRace?.();
              setOverlay('none');
              setScreen('playing');
            }}
            className="rounded-md bg-amber-500 hover:bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950"
          >
            Ranchi Race
          </button>
          {gpsRoute && (
            <button
              type="button"
              onClick={() => gameActions.clearGpsRoute?.()}
              className="rounded-md bg-sky-900/80 border border-sky-400/50 px-2.5 py-1 text-[11px] font-bold text-sky-200"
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

      {mapTab === 'map' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b1118] px-3 sm:px-4 py-1.5 shrink-0">
          <div className="flex flex-wrap items-center gap-1">
            {([
              ['all', 'All 24 JH'],
              ['palamu', 'Palamu/Latehar'],
              ['north', 'North / Coal'],
              ['ranchi', 'Ranchi/South'],
              ['east', 'Santhal Pargana'],
              ['jamshedpur', 'Kolhan/JSR'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setRegionView(mode);
                  setSelected(null);
                  setSelectedDistrict(null);
                  resetView();
                }}
                className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                  regionView === mode
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-300 font-mono">
            <span>Zoom {zoom.toFixed(1)}×</span>
            <span className="hidden sm:inline text-slate-500">·</span>
            <span className="hidden sm:inline">
              {effectiveZoom < 1.8
                ? 'Districts'
                : effectiveZoom < 3.2
                  ? 'Districts + Major Spots'
                  : 'All Local Spots'}
            </span>
          </div>
        </div>
      )}

      {mapTab === 'districts' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#121a22]">
          {(() => {
            const stats = getDistrictSummaryStats();
            return (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="text-amber-100 font-bold">
                  District Registry: <span className="text-emerald-300">{stats.complete} Complete</span> ·{' '}
                  <span className="text-cyan-300">{stats.foundation} Foundation</span> ·{' '}
                  <span className="text-slate-300">{stats.stub} Pending</span> ({stats.total} total) ·{' '}
                  <span className="text-amber-300">{stats.totalHouses} numbered plots</span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Source: OpenStreetMap geographic reference + procedural settlements (not exact real houses).
                </div>
              </div>
            );
          })()}
          <div className="flex flex-wrap gap-1.5">
            {divisions.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivisionFilter(div)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  divisionFilter === div ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-200'
                }`}
              >
                {div}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredDistricts.map((d) => {
              const distKm = (Math.hypot(d.x - liveTelemetry.playerX, d.z - liveTelemetry.playerZ) / 1000).toFixed(2);
              const cfg = getDistrictConfigById(d.id);
              const statusLabel =
                cfg?.status === 'complete'
                  ? 'COMPLETE'
                  : cfg?.status === 'foundation'
                    ? 'FOUNDATION'
                    : 'PENDING';
              const statusCls =
                cfg?.status === 'complete'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : cfg?.status === 'foundation'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                    : 'bg-white/10 text-slate-300 border-white/15';
              const doneChecks = cfg ? cfg.checklist.filter((c) => c.done).length : 0;
              const totalChecks = cfg ? cfg.checklist.length : 0;
              return (
                <div key={d.id} className="rounded-xl border border-white/10 bg-white/5 p-3 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-black text-white">{d.name}</div>
                        <div className="font-hindi text-[11px] text-amber-300">{d.hindiName}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`rounded border px-1.5 py-0.5 text-[9px] font-black tracking-wide ${statusCls}`}>
                          {statusLabel}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-200">
                          {distKm} km
                        </span>
                      </div>
                    </div>
                    <div className="text-[10px] text-cyan-300 font-semibold mt-0.5">
                      {d.division} Division · {doneChecks}/{totalChecks} checks
                      {cfg && cfg.houses.length > 0 ? ` · ${cfg.houses.length} numbered plots` : ''}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">{d.description}</p>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {d.landmarks.slice(0, 3).join(' · ')}
                    </div>
                    {cfg && cfg.attribution && (
                      <div className="text-[9px] text-slate-400 mt-1">
                        Ref: {cfg.attribution.refLat.toFixed(3)}°N, {cfg.attribution.refLng.toFixed(3)}°E ({cfg.attribution.referenceSource})
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        gameActions.flyDroneToDistrict?.(d.id);
                        setScreen('playing');
                      }}
                      className="rounded-md bg-cyan-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-cyan-500"
                    >
                      Fly Drone
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameActions.setGpsDestination?.(d.name, d.spawnX, d.spawnZ);
                        setOverlay('none');
                        setScreen('playing');
                      }}
                      className="rounded-md bg-sky-500 px-2.5 py-1 text-[10px] font-bold text-slate-950 hover:bg-sky-400"
                    >
                      Route बनाओ
                    </button>
                    <button
                      type="button"
                      onClick={() => openFastTravelConfirm(d.name, d.spawnX, d.spawnZ, d.spawnYaw, d.hindiName)}
                      className="rounded-md bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-slate-950 hover:bg-amber-400"
                    >
                      Fast Travel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : mapTab === 'routes' ? (
        <div className="flex-1 overflow-y-auto p-4 bg-[#121a22] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Start Point</label>
              <select
                value={routeStartId}
                onChange={(e) => setRouteStartId(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
              >
                <option value="__player__">Current Player Location</option>
                {JHARKHAND_DISTRICTS_24.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.hindiName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Destination District</label>
              <select
                value={routeDestId}
                onChange={(e) => setRouteDestId(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
              >
                {JHARKHAND_DISTRICTS_24.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.hindiName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setUseAltRoute(false)}
              className={`rounded-xl border p-3 text-left transition ${
                !useAltRoute ? 'border-sky-400 bg-sky-950/60' : 'border-white/10 bg-white/5'
              }`}
            >
              <div className="text-xs font-black text-sky-300">Primary Route (Shortest Highway)</div>
              <div className="text-sm font-mono font-bold text-white mt-0.5">
                {(polylineLength(builtRoute.primary) / 1000).toFixed(2)} km · ~{Math.max(3, Math.round(polylineLength(builtRoute.primary) / 18))}s
              </div>
            </button>
            <button
              type="button"
              disabled={!builtRoute.alt}
              onClick={() => setUseAltRoute(true)}
              className={`rounded-xl border p-3 text-left transition disabled:opacity-45 ${
                useAltRoute && builtRoute.alt ? 'border-amber-400 bg-amber-950/50' : 'border-white/10 bg-white/5'
              }`}
            >
              <div className="text-xs font-black text-amber-300">Alternative Route</div>
              <div className="text-sm font-mono font-bold text-white mt-0.5">
                {builtRoute.altLenM !== null
                  ? `${(builtRoute.altLenM / 1000).toFixed(2)} km · ~${Math.max(3, Math.round(builtRoute.altLenM / 18))}s`
                  : 'Only one direct corridor'}
              </div>
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/40 p-3">
            <div className="text-xs font-bold text-slate-200 mb-2">
              Turn-by-Turn Preview ({builtRoute.startLabel} → {builtRoute.dest.name})
            </div>
            <ol className="space-y-1 text-xs text-slate-300 list-decimal list-inside">
              {builtRoute.steps.map((st, idx) => (
                <li key={idx}>
                  <span className="font-semibold text-white">{st.turn}:</span> {st.instruction}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                gameActions.setCustomGpsRoute?.(
                  builtRoute.dest.name,
                  builtRoute.active,
                  builtRoute.dest.spawnX,
                  builtRoute.dest.spawnZ
                );
                setOverlay('none');
                setScreen('playing');
              }}
              className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-400"
            >
              Route बनाओ / Start
            </button>
            {gpsRoute && (
              <button
                type="button"
                onClick={() => gameActions.clearGpsRoute?.()}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600"
              >
                Cancel Active Route
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                openFastTravelConfirm(
                  builtRoute.dest.name,
                  builtRoute.dest.spawnX,
                  builtRoute.dest.spawnZ,
                  builtRoute.dest.spawnYaw,
                  builtRoute.dest.hindiName
                )
              }
              className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-400"
            >
              Fast Travel to {builtRoute.dest.name}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Full-screen interactive pan/pinch viewport */}
          <div
            ref={viewportRef}
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={handleViewportPointerUp}
            onClick={() => {
              if (gestureMovedRef.current || pinchActiveRef.current) return;
              setSelected(null);
              setSelectedDistrict(null);
            }}
            className="relative flex-1 min-h-0 bg-[#16202a] overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
          >
            {/* Zoomed/Panned World Stage */}
            <div
              className="relative w-full h-full will-change-transform"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: '0 0',
              }}
            >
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
                  strokeWidth={0.35}
                  strokeDasharray="1.8 1.4"
                />
                {/* Palamu Grid Roads */}
                {NS_ROADS.map((rx) => (
                  <line key={`ns_${rx}`} x1={numPctX(rx)} y1={numPctZ(-140)} x2={numPctX(rx)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.75} />
                ))}
                {EW_ROADS.map((rz) => (
                  <line key={`ew_${rz}`} x1={numPctX(-140)} y1={numPctZ(rz)} x2={numPctX(166)} y2={numPctZ(rz)} stroke={roadColor} strokeWidth={0.75} />
                ))}
                {/* Outer DTO Vibes Avenues */}
                <line x1={numPctX(166)} y1={numPctZ(-136)} x2={numPctX(166)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.8} />
                <line x1={numPctX(-112)} y1={numPctZ(162)} x2={numPctX(166)} y2={numPctZ(162)} stroke={roadColor} strokeWidth={0.8} />
                {/* NH Highway Palamu -> Chatra */}
                <line x1={numPctX(166)} y1={numPctZ(0)} x2={numPctX(560)} y2={numPctZ(0)} stroke="#cbd5e1" strokeWidth={1.1} />
                <line x1={numPctX(166)} y1={numPctZ(0)} x2={numPctX(560)} y2={numPctZ(0)} stroke="#f59e0b" strokeWidth={0.22} strokeDasharray="1.2 1" />
                {/* Chatra Town Grid */}
                {[440, 500, 560].map((rx) => (
                  <line key={`cns_${rx}`} x1={numPctX(rx)} y1={numPctZ(-65)} x2={numPctX(rx)} y2={numPctZ(65)} stroke={roadColor} strokeWidth={0.7} />
                ))}
                {[-65, 65].map((rz) => (
                  <line key={`cew_${rz}`} x1={numPctX(440)} y1={numPctZ(rz)} x2={numPctX(560)} y2={numPctZ(rz)} stroke={roadColor} strokeWidth={0.7} />
                ))}
                {/* Chatra Scenic Branch Roads */}
                <line x1={numPctX(560)} y1={numPctZ(-65)} x2={numPctX(560)} y2={numPctZ(-165)} stroke={roadColor} strokeWidth={0.65} />
                <line x1={numPctX(440)} y1={numPctZ(-65)} x2={numPctX(390)} y2={numPctZ(-175)} stroke={roadColor} strokeWidth={0.65} />
                <line x1={numPctX(560)} y1={numPctZ(-65)} x2={numPctX(640)} y2={numPctZ(-60)} stroke={roadColor} strokeWidth={0.65} />
                <line x1={numPctX(560)} y1={numPctZ(65)} x2={numPctX(630)} y2={numPctZ(120)} stroke={roadColor} strokeWidth={0.65} />
                <line x1={numPctX(440)} y1={numPctZ(65)} x2={numPctX(340)} y2={numPctZ(165)} stroke="#94a3b8" strokeWidth={0.45} strokeDasharray="1 1" />
                {/* Netarhat Elevated Plateau & Betla Forest tint */}
                <ellipse cx={numPctX(18)} cy={numPctZ(300)} rx={Math.abs(numPctX(75) - numPctX(18))} ry={Math.abs(numPctZ(355) - numPctZ(300))} fill="#166534" fillOpacity={0.38} />
                <ellipse cx={numPctX(190)} cy={numPctZ(470)} rx={Math.abs(numPctX(290) - numPctX(190))} ry={Math.abs(numPctZ(540) - numPctZ(470))} fill="#065f46" fillOpacity={0.5} />
                {/* Garhwa Bridge & Town */}
                <line x1={numPctX(-345)} y1={numPctZ(0)} x2={numPctX(-140)} y2={numPctZ(0)} stroke="#cbd5e1" strokeWidth={0.95} />
                <line x1={numPctX(-295)} y1={numPctZ(-70)} x2={numPctX(-295)} y2={numPctZ(70)} stroke={roadColor} strokeWidth={0.7} />
                {/* Betla, Palamu Fort & Latehar roads */}
                <line x1={numPctX(0)} y1={numPctZ(162)} x2={numPctX(0)} y2={numPctZ(302)} stroke={roadColor} strokeWidth={0.75} />
                <line x1={numPctX(0)} y1={numPctZ(302)} x2={numPctX(150)} y2={numPctZ(310)} stroke={roadColor} strokeWidth={0.75} />
                <line x1={numPctX(295)} y1={numPctZ(0)} x2={numPctX(295)} y2={numPctZ(195)} stroke="#cbd5e1" strokeWidth={0.85} />
                <line x1={numPctX(295)} y1={numPctZ(195)} x2={numPctX(150)} y2={numPctZ(310)} stroke={roadColor} strokeWidth={0.75} />
                <line x1={numPctX(295)} y1={numPctZ(195)} x2={numPctX(445)} y2={numPctZ(215)} stroke="#94a3b8" strokeWidth={0.7} strokeDasharray="1.4 1" />
                {/* Netarhat Ghat Road & branches */}
                <polyline fill="none" stroke="#eab308" strokeWidth={0.75} points={`${numPctX(150)},${numPctZ(342)} ${numPctX(150)},${numPctZ(365)} ${numPctX(190)},${numPctZ(412)} ${numPctX(190)},${numPctZ(470)}`} />
                <line x1={numPctX(190)} y1={numPctZ(470)} x2={numPctX(132)} y2={numPctZ(488)} stroke="#38bdf8" strokeWidth={0.6} />
                <line x1={numPctX(190)} y1={numPctZ(470)} x2={numPctX(232)} y2={numPctZ(492)} stroke="#fbbf24" strokeWidth={0.6} />
                <line x1={numPctX(190)} y1={numPctZ(470)} x2={numPctX(262)} y2={numPctZ(442)} stroke="#f97316" strokeWidth={0.6} />
                {/* All-Jharkhand Highway Corridors (synced with Baba Dham south chowk bypass) */}
                <polyline fill="none" stroke="#eab308" strokeWidth={0.75} points={`${numPctX(560)},${numPctZ(0)} ${numPctX(740)},${numPctZ(0)} ${numPctX(920)},${numPctZ(60)} ${numPctX(1060)},${numPctZ(120)}`} />
                <polyline fill="none" stroke="#22c55e" strokeWidth={0.7} points={`${numPctX(740)},${numPctZ(0)} ${numPctX(840)},${numPctZ(150)} ${numPctX(915)},${numPctZ(205)} ${numPctX(870)},${numPctZ(260)} ${numPctX(940)},${numPctZ(260)} ${numPctX(990)},${numPctZ(325)} ${numPctX(950)},${numPctZ(405)} ${numPctX(1060)},${numPctZ(520)} ${numPctX(1060)},${numPctZ(620)} ${numPctX(1280)},${numPctZ(620)} ${numPctX(1460)},${numPctZ(480)}`} />
                <polyline fill="none" stroke="#cbd5e1" strokeWidth={0.7} points={`${numPctX(740)},${numPctZ(0)} ${numPctX(880)},${numPctZ(-240)} ${numPctX(920)},${numPctZ(-480)} ${numPctX(1080)},${numPctZ(-560)} ${numPctX(1420)},${numPctZ(-480)} ${numPctX(1840)},${numPctZ(-640)} ${numPctX(2080)},${numPctZ(-708)} ${numPctX(2260)},${numPctZ(-520)} ${numPctX(2430)},${numPctZ(-252)}`} />
                <polyline fill="none" stroke="#38bdf8" strokeWidth={0.7} points={`${numPctX(1280)},${numPctZ(620)} ${numPctX(1280)},${numPctZ(920)} ${numPctX(1480)},${numPctZ(980)} ${numPctX(1640)},${numPctZ(1080)} ${numPctX(1740)},${numPctZ(1180)} ${numPctX(1880)},${numPctZ(1020)}`} />
                <polyline fill="none" stroke="#4ade80" strokeWidth={0.55} points={`${numPctX(190)},${numPctZ(470)} ${numPctX(-12)},${numPctZ(560)} ${numPctX(-140)},${numPctZ(740)}`} />
                {/* Major Reservoirs & Lakes (synced with CityData.ts) */}
                <circle cx={numPctX(1078)} cy={numPctZ(98)} r={1.8} fill="#0284c7" fillOpacity={0.75} />
                <circle cx={numPctX(822)} cy={numPctZ(-605)} r={1.7} fill="#06b6d4" fillOpacity={0.75} />
                <circle cx={numPctX(2400)} cy={numPctZ(-372)} r={2.0} fill="#0284c7" fillOpacity={0.75} />
                <circle cx={numPctX(1880)} cy={numPctZ(1020)} r={1.8} fill="#0ea5e9" fillOpacity={0.75} />
                {/* Connected highway edges across all 24 districts */}
                {ROAD_GRAPH_EDGES.map((edge, idx) => (
                  <line
                    key={`re_${idx}`}
                    x1={numPctX(edge.a.x)}
                    y1={numPctZ(edge.a.z)}
                    x2={numPctX(edge.b.x)}
                    y2={numPctZ(edge.b.z)}
                    stroke="#475569"
                    strokeOpacity={0.65}
                    strokeWidth={0.4}
                  />
                ))}

                {/* Blue GPS road route polyline */}
                {liveTelemetry.gpsWaypoints.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.05"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={liveTelemetry.gpsWaypoints.map((p) => `${numPctX(p.x)},${numPctZ(p.z)}`).join(' ')}
                  />
                )}
              </svg>

              {/* Mission Marker */}
              {liveTelemetry.missionX !== null && liveTelemetry.missionZ !== null && (
                <div
                  className="absolute z-20 pointer-events-none"
                  style={{
                    left: pctX(liveTelemetry.missionX),
                    top: pctZ(liveTelemetry.missionZ),
                    transform: `translate(-50%, -50%) scale(${invMarkerScale})`,
                  }}
                >
                  <div className="w-5 h-5 rounded-full bg-amber-400 border-2 border-slate-950 shadow-lg flex items-center justify-center">
                    <span className="text-[10px] font-bold text-slate-950">M</span>
                  </div>
                </div>
              )}

              {/* Player Marker */}
              <div
                className="absolute z-30 pointer-events-none"
                style={{
                  left: pctX(liveTelemetry.playerX),
                  top: pctZ(liveTelemetry.playerZ),
                  transform: `translate(-50%, -50%) scale(${invMarkerScale})`,
                }}
              >
                <div
                  className="w-5 h-5 rounded-full bg-emerald-400 border-2 border-white shadow-lg flex items-center justify-center"
                  style={{ transform: `rotate(${Math.round((-liveTelemetry.playerYaw * 180) / Math.PI + 135)}deg)` }}
                >
                  <Navigation className="w-3 h-3 text-slate-950" />
                </div>
              </div>

              {/* Landmarks (zoom-decluttered) */}
              {visibleLandmarks.map((lm) => {
                const xVal = numPctX(lm.x);
                const zVal = numPctZ(lm.z);
                if (xVal < -2 || xVal > 102 || zVal < -2 || zVal > 102) return null;
                const isSelected = selected?.id === lm.id;
                const isMajor =
                  lm.category === 'temple' ||
                  lm.category === 'waterfall' ||
                  lm.category === 'dam' ||
                  lm.category === 'lake' ||
                  lm.category === 'hill' ||
                  lm.category === 'park' ||
                  lm.category === 'zoo' ||
                  lm.category === 'fort' ||
                  lm.category === 'wildlife' ||
                  lm.id === 'betla_park' ||
                  lm.id === 'palamu_fort' ||
                  lm.id === 'netarhat_plateau';

                // At overview zoom (<1.8x), keep view clean: show dots for major spots, labels only when zoomed in or selected
                if (effectiveZoom < 1.5 && !isMajor && !isSelected) return null;

                const showLabel =
                  isSelected ||
                  (effectiveZoom >= 1.8 && isMajor) ||
                  effectiveZoom >= 3.2;

                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (gestureMovedRef.current || pinchActiveRef.current) return;
                      gameActions.playClick?.();
                      selectLandmarkExclusive(lm);
                    }}
                    style={{
                      left: `${xVal}%`,
                      top: `${zVal}%`,
                      transform: `translate(-50%, -50%) scale(${invMarkerScale})`,
                    }}
                    className={`absolute flex flex-col items-center cursor-pointer ${isSelected ? 'z-40' : 'z-10'}`}
                  >
                    <span
                      className={`rounded-full border shadow ${
                        isSelected
                          ? 'w-4 h-4 border-amber-300 ring-2 ring-amber-400/70'
                          : isMajor
                            ? 'w-3 h-3 border-white'
                            : 'w-2.5 h-2.5 border-white/80'
                      }`}
                      style={{ backgroundColor: lm.color }}
                    />
                    {showLabel && (
                      <span
                        className={`mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold whitespace-nowrap ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-black shadow'
                            : lm.category === 'dto'
                              ? 'bg-amber-950/95 text-amber-200 border border-amber-500/50'
                              : lm.category === 'temple'
                                ? 'bg-orange-950/95 text-orange-200 border border-orange-500/50'
                                : lm.category === 'waterfall'
                                  ? 'bg-sky-950/95 text-sky-200 border border-sky-400/50'
                                  : lm.category === 'dam' || lm.category === 'lake'
                                    ? 'bg-cyan-950/95 text-cyan-200 border border-cyan-400/50'
                                    : lm.category === 'expansion'
                                      ? 'bg-violet-950/95 text-violet-200 border border-violet-400/50'
                                      : 'bg-slate-950/90 text-slate-100'
                        }`}
                      >
                        {lm.name}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* All 24 District Pins */}
              {JHARKHAND_DISTRICTS_24.map((d) => {
                const xVal = numPctX(d.x);
                const zVal = numPctZ(d.z);
                if (xVal < -2 || xVal > 102 || zVal < -2 || zVal > 102) return null;
                const isSelected = selectedDistrict?.id === d.id;
                return (
                  <button
                    key={`dist_${d.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (gestureMovedRef.current || pinchActiveRef.current) return;
                      gameActions.playClick?.();
                      selectDistrictExclusive(d);
                    }}
                    style={{
                      left: `${xVal}%`,
                      top: `${zVal}%`,
                      transform: `translate(-50%, -50%) scale(${invMarkerScale})`,
                    }}
                    className={`absolute flex flex-col items-center cursor-pointer ${isSelected ? 'z-40' : 'z-20'}`}
                  >
                    <span
                      className={`rounded-full border-2 shadow ${
                        isSelected
                          ? 'h-4 w-4 border-amber-300 bg-cyan-400 ring-2 ring-amber-400/70'
                          : 'h-3 w-3 border-cyan-200 bg-cyan-600'
                      }`}
                    />
                    <span
                      className={`mt-0.5 rounded px-1.5 py-0.5 text-[9px] font-black whitespace-nowrap ${
                        isSelected
                          ? 'bg-cyan-400 text-slate-950 shadow'
                          : 'bg-slate-950/90 text-cyan-200 border border-cyan-400/30'
                      }`}
                    >
                      {d.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mission HUD pill */}
            <span className="absolute bottom-2 left-2 z-40 text-[10px] font-bold text-slate-200 bg-slate-950/85 border border-white/10 px-2 py-1 rounded pointer-events-none">
              Mission: {activeMissionTitle}
            </span>

            {/* Zoom Controls */}
            <div
              className="absolute right-3 bottom-3 z-40 flex flex-col gap-1.5"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => applyZoomAt(zoomRef.current * 1.35)}
                className="w-9 h-9 rounded-lg bg-slate-900/90 border border-white/20 text-white hover:bg-slate-800 flex items-center justify-center shadow-lg"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => applyZoomAt(zoomRef.current / 1.35)}
                className="w-9 h-9 rounded-lg bg-slate-900/90 border border-white/20 text-white hover:bg-slate-800 flex items-center justify-center shadow-lg"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className="w-9 h-9 rounded-lg bg-slate-900/90 border border-white/20 text-amber-300 hover:bg-slate-800 flex items-center justify-center shadow-lg"
                aria-label="Reset zoom"
                title="Reset zoom"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Landmark / District Action Bar */}
          <div className="px-3 sm:px-4 py-2.5 border-t border-white/10 bg-[#101822] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 shrink-0">
            {selected ? (
              <>
                <div className="min-w-0">
                  <span className="font-bold text-white">{selected.name}</span>{' '}
                  <span className="font-hindi text-amber-300">({selected.hindiName})</span>
                  <span className="ml-2 text-[10px] text-slate-400">
                    ({Math.round(selected.x)}, {Math.round(selected.z)})
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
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
                    Route बनाओ
                  </button>
                  <button
                    type="button"
                    onClick={() => openFastTravelConfirm(selected.name, selected.x, selected.z, undefined, selected.hindiName)}
                    className="rounded-md bg-amber-500 px-3 py-1.5 font-extrabold text-zinc-950 hover:bg-amber-400"
                  >
                    Fast Travel
                  </button>
                </div>
              </>
            ) : selectedDistrict ? (
              <>
                <div className="min-w-0">
                  <span className="font-bold text-cyan-300">{selectedDistrict.name}</span>{' '}
                  <span className="font-hindi text-amber-300">({selectedDistrict.hindiName})</span>
                  <span className="ml-2 text-[10px] text-slate-400">{selectedDistrict.division}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameActions.flyDroneToDistrict?.(selectedDistrict.id);
                      setScreen('playing');
                    }}
                    className="rounded-md bg-cyan-600 px-3 py-1.5 font-bold text-white hover:bg-cyan-500"
                  >
                    Fly Drone
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameActions.setGpsDestination?.(selectedDistrict.name, selectedDistrict.spawnX, selectedDistrict.spawnZ);
                      setOverlay('none');
                      setScreen('playing');
                    }}
                    className="flex items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 font-extrabold text-zinc-950 hover:bg-sky-400"
                  >
                    <Route className="w-3.5 h-3.5" />
                    Route बनाओ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openFastTravelConfirm(
                        selectedDistrict.name,
                        selectedDistrict.spawnX,
                        selectedDistrict.spawnZ,
                        selectedDistrict.spawnYaw,
                        selectedDistrict.hindiName
                      )
                    }
                    className="rounded-md bg-amber-500 px-3 py-1.5 font-extrabold text-zinc-950 hover:bg-amber-400"
                  >
                    Fast Travel
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="text-cyan-300">Cyan: 24 Districts</span>
                <span>·</span>
                <span className="text-orange-300">Orange: Temples</span>
                <span>·</span>
                <span className="text-sky-300">Blue: Waterfalls & GPS</span>
                <span>·</span>
                <span className="text-slate-300">Zoom in करें local labels देखने के लिए</span>
              </div>
            )}
          </div>
        </>
      )}

      {/* Fast Travel Confirmation Dialog */}
      {fastTravelTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
          <div className="hud-surface-strong w-full max-w-sm rounded-2xl border border-amber-400/50 p-4 text-white shadow-2xl space-y-3">
            <h3 className="text-base font-black text-amber-300">Confirm Fast Travel</h3>
            <p className="text-xs text-slate-200">
              Travel to <span className="font-bold text-white">{fastTravelTarget.name}</span>
              {fastTravelTarget.hindiName ? (
                <span className="font-hindi text-amber-300"> ({fastTravelTarget.hindiName})</span>
              ) : null}
              ?
            </p>
            <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 text-[11px] text-slate-300 space-y-1">
              <div>
                Distance:{' '}
                <span className="font-mono font-bold text-cyan-300">
                  {(
                    Math.hypot(fastTravelTarget.x - liveTelemetry.playerX, fastTravelTarget.z - liveTelemetry.playerZ) /
                    1000
                  ).toFixed(2)}{' '}
                  km
                </span>
              </div>
              <div>
                Safe Spawn:{' '}
                <span className="font-mono text-white">
                  ({Math.round(fastTravelTarget.x)}, {Math.round(fastTravelTarget.z)})
                </span>
              </div>
              <div className="text-emerald-300">Your money, vehicles, and mission progress will be preserved.</div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFastTravelTarget(null)}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  gameActions.teleportPlayer?.(fastTravelTarget.x, fastTravelTarget.z, fastTravelTarget.yaw);
                  setFastTravelTarget(null);
                  setSelected(null);
                  setSelectedDistrict(null);
                  setOverlay('none');
                  setScreen('playing');
                }}
                className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-400"
              >
                Confirm Travel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
