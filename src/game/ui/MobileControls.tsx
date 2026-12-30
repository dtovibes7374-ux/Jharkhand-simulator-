import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Briefcase,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  Disc3,
  DoorOpen,
  Eye,
  Flame,
  Footprints,
  Hand,
  Home,
  Lamp,
  Lightbulb,
  Megaphone,
  Power,
  ShoppingBag,
  Smartphone,
  Volume2,
  Wind,
  Wrench,
} from 'lucide-react';
import { CAMERA_MODE_LABELS, gameActions, liveInput, useGameStore } from '../GameState';

interface HoldBtnProps {
  onPress: () => void;
  onRelease: () => void;
  className: string;
  ariaLabel: string;
  children: React.ReactNode;
}

function HoldButton({ onPress, onRelease, className, ariaLabel, children }: HoldBtnProps) {
  const [pressed, setPressed] = useState(false);
  const pidRef = useRef<number | null>(null);

  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    pidRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setPressed(true);
    onPress();
  };

  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (pidRef.current !== null && e.pointerId !== pidRef.current) return;
    e.stopPropagation();
    pidRef.current = null;
    setPressed(false);
    onRelease();
  };

  return (
    <button
      type="button"
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={() => {
        if (pidRef.current !== null) {
          pidRef.current = null;
          setPressed(false);
          onRelease();
        }
      }}
      data-active={pressed}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

function SteeringWheelControl({ sizeScale }: { sizeScale: number }) {
  const [angleDeg, setAngleDeg] = useState(0);
  const pidRef = useRef<number | null>(null);
  const centerRef = useRef({ x: 0, y: 0 });
  const startAngleRef = useRef(0);
  const baseAngleRef = useRef(0);

  const pxSize = Math.round(112 * sizeScale);

  const getPointerAngle = (cx: number, cy: number) =>
    (Math.atan2(cy - centerRef.current.y, cx - centerRef.current.x) * 180) / Math.PI;

  const release = () => {
    pidRef.current = null;
    setAngleDeg(0);
    liveInput.steer = 0;
  };

  return (
    <div
      style={{ width: pxSize, height: pxSize }}
      className="touch-control relative flex items-center justify-center select-none"
      aria-label="Touch steering wheel"
      onPointerDown={(e) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        pidRef.current = e.pointerId;
        startAngleRef.current = getPointerAngle(e.clientX, e.clientY);
        baseAngleRef.current = angleDeg;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerMove={(e) => {
        if (pidRef.current !== e.pointerId) return;
        e.stopPropagation();
        let delta = getPointerAngle(e.clientX, e.clientY) - startAngleRef.current;
        while (delta > 180) delta -= 360;
        while (delta < -180) delta += 360;
        const clamped = Math.max(-135, Math.min(135, baseAngleRef.current + delta));
        setAngleDeg(clamped);
        liveInput.steer = clamped / 115;
      }}
      onPointerUp={(e) => {
        if (pidRef.current === e.pointerId) release();
      }}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full drop-shadow-xl"
        style={{
          transform: `rotate(${angleDeg}deg)`,
          transition: pidRef.current === null ? 'transform 160ms ease-out' : 'none',
        }}
      >
        <circle cx="60" cy="60" r="50" fill="rgba(15,23,42,0.58)" stroke="#f8fafc" strokeWidth="9" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="16 298" strokeDashoffset="-68" />
        <line x1="16" y1="60" x2="104" y2="60" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
        <line x1="60" y1="60" x2="60" y2="106" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
        <circle cx="60" cy="60" r="15" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />
        <circle cx="60" cy="60" r="5" fill="#f59e0b" />
      </svg>
    </div>
  );
}

export function MobileControls() {
  const ui = useGameStore((s) => s.settings.uiVisibility);
  const driving = useGameStore((s) => s.settings.driving);
  const updateUiVisibility = useGameStore((s) => s.updateUiVisibility);
  const inVehicle = useGameStore((s) => s.inVehicle);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const speedKmh = useGameStore((s) => s.vehicleSpeedKmh);
  const fuelPct = useGameStore((s) => s.vehicleFuelPct);
  const vehicleGear = useGameStore((s) => s.vehicleGear);
  const vehicleName = useGameStore((s) => s.currentVehicleName);
  const headlightsOn = useGameStore((s) => s.vehicleHeadlights);
  const indicator = useGameStore((s) => s.vehicleIndicator);
  const doorsOpen = useGameStore((s) => s.doorsOpen);
  const cabinLightOn = useGameStore((s) => s.cabinLightOn);
  const rearViewActive = useGameStore((s) => s.rearViewActive);
  const currentVehicleType = useGameStore((s) => s.currentVehicleType);
  const engineRunning = useGameStore((s) => s.engineRunning);
  const wipersActive = useGameStore((s) => s.wipersActive);
  const vehicleRpm01 = useGameStore((s) => s.vehicleRpm01);
  const vehicleAbsActive = useGameStore((s) => s.vehicleAbsActive);
  const vehicleSlopeDeg = useGameStore((s) => s.vehicleSlopeDeg);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const isBike = currentVehicleType === 'commuter_bike' || currentVehicleType === 'sport_bike';

  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const orbitPointerId = useRef<number | null>(null);
  const lastOrbitPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    liveInput.moveX = 0;
    liveInput.moveY = 0;
    liveInput.steer = 0;
    liveInput.throttle = 0;
    liveInput.brake = 0;
    liveInput.handbrake = false;
    liveInput.clutch = false;
    liveInput.frontBrake = 0;
    liveInput.rearBrake = 0;
    liveInput.nitro = false;
    liveInput.run = false;
    setJoyKnob({ x: 0, y: 0 });
    return () => {
      liveInput.moveX = 0;
      liveInput.moveY = 0;
      liveInput.steer = 0;
      liveInput.throttle = 0;
      liveInput.brake = 0;
      liveInput.handbrake = false;
      liveInput.clutch = false;
      liveInput.frontBrake = 0;
      liveInput.rearBrake = 0;
      liveInput.nitro = false;
      liveInput.run = false;
    };
  }, [inVehicle]);

  // Optional mobile Tilt Steering via DeviceOrientationEvent
  useEffect(() => {
    if (!inVehicle || driving.controlMode !== 'tilt') return;
    const onOrient = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0; // left/right tilt in degrees
      const norm = Math.max(-1, Math.min(1, gamma / 28));
      liveInput.steer = norm;
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      window.removeEventListener('deviceorientation', onOrient);
      liveInput.steer = 0;
    };
  }, [inVehicle, driving.controlMode]);

  const handleOrbitDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || orbitPointerId.current !== null) return;
    orbitPointerId.current = e.pointerId;
    lastOrbitPos.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleOrbitMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== orbitPointerId.current) return;
    liveInput.orbitDeltaX += e.clientX - lastOrbitPos.current.x;
    liveInput.orbitDeltaY += e.clientY - lastOrbitPos.current.y;
    lastOrbitPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleOrbitUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== orbitPointerId.current) return;
    orbitPointerId.current = null;
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const maxR = 44;
    const dx = clientX - joyCenter.current.x;
    const dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const nx = dist > 0.001 ? (dx / dist) * clamped : 0;
    const ny = dist > 0.001 ? (dy / dist) * clamped : 0;
    setJoyKnob({ x: nx, y: ny });
    liveInput.moveX = nx / maxR;
    liveInput.moveY = -ny / maxR;
  };

  const onJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerId.current = e.pointerId;
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateJoystick(e.clientX, e.clientY);
  };

  const onJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const onJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== null && e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    liveInput.moveX = 0;
    liveInput.moveY = 0;
  };

  const pedalScale = driving.buttonSize || 1.0;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Full-canvas touch drag layer for camera orbit */}
      <div
        className="absolute inset-0 pointer-events-auto touch-control"
        onPointerDown={handleOrbitDown}
        onPointerMove={handleOrbitMove}
        onPointerUp={handleOrbitUp}
        onPointerCancel={handleOrbitUp}
      />

      {/* Compact left quick-access strip */}
      {ui.quickStrip && (
        <div className="absolute left-2.5 top-[92px] sm:top-[106px] z-20 flex flex-col gap-1 pointer-events-auto">
          {([
            { label: 'PHONE', overlay: 'phone', Icon: Smartphone },
            { label: 'HOME', overlay: 'home', Icon: Home },
            { label: 'SHOP', overlay: 'showroom', Icon: ShoppingBag },
            { label: 'JOBS', overlay: 'jobs', Icon: Briefcase },
            { label: 'MOD', overlay: 'vehicle_custom', Icon: Wrench },
            { label: 'HORN', overlay: 'horn_shop', Icon: Volume2 },
          ] as const).map(({ label, overlay, Icon }) => (
            <button
              key={label}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                gameActions.playClick?.();
                setOverlay(overlay);
              }}
              className="hud-surface flex items-center gap-1.5 rounded-md px-2 py-1 text-[9px] sm:text-[10px] font-bold text-slate-100 hover:border-amber-400 hover:text-amber-300"
            >
              <Icon className="w-3 h-3 text-amber-400" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Contextual Interact Banner */}
      {interactPrompt && ui.controls && (
        <div className="absolute bottom-[94px] sm:bottom-[108px] left-1/2 -translate-x-1/2 pointer-events-auto z-20">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              gameActions.interact?.();
            }}
            className="hud-surface-strong px-4 py-2 rounded-lg flex items-center gap-2.5 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors shadow-xl active:scale-95"
          >
            <Hand className="w-4 h-4 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{interactPrompt.label}</span>
            <span className="hidden sm:inline text-[10px] text-slate-400 border border-white/20 px-1.5 py-0.5 rounded">E</span>
          </button>
        </div>
      )}

      {/* Small restore button if user hid driving controls */}
      {!ui.controls ? (
        <button
          type="button"
          onClick={() => updateUiVisibility({ controls: true })}
          className="pointer-events-auto fixed bottom-3 right-3 z-30 rounded-lg border border-amber-400/50 bg-slate-950/85 px-3 py-1.5 text-[11px] font-bold text-amber-300 shadow"
        >
          Show Controls
        </button>
      ) : (
        <>
          {/* LEFT SIDE: Joystick / Wheel / Buttons / Tilt */}
          <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-5 pointer-events-auto z-20 flex flex-col gap-2">
            {inVehicle && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.setIndicator?.(-1);
                  }}
                  className={`hud-btn h-8 w-8 rounded-md flex items-center justify-center text-xs font-bold ${
                    indicator === -1 ? 'border-amber-400 text-amber-300' : 'text-slate-300'
                  }`}
                  aria-label="Left Indicator"
                >
                  ◀
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleHeadlights?.();
                  }}
                  className={`hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                    headlightsOn ? 'border-yellow-300 text-yellow-300' : 'text-slate-300'
                  }`}
                  aria-label="Headlights"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  LT
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.setIndicator?.(1);
                  }}
                  className={`hud-btn h-8 w-8 rounded-md flex items-center justify-center text-xs font-bold ${
                    indicator === 1 ? 'border-amber-400 text-amber-300' : 'text-slate-300'
                  }`}
                  aria-label="Right Indicator"
                >
                  ▶
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleVehicleDoors?.();
                  }}
                  className={`hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                    doorsOpen ? 'border-emerald-400 text-emerald-300' : 'text-slate-300'
                  }`}
                  aria-label="Toggle Vehicle Doors"
                >
                  <DoorOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleCabinLight?.();
                  }}
                  className={`hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                    cabinLightOn ? 'border-amber-300 text-amber-200' : 'text-slate-300'
                  }`}
                  aria-label="Toggle Cabin Dome Light"
                >
                  <Lamp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleRearView?.();
                  }}
                  className={`hud-btn h-8 px-2 rounded-md text-[10px] font-bold ${
                    rearViewActive ? 'border-cyan-400 text-cyan-300' : 'text-slate-300'
                  }`}
                  aria-label="Rear view camera"
                >
                  REAR
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleEngine?.();
                  }}
                  className={`hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                    engineRunning ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300'
                  }`}
                  aria-label="Engine Start Stop"
                >
                  <Power className="w-3.5 h-3.5" />
                  {engineRunning ? 'ON' : 'OFF'}
                </button>
                {!isBike && currentVehicleType !== 'tractor' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      gameActions.toggleWipers?.();
                    }}
                    className={`hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                      wipersActive ? 'border-sky-400 text-sky-300' : 'text-slate-300'
                    }`}
                    aria-label="Toggle Windshield Wipers"
                  >
                    <Wind className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleCarConsole?.();
                  }}
                  className="hud-btn h-8 px-2 rounded-md flex items-center gap-1 text-[10px] font-bold border-sky-400/60 text-sky-300"
                  aria-label="Open Car Audio & YouTube Console"
                >
                  <Disc3 className="w-3.5 h-3.5" />
                  <span>AUDIO</span>
                </button>
              </div>
            )}

            {!inVehicle ? (
              <div
                onPointerDown={onJoyDown}
                onPointerMove={onJoyMove}
                onPointerUp={onJoyUp}
                onPointerCancel={onJoyUp}
                onLostPointerCapture={() => {
                  joyPointerId.current = null;
                  setJoyKnob({ x: 0, y: 0 });
                  liveInput.moveX = 0;
                  liveInput.moveY = 0;
                }}
                className="touch-control relative w-[108px] h-[108px] sm:w-[126px] sm:h-[126px] rounded-full bg-slate-950/55 border border-white/20 flex items-center justify-center"
                aria-label="Movement joystick"
              >
                <div className="w-[70px] h-[70px] sm:w-[80px] sm:h-[80px] rounded-full border border-white/10" />
                <div
                  className="absolute w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-amber-500/90 border-2 border-amber-100 shadow-lg pointer-events-none"
                  style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
                />
              </div>
            ) : driving.controlMode === 'wheel' ? (
              <SteeringWheelControl sizeScale={driving.wheelSize || 1.0} />
            ) : driving.controlMode === 'tilt' ? (
              <div className="rounded-xl border border-cyan-400/40 bg-slate-950/75 px-3 py-2 text-[11px] font-bold text-cyan-200">
                Tilt Phone to Steer
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <HoldButton
                  onPress={() => (liveInput.steer = -1)}
                  onRelease={() => (liveInput.steer = 0)}
                  className="hud-btn touch-control rounded-xl flex items-center justify-center text-white"
                  ariaLabel="Steer Left"
                >
                  <div style={{ width: Math.round(58 * pedalScale), height: Math.round(58 * pedalScale) }} className="flex items-center justify-center">
                    <ChevronLeft className="w-8 h-8" />
                  </div>
                </HoldButton>
                <HoldButton
                  onPress={() => (liveInput.steer = 1)}
                  onRelease={() => (liveInput.steer = 0)}
                  className="hud-btn touch-control rounded-xl flex items-center justify-center text-white"
                  ariaLabel="Steer Right"
                >
                  <div style={{ width: Math.round(58 * pedalScale), height: Math.round(58 * pedalScale) }} className="flex items-center justify-center">
                    <ChevronRight className="w-8 h-8" />
                  </div>
                </HoldButton>
              </div>
            )}
          </div>

          {/* BOTTOM CENTER: Driving Speedometer, Gear & Fuel */}
          {inVehicle && ui.vehicleInfo && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 hud-surface px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-2.5 pointer-events-auto">
              <div className="text-center">
                <div className="font-mono text-xl sm:text-3xl font-semibold text-white leading-none tabular-nums">
                  {speedKmh}
                </div>
                <div className="text-[10px] text-slate-400 tracking-wide">km/h</div>
              </div>
              {driving.transmission === 'manual' ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => gameActions.shiftManualGear?.(-1)}
                    className="h-7 w-7 rounded bg-white/15 text-xs font-black text-white"
                  >
                    G-
                  </button>
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/50 bg-zinc-950 font-mono text-sm font-black text-amber-300">
                    {vehicleGear}
                  </div>
                  <button
                    type="button"
                    onClick={() => gameActions.shiftManualGear?.(1)}
                    className="h-7 w-7 rounded bg-white/15 text-xs font-black text-white"
                  >
                    G+
                  </button>
                </div>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/50 bg-zinc-950 font-mono text-sm font-black text-amber-300">
                  {vehicleGear}
                </div>
              )}
              <div className="min-w-[84px] sm:min-w-[106px]">
                <div className="flex items-center justify-between text-[10px] text-slate-300 mb-0.5">
                  <span className="truncate max-w-[56px] sm:max-w-[74px]">{vehicleName}</span>
                  <span className="font-mono tabular-nums">{fuelPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${fuelPct < 25 ? 'bg-red-500' : 'bg-amber-400'}`}
                    style={{ width: `${fuelPct}%` }}
                  />
                </div>
                {/* Live RPM Bar + ABS / Ignition / Slope telemetry */}
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full ${vehicleRpm01 > 0.82 ? 'bg-rose-500' : 'bg-sky-400'}`}
                    style={{ width: `${Math.round(vehicleRpm01 * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[8px] font-mono text-slate-400 mt-0.5">
                  <span>{engineRunning ? (driving.easyMode ? 'EASY' : 'RPM') : 'IGN OFF'}</span>
                  <span className="flex items-center gap-1">
                    {vehicleAbsActive && <span className="text-amber-300 font-bold">ABS</span>}
                    {Math.abs(vehicleSlopeDeg) >= 3 && <span>{vehicleSlopeDeg > 0 ? '▲' : '▼'}{Math.abs(vehicleSlopeDeg)}°</span>}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* RIGHT SIDE: Action Buttons */}
          <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 pointer-events-auto z-20 flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5">
              {inVehicle && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.toggleCockpit?.();
                  }}
                  className={`hud-btn touch-control h-10 px-2.5 rounded-lg flex items-center gap-1 text-[10px] font-bold ${
                    cameraMode === 2 ? 'border-sky-400 text-sky-300' : 'text-white'
                  }`}
                  aria-label="Toggle Cockpit View"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {cameraMode === 2 ? 'EXT' : 'CAB'}
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  gameActions.cycleCamera?.();
                }}
                className="hud-btn touch-control h-10 px-2.5 rounded-lg flex items-center gap-1.5 text-white text-xs font-medium"
                aria-label="Switch camera mode"
                title={CAMERA_MODE_LABELS[cameraMode]}
              >
                <Camera className="w-4 h-4 text-amber-400" />
                <span className="font-mono">{cameraMode + 1}/4</span>
              </button>

              {inVehicle && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.horn?.();
                  }}
                  className="hud-btn touch-control w-10 h-10 rounded-lg flex items-center justify-center text-white"
                  aria-label="Vehicle horn"
                >
                  <Megaphone className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  gameActions.enterExitVehicle?.();
                }}
                className="hud-btn touch-control h-10 px-2.5 rounded-lg flex items-center gap-1.5 text-white text-xs font-semibold"
                aria-label={inVehicle ? 'Exit vehicle' : 'Enter vehicle'}
              >
                <Car className="w-4 h-4 text-sky-400" />
                <span className="whitespace-nowrap">{inVehicle ? 'EXIT' : 'DRIVE'}</span>
              </button>
            </div>

            {!inVehicle ? (
              <div className="flex items-end gap-2">
                <HoldButton
                  onPress={() => (liveInput.run = true)}
                  onRelease={() => (liveInput.run = false)}
                  className="hud-btn touch-control w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] rounded-full flex flex-col items-center justify-center text-white"
                  ariaLabel="Run"
                >
                  <Footprints className="w-5 h-5" />
                  <span className="text-[9px] font-semibold mt-0.5">RUN</span>
                </HoldButton>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    gameActions.interact?.();
                  }}
                  className="hud-btn touch-control w-[56px] h-[56px] sm:w-[62px] sm:h-[62px] rounded-full flex flex-col items-center justify-center text-white"
                  aria-label="Interact"
                >
                  <Hand className="w-5 h-5 text-amber-300" />
                  <span className="text-[9px] font-semibold mt-0.5">ACT</span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    gameActions.jump?.();
                  }}
                  className="hud-btn touch-control w-[60px] h-[60px] sm:w-[66px] sm:h-[66px] rounded-full flex flex-col items-center justify-center text-white"
                  aria-label="Jump"
                >
                  <ArrowUp className="w-6 h-6" />
                  <span className="text-[9px] font-semibold">JUMP</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5">
                  {driving.transmission === 'manual' && !driving.easyMode && (
                    <HoldButton
                      onPress={() => (liveInput.clutch = true)}
                      onRelease={() => (liveInput.clutch = false)}
                      className="hud-btn touch-control h-9 px-2.5 rounded-lg border-cyan-400/50 text-cyan-200 text-[10px] font-bold"
                      ariaLabel="Clutch"
                    >
                      CLUTCH
                    </HoldButton>
                  )}
                  {isBike && (
                    <>
                      <HoldButton
                        onPress={() => (liveInput.frontBrake = 1)}
                        onRelease={() => (liveInput.frontBrake = 0)}
                        className="hud-btn touch-control h-9 px-2 rounded-lg border-orange-400/50 text-orange-200 text-[10px] font-bold"
                        ariaLabel="Front Bike Brake"
                      >
                        FRT BRK
                      </HoldButton>
                      <HoldButton
                        onPress={() => (liveInput.rearBrake = 1)}
                        onRelease={() => (liveInput.rearBrake = 0)}
                        className="hud-btn touch-control h-9 px-2 rounded-lg border-red-400/50 text-red-200 text-[10px] font-bold"
                        ariaLabel="Rear Bike Brake"
                      >
                        RR BRK
                      </HoldButton>
                    </>
                  )}
                  <HoldButton
                    onPress={() => (liveInput.nitro = true)}
                    onRelease={() => (liveInput.nitro = false)}
                    className="hud-btn touch-control h-9 px-2.5 rounded-lg border-orange-400/70 bg-orange-950/65 text-orange-300 text-[10px] font-black flex items-center gap-1"
                    ariaLabel="Nitro Boost"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    NITRO
                  </HoldButton>
                </div>
                <div className={`flex items-end gap-2 ${driving.brakePosition === 'swapped' ? 'flex-row-reverse' : ''}`}>
                  <HoldButton
                    onPress={() => (liveInput.handbrake = true)}
                    onRelease={() => (liveInput.handbrake = false)}
                    className="hud-btn touch-control rounded-xl border-amber-400/50 text-amber-300 flex items-center justify-center font-bold"
                    ariaLabel="Handbrake"
                  >
                    <div style={{ width: Math.round(48 * pedalScale), height: Math.round(50 * pedalScale) }} className="flex items-center justify-center text-[10px]">
                      HB
                    </div>
                  </HoldButton>

                  <HoldButton
                    onPress={() => (liveInput.brake = 1)}
                    onRelease={() => (liveInput.brake = 0)}
                    className="hud-btn touch-control rounded-xl flex items-center justify-center text-red-300 font-semibold"
                    ariaLabel="Brake or Reverse"
                  >
                    <div style={{ width: Math.round(64 * pedalScale), height: Math.round(56 * pedalScale) }} className="flex items-center justify-center text-xs">
                      BRAKE
                    </div>
                  </HoldButton>

                  <HoldButton
                    onPress={() => (liveInput.throttle = 1)}
                    onRelease={() => (liveInput.throttle = 0)}
                    className="hud-btn touch-control rounded-xl bg-emerald-600/80 border-emerald-300/50 flex items-center justify-center text-white font-bold"
                    ariaLabel="Accelerate"
                  >
                    <div style={{ width: Math.round(72 * pedalScale), height: Math.round(64 * pedalScale) }} className="flex items-center justify-center text-xs">
                      GAS
                    </div>
                  </HoldButton>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
