import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useAuth } from '../contexts/AuthContext';
import { Send, Paperclip, Image as ImageIcon, Smile } from 'lucide-react';

export default function ChatArea() {
    const { messages, sendMessage, setTypingStatus, isTyping } = useChat();
    const { currentUser } = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const [file, setFile] = useState(null);
    const bottomRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() && !file) return;

        await sendMessage(newMessage, file);
        setNewMessage('');
        setFile(null);
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);
        setTypingStatus(e.target.value.length > 0);
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const activeTypers = Object.entries(isTyping || {})
        .filter(([user, time]) => time && Date.now() - time < 3000 && user !== currentUser?.displayName)
        .map(([user]) => user);

    return (
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header */}
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(30, 41, 59, 0.4)' }}>
                <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}># Global Chat</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Welcome to the community room</p>
                </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg) => {
                    const isOwn = msg.uid === currentUser?.uid;

                    let timeString = '';
                    if (msg.createdAt) {
                        const date = msg.createdAt.toDate ? msg.createdAt.toDate() : new Date(msg.createdAt);
                        timeString = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
                    }

                    return (
                        <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start', maxWidth: '80%', alignSelf: isOwn ? 'flex-end' : 'flex-start' }}>
                            {!isOwn && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', marginLeft: '0.5rem' }}>{msg.displayName}</span>}
                            <div style={{
                                background: isOwn ? 'var(--primary-color)' : 'rgba(255, 255, 255, 0.05)',
                                padding: '0.75rem 1.25rem',
                                borderRadius: '16px',
                                borderBottomRightRadius: isOwn ? '4px' : '16px',
                                borderBottomLeftRadius: !isOwn ? '4px' : '16px',
                                color: isOwn ? 'white' : 'var(--text-primary)',
                                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                border: isOwn ? 'none' : '1px solid var(--border-color)'
                            }}>
                                {msg.fileUrl && (
                                    <div style={{ marginBottom: msg.text ? '0.5rem' : '0' }}>
                                        {msg.fileType?.startsWith('image/') ? (
                                            <img src={msg.fileUrl} alt="attachment" style={{ maxWidth: '100%', borderRadius: '8px', maxHeight: '300px', objectFit: 'contain' }} />
                                        ) : (
                                            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: isOwn ? 'white' : 'var(--primary-color)', textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Paperclip size={16} /> {msg.fileName || 'Download Attachment'}
                                            </a>
                                        )}
                                    </div>
                                )}
                                {msg.text && <p style={{ lineHeight: 1.5, wordBreak: 'break-word' }}>{msg.text}</p>}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', marginRight: isOwn ? '0.5rem' : '0', marginLeft: !isOwn ? '0.5rem' : '0' }}>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{timeString}</span>
                                {/* Simplified Read Receipt Logic: In reality, we compare this user's receipt against others */}
                            </div>
                        </div>
                    );
                })}
                {activeTypers.length > 0 && (
                    <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', borderBottomLeftRadius: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span className="loader" style={{ width: '12px', height: '12px', borderWidth: '2px', borderColor: 'var(--text-secondary)', borderTopColor: 'transparent' }}></span>
                        {activeTypers.join(', ')} {activeTypers.length === 1 ? 'is' : 'are'} typing...
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
                {file && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', marginBottom: '0.5rem', display: 'inline-flex' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)' }}>Attached: {file.name}</span>
                        <button onClick={() => setFile(null)} style={{ background: 'transparent', color: 'var(--text-secondary)' }}>&times;</button>
                    </div>
                )}
                <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                    />
                    <button type="button" className="btn-icon" onClick={() => fileInputRef.current?.click()} title="Attach File">
                        <Paperclip size={20} />
                    </button>

                    <input
                        type="text"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={handleTyping}
                        style={{ flex: 1, padding: '0.8rem 1.2rem', borderRadius: '24px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}
                    />

                    <button type="submit" disabled={!newMessage.trim() && !file} style={{
                        background: newMessage.trim() || file ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background 0.2s',
                        cursor: (newMessage.trim() || file) ? 'pointer' : 'not-allowed'
                    }}>
                        <Send size={18} style={{ marginLeft: '2px' }} />
                    </button>
                </form>
            </div>
        </div>
    );
}
