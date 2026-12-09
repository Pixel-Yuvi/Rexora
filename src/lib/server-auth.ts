import { cookies } from 'next/headers';

export const ACCESS_COOKIE_NAME = 'rexora_sb_access_token';

/**
 * Reads whether a valid non-demo session cookie is attached to an SSR request.
 * Never returns token material to client components or trusts forged legacy demo values.
 */
export async function getServerSessionPresence(): Promise<{ hasSessionCookie: boolean }> {
  try {
    const store = await cookies();
    const token = store.get(ACCESS_COOKIE_NAME)?.value;
    const valid = Boolean(token && token.length > 20 && token !== 'demo-token-active-session');
    return { hasSessionCookie: valid };
  } catch {
    return { hasSessionCookie: false };
  }
}
