import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Briefcase, AlertCircle, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ContractorProjectsPage = () => {
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('leads');
  const [refundModal, setRefundModal] = useState({ isOpen: false, leadId: null, reason: '' });
  const [quoteModal, setQuoteModal] = useState({ isOpen: false, requestId: null });
  const [quoteData, setQuoteData] = useState({ totalAmount: 0, validUntil: '', items: [{ itemName: '', quantity: 1, unitPrice: 0 }] });
  const [submitting, setSubmitting] = useState(false);
  const [projFilterStatus, setProjFilterStatus] = useState('');
  const [projSearchQuery, setProjSearchQuery] = useState('');

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const [leadsRes, projectsRes] = await Promise.all([
        api.get('/marketplace/leads'),
        api.get('/projects')
      ]);
      setLeads(leadsRes.data.items || []);
      setProjects(projectsRes.data.items || projectsRes.data.Items || []);
    } catch (error) {
      toast.error('Lỗi tải danh sách việc của tôi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleRequestRefund = async () => {
    if (!refundModal.reason.trim()) {
      toast.error('Vui lòng nhập lý do xin hoàn tiền');
      return;
    }
    
    try {
      setSubmitting(true);
      await api.post(`/marketplace/leads/${refundModal.leadId}/refund-request`, {
        reason: refundModal.reason
      });
      toast.success('Gửi yêu cầu hoàn tiền thành công');
      setRefundModal({ isOpen: false, leadId: null, reason: '' });
      fetchLeads(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data || 'Lỗi gửi yêu cầu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddQuoteItem = () => {
    setQuoteData({ ...quoteData, items: [...quoteData.items, { itemName: '', quantity: 1, unitPrice: 0 }] });
  };

  const handleUpdateQuoteItem = (index, field, value) => {
    const newItems = [...quoteData.items];
    newItems[index][field] = value;
    
    // Auto calculate total
    let total = 0;
    newItems.forEach(item => {
      total += (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
    });
    
    setQuoteData({ ...quoteData, items: newItems, totalAmount: total });
  };

  const handleRemoveQuoteItem = (index) => {
    const newItems = quoteData.items.filter((_, i) => i !== index);
    let total = 0;
    newItems.forEach(item => {
      total += (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
    });
    setQuoteData({ ...quoteData, items: newItems, totalAmount: total });
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    if (quoteData.items.length === 0 || !quoteData.validUntil) {
      toast.error('Vui lòng điền đủ hạn báo giá và ít nhất 1 hạng mục');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/marketplace/quotes', {
        requestId: quoteModal.requestId,
        totalAmount: quoteData.totalAmount,
        validUntil: quoteData.validUntil,
        items: quoteData.items.map(i => ({
          itemName: i.itemName,
          quantity: parseFloat(i.quantity),
          unitPrice: parseFloat(i.unitPrice)
        }))
      });
      toast.success('Đã gửi báo giá thành công (Miễn phí)!');
      setQuoteModal({ isOpen: false, requestId: null });
      setQuoteData({ totalAmount: 0, validUntil: '', items: [{ itemName: '', quantity: 1, unitPrice: 0 }] });
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data || 'Lỗi gửi báo giá');
    } finally {
      setSubmitting(false);
    }
  };

  const getRefundBadge = (status) => {
    if (status === 1) return <span style={{ color: 'var(--color-warning)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}><RefreshCw size={14}/> Đang chờ duyệt hoàn tiền</span>;
    if (status === 2) return <span style={{ color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}><CheckCircle2 size={14}/> Đã hoàn tiền (50,000đ)</span>;
    if (status === 3) return <span style={{ color: 'var(--color-danger)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}><XCircle size={14}/> Bị từ chối hoàn tiền</span>;
    return null;
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải dữ liệu...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <Briefcase size={32} color="var(--color-primary)" />
            <h1 style={{ fontSize: '1.8rem', fontWeight: 600, margin: 0 }}>Quản Lý Công Việc</h1>
          </div>
          <div style={{ display: 'inline-flex', gap: '0.5rem', backgroundColor: '#f1f5f9', padding: '0.25rem', borderRadius: '0.5rem' }}>
            <button 
              onClick={() => setActiveTab('leads')}
              style={{ padding: '0.5rem 1.5rem', borderRadius: '0.375rem', fontWeight: 500, transition: 'all 0.2s', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'leads' ? 'white' : 'transparent', color: activeTab === 'leads' ? 'var(--color-primary)' : 'var(--color-text-muted)', boxShadow: activeTab === 'leads' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              Việc Đã Nhận
            </button>
            <button 
              onClick={() => setActiveTab('projects')}
              style={{ padding: '0.5rem 1.5rem', borderRadius: '0.375rem', fontWeight: 500, transition: 'all 0.2s', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'projects' ? 'white' : 'transparent', color: activeTab === 'projects' ? 'var(--color-primary)' : 'var(--color-text-muted)', boxShadow: activeTab === 'projects' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              Dự Án Đang Thi Công
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'leads' && (

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        {leads.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)', gridColumn: '1 / -1' }}>
            Bạn chưa nhận (mua) dự án nào từ Sàn giao dịch.
          </div>
        ) : (
          leads.map(lead => (
            <div key={lead.leadId} className="card hover:shadow-lg transition-shadow" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>{lead.requestTitle}</h3>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1rem', whiteSpace: 'pre-wrap', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {lead.requestDescription}
                </p>
                <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: '0.95rem' }}>Thông tin Khách hàng</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div><strong>Tên:</strong> {lead.customerName || 'N/A'}</div>
                    <div><strong>SĐT:</strong> {lead.customerPhone || 'N/A'}</div>
                    <div><strong>Địa chỉ:</strong> {lead.customerAddress || 'N/A'}</div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                  <span>Ngày nhận: {new Date(lead.assignedDate).toLocaleDateString('vi-VN')}</span>
                </div>
                
                <div style={{ marginBottom: '1rem' }}>
                  {lead.status === 0 && <span className="badge badge-warning" style={{ display: 'block', textAlign: 'center' }}>Đang nhận việc (Chưa gửi báo giá)</span>}
                  {lead.status === 1 && <span className="badge badge-primary" style={{ display: 'block', textAlign: 'center' }}>Đã gửi báo giá, đang chờ</span>}
                  {lead.status === 2 && <span className="badge badge-success" style={{ display: 'block', textAlign: 'center' }}>Đã nhận thành công</span>}
                  {lead.status === 3 && <span className="badge badge-danger" style={{ display: 'block', textAlign: 'center' }}>Bị từ chối</span>}
                </div>
                
                {lead.refundReason && (
                  <div style={{ marginTop: '0.5rem', padding: '0.75rem', backgroundColor: 'var(--color-background)', borderRadius: '8px', fontSize: '0.85rem', borderLeft: '3px solid var(--color-danger)' }}>
                    <strong>Lý do xin hoàn tiền:</strong> {lead.refundReason}
                    {lead.adminRefundNote && (
                      <div style={{ marginTop: '0.5rem', color: lead.refundStatus === 2 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                        <strong>Phản hồi của Admin:</strong> {lead.adminRefundNote}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                {lead.refundStatus != null ? (
                  <div style={{ textAlign: 'center', padding: '0.5rem' }}>{getRefundBadge(lead.refundStatus)}</div>
                ) : (
                  <button 
                    className="btn btn-outline" 
                    style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => setRefundModal({ isOpen: true, leadId: lead.leadId, reason: '' })}
                  >
                    <AlertCircle size={16} /> Báo Cáo / Xin Hoàn Tiền
                  </button>
                )}
                {lead.status === 0 ? (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%' }}
                    onClick={() => setQuoteModal({ isOpen: true, requestId: lead.requestId })}
                  >
                    Lập Báo Giá
                  </button>
                ) : lead.status === 2 ? (
                  <a 
                    href="#projects"
                    className="btn btn-success" 
                    style={{ width: '100%', textDecoration: 'none', textAlign: 'center' }}
                  >
                    Xem Tiến Độ Thi Công
                  </a>
                ) : (
                  <button 
                    className="btn btn-outline" 
                    style={{ width: '100%' }}
                    disabled
                  >
                    Đã Báo Giá
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      )}

      {activeTab === 'projects' && (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div id="projects" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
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
            Bạn chưa có dự án nào đang thi công.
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
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: 600 }}>{proj.projectTitle || 'Dự án đang thực hiện'}</h3>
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
              <div style={{ marginTop: 'auto', paddingTop: '1.25rem' }}>
                <a href={`/projects/${proj.projectId}`} className="btn btn-outline" style={{ display: 'block', width: '100%', textAlign: 'center', textDecoration: 'none' }}>
                  Chi Tiết Dự Án
                </a>
              </div>
            </div>
          ))
        )}
      </div>
      </div>
      )}

      {/* Modal Hoàn Tiền */}
      {refundModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={24} /> Yêu Cầu Hoàn Tiền (50.000 VNĐ)
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              Hãy cho chúng tôi biết lý do vì sao bạn không thể kết nối hoặc thực hiện dự án này. Quản trị viên sẽ xem xét và hoàn lại 50.000 VNĐ vào ví của bạn nếu lý do hợp lệ (VD: Số điện thoại không tồn tại, khách hàng đã thi công xong...).
            </p>
            
            <textarea
              className="input-field"
              placeholder="Nhập lý do chi tiết..."
              style={{ minHeight: '120px', marginBottom: '1.5rem' }}
              value={refundModal.reason}
              onChange={e => setRefundModal({...refundModal, reason: e.target.value})}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                className="btn btn-outline"
                onClick={() => setRefundModal({ isOpen: false, leadId: null, reason: '' })}
                disabled={submitting}
              >
                Hủy
              </button>
              <button 
                className="btn btn-primary"
                style={{ backgroundColor: 'var(--color-danger)' }}
                onClick={handleRequestRefund}
                disabled={submitting}
              >
                {submitting ? 'Đang gửi...' : 'Gửi Yêu Cầu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lập Báo Giá */}
      {quoteModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '800px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Lập Bảng Báo Giá</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>Báo giá của bạn sẽ được gửi trực tiếp cho khách hàng. Hệ thống không thu thêm phí khi báo giá.</p>
            
            <form onSubmit={handleSubmitQuote}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Báo giá có hiệu lực đến ngày <span style={{ color: 'red' }}>*</span></label>
                  <input 
                    type="date" className="input-field" required
                    value={quoteData.validUntil} onChange={e => setQuoteData({...quoteData, validUntil: e.target.value})}
                  />
                </div>

                <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontWeight: 600 }}>Chi Tiết Hạng Mục</h3>
                    <button type="button" className="btn btn-outline" onClick={handleAddQuoteItem} style={{ padding: '0.25rem 0.75rem', fontSize: '0.9rem' }}>+ Thêm hạng mục</button>
                  </div>
                  
                  {quoteData.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ flex: 3 }}>
                        <input type="text" className="input-field" placeholder="Tên hạng mục (Vd: Trần thạch cao Vĩnh Tường)" value={item.itemName} onChange={e => handleUpdateQuoteItem(idx, 'itemName', e.target.value)} required />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input type="number" className="input-field" placeholder="Số lượng (m2)" value={item.quantity} onChange={e => handleUpdateQuoteItem(idx, 'quantity', e.target.value)} required />
                      </div>
                      <div style={{ flex: 2 }}>
                        <input type="number" className="input-field" placeholder="Đơn giá (VNĐ)" value={item.unitPrice} onChange={e => handleUpdateQuoteItem(idx, 'unitPrice', e.target.value)} required />
                      </div>
                      <div style={{ flex: 2, display: 'flex', alignItems: 'center', height: '42px', fontWeight: 600 }}>
                        {((parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0)).toLocaleString()} VNĐ
                      </div>
                      {quoteData.items.length > 1 && (
                        <button type="button" onClick={() => handleRemoveQuoteItem(idx)} style={{ height: '42px', background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}>
                          <XCircle size={20} />
                        </button>
                      )}
                    </div>
                  ))}
                  
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Tổng tiền: <span style={{ color: 'var(--color-primary)' }}>{quoteData.totalAmount.toLocaleString()} VNĐ</span></h3>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setQuoteModal({ isOpen: false, requestId: null })} disabled={submitting}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Đang gửi...' : 'Gửi Báo Giá'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractorProjectsPage;
