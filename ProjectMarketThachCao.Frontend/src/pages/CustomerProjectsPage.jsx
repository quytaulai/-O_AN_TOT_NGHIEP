import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, Clock, CheckCircle, FileText, XCircle, PlusCircle, User, MessageCircle, Home, MapPin, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CustomerProjectsPage = () => {
  const [requests, setRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quotesModal, setQuotesModal] = useState({ isOpen: false, requestId: null, quotes: [], loading: false });
  const [signContractModal, setSignContractModal] = useState({ isOpen: false, contract: null, project: null });
  const [submitting, setSubmitting] = useState(false);
  const [projFilterStatus, setProjFilterStatus] = useState('');
  const [projSearchQuery, setProjSearchQuery] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    area: '',
    budget: '',
    provinceCode: '',
    streetAddress: '',
    constructionTypeId: ''
  });

  const [provinces, setProvinces] = useState([]);
  const [constructionTypes, setConstructionTypes] = useState([]);

  useEffect(() => {
    fetchMyRequests();
    api.get('/location/provinces')
      .then(res => setProvinces(res.data))
      .catch(err => console.error('Error fetching provinces:', err));
      
    api.get('/public/construction-types')
      .then(res => setConstructionTypes(res.data))
      .catch(err => console.error('Error fetching construction types:', err));
  }, []);

  const fetchMyRequests = async () => {
    try {
      setLoading(true);
      const [reqRes, projRes] = await Promise.all([
        api.get('/marketplace/my-requests'),
        api.get('/projects')
      ]);
      setRequests(reqRes.data.items || []);
      setProjects(projRes.data.items || projRes.data.Items || []);
    } catch (error) {
      toast.error('Lỗi tải dữ liệu');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Vui lòng nhập đủ Tiêu đề và Mô tả');
      return;
    }
    
    try {
      setSubmitting(true);
      await api.post('/marketplace/requests', {
        ...formData,
        area: formData.area ? parseFloat(formData.area) : null,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        constructionTypeId: formData.constructionTypeId || null
      });
      toast.success('Đăng việc thành công! Các thợ thạch cao sẽ sớm liên hệ với bạn.');
      setIsModalOpen(false);
      setFormData({ title: '', description: '', area: '', budget: '', provinceCode: '', streetAddress: '', constructionTypeId: '' });
      fetchMyRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi đăng việc');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewQuotes = async (requestId) => {
    setQuotesModal({ isOpen: true, requestId, quotes: [], loading: true });
    try {
      const res = await api.get(`/marketplace/quotes/${requestId}`);
      setQuotesModal(prev => ({ ...prev, quotes: res.data, loading: false }));
    } catch (error) {
      toast.error('Lỗi tải danh sách báo giá');
      setQuotesModal(prev => ({ ...prev, loading: false }));
    }
  };

  const handleApproveQuote = async (quoteId) => {
    if (!window.confirm('Bạn có chắc chắn muốn CHỌN báo giá này?')) return;
    
    try {
      setSubmitting(true);
      // 1. Duyệt báo giá
      await api.post(`/marketplace/quotes/${quoteId}/status`, { status: 2 });
      toast.success('Đã chấp nhận báo giá! Chờ thợ soạn hợp đồng.');
      setQuotesModal({ isOpen: false, requestId: null, quotes: [], loading: false });
      fetchMyRequests(); // Refresh list to show 'Assigned'
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data || 'Lỗi khi duyệt báo giá');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewContractToSign = async (project) => {
    try {
      const res = await api.get(`/projects/contracts/${project.contractId}/preview`);
      setSignContractModal({ isOpen: true, contract: res.data, project });
    } catch (error) {
      toast.error('Lỗi tải hợp đồng.');
    }
  };

  const handleSignContract = async () => {
    try {
      await api.put(`/projects/contracts/${signContractModal.contract.contractId}/sign`);
      toast.success('Ký hợp đồng thành công! Dự án bắt đầu thi công.');
      setSignContractModal({ isOpen: false, contract: null, project: null });
      fetchMyRequests();
    } catch (error) {
      toast.error('Lỗi ký hợp đồng.');
    }
  };

  const handleChatWithContractor = async (contractorId, customerId, quoteId) => {
    try {
      await api.post('/chat/rooms', {
        requestId: null,
        projectId: null,
        customerUserId: customerId,
        contractorUserId: contractorId
      });
      navigate('/chat');
    } catch (error) {
      toast.error('Lỗi khi tạo phòng chat.');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 1) return <span className="badge badge-warning"><Clock size={14}/> Đang tìm thợ</span>;
    if (status === 2) return <span className="badge badge-primary"><CheckCircle2 size={14}/> Đã có thợ nhận</span>;
    if (status === 3) return <span className="badge badge-success"><CheckCircle2 size={14}/> Hoàn thành</span>;
    return <span className="badge badge-secondary">Đã đóng</span>;
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <FileText size={28} color="var(--color-primary)" /> Quản Lý Dự Án
          </h1>
          <div style={{ display: 'inline-flex', gap: '0.5rem', backgroundColor: '#f1f5f9', padding: '0.25rem', borderRadius: '0.5rem' }}>
            <button 
              onClick={() => setActiveTab('requests')}
              style={{ padding: '0.5rem 1.5rem', borderRadius: '0.375rem', fontWeight: 500, transition: 'all 0.2s', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'requests' ? 'white' : 'transparent', color: activeTab === 'requests' ? 'var(--color-primary)' : 'var(--color-text-muted)', boxShadow: activeTab === 'requests' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              Yêu Cầu Tìm Thợ
            </button>
            <button 
              onClick={() => setActiveTab('projects')}
              style={{ padding: '0.5rem 1.5rem', borderRadius: '0.375rem', fontWeight: 500, transition: 'all 0.2s', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'projects' ? 'white' : 'transparent', color: activeTab === 'projects' ? 'var(--color-primary)' : 'var(--color-text-muted)', boxShadow: activeTab === 'projects' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              Dự Án Đang Thi Công
            </button>
          </div>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <PlusCircle size={20} /> Đăng Việc Mới
        </button>
      </div>

      {activeTab === 'requests' && (

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        {loading ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', gridColumn: '1 / -1' }}>Đang tải dữ liệu...</div>
        ) : requests.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)', gridColumn: '1 / -1' }}>
            Bạn chưa đăng dự án / tìm thợ nào.
            <br/><br/>
            <button className="btn btn-outline" onClick={() => setIsModalOpen(true)}>Đăng dự án đầu tiên</button>
          </div>
        ) : (
          requests.map(req => (
            <div key={req.requestId} className="card hover:shadow-lg transition-shadow" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>{req.title}</h3>
                  {getStatusBadge(req.status)}
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem', whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {req.description}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14}/> {req.streetAddress || 'Chưa cập nhật địa chỉ'}
                  </span>
                  {req.area && <span><strong>Diện tích:</strong> {req.area} m²</span>}
                  {req.budget && <span><strong>Ngân sách:</strong> {req.budget.toLocaleString()} VNĐ</span>}
                  <span><strong>Ngày đăng:</strong> {new Date(req.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                {req.status === 1 ? (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }}
                    onClick={() => handleViewQuotes(req.requestId)}
                  >
                    Xem Báo Giá
                  </button>
                ) : (
                  <div style={{ width: '100%', textAlign: 'center', padding: '0.75rem', fontSize: '0.95rem', color: 'var(--color-success)', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: '8px', fontWeight: 500 }}>
                    Đã chuyển thành Hợp đồng
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      )}

      {activeTab === 'projects' && (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text" 
            placeholder="Tìm mã dự án..." 
            className="input" 
            style={{ width: '250px' }}
            value={projSearchQuery}
            onChange={(e) => setProjSearchQuery(e.target.value)}
          />
          <select 
            className="input" 
            value={projFilterStatus}
            onChange={(e) => setProjFilterStatus(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="0">Chờ ký hợp đồng</option>
            <option value="1">Lên kế hoạch</option>
            <option value="2">Đang thi công</option>
            <option value="3">Chờ nghiệm thu</option>
            <option value="4">Hoàn thành</option>
            <option value="5">Đã Hủy</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        {loading ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', gridColumn: '1 / -1' }}>Đang tải dữ liệu...</div>
        ) : projects.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)', gridColumn: '1 / -1' }}>
            Chưa có dự án nào đang thi công.
          </div>
        ) : (
          projects.filter(p => 
            (projFilterStatus === '' || p.status.toString() === projFilterStatus) &&
            (projSearchQuery === '' || 
              (p.contractNo && p.contractNo.toLowerCase().includes(projSearchQuery.toLowerCase())) ||
              (p.projectTitle && p.projectTitle.toLowerCase().includes(projSearchQuery.toLowerCase()))
            )
          ).map(proj => (
            <div key={proj.projectId} className="card hover:shadow-lg transition-shadow" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: 600 }}>{proj.projectTitle || 'Dự án thi công'}</h3>
                {proj.contractNo && <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 500, marginBottom: '1rem', padding: '0.25rem 0.5rem', backgroundColor: 'var(--color-primary-light)', display: 'inline-block', borderRadius: '4px' }}>Mã HĐ: {proj.contractNo}</div>}
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Trạng thái:</span>
                    <span>{proj.status === 0 ? <span style={{ color: 'var(--color-warning)', fontWeight: 500 }}>Chờ ký hợp đồng</span> : <span style={{ color: 'var(--color-success)', fontWeight: 500 }}>Đang hoạt động</span>}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Bắt đầu:</span>
                    <span style={{ fontWeight: 500, color: 'var(--color-text-main)' }}>{proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'Chưa định'}</span>
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span>Tiến độ:</span>
                      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{proj.progressPercent}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${proj.progressPercent}%`, height: '100%', backgroundColor: 'var(--color-primary)', borderRadius: '3px' }}></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: proj.status === 0 ? '1fr' : '1fr 1fr', gap: '0.75rem', marginTop: 'auto', paddingTop: '1.25rem' }}>
                {proj.status === 0 ? (
                  <button className="btn btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }} onClick={() => handleViewContractToSign(proj)}>
                    <FileText size={18} /> Xem & Ký Hợp Đồng
                  </button>
                ) : (
                  <>
                    <button className="btn btn-outline" style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem', padding: '0.5rem' }} onClick={() => handleViewContractToSign(proj)}>
                      <FileText size={16} /> Hợp Đồng
                    </button>
                    <a href={`/projects/${proj.projectId}`} className="btn btn-primary" style={{ textDecoration: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0.5rem' }}>
                      Tiến độ
                    </a>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      </div>
      )}

      {/* Modal Đăng Việc */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Đăng Tìm Thợ Thạch Cao</h2>
            
            <form onSubmit={handlePostJob} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tiêu đề công việc <span style={{ color: 'red' }}>*</span></label>
                <input 
                  type="text" className="input-field" required
                  placeholder="VD: Làm trần thạch cao phòng khách 40m2"
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Mô tả chi tiết <span style={{ color: 'red' }}>*</span></label>
                <textarea 
                  className="input-field" rows="4" required
                  placeholder="Yêu cầu cụ thể, loại trần, thời gian mong muốn thi công..."
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Diện tích (m²)</label>
                  <input 
                    type="number" className="input-field" 
                    placeholder="VD: 50"
                    value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Ngân sách dự kiến (VNĐ)</label>
                  <input 
                    type="number" className="input-field" 
                    placeholder="VD: 10000000"
                    value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Loại công trình</label>
                  <select 
                    className="input-field"
                    value={formData.constructionTypeId} 
                    onChange={e => setFormData({...formData, constructionTypeId: e.target.value})}
                  >
                    <option value="">-- Chọn Loại --</option>
                    {constructionTypes.map(c => <option key={c.typeId} value={c.typeId}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Tỉnh / Thành phố <span style={{ color: 'red' }}>*</span></label>
                  <select 
                    className="input-field" required
                    value={formData.provinceCode} 
                    onChange={e => setFormData({...formData, provinceCode: e.target.value})}
                  >
                    <option value="">-- Chọn Tỉnh/Thành --</option>
                    {provinces.map(p => <option key={p.provinceCode} value={p.provinceCode}>{p.provinceName}</option>)}
                  </select>
                </div>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Địa chỉ chi tiết (Xã/Phường, Ngõ ngách, Số nhà) <span style={{ color: 'red' }}>*</span></label>
                  <input 
                    type="text" className="input-field" required
                    placeholder="VD: Phường ABC, Số 12, Ngõ 34..."
                    value={formData.streetAddress} onChange={e => setFormData({...formData, streetAddress: e.target.value})}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)} disabled={submitting}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang đăng...' : 'Đăng Công Việc'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ký Hợp Đồng */}
      {signContractModal.isOpen && signContractModal.contract && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '700px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={28} color="var(--color-primary)" /> Ký Kết Hợp Đồng
            </h2>
            <div style={{ backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #e5e7eb' }}>
              <h3 style={{ textAlign: 'center', marginBottom: '1rem' }}>HỢP ĐỒNG THI CÔNG THẠCH CAO</h3>
              <p><strong>Mã HĐ:</strong> {signContractModal.contract.contractNo}</p>
              <p><strong>Bên Khách Hàng:</strong> {signContractModal.contract.customerName}</p>
              <p><strong>Bên Nhà Thầu:</strong> {signContractModal.contract.contractorName}</p>
              <p><strong>Công trình:</strong> {signContractModal.contract.projectTitle}</p>
              <p><strong>Tổng giá trị:</strong> {signContractModal.contract.totalAmount.toLocaleString()} VNĐ</p>
              
              <div style={{ marginTop: '1.5rem', borderTop: '1px dashed #ccc', paddingTop: '1rem' }}>
                <p><strong>ĐIỀU KHOẢN BỔ SUNG:</strong></p>
                <p style={{ whiteSpace: 'pre-wrap', color: 'var(--color-danger)', fontWeight: 500 }}>
                  {signContractModal.contract.customTerms || 'Không có điều khoản bổ sung.'}
                </p>
              </div>
            </div>

            {signContractModal.project?.status === 0 ? (
              <>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  <input type="checkbox" id="agree" required style={{ marginRight: '8px' }} />
                  <label htmlFor="agree">Tôi đã đọc kỹ các điều khoản và đồng ý ký kết hợp đồng này với nhà thầu. Hợp đồng sau khi ký sẽ không thể chỉnh sửa.</label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setSignContractModal({ isOpen: false, contract: null, project: null })}>
                    Từ chối / Hủy
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleSignContract}>
                    Đồng ý & Ký Hợp Đồng
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setSignContractModal({ isOpen: false, contract: null, project: null })}>
                  Đóng
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Xem Báo Giá */}
      {quotesModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '800px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Danh Sách Báo Giá</h2>
              <button 
                className="btn btn-outline" 
                onClick={() => setQuotesModal({ isOpen: false, requestId: null, quotes: [], loading: false })}
                disabled={submitting}
              >
                Đóng
              </button>
            </div>
            
            {quotesModal.loading ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>Đang tải báo giá...</div>
            ) : quotesModal.quotes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)' }}>
                Chưa có thợ nào gửi báo giá cho dự án này.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {quotesModal.quotes.map(q => (
                  <div key={q.quoteId} style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <User size={18} /> 
                          <a href={`/contractors/${q.contractorId}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: '4px' }} title="Xem hồ sơ và công trình của thợ">
                            {q.contractorName} <Home size={16} />
                          </a>
                          {q.priorityScore > 0 && (
                            <span style={{ fontSize: '0.75rem', padding: '2px 8px', backgroundColor: '#fbbf24', color: '#fff', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                              🌟 THỢ VIP
                            </span>
                          )}
                        </h3>
                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', color: '#f59e0b' }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <svg key={i} width="16" height="16" fill={i < Math.round(q.rating || 0) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                            ))}
                          </span>
                          <span>{q.rating > 0 ? q.rating.toFixed(1) : 'Chưa có'} đánh giá</span>
                          <span>| {q.totalPortfolios} công trình đã làm</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-danger)' }}>
                          {q.totalAmount.toLocaleString()} VNĐ
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                          Hiệu lực đến: {new Date(q.validUntil).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                    </div>

                    <div style={{ backgroundColor: 'var(--color-background)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                      <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Chi tiết các hạng mục:</strong>
                      <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--color-text-main)', fontSize: '0.95rem' }}>
                        {q.items.map((item, idx) => (
                          <li key={idx} style={{ marginBottom: '0.25rem' }}>
                            {item.itemName} - Số lượng: {item.quantity} - Đơn giá: {item.unitPrice.toLocaleString()}đ (Thành tiền: {item.amount.toLocaleString()}đ)
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                      <button 
                        className="btn btn-outline"
                        onClick={() => handleChatWithContractor(q.contractorUserId, q.customerUserId, q.quoteId)}
                      >
                        Chat với Thợ
                      </button>
                      <button 
                        className="btn btn-primary" 
                        onClick={() => handleApproveQuote(q.quoteId)}
                        disabled={submitting}
                      >
                        {submitting ? 'Đang xử lý...' : 'Chọn Báo Giá Này (Ký Hợp Đồng)'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProjectsPage;

