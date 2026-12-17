export const TIMEZONE_COOKIE = "medianoche_timezone";

export function isValidTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("es-ES", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}

export function readTimeZoneCookie(cookieHeader: string) {
  for (const item of cookieHeader.split(";")) {
    const [name, ...rest] = item.trim().split("=");
    if (name !== TIMEZONE_COOKIE) continue;
    try {
      const value = decodeURIComponent(rest.join("="));
      return isValidTimeZone(value) ? value : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function serializeTimeZoneCookie(timeZone: string, secure: boolean) {
  return `${TIMEZONE_COOKIE}=${encodeURIComponent(timeZone)}; Path=/; Max-Age=31536000; SameSite=Lax${secure ? "; Secure" : ""}`;
}
