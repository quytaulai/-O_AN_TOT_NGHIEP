import React, { useState, useEffect } from 'react';
import { Users, Search, Filter, CheckCircle, XCircle, Key, UserX, UserCheck } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/users${roleFilter ? `?role=${roleFilter}` : ''}`);
      setUsers(res.data);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleToggleStatus = async (userId, currentStatus) => {
    const action = currentStatus ? 'Khóa' : 'Mở khóa';
    if (!window.confirm(`Bạn có chắc chắn muốn ${action} tài khoản này?`)) return;

    try {
      await api.put(`/admin/users/${userId}/status`, { isActive: !currentStatus });
      toast.success(`${action} tài khoản thành công!`);
      fetchUsers();
    } catch (error) {
      toast.error(`Lỗi khi ${action} tài khoản`);
    }
  };

  const handleResetPassword = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn reset mật khẩu tài khoản này về mặc định (123456)?')) return;

    try {
      await api.put(`/admin/users/${userId}/reset-password`);
      toast.success('Reset mật khẩu thành công! Mật khẩu mới là: 123456');
    } catch (error) {
      toast.error('Lỗi khi reset mật khẩu');
    }
  };

  const filteredUsers = users.filter(u => 
    (u.fullName && u.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.phone && u.phone.includes(searchTerm))
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Users size={28} />
          Quản Lý Người Dùng
        </h1>
      </div>

      {/* Filters & Search */}
      <div className="card mb-6 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, email, sđt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 w-full"
            style={{ margin: 0 }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-muted" />
          <select 
            className="input-field" 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ margin: 0, minWidth: '150px' }}
          >
            <option value="">Tất cả vai trò</option>
            <option value="Customer">Khách hàng</option>
            <option value="Contractor">Nhà thầu</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', textAlign: 'left' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Người Dùng</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Liên Hệ</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Vai Trò</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Ngày Tham Gia</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Trạng Thái</th>
                <th style={{ padding: '1rem', fontWeight: 600, textAlign: 'center' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-muted">Đang tải dữ liệu...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-muted">Không tìm thấy người dùng nào.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.userId} style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: !user.isActive ? '#fef2f2' : 'white' }}>
                    <td style={{ padding: '1rem' }}>
                      <div className="font-medium text-main">{user.fullName || 'Chưa cập nhật'}</div>
                      <div className="text-xs text-muted">ID: {user.userId.substring(0, 8)}...</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div className="text-sm">{user.email}</div>
                      <div className="text-sm text-muted">{user.phone || 'Chưa cập nhật'}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        backgroundColor: user.role === 'Admin' ? '#fee2e2' : user.role === 'Contractor' ? '#e0f2fe' : 'var(--color-primary-light)',
                        color: user.role === 'Admin' ? '#ef4444' : user.role === 'Contractor' ? '#0284c7' : 'var(--color-primary)'
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                      {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {user.isActive ? (
                        <span className="flex items-center gap-1 text-success text-sm font-medium">
                          <CheckCircle size={14} /> Hoạt động
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-danger text-sm font-medium">
                          <XCircle size={14} /> Bị khóa
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleResetPassword(user.userId)}
                          className="btn btn-outline" 
                          style={{ padding: '0.4rem', fontSize: '0.85rem' }}
                          title="Khôi phục mật khẩu"
                        >
                          <Key size={16} />
                        </button>
                        <button 
                          onClick={() => handleToggleStatus(user.userId, user.isActive)}
                          className={`btn ${user.isActive ? 'btn-outline' : 'btn-primary'}`}
                          style={{ 
                            padding: '0.4rem', fontSize: '0.85rem',
                            borderColor: user.isActive ? 'var(--color-danger)' : undefined,
                            color: user.isActive ? 'var(--color-danger)' : undefined
                          }}
                          title={user.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                        >
                          {user.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
