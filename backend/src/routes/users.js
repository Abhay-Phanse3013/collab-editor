import express from 'express';
import bcrypt from 'bcryptjs';
import { requireAuth, supabase } from '../middleware/auth.js';

const router = express.Router();

// POST /api/users/register — register a new user with email/password
router.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'email, password and name are required' });
        }

        // Check for existing user
        const { data: existing } = await supabase
            .from('users')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existing) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const { data: user, error } = await supabase
            .from('users')
            .insert({ email, name, password_hash: hashedPassword })
            .select('id, email, name, avatar_url, created_at')
            .single();

        if (error) throw error;

        res.status(201).json(user);
    } catch (err) {
        console.error('[POST /users/register]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/users/verify-credentials — called by Auth.js credentials provider
router.post('/verify-credentials', async (req, res) => {
    try {
        const { email, password } = req.body;

        const { data: user, error } = await supabase
            .from('users')
            .select('id, email, name, avatar_url, password_hash')
            .eq('email', email)
            .maybeSingle();

        if (error || !user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const { password_hash, ...safeUser } = user;
        res.json(safeUser);
    } catch (err) {
        console.error('[POST /users/verify-credentials]', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/users/me — get current user profile
router.get('/me', requireAuth, async (req, res) => {
    res.json(req.user);
});

export default router;
