import { useEffect, useState } from 'react';
import { ExternalLink, Instagram, MessageCircle, X, Youtube } from 'lucide-react';
import { useGameStore } from '../GameState';
import {
  canShowAutoPromoPopup,
  getActivePromoLinks,
  getFirstValidMessageUrl,
  pauseGameForExternalLink,
  recordPopupShownNow,
} from '../promotion/PromotionConfig';

interface PromoTriggerDetail {
  reason: 'mission' | 'menu';
}

declare global {
  interface Window {
    __jharkhandClosePromoPopup?: () => boolean;
  }
}

const PROMO_EVENT_NAME = 'jharkhand-life:promo-trigger';

/**
 * Safe helper to trigger the throttled promotion popup from anywhere (e.g. mission completion).
 * Respects promotion.json enabled flag, show_after_mission, show_in_menu, show_during_driving=false,
 * and the minimum 5-minute interval between popups.
 */
export function requestPromotionPopup(reason: 'mission' | 'menu'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PromoTriggerDetail>(PROMO_EVENT_NAME, { detail: { reason } }));
}

export function PromotionPopup() {
  const screen = useGameStore((s) => s.screen);
  const overlay = useGameStore((s) => s.overlay);
  const cutsceneActive = useGameStore((s) => Boolean(s.cutscene?.active));
  const [open, setOpen] = useState(false);

  // Never show while actively driving if open somehow
  useEffect(() => {
    const onTrigger = (e: Event) => {
      const custom = e as CustomEvent<PromoTriggerDetail>;
      const reason = custom.detail?.reason ?? 'menu';
      const st = useGameStore.getState();

      // Strictly block during cutscenes or when a modal/store/phone is already open on top
      if (st.cutscene?.active) return;
      if (reason === 'menu' && st.screen !== 'menu' && st.screen !== 'paused') return;
      if (!canShowAutoPromoPopup(reason)) return;

      // Wait until player is not actively driving? After mission completion, we pause cleanly so
      // clicking links or closing feels calm and never interrupts driving mid-turn.
      if (reason === 'mission' && st.screen === 'playing') {
        st.setScreen('paused');
      }
      recordPopupShownNow();
      setOpen(true);
    };

    window.addEventListener(PROMO_EVENT_NAME, onTrigger);
    return () => window.removeEventListener(PROMO_EVENT_NAME, onTrigger);
  }, []);

  // Automatically offer (throttled by 5 minutes) when entering Main Menu or Pause Menu
  useEffect(() => {
    if (cutsceneActive || overlay !== 'none') return;
    if (screen === 'menu' || screen === 'paused') {
      const timer = window.setTimeout(() => {
        const st = useGameStore.getState();
        if (st.cutscene?.active || st.overlay !== 'none') return;
        if (st.screen !== 'menu' && st.screen !== 'paused') return;
        if (canShowAutoPromoPopup('menu')) {
          recordPopupShownNow();
          setOpen(true);
        }
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [screen, overlay, cutsceneActive]);

  useEffect(() => {
    if (!open) return;
    window.__jharkhandClosePromoPopup = () => {
      setOpen(false);
      return true;
    };
    return () => {
      delete window.__jharkhandClosePromoPopup;
    };
  }, [open]);

  if (!open) return null;

  const links = getActivePromoLinks();
  if (links.length === 0) return null;

  const ytLink = links.find((l) => l.id === 'youtube');
  const igAbhisa = links.find((l) => l.id === 'instagram_abhisa');
  const igDto = links.find((l) => l.id === 'instagram_dto');
  const messageUrl = getFirstValidMessageUrl();

  const handleLinkClick = () => {
    pauseGameForExternalLink();
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="प्रचार"
    >
      <div className="w-full max-w-sm rounded-2xl border border-amber-400/50 bg-slate-950 shadow-2xl overflow-hidden">
        {/* Header with mandatory "प्रचार" disclosure label and clear Close (X) button */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950">
              प्रचार
            </span>
            <span className="text-xs font-bold tracking-wider text-slate-200 uppercase">
              Creator Channels
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-rose-600"
            aria-label="Close promotion popup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3 p-4">
          <div>
            <h3 className="text-base font-black text-white">
              Abhisha Gaming · JHARKHAND LIFE
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              नए अपडेट्स, गेमप्ले वीडियो और झारखण्ड ओपन वर्ल्ड की झलक के लिए हमारे चैनल से जुड़ें।
            </p>
          </div>

          <div className="space-y-2">
            {ytLink && (
              <a
                href={ytLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="flex w-full items-center justify-between rounded-xl bg-red-600 px-4 py-2.5 text-sm font-black text-white hover:bg-red-500 active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <Youtube className="h-4 w-4" />
                  Subscribe · {ytLink.handle}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {igAbhisa && (
              <a
                href={igAbhisa.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="flex w-full items-center justify-between rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-black text-white hover:bg-pink-500 active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <Instagram className="h-4 w-4" />
                  Follow · {igAbhisa.handle}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {igDto && (
              <a
                href={igDto.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="flex w-full items-center justify-between rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-black text-white hover:bg-purple-500 active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <Instagram className="h-4 w-4" />
                  Follow · {igDto.handle}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {messageUrl && (
              <a
                href={messageUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className="flex w-full items-center justify-between rounded-xl border border-sky-400/50 bg-sky-600/25 px-4 py-2.5 text-sm font-black text-sky-200 hover:bg-sky-600/40 active:scale-[0.98]"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Message
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <p className="text-[11px] leading-snug text-slate-400">
            पूरी तरह वैकल्पिक — खेलने के लिए Subscribe या Follow करना ज़रूरी नहीं है और इसके बदले कोई गेम इनाम नहीं मिलता।
          </p>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full rounded-xl border border-white/15 bg-white/10 py-2 text-xs font-bold text-slate-200 hover:bg-white/20"
          >
            अभी नहीं · गेम जारी रखें
          </button>
        </div>
      </div>
    </div>
  );
}
