import { useState, useEffect } from 'react';
import { Users, Briefcase, Activity, CheckCircle, ClipboardList, Clock, Wallet } from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setStats(response.data);
      } catch (error) {
        console.error("Lỗi lấy dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-primary">Tổng Quan Hệ Thống</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--radius-full)', color: 'var(--color-primary)' }}>
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Tổng Người Dùng</p>
            <h3 className="text-2xl font-bold">{stats?.totalUsers || 0}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: '#e0f2fe', borderRadius: 'var(--radius-full)', color: '#0284c7' }}>
            <Briefcase size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Nhà Thầu (Contractors)</p>
            <h3 className="text-2xl font-bold">{stats?.totalContractors || 0}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: '#f3e8ff', borderRadius: 'var(--radius-full)', color: '#9333ea' }}>
            <ClipboardList size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Tổng Dự Án</p>
            <h3 className="text-2xl font-bold">{stats?.totalProjects || 0}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: '#fef3c7', borderRadius: 'var(--radius-full)', color: '#b45309' }}>
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Dự án Đang Thi Công</p>
            <h3 className="text-2xl font-bold">{stats?.ongoingProjects || 0}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: '#dcfce7', borderRadius: 'var(--radius-full)', color: 'var(--color-success)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Dự án Hoàn Thành</p>
            <h3 className="text-2xl font-bold">{stats?.completedProjects || 0}</h3>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div style={{ padding: '1rem', backgroundColor: '#fee2e2', borderRadius: 'var(--radius-full)', color: '#ef4444' }}>
            <Wallet size={24} />
          </div>
          <div>
            <p className="text-sm text-muted">Doanh Thu Nền Tảng</p>
            <h3 className="text-2xl font-bold">
              {stats?.platformRevenue ? stats.platformRevenue.toLocaleString() : 0} VNĐ
            </h3>
          </div>
        </div>

      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4">Hoạt động gần đây</h2>
        <p className="text-muted">Tính năng đang được cập nhật...</p>
      </div>
    </div>
  );
}
