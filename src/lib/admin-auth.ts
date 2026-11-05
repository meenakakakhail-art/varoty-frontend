import { supabase } from "@/integrations/supabase/client";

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

    // 1. Check user metadata & app metadata first
    const userMeta = user.user_metadata as Record<string, unknown> | undefined;
    const appMeta = user.app_metadata as Record<string, unknown> | undefined;
    if (userMeta?.['role'] === 'admin' || appMeta?.['role'] === 'admin') {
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

      // If user_id didn't match, check by email
      if (user.email) {
        const { data: profileByEmail } = await supabase
          .from("profiles")
          .select("role")
          .eq("email", user.email)
          .maybeSingle();

        if (profileByEmail && profileByEmail.role === "admin") {
          return {
            isAdmin: true,
            email: user.email ?? null,
            userId: user.id,
          };
        }
      }
    } catch (dbErr) {
      console.warn("Profiles table check notice:", dbErr);
    }

    // 3. Email fallback consistent with middleware
    const isEmailAdmin = user.email && (user.email.toLowerCase().includes('admin') || user.email.toLowerCase().startsWith('admin@'));
    if (isEmailAdmin) {
      return {
        isAdmin: true,
        email: user.email ?? null,
        userId: user.id,
      };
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
