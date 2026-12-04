const DEFAULT_TABLE_PREFIX = "dolphinradar_";

export interface SiteUser {
  uuid: string;
  email: string;
  name: string;
  avatar_url: string;
  signin_provider: string;
  credits_balance: number;
  plan_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface SiteOrder {
  order_no: string;
  user_uuid: string;
  user_email: string;
  product_id: string;
  product_name: string;
  amount_cents: number;
  currency: string;
  interval: string;
  credits: number;
  status: string;
  checkout_attempt_id?: string | null;
  anyway_product_id?: string | null;
  anyway_checkout_session_id?: string | null;
  anyway_order_id?: string | null;
  anyway_subscription_id?: string | null;
  anyway_status?: string | null;
  checkout_url?: string | null;
  error_message?: string | null;
  created_at?: string;
  paid_at?: string | null;
  updated_at?: string;
}

export interface SiteCredit {
  trans_no: string;
  user_uuid: string;
  trans_type: string;
  credits: number;
  order_no?: string | null;
  created_at?: string;
}

export interface SiteWebhookEvent {
  event_id: string;
  event_type: string;
  order_no?: string | null;
  anyway_order_id?: string | null;
  status: string;
  payload: Record<string, unknown>;
  created_at?: string;
  processed_at?: string;
}

export function getTablePrefix(): string {
  const raw = (process.env.DB_TABLE_PREFIX || DEFAULT_TABLE_PREFIX).trim();
  if (!/^[a-z0-9_]+_$/.test(raw)) {
    throw new Error("Invalid DB_TABLE_PREFIX configuration");
  }
  return raw;
}

export function tableName(suffix: "users" | "orders" | "credits" | "webhook_events"): string {
  return `${getTablePrefix()}${suffix}`;
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) {
    throw new Error("Supabase service credentials are not configured");
  }
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

async function sbFetch<T>(
  table: string,
  options: {
    method?: "GET" | "POST" | "PATCH";
    query?: string;
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<T> {
  const { url, key } = getSupabaseConfig();
  const qs = options.query ? `?${options.query}` : "";
  const headers: Record<string, string> = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.prefer) {
    headers["Prefer"] = options.prefer;
  }
  const res = await fetch(`${url}/rest/v1/${table}${qs}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Supabase ${options.method || "GET"} ${table} failed (${res.status}): ${text.slice(0, 240)}`);
  }
  if (!text) return [] as unknown as T;
  return JSON.parse(text) as T;
}

export async function sbSelect<T>(table: string, query: string): Promise<T[]> {
  return sbFetch<T[]>(table, { method: "GET", query });
}

export async function sbInsert<T>(
  table: string,
  row: Record<string, unknown>,
  prefer = "return=representation",
): Promise<T[]> {
  return sbFetch<T[]>(table, { method: "POST", body: row, prefer });
}

export async function sbUpdate<T>(
  table: string,
  query: string,
  patch: Record<string, unknown>,
): Promise<T[]> {
  return sbFetch<T[]>(table, {
    method: "PATCH",
    query,
    body: patch,
    prefer: "return=representation",
  });
}
