import React, { useState, useEffect, useRef } from 'react';
import { Bell, Info } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
    const { notifications, unreadCount, markAllAsRead } = useNotification();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    const handleNotificationClick = (notification) => {
        setIsOpen(false);
        if (notification.type === 'Message') {
            navigate('/chat');
        } else if (notification.type === 'DirectHire' || notification.type === 'NewPublicRequest') {
            navigate('/contractor/projects');
        } else if (notification.type === 'LeadBought' || notification.type === 'Quote') {
            navigate('/customer/projects');
        } else {
            // Default fallback
            navigate('/dashboard');
        }
    };

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
        if (!isOpen && unreadCount > 0) {
            markAllAsRead();
        }
    };

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={toggleDropdown}
                style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: '40px', height: '40px', borderRadius: '50%',
                    backgroundColor: unreadCount > 0 ? 'var(--color-primary-light)' : '#f1f5f9',
                    color: unreadCount > 0 ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.2s ease',
                    position: 'relative'
                }}
                className="hover:shadow-md"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute', top: '-2px', right: '-2px',
                        backgroundColor: '#ef4444', color: 'white',
                        fontSize: '10px', fontWeight: 'bold',
                        width: '18px', height: '18px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: '50%', border: '2px solid white'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div style={{
                    position: 'absolute', right: 0, top: 'calc(100% + 10px)',
                    width: '350px', backgroundColor: 'white',
                    borderRadius: '16px',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15), 0 0 10px rgba(0,0,0,0.05)',
                    border: '1px solid #f1f5f9', zIndex: 100,
                    overflow: 'hidden',
                    display: 'flex', flexDirection: 'column'
                }}>
                    <div style={{
                        padding: '16px 20px', borderBottom: '1px solid #f1f5f9',
                        backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--color-text-main)', letterSpacing: '-0.3px' }}>
                            Thông báo
                        </h3>
                        <span style={{ 
                            fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)', 
                            backgroundColor: 'var(--color-primary-light)', padding: '4px 10px', borderRadius: '12px' 
                        }}>
                            {notifications.length} tin mới
                        </span>
                    </div>

                    <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '8px' }}>
                        {notifications.length === 0 ? (
                            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                <div style={{ width: '56px', height: '56px', backgroundColor: '#f8fafc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto' }}>
                                    <Bell size={24} color="#cbd5e1" />
                                </div>
                                <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 500 }}>Chưa có thông báo nào</p>
                            </div>
                        ) : (
                            notifications.map(n => (
                                <div key={n.id} 
                                    onClick={() => handleNotificationClick(n)}
                                    style={{ 
                                        padding: '12px 16px', borderRadius: '12px', marginBottom: '4px',
                                        backgroundColor: n.read ? 'white' : '#f8fafc', 
                                        transition: 'all 0.2s ease', cursor: 'pointer',
                                        display: 'flex', gap: '12px', alignItems: 'flex-start',
                                        borderLeft: n.read ? 'none' : '3px solid var(--color-primary)'
                                    }} className="hover:bg-gray-50">
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                                        backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <Info size={20} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-main)', lineHeight: 1.3 }}>
                                            {n.title}
                                        </h4>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
                                            {n.message}
                                        </p>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '6px', fontWeight: 500 }}>
                                            {n.date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} - {n.date.toLocaleDateString('vi-VN')}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
