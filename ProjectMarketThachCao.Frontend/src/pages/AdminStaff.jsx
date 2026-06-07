import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Ban, Edit, Plus, X } from 'lucide-react';
import api from '../services/api';

const AVAILABLE_PERMISSIONS = [
  { id: 'ManageContractors', label: 'Quản lý Thợ' },
  { id: 'ManageReviews', label: 'Quản lý Đánh Giá' },
  { id: 'ManageVip', label: 'Quản lý Gói VIP' },
  { id: 'ManagePayments', label: 'Quản lý Giao Dịch' },
];

export default function AdminStaff() {
  const [staffs, setStaffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', phone: '', permissions: [] });

  const fetchStaffs = async () => {
    try {
      const res = await api.get('/admin/users?role=Staff');
      setStaffs(res.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách nhân viên:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffs();
  }, []);

  const handleToggleStatus = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn thay đổi trạng thái nhân viên này?")) return;
    try {
      await api.put(`/admin/users/${userId}/status`);
      fetchStaffs(); // Reload list
    } catch (error) {
      alert("Lỗi khi thay đổi trạng thái. (Bạn phải là Admin tối cao)");
    }
  };

  const handlePermissionToggle = (permId) => {
    setFormData(prev => {
      const hasPerm = prev.permissions.includes(permId);
      if (hasPerm) {
        return { ...prev, permissions: prev.permissions.filter(p => p !== permId) };
      } else {
        return { ...prev, permissions: [...prev.permissions, permId] };
      }
    });
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/staff', formData);
      alert("Tạo nhân viên thành công!");
      setShowModal(false);
      setFormData({ fullName: '', email: '', password: '', phone: '', permissions: [] });
      fetchStaffs();
    } catch (error) {
      alert(error.response?.data || "Lỗi khi tạo nhân viên");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-primary">Quản Lý Nhân Viên (Staff)</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Thêm Nhân Viên
        </button>
      </div>
      
      <div className="card" style={{ overflowX: 'auto' }}>
        {loading ? (
          <p className="text-center text-muted py-8">Đang tải dữ liệu...</p>
        ) : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '1rem 0' }}>Họ Tên</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Trạng Thái</th>
                <th>Quyền Hạn</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {staffs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-8">Chưa có nhân viên nào.</td>
                </tr>
              ) : staffs.map(staff => (
                <tr key={staff.userId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '1rem 0', fontWeight: '500' }}>{staff.fullName}</td>
                  <td>{staff.email}</td>
                  <td>{staff.phone || 'N/A'}</td>
                  <td>
                    {staff.isActive ? (
                      <span style={{ color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldCheck size={16} /> Hoạt động
                      </span>
                    ) : (
                      <span style={{ color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Ban size={16} /> Bị Khóa
                      </span>
                    )}
                  </td>
                  <td style={{ maxWidth: '200px' }}>
                    <span className="text-sm text-muted">
                      [Tính năng sẽ được update hiển thị permissions]
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleToggleStatus(staff.userId)}
                      className={`btn text-sm ${staff.isActive ? 'btn-outline' : 'btn-primary'}`}
                      style={{ padding: '0.25rem 0.75rem', borderColor: staff.isActive ? 'var(--color-danger)' : undefined, color: staff.isActive ? 'var(--color-danger)' : undefined }}
                    >
                      {staff.isActive ? 'Khóa' : 'Mở Khóa'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Thêm Nhân Viên */}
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
                <h2 className="text-xl font-bold">Thêm Nhân Viên Mới</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateStaff} className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-semibold mb-1 block">Họ và Tên</label>
                  <input className="input" required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1 block">Email</label>
                  <input type="email" className="input" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1 block">Số điện thoại</label>
                  <input className="input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1 block">Mật khẩu</label>
                  <input type="password" className="input" required minLength="6" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block text-primary">Phân Quyền (Permissions)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {AVAILABLE_PERMISSIONS.map(perm => (
                      <label key={perm.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={formData.permissions.includes(perm.id)}
                          onChange={() => handlePermissionToggle(perm.id)}
                          style={{ width: '1rem', height: '1rem', accentColor: 'var(--color-primary)' }}
                        />
                        <span className="text-sm">{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                  <button type="submit" className="btn btn-primary">Tạo Nhân Viên</button>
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
