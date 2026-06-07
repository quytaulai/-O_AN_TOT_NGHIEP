import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { RefreshCw, CheckCircle2, XCircle, Search, Clock, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminRefunds = () => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('1'); // 1 = Pending
  const [processingId, setProcessingId] = useState(null);
  
  // Note Modal state
  const [noteModal, setNoteModal] = useState({ isOpen: false, leadId: null, isApproved: false, note: '' });

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/refunds${filter ? `?status=${filter}` : ''}`);
      setRefunds(res.data || []);
    } catch (error) {
      toast.error('Lỗi tải danh sách yêu cầu hoàn tiền');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, [filter]);

  const handleProcess = async () => {
    if (!noteModal.note.trim()) {
      toast.error('Vui lòng nhập ghi chú phản hồi cho thợ');
      return;
    }

    try {
      setProcessingId(noteModal.leadId);
      await api.post(`/admin/refunds/${noteModal.leadId}/process`, {
        isApproved: noteModal.isApproved,
        adminNote: noteModal.note
      });
      toast.success(noteModal.isApproved ? 'Đã duyệt hoàn tiền thành công' : 'Đã từ chối hoàn tiền');
      setNoteModal({ isOpen: false, leadId: null, isApproved: false, note: '' });
      fetchRefunds(); // Refresh
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi xử lý yêu cầu');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 1) return <span className="badge badge-warning"><Clock size={14}/> Chờ duyệt</span>;
    if (status === 2) return <span className="badge badge-success"><CheckCircle2 size={14}/> Đã hoàn tiền</span>;
    if (status === 3) return <span className="badge badge-danger"><XCircle size={14}/> Đã từ chối</span>;
    return null;
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={28} color="var(--color-primary)" /> Quản Lý Hoàn Tiền (Refund)
        </h1>
        
        <select 
          className="input-field" 
          style={{ width: '200px' }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="1">Đang chờ duyệt</option>
          <option value="2">Đã hoàn tiền</option>
          <option value="3">Đã từ chối</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>Đang tải dữ liệu...</div>
        ) : refunds.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Không có yêu cầu hoàn tiền nào trong trạng thái này.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                  <th style={{ padding: '1rem' }}>Nhà thầu</th>
                  <th style={{ padding: '1rem' }}>Dự án đã mua</th>
                  <th style={{ padding: '1rem', width: '30%' }}>Lý do hoàn tiền</th>
                  <th style={{ padding: '1rem' }}>Ngày Yêu Cầu</th>
                  <th style={{ padding: '1rem' }}>Trạng thái</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {refunds.map(refund => (
                  <tr key={refund.leadId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{refund.contractorName}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 500 }}>{refund.requestTitle}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Phí: 50,000đ</div>
                    </td>
                    <td style={{ padding: '1rem', whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                      {refund.refundReason}
                      {refund.adminRefundNote && (
                        <div style={{ marginTop: '0.5rem', fontStyle: 'italic', color: refund.refundStatus === 2 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                          Admin: {refund.adminRefundNote}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {new Date(refund.updatedAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {getStatusBadge(refund.refundStatus)}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      {refund.refundStatus === 1 && (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => setNoteModal({ isOpen: true, leadId: refund.leadId, isApproved: true, note: 'Khách hàng có vấn đề thực sự, đồng ý hoàn 50k.' })}
                            disabled={processingId === refund.leadId}
                          >
                            <DollarSign size={14} /> Duyệt (Hoàn 50k)
                          </button>
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                            onClick={() => setNoteModal({ isOpen: true, leadId: refund.leadId, isApproved: false, note: 'Lý do không hợp lệ, từ chối hoàn tiền.' })}
                            disabled={processingId === refund.leadId}
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Note Modal */}
      {noteModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1rem', color: noteModal.isApproved ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {noteModal.isApproved ? 'Duyệt Hoàn Tiền' : 'Từ Chối Hoàn Tiền'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              {noteModal.isApproved 
                ? 'Nhà thầu sẽ được cộng lại 50.000 VNĐ vào ví.' 
                : 'Nhà thầu sẽ không được hoàn lại tiền cho dự án này.'}
              <br/>Vui lòng để lại ghi chú phản hồi:
            </p>
            
            <textarea
              className="input-field"
              placeholder="Ghi chú (bắt buộc)..."
              style={{ minHeight: '100px', marginBottom: '1.5rem' }}
              value={noteModal.note}
              onChange={e => setNoteModal({...noteModal, note: e.target.value})}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                className="btn btn-outline"
                onClick={() => setNoteModal({ isOpen: false, leadId: null, isApproved: false, note: '' })}
                disabled={processingId === noteModal.leadId}
              >
                Hủy
              </button>
              <button 
                className="btn btn-primary"
                style={!noteModal.isApproved ? { backgroundColor: 'var(--color-danger)' } : {}}
                onClick={handleProcess}
                disabled={processingId === noteModal.leadId}
              >
                {processingId === noteModal.leadId ? 'Đang xử lý...' : 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRefunds;
