import { useAuth, useUser } from '@clerk/clerk-react';
import { useEffect, useCallback } from 'react';
import { setAuthToken } from '../api/plantApi';

export function useCurrentUser() {
    const { getToken, isSignedIn } = useAuth();
    const { user }                 = useUser();

    // ── Attach a fresh token before every API call ─────────────
    // getToken() automatically refreshes if expired
    const refreshToken = useCallback(async () => {
        if (!isSignedIn) return;
        try {
            // Force refresh by passing { skipCache: true }
            const token = await getToken({ skipCache: true });
            setAuthToken(token);
        } catch (err) {
            console.error('[Auth] Token refresh failed:', err.message);
        }
    }, [isSignedIn, getToken]);

    // Refresh on mount
    useEffect(() => {
        refreshToken();
    }, [refreshToken]);

    // Refresh every 50 seconds (tokens expire after 60s)
    useEffect(() => {
        if (!isSignedIn) return;
        const interval = setInterval(refreshToken, 50 * 1000);
        return () => clearInterval(interval);
    }, [isSignedIn, refreshToken]);

    return {
        userId:     user?.id ?? 'anonymous',
        firstName:  user?.firstName ?? '',
        email:      user?.primaryEmailAddress?.emailAddress ?? '',
        isSignedIn: !!isSignedIn,
        refreshToken,
    };
}