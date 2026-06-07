import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { User, Briefcase, Mail, Lock, Phone, UserPlus } from 'lucide-react';
import api from '../services/api';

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

export default function RegisterPage() {
  const location = useLocation();
  const defaultRole = location.state?.role || 'customer';
  
  const [role, setRole] = useState(defaultRole); // 'customer' or 'contractor'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    companyName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const payload = parseJwt(token);
      if (payload) {
        const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
        if (roleClaim === 'Admin' || roleClaim === 'Staff') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      }
    }
  }, [navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = role === 'customer' ? '/auth/register-customer' : '/auth/register-contractor';
      const payload = { ...formData };
      if (role === 'customer') {
        delete payload.companyName; // Customer doesn't need companyName
      }

      await api.post(endpoint, payload);
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data || 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, var(--color-primary) 0%, #1e1b4b 100%)',
      padding: '2rem'
    }}>
      <div className="card animate-fade-in" style={{ 
        width: '100%', maxWidth: '500px', padding: '2.5rem',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-primary mb-2">Đăng Ký Tài Khoản</h2>
          <p className="text-muted">Tham gia mạng lưới Thạch Cao Pro ngay hôm nay</p>
        </div>
        
        {error && (
          <div style={{
            padding: '1rem', marginBottom: '1.5rem',
            backgroundColor: '#fee2e2', color: 'var(--color-danger)',
            borderRadius: 'var(--radius-md)', fontSize: '0.9rem',
            borderLeft: '4px solid var(--color-danger)'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            type="button"
            onClick={() => setRole('customer')}
            style={{ 
              flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)',
              border: role === 'customer' ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
              backgroundColor: role === 'customer' ? 'var(--color-primary-light)' : 'transparent',
              color: role === 'customer' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
              fontWeight: 600, transition: 'all 0.3s'
            }}
          >
            <User size={24} />
            Tôi là Khách hàng
          </button>
          <button 
            type="button"
            onClick={() => setRole('contractor')}
            style={{ 
              flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)',
              border: role === 'contractor' ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
              backgroundColor: role === 'contractor' ? 'var(--color-primary-light)' : 'transparent',
              color: role === 'contractor' ? 'var(--color-primary)' : 'var(--color-text-muted)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
              fontWeight: 600, transition: 'all 0.3s'
            }}
          >
            <Briefcase size={24} />
            Tôi là Thợ / Thầu
          </button>
        </div>

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-semibold mb-1 block">Họ và Tên</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="text" className="input" required
                value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                placeholder="Nhập họ và tên" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-semibold mb-1 block">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="email" className="input" required
                value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="email@example.com" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Số điện thoại</label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="tel" className="input" required
                value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="09xx xxx xxx" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          {role === 'contractor' && (
            <div className="animate-fade-in">
              <label className="text-sm font-semibold mb-1 block">Tên Công Ty / Cơ Sở</label>
              <div style={{ position: 'relative' }}>
                <Briefcase size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input 
                  type="text" className="input" required={role === 'contractor'}
                  value={formData.companyName} onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  placeholder="Công ty TNHH Thạch Cao..." style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-semibold mb-1 block">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="password" className="input" required minLength="6"
                value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Ít nhất 6 ký tự" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary mt-6" disabled={loading} style={{ padding: '1rem', fontSize: '1.1rem' }}>
            {loading ? 'Đang xử lý...' : (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <UserPlus size={20} /> Tạo Tài Khoản
              </span>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-muted">
          Đã có tài khoản? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Đăng nhập ngay</Link>
        </div>
      </div>
    </div>
  );
}
