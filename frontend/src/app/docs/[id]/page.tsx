'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import ShareModal from '@/components/ShareModal';
import CollaboratorAvatars from '@/components/CollaboratorAvatars';
import { useAuthToken } from '@/hooks/useAuthToken';

const Editor = dynamic(() => import('@/components/Editor'), { ssr: false });

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface DocMeta {
    id: string;
    title: string;
    role: string;
}

export default function DocPage() {
    const { data: session, status } = useSession();
    const token = useAuthToken();
    const router = useRouter();
    const params = useParams();
    const docId = params.id as string;

    const [doc, setDoc] = useState<DocMeta | null>(null);
    const [title, setTitle] = useState('');
    const [titleEditing, setTitleEditing] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDoc = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/documents/${docId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
                router.push('/dashboard');
                return;
            }
            const data = await res.json();
            setDoc(data);
            setTitle(data.title);
        } catch {
            router.push('/dashboard');
        } finally {
            setLoading(false);
        }
    }, [token, docId, router]);

    useEffect(() => {
        if (status === 'unauthenticated') router.push('/auth/signin');
        if (status === 'authenticated' && token) fetchDoc();
    }, [status, router, fetchDoc, token]);

    const saveTitle = async () => {
        if (!token || !doc || title === doc.title) return;
        await fetch(`${API_URL}/api/documents/${docId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ title }),
        });
        setDoc(d => d ? { ...d, title } : d);
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading document…</p>
            </div>
        );
    }

    const canEdit = doc?.role === 'owner' || doc?.role === 'editor';

    return (
        <div className="editor-page">
            {/* Top bar */}
            <header className="editor-header">
                <div className="editor-header-left">
                    <Link href="/dashboard" className="back-btn" title="Back to dashboard">
                        ←
                    </Link>
                    <span className="editor-logo">✦</span>
                    {titleEditing ? (
                        <input
                            className="title-input"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            onBlur={() => { setTitleEditing(false); saveTitle(); }}
                            onKeyDown={e => { if (e.key === 'Enter') { setTitleEditing(false); saveTitle(); } }}
                            autoFocus
                        />
                    ) : (
                        <h1
                            className="editor-title"
                            onClick={() => canEdit && setTitleEditing(true)}
                            title={canEdit ? 'Click to rename' : ''}
                        >
                            {title}
                        </h1>
                    )}
                    <span className={`role-badge role-${doc?.role}`}>{doc?.role}</span>
                </div>
                <div className="editor-header-right">
                    <CollaboratorAvatars users={onlineUsers} />
                    {canEdit && (
                        <button
                            onClick={() => setShareOpen(true)}
                            className="btn-primary btn-sm"
                            id="share-btn"
                        >
                            ↗ Share
                        </button>
                    )}
                    <Link href="/dashboard" className="btn-ghost btn-sm">Dashboard</Link>
                </div>
            </header>

            {/* Editor — only render once doc metadata is loaded */}
            <div className="editor-container">
                {doc ? (
                    <Editor
                        docId={docId}
                        canEdit={canEdit}
                        userName={session?.user?.name || 'Anonymous'}
                        onUsersChange={setOnlineUsers}
                    />
                ) : (
                    <div className="editor-status">
                        <span className="status-dot offline" />
                        Loading editor…
                    </div>
                )}
            </div>

            {shareOpen && (
                <ShareModal
                    docId={docId}
                    token={token}
                    onClose={() => setShareOpen(false)}
                />
            )}
        </div>
    );
}
