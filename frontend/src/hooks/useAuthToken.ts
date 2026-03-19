'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

/**
 * Returns the raw signed JWT string for use in Authorization headers.
 * Fetches from /api/auth/token which uses next-auth's getToken({ raw: true }).
 */
export function useAuthToken() {
    const { status } = useSession();
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        fetch('/api/auth/token')
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (data?.token) setToken(data.token); })
            .catch(() => { });
    }, [status]);

    return token;
}
