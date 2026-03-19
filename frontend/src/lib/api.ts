import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getAuthHeaders(session: any) {
    if (!session?.accessToken) return {};
    return {
        Authorization: `Bearer ${session.accessToken?.jti || ''}`,
        'Content-Type': 'application/json',
    };
}

export async function apiFetch(path: string, options: RequestInit = {}, session?: any) {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };
    if (session?.accessToken) {
        headers['Authorization'] = `Bearer ${session.accessToken?.jti || ''}`;
    }
    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `API error: ${res.status}`);
    }
    return res.json();
}
