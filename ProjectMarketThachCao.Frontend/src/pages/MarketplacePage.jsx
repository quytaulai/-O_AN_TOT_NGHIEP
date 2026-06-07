import React, { useState, useEffect } from 'react';
import { getPublicRequests, buyLead } from '../services/marketplaceApi';
import { getProvinces, getDistricts } from '../services/locationApi';
import { Search, MapPin, DollarSign, Maximize, Clock, Filter, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MarketplacePage() {
  const [requests, setRequests] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState({}); // cached by provinceCode
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('');
  
  // Modal state
  const [selectedLead, setSelectedLead] = useState(null);
  const [isBuying, setIsBuying] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchProvinces();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, provinceFilter]);

  const fetchProvinces = async () => {
    try {
      const data = await getProvinces();
      setProvinces(data);
    } catch (err) {
      console.error('Failed to fetch provinces', err);
    }
  };

  const fetchDistricts = async (provinceCode) => {
    if (!provinceCode || districts[provinceCode]) return;
    try {
      const data = await getDistricts(provinceCode);
      setDistricts(prev => ({ ...prev, [provinceCode]: data }));
    } catch (err) {
      console.error('Failed to fetch districts', err);
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await getPublicRequests({
        status: statusFilter !== '' ? parseInt(statusFilter) : undefined,
        provinceCode: provinceFilter || undefined,
        pageIndex: 1,
        pageSize: 50
      });
      setRequests(data.items);
      
      // Prefetch districts for these requests to display nice names
      const uniqueProvinces = [...new Set(data.items.map(r => r.provinceCode).filter(Boolean))];
      uniqueProvinces.forEach(code => fetchDistricts(code));
    } catch (err) {
      console.error('Failed to fetch requests', err);
    } finally {
      setLoading(false);
    }
  };

  const getLocationName = (req) => {
    const provName = provinces.find(p => p.provinceCode === req.provinceCode)?.provinceName || req.provinceCode;
    const distName = districts[req.provinceCode]?.find(d => d.districtCode === req.districtCode)?.districtName || req.districtCode;
    if (distName && provName) return `${distName}, ${provName}`;
    if (provName) return provName;
    return 'Chưa rõ địa điểm';
  };

  const formatCurrency = (val) => {
    if (!val) return 'Thỏa thuận';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return `${diff} giây trước`;
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
  };

  const handleBuyLead = async () => {
    if (!selectedLead) return;
    setIsBuying(true);
    try {
      await buyLead(selectedLead.requestId);
      setToastMessage({ type: 'success', text: 'Mua Lead thành công! Dự án đã được chuyển vào Việc của tôi.' });
      setSelectedLead(null);
      fetchRequests(); // Refresh list
    } catch (err) {
      const errorMsg = err.response?.data || err.message;
      setToastMessage({ type: 'error', text: typeof errorMsg === 'string' ? errorMsg : 'Có lỗi xảy ra, vui lòng thử lại.' });
      setSelectedLead(null);
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="animate-fade-in" style={{
          position: 'fixed', top: '90px', right: '1rem', zIndex: 100,
          background: toastMessage.type === 'success' ? '#10b981' : '#ef4444',
          color: 'white', padding: '1rem 1.5rem', borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem'
        }}>
          {toastMessage.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} style={{ background: 'none', border: 'none', color: 'white', marginLeft: '1rem', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Buy Lead Confirmation Modal */}
      {selectedLead && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
              <AlertCircle /> Xác nhận nhận việc
            </h3>
            <p style={{ marginBottom: '1rem', color: 'var(--color-text-main)' }}>
              Bạn đang yêu cầu nhận dự án: <strong>{selectedLead.title}</strong>
            </p>
            <div style={{ background: 'var(--color-background)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
              <p style={{ margin: 0, display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Phí Mua Lead:</span>
                <strong style={{ color: 'var(--color-danger)' }}>- 50.000 VNĐ</strong>
              </p>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                * Sau khi mua thành công, bạn sẽ nhận được thông tin liên hệ chi tiết (Số nhà, SĐT) của Khách hàng.
              </p>
            </div>
            <div className="flex justify-between gap-4">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedLead(null)} disabled={isBuying}>Hủy bỏ</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleBuyLead} disabled={isBuying}>
                {isBuying ? 'Đang xử lý...' : 'Đồng ý Mua'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Filter */}
      <div style={{ width: '100%', maxWidth: '300px', flex: '1 1 300px' }}>
        <div className="card" style={{ position: 'sticky', top: '100px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={20} /> Bộ lọc tìm việc
          </h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Khu vực (Tỉnh/Thành)</label>
            <select 
              className="input" 
              value={provinceFilter} 
              onChange={(e) => setProvinceFilter(e.target.value)}
            >
              <option value="">Tất cả khu vực</option>
              {provinces.map(p => (
                <option key={p.provinceCode} value={p.provinceCode}>{p.provinceName}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Trạng thái dự án</label>
            <select 
              className="input" 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="1">Đang tìm thợ (Mở)</option>
              <option value="2">Đã có thợ</option>
              <option value="3">Đang thi công</option>
              <option value="4">Hoàn thành</option>
            </select>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => fetchRequests()}>
            Áp dụng
          </button>
        </div>
      </div>

      {/* Main Feed */}
      <div style={{ flex: '1 1 600px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Việc mới cập nhật</h1>
          <span className="text-muted">{requests.length} công việc</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '4px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : requests.length === 0 ? (
          <div className="card text-center" style={{ padding: '4rem 2rem' }}>
            <Search size={48} color="var(--color-border)" style={{ margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)' }}>Chưa có dự án nào phù hợp với bộ lọc</h3>
            <p className="text-muted mt-4">Vui lòng thử thay đổi tiêu chí tìm kiếm hoặc quay lại sau.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {requests.map((req) => (
              <div key={req.requestId} className="card animate-fade-in" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.25rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                      {req.title}
                    </h3>
                    <p style={{ color: 'var(--color-text-main)', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {req.description}
                    </p>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-muted)' }}>
                        <MapPin size={16} /> <span>{getLocationName(req)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-success)', fontWeight: 600 }}>
                        <DollarSign size={16} /> <span>{formatCurrency(req.budget)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-muted)' }}>
                        <Maximize size={16} /> <span>{req.area ? `${req.area} m²` : 'Chưa rõ'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-text-muted)' }}>
                        <Clock size={16} /> <span>Đăng {timeAgo(req.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600,
                      backgroundColor: req.status === 1 ? 'var(--color-primary-light)' : 'var(--color-background)',
                      color: req.status === 1 ? 'var(--color-primary)' : 'var(--color-text-muted)'
                    }}>
                      {req.status === 1 ? 'Đang mở' : 'Đã có thợ'}
                    </span>
                    
                    {req.isBought ? (
                      <button 
                        className="btn btn-outline" 
                        style={{ marginTop: '0.5rem', color: 'var(--color-success)', borderColor: 'var(--color-success)', cursor: 'default' }}
                        disabled
                      >
                        <CheckCircle2 size={16} style={{ display: 'inline', marginRight: '4px' }} /> Đã Nhận Việc
                      </button>
                    ) : (
                      req.status === 1 && (
                        <button 
                          className="btn btn-primary" 
                          style={{ marginTop: '0.5rem' }}
                          onClick={() => setSelectedLead(req)}
                        >
                          Nhận Việc Ngay
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
