export const HOME_URL_STORAGE_KEY = 'gua_phishing_home_url_v1';

export function parseSafeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractHomeParam(search: string): string | null {
  const params = new URLSearchParams(search);
  const candidateKeys = ['home', 'returnUrl', 'back', 'lumi'];
  for (const key of candidateKeys) {
    const valid = parseSafeHttpUrl(params.get(key));
    if (valid) return valid;
  }
  return null;
}

export function getExternalReferrerUrl(referrer: string, currentHref: string): string | null {
  const validRef = parseSafeHttpUrl(referrer);
  if (!validRef) return null;
  try {
    const refUrl = new URL(validRef);
    const curUrl = new URL(currentHref);
    if (refUrl.origin === curUrl.origin && refUrl.pathname === curUrl.pathname) {
      return null;
    }
    return validRef;
  } catch {
    return null;
  }
}

export type BackHomeAction =
  | { type: 'redirect'; url: string }
  | { type: 'close-tab' }
  | { type: 'history-back' }
  | { type: 'fallback-hint' };

export interface BackHomeContext {
  search: string;
  storedHomeUrl: string | null;
  referrer: string;
  currentHref: string;
  hasOpener: boolean;
  historyLength: number;
}

export function decideBackHomeAction(ctx: BackHomeContext): BackHomeAction {
  const explicitUrl = extractHomeParam(ctx.search) ?? parseSafeHttpUrl(ctx.storedHomeUrl);
  if (explicitUrl) {
    return { type: 'redirect', url: explicitUrl };
  }

  if (ctx.hasOpener) {
    return { type: 'close-tab' };
  }

  const externalRef = getExternalReferrerUrl(ctx.referrer, ctx.currentHref);
  if (externalRef) {
    if (ctx.historyLength > 1) {
      return { type: 'history-back' };
    }
    return { type: 'redirect', url: externalRef };
  }

  return { type: 'fallback-hint' };
}

export function persistHomeParamIfPresent(): void {
  if (typeof window === 'undefined') return;
  const paramUrl = extractHomeParam(window.location.search);
  if (!paramUrl) return;
  try {
    sessionStorage.setItem(HOME_URL_STORAGE_KEY, paramUrl);
  } catch {
    // Ignore storage errors
  }
}

export function navigateToExternalHome(): boolean {
  if (typeof window === 'undefined') return false;

  let storedHomeUrl: string | null = null;
  try {
    storedHomeUrl = sessionStorage.getItem(HOME_URL_STORAGE_KEY);
  } catch {
    storedHomeUrl = null;
  }

  const action = decideBackHomeAction({
    search: window.location.search,
    storedHomeUrl,
    referrer: document.referrer,
    currentHref: window.location.href,
    hasOpener: Boolean(window.opener && !window.opener.closed),
    historyLength: window.history.length,
  });

  if (action.type === 'redirect') {
    window.location.assign(action.url);
    return true;
  }

  if (action.type === 'close-tab') {
    window.close();
    return true;
  }

  if (action.type === 'history-back') {
    window.history.back();
    return true;
  }

  return false;
}
