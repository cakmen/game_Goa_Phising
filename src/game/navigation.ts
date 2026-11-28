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

export function resolveHomeReturnUrl(
  search: string,
  referrer: string,
  currentHref: string,
): string | null {
  const params = new URLSearchParams(search);
  const candidateKeys = ['home', 'returnUrl', 'back', 'lumi'];
  for (const key of candidateKeys) {
    const valid = parseSafeHttpUrl(params.get(key));
    if (valid) return valid;
  }

  const refUrl = parseSafeHttpUrl(referrer);
  if (refUrl && refUrl !== currentHref) {
    return refUrl;
  }

  return null;
}

export function navigateToExternalHome(): boolean {
  if (typeof window === 'undefined') return false;

  const explicitParamUrl = resolveHomeReturnUrl(
    window.location.search,
    '',
    window.location.href,
  );
  if (explicitParamUrl) {
    window.location.assign(explicitParamUrl);
    return true;
  }

  if (window.history.length > 1) {
    window.history.back();
    return true;
  }

  const refUrl = resolveHomeReturnUrl('', document.referrer, window.location.href);
  if (refUrl) {
    window.location.assign(refUrl);
    return true;
  }

  if (window.opener && !window.opener.closed) {
    window.close();
    return true;
  }

  return false;
}
