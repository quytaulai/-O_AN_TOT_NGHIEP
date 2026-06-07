import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calculator, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ContractorEstimatesPage = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createContractModal, setCreateContractModal] = useState({ isOpen: false, quoteId: null, customTerms: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/marketplace/quotes/my-quotes');
      setQuotes(res.data || []);
    } catch (error) {
      toast.error('Lỗi tải danh sách báo giá');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 1) return <span className="badge badge-warning"><Clock size={14}/> Đang chờ duyệt</span>;
    if (status === 2) return <span className="badge badge-success"><CheckCircle2 size={14}/> Đã được chấp nhận</span>;
    if (status === 3) return <span className="badge badge-danger"><XCircle size={14}/> Bị từ chối</span>;
    return <span className="badge badge-outline">Không xác định</span>;
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/projects/contracts', {
        quoteId: createContractModal.quoteId,
        customTerms: createContractModal.customTerms
      });
      toast.success('Đã soạn hợp đồng và gửi cho khách hàng ký!');
      setCreateContractModal({ isOpen: false, quoteId: null, customTerms: '' });
      fetchQuotes();
    } catch (error) {
      toast.error('Lỗi khi soạn hợp đồng');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải dữ liệu báo giá...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Calculator size={32} color="var(--color-primary)" />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600 }}>Quản lý Báo Giá & Vật Tư</h1>
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', backgroundColor: 'var(--color-background)' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Bảng Tính Vật Tư Thạch Cao (Tham Khảo Nhanh)
        </h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Nhập diện tích m² để tính nhanh số lượng vật tư cần thiết cho trần chìm tiêu chuẩn (hệ khung Vĩnh Tường).
        </p>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '1rem' }}>
          <div style={{ flex: 1, maxWidth: '300px' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', fontWeight: 500 }}>Diện tích cần thi công (m²)</label>
            <input 
              type="number" className="input-field" placeholder="Ví dụ: 50"
              id="globalCalcArea"
            />
          </div>
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={() => {
              const a = parseFloat(document.getElementById('globalCalcArea').value);
              if (!a || a <= 0) return alert('Vui lòng nhập diện tích hợp lệ');
              const results = document.getElementById('globalCalcResults');
              results.style.display = 'block';
              results.innerHTML = `
                <div style="font-size: 0.95rem;">
                  <strong style="color: var(--color-primary);">Dự kiến vật tư cho ${a}m² trần chìm:</strong>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem;">
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Tấm thạch cao (1220x2440)</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil((a / 2.98) * 1.1)} tấm</div>
                    </div>
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Thanh chính xương cá (3m)</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil(a * 0.4)} thanh</div>
                    </div>
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Thanh phụ (4m)</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil(a * 0.8)} thanh</div>
                    </div>
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Thanh V viền tường (3m)</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil((Math.sqrt(a)*4) / 3)} thanh</div>
                    </div>
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Đinh vít thạch cao</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil(a * 25)} con</div>
                    </div>
                    <div style="padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                      <div style="color: var(--color-text-muted); font-size: 0.85rem;">Bột trét mối nối</div>
                      <div style="font-weight: 600; font-size: 1.1rem;">${Math.ceil(a * 0.2)} kg</div>
                    </div>
                  </div>
                </div>
              `;
            }}
          >
            Tính Nhanh
          </button>
        </div>
        <div id="globalCalcResults" style={{ display: 'none', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {quotes.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Bạn chưa gửi báo giá nào.
          </div>
        ) : (
          quotes.map(quote => (
            <div key={quote.quoteId} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Dự án: {quote.requestTitle}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>
                    Ngày gửi: {new Date(quote.createdAt).toLocaleDateString('vi-VN')} | Hiệu lực đến: {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString('vi-VN') : 'Không giới hạn'}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {quote.totalAmount?.toLocaleString('vi-VN')} VNĐ
                  </div>
                  {getStatusBadge(quote.status)}
                  {quote.status === 2 && !quote.hasContract && (
                    <button 
                      className="btn btn-primary" 
                      style={{ marginTop: '0.5rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                      onClick={() => setCreateContractModal({ isOpen: true, quoteId: quote.quoteId, customTerms: '' })}
                    >
                      Soạn Hợp Đồng
                    </button>
                  )}
                  {quote.status === 2 && quote.hasContract && (
                    <span className="badge badge-outline" style={{ marginTop: '0.5rem', borderColor: 'var(--color-success)', color: 'var(--color-success)' }}>
                      Đã có Hợp đồng
                    </span>
                  )}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Chi tiết Báo Giá gửi cho Khách Hàng</h4>
                <table className="table" style={{ width: '100%', marginBottom: '1rem' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '0.5rem' }}>Hạng mục thi công</th>
                      <th style={{ textAlign: 'center', padding: '0.5rem' }}>Số lượng</th>
                      <th style={{ textAlign: 'right', padding: '0.5rem' }}>Đơn giá</th>
                      <th style={{ textAlign: 'right', padding: '0.5rem' }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quote.items?.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '0.5rem' }}>{item.itemName}</td>
                        <td style={{ textAlign: 'center', padding: '0.5rem' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right', padding: '0.5rem' }}>{item.unitPrice?.toLocaleString('vi-VN')}đ</td>
                        <td style={{ textAlign: 'right', padding: '0.5rem', fontWeight: 600 }}>{item.amount?.toLocaleString('vi-VN')}đ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Soạn Hợp Đồng */}
      {createContractModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Soạn Hợp Đồng Thi Công</h2>
            
            <form onSubmit={handleCreateContract} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                  Điều Khoản Bổ Sung (Tùy chọn)
                </label>
                <textarea 
                  className="input-field" 
                  rows="6" 
                  placeholder="Nhập các điều khoản bổ sung nếu có (VD: Phụ phí phát sinh, cam kết về vật tư...)"
                  value={createContractModal.customTerms} 
                  onChange={e => setCreateContractModal({...createContractModal, customTerms: e.target.value})}
                />
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                  Hợp đồng mẫu (pháp lý) đã được hệ thống tạo sẵn dựa trên báo giá của bạn. Bạn chỉ cần thêm các điều khoản riêng lẻ ở đây.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setCreateContractModal({ isOpen: false, quoteId: null, customTerms: '' })} disabled={submitting}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang tạo...' : 'Tạo Hợp Đồng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ContractorEstimatesPage;
