import { jwtVerify } from 'jose';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

/**
 * Verify Auth.js JWT token from Authorization header.
 * Attaches req.user = { id, email, name } on success.
 */
export async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.slice(7);
        const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET);

        let payload;
        try {
            const result = await jwtVerify(token, secret);
            payload = result.payload;
        } catch {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        // Fetch user from DB by email
        const { data: user, error } = await supabase
            .from('users')
            .select('id, email, name, avatar_url')
            .eq('email', payload.email)
            .single();

        if (error || !user) {
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error('[Auth] Error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
}

/**
 * Verify a share token gives access to a document.
 * Attaches req.shareAccess = { document_id, role } on success.
 */
export async function verifyShareToken(token) {
    if (!token) return null;
    const { data, error } = await supabase
        .from('document_permissions')
        .select('document_id, role, user_id')
        .eq('share_token', token)
        .single();

    if (error || !data) return null;
    return data;
}

export { supabase };
