import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  isSupabaseConfigured,
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteUser,
} from "@/lib/supabase-rest";

export const SESSION_COOKIE_NAME = "dolphinradar_session";
export const OAUTH_STATE_COOKIE_NAME = "dolphinradar_oauth_state";
const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const OAUTH_STATE_MAX_AGE_SECONDS = 10 * 60;
const WELCOME_CREDITS = 20;

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  avatar: string;
  iat: number;
  exp: number;
}

interface OAuthStatePayload {
  state: string;
  callbackUrl: string;
  exp: number;
}

function getAuthSecret(): string {
  const s = (process.env.AUTH_SECRET || "").trim();
  if (s.length < 16) {
    throw new Error("AUTH_SECRET is not configured");
  }
  return s;
}

export function getGoogleClientId(): string {
  return (
    process.env.AUTH_GOOGLE_ID?.trim() ||
    process.env.NEXT_PUBLIC_AUTH_GOOGLE_ID?.trim() ||
    ""
  );
}

export function getGoogleClientSecret(): string {
  return (process.env.AUTH_GOOGLE_SECRET || "").trim();
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(getGoogleClientId() && getGoogleClientSecret() && process.env.AUTH_SECRET?.trim());
}

function b64urlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function b64urlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  return Buffer.from(normalized, "base64").toString("utf8");
}

function signPayload(payloadObj: unknown): string {
  const encoded = b64urlEncode(JSON.stringify(payloadObj));
  const sig = createHmac("sha256", getAuthSecret()).update(encoded).digest();
  return `${encoded}.${b64urlEncode(sig)}`;
}

function verifySignedToken<T>(token: string | undefined | null): T | null {
  if (!token || !token.includes(".")) return null;
  const secret = (process.env.AUTH_SECRET || "").trim();
  if (secret.length < 16) return null;
  const [encoded, providedSig] = token.split(".", 2);
  if (!encoded || !providedSig) return null;
  const expectedSig = b64urlEncode(
    createHmac("sha256", secret).update(encoded).digest(),
  );
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(b64urlDecode(encoded)) as T & { exp?: number };
    if (typeof parsed.exp === "number" && parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(user: Pick<SiteUser, "uuid" | "email" | "name" | "avatar_url">): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.uuid,
    email: user.email,
    name: user.name || user.email.split("@")[0] || "Member",
    avatar: user.avatar_url || "",
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  return signPayload(payload);
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  return verifySignedToken<SessionPayload>(token);
}

export function createOAuthState(callbackUrl: string): { state: string; cookieValue: string } {
  const state = randomBytes(24).toString("hex");
  const payload: OAuthStatePayload = {
    state,
    callbackUrl: sanitizeCallbackUrl(callbackUrl),
    exp: Math.floor(Date.now() / 1000) + OAUTH_STATE_MAX_AGE_SECONDS,
  };
  return { state, cookieValue: signPayload(payload) };
}

export function verifyOAuthState(
  cookieValue: string | undefined | null,
  returnedState: string | null,
): OAuthStatePayload | null {
  if (!returnedState) return null;
  const parsed = verifySignedToken<OAuthStatePayload>(cookieValue);
  if (!parsed) return null;
  const a = Buffer.from(parsed.state);
  const b = Buffer.from(returnedState);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return parsed;
}

export function sanitizeCallbackUrl(raw: string | null | undefined): string {
  const value = (raw || "").trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/";
  }
  return value.slice(0, 300);
}

export function resolveAppOrigin(req: Request): string {
  const forwardedHost = (req.headers.get("x-forwarded-host") || "").split(",")[0].trim();
  const host = forwardedHost || (req.headers.get("host") || "").trim();
  const forwardedProto = (req.headers.get("x-forwarded-proto") || "").split(",")[0].trim();
  if (host) {
    const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    const proto = forwardedProto || (isLocal ? "http" : "https");
    return `${proto}://${host}`;
  }
  const configured = (process.env.NEXT_PUBLIC_BASE_URL || "https://www.dolphinradar.art").trim().replace(/\/$/, "");
  return configured;
}

