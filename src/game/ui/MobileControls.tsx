import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Briefcase,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Eye,
  Footprints,
  Hand,
  Home,
  Lamp,
  Lightbulb,
  Megaphone,
  ShoppingBag,
  Smartphone,
  Volume2,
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

export function MobileControls() {
  const controlsVisible = useGameStore((s) => s.settings.controlsVisible);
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
  const setOverlay = useGameStore((s) => s.setOverlay);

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
    liveInput.run = false;
    setJoyKnob({ x: 0, y: 0 });
    return () => {
      liveInput.moveX = 0;
      liveInput.moveY = 0;
      liveInput.steer = 0;
      liveInput.throttle = 0;
      liveInput.brake = 0;
      liveInput.run = false;
    };
  }, [inVehicle]);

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

      {/* Contextual Interact Banner */}
      {interactPrompt && (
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

      {!controlsVisible ? null : (
        <>
          {/* LEFT SIDE: Joystick / Steering */}
          <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-5 pointer-events-auto z-20 flex flex-col gap-2">
            {inVehicle && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.setIndicator?.(-1);
                  }}
                  className={`hud-btn h-8 w-9 rounded-md flex items-center justify-center text-xs font-bold ${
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
                  className={`hud-btn h-8 px-2.5 rounded-md flex items-center gap-1 text-[10px] font-bold ${
                    headlightsOn ? 'border-yellow-300 text-yellow-300' : 'text-slate-300'
                  }`}
                  aria-label="Headlights"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  LIGHT
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    gameActions.setIndicator?.(1);
                  }}
                  className={`hud-btn h-8 w-9 rounded-md flex items-center justify-center text-xs font-bold ${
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
                  DOOR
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
                  CAB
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
            ) : (
              <div className="flex items-center gap-2">
                <HoldButton
                  onPress={() => (liveInput.steer = -1)}
                  onRelease={() => (liveInput.steer = 0)}
                  className="hud-btn touch-control w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center text-white"
                  ariaLabel="Steer Left"
                >
                  <ChevronLeft className="w-8 h-8" />
                </HoldButton>
                <HoldButton
                  onPress={() => (liveInput.steer = 1)}
                  onRelease={() => (liveInput.steer = 0)}
                  className="hud-btn touch-control w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center text-white"
                  ariaLabel="Steer Right"
                >
                  <ChevronRight className="w-8 h-8" />
                </HoldButton>
              </div>
            )}
          </div>

          {/* BOTTOM CENTER: Driving Speedometer, Gear & Fuel */}
          {inVehicle && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 hud-surface px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-3 pointer-events-none">
              <div className="text-center">
                <div className="font-mono text-xl sm:text-3xl font-semibold text-white leading-none tabular-nums">
                  {speedKmh}
                </div>
                <div className="text-[10px] text-slate-400 tracking-wide">km/h</div>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-400/50 bg-zinc-950 font-mono text-sm font-black text-amber-300">
                {vehicleGear}
              </div>
              <div className="min-w-[78px] sm:min-w-[96px]">
                <div className="flex items-center justify-between text-[10px] text-slate-300 mb-1">
                  <span className="truncate max-w-[56px] sm:max-w-[74px]">{vehicleName}</span>
                  <span className="font-mono tabular-nums">{fuelPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${fuelPct < 25 ? 'bg-red-500' : 'bg-amber-400'}`}
                    style={{ width: `${fuelPct}%` }}
                  />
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
              <div className="flex items-end gap-2">
                <HoldButton
                  onPress={() => (liveInput.brake = 1)}
                  onRelease={() => (liveInput.brake = 0)}
                  className="hud-btn touch-control w-16 h-14 sm:w-[74px] sm:h-16 rounded-xl flex flex-col items-center justify-center text-red-300 font-semibold"
                  ariaLabel="Brake or Reverse"
                >
                  <span className="text-xs">BRAKE</span>
                </HoldButton>

                <HoldButton
                  onPress={() => (liveInput.throttle = 1)}
                  onRelease={() => (liveInput.throttle = 0)}
                  className="hud-btn touch-control w-[72px] h-16 sm:w-[82px] sm:h-[72px] rounded-xl bg-emerald-600/80 border-emerald-300/50 flex flex-col items-center justify-center text-white font-bold"
                  ariaLabel="Accelerate"
                >
                  <span className="text-xs">GAS</span>
                </HoldButton>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
