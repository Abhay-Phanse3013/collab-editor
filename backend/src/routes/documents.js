import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, verifyShareToken, supabase } from '../middleware/auth.js';

const router = express.Router();

// POST /api/documents — create a new document
router.post('/', requireAuth, async (req, res) => {
    try {
        const { title = 'Untitled Document' } = req.body;

        // Create document
        const { data: doc, error: docError } = await supabase
            .from('documents')
            .insert({ title, owner_id: req.user.id })
            .select()
            .single();

        if (docError) throw docError;

        // Grant owner permission
        await supabase.from('document_permissions').insert({
            document_id: doc.id,
            user_id: req.user.id,
            role: 'owner',
        });

        res.status(201).json(doc);
    } catch (err) {
        console.error('[POST /documents]', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/documents — list all user's documents
router.get('/', requireAuth, async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('document_permissions')
            .select(`
        role,
        documents (
          id, title, owner_id, created_at, updated_at
        )
      `)
            .eq('user_id', req.user.id)
            .order('documents(updated_at)', { ascending: false });

        if (error) throw error;

        const documents = data.map(d => ({
            ...d.documents,
            role: d.role,
        }));

        res.json(documents);
    } catch (err) {
        console.error('[GET /documents]', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/documents/:id — get document metadata
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        // Check permission
        const { data: perm } = await supabase
            .from('document_permissions')
            .select('role')
            .eq('document_id', id)
            .eq('user_id', req.user.id)
            .maybeSingle();

        // Check share token
        const shareToken = req.query.token;
        let shareAccess = null;
        if (!perm && shareToken) {
            shareAccess = await verifyShareToken(shareToken);
            if (!shareAccess || shareAccess.document_id !== id) {
                return res.status(403).json({ error: 'Access denied' });
            }
        } else if (!perm) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { data: doc, error } = await supabase
            .from('documents')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        res.json({ ...doc, role: perm?.role || shareAccess?.role });
    } catch (err) {
        console.error('[GET /documents/:id]', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/documents/:id — update title
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;

        const { data: perm } = await supabase
            .from('document_permissions')
            .select('role')
            .eq('document_id', id)
            .eq('user_id', req.user.id)
            .single();

        if (!perm || perm.role === 'viewer') {
            return res.status(403).json({ error: 'Edit access required' });
        }

        const { data, error } = await supabase
            .from('documents')
            .update({ title, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('[PUT /documents/:id]', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/documents/:id — delete (owner only)
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        const { data: perm } = await supabase
            .from('document_permissions')
            .select('role')
            .eq('document_id', id)
            .eq('user_id', req.user.id)
            .single();

        if (!perm || perm.role !== 'owner') {
            return res.status(403).json({ error: 'Owner access required' });
        }

        const { error } = await supabase.from('documents').delete().eq('id', id);
        if (error) throw error;

        res.json({ success: true });
    } catch (err) {
        console.error('[DELETE /documents/:id]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/documents/:id/share — generate shareable link
router.post('/:id/share', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { role = 'viewer' } = req.body;

        // Verify user has edit/owner access
        const { data: perm } = await supabase
            .from('document_permissions')
            .select('role')
            .eq('document_id', id)
            .eq('user_id', req.user.id)
            .single();

        if (!perm || perm.role === 'viewer') {
            return res.status(403).json({ error: 'Edit access required to share' });
        }

        // Check if a share token for this role already exists
        const { data: existing } = await supabase
            .from('document_permissions')
            .select('share_token')
            .eq('document_id', id)
            .eq('role', role)
            .is('user_id', null)
            .maybeSingle();

        if (existing?.share_token) {
            return res.json({ token: existing.share_token });
        }

        // Create a new share token
        const token = uuidv4();
        await supabase.from('document_permissions').insert({
            document_id: id,
            user_id: null,
            role,
            share_token: token,
        });

        res.json({ token });
    } catch (err) {
        console.error('[POST /documents/:id/share]', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/documents/:id/snapshot — retrieve Yjs binary snapshot
router.get('/:id/snapshot', async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from('document_snapshots')
            .select('state, updated_at')
            .eq('document_id', id)
            .maybeSingle();

        if (error) throw error;
        if (!data) return res.status(404).json({ error: 'No snapshot found' });

        res.set('Content-Type', 'application/octet-stream');
        res.send(Buffer.from(data.state));
    } catch (err) {
        console.error('[GET /documents/:id/snapshot]', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/documents/:id/snapshot — save Yjs binary snapshot
router.post('/:id/snapshot', async (req, res) => {
    try {
        const { id } = req.params;
        const stateBuffer = req.body; // raw binary buffer

        const { error } = await supabase
            .from('document_snapshots')
            .upsert({
                document_id: id,
                state: Array.from(stateBuffer),
                updated_at: new Date().toISOString(),
            }, { onConflict: 'document_id' });

        if (error) throw error;

        // Update document updated_at
        await supabase
            .from('documents')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', id);

        res.json({ success: true });
    } catch (err) {
        console.error('[POST /documents/:id/snapshot]', err);
        res.status(500).json({ error: err.message });
    }
});

export default router;
