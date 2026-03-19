'use client';

import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthToken } from '@/hooks/useAuthToken';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface Document {
    id: string;
    title: string;
    role: string;
    updated_at: string;
    created_at: string;
}

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const token = useAuthToken();
    const router = useRouter();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const fetchDocuments = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/documents`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setDocuments(data);
            }
        } catch (err) {
            console.error('Failed to fetch documents', err);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (status === 'unauthenticated') router.push('/auth/signin');
        if (status === 'authenticated' && token) fetchDocuments();
    }, [status, router, fetchDocuments, token]);

    const createDocument = async () => {
        if (!token) return;
        setCreating(true);
        try {
            const res = await fetch(`${API_URL}/api/documents`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: 'Untitled Document' }),
            });
            if (res.ok) {
                const doc = await res.json();
                router.push(`/docs/${doc.id}`);
            }
        } catch (err) {
            console.error('Failed to create document', err);
        } finally {
            setCreating(false);
        }
    };

    const deleteDocument = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm('Delete this document permanently?')) return;
        try {
            await fetch(`${API_URL}/api/documents/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            setDocuments(docs => docs.filter(d => d.id !== id));
        } catch (err) {
            console.error('Failed to delete', err);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>Loading your workspace…</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <span>✦</span> CollabDocs
                </div>
                <nav className="sidebar-nav">
                    <Link href="/dashboard" className="sidebar-link active">
                        <span>📄</span> My Documents
                    </Link>
                </nav>
                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{session?.user?.name?.[0]?.toUpperCase()}</div>
                        <div className="user-meta">
                            <div className="user-name">{session?.user?.name}</div>
                            <div className="user-email">{session?.user?.email}</div>
                        </div>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="btn-ghost btn-sm"
                    >
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main */}
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">My Documents</h1>
                        <p className="dashboard-subtitle">
                            {documents.length} document{documents.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button
                        onClick={createDocument}
                        className="btn-primary"
                        disabled={creating}
                        id="new-document-btn"
                    >
                        {creating ? '…' : '+ New Document'}
                    </button>
                </div>

                {documents.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📝</div>
                        <h2>No documents yet</h2>
                        <p>Create your first document to start collaborating.</p>
                        <button onClick={createDocument} className="btn-primary" disabled={creating}>
                            {creating ? 'Creating…' : '+ New Document'}
                        </button>
                    </div>
                ) : (
                    <div className="doc-grid">
                        {documents.map(doc => (
                            <Link key={doc.id} href={`/docs/${doc.id}`} className="doc-card">
                                <div className="doc-card-icon">📄</div>
                                <div className="doc-card-body">
                                    <div className="doc-card-title">{doc.title}</div>
                                    <div className="doc-card-meta">
                                        <span className={`role-badge role-${doc.role}`}>{doc.role}</span>
                                        <span>{timeAgo(doc.updated_at)}</span>
                                    </div>
                                </div>
                                {doc.role === 'owner' && (
                                    <button
                                        className="doc-card-delete"
                                        onClick={(e) => deleteDocument(doc.id, e)}
                                        title="Delete document"
                                    >
                                        ✕
                                    </button>
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
