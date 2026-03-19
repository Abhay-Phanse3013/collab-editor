import { setupWSConnection as ywsSetupWSConnection, docs as ywsDocs, setPersistence } from 'y-websocket/bin/utils';
import * as Y from 'yjs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Set up persistence hooks so y-websocket persists to Supabase
setPersistence({
    bindState: async (docName, ydoc) => {
        // Load existing snapshot on first connection
        try {
            const { data, error } = await supabase
                .from('document_snapshots')
                .select('state')
                .eq('document_id', docName)
                .maybeSingle();

            if (!error && data?.state) {
                Y.applyUpdate(ydoc, new Uint8Array(data.state));
                console.log(`[Yjs] Loaded snapshot for: ${docName}`);
            }
        } catch (err) {
            console.error('[Yjs] Error loading snapshot:', err);
        }
    },
    writeState: async (docName, ydoc) => {
        // Persist when last client disconnects
        try {
            const state = Y.encodeStateAsUpdate(ydoc);
            const { error } = await supabase
                .from('document_snapshots')
                .upsert({
                    document_id: docName,
                    state: Array.from(state),
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'document_id' });
            if (error) throw error;

            await supabase
                .from('documents')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', docName);

            console.log(`[Yjs] Persisted snapshot for: ${docName}`);
        } catch (err) {
            console.error('[Yjs] Error persisting snapshot:', err);
        }
    },
});

export function setupWSConnection(ws, req) {
    const urlPath = req.url.split('?')[0]; // e.g. /yjs/037db03b-...
    const docName = urlPath.split('/').filter(Boolean).slice(1).join('/') || 'default';
    console.log(`[Yjs] Client connected to room: ${docName}`);

    // Let y-websocket handle everything — it extracts docName from URL path automatically
    ywsSetupWSConnection(ws, req, { gc: true });
}
