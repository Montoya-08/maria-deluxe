const env = import.meta.env;

const clean = (value: string | undefined) => value?.trim() ?? '';

export const MOBILE_APP_SCHEME = 'mariadeluxe';
export const MOBILE_APP_DEEP_LINK = `${MOBILE_APP_SCHEME}://open?source=web`;
export const MOBILE_APP_ANDROID_URL = clean(env.VITE_MOBILE_APP_ANDROID_URL);

function isLoopbackUrl(value: string): boolean {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  } catch {
    return false;
  }
}

function isPublicHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !isLoopbackUrl(value);
  } catch {
    return false;
  }
}

function isPrivateNetworkHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (normalized.endsWith('.local')) return true;

  const octets = normalized.split('.').map(Number);
  if (
    octets.length !== 4 ||
    octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)
  ) {
    return false;
  }

  return (
    octets[0] === 10 ||
    octets[0] === 192 && octets[1] === 168 ||
    octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31 ||
    octets[0] === 169 && octets[1] === 254
  );
}

/** HTTP downloads are allowed only for same-network hosts during local dev. */
export function isLocalDevelopmentUrl(value: string): boolean {
  if (!env.DEV) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'http:' &&
      (isLoopbackUrl(value) || isPrivateNetworkHost(url.hostname))
    );
  } catch {
    return false;
  }
}

function isPrivateDevelopmentUrl(value: string): boolean {
  if (!env.DEV) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' && isPrivateNetworkHost(url.hostname);
  } catch {
    return false;
  }
}

/** QR smart link: Android downloads the APK; iOS displays the Android-only message. */
export function getMobileAppUrl(): string | null {
  const configured = clean(env.VITE_MOBILE_APP_URL);
  if (configured) {
    return isPublicHttpsUrl(configured) || isPrivateDevelopmentUrl(configured)
      ? configured
      : null;
  }

  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    if (!isPublicHttpsUrl(origin) && !isPrivateDevelopmentUrl(origin)) return null;
    return `${origin}/install`;
  }

  return '/install';
}

export function getAppDownloadUrl(platform: 'android' | 'ios'): string | null {
  if (platform === 'android') {
    return MOBILE_APP_ANDROID_URL || '/downloads/maria-deluxe.apk';
  }
  return null;
}
