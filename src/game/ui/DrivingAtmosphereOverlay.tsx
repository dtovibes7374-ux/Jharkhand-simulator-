import { useEffect, useState } from 'react';
import { liveTelemetry, useGameStore } from '../GameState';

/**
 * Lightweight GPU-composited screen-space driving atmosphere overlay.
 * ZERO backdrop-filter over WebGL (keeps Android GPUs and software GL fast!).
 * Renders:
 * 1. Cinematic color grading (sunrise, daytime, golden hour, sunset, night, rain, fog)
 * 2. Speed-based radial motion blur & edge streaks (ramps smoothly above 55 km/h)
 * 3. Windshield rain droplets & streaks when driving in rain/heavy rain
 * 4. Subtle cinematic headlight/sunset bloom vignette
 */
export function DrivingAtmosphereOverlay() {
  const screen = useGameStore((s) => s.screen);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const weather = useGameStore((s) => s.weather);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const graphics = useGameStore((s) => s.settings.graphics);
  const inVehicle = useGameStore((s) => s.inVehicle);
  const [speedKmh, setSpeedKmh] = useState(0);

  useEffect(() => {
    if (screen !== 'playing') return;
    const id = window.setInterval(() => {
      setSpeedKmh(liveTelemetry.vehicleSpeedKmh);
    }, 90);
    return () => window.clearInterval(id);
  }, [screen]);

  if (screen !== 'playing') return null;

  const isRain = weather === 'rain' || weather === 'heavy_rain';
  const isHeavyRain = weather === 'heavy_rain';
  const isFog = weather === 'fog' || weather === 'mist';
  const isSunrise = timeOfDay >= 5.0 && timeOfDay < 7.4;
  const isGolden = timeOfDay >= 15.8 && timeOfDay < 17.6;
  const isSunset = timeOfDay >= 17.6 && timeOfDay < 19.3;
  const isNight = timeOfDay < 5.0 || timeOfDay >= 19.3;

  // Balanced, natural cinematic color grading wash (never oversaturated)
  let gradeBg = 'transparent';
  let vignetteRgba = 'rgba(0,0,0,0.22)';
  if (isRain) {
    gradeBg = 'linear-gradient(180deg, rgba(16,38,62,0.14) 0%, rgba(18,32,48,0.08) 100%)';
    vignetteRgba = 'rgba(8,18,30,0.34)';
  } else if (isFog) {
    gradeBg = 'linear-gradient(180deg, rgba(214,225,235,0.16) 0%, rgba(190,205,218,0.06) 100%)';
    vignetteRgba = 'rgba(42,54,66,0.24)';
  } else if (isSunrise) {
    gradeBg = 'linear-gradient(180deg, rgba(255,168,108,0.11) 0%, rgba(255,214,158,0.04) 55%, rgba(28,36,68,0.08) 100%)';
    vignetteRgba = 'rgba(32,16,12,0.24)';
  } else if (isGolden) {
    gradeBg = 'linear-gradient(180deg, rgba(255,196,112,0.09) 0%, rgba(255,176,84,0.03) 100%)';
    vignetteRgba = 'rgba(26,18,8,0.22)';
  } else if (isSunset) {
    gradeBg = 'linear-gradient(180deg, rgba(235,98,64,0.14) 0%, rgba(62,42,88,0.11) 100%)';
    vignetteRgba = 'rgba(24,10,24,0.32)';
  } else if (isNight) {
    gradeBg = 'linear-gradient(180deg, rgba(8,22,52,0.18) 0%, rgba(6,14,32,0.12) 100%)';
    vignetteRgba = 'rgba(2,6,18,0.42)';
  }

  // Speed motion blur strength scales cleanly above 55 km/h (disabled on LOW)
  const allowSpeedFX = graphics !== 'LOW';
  const speedRatio =
    inVehicle && allowSpeedFX ? Math.min(1, Math.max(0, (speedKmh - 55) / 85)) : 0;
  const streakAlpha = speedRatio * (graphics === 'ULTRA' ? 0.42 : graphics === 'HIGH' ? 0.3 : 0.18);

  // Windshield rain droplet streaks (stronger in Cockpit view / Heavy Rain)
  const showWindshieldRain = isRain && graphics !== 'LOW' && (inVehicle || isHeavyRain);
  const rainOpacity = (isHeavyRain ? 0.44 : 0.26) * (cameraMode === 2 ? 1.25 : 0.72);

  return (
    <div className="fixed inset-0 z-[8] pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {/* 1. Cinematic Color Grading Wash */}
      <div className="absolute inset-0 transition-opacity duration-700" style={{ background: gradeBg }} />

      {/* 2. Natural Cinematic Vignette + Speed Tunnel Focus */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, transparent ${Math.round(
            58 - speedRatio * 18
          )}%, ${vignetteRgba} 100%)`,
        }}
      />

      {/* 3. Subtle Sunrise / Sunset Bloom Horizon Flare */}
      {(isSunrise || isGolden || isSunset) && !isRain && !isFog && graphics !== 'LOW' && (
        <div
          className="absolute inset-x-0 top-0 h-[38%]"
          style={{
            background: isSunset
              ? 'radial-gradient(ellipse 65% 55% at 50% 18%, rgba(255,152,86,0.16) 0%, transparent 72%)'
              : 'radial-gradient(ellipse 60% 50% at 50% 14%, rgba(255,214,132,0.12) 0%, transparent 70%)',
          }}
        />
      )}

      {/* 4. Speed-Based Edge Motion Streaks (increases dynamically with vehicle speed) */}
      {streakAlpha > 0.02 && (
        <div
          className="absolute inset-0"
          style={{
            opacity: streakAlpha,
            backgroundImage:
              'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.22) 0deg, rgba(255,255,255,0.0) 1.4deg, rgba(255,255,255,0.0) 9deg)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.65) 78%, rgba(0,0,0,1) 100%)',
            maskImage:
              'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.65) 78%, rgba(0,0,0,1) 100%)',
          }}
        />
      )}

      {/* 5. Windshield Rain Water Streaks & Droplets */}
      {showWindshieldRain && (
        <div
          className="absolute inset-0"
          style={{
            opacity: Math.min(0.65, rainOpacity),
            backgroundImage:
              'repeating-linear-gradient(102deg, transparent 0px, transparent 52px, rgba(205,232,255,0.22) 53px, rgba(205,232,255,0.0) 56px), radial-gradient(circle at 18% 28%, rgba(220,240,255,0.42) 0px, rgba(220,240,255,0) 4px), radial-gradient(circle at 74% 38%, rgba(220,240,255,0.38) 0px, rgba(220,240,255,0) 5px), radial-gradient(circle at 86% 68%, rgba(220,240,255,0.34) 0px, rgba(220,240,255,0) 6px), radial-gradient(circle at 12% 72%, rgba(220,240,255,0.36) 0px, rgba(220,240,255,0) 5px)',
          }}
        />
      )}
    </div>
  );
}
