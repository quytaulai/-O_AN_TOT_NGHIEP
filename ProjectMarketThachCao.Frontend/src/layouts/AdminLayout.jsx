import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, CreditCard, LogOut, RefreshCw, FileText } from 'lucide-react';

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

export default function AdminLayout() {
  const location = useLocation();
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const payload = parseJwt(token);
  const roleClaim = payload?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload?.role;

  if (roleClaim !== 'Admin' && roleClaim !== 'Staff') {
    return <Navigate to="/" replace />;
  }
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const menu = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Người dùng', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Tài chính', path: '/admin/finance', icon: <CreditCard size={20} /> },
    { name: 'Nhân viên (Staff)', path: '/admin/staff', icon: <Users size={20} /> },
    { name: 'Duyệt KYC', path: '/admin/kyc', icon: <FileText size={20} /> },
    { name: 'Gói VIP', path: '/admin/vip', icon: <CreditCard size={20} /> },
    { name: 'Hoàn tiền (Refunds)', path: '/admin/refunds', icon: <RefreshCw size={20} /> },
    { name: 'Danh Mục Vật Tư', path: '/admin/inventory', icon: <FileText size={20} /> },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-background)' }}>
      {/* Sidebar */}
      <aside style={{ 
        width: '260px', 
        backgroundColor: 'var(--color-text-main)', 
        color: 'var(--color-surface)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary-light)' }}>
            Admin Panel
          </h2>
        </div>
        
        <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {menu.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                  color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {item.icon}
                <span style={{ fontWeight: 500 }}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '1.5rem 1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button className="btn" onClick={handleLogout} style={{ 
            width: '100%', 
            justifyContent: 'flex-start',
            backgroundColor: 'transparent',
            color: 'var(--color-danger)'
          }}>
            <LogOut size={20} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
