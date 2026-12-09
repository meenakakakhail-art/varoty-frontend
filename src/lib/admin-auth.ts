import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const FRONTEND_ADMIN_EMAIL = "admin@varoty.com";
const FRONTEND_ADMIN_PASSWORD = "admin1242";
const LOCAL_ADMIN_STORAGE_KEY = "varoty_frontend_admin_session";

export function getLocalAdminSession(): { email: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_ADMIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { email?: unknown; authenticated?: unknown };
    if (parsed.authenticated === true && typeof parsed.email === "string") {
      return { email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export function signInWithFrontendAdmin(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== FRONTEND_ADMIN_EMAIL || password !== FRONTEND_ADMIN_PASSWORD) {
    return false;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        LOCAL_ADMIN_STORAGE_KEY,
        JSON.stringify({ email: FRONTEND_ADMIN_EMAIL, authenticated: true }),
      );
    } catch {
      // Ignore storage errors
    }
  }
  return true;
}

export function signOutFrontendAdmin(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LOCAL_ADMIN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export type AdminProfile = {
  id: string;
  user_id: string;
  role: "admin" | "customer";
  email: string | null;
  full_name: string | null;
};

/**
 * Check if the currently authenticated user in Supabase has the 'admin' role.
 */
export async function verifyAdminStatus(): Promise<{ isAdmin: boolean; email?: string | null | undefined; userId?: string | undefined }> {
  if (!isSupabaseConfigured()) {
    const localSession = getLocalAdminSession();
    if (localSession) {
      return { isAdmin: true, email: localSession.email, userId: "frontend-admin" };
    }
    return { isAdmin: false };
  }

  try {
    let { data: { user }, error: userError } = await supabase.auth.getUser();
    
    // If getting user failed (e.g. access token expired), attempt session refresh
    if (userError || !user) {
      try {
        const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
        if (!refreshError && refreshed?.user) {
          user = refreshed.user;
          userError = null;
        }
      } catch (refErr) {
        console.warn("Session refresh attempt notice:", refErr);
      }
    }

    if (userError || !user) {
      return { isAdmin: false };
    }

    // 1. Only trust server-controlled app_metadata (never user_metadata, which is client-editable)
    const appMeta = user.app_metadata as Record<string, unknown> | undefined;
    if (appMeta?.['role'] === 'admin') {
      return { isAdmin: true, email: user.email ?? null, userId: user.id };
    }

    // 2. Query profiles table by user_id
    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profileError && profile && profile.role === "admin") {
        return {
          isAdmin: true,
          email: user.email ?? null,
          userId: user.id,
        };
      }
    } catch (dbErr) {
      console.warn("Profiles table check notice:", dbErr);
    }

    return {
      isAdmin: false,
      email: user.email ?? null,
      userId: user.id,
    };
  } catch (err) {
    console.error("Error verifying admin status:", err);
    return { isAdmin: false };
  }
}
