/**
 * Gestión transparente de cookies de TLEC.
 * - Esenciales: tlec_cookie_consent, tlec_intro_seen
 * - No esenciales (opcionales): tlec_video_audio, tlec_analytics_optin
 */

const COOKIE_KEYS = {
  CONSENT: 'tlec_cookie_consent',
  INTRO_SEEN: 'tlec_intro_seen',
  VIDEO_AUDIO: 'tlec_video_audio',
  ANALYTICS: 'tlec_analytics_optin',
};

const NON_ESSENTIAL_KEYS = [COOKIE_KEYS.VIDEO_AUDIO, COOKIE_KEYS.ANALYTICS];

export function getCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      return decodeURIComponent(part.slice(prefix.length));
    }
  }
  return null;
}

export function setCookie(name, value, days) {
  const maxAge = Math.max(0, Math.floor(days * 86400));
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function deleteCookie(name) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

export function getConsent() {
  const raw = getCookie(COOKIE_KEYS.CONSENT);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return {
      essential: true,
      nonEssential: Boolean(parsed.nonEssential),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveConsent(nonEssential) {
  const payload = {
    essential: true,
    nonEssential: Boolean(nonEssential),
    updatedAt: new Date().toISOString(),
  };
  setCookie(COOKIE_KEYS.CONSENT, JSON.stringify(payload), 180);

  if (payload.nonEssential) {
    setCookie(COOKIE_KEYS.ANALYTICS, 'enabled', 90);
  } else {
    for (const key of NON_ESSENTIAL_KEYS) {
      deleteCookie(key);
    }
  }

  return payload;
}

export function hasSeenIntro() {
  return getCookie(COOKIE_KEYS.INTRO_SEEN) === '1';
}

export function markIntroSeen() {
  setCookie(COOKIE_KEYS.INTRO_SEEN, '1', 30);
}

export function getSavedVideoAudioPreference() {
  const consent = getConsent();
  if (!consent || !consent.nonEssential) return null;
  return getCookie(COOKIE_KEYS.VIDEO_AUDIO);
}

export function saveVideoAudioPreference(enabled) {
  const consent = getConsent();
  if (!consent || !consent.nonEssential) return;
  setCookie(COOKIE_KEYS.VIDEO_AUDIO, enabled ? 'unmuted' : 'muted', 90);
}

export function initCookieDialog() {
  const backdrop = document.getElementById('cookie-backdrop');
  const checkbox = document.getElementById('cookie-non-essential');
  const btnAcceptAll = document.getElementById('cookie-accept-all');
  const btnReject = document.getElementById('cookie-reject');
  const btnSave = document.getElementById('cookie-save');
  const openers = document.querySelectorAll('[data-open-cookies]');

  if (!backdrop) return { openIfNeeded: () => {}, open: () => {} };

  const syncCheckbox = () => {
    const current = getConsent();
    if (checkbox) {
      checkbox.checked = current ? current.nonEssential : false;
    }
  };

  const open = () => {
    syncCheckbox();
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    btnReject?.focus();
  };

  const close = () => {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
  };

  const openIfNeeded = () => {
    if (!getConsent()) {
      window.setTimeout(open, 420);
    }
  };

  btnAcceptAll?.addEventListener('click', () => {
    saveConsent(true);
    close();
  });

  btnReject?.addEventListener('click', () => {
    saveConsent(false);
    close();
  });

  btnSave?.addEventListener('click', () => {
    saveConsent(Boolean(checkbox?.checked));
    close();
  });

  backdrop.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && getConsent()) {
      close();
    }
  });

  for (const opener of openers) {
    opener.addEventListener('click', (event) => {
      event.preventDefault();
      open();
    });
  }

  return { openIfNeeded, open, close };
}
