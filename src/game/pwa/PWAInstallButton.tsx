import React, { useState } from 'react';
import { Check, Copy, Download, Share2, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';
import { useOnlineStatus } from './useOnlineStatus';

const ANDROID_ZIP_PATH = '/downloads/jharkhand-life-android-project.zip';
const ANDROID_ZIP_NAME = 'jharkhand-life-android-project.zip';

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
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4">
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

interface AndroidExportButtonProps {
  compact?: boolean;
}

export const AndroidExportButton: React.FC<AndroidExportButtonProps> = ({ compact = false }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'download' | 'share' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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
      setStatusMsg('Could not download inside this preview. Tap Copy Link and open in Chrome.');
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
          text: 'Android Studio WebView project ZIP for JHARKHAND LIFE (com.abhishagaming.jharkhandlife)',
          files: [file],
        });
        setStatusMsg('Shared / saved successfully.');
      } else {
        setStatusMsg('Share sheet unavailable on this browser — use Download or Copy Link.');
      }
    } catch (err) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        setStatusMsg('Share cancelled or unavailable — use Copy Link in Chrome.');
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

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/40 bg-zinc-900/80 font-semibold text-amber-200 transition hover:bg-zinc-800 ${
          compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-3.5 text-xs'
        }`}
      >
        <Smartphone className="h-4 w-4 shrink-0 text-amber-400" />
        ANDROID EXPORT
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3">
          <div className="hud-surface-strong flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl text-zinc-100">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div>
                <h3 className="font-display text-xl font-bold text-amber-300">
                  Android Project &amp; PWA Export
                </h3>
                <p className="text-[11px] text-slate-300">
                  com.abhishagaming.jharkhandlife · v1.0.0 · Landscape WebView
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto p-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300">
                    Android ZIP Source
                  </div>
                  <div className="mt-0.5 font-bold text-white">Ready (2.8 MB)</div>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-amber-300">
                    APK / AAB Binary
                  </div>
                  <div className="mt-0.5 font-bold text-white">Build in Android Studio</div>
                </div>
              </div>

              <button
                type="button"
                disabled={busy !== null}
                onClick={handleMobileDownload}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-amber-500 font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {busy === 'download'
                  ? 'Downloading ZIP...'
                  : 'Download Android Project (.zip · 2.8 MB)'}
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
                <div className="rounded-lg border border-amber-400/30 bg-amber-950/40 px-3 py-2 text-[11px] text-amber-200 break-all">
                  {statusMsg}
                </div>
              )}

              <div className="space-y-1.5 rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-[11px] text-slate-200">
                <div className="text-amber-300"># Build APK / AAB on PC (Android Studio)</div>
                <div>unzip jharkhand-life-android-project.zip</div>
                <div>cd android &amp;&amp; chmod +x build-android.sh</div>
                <div>./build-android.sh release</div>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-slate-300">
                <div className="mb-1 font-bold text-white">If embedded preview blocks downloads:</div>
                Tap <strong>Copy ZIP Link</strong> and paste it into <strong>Chrome on your phone</strong>, or open the shared app URL directly outside the preview frame.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
