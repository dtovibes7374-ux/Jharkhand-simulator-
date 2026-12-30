import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Maximize,
  Package,
  Share2,
  ShieldCheck,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';
import { useOnlineStatus } from './useOnlineStatus';

export const GAME_VERSION = '1.0.0';
export const ANDROID_PACKAGE_ID = 'com.abhishagaming.jharkhandlife';
export const ANDROID_ZIP_PATH = '/downloads/jharkhand-life-android-project.zip';
export const ANDROID_ZIP_NAME = 'jharkhand-life-android-project.zip';
export const ANDROID_ZIP_SIZE_LABEL = '2.8 MB';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-[60] flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-600/95 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      Offline Mode — Cached game &amp; local save active
    </div>
  );
};

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 font-semibold text-white transition hover:bg-emerald-500 active:scale-95 ${
          compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-4 text-xs'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-950/60 font-semibold text-emerald-200 transition hover:bg-emerald-900/60 ${
            compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-4 text-xs'
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-sm rounded-xl border border-amber-500/40 bg-zinc-900 p-5 text-zinc-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <h3 className="text-base font-bold text-amber-300">Install on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-md bg-zinc-800 p-1 hover:bg-zinc-700"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.<br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.<br />
                3. Launch <strong>JHARKHAND LIFE</strong> in fullscreen from your home screen.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg bg-amber-500 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

interface AndroidExportModalProps {
  onClose: () => void;
}

const AndroidExportModal: React.FC<AndroidExportModalProps> = ({ onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [busy, setBusy] = useState<'download' | 'share' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'install' | 'guide'>('install');

  const directUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${ANDROID_ZIP_PATH}`
      : ANDROID_ZIP_PATH;

  const fetchZipBlob = async (): Promise<Blob> => {
    const res = await fetch(ANDROID_ZIP_PATH, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.blob();
  };

  const handleMobileDownload = async () => {
    setBusy('download');
    setStatusMsg(null);
    try {
      const blob = await fetchZipBlob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = ANDROID_ZIP_NAME;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);
      setStatusMsg('Download started. Check your phone Downloads folder.');
    } catch {
      setStatusMsg('Preview blocked direct download — tap Copy ZIP Link and open in Chrome.');
    } finally {
      setBusy(null);
    }
  };

  const handleShareSave = async () => {
    setBusy('share');
    setStatusMsg(null);
    try {
      const blob = await fetchZipBlob();
      const file = new File([blob], ANDROID_ZIP_NAME, { type: 'application/zip' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: 'JHARKHAND LIFE Android Project',
          text: `Android Studio project ZIP for JHARKHAND LIFE v${GAME_VERSION} (${ANDROID_PACKAGE_ID})`,
          files: [file],
        });
        setStatusMsg('Shared / saved successfully.');
      } else {
        setStatusMsg('Share sheet unavailable on this browser — use Download or Copy ZIP Link.');
      }
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setStatusMsg('Share cancelled or unavailable — tap Copy ZIP Link and open in Chrome.');
      }
    } finally {
      setBusy(null);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      setStatusMsg('Direct ZIP link copied. Paste it into Chrome on your phone.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusMsg(directUrl);
    }
  };

  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        const scr = screen as Screen & { orientation?: { lock?: (o: string) => Promise<void> } };
        if (scr.orientation?.lock) {
          await scr.orientation.lock('landscape').catch(() => {});
        }
      }
    } catch {
      setStatusMsg('Rotate your phone to landscape and tap fullscreen in Chrome menu.');
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-3">
      <div className="hud-surface-strong flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="./pwa-192x192.png"
              alt="JHARKHAND LIFE"
              className="h-11 w-11 shrink-0 rounded-lg border border-amber-400/50 object-cover"
            />
            <div>
              <h3 className="font-display text-xl font-bold leading-tight text-amber-300">
                Download &amp; Install Game
              </h3>
              <p className="text-[11px] text-slate-300">
                v{GAME_VERSION} · {ANDROID_PACKAGE_ID} · Landscape
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 border-b border-white/10 bg-black/30 p-2">
          <button
            type="button"
            onClick={() => setActiveTab('install')}
            className={`min-h-[36px] rounded-md text-xs font-bold transition ${
              activeTab === 'install'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Install &amp; Export ZIP
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`min-h-[36px] rounded-md text-xs font-bold transition ${
              activeTab === 'guide'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            APK / AAB Build Guide
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3 overflow-y-auto p-4 text-xs">
          {activeTab === 'install' ? (
            <>
              {/* Real Status Cards */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/35 p-2">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300">
                    Web App (PWA)
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-white">Install Ready</div>
                </div>
                <div className="rounded-lg border border-sky-500/35 bg-sky-950/35 p-2">
                  <div className="text-[10px] uppercase tracking-wider text-sky-300">
                    Android ZIP
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-white">
                    {ANDROID_ZIP_SIZE_LABEL} Ready
                  </div>
                </div>
                <div className="rounded-lg border border-amber-500/35 bg-amber-950/35 p-2">
                  <div className="text-[10px] uppercase tracking-wider text-amber-300">
                    APK / AAB
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-white">Build Required</div>
                </div>
              </div>

              {/* Quick Android Home-Screen Install */}
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    Play Fullscreen Offline on Android Now
                  </div>
                  <span className="font-mono text-[10px] text-emerald-200/80">
                    v{GAME_VERSION}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  {isInstalled
                    ? 'Already installed on your device! Launch JHARKHAND LIFE anytime from your home screen.'
                    : isIOS
                      ? 'Tap Safari Share → Add to Home Screen to play fullscreen.'
                      : 'Install directly via Chrome on Android for home-screen icon, landscape fullscreen, and offline local saves.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {isInstallable && !isInstalled && (
                    <button
                      type="button"
                      onClick={install}
                      className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.99]"
                    >
                      <Download className="h-4 w-4" />
                      Install on Phone Now
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 font-semibold text-white hover:bg-white/20"
                  >
                    <Maximize className="h-4 w-4 text-amber-300" />
                    Fullscreen Landscape
                  </button>
                </div>
              </div>

              {/* Real Working Android Studio Project ZIP Download */}
              <div className="space-y-2 rounded-lg border border-amber-500/30 bg-zinc-950/60 p-3">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Package className="h-4 w-4 shrink-0" />
                  Android Studio Project Export (Offline WebView Wrapper)
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  This cloud workspace does not include Java or the Android SDK, so a compiled{' '}
                  <code>.apk</code> / <code>.aab</code> binary cannot be built here. Download the
                  complete, pre-configured Android project ZIP (with your full 3D game bundled
                  inside) to compile a signed APK &amp; Google Play AAB.
                </p>

                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={handleMobileDownload}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-amber-500 font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {busy === 'download'
                    ? 'Downloading ZIP...'
                    : `Download Android Project (.zip · ${ANDROID_ZIP_SIZE_LABEL})`}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={handleShareSave}
                    className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-950/50 font-semibold text-sky-200 hover:bg-sky-900/50 disabled:opacity-60"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {busy === 'share' ? 'Preparing...' : 'Share / Save File'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/10 font-semibold text-white hover:bg-white/20"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Link Copied' : 'Copy ZIP Link'}
                  </button>
                </div>

                {statusMsg && (
                  <div className="break-all rounded-lg border border-amber-400/30 bg-amber-950/40 px-3 py-2 text-[11px] text-amber-200">
                    {statusMsg}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3 text-[11px] leading-relaxed text-slate-300">
              <div className="rounded-lg border border-white/10 bg-black/35 p-3">
                <div className="mb-1.5 font-bold text-emerald-300">
                  Method A: Build Real APK &amp; AAB With No PC (GitHub Actions)
                </div>
                <ol className="list-decimal space-y-1 pl-4">
                  <li>
                    Sync/push this project to your GitHub repo:{' '}
                    <code>dtovibes7374-ux/Jharkhand-simulator-</code>.
                  </li>
                  <li>
                    Open your repo on GitHub → <strong>Actions</strong> →{' '}
                    <strong>Build Android APK &amp; Play Store AAB</strong>.
                  </li>
                  <li>
                    Wait for the build (or tap <strong>Run workflow</strong>), then scroll to{' '}
                    <strong>Artifacts</strong> and download{' '}
                    <strong>JHARKHAND-LIFE-DEBUG-APK</strong> (unzip and tap{' '}
                    <code>app-debug.apk</code> to install on your phone) or{' '}
                    <strong>JHARKHAND-LIFE-PLAY-AAB</strong> (Google Play Store bundle).
                  </li>
                  <li>
                    Optional: add <code>ANDROID_KEYSTORE_BASE64</code>,{' '}
                    <code>ANDROID_KEYSTORE_PASSWORD</code>, <code>ANDROID_KEY_ALIAS</code>, and{' '}
                    <code>ANDROID_KEY_PASSWORD</code> in GitHub Secrets for signed release APKs.
                  </li>
                </ol>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/35 p-3">
                <div className="mb-1.5 font-bold text-amber-300">
                  Method B: Build Signed APK &amp; AAB on PC (Android Studio)
                </div>
                <ol className="list-decimal space-y-1 pl-4">
                  <li>Download and extract <code>{ANDROID_ZIP_NAME}</code>.</li>
                  <li>Open the <code>android/</code> folder in <strong>Android Studio</strong> (JDK 17 + SDK 34).</li>
                  <li>
                    For testing: <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong>.
                  </li>
                  <li>
                    For Play Store: <strong>Build → Generate Signed Bundle / APK → Android App Bundle (.aab)</strong>.
                  </li>
                </ol>
                <div className="mt-2 rounded bg-black/50 p-2 font-mono text-[10px] text-amber-200">
                  cd android &amp;&amp; chmod +x build-android.sh &amp;&amp; ./build-android.sh release
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/35 p-3">
                <div className="mb-1.5 font-bold text-sky-300">
                  How to Install the Built APK on Android
                </div>
                <ol className="list-decimal space-y-1 pl-4">
                  <li>Tap the downloaded <code>app-debug.apk</code> file in your phone&apos;s Files or Downloads app.</li>
                  <li>If prompted, allow <strong>Install unknown apps</strong> for your browser/file manager.</li>
                  <li>Tap <strong>Install</strong>, then open <strong>JHARKHAND LIFE</strong> in fullscreen landscape.</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface DownloadInstallGameButtonProps {
  compact?: boolean;
}

export const DownloadInstallGameButton: React.FC<DownloadInstallGameButtonProps> = ({
  compact = false,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-emerald-400/50 bg-gradient-to-r from-emerald-700 to-emerald-600 px-3 text-xs font-bold text-white shadow-md transition hover:brightness-110 active:scale-95"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>INSTALL / APK</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[50px] items-center gap-2.5 rounded-lg border border-emerald-300/60 bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-left text-white shadow-[0_6px_20px_rgba(16,185,129,0.3)] transition hover:brightness-110 active:scale-95"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-black/25">
            <Download className="h-4 w-4 text-emerald-100" />
          </div>
          <div className="leading-tight">
            <div className="text-xs font-extrabold tracking-wide uppercase whitespace-nowrap">
              Download &amp; Install Game
            </div>
            <div className="text-[10px] font-medium text-emerald-100/90 tabular-nums whitespace-nowrap">
              Android v{GAME_VERSION} · {ANDROID_ZIP_SIZE_LABEL} ZIP · PWA
            </div>
          </div>
        </button>
      )}

      {open && <AndroidExportModal onClose={() => setOpen(false)} />}
    </>
  );
};

// Backwards-compatible export alias used on Intro, Login, Pause, and Settings menus.
export const AndroidExportButton = DownloadInstallGameButton;
