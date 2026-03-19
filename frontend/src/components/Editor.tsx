'use client';

import { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import Highlight from '@tiptap/extension-highlight';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import Toolbar from '@/components/Toolbar';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

const COLORS = [
    '#7C3AED', '#DB2777', '#D97706', '#059669', '#2563EB',
    '#DC2626', '#0891B2', '#65A30D', '#9333EA', '#EA580C',
];
function randomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
}

interface EditorProps {
    docId: string;
    canEdit: boolean;
    userName: string;
    onUsersChange?: (users: any[]) => void;
}

export default function Editor({ docId, canEdit, userName, onUsersChange }: EditorProps) {
    const userColorRef = useRef(randomColor());
    const [connected, setConnected] = useState(false);
    const [synced, setSynced] = useState(false);

    // Use refs so Y.Doc and fragment are stable across re-renders / strict mode
    const ydocRef = useRef<Y.Doc | null>(null);
    const fragmentRef = useRef<Y.XmlFragment | null>(null);
    if (!ydocRef.current) {
        ydocRef.current = new Y.Doc();
        fragmentRef.current = ydocRef.current.getXmlFragment('prosemirror');
    }

    const [provider, setProvider] = useState<WebsocketProvider | null>(null);

    useEffect(() => {
        // Ensure we always have a valid ydoc
        if (!ydocRef.current) {
            ydocRef.current = new Y.Doc();
            fragmentRef.current = ydocRef.current.getXmlFragment('prosemirror');
        }
        const ydoc = ydocRef.current!;

        const ws = new WebsocketProvider(`${WS_URL}/yjs`, docId, ydoc, {
            connect: true,
        });

        ws.on('status', ({ status }: { status: string }) => {
            setConnected(status === 'connected');
        });
        ws.on('sync', (isSynced: boolean) => {
            setSynced(isSynced);
        });

        ws.awareness.setLocalStateField('user', {
            name: userName,
            color: userColorRef.current,
        });

        const updateUsers = () => {
            const states: any[] = [];
            ws.awareness.getStates().forEach((state: any, clientId: number) => {
                if (state?.user && clientId !== ws.awareness.clientID) {
                    states.push({ ...state.user, clientId });
                }
            });
            onUsersChange?.(states);
        };
        ws.awareness.on('change', updateUsers);
        setProvider(ws);

        return () => {
            ws.awareness.off('change', updateUsers);
            ws.destroy();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [docId]);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            StarterKit.configure({ history: false } as any),
            // Pass fragment directly — avoids y-prosemirror reading .doc from an uninitialized fragment
            Collaboration.configure({ fragment: fragmentRef.current! }),
            ...(provider
                ? [CollaborationCursor.configure({
                    provider,
                    user: { name: userName, color: userColorRef.current },
                })]
                : []),
            Highlight.configure({ multicolor: true }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Link.configure({ openOnClick: false }),
            Placeholder.configure({ placeholder: 'Start writing…' }),
            Underline,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
        ],
        editable: canEdit,
        editorProps: {
            attributes: {
                class: 'editor-content',
                spellcheck: 'true',
            },
        },
    });

    // Once provider connects, update cursor extension
    useEffect(() => {
        if (!editor || !provider) return;
        editor.setEditable(canEdit);
    }, [editor, provider, canEdit]);

    return (
        <div className="editor-wrapper">
            {canEdit && editor && <Toolbar editor={editor} />}
            <div className="editor-status">
                <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
                {provider
                    ? (connected ? (synced ? 'Synced' : 'Syncing…') : 'Connecting…')
                    : 'Initializing…'}
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
