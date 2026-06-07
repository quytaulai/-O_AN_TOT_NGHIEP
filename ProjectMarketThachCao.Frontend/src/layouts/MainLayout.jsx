import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { User, LogOut, FileText, Briefcase, Menu, X, Wallet, ShieldCheck, MessageSquare, Bell, CheckCircle } from 'lucide-react';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export default function MainLayout() {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [headerSearchTerm, setHeaderSearchTerm] = useState('');
  
  const [showMessages, setShowMessages] = useState(false);
  const [recentRooms, setRecentRooms] = useState([]);
  const messagesRef = useRef(null);
  
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close dropdowns on route change or click outside
  useEffect(() => {
    setShowDropdown(false);
    setShowMessages(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (messagesRef.current && !messagesRef.current.contains(event.target)) {
        setShowMessages(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch recent rooms for chat dropdown
  useEffect(() => {
    if (userRole) {
      const fetchRooms = async () => {
        try {
          const roomsRes = await api.get('/chat/rooms');
          setRecentRooms(roomsRes.data || []);
        } catch (e) { console.error("Lỗi lấy danh sách chat:", e); }
      };
      fetchRooms();
    }
  }, [userRole]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const payload = parseJwt(token);
      if (payload) {
        const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
        const nameClaim = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || payload.unique_name || 'Tài khoản';
        setUserRole(roleClaim);
        setUserName(nameClaim);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUserRole(null);
    setUserName('');
    setShowDropdown(false);
    setIsMobileMenuOpen(false);
    navigate('/login');
  };

    const navLinks = [
    { label: 'Trang Chủ', path: '/', roles: ['all'] },
    { label: 'Tìm Thợ Uy Tín', path: '/contractors', roles: ['none', 'Customer'] },
    { label: 'Hợp Đồng Của Tôi', path: '/customer/projects', roles: ['Customer'] },
    { label: 'Việc Tìm Thợ', path: '/marketplace', roles: ['Contractor'] },
    { label: 'Báo Giá & Vật Tư', path: '/contractor/estimates', roles: ['Contractor'] },
    { label: 'Kho Vật Tư', path: '/contractor/inventory', roles: ['Contractor'] },
    { label: 'Tính Toán Vật Tư', path: '/contractor/calculator', roles: ['Contractor'] },
    { label: 'Bảng Giá Tham Khảo', path: '/pricing', roles: ['none'] }
  ];

  const visibleLinks = navLinks.filter(link => 
    link.roles.includes('all') || 
    (userRole && link.roles.includes(userRole)) || 
    (!userRole && link.roles.includes('none'))
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        backdropFilter: 'blur(10px)',
        borderBottom: scrolled ? '1px solid var(--color-border)' : '1px solid transparent',
        boxShadow: scrolled ? '0 4px 6px -1px rgba(0, 0, 0, 0.05)' : 'none',
        position: 'sticky', top: 0, zIndex: 50,
        transition: 'all 0.3s ease'
      }}>
        <div className="container flex items-center justify-between" style={{ height: scrolled ? '64px' : '76px', transition: 'height 0.3s' }}>
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none' }}>
            <div style={{
              width: '40px', height: '40px',
              background: 'linear-gradient(135deg, var(--color-primary) 0%, #3b82f6 100%)',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 20h20" />
                <path d="M4 20V8l8-4 8 4v12" />
                <path d="M9 12h6" />
                <path d="M9 16h6" />
                <path d="M12 8v12" />
              </svg>
            </div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-text-main)', letterSpacing: '-0.5px' }}>
              Chợ<span style={{ color: 'var(--color-primary)' }}>ThạchCao</span>
            </span>
          </Link>

          {/* Mini Search Bar (Shows when scrolled) - Desktop Only */}
          <div className="desktop-only" style={{ 
            flex: 1, maxWidth: '300px', margin: '0 1rem',
            opacity: scrolled ? 1 : 0, 
            visibility: scrolled ? 'visible' : 'hidden',
            transform: scrolled ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
          }}>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Tìm thợ, dịch vụ..." 
                value={headerSearchTerm}
                onChange={e => setHeaderSearchTerm(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && headerSearchTerm.trim()) {
                    navigate(`/contractors?q=${encodeURIComponent(headerSearchTerm.trim())}`);
                  }
                }}
                style={{
                  width: '100%', padding: '0.5rem 1rem 0.5rem 2.2rem',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-background)',
                  fontSize: '0.9rem',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
              />
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
          </div>
          
          {/* Desktop Navigation Menu */}
          <ul className="desktop-only" style={{ 
            display: 'flex', gap: '1.5rem', listStyle: 'none', margin: 0, padding: 0, 
            alignItems: 'center', fontSize: '0.95rem', fontWeight: 500, flex: 1, justifyContent: 'center',
            whiteSpace: 'nowrap'
          }}>
            {visibleLinks.map((link, idx) => (
              <li key={idx}>
                <Link to={link.path} style={{ textDecoration: 'none', color: 'var(--color-text-main)', transition: 'color 0.2s' }}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            {/* Desktop Actions & Auth */}
            <div className="flex items-center gap-4 desktop-only">
              {!userRole ? (
                <>
                  <Link to="/login" className="btn btn-secondary" style={{ textDecoration: 'none' }}>Đăng nhập</Link>
                  <Link to="/register" state={{ role: 'customer' }} className="btn btn-primary" style={{ textDecoration: 'none' }}>Đăng Ký</Link>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  {userRole === 'Customer' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      onClick={() => navigate('/customer/projects')}
                    >
                      <FileText size={18} /> Đăng Việc Mới
                    </button>
                  )}
                </div>
              )}
            </div>

            {userRole && (
              <>
                {/* Notification Bell */}
                <NotificationBell />
                
                  {/* Chat button right next to notification */}
                  <div className="relative desktop-only" ref={messagesRef}>
                    <button 
                      onClick={() => setShowMessages(!showMessages)}
                      style={{ 
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '40px', height: '40px', backgroundColor: 'white', 
                        borderRadius: '50%', border: '1px solid var(--color-border)',
                        cursor: 'pointer', transition: 'all 0.2s', position: 'relative',
                        color: 'var(--color-text-main)'
                      }}
                      title="Tin Nhắn"
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-primary-light)';
                        e.currentTarget.style.borderColor = 'var(--color-primary)';
                        e.currentTarget.style.color = 'var(--color-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.borderColor = 'var(--color-border)';
                        e.currentTarget.style.color = 'var(--color-text-main)';
                      }}
                    >
                      <MessageSquare size={20} />
                    </button>

                    {showMessages && (
                      <div 
                        className="animate-fade-in"
                        style={{ 
                          position: 'absolute', top: 'calc(100% + 0.5rem)', right: '-20px',
                          backgroundColor: 'white', borderRadius: 'var(--radius-md)',
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                          border: '1px solid var(--color-border)',
                          width: '350px', zIndex: 100, overflow: 'hidden'
                        }}
                      >
                        <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
                          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Đoạn chat</h3>
                        </div>
                        <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                          {recentRooms.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                              <MessageSquare size={32} opacity={0.3} style={{ margin: '0 auto 0.5rem auto' }} />
                              <p style={{ margin: 0 }}>Chưa có tin nhắn nào.</p>
                            </div>
                          ) : (
                            recentRooms.slice(0, 5).map(room => {
                              const otherName = userRole === 'Customer' ? room.contractorName : room.customerName;
                              return (
                                <div key={room.roomId} onClick={() => {
                                  setShowMessages(false);
                                  navigate(`/chat?roomId=${room.roomId}`);
                                }} style={{ 
                                  padding: '1rem', borderBottom: '1px solid #f1f5f9',
                                  display: 'flex', gap: '1rem', cursor: 'pointer', transition: 'background-color 0.2s',
                                  alignItems: 'center'
                                }} className="hover:bg-slate-50">
                                  <div style={{ 
                                    width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                                    backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontWeight: 'bold', fontSize: '1.1rem'
                                  }}>
                                    {otherName ? otherName.charAt(0).toUpperCase() : 'U'}
                                  </div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-main)', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {otherName || 'Người dùng'}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      Nhấn để xem tin nhắn...
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                        <div onClick={() => {
                          setShowMessages(false);
                          navigate('/chat');
                        }} style={{ padding: '0.75rem', textAlign: 'center', borderTop: '1px solid var(--color-border)', backgroundColor: '#f8fafc', fontSize: '0.9rem', color: 'var(--color-primary)', cursor: 'pointer' }} className="hover:underline">
                          Xem tất cả trong Messenger
                        </div>
                      </div>
                    )}
                  </div>
                
                  <div className="relative desktop-only" ref={dropdownRef}>
                    <button 
                      onClick={() => setShowDropdown(!showDropdown)}
                    style={{ 
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: '40px', height: '40px', backgroundColor: 'var(--color-primary-light)', 
                      borderRadius: '50%', border: '1px solid var(--color-primary)',
                      cursor: 'pointer', transition: 'all 0.2s'
                    }}
                    title={userName}
                  >
                    <User size={20} color="var(--color-primary)" />
                  </button>

                  {showDropdown && (
                    <div 
                      className="animate-fade-in"
                      style={{ 
                        position: 'absolute', top: 'calc(100% + 0.5rem)', right: 0,
                        backgroundColor: 'white', borderRadius: 'var(--radius-md)',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                        border: '1px solid var(--color-border)',
                        minWidth: '220px', overflow: 'hidden', zIndex: 100
                      }}
                    >
                      <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                        <p style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-main)', margin: 0 }}>{userName}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>
                          {userRole === 'Contractor' ? 'Thợ / Thầu' : 'Khách Hàng'}
                        </p>
                      </div>

                      <button 
                        style={{ 
                          width: '100%', padding: '0.75rem 1rem', textAlign: 'left',
                          background: 'none', border: 'none', borderBottom: '1px solid var(--color-border)',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                          color: 'var(--color-text-main)', fontSize: '0.9rem'
                        }}
                        onClick={() => { 
                          setShowDropdown(false); 
                          navigate(userRole === 'Contractor' ? '/contractor/projects' : '/customer/projects'); 
                        }}
                      >
                        <Briefcase size={16} /> Công trình của tôi
                      </button>
                      <button 
                        style={{ 
                          width: '100%', padding: '0.75rem 1rem', textAlign: 'left',
                          background: 'none', border: 'none', borderBottom: '1px solid var(--color-border)',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                          color: 'var(--color-text-main)', fontSize: '0.9rem'
                        }}
                        onClick={() => { 
                          setShowDropdown(false); 
                          navigate(userRole === 'Contractor' ? '/contractor/wallet' : '/customer/wallet'); 
                        }}
                      >
                        <Wallet size={16} /> Ví thanh toán
                      </button>
                      <button 
                        style={{ 
                          width: '100%', padding: '0.75rem 1rem', textAlign: 'left',
                          background: 'none', border: 'none', borderBottom: '1px solid var(--color-border)',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                          color: 'var(--color-text-main)', fontSize: '0.9rem'
                        }}
                        onClick={() => { setShowDropdown(false); navigate('/profile'); }}
                      >
                        <User size={16} /> Thông tin cá nhân
                      </button>
                      {userRole === 'Contractor' && (
                        <button 
                          style={{ 
                            width: '100%', padding: '0.75rem 1rem', textAlign: 'left',
                            background: 'none', border: 'none', borderBottom: '1px solid var(--color-border)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                            color: 'var(--color-text-main)', fontSize: '0.9rem'
                          }}
                          onClick={() => { setShowDropdown(false); navigate('/contractor/kyc'); }}
                        >
                          <ShieldCheck size={16} /> Hồ sơ & KYC
                        </button>
                      )}
                      <button 
                        style={{ 
                          width: '100%', padding: '0.75rem 1rem', textAlign: 'left',
                          background: 'none', border: 'none',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                          color: 'var(--color-danger)', fontSize: '0.9rem', fontWeight: 500
                        }}
                        onClick={handleLogout}
                      >
                        <LogOut size={16} /> Đăng xuất
                      </button>
                    </div>
                  )}
                  </div>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button 
            className="mobile-only"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={{
              background: 'none', border: 'none', color: 'var(--color-text-main)', cursor: 'pointer'
            }}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay animate-fade-in">
          {userRole && (
            <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={24} color="var(--color-primary)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{userName}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{userRole === 'Contractor' ? 'Thợ / Thầu' : 'Khách Hàng'}</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button 
                  className="btn btn-outline" 
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderColor: 'var(--color-primary)', color: 'var(--color-primary)', backgroundColor: 'var(--color-primary-light)' }}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/chat');
                  }}
                >
                  <MessageSquare size={18} /> Tin Nhắn Của Tôi
                </button>

                {userRole === 'Customer' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/customer/projects');
                    }}
                  >
                    <FileText size={18} /> Đăng Việc Mới
                  </button>
                )}
                
                <button 
                  className="btn btn-secondary" 
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate(userRole === 'Contractor' ? '/contractor/projects' : '/customer/projects'); 
                  }}
                >
                  <Briefcase size={18} /> Công trình của tôi
                </button>

                <button 
                  className="btn btn-secondary" 
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate(userRole === 'Contractor' ? '/contractor/wallet' : '/customer/wallet'); 
                  }}
                >
                  <Wallet size={18} /> Ví thanh toán
                </button>
                {userRole === 'Contractor' && (
                  <button 
                    className="btn btn-secondary" 
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/contractor/kyc'); 
                    }}
                  >
                    <FileText size={18} /> Xác thực KYC
                  </button>
                )}
              </div>
            </div>
          )}

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {visibleLinks.map((link, idx) => (
              <li key={idx}>
                <Link 
                  to={link.path} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{ textDecoration: 'none', color: 'var(--color-text-main)', fontSize: '1.1rem', fontWeight: 500, display: 'block', padding: '0.5rem 0' }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
            {!userRole ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>Đăng nhập</Link>
                <Link to="/register" state={{ role: 'customer' }} onClick={() => setIsMobileMenuOpen(false)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>Đăng Ký Khách</Link>
                <Link to="/register" state={{ role: 'contractor' }} onClick={() => setIsMobileMenuOpen(false)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>Trở thành Thầu</Link>
              </div>
            ) : (
              <button 
                onClick={handleLogout}
                className="btn btn-outline"
                style={{ width: '100%', justifyContent: 'center', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            )}
          </div>
        </div>
      )}

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>

      {location.pathname !== '/chat' && (
        <footer style={{ 
          background: 'var(--color-text-main)', 
          color: 'var(--color-surface)', 
          padding: '3rem 0',
          marginTop: 'auto'
        }}>
          <div className="container text-center">
            <p>© 2026 Chợ Thạch Cao. Nền tảng kết nối Thợ và Khách hàng.</p>
          </div>
        </footer>
      )}
    </div>
  );
}
