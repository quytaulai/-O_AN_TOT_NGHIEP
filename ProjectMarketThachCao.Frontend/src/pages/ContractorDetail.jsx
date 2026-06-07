import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShieldCheck, MapPin, Phone, Mail, Clock, Briefcase, ChevronLeft, Calendar, X } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

export default function ContractorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contractor, setContractor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ title: '', description: '', budget: '', area: '', provinceCode: '', streetAddress: '' });

  const getUserIdFromToken = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.nameid || payload.sub;
    } catch (e) { return null; }
  };

  const handleMessage = async () => {
    const userId = getUserIdFromToken();
    if (!userId) {
      toast.error('Vui lòng đăng nhập để nhắn tin!');
      return navigate('/login');
    }
    try {
      // Assuming current user is Customer. If they are Contractor, ChatController allows it if they are one of the IDs.
      const res = await api.post('/chat/rooms', {
        customerUserId: userId,
        contractorUserId: contractor.userId
      });
      navigate(`/chat?roomId=${res.data.roomId}`);
    } catch (error) {
      toast.error('Không thể tạo cuộc trò chuyện: ' + (error.response?.data || error.message));
    }
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    const userId = getUserIdFromToken();
    if (!userId) {
      toast.error('Vui lòng đăng nhập để yêu cầu báo giá!');
      return navigate('/login');
    }
    try {
      await api.post('/marketplace/requests', {
        ...quoteForm,
        targetContractorId: contractor.contractorId
      });
      toast.success('Đã gửi yêu cầu báo giá thành công!');
      setShowQuoteModal(false);
      setQuoteForm({ title: '', description: '', budget: '', area: '', provinceCode: '', streetAddress: '' });
    } catch (error) {
      toast.error('Lỗi khi gửi yêu cầu báo giá: ' + (error.response?.data || error.message));
    }
  };

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/public/contractors/${id}`);
        setContractor(res.data);
      } catch (error) {
        console.error("Lỗi lấy chi tiết thợ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return <div className="container py-12 text-center text-muted">Đang tải thông tin thợ...</div>;
  }

  if (!contractor) {
    return <div className="container py-12 text-center text-danger">Không tìm thấy thông tin thợ!</div>;
  }

  return (
    <div style={{ backgroundColor: 'var(--color-background)', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Header Profile */}
      <div style={{ backgroundColor: '#1e1b4b', color: 'white', paddingTop: '4rem', paddingBottom: '6rem' }}>
        <div className="container">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 mb-6"
            style={{ color: 'rgba(255,255,255,0.7)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <ChevronLeft size={20} /> Quay lại
          </button>
          
          <div className="flex items-start gap-6 flex-wrap">
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%',
              backgroundColor: 'white', border: '4px solid rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-primary)'
            }}>
              {contractor.fullName?.charAt(0)}
            </div>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {contractor.companyName || contractor.fullName}
                {contractor.verified && <ShieldCheck size={28} color="var(--color-success)" />}
              </h1>
              <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '1rem' }}>
                Đại diện: {contractor.fullName}
              </p>
              
              <div className="flex items-center gap-4 flex-wrap" style={{ fontSize: '0.95rem', opacity: 0.8 }}>
                <span className="flex items-center gap-1"><MapPin size={16} /> {contractor.address || 'Đang cập nhật'}</span>
                <span className="flex items-center gap-1"><Briefcase size={16} /> {contractor.experienceYears} năm kinh nghiệm</span>
              </div>
            </div>
            
            <div style={{
              backgroundColor: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: 'var(--radius-lg)',
              backdropFilter: 'blur(10px)', minWidth: '250px', textAlign: 'center'
            }}>
              <div className="flex items-center justify-center gap-2 mb-2" style={{ color: '#fbbf24', fontSize: '1.5rem', fontWeight: 700 }}>
                {contractor.rating.toFixed(1)} <Star size={24} fill="#fbbf24" />
              </div>
              <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>{contractor.totalReviews} đánh giá</p>
              <div style={{ margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.2)' }}></div>
              <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{contractor.totalProjects} dự án hoàn thành</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container" style={{ marginTop: '-3rem', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          
          {/* Left Column */}
          <div className="flex flex-col gap-6">
            <div className="card">
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Giới thiệu chung</h3>
              <p style={{ color: 'var(--color-text-main)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {contractor.description || 'Chưa có thông tin giới thiệu.'}
              </p>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Dịch vụ cung cấp</h3>
              <div className="flex flex-wrap gap-2">
                {contractor.services && contractor.services.length > 0 ? (
                  contractor.services.map((s, i) => (
                    <span key={i} style={{ 
                      padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary-light)', 
                      color: 'var(--color-primary)', borderRadius: 'var(--radius-full)', fontWeight: 500 
                    }}>
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-muted">Chưa cập nhật dịch vụ.</span>
                )}
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Đánh giá từ khách hàng ({contractor.totalReviews})</h3>
              {contractor.reviews && contractor.reviews.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {contractor.reviews.map((r, i) => (
                    <div key={i} style={{ paddingBottom: '1rem', borderBottom: i < contractor.reviews.length -1 ? '1px solid var(--color-border)' : 'none' }}>
                      <div className="flex justify-between mb-2">
                        <strong style={{ color: 'var(--color-text-main)' }}>{r.customerName}</strong>
                        <div className="flex text-sm" style={{ color: '#fbbf24' }}>
                          {[...Array(5)].map((_, j) => <Star key={j} size={14} fill={j < r.rating ? '#fbbf24' : 'transparent'} />)}
                        </div>
                      </div>
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>{r.comment}</p>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem', display: 'block' }}>
                        {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted py-4">Chưa có đánh giá nào.</div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
            <div className="card" style={{ position: 'sticky', top: '2rem' }}>
              <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Liên hệ nhanh</h3>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li className="flex items-center gap-3">
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Phone size={18} color="var(--color-primary)" />
                  </div>
                  <span style={{ fontWeight: 600 }}>{contractor.phone || 'Đang cập nhật'}</span>
                </li>
                <li className="flex items-center gap-3">
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={18} color="var(--color-primary)" />
                  </div>
                  <span>{contractor.email || 'Đang cập nhật'}</span>
                </li>
              </ul>

              <button className="btn btn-primary" onClick={() => setShowQuoteModal(true)} style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', marginBottom: '0.75rem' }}>
                Yêu Cầu Báo Giá
              </button>
              <button className="btn btn-outline" onClick={handleMessage} style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
                Gửi Tin Nhắn
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Quote Modal */}
      {showQuoteModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="animate-fade-in" style={{ width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            
            {/* Modal Header */}
            <div style={{ background: 'linear-gradient(135deg, var(--color-primary), #4338ca)', padding: '1.5rem 2rem', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
              <div className="flex items-center gap-4">
                <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.75rem', borderRadius: '50%', backdropFilter: 'blur(4px)' }}>
                  <Briefcase size={26} color="white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ margin: 0, letterSpacing: '0.5px' }}>Gửi Yêu Cầu Báo Giá</h2>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>Đến thầu: <strong>{contractor.companyName || contractor.fullName}</strong></p>
                </div>
              </div>
              <button onClick={() => setShowQuoteModal(false)} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} className="hover:bg-white hover:text-primary">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleQuoteSubmit} className="flex flex-col gap-5" style={{ padding: '2rem' }}>
              <div>
                <label className="block mb-1.5 font-semibold" style={{ color: 'var(--color-text-main)', fontSize: '0.95rem' }}>Tiêu đề dự án <span className="text-danger">*</span></label>
                <input type="text" className="input-field" required value={quoteForm.title} onChange={e => setQuoteForm({...quoteForm, title: e.target.value})} placeholder="VD: Làm trần thạch cao phòng khách 30m2" style={{ padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '1rem', width: '100%' }} />
              </div>
              
              <div>
                <label className="block mb-1.5 font-semibold" style={{ color: 'var(--color-text-main)', fontSize: '0.95rem' }}>Mô tả chi tiết yêu cầu <span className="text-danger">*</span></label>
                <textarea className="input-field" rows="4" required value={quoteForm.description} onChange={e => setQuoteForm({...quoteForm, description: e.target.value})} placeholder="Hãy mô tả chi tiết: Kích thước, vật liệu mong muốn, thời gian dự kiến thi công..." style={{ padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '1rem', resize: 'vertical', width: '100%' }} />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <div>
                  <label className="block mb-1.5 font-semibold" style={{ color: 'var(--color-text-main)', fontSize: '0.95rem' }}>Ngân sách dự kiến (VNĐ)</label>
                  <input type="number" className="input-field" value={quoteForm.budget} onChange={e => setQuoteForm({...quoteForm, budget: e.target.value})} placeholder="VD: 5000000" style={{ padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '1rem', width: '100%' }} />
                </div>
                <div>
                  <label className="block mb-1.5 font-semibold" style={{ color: 'var(--color-text-main)', fontSize: '0.95rem' }}>Diện tích thi công (m2)</label>
                  <input type="number" className="input-field" value={quoteForm.area} onChange={e => setQuoteForm({...quoteForm, area: e.target.value})} placeholder="VD: 30" style={{ padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '1rem', width: '100%' }} />
                </div>
              </div>
              
              <div>
                <label className="block mb-1.5 font-semibold" style={{ color: 'var(--color-text-main)', fontSize: '0.95rem' }}>Địa chỉ thi công</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '1rem', color: '#94a3b8' }}>
                    <MapPin size={18} />
                  </div>
                  <input type="text" className="input-field" value={quoteForm.streetAddress} onChange={e => setQuoteForm({...quoteForm, streetAddress: e.target.value})} placeholder="Số nhà, tên đường, phường/xã..." style={{ padding: '0.85rem 1rem 0.85rem 2.5rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontSize: '1rem', width: '100%' }} />
                </div>
              </div>
              
              <div style={{ margin: '0.5rem 0', borderTop: '1px solid #e2e8f0' }}></div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowQuoteModal(false)} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 600 }}>Hủy bỏ</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 600, boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.39)' }}>Gửi Yêu Cầu Ngay</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