export function buildCookieOptions(origin: string, maxAgeSeconds: number) {
  const secure = origin.startsWith("https://");
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function sessionCookieOptions(origin: string) {
  return buildCookieOptions(origin, SESSION_MAX_AGE_SECONDS);
}

export function oauthStateCookieOptions(origin: string) {
  return buildCookieOptions(origin, OAUTH_STATE_MAX_AGE_SECONDS);
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SiteUser | null> {
  const session = await getCurrentSession();
  if (!session) return null;
  if (isSupabaseConfigured()) {
    try {
      const rows = await sbSelect<SiteUser>(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(session.sub)}&select=*&limit=1`,
      );
      if (rows[0]) return rows[0];
    } catch (err) {
      console.error("[Auth] Supabase user read fallback:", err instanceof Error ? err.message : err);
    }
  }
  return {
    uuid: session.sub,
    email: session.email,
    name: session.name,
    avatar_url: session.avatar,
    signin_provider: "google",
    credits_balance: WELCOME_CREDITS,
    plan_id: "free",
  };
}

export interface GuestRecoveryPayload {
  kind: "guest_checkout_recovery";
  sub: string;
  order_no: string;
  exp: number;
}

export function createGuestRecoveryToken(userUuid: string, orderNo: string): string {
  const payload: GuestRecoveryPayload = {
    kind: "guest_checkout_recovery",
    sub: userUuid,
    order_no: orderNo,
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
  };
  return signPayload(payload);
}

export function verifyGuestRecoveryToken(
  token: string | undefined | null,
): GuestRecoveryPayload | null {
  const parsed = verifySignedToken<GuestRecoveryPayload>(token);
  if (!parsed || parsed.kind !== "guest_checkout_recovery" || !parsed.sub || !parsed.order_no) {
    return null;
  }
  return parsed;
}

export async function createAnonymousGuestUser(): Promise<SiteUser> {
  const uuid = randomUUID();
  const suffix = randomBytes(6).toString("hex");
  const email = `g_${suffix}@guest.dolphinradar.art`;
  const now = new Date().toISOString();
  const guestUser: SiteUser = {
    uuid,
    email,
    name: "Guest Pass",
    avatar_url: "",
    signin_provider: "guest",
    credits_balance: 0,
    plan_id: "guest",
    created_at: now,
    updated_at: now,
  };
  if (isSupabaseConfigured()) {
    const inserted = await sbInsert<SiteUser>(tableName("users"), { ...guestUser });
    if (inserted[0]) return inserted[0];
  }
  return guestUser;
}

async function mergeActiveGuestSessionIntoFormalUser(targetUser: SiteUser): Promise<SiteUser> {
  if (!isSupabaseConfigured()) return targetUser;
  try {
    const current = await getCurrentSession();
    if (!current || current.sub === targetUser.uuid) return targetUser;
    const guestRows = await sbSelect<SiteUser>(
      tableName("users"),
      `uuid=eq.${encodeURIComponent(current.sub)}&select=*&limit=1`,
    );
    const guest = guestRows[0];
    if (!guest || guest.signin_provider !== "guest") return targetUser;
    const now = new Date().toISOString();
    await sbUpdate(tableName("orders"), `user_uuid=eq.${encodeURIComponent(guest.uuid)}`, { user_uuid: targetUser.uuid, updated_at: now }).catch(() => {});
    await sbUpdate(tableName("credits"), `user_uuid=eq.${encodeURIComponent(guest.uuid)}`, { user_uuid: targetUser.uuid }).catch(() => {});
    await sbUpdate(tableName("tracked_accounts"), `user_uuid=eq.${encodeURIComponent(guest.uuid)}`, { user_uuid: targetUser.uuid }).catch(() => {});
    const guestPaidCredits = Math.max(0, Number(guest.credits_balance || 0));
    if (guestPaidCredits > 0) {
      const nextBalance = Number(targetUser.credits_balance || 0) + guestPaidCredits;
      const nextPlan = targetUser.plan_id === "free" && guest.plan_id && guest.plan_id !== "guest" ? guest.plan_id : targetUser.plan_id;
      const updatedTarget = await sbUpdate<SiteUser>(tableName("users"), `uuid=eq.${encodeURIComponent(targetUser.uuid)}`, { credits_balance: nextBalance, plan_id: nextPlan, updated_at: now });
      await sbUpdate(tableName("users"), `uuid=eq.${encodeURIComponent(guest.uuid)}`, { credits_balance: 0, updated_at: now }).catch(() => {});
      if (updatedTarget[0]) return updatedTarget[0];
      return { ...targetUser, credits_balance: nextBalance, plan_id: nextPlan };
    }
  } catch (err) {
    console.warn("[Auth] guest merge warning:", err instanceof Error ? err.message : err);
  }
  return targetUser;
}

export async function upsertGoogleUser(profile: {
  email: string;
  name?: string;
  avatarUrl?: string;
}): Promise<SiteUser> {
  const email = profile.email.trim().toLowerCase();
  const name = (profile.name || email.split("@")[0] || "Member").trim().slice(0, 120);
  const avatarUrl = (profile.avatarUrl || "").trim().slice(0, 500);
  const now = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    return {
      uuid: randomUUID(),
      email,
      name,
      avatar_url: avatarUrl,
      signin_provider: "google",
      credits_balance: WELCOME_CREDITS,
      plan_id: "free",
      created_at: now,
      updated_at: now,
    };
  }

  const existing = await sbSelect<SiteUser>(
    tableName("users"),
    `email=eq.${encodeURIComponent(email)}&select=*&limit=1`,
  );
  if (existing[0]) {
    const updated = await sbUpdate<SiteUser>(
      tableName("users"),
      `uuid=eq.${encodeURIComponent(existing[0].uuid)}`,
      { name, avatar_url: avatarUrl, updated_at: now },
    );
    return mergeActiveGuestSessionIntoFormalUser(updated[0] || { ...existing[0], name, avatar_url: avatarUrl });
  }

  const uuid = randomUUID();
  const inserted = await sbInsert<SiteUser>(tableName("users"), {
    uuid,
    email,
    name,
    avatar_url: avatarUrl,
    signin_provider: "google",
    credits_balance: WELCOME_CREDITS,
    plan_id: "free",
    created_at: now,
    updated_at: now,
  });
  const user = inserted[0] || {
    uuid,
    email,
    name,
    avatar_url: avatarUrl,
    signin_provider: "google",
    credits_balance: WELCOME_CREDITS,
    plan_id: "free",
  };

  try {
    await sbInsert(
      tableName("credits"),
      {
        trans_no: `welcome_${uuid}`,
        user_uuid: uuid,
        trans_type: "welcome_bonus",
        credits: WELCOME_CREDITS,
        order_no: null,
        created_at: now,
      },
      "resolution=ignore-duplicates,return=minimal",
    );
  } catch (err) {
    console.error("[Auth] welcome credit log warning:", err instanceof Error ? err.message : err);
  }

  return mergeActiveGuestSessionIntoFormalUser(user);
}
