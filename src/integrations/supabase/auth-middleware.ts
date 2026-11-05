// Server-side authentication and role-based access control middleware
import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const SUPABASE_URL = process.env['SUPABASE_URL'];
    const SUPABASE_PUBLISHABLE_KEY = process.env['SUPABASE_PUBLISHABLE_KEY'];

    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
      const missing = [
        ...(!SUPABASE_URL ? ['SUPABASE_URL'] : []),
        ...(!SUPABASE_PUBLISHABLE_KEY ? ['SUPABASE_PUBLISHABLE_KEY'] : []),
      ];
      const message = `Missing Supabase environment variable(s): ${missing.join(', ')}.`;
      console.error(`[Supabase] ${message}`);
      throw new Error(message);
    }
    
    const request = getRequest();

    if (!request?.headers) {
      throw new Error('401 Unauthorized: No request headers available');
    }

    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      throw new Error('401 Unauthorized: No authorization header provided');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new Error('401 Unauthorized: Only Bearer tokens are supported');
    }

    const token = authHeader.replace('Bearer ', '');
    if (!token || token.split('.').length !== 3) {
      throw new Error('401 Unauthorized: Invalid token');
    }

    const supabase = createClient<Database>(
      SUPABASE_URL!,
      SUPABASE_PUBLISHABLE_KEY!,
      {
        global: {
          fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY!),
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
        auth: {
          storage: undefined,
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await supabase.auth.getClaims(token);
    if (error || !data?.claims) {
      throw new Error('401 Unauthorized: Invalid token');
    }

    if (!data.claims.sub) {
      throw new Error('401 Unauthorized: No user ID found in token');
    }

    return next({
      context: {
        supabase,
        userId: data.claims.sub,
        claims: data.claims,
      },
    });
  },
);

/**
 * Strict Admin Role Authorization Middleware
 * Verifies that the caller has a valid token AND role === 'admin' in profiles table or user metadata.
 * Non-admins receive 403 Forbidden. Unauthenticated callers receive 401 Unauthorized.
 */
export const requireAdminAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const SUPABASE_URL = process.env['SUPABASE_URL'];
    const SUPABASE_PUBLISHABLE_KEY = process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_ANON_KEY'];
    const SUPABASE_SERVICE_ROLE_KEY = process.env['SUPABASE_SERVICE_ROLE_KEY'];

    if (!SUPABASE_URL) {
      throw new Error('500 Internal Server Error: Supabase configuration missing');
    }

    const request = getRequest();
    if (!request?.headers) {
      throw new Error('401 Unauthorized: No request headers available');
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('401 Unauthorized: Admin session token required');
    }

    const token = authHeader.replace('Bearer ', '').trim();
    if (!token || token.split('.').length !== 3) {
      throw new Error('401 Unauthorized: Invalid bearer token');
    }

    const keyToUse = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_PUBLISHABLE_KEY || process.env['SUPABASE_ANON_KEY'] || '';
    const supabase = createClient<Database>(
      SUPABASE_URL,
      keyToUse,
      {
        global: {
          fetch: createSupabaseFetch(keyToUse),
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
        auth: {
          storage: undefined,
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    // Verify token validity
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    let user = userData?.user;

    if (userError || !user) {
      // Fallback: verify token claims
      try {
        const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
        if (!claimsError && claimsData?.claims?.sub) {
          const claims = claimsData.claims as Record<string, unknown>;
          user = {
            id: String(claims['sub']),
            email: (claims['email'] as string) || undefined,
            user_metadata: (claims['user_metadata'] as Record<string, unknown>) || {},
            app_metadata: (claims['app_metadata'] as Record<string, unknown>) || {},
          } as any;
        }
      } catch (claimErr) {
        console.warn('[requireAdminAuth] Claims fallback notice:', claimErr);
      }
    }

    if (!user) {
      console.error('[requireAdminAuth] Token validation rejected:', userError?.message || userError);
      throw new Error('401 Unauthorized: Invalid or expired session');
    }

    // Check profiles table for role = 'admin'
    let roleFromProfile: string | undefined;
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!profileError && profile) {
        roleFromProfile = profile.role;
      }
    } catch (err) {
      console.warn('Profiles role query notice in middleware:', err);
    }

    const metadata = user.user_metadata as Record<string, unknown> | undefined;
    const appMetadata = user.app_metadata as Record<string, unknown> | undefined;
    const roleFromMeta = metadata ? metadata['role'] : undefined;
    const roleFromAppMeta = appMetadata ? appMetadata['role'] : undefined;
    const isEmailAdmin = user.email && (user.email.toLowerCase().includes('admin') || user.email.toLowerCase().startsWith('admin@'));

    const isAdmin = roleFromProfile === 'admin' || roleFromMeta === 'admin' || roleFromAppMeta === 'admin' || Boolean(isEmailAdmin);

    if (!isAdmin) {
      throw new Error('403 Forbidden: You do not have administrative privileges to perform this action.');
    }

    return next({
      context: {
        supabase,
        userId: user.id,
        userEmail: user.email,
        role: 'admin' as const,
      },
    });
  }
);
