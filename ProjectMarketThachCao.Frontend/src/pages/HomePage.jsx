import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Star, Award, ShieldCheck, Wrench, Home, Maximize, CheckCircle, Wallet, ThumbsUp } from 'lucide-react';
import api from '../services/api';

export default function HomePage() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const q = searchParams.get('q');
    if (q) {
      setSearchTerm(q);
      setTimeout(() => {
        const el = document.getElementById('contractor-list');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [location.search]);

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const response = await api.get('/public/home/contractors');
        setContractors(response.data.items || []);
      } catch (error) {
        console.error("Lỗi lấy danh sách:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContractors();
  }, []);

  const filteredContractors = contractors.filter(c => 
    (c.fullName && c.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.companyName && c.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh' }}>
      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(135deg, var(--color-primary) 0%, #1e1b4b 100%)',
        color: 'white',
        padding: '6rem 1rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glass decoration */}
        <div style={{
          position: 'absolute', top: '-20%', right: '-10%',
          width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute', bottom: '-20%', left: '-10%',
          width: '400px', height: '400px',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)',
          borderRadius: '50%'
        }}></div>

        <div className="container flex flex-col items-center text-center animate-fade-in" style={{ position: 'relative', zIndex: 10 }}>
          <h1 style={{ fontSize: '3.5rem', lineHeight: 1.2, fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
            Tìm Kiếm Thợ Thạch Cao <br/>
            <span style={{ color: '#fbbf24' }}>Uy Tín & Chất Lượng</span>
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.9, maxWidth: '650px', marginBottom: '3rem', fontWeight: 300 }}>
            Nền tảng kết nối trực tiếp hàng ngàn nhà thầu thạch cao chuyên nghiệp với khách hàng toàn quốc. An toàn, Minh bạch, Nhanh chóng.
          </p>
          
          <div className="glass" style={{ 
            display: 'flex', 
            width: '100%', 
            maxWidth: '700px', 
            padding: '0.5rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 1rem' }}>
              <Search size={22} style={{ color: 'rgba(255,255,255,0.6)', marginRight: '0.75rem' }} />
              <input 
                type="text" 
                placeholder="Tìm tên thợ, công ty hoặc khu vực..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    const el = document.getElementById('contractor-list');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                style={{ 
                  border: 'none', background: 'transparent', outline: 'none', 
                  width: '100%', fontSize: '1.1rem', color: 'white'
                }} 
              />
            </div>
            <button 
              className="btn btn-primary" 
              onClick={() => {
                const el = document.getElementById('contractor-list');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{ borderRadius: 'var(--radius-full)', padding: '0.875rem 2.5rem', fontSize: '1.05rem', fontWeight: 600 }}
            >
              Tìm Kiếm
            </button>
          </div>
        </div>
      </section>

      {/* Categories / Services Section */}
      <section className="container" style={{ marginTop: '-3rem', position: 'relative', zIndex: 20, paddingBottom: '4rem' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1.5rem' 
        }}>
          {[
            { icon: <Home size={32} color="var(--color-primary)" />, title: 'Trần Thạch Cao Chìm', desc: 'Thiết kế sang trọng, giấu khung xương, phù hợp phòng khách, phòng ngủ.' },
            { icon: <Maximize size={32} color="var(--color-primary)" />, title: 'Trần Thạch Cao Nổi', desc: 'Dễ dàng thi công, sửa chữa. Thích hợp cho văn phòng, nhà xưởng.' },
            { icon: <Wrench size={32} color="var(--color-primary)" />, title: 'Vách Ngăn Thạch Cao', desc: 'Chia không gian linh hoạt, cách âm, cách nhiệt, chống cháy hiệu quả.' }
          ].map((cat, i) => (
            <div key={i} className="card" style={{ 
              backgroundColor: 'var(--color-surface)', 
              textAlign: 'center', 
              padding: '2rem 1.5rem',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              cursor: 'pointer', transition: 'transform 0.3s, box-shadow 0.3s'
            }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
            >
              <div style={{ 
                width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'var(--color-background)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem'
              }}>
                {cat.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text-main)' }}>{cat.title}</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{ backgroundColor: 'white', padding: '5rem 0' }}>
        <div className="container text-center">
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--color-text-main)' }}>Quy Trình Làm Việc Đơn Giản</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem', marginBottom: '4rem', maxWidth: '600px', margin: '0 auto 4rem auto' }}>
            Kết nối, thỏa thuận và thanh toán an toàn 100% qua hệ thống Escrow của chúng tôi.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', position: 'relative' }}>
            {[
              { icon: <Search size={40} />, title: '1. Tìm Kiếm & Chọn Thợ', desc: 'Lựa chọn nhà thầu phù hợp dựa trên hồ sơ, đánh giá và báo giá.' },
              { icon: <Wallet size={40} />, title: '2. Thỏa Thuận & Ký Quỹ', desc: 'Thống nhất công việc và nạp tiền vào ví trung gian (Escrow) cực kỳ an toàn.' },
              { icon: <CheckCircle size={40} />, title: '3. Nghiệm Thu & Thanh Toán', desc: 'Tiền chỉ được chuyển cho thợ khi bạn hài lòng với chất lượng công trình.' }
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: '90px', height: '90px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--color-primary-light) 0%, var(--color-primary) 100%)',
                  color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.5rem', boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)'
                }}>
                  {step.icon}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>{step.title}</h3>
                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contractors Ranking */}
      <section id="contractor-list" className="container py-12">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Thợ Thạch Cao Nổi Bật</h2>
            <p style={{ color: 'var(--color-text-muted)' }}>Các nhà thầu xuất sắc được nhiều khách hàng tin tưởng.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center my-12 text-muted text-lg">Đang tải danh sách nhà thầu...</div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', 
            gap: '2rem' 
          }}>
            {filteredContractors.length > 0 ? filteredContractors.map((c) => (
              <div key={c.contractorId} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                
                {/* Top Border Highlight for VIP */}
                {c.maxPriorityScore > 0 && (
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #fbbf24, #f59e0b)' }}></div>
                )}

                {/* VIP Badge */}
                {c.maxPriorityScore > 0 && (
                  <div style={{
                    position: 'absolute', top: '12px', right: '12px',
                    background: 'linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)',
                    color: 'white', fontSize: '0.75rem', fontWeight: 700,
                    padding: '4px 12px', borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(245, 158, 11, 0.4)',
                    display: 'flex', alignItems: 'center', gap: '4px'
                  }}>
                    <Award size={14} /> TÀI TRỢ
                  </div>
                )}

                <div className="flex items-center gap-4 mb-5 mt-2">
                  <div style={{
                    width: '70px', height: '70px', borderRadius: '50%',
                    backgroundColor: c.maxPriorityScore > 0 ? '#fef3c7' : 'var(--color-background)',
                    border: c.maxPriorityScore > 0 ? '2px solid #fbbf24' : 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.75rem', fontWeight: 'bold', color: c.maxPriorityScore > 0 ? '#b45309' : 'var(--color-primary)'
                  }}>
                    {c.fullName?.charAt(0) || 'T'}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-2" style={{ color: 'var(--color-text-main)' }}>
                      {c.fullName}
                      {c.verified && <ShieldCheck size={18} color="var(--color-success)" />}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted mt-1">
                      <Star size={16} fill="#fbbf24" color="#fbbf24" /> 
                      <span className="font-bold text-main" style={{ color: 'var(--color-text-main)' }}>{c.rating ? c.rating.toFixed(1) : '4.5'}</span>
                      <span style={{ margin: '0 4px' }}>•</span>
                      <span>{c.totalProjects} dự án hoàn thành</span>
                    </div>
                  </div>
                </div>

                <div className="mb-6 text-sm text-muted" style={{ padding: '0.75rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)' }}>
                  <p className="flex items-center gap-2">
                    <span style={{ fontWeight: 600 }}>Cơ sở:</span> 
                    {c.companyName || 'Cá nhân độc lập'}
                  </p>
                </div>

                <Link to={`/contractors/${c.contractorId}`} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>
                  Xem Chi Tiết & Liên Hệ
                </Link>
              </div>
            )) : (
              <div className="text-center text-muted" style={{ gridColumn: '1 / -1', padding: '4rem 0' }}>
                {searchTerm ? `Không tìm thấy nhà thầu nào phù hợp với từ khóa "${searchTerm}".` : "Hiện tại hệ thống chưa có nhà thầu nào được xác thực."}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section style={{ backgroundColor: '#1e1b4b', color: 'white', padding: '5rem 0', marginTop: '3rem' }}>
        <div className="container text-center">
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '3rem' }}>Khách Hàng Nói Gì Về Chúng Tôi</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {[
              { name: 'Anh Hùng', role: 'Chủ nhà (Hà Nội)', text: 'Nhờ nền tảng này tôi đã tìm được đội thợ đóng trần nổi rất chuyên nghiệp. Tính năng thanh toán giữ tiền rất an tâm!' },
              { name: 'Chị Mai', role: 'Quản lý cửa hàng (Đà Nẵng)', text: 'Báo giá minh bạch, thợ thi công đúng tiến độ. Giao diện trang web rất dễ sử dụng và hiện đại.' },
              { name: 'Chú Tuấn', role: 'Nhà thầu phụ (TP.HCM)', text: 'Hệ thống VIP giúp tôi tiếp cận được nhiều khách hàng lớn. Rất đáng đồng tiền bát gạo!' }
            ].map((t, i) => (
              <div key={i} style={{ 
                backgroundColor: 'rgba(255,255,255,0.05)', 
                padding: '2rem', borderRadius: 'var(--radius-lg)', 
                border: '1px solid rgba(255,255,255,0.1)',
                textAlign: 'left'
              }}>
                <div style={{ display: 'flex', gap: '4px', color: '#fbbf24', marginBottom: '1rem' }}>
                  {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="#fbbf24" />)}
                </div>
                <p style={{ fontStyle: 'italic', opacity: 0.9, lineHeight: 1.6, marginBottom: '1.5rem', fontSize: '1.05rem' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {t.name.charAt(4) || t.name.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{t.name}</h4>
                    <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#0f172a', color: 'rgba(255,255,255,0.7)', padding: '3rem 0 1.5rem 0', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '3rem', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div style={{ flex: '1 1 300px' }}>
            <h3 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Thạch Cao <span style={{ color: 'var(--color-primary)' }}>Pro</span></h3>
            <p style={{ lineHeight: 1.6 }}>Nền tảng kết nối thầu thợ thạch cao lớn nhất Việt Nam. Giao dịch an toàn, minh bạch và chuyên nghiệp.</p>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem' }}>Dịch Vụ</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Đóng trần chìm</a></li>
              <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Đóng trần nổi</a></li>
              <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Vách ngăn thạch cao</a></li>
              <li><a href="#" style={{ color: 'inherit', textDecoration: 'none' }}>Phào chỉ nghệ thuật</a></li>
            </ul>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem' }}>Liên Hệ</h4>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Email: contact@thachcaopro.vn</li>
              <li>Hotline: 1900 1234</li>
              <li>Địa chỉ: Tòa nhà Bitexco, Q.1, TP.HCM</li>
            </ul>
          </div>
        </div>
        <div className="container text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', fontSize: '0.9rem' }}>
          © 2026 Thạch Cao Pro. Tất cả các quyền được bảo lưu.
        </div>
      </footer>
    </div>
  );
}
