const encoder = new TextEncoder();

export const TWO_FA_CHALLENGE_COOKIE = "obramap_2fa_challenge";
export const TWO_FA_VERIFIED_COOKIE = "obramap_2fa_ok";

const TWO_FA_BYPASS_EMAILS = new Set(["admin@obramap.com"]);

export function isTwoFactorBypassEmail(email?: string | null): boolean {
  return Boolean(email && TWO_FA_BYPASS_EMAILS.has(email.trim().toLowerCase()));
}

function getSecret(): string {
  return (
    process.env.TWO_FA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SMTP_PASS ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "obramap-2fa-fallback"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function hmacSign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return toBase64Url(new Uint8Array(sig));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashTwoFactorCode(uid: string, code: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${uid}:${code}:${getSecret()}`),
  );
  return toBase64Url(new Uint8Array(digest));
}

export async function signTwoFactorToken(payload: Record<string, unknown>): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await hmacSign(body);
  return `${body}.${sig}`;
}

export async function verifyTwoFactorToken<T extends { exp?: number }>(
  token?: string | null,
): Promise<T | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = await hmacSign(body);
  if (!safeEqual(sig, expectedSig)) return null;
  const raw = fromBase64Url(body);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(raw)) as T;
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function isTwoFactorVerified(
  cookieValue: string | undefined,
  userId: string,
): Promise<boolean> {
  const data = await verifyTwoFactorToken<{ uid: string; exp: number }>(cookieValue);
  return Boolean(data && data.uid === userId && data.exp > Date.now());
}
