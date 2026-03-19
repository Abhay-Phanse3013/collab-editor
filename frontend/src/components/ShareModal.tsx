'use client';

import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ShareModalProps {
    docId: string;
    token: string | null;
    onClose: () => void;
}

export default function ShareModal({ docId, token, onClose }: ShareModalProps) {
    const [role, setRole] = useState<'viewer' | 'editor'>('viewer');
    const [link, setLink] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const generateLink = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/documents/${docId}/share`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token || ''}`,
                },
                body: JSON.stringify({ role }),
            });
            const data = await res.json();
            if (data.token) {
                const url = `${window.location.origin}/docs/${docId}?token=${data.token}`;
                setLink(url);
            }
        } catch (err) {
            console.error('Failed to generate link', err);
        } finally {
            setLoading(false);
        }
    };

    const copyLink = async () => {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Share Document</h2>
                    <button onClick={onClose} className="modal-close">✕</button>
                </div>

                <div className="modal-body">
                    <p className="modal-desc">
                        Generate a shareable link. Anyone with the link can access this document with the chosen role.
                    </p>

                    <div className="form-group">
                        <label>Access Level</label>
                        <div className="role-toggle">
                            <button
                                id="role-viewer"
                                className={`role-btn ${role === 'viewer' ? 'active' : ''}`}
                                onClick={() => setRole('viewer')}
                            >
                                👁 Viewer
                            </button>
                            <button
                                id="role-editor"
                                className={`role-btn ${role === 'editor' ? 'active' : ''}`}
                                onClick={() => setRole('editor')}
                            >
                                ✏️ Editor
                            </button>
                        </div>
                    </div>

                    <button
                        id="generate-link-btn"
                        onClick={generateLink}
                        className="btn-primary btn-full"
                        disabled={loading}
                    >
                        {loading ? 'Generating…' : 'Generate Link'}
                    </button>

                    {link && (
                        <div className="share-link-box">
                            <input
                                id="share-link-input"
                                type="text"
                                value={link}
                                readOnly
                                className="share-link-input"
                            />
                            <button
                                id="copy-link-btn"
                                onClick={copyLink}
                                className={`btn-primary btn-sm ${copied ? 'copied' : ''}`}
                            >
                                {copied ? '✓ Copied!' : 'Copy'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
