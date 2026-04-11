import { createClient } from "@supabase/supabase-js";

const env = typeof import.meta !== "undefined" ? import.meta.env : {};

export const supabaseUrl = env.VITE_SUPABASE_URL ?? "";
export const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const decodeJwtPayload = (token) => {
  if (!token || token.split(".").length !== 3) return null;

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const normalized = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), "=");
    const json = typeof atob === "function" ? atob(normalized) : null;
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

const validatePublicSupabaseKey = (key) => {
  const payload = decodeJwtPayload(key);
  if (payload?.role === "service_role") {
    throw new Error("VITE_SUPABASE_ANON_KEY must be a public Supabase key, not a service_role secret.");
  }
};

if (isSupabaseConfigured) {
  validatePublicSupabaseKey(supabaseAnonKey);
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
