import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { Send, User, MessageSquare, Clock, ChevronLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ChatPage = () => {
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialRoomId = searchParams.get('roomId');

  useEffect(() => {
    if (initialRoomId) {
      setActiveRoomId(initialRoomId);
    }
  }, [initialRoomId]);
  
  const chatContainerRef = useRef(null);
  const isFirstLoad = useRef(true);
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);

  // Parse JWT token manually to get userId if it's not stored
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    setUserRole(role);
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const id = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.nameid || payload.sub;
        setUserId(id);
      } catch (e) {
        console.error("Could not parse token");
      }
    }
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await api.get('/chat/rooms');
      setRooms(res.data || []);
      setLoadingRooms(false);
    } catch (error) {
      console.error(error);
      setLoadingRooms(false);
    }
  };

  const fetchMessages = async (roomId) => {
    if (!roomId) return;
    try {
      const res = await api.get(`/chat/rooms/${roomId}/messages`);
      setMessages(res.data || []);
      // Scroll to bottom without scrolling window
      setTimeout(() => {
        if (chatContainerRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
          if (isFirstLoad.current || scrollHeight - scrollTop - clientHeight < 150) {
            chatContainerRef.current.scrollTop = scrollHeight;
          }
          isFirstLoad.current = false;
        }
      }, 100);
    } catch (error) {
      console.error(error);
    }
  };

  // Initial load
  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 10000); // Poll rooms every 10s
    return () => clearInterval(interval);
  }, []);

  // Poll active room messages
  useEffect(() => {
    if (activeRoomId) {
      isFirstLoad.current = true;
      fetchMessages(activeRoomId);
      const interval = setInterval(() => fetchMessages(activeRoomId), 3000); // Poll messages every 3s
      return () => clearInterval(interval);
    }
  }, [activeRoomId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoomId) return;

    const content = newMessage;
    setNewMessage(''); // Clear input immediately for better UX
    
    try {
      await api.post(`/chat/rooms/${activeRoomId}/messages`, { content });
      fetchMessages(activeRoomId); // Refresh messages immediately
      fetchRooms(); // Update last message time
    } catch (error) {
      toast.error('Lỗi gửi tin nhắn');
      setNewMessage(content); // Revert input if failed
    }
  };

  const getOtherParticipantName = (room) => {
    return userRole === 'Customer' ? room.contractorName : room.customerName;
  };

  return (
    <div className="chat-page-wrapper">
      <div className="chat-container">
        
        {/* Left Column: Rooms List */}
        <div className={`chat-left-col ${activeRoomId ? 'hide-on-mobile' : ''}`}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: 'var(--color-text-main)', letterSpacing: '-0.5px' }}>
              Tin Nhắn
            </h2>
            <div style={{ padding: '8px', backgroundColor: 'var(--color-primary-light)', borderRadius: '50%', color: 'var(--color-primary)' }}>
              <MessageSquare size={20} />
            </div>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
            {loadingRooms ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <div className="animate-spin inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full mb-2"></div>
                <div>Đang tải...</div>
              </div>
            ) : rooms.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <div style={{ opacity: 0.5, marginBottom: '1rem' }}>
                  <MessageSquare size={48} className="mx-auto" />
                </div>
                <p>Bạn chưa có cuộc trò chuyện nào.</p>
              </div>
            ) : (
              rooms.map(room => {
                const isActive = activeRoomId === room.roomId;
                const otherName = getOtherParticipantName(room);
                return (
                  <div 
                    key={room.roomId}
                    onClick={() => setActiveRoomId(room.roomId)}
                    style={{ 
                      padding: '1rem', 
                      marginBottom: '0.5rem',
                      borderRadius: '16px',
                      cursor: 'pointer',
                      backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                      color: isActive ? 'white' : 'var(--color-text-main)',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      border: isActive ? 'none' : '1px solid transparent',
                    }}
                    className={!isActive ? "hover:bg-white hover:border-gray-200 hover:shadow-sm" : ""}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ 
                        width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0,
                        backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'var(--color-primary-light)', 
                        color: isActive ? 'white' : 'var(--color-primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem', fontWeight: 700
                      }}>
                        {otherName.charAt(0)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {otherName}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {room.requestTitle || 'Dự án chung'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Chat */}
        <div 
          className={`chat-right-col ${!activeRoomId ? 'hide-on-mobile' : ''}`}
          style={{ backgroundImage: 'radial-gradient(#f1f5f9 1px, transparent 0)', backgroundSize: '20px 20px' }}
        >
          {activeRoomId ? (
            <>
              {/* Chat Header */}
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9', backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', gap: '1rem', zIndex: 10 }}>
                <button 
                  style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%', color: 'var(--color-text-muted)' }}
                  onClick={() => setActiveRoomId(null)}
                  className="mobile-back-btn"
                >
                  <ChevronLeft size={24} />
                </button>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                  backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.1rem', fontWeight: 700
                }}>
                  {rooms.find(r => r.roomId === activeRoomId) ? getOtherParticipantName(rooms.find(r => r.roomId === activeRoomId)).charAt(0) : '?'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontWeight: 700, fontSize: '1.1rem', margin: 0, color: 'var(--color-text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {rooms.find(r => r.roomId === activeRoomId) ? getOtherParticipantName(rooms.find(r => r.roomId === activeRoomId)) : 'Đang tải...'}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-success)', borderRadius: '50%', display: 'inline-block' }}></span>
                    Đang hoạt động
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div 
                ref={chatContainerRef}
                style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                {messages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', margin: 'auto', padding: '2rem', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '16px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--color-primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                      <MessageSquare size={32} color="var(--color-primary)" />
                    </div>
                    <h3 style={{ fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Chưa có tin nhắn nào</h3>
                    <p style={{ margin: 0 }}>Hãy gửi lời chào để bắt đầu cuộc trò chuyện!</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMine = msg.senderId.toLowerCase() === userId?.toLowerCase();
                    const showAvatar = !isMine && (idx === 0 || messages[idx-1].senderId.toLowerCase() !== msg.senderId.toLowerCase());
                    
                    return (
                      <div key={msg.messageId} style={{ 
                        display: 'flex', 
                        justifyContent: isMine ? 'flex-end' : 'flex-start',
                        gap: '0.75rem',
                        alignItems: 'flex-end'
                      }}>
                        {!isMine && (
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: showAvatar ? 'var(--color-primary-light)' : 'transparent', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                            {showAvatar ? getOtherParticipantName(rooms.find(r => r.roomId === activeRoomId)).charAt(0) : ''}
                          </div>
                        )}
                        <div style={{ 
                          maxWidth: '85%', 
                          padding: '10px 16px', 
                          borderRadius: '20px',
                          backgroundColor: isMine ? '#0084ff' : '#e4e6eb',
                          color: isMine ? '#fff' : '#050505',
                          borderBottomRightRadius: isMine ? '4px' : '20px',
                          borderBottomLeftRadius: isMine ? '20px' : '4px',
                          boxShadow: 'none',
                          fontSize: '0.95rem',
                          lineHeight: 1.4
                        }}>
                          <div style={{ 
                            whiteSpace: 'pre-wrap', 
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word'
                          }}>{msg.content}</div>
                          <div style={{ 
                            fontSize: '0.7rem', 
                            marginTop: '0.4rem', 
                            textAlign: 'right',
                            color: isMine ? 'rgba(255,255,255,0.7)' : '#94a3b8',
                            fontWeight: 500
                          }}>
                            {new Date(msg.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Chat Input */}
              <div style={{ padding: '1rem', backgroundColor: 'white', borderTop: '1px solid #f1f5f9' }}>
                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div style={{ flex: 1, position: 'relative' }}>
                    <input 
                      type="text" 
                      placeholder="Aa" 
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      style={{ 
                        width: '100%', padding: '0.75rem 1.25rem', 
                        borderRadius: '20px', border: 'none', 
                        backgroundColor: '#f0f2f5', fontSize: '0.95rem',
                        outline: 'none', transition: 'all 0.2s',
                      }}
                    />
                  </div>
                    <button 
                      type="submit" 
                      disabled={!newMessage.trim()}
                      style={{ 
                        width: '40px', height: '40px', borderRadius: '50%', 
                        backgroundColor: 'transparent', 
                        color: newMessage.trim() ? '#0084ff' : '#cbd5e1', 
                        border: 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        flexShrink: 0
                      }}
                    className={newMessage.trim() ? "hover:-translate-y-1" : ""}
                  >
                    <Send size={22} style={{ transform: 'translateX(2px)' }} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}>
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <div style={{ width: '80px', height: '80px', backgroundColor: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
                  <MessageSquare size={40} color="#94a3b8" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Chào mừng đến với hệ thống Tin Nhắn</h3>
                <p>Hãy chọn một đoạn chat bên trái để bắt đầu trò chuyện</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
