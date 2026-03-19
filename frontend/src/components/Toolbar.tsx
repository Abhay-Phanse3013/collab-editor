'use client';

import { Editor } from '@tiptap/react';

interface ToolbarProps {
    editor: Editor;
}

interface ToolbarButton {
    id: string;
    label: string;
    title: string;
    action: () => void;
    isActive: () => boolean;
}

export default function Toolbar({ editor }: ToolbarProps) {
    if (!editor) return null;

    const buttons: ToolbarButton[] = [
        {
            id: 'bold', label: 'B', title: 'Bold (Ctrl+B)',
            action: () => editor.chain().focus().toggleBold().run(),
            isActive: () => editor.isActive('bold'),
        },
        {
            id: 'italic', label: 'I', title: 'Italic (Ctrl+I)',
            action: () => editor.chain().focus().toggleItalic().run(),
            isActive: () => editor.isActive('italic'),
        },
        {
            id: 'underline', label: 'U', title: 'Underline (Ctrl+U)',
            action: () => editor.chain().focus().toggleUnderline().run(),
            isActive: () => editor.isActive('underline'),
        },
        {
            id: 'strike', label: 'S̶', title: 'Strikethrough',
            action: () => editor.chain().focus().toggleStrike().run(),
            isActive: () => editor.isActive('strike'),
        },
        {
            id: 'highlight', label: '✦', title: 'Highlight',
            action: () => editor.chain().focus().toggleHighlight().run(),
            isActive: () => editor.isActive('highlight'),
        },
    ];

    const headingButtons = [1, 2, 3].map(level => ({
        id: `h${level}`, label: `H${level}`, title: `Heading ${level}`,
        action: () => editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 }).run(),
        isActive: () => editor.isActive('heading', { level }),
    }));

    const listButtons = [
        {
            id: 'bullet', label: '≡', title: 'Bullet List',
            action: () => editor.chain().focus().toggleBulletList().run(),
            isActive: () => editor.isActive('bulletList'),
        },
        {
            id: 'ordered', label: '1.', title: 'Ordered List',
            action: () => editor.chain().focus().toggleOrderedList().run(),
            isActive: () => editor.isActive('orderedList'),
        },
        {
            id: 'task', label: '☑', title: 'Task List',
            action: () => editor.chain().focus().toggleTaskList().run(),
            isActive: () => editor.isActive('taskList'),
        },
        {
            id: 'code', label: '<>', title: 'Code Block',
            action: () => editor.chain().focus().toggleCodeBlock().run(),
            isActive: () => editor.isActive('codeBlock'),
        },
        {
            id: 'quote', label: '❝', title: 'Blockquote',
            action: () => editor.chain().focus().toggleBlockquote().run(),
            isActive: () => editor.isActive('blockquote'),
        },
    ];

    const setLink = () => {
        const url = window.prompt('Enter URL:');
        if (url === null) return;
        if (!url) {
            editor.chain().focus().unsetLink().run();
        } else {
            editor.chain().focus().setLink({ href: url }).run();
        }
    };

    return (
        <div className="toolbar" role="toolbar" aria-label="Text formatting">
            <div className="toolbar-group">
                {buttons.map(btn => (
                    <button
                        key={btn.id}
                        id={`toolbar-${btn.id}`}
                        onClick={btn.action}
                        className={`toolbar-btn ${btn.isActive() ? 'active' : ''}`}
                        title={btn.title}
                        type="button"
                    >
                        {btn.label}
                    </button>
                ))}
            </div>

            <div className="toolbar-sep" />

            <div className="toolbar-group">
                {headingButtons.map(btn => (
                    <button
                        key={btn.id}
                        id={`toolbar-${btn.id}`}
                        onClick={btn.action}
                        className={`toolbar-btn ${btn.isActive() ? 'active' : ''}`}
                        title={btn.title}
                        type="button"
                    >
                        {btn.label}
                    </button>
                ))}
            </div>

            <div className="toolbar-sep" />

            <div className="toolbar-group">
                {listButtons.map(btn => (
                    <button
                        key={btn.id}
                        id={`toolbar-${btn.id}`}
                        onClick={btn.action}
                        className={`toolbar-btn ${btn.isActive() ? 'active' : ''}`}
                        title={btn.title}
                        type="button"
                    >
                        {btn.label}
                    </button>
                ))}
                <button
                    id="toolbar-link"
                    onClick={setLink}
                    className={`toolbar-btn ${editor.isActive('link') ? 'active' : ''}`}
                    title="Link"
                    type="button"
                >
                    🔗
                </button>
            </div>

            <div className="toolbar-sep" />

            <div className="toolbar-group">
                <button
                    id="toolbar-undo"
                    onClick={() => editor.chain().focus().undo().run()}
                    className="toolbar-btn"
                    disabled={!editor.can().undo()}
                    title="Undo (Ctrl+Z)"
                    type="button"
                >
                    ↩
                </button>
                <button
                    id="toolbar-redo"
                    onClick={() => editor.chain().focus().redo().run()}
                    className="toolbar-btn"
                    disabled={!editor.can().redo()}
                    title="Redo (Ctrl+Y)"
                    type="button"
                >
                    ↪
                </button>
            </div>
        </div>
    );
}
