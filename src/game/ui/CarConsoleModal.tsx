import { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sliders,
  Square,
  Volume2,
  WifiOff,
  X,
  Youtube,
} from 'lucide-react';
import { gameActions, useGameStore } from '../GameState';
import { getValidYouTubeChannelUrl, pauseGameForExternalLink } from '../promotion/PromotionConfig';

interface YTPlayerInstance {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  setVolume: (vol: number) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height?: string | number;
      width?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Strict parser accepting only valid official YouTube video URLs or 11-char IDs. */
function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'music.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx >= 0 && parts[embedIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadOfficialYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timeout = window.setTimeout(() => {
      ytApiPromise = null;
      reject(new Error('YouTube Player API load timed out.'));
    }, 10000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (typeof prevReady === 'function') prevReady();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube Player API unavailable.'));
    };

    const existing = document.getElementById('official-yt-iframe-api');
    if (!existing) {
      const tag = document.createElement('script');
      tag.id = 'official-yt-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeout);
        ytApiPromise = null;
        reject(new Error('Could not reach youtube.com. Check internet connection.'));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export function CarConsoleModal() {
  const open = useGameStore((s) => s.carConsoleOpen);
  const setCarConsoleOpen = useGameStore((s) => s.setCarConsoleOpen);
  const vehicleName = useGameStore((s) => s.currentVehicleName);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const myChannelUrl = getValidYouTubeChannelUrl();

  const [compact, setCompact] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);
  const [ytVolume, setYtVolume] = useState(75);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('Paste a YouTube link to play via official YouTube Player.');
  const [bassBoost, setBassBoost] = useState(70);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => {
      setIsOnline(false);
      setErrorMsg('Internet nahi hai (Offline). YouTube video chalane ke liye internet chalu karein.');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Create or update the official visible YouTube IFrame Player
  useEffect(() => {
    if (!open || !videoId || !mountRef.current) return;
    if (!navigator.onLine) {
      setErrorMsg('Internet nahi hai (Offline). YouTube Player requires an active connection.');
      return;
    }

    let cancelled = false;
    setErrorMsg(null);
    setStatusMsg('Loading official YouTube IFrame Player...');

    loadOfficialYouTubeApi()
      .then((YT) => {
        if (cancelled || !mountRef.current) return;
        if (playerRef.current) {
          playerRef.current.loadVideoById(videoId);
          playerRef.current.setVolume(ytVolume);
          setStatusMsg('Loaded in official YouTube Player.');
          return;
        }
        const host = document.createElement('div');
        mountRef.current.innerHTML = '';
        mountRef.current.appendChild(host);
        playerRef.current = new YT.Player(host, {
          width: '100%',
          height: '100%',
          videoId,
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
          },
          events: {
            onReady: (e) => {
              e.target.setVolume(ytVolume);
              e.target.playVideo();
              setStatusMsg('Playing via official YouTube IFrame Player.');
            },
            onStateChange: (e) => {
              if (e.data === 1) setIsPlaying(true);
              else if (e.data === 2 || e.data === 0) setIsPlaying(false);
            },
            onError: (e) => {
              setIsPlaying(false);
              if (e.data === 101 || e.data === 150) {
                setErrorMsg('Video owner disabled embedded playback. Try another YouTube video link.');
              } else if (e.data === 100 || e.data === 2) {
                setErrorMsg('Galat ya unavailable YouTube link. Please check the URL.');
              } else {
                setErrorMsg('YouTube playback error. Check internet or try another link.');
              }
            },
          },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error
            ? `Internet / YouTube API error: ${err.message}`
            : 'Could not load official YouTube Player.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [open, videoId]);

  useEffect(() => {
    if (playerRef.current) {
      try {
        playerRef.current.setVolume(ytVolume);
      } catch {
        // ignore if player not yet ready
      }
    }
  }, [ytVolume]);

  useEffect(() => {
    if (!open && playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      setIsPlaying(false);
    }
  }, [open]);

  if (!open) return null;

  const handleLoadUrl = () => {
    if (!isOnline || !navigator.onLine) {
      setErrorMsg('Internet nahi hai (Offline). YouTube video chalane ke liye internet chalu karein.');
      return;
    }
    const parsed = parseYouTubeVideoId(urlInput);
    if (!parsed) {
      setErrorMsg('Galat YouTube link! Example: https://youtu.be/VIDEO_ID ya https://www.youtube.com/watch?v=VIDEO_ID');
      return;
    }
    setErrorMsg(null);
    setVideoId(parsed);
  };

  const handlePlay = () => {
    if (!videoId) {
      setErrorMsg('Pehle ek sahi YouTube link paste karke Load dabayein.');
      return;
    }
    playerRef.current?.playVideo();
  };

  const handlePause = () => {
    playerRef.current?.pauseVideo();
  };

  const handleStop = () => {
    playerRef.current?.stopVideo();
    setIsPlaying(false);
  };

  const setEngineVol = (v: number) => {
    updateSettings({ engineVolume: v });
    gameActions.applySettings?.();
  };

  const setGameMusicVol = (v: number) => {
    updateSettings({ musicVolume: v });
    gameActions.applySettings?.();
  };

  return (
    <div
      className={
        compact
          ? 'fixed right-2.5 top-[156px] z-40 w-[252px] rounded-xl border border-sky-400/50 bg-slate-950/95 shadow-2xl overflow-hidden pointer-events-auto'
          : 'fixed inset-0 z-40 flex items-center justify-center p-3 bg-black/65 pointer-events-auto'
      }
    >
      <div
        className={
          compact
            ? 'w-full'
            : 'w-full max-w-[780px] max-h-[92vh] overflow-y-auto rounded-2xl border border-sky-400/45 bg-slate-950/96 shadow-2xl'
        }
      >
        {/* Top Bar */}
        <div className={`flex items-center justify-between border-b border-white/10 bg-slate-900 ${compact ? 'px-2.5 py-1.5' : 'px-4 py-2.5'}`}>
          <div className="flex items-center gap-2">
            {compact ? (
              <Disc3 className="w-3.5 h-3.5 text-sky-300" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300">
                <Disc3 className="w-4 h-4" />
              </div>
            )}
            <div>
              <div className={compact ? 'text-[10px] font-black tracking-wider text-sky-300' : 'text-xs sm:text-sm font-black tracking-wider text-white'}>
                {compact ? 'SONIC BASS PRO' : `SONIC DRIVE CONSOLE · ${vehicleName || 'VEHICLE'}`}
              </div>
              {!compact && (
                <div className="text-[10px] text-sky-300/90">
                  Deep-Bass Audio Deck · Official YouTube IFrame Player
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCompact(!compact)}
              className={
                compact
                  ? 'p-1 text-slate-300 hover:text-white'
                  : 'rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold text-slate-200 hover:border-sky-400 flex items-center gap-1'
              }
              aria-label={compact ? 'Expand console' : 'Mini drive view'}
            >
              {compact ? <Maximize2 className="w-3.5 h-3.5" /> : <><Minimize2 className="w-3.5 h-3.5" /> Mini Drive View</>}
            </button>
            <button
              type="button"
              onClick={() => setCarConsoleOpen(false)}
              className={
                compact
                  ? 'p-1 text-slate-300 hover:text-rose-400'
                  : 'rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:text-rose-400'
              }
              aria-label="Close car console"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className={compact ? 'p-0' : 'grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5'}>
          {/* Persistent Visible Official YouTube IFrame Player */}
          <div className={compact ? 'flex flex-col' : 'md:col-span-7 flex flex-col gap-2.5'}>
            {!compact && !isOnline && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950/80 px-3 py-2 text-[11px] font-semibold text-amber-200">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>Internet off hai. Offline mode me YouTube playback available nahi hai.</span>
              </div>
            )}

            {!compact && (
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLoadUrl();
                  }}
                  placeholder="Paste YouTube link (youtube.com / youtu.be)..."
                  className="flex-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
                <button
                  type="button"
                  onClick={handleLoadUrl}
                  className="rounded-lg bg-sky-500 hover:bg-sky-400 px-3.5 py-2 text-xs font-black text-slate-950 whitespace-nowrap"
                >
                  Load
                </button>
                {myChannelUrl && (
                  <a
                    href={myChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      pauseGameForExternalLink();
                      setCarConsoleOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-500 px-2.5 py-2 text-[11px] font-black text-white whitespace-nowrap"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                    मेरा चैनल
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {!compact && errorMsg && (
              <div className="rounded-lg border border-rose-500/50 bg-rose-950/85 px-3 py-2 text-[11px] font-semibold text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Single persistent YouTube IFrame DOM host */}
            <div className={`relative w-full aspect-video overflow-hidden bg-black ${compact ? '' : 'rounded-xl border border-white/15'}`}>
              <div ref={mountRef} className="w-full h-full" />
              {!videoId && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center gap-1.5">
                  <Play className={`${compact ? 'w-5 h-5' : 'w-8 h-8'} text-sky-400/70`} />
                  <div className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-slate-200`}>
                    {compact ? 'No YouTube video loaded' : 'Official YouTube Screen'}
                  </div>
                  {!compact && (
                    <div className="text-[10px] text-slate-400 max-w-[260px]">
                      YouTube link paste karein aur Load dabayein. Video seedha yahan screen par chalega (no audio download or extraction).
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Playback Buttons */}
            <div
              className={
                compact
                  ? 'flex items-center justify-between gap-1 px-2 py-1.5 bg-slate-950'
                  : 'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900 px-3 py-2'
              }
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePlay}
                  className={
                    compact
                      ? 'p-1.5 rounded bg-emerald-600/80 text-white'
                      : 'flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white'
                  }
                  aria-label="Play"
                >
                  <Play className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                  {!compact && 'Play'}
                </button>
                <button
                  type="button"
                  onClick={handlePause}
                  className={
                    compact
                      ? 'p-1.5 rounded bg-amber-600/80 text-white'
                      : 'flex items-center gap-1 rounded-lg bg-amber-600 hover:bg-amber-500 px-3 py-1.5 text-xs font-bold text-white'
                  }
                  aria-label="Pause"
                >
                  <Pause className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                  {!compact && 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  className={
                    compact
                      ? 'p-1.5 rounded bg-slate-700 text-white'
                      : 'flex items-center gap-1 rounded-lg bg-slate-700 hover:bg-slate-600 px-2.5 py-1.5 text-xs font-bold text-white'
                  }
                  aria-label="Stop"
                >
                  <Square className="w-3 h-3" />
                  {!compact && 'Stop'}
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                {!compact && <Volume2 className="w-3.5 h-3.5 text-sky-300" />}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={ytVolume}
                  onChange={(e) => setYtVolume(Number(e.target.value))}
                  className={compact ? 'w-20 accent-sky-400' : 'w-24 accent-sky-400'}
                  aria-label="YouTube player volume"
                />
                {!compact && <span className="text-[10px] font-mono text-sky-300 w-7 tabular-nums">{ytVolume}%</span>}
              </div>
            </div>
            {!compact && (
              <div className="text-[10px] text-slate-400">
                {isPlaying ? 'Playing now · ' : ''}
                {statusMsg}
              </div>
            )}
          </div>

          {/* Right: Deep-Bass Style Speaker Deck & Independent Engine / Music Mixer */}
          {!compact && (
            <div className="md:col-span-5 flex flex-col gap-3">
              {/* Unbranded Deep-Bass Woofer Speaker UI */}
              <div className="rounded-xl border border-amber-400/35 bg-gradient-to-b from-slate-900 to-zinc-950 p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black tracking-[0.18em] text-amber-300">
                    JHARKHAND BASS PRO
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">
                    {bassBoost}% PUNCH
                  </span>
                </div>
                <div className="flex items-center justify-around py-2">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="relative w-20 h-20 rounded-full border-4 border-zinc-700 bg-zinc-900 flex items-center justify-center shadow-inner"
                    >
                      <div className="w-14 h-14 rounded-full border-2 border-amber-500/50 bg-gradient-to-br from-zinc-800 to-black flex items-center justify-center">
                        <div className="w-7 h-7 rounded-full border border-zinc-500 bg-zinc-950 flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] text-slate-300 mb-1">
                    <span>Deep Bass EQ Visual</span>
                    <span className="font-mono tabular-nums">{bassBoost}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={bassBoost}
                    onChange={(e) => setBassBoost(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>

              {/* Separate Engine & Music Volume Mixer */}
              <div className="rounded-xl border border-white/10 bg-slate-900 p-3.5 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-black tracking-wider text-slate-100">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  <span>INDEPENDENT AUDIO MIXER</span>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Engine &amp; Exhaust Volume</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {Math.round(settings.engineVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={settings.engineVolume}
                    onChange={(e) => setEngineVol(parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>Game Music Volume</span>
                    <span className="font-mono tabular-nums text-sky-300">
                      {Math.round(settings.musicVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={settings.musicVolume}
                    onChange={(e) => setGameMusicVol(parseFloat(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>YouTube Player Volume</span>
                    <span className="font-mono tabular-nums text-emerald-300">{ytVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ytVolume}
                    onChange={(e) => setYtVolume(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
