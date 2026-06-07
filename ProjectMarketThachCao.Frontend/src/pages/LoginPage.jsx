import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import api from '../services/api';

// Hàm decode JWT đơn giản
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

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { accessToken, refreshToken } = response.data;
      
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Giải mã token để lấy Role
      const payload = parseJwt(accessToken);
      // Claim Role trong .NET thường là chuỗi URL dài: http://schemas.microsoft.com/ws/2008/06/identity/claims/role
      // Hoặc tên ngắn gọn nếu được config lại. Ta kiểm tra cả hai.
      const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;

      if (roleClaim === 'Admin' || roleClaim === 'Staff') {
        navigate('/admin');
      } else {
        navigate('/'); // Customer hoặc Contractor thì về trang chủ
      }
    } catch (err) {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại Email và Mật khẩu.');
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
        width: '100%', maxWidth: '450px', padding: '3rem 2.5rem',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-primary mb-2">Đăng Nhập</h2>
          <p className="text-muted">Chào mừng trở lại Thạch Cao Pro</p>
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

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div>
            <label className="text-sm font-semibold mb-1 block">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="email" className="input" required
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-semibold">Mật khẩu</label>
              <a href="#" style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Quên mật khẩu?</a>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                type="password" className="input" required
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary mt-4" disabled={loading} style={{ padding: '1rem', fontSize: '1.1rem' }}>
            {loading ? 'Đang xác thực...' : (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <LogIn size={20} /> Đăng Nhập
              </span>
            )}
          </button>
        </form>

        <div className="text-center mt-8 text-sm text-muted" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
          Chưa có tài khoản? <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Đăng ký ngay</Link>
        </div>
      </div>
    </div>
  );
}
