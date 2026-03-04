import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, MessagesSquare, Hash } from 'lucide-react';

export default function Sidebar() {
    const { currentUser, logout } = useAuth();
    const [error, setError] = useState('');

    async function handleLogout() {
        setError('');
        try {
            await logout();
        } catch {
            setError('Failed to log out');
        }
    }

    return (
        <div className="glass-panel sidebar" style={{ width: '280px', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="sidebar-header" style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
                    <MessagesSquare size={24} color="var(--primary-color)" />
                    ChatApp
                </h2>
            </div>

            <div className="sidebar-content" style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
                <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', fontWeight: 600 }}>Rooms</p>
                    <button style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        color: 'var(--primary-color)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        textAlign: 'left',
                        fontWeight: 500,
                        transition: 'background 0.2s'
                    }}>
                        <Hash size={18} /> Global Chat
                    </button>
                </div>
            </div>

            <div className="sidebar-footer" style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {currentUser?.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                        <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{currentUser?.displayName || 'User'}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Online</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="btn-icon" title="Logout">
                    <LogOut size={18} />
                </button>
            </div>
        </div>
    );
}
