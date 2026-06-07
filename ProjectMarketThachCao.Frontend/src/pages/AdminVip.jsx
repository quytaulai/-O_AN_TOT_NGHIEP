import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, Trash2, Edit } from 'lucide-react';
import api from '../services/api';

export default function AdminVip() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', description: '', price: 0, durationDays: 30, packageType: 1, priorityScore: 10
  });

  const fetchPackages = async () => {
    try {
      // Vì API GET /api/advertisement/packages là public, ta dùng api.get bình thường
      const res = await api.get('/advertisement/packages');
      setPackages(res.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách gói VIP:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleOpenModal = (pkg = null) => {
    if (pkg) {
      setEditingId(pkg.packageId);
      setFormData({
        name: pkg.name,
        description: pkg.description,
        price: pkg.price,
        durationDays: pkg.durationDays,
        packageType: pkg.packageType,
        priorityScore: pkg.priorityScore
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', description: '', price: 500000, durationDays: 30, packageType: 1, priorityScore: 10 });
    }
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/advertisement/packages/${editingId}`, formData);
        alert("Cập nhật thành công!");
      } else {
        await api.post('/advertisement/packages', formData);
        alert("Tạo gói VIP thành công!");
      }
      setShowModal(false);
      fetchPackages();
    } catch (error) {
      alert("Lỗi! Vui lòng kiểm tra quyền truy cập hoặc dữ liệu.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn vô hiệu hóa gói này?")) return;
    try {
      await api.delete(`/advertisement/packages/${id}`);
      fetchPackages();
    } catch (error) {
      alert("Lỗi khi xóa gói VIP.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-primary">Quản Lý Gói VIP</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Thêm Gói Mới
        </button>
      </div>
      
      <div className="card" style={{ overflowX: 'auto' }}>
        {loading ? (
          <p className="text-center text-muted py-8">Đang tải dữ liệu...</p>
        ) : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '1rem 0' }}>Tên Gói</th>
                <th>Giá Tiền (VNĐ)</th>
                <th>Thời Hạn</th>
                <th>Loại Gói</th>
                <th>Điểm Ưu Tiên</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {packages.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-8">Chưa có gói VIP nào.</td>
                </tr>
              ) : packages.map(pkg => (
                <tr key={pkg.packageId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 'bold', color: 'var(--color-primary)' }}>{pkg.name}</td>
                  <td style={{ fontWeight: '500' }}>{pkg.price.toLocaleString()} đ</td>
                  <td>{pkg.durationDays} ngày</td>
                  <td>
                    {pkg.packageType === 1 ? (
                      <span style={{ padding: '4px 8px', background: '#dbeafe', color: '#1e40af', borderRadius: '4px', fontSize: '0.85rem' }}>Local VIP</span>
                    ) : (
                      <span style={{ padding: '4px 8px', background: '#fef3c7', color: '#b45309', borderRadius: '4px', fontSize: '0.85rem' }}>Global VIP</span>
                    )}
                  </td>
                  <td>
                    <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>⭐ {pkg.priorityScore}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleOpenModal(pkg)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(pkg.packageId)} className="btn" style={{ padding: '0.25rem 0.5rem', border: '1px solid var(--color-danger)', color: 'var(--color-danger)' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          zIndex: 100, backdropFilter: 'blur(4px)', 
          overflowY: 'auto'
        }}>
          <div style={{ padding: '3rem 1rem', display: 'flex', justifyContent: 'center', minHeight: '100%' }}>
            <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '500px', height: 'fit-content' }}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">{editingId ? 'Chỉnh Sửa Gói VIP' : 'Thêm Gói Mới'}</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-semibold mb-1 block">Tên Gói</label>
                  <input className="input" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="VD: VIP Tỉnh 30 Ngày" />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1 block">Mô tả chi tiết</label>
                  <textarea className="input" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows="3" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Giá tiền (VNĐ)</label>
                    <input type="number" className="input" required min="0" step="50000" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Thời hạn (Ngày)</label>
                    <input type="number" className="input" required min="1" value={formData.durationDays} onChange={e => setFormData({...formData, durationDays: Number(e.target.value)})} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Phạm vi ưu tiên</label>
                    <select className="input" value={formData.packageType} onChange={e => setFormData({...formData, packageType: Number(e.target.value)})}>
                      <option value={1}>Local VIP (Cùng Tỉnh)</option>
                      <option value={2}>Global VIP (Toàn Quốc)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-1 block">Điểm Priority</label>
                    <input type="number" className="input" required min="1" value={formData.priorityScore} onChange={e => setFormData({...formData, priorityScore: Number(e.target.value)})} />
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                  <button type="submit" className="btn btn-primary">{editingId ? 'Lưu Thay Đổi' : 'Tạo Gói VIP'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
