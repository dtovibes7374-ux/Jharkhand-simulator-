import rawConfig from '../../config/promotion.json';
import { gameActions, useGameStore } from '../GameState';

export interface PromotionSettings {
  enabled: boolean;
  youtube: string;
  instagram_abhisa: string;
  instagram_dto: string;
  popup_interval_minutes: number;
  show_during_driving: boolean;
  show_after_mission: boolean;
  show_in_menu: boolean;
  require_follow: boolean;
  reward_for_follow: boolean;
}

export interface PromoLinkItem {
  id: 'youtube' | 'instagram_abhisa' | 'instagram_dto';
  kind: 'youtube' | 'instagram';
  label: string;
  hindiLabel: string;
  actionLabel: string;
  handle: string;
  url: string;
  messageUrl?: string;
}

const PROMO_LAST_SHOWN_KEY = 'jharkhand_life_promo_last_shown_ms';

export function getPromotionSettings(): PromotionSettings {
  const p = rawConfig?.promotion;
  return {
    enabled: Boolean(p?.enabled),
    youtube: typeof p?.youtube === 'string' ? p.youtube.trim() : '',
    instagram_abhisa: typeof p?.instagram_abhisa === 'string' ? p.instagram_abhisa.trim() : '',
    instagram_dto: typeof p?.instagram_dto === 'string' ? p.instagram_dto.trim() : '',
    popup_interval_minutes:
      typeof p?.popup_interval_minutes === 'number' && Number.isFinite(p.popup_interval_minutes)
        ? Math.max(1, p.popup_interval_minutes)
        : 5,
    show_during_driving: false, // Hard safety: never interrupt active driving
    show_after_mission: p?.show_after_mission !== false,
    show_in_menu: p?.show_in_menu !== false,
    require_follow: false, // Never force user to follow
    reward_for_follow: false, // Never reward following
  };
}

/**
 * Strictly validates a promotion URL.
 * Returns false if empty, malformed, not http(s), or still contains bracketed placeholder text
 * like "[abhishagaming75_username]", "[dto_vibes_username]", or "[ @abhishagaming75 ]".
 */
export function isValidPromoUrl(raw: string | undefined | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.includes('[') || trimmed.includes(']') || trimmed.includes('%5B') || trimmed.includes('%5D')) {
    return false;
  }
  if (/username\s*$/i.test(trimmed) || /your_?handle/i.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    const path = parsed.pathname.replace(/\/+$/, '');
    if (!path || path === '/') return false;
    return true;
  } catch {
    return false;
  }
}

function extractHandle(url: string, fallback: string): string {
  try {
    const parsed = new URL(url);
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
    if (!cleanPath) return fallback;
    const seg = cleanPath.split('/')[0];
    return seg.startsWith('@') ? seg : `@${seg}`;
  } catch {
    return fallback;
  }
}

function buildInstagramMessageUrl(url: string): string | undefined {
  if (!isValidPromoUrl(url)) return undefined;
  try {
    const parsed = new URL(url);
    const username = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
    if (!username || username.includes('[') || username.includes(']')) return undefined;
    return `https://ig.me/m/${encodeURIComponent(username)}`;
  } catch {
    return undefined;
  }
}

export function getActivePromoLinks(): PromoLinkItem[] {
  const cfg = getPromotionSettings();
  if (!cfg.enabled) return [];

  const links: PromoLinkItem[] = [];

  if (isValidPromoUrl(cfg.youtube)) {
    links.push({
      id: 'youtube',
      kind: 'youtube',
      label: 'Abhisha Gaming',
      hindiLabel: 'मेरा YouTube चैनल',
      actionLabel: 'Subscribe',
      handle: extractHandle(cfg.youtube, '@abhishagaming75'),
      url: cfg.youtube,
    });
  }

  if (isValidPromoUrl(cfg.instagram_abhisa)) {
    links.push({
      id: 'instagram_abhisa',
      kind: 'instagram',
      label: 'Abhisha Gaming IG',
      hindiLabel: 'Instagram पेज',
      actionLabel: 'Follow',
      handle: extractHandle(cfg.instagram_abhisa, '@abhishagaming'),
      url: cfg.instagram_abhisa,
      messageUrl: buildInstagramMessageUrl(cfg.instagram_abhisa),
    });
  }

  if (isValidPromoUrl(cfg.instagram_dto)) {
    links.push({
      id: 'instagram_dto',
      kind: 'instagram',
      label: 'DTO Vibes IG',
      hindiLabel: 'DTO Vibes पेज',
      actionLabel: 'Follow',
      handle: extractHandle(cfg.instagram_dto, '@dto_vibes'),
      url: cfg.instagram_dto,
      messageUrl: buildInstagramMessageUrl(cfg.instagram_dto),
    });
  }

  return links;
}

export function getValidYouTubeChannelUrl(): string | null {
  const cfg = getPromotionSettings();
  if (!cfg.enabled || !isValidPromoUrl(cfg.youtube)) return null;
  return cfg.youtube;
}

export function getFirstValidMessageUrl(): string | null {
  const links = getActivePromoLinks();
  const withDm = links.find((l) => l.kind === 'instagram' && Boolean(l.messageUrl));
  return withDm?.messageUrl ?? null;
}

export function getLastPopupShownMs(): number {
  try {
    const raw = window.localStorage.getItem(PROMO_LAST_SHOWN_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function recordPopupShownNow(): void {
  try {
    window.localStorage.setItem(PROMO_LAST_SHOWN_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

export function canShowAutoPromoPopup(reason: 'mission' | 'menu'): boolean {
  const cfg = getPromotionSettings();
  if (!cfg.enabled) return false;
  if (getActivePromoLinks().length === 0) return false;
  if (reason === 'mission' && !cfg.show_after_mission) return false;
  if (reason === 'menu' && !cfg.show_in_menu) return false;

  const minGapMs = cfg.popup_interval_minutes * 60 * 1000;
  const last = getLastPopupShownMs();
  if (last > 0 && Date.now() - last < minGapMs) return false;
  return true;
}

/**
 * Pause the game cleanly before opening an external YouTube / Instagram link so the player
 * resumes from the exact same spot upon returning to the app.
 */
export function pauseGameForExternalLink(): void {
  const state = useGameStore.getState();
  gameActions.pauseForExternalLink?.();
  if (state.screen === 'playing') {
    state.setScreen('paused');
  }
}
